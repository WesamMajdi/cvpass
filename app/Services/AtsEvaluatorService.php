<?php

namespace App\Services;

use App\Models\Cv;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * Scores a CV out of 100 using the CVPass ATS weighting (docs/product.md):
 * Keywords 40%, Formatting 30%, Section Completeness 20%, Error Prevention 10%.
 *
 * Every point comes from a concrete check. A CV only reaches 100 when all checks
 * pass; each failed check deducts its points and produces a fix explaining why.
 */
class AtsEvaluatorService
{
    /**
     * Role keyword banks. Each keyword lists the aliases that count as a match
     * (e.g. "Adobe XD" satisfies "Adobe Creative Suite").
     */
    private const ROLE_KEYWORDS = [
        'software' => [
            'JavaScript' => ['javascript', 'js', 'es6'],
            'TypeScript' => ['typescript'],
            'React' => ['react'],
            'Node.js' => ['node.js', 'nodejs', 'node'],
            'HTML & CSS' => ['html', 'css', 'tailwind'],
            'Git' => ['git', 'github', 'gitlab'],
            'SQL' => ['sql', 'mysql', 'postgres', 'sqlite'],
            'REST APIs' => ['rest', 'api'],
            'Unit Testing' => ['unit test', 'jest', 'phpunit', 'pest', 'vitest', 'testing'],
            'CI/CD' => ['ci/cd', 'github actions', 'pipeline', 'continuous integration'],
            'Agile' => ['agile', 'scrum', 'kanban'],
            'Algorithms & Data Structures' => ['algorithm', 'data structure'],
            'Docker' => ['docker', 'container'],
            'Problem Solving' => ['problem solving', 'problem-solving'],
        ],
        'data' => [
            'Python' => ['python'],
            'SQL' => ['sql', 'mysql', 'postgres', 'bigquery'],
            'Excel' => ['excel', 'spreadsheet'],
            'Power BI / Tableau' => ['power bi', 'tableau', 'looker'],
            'Pandas' => ['pandas', 'numpy'],
            'Statistics' => ['statistic', 'regression', 'hypothesis'],
            'Machine Learning' => ['machine learning', 'scikit', 'ml model'],
            'Data Visualization' => ['visualization', 'visualisation', 'dashboard'],
            'Data Cleaning / ETL' => ['etl', 'data cleaning', 'data pipeline'],
            'Communication' => ['communication', 'stakeholder', 'presentation'],
            'Problem Solving' => ['problem solving', 'problem-solving'],
        ],
        'marketing' => [
            'SEO' => ['seo', 'search engine'],
            'Content Strategy' => ['content strategy', 'content marketing', 'copywriting'],
            'Google Analytics' => ['google analytics', 'ga4', 'analytics'],
            'Paid Ads' => ['meta ads', 'google ads', 'ppc', 'paid social', 'facebook ads'],
            'Social Media' => ['social media', 'instagram', 'tiktok', 'linkedin'],
            'Campaign Management' => ['campaign'],
            'CRM & Email Marketing' => ['crm', 'hubspot', 'mailchimp', 'email marketing'],
            'Market Research' => ['market research', 'competitor analysis'],
            'KPIs & ROI' => ['kpi', 'roi', 'conversion'],
            'Communication' => ['communication', 'presentation'],
        ],
        'design' => [
            'Figma' => ['figma'],
            'User Research' => ['user research', 'user interview', 'persona'],
            'Wireframing' => ['wireframe', 'wireframing'],
            'Prototyping' => ['prototype', 'prototyping'],
            'Design Systems' => ['design system', 'component library'],
            'Usability Testing' => ['usability test', 'user testing', 'a/b test'],
            'Adobe Creative Suite' => ['adobe', 'photoshop', 'illustrator', 'adobe xd'],
            'Accessibility' => ['accessibility', 'wcag', 'a11y'],
            'Interaction Design' => ['interaction design', 'micro-interaction', 'interactive'],
            'User Flows & IA' => ['user flow', 'user journey', 'information architecture', 'sitemap'],
            'Responsive Design' => ['responsive', 'mobile-first'],
            'Communication' => ['communication', 'stakeholder', 'collaborat'],
        ],
        'general' => [
            'Communication' => ['communication', 'presentation'],
            'Teamwork' => ['teamwork', 'team player', 'collaborat'],
            'Problem Solving' => ['problem solving', 'problem-solving'],
            'Leadership' => ['leadership', 'led ', 'managed'],
            'Project Management' => ['project management', 'planning'],
            'Microsoft Office' => ['microsoft office', 'excel', 'word', 'powerpoint'],
            'Time Management' => ['time management', 'deadline'],
            'Critical Thinking' => ['critical thinking', 'analytical'],
            'Attention to Detail' => ['attention to detail', 'detail-oriented'],
        ],
    ];

