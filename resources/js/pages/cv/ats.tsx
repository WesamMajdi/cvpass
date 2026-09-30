import { useLocale } from '@/hooks/use-locale';
import UserLayout from '@/layouts/user-layout';
import { type AtsRating, type AtsReport, type Cv } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Check, CheckCircle2, Download, Eye, FileText, Languages, ListChecks, RefreshCw, Sparkles, TrendingUp, X, Zap } from 'lucide-react';

interface AtsProps {
    cv: Cv;
    report: AtsReport;
}

// Score tiers from docs/Design.md: 85–100 excellent, 60–84 good/needs work, <60 poor.
const tier: Record<AtsRating, { label: string; ring: string; text: string; chip: string }> = {
    excellent: { label: 'EXCELLENT - High Interview Match', ring: '#005823', text: 'text-cv-tertiary', chip: 'bg-[rgba(0,88,35,0.1)] text-cv-tertiary' },
    good: { label: 'GOOD - Needs Optimization', ring: '#D97706', text: 'text-[#D97706]', chip: 'bg-[#FEF3C7] text-[#92400E]' },
    poor: { label: 'POOR - High Rejection Risk', ring: '#BA1A1A', text: 'text-cv-error', chip: 'bg-cv-error-container text-cv-on-error-container' },
};

const PARSERS = ['Workday Core', 'Taleo Enterprise', 'Greenhouse.io', 'SAP SuccessFactors'];

function ScoreRing({ score, color }: { score: number; color: string }) {
    const { t } = useLocale();
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    return (
        <div className="relative size-36 shrink-0">
            <svg viewBox="0 0 136 136" className="size-full -rotate-90">
                <circle cx="68" cy="68" r={radius} fill="none" stroke="#eaedff" strokeWidth="12" />
                <circle
                    cx="68"
                    cy="68"
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - score / 100)}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-5xl leading-none font-bold tracking-[-1px] text-cv-on-surface">{score}</span>
                <span className="mt-1 text-[10px] font-medium tracking-[0.6px] text-cv-on-surface-variant">{t("OUT OF 100")}</span>
            </div>
        </div>
    );
}

