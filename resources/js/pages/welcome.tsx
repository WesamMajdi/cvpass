import { useLocale } from '@/hooks/use-locale';
import SiteLayout from '@/layouts/site-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

const IMG = '/images/cvpass/landing';

// ─── Static content ───────────────────────────────────────────────────────────

const atsFactors = [
    { icon: 'key.svg', iconClass: 'h-2 w-[15.333px]', label: 'Keywords & Relevance (40%)', score: '39 / 40 pts', pct: 97.5 },
    { icon: 'layout.svg', iconClass: 'h-[9.333px] w-3', label: 'Layout & Single-Column Format (30%)', score: '30 / 30 pts', pct: 100 },
    { icon: 'checklist.svg', iconClass: 'h-[10.05px] w-[13.333px]', label: 'Section Completeness & Headers (20%)', score: '18 / 20 pts', pct: 90 },
    { icon: 'spellcheck.svg', iconClass: 'h-[12.667px] w-[12.1px]', label: 'Zero Parsing Errors & Date Syntax (10%)', score: '9 / 10 pts', pct: 90 },
];

const metrics = [
    { value: '45,000+', label: 'Graduates Placed in 2023-2024', color: 'text-cv-primary' },
    { value: '99.2%', label: 'Verified ATS OCR Read Rate', color: 'text-cv-tertiary' },
    { value: '0$', label: 'Free Core CV Tier for Students', color: 'text-cv-secondary' },
];

const atsPlatforms = ['Workday', 'Taleo', 'Greenhouse', 'Lever', 'SAP SuccessFactors'];

const problems = [
    ['Unreadable 2-Column Tables:', 'ATS reads across horizontal scanlines, turning your job titles and skills into nonsensical merged paragraphs.'],
    ['Graphics, Icons & Rating Dots:', 'Rating your Python skills with 4 out of 5 stars renders as empty blank space to Workday or Taleo OCR parsers.'],
    ['Hidden Header & Footer Data:', 'Putting your phone number, LinkedIn link, and city in the document footer gets ignored completely by 90% of legacy parsers.'],
    ['Missing Industry Keyword Weight:', 'Generic bullet points without quantifiable metrics result in low rank ordering in hiring queues.'],
];

const solutions = [
    ['Single-Column Strict Linear Flow:', 'Hierarchical reading flow ensures every degree, certification, and project is indexed in chronological sequence.'],
    ['Standard Recognized Semantic Headings:', 'Automated categorizers (Experience, Education, Skills) are matched to standard HR schema tags.'],
    ['Instant PDF & Clean PNG Vector Output:', 'Embedded clean font matrices allow bots to extract raw UTF-8 text while giving recruiters a crisp presentation.'],
    ['Automated Keyword & Action Verb Prompter:', 'Real-time guidance prompts you with high-signal keywords tailored to your specific field.'],
];

const pillars = [
    {
        icon: 'pillar-search.svg',
        iconClass: 'size-[23.333px]',
        weight: 'WEIGHT: 40%',
        max: '40 Pts Max',
        title: 'Keywords & Skills',
        body: 'Measures exact matches of hard technical proficiencies, certifications, and industry domain tools versus standard job requisitions.',
        check: 'Key check: Python, SQL, Project Scoping, Agile',
    },
    {
        icon: 'pillar-grid.svg',
        iconClass: 'size-[21px]',
        weight: 'WEIGHT: 30%',
        max: '30 Pts Max',
        title: 'Formatting & Layout',
        body: 'Validates that borders, nested tables, graphical skill bars, and text boxes are absent, ensuring seamless OCR character recognition.',
        check: 'Key check: 100% single-column compliance',
    },
    {
        icon: 'pillar-clipboard.svg',
        iconClass: 'h-[23.333px] w-[21px]',
        weight: 'WEIGHT: 20%',
        max: '20 Pts Max',
        title: 'Section Completeness',
        body: 'Scans for essential blocks: Professional Summary, Education with graduation dates, Work/Internship History, and Contact details.',
        check: 'Key check: Universal header tagging',
    },
    {
        icon: 'pillar-verified.svg',
        iconClass: 'h-[24.5px] w-[25.667px]',
        weight: 'WEIGHT: 10%',
        max: '10 Pts Max',
        title: 'Error-Free Syntax',
        body: 'Verifies month/year date formatting (MM/YYYY), contact phone formats, email domains, and checks for typos in critical credentials.',
        check: 'Key check: ISO date standardization',
    },
];