    private const ROLE_HINTS = [
        'software' => ['software', 'developer', 'engineer', 'frontend', 'backend', 'full stack', 'fullstack', 'web dev', 'mobile dev', 'swe', 'programmer', 'مطور', 'مبرمج', 'مهندس برمجيات'],
        'data' => ['data', 'analyst', 'analytics', 'scientist', 'business intelligence', 'بيانات'],
        'marketing' => ['marketing', 'growth', 'brand', 'content', 'seo', 'social media', 'تسويق'],
        'design' => ['design', 'ux', 'ui', 'product designer', 'تصميم', 'مصمم'],
    ];

    /** Strong verbs a bullet should start with. */
    private const ACTION_VERBS = [
        'achieved', 'accelerated', 'analyzed', 'architected', 'automated', 'built', 'championed', 'collaborated', 'conducted', 'coordinated',
        'created', 'defined', 'delivered', 'deployed', 'designed', 'developed', 'drove', 'engineered', 'established', 'evaluated',
        'executed', 'facilitated', 'generated', 'grew', 'identified', 'implemented', 'improved', 'increased', 'initiated', 'integrated',
        'introduced', 'launched', 'led', 'managed', 'mentored', 'migrated', 'optimized', 'organized', 'owned', 'planned',
        'presented', 'produced', 'prototyped', 'redesigned', 'reduced', 'refactored', 'researched', 'resolved', 'shipped', 'simplified',
        'spearheaded', 'streamlined', 'tested', 'trained', 'transformed', 'wrote',
    ];

    /** Openers ATS and recruiters treat as weak / passive. */
    private const WEAK_OPENERS = ['responsible for', 'worked on', 'helped', 'assisted', 'was part of', 'involved in', 'tasked with', 'duties included'];

    /** Templates whose reading order is a single top-to-bottom column. */
    private const SINGLE_COLUMN_TEMPLATES = ['classic', 'executive', 'minimal', 'timeline', 'compact', 'elegant'];

    /** Sidebar layouts: usually parsed fine, but some legacy parsers read columns side by side. */
    private const SIDEBAR_TEMPLATES = ['modern'];

    private array $checks = [];

    public function evaluate(Cv $cv): array
    {
        $cv->loadMissing(['personalInfo', 'experiences', 'educations', 'skills', 'languages', 'projects']);
        $this->checks = [];

        $info = $cv->personalInfo;
        $role = $this->detectRole((string) ($info?->job_title ?? '').' '.$cv->title);
        $bullets = $this->bullets($cv);

        $keywords = $this->keywordPillar($cv, $role, $bullets);
        $formatting = $this->formattingPillar($cv, $bullets);
        $completeness = $this->completenessPillar($cv);
        $syntax = $this->syntaxPillar($cv, $bullets);

        $score = $keywords['score'] + $formatting['score'] + $completeness['score'] + $syntax['score'];

        return [
            'score' => $score,
            'rating' => $this->rating($score),
            'role' => $role,
            'target_title' => $info?->job_title ?: $cv->title,
            'completion' => $completeness['completion'],
            'pillars' => [
                'keywords' => $keywords,
                'formatting' => $formatting,
                'completeness' => $completeness,
                'syntax' => $syntax,
            ],
            'keywords' => $keywords['list'],
            'checks' => $this->checks,
            'fixes' => $this->fixes($keywords),
            'passed' => array_values(array_map(fn ($c) => $c['label'], array_filter($this->checks, fn ($c) => $c['passed']))),
        ];
    }