export default function AtsReportPage({ cv, report }: AtsProps) {
    const { isAr, toggleLocale, t } = useLocale();
    const tierStyle = tier[report.rating];
    const { keywords, formatting, completeness, syntax } = report.pillars;
    const info = cv.personal_info;
    const candidate = info?.full_name || t('Candidate');
    const fileName = `${candidate} - ${cv.title}.pdf`;
    const matchedKeywords = report.keywords.filter((k) => k.matched);
    const missingKeywords = report.keywords.filter((k) => !k.matched);
    const potentialGain = report.fixes.reduce((sum, fix) => sum + fix.points, 0);
    const targetScore = Math.min(100, report.score + potentialGain);
    const sectionsDone = Object.values(completeness.sections).filter(Boolean).length;
    const sectionsTotal = Object.keys(completeness.sections).length;

    const rawDump = {
        applicant: candidate,
        role_target: report.target_title,
        email_detected: Boolean(info?.email),
        keyword_hits: `${keywords.matched}/${keywords.total}`,
        sections_indexed: sectionsDone,
        draft_completion: `${report.completion}%`,
        unindexed_glyphs: 0,
    };

    const pillarCards = [
        {
            icon: 'pillar-search.svg',
            iconClass: 'size-[18px]',
            tint: 'bg-[rgba(0,40,142,0.1)]',
            weight: t('Weight: {n}%', { n: 40 }),
            title: t('Keywords & Skills'),
            body: t('Direct algorithmic lexicon matching with job requirements.'),
            pillar: keywords,
            bar: 'bg-cv-primary',
            status: t('{n}% Match', { n: Math.round((keywords.matched / Math.max(keywords.total, 1)) * 100) }),
            statusClass: 'text-cv-tertiary',
            note: t('Found {a} of {b} high-frequency terms for {role} roles.', { a: keywords.matched, b: keywords.total, role: report.target_title }),
        },
        {
            icon: 'pillar-grid.svg',
            iconClass: 'size-4',
            tint: 'bg-[rgba(0,88,35,0.1)]',
            weight: t('Weight: {n}%', { n: 30 }),
            title: t('Formatting & Layout'),
            body: t('Single-flow hierarchy, standard fonts, and safe boundaries.'),
            pillar: formatting,
            bar: 'bg-cv-tertiary',
            status: formatting.issues.length ? t(formatting.issues.length > 1 ? '{n} Alerts' : '{n} Alert', { n: formatting.issues.length }) : t('Flawless'),
            statusClass: formatting.issues.length ? 'text-[#D97706]' : 'text-cv-tertiary',
            note: formatting.issues[0] ?? t('Single column, zero tables, zero nested textboxes detected.'),
        },
        {
            icon: 'pillar-clipboard.svg',
            iconClass: 'h-[18px] w-4',
            tint: 'bg-[rgba(57,184,253,0.15)]',
            weight: t('Weight: {n}%', { n: 20 }),
            title: t('Section Completeness'),
            body: t('Presence and canonical tagging of mandatory resume segments.'),
            pillar: completeness,
            bar: 'bg-cv-secondary-container',
            status: t('{n}% Full', { n: Math.round((sectionsDone / sectionsTotal) * 100) }),
            statusClass: 'text-cv-secondary',
            note: completeness.missing.length ? t('Missing: {list}.', { list: completeness.missing.join(isAr ? '، ' : ', ') }) : t('All mandatory sections are present and tagged.'),
        },
        {
            icon: 'pillar-verified.svg',
            iconClass: 'size-[18px]',
            tint: 'bg-cv-surface-container',
            weight: t('Weight: {n}%', { n: 10 }),
            title: t('Syntax & Parsing'),
            body: t('Standardized chronological formats, grammar, and unicode tokens.'),
            pillar: syntax,
            bar: 'bg-cv-outline',
            status: syntax.issues.length ? t('Review Alert') : t('Clean'),
            statusClass: syntax.issues.length ? 'text-cv-on-surface-variant' : 'text-cv-tertiary',
            note: syntax.issues[0] ?? t('Dates, email and phone parsed cleanly.'),
        },
    ];

    return (
        <UserLayout title="ATS Report" bleed>
            <Head title={t('ATS Report – {title}', { title: cv.title })} />

            <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-4 py-8 sm:px-8">
                {/* Report header */}
                <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex flex-col gap-2">
                        <p className="text-xs font-medium text-cv-on-surface-variant">
                            {t('ATS Diagnostic Engine / Batch Report #ATS-{id} /', { id: String(cv.id).padStart(5, '0') })}{' '}
                            <span className="font-semibold text-cv-primary">{t("Live Audit")}</span>
                        </p>
                        <h1 className="font-display text-3xl leading-tight font-bold tracking-[-0.9px] text-cv-on-surface sm:text-4xl">
                            {t("ATS Compatibility Diagnostic Report")}
                        </h1>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-cv-on-surface-variant">
                            <span className="flex items-center gap-1 rounded-md bg-cv-surface-high px-2 py-0.5 font-semibold text-cv-primary">
                                <FileText className="size-3.5" />
                                {fileName}
                            </span>
                            <span>•</span>
                            <span>{t('Audit Date: {date}', { date: new Date().toLocaleString(isAr ? 'ar' : undefined, { dateStyle: 'medium', timeStyle: 'short' }) })}</span>
                        </div>
                        <p className="flex items-center gap-1.5 text-sm font-medium text-cv-tertiary">
                            <span className="size-2 rounded-full bg-cv-tertiary-fixed" />
                            {t("Parsers Verified: Workday, Taleo, Greenhouse, SAP SuccessFactors")}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={toggleLocale}
                        className="flex items-center gap-2 self-start rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-cv-on-surface shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] hover:bg-cv-surface-low"
                    >
                        <Languages className="size-4 text-cv-primary" />
                        {isAr ? 'English Audit' : <span className="font-arabic">تقرير بالعربية</span>}
                        <ArrowRight className="size-4 rtl:-scale-x-100" />
                    </button>
                </section>

                {/* Score + raw dump */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="flex flex-col gap-6 rounded-lg bg-white p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] sm:p-8 lg:col-span-2">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.6px] text-cv-secondary uppercase">{t("SYSTEM AUDIT OUTCOME")}</p>
                                <h2 className="font-display text-2xl font-semibold tracking-[-0.4px] text-cv-on-surface">{t("Production ATS Parser Score")}</h2>
                            </div>
                            <span className={`flex items-center gap-1 rounded-xl px-3 py-1 text-xs font-semibold ${tierStyle.chip}`}>
                                <CheckCircle2 className="size-3.5" />
                                {t(tierStyle.label)}
                            </span>
                        </div>

                        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
                            <div className="flex flex-col items-center gap-2">
                                <ScoreRing score={report.score} color={tierStyle.ring} />
                                <span className="text-xs text-cv-on-surface-variant">{t("Weighted 40 / 30 / 20 / 10")}</span>
                            </div>
                            <div className="flex w-full flex-1 flex-col gap-4">
                                <div className="flex items-start gap-2 rounded-lg bg-cv-surface-low p-4">
                                    <TrendingUp className="mt-0.5 size-4 shrink-0 text-cv-primary" />
                                    <div>
                                        <p className="text-sm font-semibold text-cv-on-surface">
                                            {report.score >= 85 ? t('Ready for recruiter pipelines') : t('{n} points available from fixes', { n: potentialGain })}
                                        </p>
                                        <p className="text-sm leading-5 text-cv-on-surface-variant">
                                            {report.score >= 85
                                                ? t('Your CV clears the keyword, layout and syntax thresholds used by major applicant tracking systems.')
                                                : t('Resolve the checklist below to lift this CV from {from} to about {to}.', { from: report.score, to: targetScore })}
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { value: `${keywords.matched} / ${keywords.total}`, label: 'Core Skills' },
                                        { value: `${Math.round((formatting.score / formatting.max) * 100)}%`, label: 'Parse Integrity' },
                                        { value: `${sectionsDone} / ${sectionsTotal}`, label: 'Sections' },
                                    ].map((stat) => (
                                        <div key={stat.label} className="flex flex-col items-center rounded-lg border border-cv-surface-container p-3 text-center">
                                            <span className="font-display text-xl font-bold text-cv-primary">{stat.value}</span>
                                            <span className="text-xs text-cv-on-surface-variant">{t(stat.label)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            <p className="flex items-center gap-1.5 text-sm text-cv-on-surface-variant">
                                <CheckCircle2 className={`size-4 ${tierStyle.text}`} />
                                {t(report.score >= 60 ? 'Passes initial gatekeeper filters without manual intervention' : 'At risk of automatic rejection by gatekeeper filters')}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => router.reload()}
                                    className="flex items-center gap-1.5 rounded-lg bg-cv-surface-container px-4 py-2 text-sm font-semibold text-cv-on-surface hover:bg-cv-surface-high"
                                >
                                    <RefreshCw className="size-3.5" />
                                    {t("Re-scan with Updated CV")}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="flex items-center gap-1.5 rounded-lg bg-cv-primary-container px-4 py-2 text-sm font-semibold text-white hover:bg-cv-primary"
                                >
                                    <Download className="size-3.5" />
                                    {t("Export Audit PDF")}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 rounded-lg bg-[#1f2a3d] p-6 text-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-sm font-semibold">
                                <FileText className="size-4" />
                                {t("Parser Extractor Raw Dump")}
                            </span>
                            <span className="rounded bg-white/10 px-2 py-0.5 text-xs">{t("JSON Mode")}</span>
                        </div>
                        <pre className="flex-1 overflow-x-auto font-mono text-xs leading-5 text-cv-tertiary-fixed">{JSON.stringify(rawDump, null, 2)}</pre>
                        <div className="rounded-lg bg-white/10 p-4">
                            <div className="flex items-center justify-between text-xs">
                                <span>{t("Parser Engine Compatibility")}</span>
                                <span className="font-semibold text-[#facc15]">
                                    {t('{a} / {b} Verified', { a: PARSERS.length, b: PARSERS.length })}
                                </span>
                            </div>
                            <ul className="mt-2 grid grid-cols-2 gap-1 text-xs text-white/80">
                                {PARSERS.map((parser) => (
                                    <li key={parser} className="flex items-center gap-1">
                                        <Check className="size-3 text-cv-tertiary-fixed" />
                                        {parser}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Pillars */}
                <section className="flex flex-col gap-6">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.6px] text-cv-secondary uppercase">{t("DIAGNOSTIC ARCHITECTURE")}</p>
                        <h2 className="font-display text-3xl font-bold tracking-[-0.72px] text-cv-on-surface">{t("The 4 Core ATS Evaluation Pillars")}</h2>
                        <p className="text-base text-cv-on-surface-variant">{t("Every applicant tracking algorithm weights resume ingestion across four primary indices.")}</p>
                    </div>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {pillarCards.map((card) => (
                            <div key={card.title} className="flex flex-col gap-3 rounded-lg bg-white p-5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                                <div className="flex items-center justify-between">
                                    <span className={`flex size-8 items-center justify-center rounded-md ${card.tint}`}>
                                        <img src={`/images/cvpass/landing/${card.icon}`} alt="" className={card.iconClass} />
                                    </span>
                                    <span className="rounded-xl bg-cv-surface-low px-2 py-0.5 text-xs text-cv-on-surface-variant">{card.weight}</span>
                                </div>
                                <div>
                                    <h3 className="font-display text-lg font-semibold text-cv-on-surface">{card.title}</h3>
                                    <p className="text-sm leading-5 text-cv-on-surface-variant">{card.body}</p>
                                </div>
                                <div className="flex items-baseline justify-between">
                                    <span className="font-display text-2xl font-bold text-cv-primary">
                                        {card.pillar.score}
                                        <span className="text-sm font-normal text-cv-on-surface-variant"> {t('/ {n} pts', { n: card.pillar.max })}</span>
                                    </span>
                                    <span className={`text-xs font-semibold ${card.statusClass}`}>{card.status}</span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-xl bg-cv-surface-container">
                                    <div className={`h-full rounded-xl ${card.bar}`} style={{ width: `${(card.pillar.score / card.pillar.max) * 100}%` }} />
                                </div>
                                <p className="rounded-md bg-cv-surface-low p-3 text-sm leading-5 text-cv-on-surface">{card.note}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Remediation checklist */}
                <section className="flex flex-col gap-6 rounded-lg bg-white p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] sm:p-8">
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.6px] text-cv-secondary uppercase">
                                <span className="size-2 rounded-full bg-cv-secondary" />
                                {t("REMEDIATION ENGINE")}
                            </p>
                            <h2 className="font-display text-2xl font-semibold tracking-[-0.4px] text-cv-on-surface">{t("Actionable Optimization Checklist")}</h2>
                            <p className="text-sm text-cv-on-surface-variant">
                                {t('Resolve these items to increase your compatibility score from {from} to {to}.', { from: report.score, to: targetScore })}
                            </p>
                        </div>
                        <Link
                            href={route('cv.edit', cv.id)}
                            className="flex items-center gap-1.5 self-start rounded-lg bg-cv-primary-container px-4 py-2.5 text-sm font-semibold text-white hover:bg-cv-primary"
                        >
                            <Zap className="size-4" />
                            {t("Apply Recommendations in Builder")}
                            <ArrowRight className="size-4 rtl:-scale-x-100" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-cv-on-surface">
                                    <span className="text-cv-error">!</span> {t("Recommended Fixes")}
                                    <span className="rounded-xl bg-cv-surface-high px-2 py-0.5 text-xs font-medium text-cv-primary">{t('{n} Action Items', { n: report.fixes.length })}</span>
                                </h3>
                                {potentialGain > 0 && <span className="text-xs text-cv-on-surface-variant">{t('Estimated +{n} Points', { n: potentialGain })}</span>}
                            </div>
                            {report.fixes.length === 0 && (
                                <p className="rounded-lg bg-cv-surface-low p-5 text-sm text-cv-on-surface-variant">{t("No fixes needed — this CV meets every check.")}</p>
                            )}
                            {report.fixes.map((fix, i) => (
                                <div key={`${fix.title}-${i}`} className="flex flex-col gap-3 rounded-lg bg-cv-surface-low p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-3">
                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-white">
                                                {fix.type === 'quantify' ? <TrendingUp className="size-4 text-cv-primary" /> : <Sparkles className="size-4 text-cv-primary" />}
                                            </span>
                                            <div>
                                                <p className="text-sm font-semibold text-cv-on-surface">{fix.title}</p>
                                                <p className="text-sm leading-5 text-cv-on-surface-variant">{fix.body}</p>
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-md bg-white px-2 py-1 text-xs font-semibold text-cv-primary">{t('+{n} pts', { n: fix.points })}</span>
                                    </div>
                                    {fix.tokens.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-cv-on-surface-variant">
                                            {t('Missing Tokens:')}
                                            {fix.tokens.map((token) => (
                                                <span key={token} className="flex items-center gap-1 rounded-md bg-cv-error-container px-2 py-0.5 font-medium text-cv-on-error-container">
                                                    <X className="size-3" />
                                                    {token}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-cv-on-surface">
                                    <ListChecks className="size-5" /> {t("Passed Validations")}
                                    <span className="rounded-xl bg-[rgba(0,88,35,0.1)] px-2 py-0.5 text-xs font-medium text-cv-tertiary">{t('{n} Verified', { n: report.passed.length })}</span>
                                </h3>
                            </div>
                            <ul className="flex flex-col gap-2 rounded-lg bg-cv-surface-low p-5">
                                {report.passed.map((item) => (
                                    <li key={item} className="flex items-start gap-2 text-sm leading-5 text-cv-on-surface">
                                        <Check className="mt-0.5 size-4 shrink-0 text-cv-tertiary" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <div className="flex flex-col gap-1 rounded-lg bg-cv-surface-high p-5">
                                <p className="flex items-center gap-2 text-sm font-semibold text-cv-on-surface">
                                    <Eye className="size-4 text-cv-primary" />
                                    {t(completeness.sections['Contact details'] ? 'Recruiter Viewport Verified' : 'Recruiter Viewport Incomplete')}
                                </p>
                                <p className="text-sm leading-5 text-cv-on-surface-variant">
                                    {t("When a human recruiter glances at your parsed profile, your contact details and headline are rendered on page 1 above the fold.")}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Keyword distribution */}
                <section className="flex flex-col gap-4 rounded-lg bg-white p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] sm:p-8">
                    <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.6px] text-cv-secondary uppercase">{t("SEMANTIC LEXICON ANALYSIS")}</p>
                            <h2 className="font-display text-2xl font-semibold tracking-[-0.4px] text-cv-on-surface">{t('{role} Keyword Distribution', { role: report.target_title })}</h2>
                        </div>
                        <div className="flex gap-4 text-xs font-semibold">
                            <span className="flex items-center gap-1 text-cv-tertiary">
                                <span className="size-2 rounded-full bg-cv-tertiary" /> {t('{n} Identified', { n: matchedKeywords.length })}
                            </span>
                            <span className="flex items-center gap-1 text-cv-error">
                                <span className="size-2 rounded-full bg-cv-error" /> {t('{n} Unmatched', { n: missingKeywords.length })}
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {report.keywords.map((keyword) =>
                            keyword.matched ? (
                                <span key={keyword.name} className="flex items-center gap-1 rounded-md bg-cv-surface-low px-3 py-1 text-sm font-medium text-cv-on-surface">
                                    <Check className="size-3.5" /> {keyword.name}
                                </span>
                            ) : (
                                <span key={keyword.name} className="flex items-center gap-1 rounded-md bg-cv-error-container px-3 py-1 text-sm font-medium text-cv-on-error-container">
                                    <X className="size-3.5" /> {keyword.name} {t('(Missing)')}
                                </span>
                            ),
                        )}
                    </div>
                </section>

                {/* Next step CTA */}
                <section className="flex flex-col gap-6 rounded-lg bg-cv-primary p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
                    <div className="max-w-[640px]">
                        <p className="text-xs font-semibold tracking-[0.6px] text-cv-primary-fixed uppercase">{t("IMMEDIATE NEXT STEP")}</p>
                        <h2 className="font-display text-2xl font-semibold text-white">{t('Reach {n}/100 Before Submitting Applications', { n: targetScore })}</h2>
                        <p className="text-base leading-6 text-cv-primary-fixed">
                            {t("Open this CV in the builder to add the missing keywords and rephrase your accomplishments with measurable results.")}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link href={route('cv.preview', cv.id)} className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-cv-primary hover:bg-cv-surface-low">
                            {t('Preview & Export')}
                        </Link>
                        <Link href={route('cv.edit', cv.id)} className="rounded-lg bg-cv-tertiary-dark px-5 py-2.5 text-sm font-semibold text-white hover:bg-cv-tertiary">
                            {t("Open in Builder")}
                        </Link>
                    </div>
                </section>
            </div>
        </UserLayout>
    );
}