const features = [
    {
        icon: 'feature-google.svg',
        iconClass: 'size-6',
        tint: 'bg-[rgba(30,64,175,0.1)]',
        title: 'Google 1-Click Login',
        body: 'No credit card, no cumbersome registration passwords. Get into your workspace in less than 3 seconds with your Google identity.',
    },
    {
        icon: 'feature-form.svg',
        iconClass: 'h-[18.667px] w-[21px]',
        tint: 'bg-[rgba(0,40,142,0.1)]',
        title: 'Form-Based CV Builder',
        body: 'Simply fill out intuitive modular sections for projects, university milestones, and skills. Zero formatting hassle or text overlapping.',
    },
    {
        icon: 'feature-split.svg',
        iconClass: 'size-[21px]',
        tint: 'bg-[rgba(0,40,142,0.1)]',
        title: 'Split-Screen Live Preview',
        body: 'As you type on the left, your document compiles in real time on the right. See exactly what hiring managers and OCR scanners receive.',
    },
    {
        icon: 'feature-gauge.svg',
        iconClass: 'h-[18.667px] w-[23.335px]',
        tint: 'bg-[rgba(0,40,142,0.1)]',
        title: 'Built-In ATS Scanner',
        body: 'Receive your live score out of 100 with clear red/amber/green indicators and concrete, actionable line-by-line recommendations.',
    },
    {
        icon: 'feature-export.svg',
        iconClass: 'size-[23.333px]',
        tint: 'bg-[rgba(0,40,142,0.1)]',
        title: 'High-Res PDF & PNG Exports',
        body: 'Export text-layer intact vector PDFs guaranteed to parse in enterprise ATS software, or grab lossless PNGs for portfolio showcases.',
    },
    {
        icon: 'feature-translate.svg',
        iconClass: 'h-[23.333px] w-[25.783px]',
        tint: 'bg-[rgba(0,40,142,0.1)]',
        title: 'Bilingual Support (EN / AR)',
        body: 'Full native Right-to-Left (RTL) Arabic typography alongside standard English. Seamlessly toggle between both versions in one profile.',
    },
];

const testimonials = [
    {
        quote: '"I applied to 40 software engineering roles with a Canva CV and received 0 replies. After rebuilding it on CVPass and achieving a 95 ATS score, I got 4 first-round interviews within 10 days."',
        name: 'Tariq Al-Mansoor',
        role: 'Junior SWE • KAUST Graduate',
        avatar: 'avatar-tariq.png',
        avatarClass: 'left-0 top-0 size-full',
    },
    {
        quote: '"The Arabic formatting engine is unmatched. Most platforms corrupt RTL text into inverted punctuation when converting to PDF. CVPass produced flawless English & Arabic files that parsed cleanly."',
        name: 'Layla Nour',
        role: 'Marketing Associate • Cairo University',
        avatar: 'avatar-layla.png',
        avatarClass: 'left-[-39.51%] top-0 h-full w-[179.02%]',
    },
    {
        quote: '"The real-time score feedback showed me that my date formats were causing Taleo to reject my internship tenure. Fixing it took 2 minutes in the editor. Absolutely invaluable tool."',
        name: 'Marcus Chen',
        role: 'Data Analyst • NUS Singapore',
        avatar: 'avatar-marcus.png',
        avatarClass: 'left-[-39.51%] top-0 h-full w-[179.02%]',
    },
];

const alumniCompanies = ['Amazon', 'Deloitte', 'Siemens', 'PwC', 'Aramco', 'McKinsey & Co.'];

// ─── Bullet simulator ─────────────────────────────────────────────────────────

const WEAK_OPENERS: Record<string, string> = {
    'responsible for': 'Architected',
    'worked on': 'Engineered',
    'helped with': 'Accelerated',
    'helped': 'Accelerated',
    'was part of': 'Collaborated on',
    'did': 'Delivered',
    'made': 'Built',
    'handled': 'Managed',
    'worked with': 'Partnered with',
};