    /** Short summary used on the dashboard cards and the builder. */
    public function summarize(Cv $cv): array
    {
        $report = $this->evaluate($cv);
        $missing = array_values(array_filter($report['keywords'], fn ($k) => ! $k['matched']));

        return [
            'score' => $report['score'],
            'rating' => $report['rating'],
            'completion' => $report['completion'],
            'fix_count' => count($report['fixes']),
            'missing_keywords' => array_slice(array_column($missing, 'name'), 0, 3),
            'missing_keyword_count' => count($missing),
        ];
    }

    // ─── Pillar 1: Keywords (40) ────────────────────────────────────────────

    private function keywordPillar(Cv $cv, string $role, array $bullets): array
    {
        $allText = $this->normalize($this->corpus($cv));
        $evidenceText = $this->normalize(implode(' ', $bullets).' '.$cv->personalInfo?->summary);

        $list = [];
        foreach (self::ROLE_KEYWORDS[$role] as $keyword => $aliases) {
            $list[] = [
                'name' => $keyword,
                'matched' => $this->containsAny($allText, $aliases),
                'in_context' => $this->containsAny($evidenceText, $aliases),
            ];
        }
        $matched = count(array_filter($list, fn ($k) => $k['matched']));
        $total = count($list);
        $inContext = count(array_filter($list, fn ($k) => $k['matched'] && $k['in_context']));

        // Coverage of role keywords (24 pts).
        $this->check('keywords', 'keyword_coverage', 24, (int) round($matched / max($total, 1) * 24),
            __(':matched of :total role keywords detected', ['matched' => $matched, 'total' => $total]),
            __('Add the missing role keywords you genuinely have to your skills and experience.'));

        // Keywords backed by experience/project/summary text, not only a skills list (4 pts).
        $contextScore = $matched === 0 ? 0 : (int) round(min($inContext / max($matched * 0.6, 1), 1) * 4);
        $this->check('keywords', 'keyword_context', 4, $contextScore,
            __('Keywords are backed by real experience, not only listed as skills'),
            __('Mention your key skills inside experience or project bullets (e.g. "Built … using Figma"), not only in the skills list.'));

        // Bullets start with a strong action verb (6 pts).
        $strong = count(array_filter($bullets, fn ($b) => $this->startsWithActionVerb($b)));
        $weak = count(array_filter($bullets, fn ($b) => $this->startsWithWeakOpener($b)));
        $verbRatio = $bullets ? ($strong / count($bullets)) : 0;
        $this->check('keywords', 'action_verbs', 6, (int) round(min($verbRatio / 0.8, 1) * 6) - min($weak, 3),
            __('Bullets start with strong action verbs'),
            __(':strong of :total bullets start with a strong action verb (Designed, Built, Led…). Aim for at least 80%.', ['strong' => $strong, 'total' => count($bullets)]));

        // Achievements are quantified with numbers (6 pts).
        $quantified = count(array_filter($bullets, fn ($b) => preg_match('/\d/', $b)));
        $quantRatio = $bullets ? ($quantified / count($bullets)) : 0;
        $this->check('keywords', 'quantified', 6, (int) round(min($quantRatio / 0.5, 1) * 6),
            __('Achievements are quantified with numbers'),
            __(':count of :total bullets include a number, percentage or metric. Aim for at least half.', ['count' => $quantified, 'total' => count($bullets)]));

        return [
            'score' => $this->pillarScore('keywords'),
            'max' => 40,
            'matched' => $matched,
            'total' => $total,
            'action_verbs' => $strong,
            'quantified' => $quantified,
            'bullets' => count($bullets),
            'list' => array_map(fn ($k) => ['name' => $k['name'], 'matched' => $k['matched']], $list),
        ];
    }

    // ─── Pillar 2: Formatting (30) ──────────────────────────────────────────

    private function formattingPillar(Cv $cv, array $bullets): array
    {
        $info = $cv->personalInfo;

        // Layout reading order (10 pts).
        $layout = match (true) {
            in_array($cv->template, self::SINGLE_COLUMN_TEMPLATES, true) => 10,
            in_array($cv->template, self::SIDEBAR_TEMPLATES, true) => 7,
            default => 0,
        };
        $this->check('formatting', 'layout', 10, $layout,
            __('Single column linear document structure (zero parsing bottlenecks)'),
            $layout === 7
                ? __('The sidebar layout can be read out of order by older parsers. ATS Classic, Timeline or Compact are safest.')
                : __('The ":template" template uses decorative multi-column blocks that some parsers read out of order.', ['template' => $cv->template]));

        // Experience written as bullet points, each short enough to scan (6 pts).
        $descriptions = $cv->experiences->pluck('description')->filter();
        $asBullets = $descriptions->filter(fn ($d) => preg_match('/^\s*[•\-*▪]/mu', $d) && substr_count(trim($d), "\n") >= 1)->count();
        $longBullets = count(array_filter($bullets, fn ($b) => Str::length($b) > 220));
        $bulletScore = $descriptions->isEmpty() ? 0 : (int) round($asBullets / $descriptions->count() * 6) - min($longBullets, 3);
        $this->check('formatting', 'bullets', 6, $bulletScore,
            __('Experience is written as short bullet points'),
            $longBullets
                ? __(':count bullet(s) are longer than 2 lines; split them.', ['count' => $longBullets])
                : __('Write each experience as 3–5 bullet points (one achievement per line) instead of a paragraph.'));

        // Summary: 40–90 words (5 pts).
        $summaryWords = $this->wordCount((string) $info?->summary);
        $summaryScore = match (true) {
            $summaryWords >= 40 && $summaryWords <= 90 => 5,
            $summaryWords >= 25 && $summaryWords <= 130 => 3,
            $summaryWords > 0 => 1,
            default => 0,
        };
        $this->check('formatting', 'summary_length', 5, $summaryScore,
            __('Professional summary has an ideal length (40–90 words)'),
            __('Your summary has :count words. Keep it between 40 and 90 words.', ['count' => $summaryWords]));

        // No emoji, Markdown or decorative symbols anywhere (5 pts).
        $text = $this->corpus($cv, raw: true);
        $emoji = preg_match_all('/[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{1F000}-\x{1F2FF}]/u', $text);
        $markdown = preg_match_all('/\*\*|__|^#{1,6}\s|`/mu', $text);
        $this->check('formatting', 'clean_text', 5, 5 - min($emoji, 3) * 2 - min($markdown, 2) * 2,
            __('Zero emoji, Markdown or decorative symbols'),
            __('Remove :emoji emoji and :markdown Markdown marks (**, #, `). Parsers print them as garbage characters.', ['emoji' => $emoji, 'markdown' => $markdown]));

        // Overall length fits 1–2 pages (4 pts).
        $words = $this->wordCount($text);
        $lengthScore = match (true) {
            $words >= 250 && $words <= 800 => 4,
            $words >= 150 && $words <= 1100 => 2,
            default => 0,
        };
        $this->check('formatting', 'length', 4, $lengthScore,
            __('Resume length fits one page (250–800 words)'),
            $words < 250
                ? __('Your CV has only :count words. Add more detail to experience and projects (aim for 250–800).', ['count' => $words])
                : __('Your CV has :count words. Trim it to 800 or fewer so it fits 1–2 pages.', ['count' => $words]));

        return ['score' => $this->pillarScore('formatting'), 'max' => 30, 'issues' => $this->issues('formatting')];
    }

    // ─── Pillar 3: Section completeness (20) ────────────────────────────────