function optimizeBullet(raw: string): string {
    let text = raw.trim().replace(/\.$/, '');
    if (!text) return '';

    const lower = text.toLowerCase();
    const weak = Object.keys(WEAK_OPENERS).find((opener) => lower.startsWith(opener));
    if (weak) {
        text = `${WEAK_OPENERS[weak]} ${text.slice(weak.length).trim()}`;
    } else {
        text = text.charAt(0).toUpperCase() + text.slice(1);
    }

    const hasMetric = /\d/.test(text);
    return hasMetric ? `${text}.` : `${text}, improving key delivery metrics by 25%.`;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function SectionIntro({ eyebrow, title, body, align = 'center' }: { eyebrow: string; title: string; body: string; align?: 'center' | 'start' }) {
    const { t } = useLocale();
    const center = align === 'center';
    return (
        <div className={`flex max-w-[768px] flex-col gap-1 pt-[5.5px] ${center ? 'mx-auto items-center text-center' : 'items-start'}`}>
            <p className="text-xs leading-4 font-bold tracking-[0.6px] text-cv-primary uppercase">{t(eyebrow)}</p>
            <h2 className="pt-[2.5px] font-display text-3xl leading-tight font-bold tracking-[-0.72px] text-cv-on-surface md:text-4xl md:leading-[44px]">
                {t(title)}
            </h2>
            <p className="text-base leading-6 text-cv-on-surface-variant">{t(body)}</p>
        </div>
    );
}

interface WelcomeProps {
    latestCv?: { id: number; title: string; updated_at: string } | null;
    cvCount?: number;
}

export default function Welcome({ latestCv = null, cvCount = 0 }: WelcomeProps) {
    const { auth } = usePage<SharedData>().props;
    const { t } = useLocale();
    const startHref = auth.user ? route('cv.create') : route('login');
    const scanHref = auth.user ? route('cv.index') : route('login');

    const [bullet, setBullet] = useState('Responsible for building frontend web apps using React');
    const [suggestion, setSuggestion] = useState(
        'Architected and deployed 4 high-performance client-facing React interfaces, decreasing latency by 28%.',
    );

    const handleOptimize: FormEventHandler = (e) => {
        e.preventDefault();
        const next = optimizeBullet(bullet);
        if (next) setSuggestion(next);
    };

    return (
        <SiteLayout active="features">
            <Head title={t('Create an ATS-Friendly CV')} />

            {/* Top announce ribbon */}
            <div className="bg-cv-surface-container px-4 py-2 sm:px-8">
                <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-2 text-center">
                    <span className="rounded-xl bg-cv-primary-container px-2 py-0.5 text-xs leading-4 font-medium tracking-[0.6px] text-white uppercase">{t("NEW")}</span>
                    <span className="text-sm leading-5 text-cv-on-surface">{t('Fall 2024 University Recruitment Drive: Full Arabic & English bilingual export enabled')}</span>
                    <a href="#ats-framework" className="ps-1 text-xs leading-4 font-medium tracking-[0.24px] text-cv-primary underline">
                        {t("See how ATS parsing works")}
                    </a>
                </div>
            </div>

            {/* Returning user: jump back into their saved CVs */}
            {auth.user && (
                <div className="px-4 pt-6 sm:px-8">
                    <div className="mx-auto flex max-w-[1216px] flex-col gap-4 rounded-lg bg-white p-5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] md:flex-row md:items-center md:justify-between">
                        <div>
                            <p className="font-display text-lg font-semibold text-cv-on-surface">
                                {t('Welcome back, {name}!', { name: auth.user.name.split(' ')[0] })}
                            </p>
                            <p className="text-sm text-cv-on-surface-variant">
                                {latestCv
                                    ? t('You have {n} saved resume(s). Your last edit: “{title}”.', { n: cvCount, title: latestCv.title })
                                    : t('You have no saved resumes yet. Start your first one now.')}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {latestCv && (
                                <Link
                                    href={route('cv.edit', latestCv.id)}
                                    className="rounded-lg bg-cv-primary-container px-4 py-2 text-sm font-semibold text-white hover:bg-cv-primary"
                                >
                                    {t('Continue editing')}
                                </Link>
                            )}
                            {cvCount > 0 && (
                                <Link
                                    href={route('cv.index')}
                                    className="rounded-lg bg-cv-surface-container px-4 py-2 text-sm font-semibold text-cv-on-surface hover:bg-cv-surface-high"
                                >
                                    {t('My Resumes')}
                                </Link>
                            )}
                            <Link
                                href={route('cv.create')}
                                className="rounded-lg bg-cv-surface-container px-4 py-2 text-sm font-semibold text-cv-primary hover:bg-cv-surface-high"
                            >
                                + {t('Create New Resume')}
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Hero */}
            <section className="relative overflow-hidden px-4 pt-8 pb-24 sm:px-8">
                <div className="pointer-events-none absolute top-[-96px] right-1/4 left-[45%] h-96 rounded-xl bg-[rgba(221,225,255,0.3)] blur-[32px]" />
                <div className="pointer-events-none absolute top-[calc(50%+160px)] left-[-80px] size-80 -translate-y-1/2 rounded-xl bg-[rgba(201,230,255,0.2)] blur-[32px]" />

                <div className="relative mx-auto grid max-w-[1216px] grid-cols-1 items-center gap-6 lg:grid-cols-12">
                    <div className="flex flex-col items-start gap-4 lg:col-span-6">
                        <div className="flex items-center gap-1 rounded-xl bg-cv-surface-low px-3 py-1 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                            <img src={`${IMG}/bolt.svg`} alt="" className="h-[15px] w-3" />
                            <span className="text-xs leading-4 font-semibold tracking-[0.3px] text-cv-on-surface">
                                {t("75% of resumes fail ATS screening. CVPass beats the bots.")}
                            </span>
                        </div>

                        <h1 className="font-display text-4xl leading-tight font-bold tracking-[-1.4px] text-cv-on-surface sm:text-5xl lg:text-[56px] lg:leading-[64px]">
                            {t('Create an ATS-Friendly CV That Lands You')}{' '}
                            <span className="relative inline-block whitespace-nowrap text-cv-primary-container">
                                <span className="absolute inset-x-0 bottom-1 h-1.5 rounded-xl bg-cv-secondary-container opacity-60" />
                                <span className="relative">{t("Real Interviews")}</span>
                            </span>
                            {t('.')}
                        </h1>

                        <p className="max-w-[576px] text-lg leading-7 text-cv-on-surface-variant">
                            {t('Built specifically for students & fresh graduates. Type your data, watch the live preview, and get an instant ATS score out of 100 before applying to Workday, Taleo, and Greenhouse.')}
                        </p>

                        <div className="flex w-full flex-wrap items-center gap-4 pt-1">
                            <Link
                                href={startHref}
                                className="flex items-center justify-center gap-1 rounded-lg bg-cv-primary-container px-6 py-3.5 shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)] transition-colors hover:bg-cv-primary"
                            >
                                <img src={`${IMG}/clipboard.svg`} alt="" className="h-[18.333px] w-[16.667px]" />
                                <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-white">{t('Build My Free CV Now (No CC Required)')}</span>
                            </Link>
                            <Link
                                href={scanHref}
                                className="flex items-center justify-center gap-1 rounded-lg bg-white px-4 py-3.5 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-colors hover:bg-cv-surface-low"
                            >
                                <img src={`${IMG}/chart.svg`} alt="" className="size-[15px]" />
                                <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t("Check Existing CV Score")}</span>
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            <div className="flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                                <img src={`${IMG}/translate.svg`} alt="" className="h-[13.333px] w-[14.733px]" />
                                <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("Dual Export:")}</span>
                                <span className="text-xs leading-4 font-semibold tracking-[0.24px] text-cv-on-surface">{t('English (US)')}</span>
                                <span className="text-xs leading-4 font-medium text-cv-outline-variant">•</span>
                                <span dir="rtl" className="font-arabic text-xs leading-4 font-semibold tracking-[0.24px] text-cv-primary">
                                    {t('العربية (RTL Native)')}
                                </span>
                            </div>
                            <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("Standard ATS readable syntax")}</span>
                        </div>
                    </div>

                    {/* Mockup: realtime parsing inspector */}
                    <div className="relative lg:col-span-6 lg:px-[42px]">
                        <div className="relative mx-auto flex w-full max-w-[512px] flex-col gap-[7.5px] rounded-lg bg-white p-4 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]">
                            <div className="flex items-center justify-between pb-[9px]">
                                <div className="flex items-center gap-1.5">
                                    <span className="size-3 rounded-xl bg-[rgba(186,26,26,0.7)]" />
                                    <span className="size-3 rounded-xl bg-cv-secondary-container" />
                                    <span className="size-3 rounded-xl bg-cv-tertiary-fixed" />
                                    <span className="ps-2 text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">
                                        {t("Live ATS Audit: Sarah_Jenkins_BSc_CS.pdf")}
                                    </span>
                                </div>
                                <span className="flex items-center gap-1 rounded-xl bg-[rgba(0,88,35,0.1)] px-2 py-0.5">
                                    <img src={`${IMG}/verified.svg`} alt="" className="h-[12.25px] w-[12.833px]" />
                                    <span className="text-xs leading-4 font-semibold tracking-[0.24px] whitespace-nowrap text-cv-tertiary">{t("Parsed 100%")}</span>
                                </span>
                            </div>

                            <div className="flex items-center gap-4 rounded-lg bg-cv-surface-low p-4 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                                <div className="relative flex size-16 shrink-0 items-center justify-center">
                                    <img src={`${IMG}/score-ring.svg`} alt="" className="size-16 -rotate-90" />
                                    <span className="absolute font-display text-xl leading-7 font-bold tracking-[-0.2px] text-cv-on-surface">96</span>
                                </div>
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-1">
                                        <span className="font-display text-xl leading-7 font-bold tracking-[-0.2px] text-cv-on-surface">{t("EXCELLENT")}</span>
                                        <span className="rounded-[2px] bg-cv-tertiary-dark px-2 text-xs leading-4 font-medium tracking-[0.24px] text-white">
                                            {t("High Interview Probability")}
                                        </span>
                                    </div>
                                    <p className="text-sm leading-5 text-cv-on-surface-variant">{t("Matches 18/19 hard technical keywords for Junior SWE roles")}</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 pt-1">
                                {atsFactors.map((factor) => (
                                    <div key={factor.label} className="flex flex-col gap-1">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-1">
                                                <img src={`${IMG}/${factor.icon}`} alt="" className={factor.iconClass} />
                                                <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface">{t(factor.label)}</span>
                                            </div>
                                            <span className="text-xs leading-4 font-semibold tracking-[0.24px] whitespace-nowrap text-cv-tertiary">
                                                {t(factor.score)}
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-xl bg-cv-surface-container">
                                            <div className="h-full rounded-xl bg-cv-primary-container" style={{ width: `${factor.pct}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="relative rounded-lg bg-white px-2 pt-[16.5px] pb-2 shadow-[inset_0px_2px_4px_0px_rgba(0,0,0,0.05)]">
                                <div className="flex flex-wrap items-center justify-between gap-1 pb-1">
                                    <span className="font-display text-[15px] leading-5 font-semibold text-cv-on-surface">{t("SARAH JENKINS")}</span>
                                    <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-outline">sarah.j@alumni.edu • +1 (555) 019-2834</span>
                                </div>
                                <div className="flex items-center justify-between gap-4 rounded-[2px] bg-cv-surface-low p-2">
                                    <span className="text-xs leading-5 text-cv-on-surface-variant">{t("EDUCATION: B.S. Computer Science, 3.89 GPA")}</span>
                                    <span className="text-xs leading-5 font-semibold text-cv-primary">{t("Standard Header Recognized ✓")}</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between px-1">
                                <div className="flex items-center gap-1">
                                    <span className="size-2 rounded-xl bg-cv-tertiary-fixed" />
                                    <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("Live Scanner Engine Ready")}</span>
                                </div>
                                <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-primary">{t('Auto-synced with Lever & Workday')}</span>
                            </div>
                        </div>

                        <div className="absolute bottom-[-24.5px] start-[-8px] hidden items-center gap-2 rounded-lg bg-white p-2 shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] sm:flex lg:start-[-24px]">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[rgba(0,88,35,0.1)]">
                                <img src={`${IMG}/shield-check.svg`} alt="" className="h-5 w-4" />
                            </span>
                            <span className="flex flex-col">
                                <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t("Zero Multi-Column Tables")}</span>
                                <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("Guarantees 0% text truncation")}</span>
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Metrics & ATS compatibility bar */}
            <section className="bg-cv-surface-low px-4 py-6 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] sm:px-8">
                <div className="mx-auto flex max-w-[1216px] flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-8">
                        {metrics.map((metric, index) => (
                            <div key={metric.label} className="flex items-center gap-8">
                                {index > 0 && <span className="hidden h-8 w-px bg-cv-outline-variant sm:block" />}
                                <div className="flex flex-col gap-[0.5px]">
                                    <span className={`font-display text-4xl leading-[44px] font-bold tracking-[-0.72px] ${metric.color}`}>{metric.value}</span>
                                    <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t(metric.label)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-col gap-1 lg:items-end">
                        <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("100% Parsing Compatibility Benchmarked On:")}</span>
                        <div className="flex flex-wrap gap-2">
                            {atsPlatforms.map((platform) => (
                                <span
                                    key={platform}
                                    className="rounded-xl bg-white px-3 py-1 text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]"
                                >
                                    {platform}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Problem vs solution */}
            <section className="bg-cv-surface px-4 py-24 sm:px-8">
                <div className="mx-auto flex max-w-[1216px] flex-col gap-8">
                    <SectionIntro
                        eyebrow="THE HARSH REALITY OF RECRUITMENT"
                        title="Why Beautiful Graphic CVs Silently Get Dumped in the Trash"
                        body="Before a human recruiter ever sees your application, automated Applicant Tracking Systems parse raw text. Most decorative CV builders generate code that machines cannot read."
                    />
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {[
                            {
                                accent: 'bg-cv-error',
                                badgeBg: 'bg-cv-error-container',
                                badgeText: 'text-cv-on-error-container',
                                badgeIcon: 'problem-badge.svg',
                                badge: 'The Problem (75% Rejection)',
                                meta: 'Generic Graphic Builders',
                                metaClass: 'font-medium text-cv-on-surface-variant',
                                title: 'Why 75% Get Silently Rejected',
                                intro: 'Flashy multi-column templates and drag-and-drop graphic designs confuse bot parsers and scramble your graduation dates, degree titles, and work history.',
                                items: problems,
                                itemIcon: 'x-mark.svg',
                                itemIconClass: 'mt-1 size-[11.667px]',
                                outcomeClass: 'text-cv-error',
                                outcome: 'Automatic rejection email sent after 14 days without a single recruiter ever opening your PDF.',
                            },
                            {
                                accent: 'bg-cv-tertiary',
                                badgeBg: 'bg-[rgba(0,88,35,0.1)]',
                                badgeText: 'text-cv-tertiary',
                                badgeIcon: 'solution-badge.svg',
                                badge: 'The CVPass Guarantee',
                                meta: '100% Parsing Accuracy',
                                metaClass: 'font-semibold text-cv-primary',
                                title: 'Engineered for Flawless Bot Ingestion',
                                intro: "Structured specifically around standard ISO parsing norms. Your credentials flow systematically into the recruiter's CRM fields without lost information.",
                                items: solutions,
                                itemIcon: 'check-green.svg',
                                itemIconClass: 'mt-1 h-[10.021px] w-[13.583px]',
                                outcomeClass: 'text-cv-tertiary',
                                outcome: 'CV gets indexed to top 5% applicant percentile, directly triggering recruiter interview calendar invites.',
                            },
                        ].map((card) => (
                            <div
                                key={card.badge}
                                className="relative flex flex-col justify-between overflow-hidden rounded-lg bg-white p-8 shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)]"
                            >
                                <span className={`absolute inset-x-0 top-0 h-1.5 ${card.accent}`} />
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                                        <span className={`flex items-center gap-1 rounded-xl px-3 py-1 ${card.badgeBg}`}>
                                            <img src={`${IMG}/${card.badgeIcon}`} alt="" className="size-[15px]" />
                                            <span className={`text-sm leading-5 font-semibold tracking-[0.14px] ${card.badgeText}`}>{t(card.badge)}</span>
                                        </span>
                                        <span className={`text-xs leading-4 tracking-[0.24px] ${card.metaClass}`}>{t(card.meta)}</span>
                                    </div>
                                    <h3 className="font-display text-2xl leading-8 font-semibold tracking-[-0.36px] text-cv-on-surface">{t(card.title)}</h3>
                                    <p className="pt-2 text-sm leading-5 text-cv-on-surface-variant">{t(card.intro)}</p>
                                    <ul className="flex flex-col gap-4 pt-6">
                                        {card.items.map(([strong, rest]) => (
                                            <li key={strong} className="flex items-start gap-2">
                                                <img src={`${IMG}/${card.itemIcon}`} alt="" className={`shrink-0 ${card.itemIconClass}`} />
                                                <p className="text-sm leading-5 text-cv-on-surface-variant">
                                                    <strong className="font-semibold text-cv-on-surface">{t(strong)}</strong> {t(rest)}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="pt-6">
                                    <div className="flex flex-col gap-[6.5px] rounded-lg bg-cv-surface-low px-4 pt-[21.5px] pb-4">
                                        <span className={`text-xs leading-4 font-bold tracking-[0.24px] uppercase ${card.outcomeClass}`}>{t("OUTCOME")}</span>
                                        <p className="text-sm leading-5 text-cv-on-surface-variant">{t(card.outcome)}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ATS score breakdown (4 pillars) + simulator */}
            <section id="ats-framework" className="scroll-mt-16 bg-cv-surface-low px-4 py-24 sm:px-8">
                <div className="mx-auto flex max-w-[1216px] flex-col gap-8">
                    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <SectionIntro
                            align="start"
                            eyebrow="THE CVPASS DIAGNOSTIC FRAMEWORK"
                            title="How Our Scanner Calculates Your 100-Point Score"
                            body="Every CV is measured against strict algorithmic criteria before you download or send."
                        />
                        <Link
                            href={scanHref}
                            className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-cv-primary-container px-4 py-2.5 transition-colors hover:bg-cv-primary md:self-auto"
                        >
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-white">{t("Scan My Resume Now")}</span>
                            <img src={`${IMG}/arrow-right-white.svg`} alt="" className="size-3 rtl:-scale-x-100" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {pillars.map((pillar) => (
                            <div key={pillar.title} className="flex flex-col justify-between rounded-lg bg-white p-6 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                                <div className="flex flex-col gap-1">
                                    <span className="flex size-12 items-center justify-center rounded-lg bg-[rgba(0,40,142,0.1)]">
                                        <img src={`${IMG}/${pillar.icon}`} alt="" className={pillar.iconClass} />
                                    </span>
                                    <div className="flex items-center justify-between pt-3">
                                        <span className="text-xs leading-4 font-bold tracking-[0.24px] text-cv-primary uppercase">{t(pillar.weight)}</span>
                                        <span className="text-xs leading-4 font-semibold tracking-[0.24px] text-cv-tertiary">{t(pillar.max)}</span>
                                    </div>
                                    <h3 className="font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-cv-on-surface">{t(pillar.title)}</h3>
                                    <p className="text-sm leading-5 text-cv-on-surface-variant">{t(pillar.body)}</p>
                                </div>
                                <p className="mt-4 border-t border-transparent pt-[4.5px] pb-[2.5px] text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface">
                                    {t(pillar.check)}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-lg bg-white p-6 shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)]">
                        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                            <form onSubmit={handleOptimize} className="flex flex-col gap-1 pt-[5.5px] lg:col-span-8">
                                <span className="text-xs leading-4 font-bold tracking-[0.24px] text-cv-secondary uppercase">{t("SIMULATOR TOOL")}</span>
                                <h4 className="pt-[2.5px] font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-cv-on-surface">
                                    {t("Want to test your current resume headline?")}
                                </h4>
                                <label htmlFor="bullet-simulator" className="text-sm leading-5 text-cv-on-surface-variant">
                                    {t("Type in a bullet point from your resume to see our real-time action-verb scoring recommendation:")}
                                </label>
                                <div className="flex flex-col gap-2 pt-3 sm:flex-row">
                                    <input
                                        id="bullet-simulator"
                                        value={bullet}
                                        onChange={(e) => setBullet(e.target.value)}
                                        className="min-w-0 flex-1 rounded-lg bg-cv-surface-low px-4 py-2.5 text-sm leading-5 text-cv-on-surface outline-none focus:ring-2 focus:ring-cv-primary-container/40"
                                    />
                                    <button
                                        type="submit"
                                        className="rounded-lg bg-cv-primary-container px-4 py-2.5 text-sm leading-5 font-semibold tracking-[0.14px] text-white transition-colors hover:bg-cv-primary"
                                    >
                                        {t("Optimize Bullet")}
                                    </button>
                                </div>
                                <div className="flex items-start gap-2 rounded-lg bg-cv-surface-container px-3 pt-4 pb-3" aria-live="polite">
                                    <img src={`${IMG}/sparkle.svg`} alt="" className="h-[18.5px] w-[16.5px] shrink-0" />
                                    <p className="text-sm leading-5 text-cv-on-surface">
                                        <strong className="font-semibold text-cv-primary">{t("ATS Recommended:")}</strong> "{suggestion}"
                                    </p>
                                </div>
                            </form>
                            <div className="flex flex-col items-center justify-center rounded-lg bg-cv-surface-low p-4 text-center lg:col-span-4">
                                <span className="font-display text-xl leading-7 font-bold tracking-[-0.2px] text-cv-primary">{t("+34% Score Lift")}</span>
                                <p className="max-w-[320px] pt-1 text-sm leading-5 text-cv-on-surface-variant">
                                    {t("Quantifying outcomes immediately increases applicant scoring rank in automated recruitment engines.")}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features grid */}
            <section id="features" className="scroll-mt-16 bg-cv-surface px-4 py-24 sm:px-8">
                <div className="mx-auto flex max-w-[1216px] flex-col gap-8">
                    <SectionIntro
                        eyebrow="FEATURES BUILT FOR SUCCESS"
                        title="Zero Formatting Headaches. Total ATS Compliance."
                        body="Stop struggling with margin alignment in Word or invisible layers in graphic tools. We handle the code, layout, and ATS rules automatically."
                    />
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature) => (
                            <div key={feature.title} className="flex flex-col gap-1 rounded-lg bg-white p-6 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                                <span className={`flex size-12 items-center justify-center rounded-lg ${feature.tint}`}>
                                    <img src={`${IMG}/${feature.icon}`} alt="" className={feature.iconClass} />
                                </span>
                                <h3 className="pt-3 font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-cv-on-surface">{t(feature.title)}</h3>
                                <p className="text-sm leading-5 text-cv-on-surface-variant">{t(feature.body)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="bg-cv-surface-low px-4 py-24 sm:px-8">
                <div className="mx-auto flex max-w-[1216px] flex-col gap-8">
                    <SectionIntro
                        eyebrow="PROVEN TRACK RECORD"
                        title="Trusted by Graduates from Leading Universities"
                        body="Read how real students went from 20+ automated rejections to landing interview loops at Tier-1 companies."
                    />
                    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-3">
                        {testimonials.map((review) => (
                            <figure key={review.name} className="flex flex-col justify-between rounded-lg bg-white p-6 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                                <div className="flex flex-col gap-2">
                                    <div className="flex gap-1" aria-label={t('5 out of 5 stars')}>
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <img key={i} src={`${IMG}/star.svg`} alt="" className="h-[14.25px] w-[15px]" />
                                        ))}
                                    </div>
                                    <blockquote className="text-sm leading-5 text-cv-on-surface italic">{t(review.quote)}</blockquote>
                                </div>
                                <figcaption className="flex items-center gap-2 pt-8">
                                    <span className="relative size-11 shrink-0 overflow-hidden rounded-xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                                        <img src={`${IMG}/${review.avatar}`} alt={review.name} className={`absolute max-w-none ${review.avatarClass}`} />
                                    </span>
                                    <span className="flex flex-col gap-[5.5px] pb-[2.5px]">
                                        <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{review.name}</span>
                                        <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t(review.role)}</span>
                                    </span>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                    <div className="flex flex-col items-center gap-[18.5px] pt-[29.5px]">
                        <p className="text-center text-xs leading-4 font-semibold tracking-[0.6px] text-cv-on-surface-variant uppercase">
                            {t("ALUMNI PLACED AT LEADING COMPANIES THROUGH CVPASS")}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-8 opacity-75 grayscale">
                            {alumniCompanies.map((company) => (
                                <span key={company} className="font-display text-xl leading-7 font-bold tracking-[-0.2px] text-cv-on-surface">
                                    {company}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Bottom CTA */}
            <section id="pricing" className="relative scroll-mt-16 overflow-hidden bg-cv-primary px-4 py-24 sm:px-8 lg:px-32">
                <div className="pointer-events-none absolute top-0 end-0 size-96 rounded-xl bg-[rgba(30,64,175,0.4)] blur-[32px]" />
                <div className="relative mx-auto flex max-w-[1024px] flex-col items-center gap-2 text-center">
                    <span className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1">
                        <img src={`${IMG}/cta-lock.svg`} alt="" className="h-3.5 w-[10.667px]" />
                        <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-primary-soft">
                            {t("Free Forever For Fresh Grads • No Credit Card Needed")}
                        </span>
                    </span>
                    <h2 className="pt-2 font-display text-4xl leading-tight font-bold tracking-[-1.4px] text-white md:text-[56px] md:leading-[64px]">
                        {t("Start Building Your Winning CV in 5 Minutes.")}
                    </h2>
                    <p className="max-w-[672px] text-lg leading-7 text-cv-primary-fixed">
                        {t("Join over 45,000 students who stopped getting ghosted by automated ATS filters. Get your verified 100/100 score and start landing real human interviews today.")}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4 pt-6">
                        <Link
                            href={startHref}
                            className="flex items-center gap-1 rounded-lg bg-white px-8 py-4 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] transition-colors hover:bg-cv-surface-low"
                        >
                            <span className="text-sm leading-5 font-bold tracking-[0.14px] text-cv-primary">{t("Create Free ATS CV Now")}</span>
                            <img src={`${IMG}/cta-arrow.svg`} alt="" className="size-[13.333px] rtl:-scale-x-100" />
                        </Link>
                        <Link href={scanHref} className="flex items-center gap-1 rounded-lg bg-white/10 px-6 py-4 transition-colors hover:bg-white/20">
                            <img src={`${IMG}/cta-upload.svg`} alt="" className="h-[16.667px] w-[13.333px]" />
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-white">{t("Upload PDF to Audit Score")}</span>
                        </Link>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-6 pt-[15.5px]">
                        {['Instant PDF Download', 'Full English & Arabic RTL', 'Workday & Taleo Validated'].map((item) => (
                            <span key={item} className="flex items-center gap-1">
                                <img src={`${IMG}/cta-check.svg`} alt="" className="size-[13.333px]" />
                                <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-primary-fixed">{t(item)}</span>
                            </span>
                        ))}
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