    private function completenessPillar(Cv $cv): array
    {
        $info = $cv->personalInfo;

        $contactFields = collect([$info?->full_name, $info?->email, $info?->phone, $info?->address])->filter()->count();
        $this->check('completeness', 'contact', 4, $contactFields,
            __('Contact info embedded in document body (not hidden in header/footer)'),
            __('Add your full name, email, phone and city — :count of 4 are filled.', ['count' => $contactFields]));

        $hasProfile = (bool) preg_match('/linkedin|github|behance|dribbble|portfolio|\.dev|\.io|https?:\/\//i', (string) $info?->website);
        $this->check('completeness', 'profile_link', 2, $hasProfile ? 2 : 0,
            __('LinkedIn or portfolio link included'),
            __('Add a LinkedIn or portfolio URL — recruiters open it right after the ATS match.'));

        $summaryWords = $this->wordCount((string) $info?->summary);
        $this->check('completeness', 'summary', 3, $summaryWords >= 20 ? 3 : 0,
            __('Professional summary section present'),
            __('Add a professional summary of at least 20 words.'));

        $completeJobs = $cv->experiences->filter(fn ($e) => $e->company && $e->position && $e->start_date && ($e->end_date || $e->is_current) && $this->wordCount((string) $e->description) >= 15)->count();
        $this->check('completeness', 'experience', 4, $cv->experiences->isEmpty() ? 0 : (int) round($completeJobs / $cv->experiences->count() * 4),
            __('Every experience has company, title, dates and a description'),
            __('Complete each experience entry: company, job title, start/end dates and at least 15 words of description.'));

        $completeEdu = $cv->educations->filter(fn ($e) => $e->institution && $e->degree && ($e->end_date || $e->is_current))->count();
        $this->check('completeness', 'education', 3, $cv->educations->isEmpty() ? 0 : (int) round($completeEdu / $cv->educations->count() * 3),
            __('Education includes degree, institution and graduation year'),
            __('Add your degree, institution and graduation (or expected) year.'));

        $skillCount = $cv->skills->count();
        $this->check('completeness', 'skills', 2, $skillCount >= 6 ? 2 : ($skillCount >= 3 ? 1 : 0),
            __('At least 6 skills listed'),
            __('You list :count skills. Add at least 6 relevant hard and soft skills.', ['count' => $skillCount]));

        $this->check('completeness', 'extras', 2, ($cv->projects->isNotEmpty() ? 1 : 0) + ($cv->languages->isNotEmpty() ? 1 : 0),
            __('Projects and languages sections included'),
            __('Add a projects section and a languages section — both strengthen student and graduate CVs.'));

        $sections = [
            'Contact details' => $contactFields >= 3,
            'Professional summary' => $summaryWords >= 20,
            'Work / internship experience' => $cv->experiences->isNotEmpty(),
            'Education' => $cv->educations->isNotEmpty(),
            'Skills' => $skillCount >= 3,
        ];
        $optional = ['Projects' => $cv->projects->isNotEmpty(), 'Languages' => $cv->languages->isNotEmpty()];

        return [
            'score' => $this->pillarScore('completeness'),
            'max' => 20,
            'sections' => $sections,
            'missing' => array_map(fn ($name) => __($name), array_keys(array_filter($sections, fn ($ok) => ! $ok))),
            'completion' => (int) round((count(array_filter($sections)) + count(array_filter($optional))) / (count($sections) + count($optional)) * 100),
        ];
    }

    // ─── Pillar 4: Error prevention (10) ────────────────────────────────────

    private function syntaxPillar(Cv $cv, array $bullets): array
    {
        $info = $cv->personalInfo;
        $entries = $cv->experiences->map(fn ($e) => ['start' => $e->start_date, 'end' => $e->end_date, 'current' => (bool) $e->is_current, 'future_ok' => false])
            ->merge($cv->educations->map(fn ($e) => ['start' => $e->start_date, 'end' => $e->end_date, 'current' => (bool) $e->is_current, 'future_ok' => true]));

        // Dates parse and make chronological sense (3 pts).
        $badDates = 0;
        foreach ($entries as $entry) {
            $start = $this->parseDate($entry['start']);
            $end = $entry['current'] ? now() : $this->parseDate($entry['end']);
            if (($entry['start'] && ! $start) || (! $entry['current'] && $entry['end'] && ! $end)) {
                $badDates++;
            } elseif ($start && $end && $start->gt($end)) {
                $badDates++;
            } elseif (! $entry['future_ok'] && ! $entry['current'] && $end && $end->gt(now()->addMonth())) {
                $badDates++;
            }
        }
        $this->check('syntax', 'dates_valid', 3, 3 - $badDates,
            __('Standardized date token syntax (MM/YYYY formatting)'),
            __(':count date(s) are invalid, reversed or in the future. Use YYYY-MM and mark current roles as current.', ['count' => $badDates]));

        // One consistent date format within each section (1 pt). Education may use year-only dates.
        $formatOf = fn ($d) => preg_match('/^\d{4}-\d{2}/', $d) ? 'ym' : (preg_match('/^\d{4}$/', trim($d)) ? 'y' : 'other');
        $consistent = fn ($items) => $items->flatMap(fn ($e) => [$e->start_date, $e->is_current ? null : $e->end_date])->filter()->map($formatOf)->unique();
        $expFormats = $consistent($cv->experiences);
        $eduFormats = $consistent($cv->educations);
        $datesConsistent = $expFormats->count() <= 1 && $eduFormats->count() <= 1 && ! $expFormats->merge($eduFormats)->contains('other');
        $this->check('syntax', 'dates_consistent', 1, $datesConsistent ? 1 : 0,
            __('Dates use one consistent format'),
            __('Use the same date format everywhere (e.g. 2024-01 for every start and end date).'));

        $emailOk = $info?->email && filter_var($info->email, FILTER_VALIDATE_EMAIL);
        $this->check('syntax', 'email', 2, $emailOk ? 2 : 0,
            __('Valid email address'),
            __('Add a valid email address in the document body.'));

        $phone = (string) $info?->phone;
        $phoneScore = preg_match('/^\+\d[\d\s\-().]{6,18}$/', $phone) ? 2 : (preg_match('/^[\d\s\-().]{7,20}$/', $phone) ? 1 : 0);
        $this->check('syntax', 'phone', 2, $phoneScore,
            __('Phone number includes the international dial code'),
            __('Write your phone with the country code, e.g. +970 59 123 4567.'));

        // Text hygiene: repeated words, double spaces, bullets starting in lowercase (2 pts).
        $text = $this->corpus($cv, raw: true);
        $repeated = preg_match_all('/\b(\w{2,})\s+\1\b/iu', $text);
        $lowercase = count(array_filter($bullets, fn ($b) => preg_match('/^[a-z]/', $b)));
        $hygieneProblems = $repeated + $lowercase + (preg_match('/[^\s] {2,}[^\s]/', $text) ? 1 : 0);
        $this->check('syntax', 'hygiene', 2, 2 - $hygieneProblems,
            __('No repeated words, double spaces or lowercase bullet starts'),
            __('Fix :count typing issue(s): repeated words, double spaces or bullets starting with a lowercase letter.', ['count' => $hygieneProblems]));

        return ['score' => $this->pillarScore('syntax'), 'max' => 10, 'issues' => $this->issues('syntax')];
    }

    // ─── Results ────────────────────────────────────────────────────────────

    private function check(string $pillar, string $id, int $max, int $score, string $label, string $message): void
    {
        $score = max(0, min($max, $score));
        $this->checks[] = [
            'id' => $id,
            'pillar' => $pillar,
            'label' => $label,
            'message' => $message,
            'max' => $max,
            'score' => $score,
            'passed' => $score === $max,
        ];
    }

    private function pillarScore(string $pillar): int
    {
        return array_sum(array_column(array_filter($this->checks, fn ($c) => $c['pillar'] === $pillar), 'score'));
    }

    private function issues(string $pillar): array
    {
        return array_values(array_map(fn ($c) => $c['message'], array_filter($this->checks, fn ($c) => $c['pillar'] === $pillar && ! $c['passed'])));
    }

    private function fixes(array $keywords): array
    {
        $fixes = [];
        foreach ($this->checks as $check) {
            if ($check['passed']) {
                continue;
            }
            $fixes[] = [
                'type' => match ($check['pillar']) {
                    'keywords' => $check['id'] === 'quantified' ? 'quantify' : 'keywords',
                    'completeness' => 'section',
                    default => 'format',
                },
                'title' => $check['label'],
                'body' => $check['message'],
                'tokens' => $check['id'] === 'keyword_coverage'
                    ? array_slice(array_column(array_filter($keywords['list'], fn ($k) => ! $k['matched']), 'name'), 0, 4)
                    : [],
                'points' => $check['max'] - $check['score'],
            ];
        }

        usort($fixes, fn ($a, $b) => $b['points'] <=> $a['points']);

        return $fixes;
    }

    private function rating(int $score): string
    {
        return match (true) {
            $score >= 85 => 'excellent',
            $score >= 60 => 'good',
            default => 'poor',
        };
    }

    // ─── Text helpers ───────────────────────────────────────────────────────

    /** Experience and project descriptions split into individual bullets / sentences. */
    private function bullets(Cv $cv): array
    {
        $bullets = [];
        foreach ($cv->experiences->pluck('description')->merge($cv->projects->pluck('description'))->filter() as $description) {
            $lines = preg_split('/\r?\n/', trim($description));
            if (count($lines) === 1) {
                $lines = preg_split('/(?<=[.!?])\s+/', $lines[0]);
            }
            foreach ($lines as $line) {
                $line = trim(preg_replace('/^[•\-*▪◦]\s*/u', '', trim($line)));
                if (Str::length($line) >= 8) {
                    $bullets[] = $line;
                }
            }
        }

        return $bullets;
    }

    private function startsWithActionVerb(string $bullet): bool
    {
        $first = Str::lower(Str::before(ltrim($bullet).' ', ' '));

        return in_array(rtrim($first, ',.:;'), self::ACTION_VERBS, true);
    }

    private function startsWithWeakOpener(string $bullet): bool
    {
        return Str::startsWith(Str::lower(ltrim($bullet)), self::WEAK_OPENERS);
    }

    private function corpus(Cv $cv, bool $raw = false): string
    {
        $parts = [
            $cv->personalInfo?->summary,
            $cv->personalInfo?->job_title,
            ...$cv->skills->pluck('name'),
            ...$cv->experiences->flatMap(fn ($e) => [$e->position, $e->company, $e->description]),
            ...$cv->projects->flatMap(fn ($p) => [$p->title, $p->description]),
            ...$cv->educations->flatMap(fn ($e) => [$e->degree, $e->field_of_study, $e->institution]),
            ...$cv->languages->pluck('language'),
        ];

        $text = implode("\n", array_filter($parts));

        return $raw ? $text : Str::lower($text);
    }

    private function normalize(string $text): string
    {
        return ' '.preg_replace('/\s+/u', ' ', Str::lower($text)).' ';
    }

    /** Alias match that must start at a word boundary ("sql" matches "mysql" only via its own alias). */
    private function containsAny(string $haystack, array $aliases): bool
    {
        foreach ($aliases as $alias) {
            if (preg_match('/(?<![a-z0-9])'.preg_quote(Str::lower($alias), '/').'/u', $haystack)) {
                return true;
            }
        }

        return false;
    }

    private function wordCount(string $text): int
    {
        return count(preg_split('/\s+/u', trim($text), -1, PREG_SPLIT_NO_EMPTY));
    }

    private function parseDate(?string $value): ?Carbon
    {
        $value = trim((string) $value);

        if (preg_match('/^(\d{4})-(\d{2})(-\d{2})?$/', $value, $m) && (int) $m[2] >= 1 && (int) $m[2] <= 12) {
            return Carbon::create((int) $m[1], (int) $m[2], 1);
        }
        if (preg_match('/^(\d{2})\/(\d{4})$/', $value, $m) && (int) $m[1] >= 1 && (int) $m[1] <= 12) {
            return Carbon::create((int) $m[2], (int) $m[1], 1);
        }
        if (preg_match('/^(\d{4})$/', $value, $m)) {
            return Carbon::create((int) $m[1], 1, 1);
        }

        return null;
    }

    private function detectRole(string $title): string
    {
        $title = Str::lower($title);
        foreach (self::ROLE_HINTS as $role => $hints) {
            foreach ($hints as $hint) {
                if (str_contains($title, $hint)) {
                    return $role;
                }
            }
        }

        return 'general';
    }
}
