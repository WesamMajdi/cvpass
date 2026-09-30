import { CvEducation, CvExperience, CvLanguage, CvPersonalInfo, CvProject, CvSkill } from '@/types';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { type CSSProperties, type ReactNode } from 'react';

interface CvPreviewData {
    title?: string;
    template?: string;
    theme_color?: string;
    font_family?: string;
    personal_info?: CvPersonalInfo | null;
    experiences?: CvExperience[];
    educations?: CvEducation[];
    skills?: CvSkill[];
    languages?: CvLanguage[];
    projects?: CvProject[];
}

interface CvTemplatePreviewProps {
    data: CvPreviewData;
    isPrint?: boolean;
}

/** Template catalogue shared by the builder picker, dashboard labels and ATS scoring. */
export const CV_TEMPLATES = [
    { id: 'classic', name: 'ATS Classic', desc: 'Plain serif single column — maximum parser safety', atsSafe: true },
    { id: 'modern', name: 'Modern Split', desc: 'Dark sidebar with contact, skills and languages', atsSafe: true },
    { id: 'executive', name: 'Executive Header', desc: 'Centered header with corporate elegance', atsSafe: true },
    { id: 'minimal', name: 'Minimalist Swiss', desc: 'Labels in a side column, generous whitespace', atsSafe: true },
    { id: 'timeline', name: 'Career Timeline', desc: 'Vertical timeline for experience and education', atsSafe: true },
    { id: 'compact', name: 'Compact One-Page', desc: 'Dense layout that fits more on one page', atsSafe: true },
    { id: 'elegant', name: 'Elegant Banner', desc: 'Tinted header banner with photo and soft accents', atsSafe: true },
    { id: 'creative', name: 'Clean Creative', desc: 'Color band and two-column body — less ATS-safe', atsSafe: false },
] as const;

const FONT_STACKS: Record<string, string> = {
    inter: "'Inter', 'Cairo', ui-sans-serif, system-ui, sans-serif",
    roboto: "'Roboto', 'Cairo', ui-sans-serif, system-ui, sans-serif",
    outfit: "'Outfit', 'Cairo', ui-sans-serif, system-ui, sans-serif",
    cairo: "'Cairo', 'Inter', ui-sans-serif, system-ui, sans-serif",
};
const SERIF_STACK = "'Merriweather', Georgia, 'Times New Roman', 'Cairo', serif";

const LABELS = {
    en: {
        summary: 'Professional Summary',
        experience: 'Work Experience',
        education: 'Education',
        skills: 'Skills',
        languages: 'Languages',
        projects: 'Projects',
        contact: 'Contact',
        present: 'Present',
        link: 'View project',
        name: 'Your Full Name',
        title: 'Professional Title',
    },
    ar: {
        summary: 'الملخص المهني',
        experience: 'الخبرة العملية',
        education: 'التعليم',
        skills: 'المهارات',
        languages: 'اللغات',
        projects: 'المشاريع',
        contact: 'التواصل',
        present: 'حتى الآن',
        link: 'عرض المشروع',
        name: 'الاسم الكامل',
        title: 'المسمى الوظيفي',
    },
};
type Labels = (typeof LABELS)['en'];

const PROFICIENCY_AR: Record<string, string> = { basic: 'مبتدئ', conversational: 'محادثة', fluent: 'طلاقة', native: 'اللغة الأم' };

// ─── Sample content shown until the user fills a section ─────────────────────

const SAMPLE_INFO: CvPersonalInfo = {
    full_name: 'Alex Morgan',
    job_title: 'Senior Full Stack Engineer',
    email: 'alex.morgan@example.com',
    phone: '+1 (555) 234-5678',
    address: 'San Francisco, CA',
    website: 'https://alexmorgan.dev',
    summary:
        'Results-driven software engineer with 6+ years of experience designing and scaling web applications. Proven track record in TypeScript, React, Laravel, and cloud architectures.',
    avatar_url: '',
};
const SAMPLE_EXPERIENCES: CvExperience[] = [
    {
        company: 'TechSphere Labs',
        position: 'Lead Software Engineer',
        location: 'San Francisco, CA',
        start_date: '2022-03',
        end_date: null,
        is_current: true,
        description:
            '• Architected microservices handling 10M+ daily requests.\n• Led a team of 8 engineers across frontend and backend systems.',
        sort_order: 0,
    },
    {
        company: 'Nexus Digital',
        position: 'Full Stack Developer',
        location: 'Remote',
        start_date: '2019-06',
        end_date: '2022-02',
        is_current: false,
        description: '• Built customer portals with React, Inertia and Laravel.\n• Improved frontend load time by 45%.',
        sort_order: 1,
    },
];
const SAMPLE_EDUCATIONS: CvEducation[] = [
    {
        institution: 'University of California, Berkeley',
        degree: 'B.S. in Computer Science',
        field_of_study: '',
        start_date: '2015',
        end_date: '2019',
        is_current: false,
        grade: '3.8 GPA',
        sort_order: 0,
    },
];
const SAMPLE_SKILLS: CvSkill[] = ['TypeScript', 'React & Inertia', 'PHP & Laravel', 'MySQL', 'Docker & CI/CD', 'Tailwind CSS'].map((name, i) => ({
    name,
    level: 'advanced',
    sort_order: i,
}));
const SAMPLE_LANGUAGES: CvLanguage[] = [
    { language: 'English', proficiency: 'native', sort_order: 0 },
    { language: 'Arabic', proficiency: 'fluent', sort_order: 1 },
];
const SAMPLE_PROJECTS: CvProject[] = [
    {
        title: 'Enterprise Task Orchestrator',
        description: 'Workflow engine built with asynchronous queues and real-time notifications.',
        link: 'https://github.com/example/orchestrator',
        sort_order: 0,
    },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const ARABIC = /[؀-ۿ]/;

function formatDate(value: string | null | undefined, isAr: boolean): string {
    if (!value) return '';
    const match = value.trim().match(/^(\d{4})-(\d{2})/);
    if (!match) return value;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
    return new Intl.DateTimeFormat(isAr ? 'ar-u-nu-latn' : 'en', { month: 'short', year: 'numeric' }).format(date);
}

function dateRange(start: string | null | undefined, end: string | null | undefined, current: boolean, labels: Labels, isAr: boolean) {
    const from = formatDate(start, isAr);
    const to = current ? labels.present : formatDate(end, isAr);
    return [from, to].filter(Boolean).join(' – ');
}

function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}

/** Renders "• item" / "- item" lines as a real list; other lines stay paragraphs. */
function Description({ text, className = '' }: { text?: string | null; className?: string }) {
    if (!text) return null;
    const lines = text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    const isBullet = (line: string) => /^[•\-*▪◦]\s*/.test(line);

    if (!lines.some(isBullet)) {
        return <p className={`leading-relaxed whitespace-pre-line ${className}`}>{text}</p>;
    }

    return (
        <ul className={`list-disc space-y-0.5 ps-4 leading-relaxed ${className}`}>
            {lines.map((line, i) =>
                isBullet(line) ? (
                    <li key={i}>{line.replace(/^[•\-*▪◦]\s*/, '')}</li>
                ) : (
                    <li key={i} className="list-none -ms-4">
                        {line}
                    </li>
                ),
            )}
        </ul>
    );
}

function ContactList({ info, color, className = '', iconClass = 'size-3.5' }: { info: CvPersonalInfo; color?: string; className?: string; iconClass?: string }) {
    const items = [
        { icon: Mail, value: info.email },
        { icon: Phone, value: info.phone },
        { icon: MapPin, value: info.address },
        { icon: Globe, value: info.website?.replace(/^https?:\/\//, '') },
    ].filter((item) => item.value);

    return (
        <div className={className}>
            {items.map(({ icon: Icon, value }) => (
                <span key={value} className="flex min-w-0 items-center gap-1.5">
                    <Icon className={`shrink-0 ${iconClass}`} style={{ color }} />
                    <span dir="ltr" className="break-all">
                        {value}
                    </span>
                </span>
            ))}
        </div>
    );
}

function Photo({ info, className, style }: { info: CvPersonalInfo; className: string; style?: CSSProperties }) {
    if (!info.avatar_url) return null;
    return <img src={info.avatar_url} alt={info.full_name} className={`object-cover ${className}`} style={style} />;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function CvTemplatePreview({ data }: CvTemplatePreviewProps) {
    const template = data.template || 'modern';
    const color = data.theme_color || '#2563eb';
    const info = data.personal_info || SAMPLE_INFO;
    const experiences = data.experiences?.length ? data.experiences : SAMPLE_EXPERIENCES;
    const educations = data.educations?.length ? data.educations : SAMPLE_EDUCATIONS;
    const skills = (data.skills?.length ? data.skills : SAMPLE_SKILLS).filter((s) => s.name);
    const languages = (data.languages?.length ? data.languages : SAMPLE_LANGUAGES).filter((l) => l.language);
    const projects = (data.projects?.length ? data.projects : SAMPLE_PROJECTS).filter((p) => p.title);

    // Section headings follow the CV's own language, not the site's.
    const isAr = data.font_family === 'cairo' || ARABIC.test(`${info.full_name} ${info.job_title} ${info.summary}`);
    const L = isAr ? LABELS.ar : LABELS.en;
    const proficiency = (value?: string) => (isAr ? (PROFICIENCY_AR[value ?? ''] ?? value) : value);

    const name = info.full_name || L.name;
    const jobTitle = info.job_title || L.title;
    const fontFamily = template === 'classic' ? SERIF_STACK : (FONT_STACKS[data.font_family || 'inter'] ?? FONT_STACKS.inter);
    const rootStyle: CSSProperties = { fontFamily, '--cv-accent': color } as CSSProperties;
    const tint = (alpha: string) => `${color}${alpha}`;

    const page = 'w-full min-h-[1050px] bg-white text-slate-800 print:shadow-none';

    // Reusable blocks ---------------------------------------------------------

    const experienceItems = (opts: { dateClass?: string } = {}) =>
        experiences.map((exp, idx) => (
            <div key={idx} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-[13px] font-bold text-slate-900">{exp.position}</span>
                    <span className={`text-[11px] font-medium text-slate-500 ${opts.dateClass ?? ''}`}>
                        {dateRange(exp.start_date, exp.end_date, exp.is_current, L, isAr)}
                    </span>
                </div>
                <div className="text-xs font-semibold" style={{ color }}>
                    {exp.company}
                    {exp.location && <span className="font-normal text-slate-500"> • {exp.location}</span>}
                </div>
                <Description text={exp.description} className="mt-1 text-[11.5px] text-slate-600" />
            </div>
        ));

    const educationItems = () =>
        educations.map((edu, idx) => (
            <div key={idx} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-[13px] font-bold text-slate-900">
                        {edu.degree}
                        {edu.field_of_study && ` — ${edu.field_of_study}`}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">{dateRange(edu.start_date, edu.end_date, edu.is_current, L, isAr)}</span>
                </div>
                <div className="text-xs text-slate-600">
                    {edu.institution}
                    {edu.grade && ` • ${edu.grade}`}
                </div>
            </div>
        ));

    const projectItems = (boxed = false) =>
        projects.map((proj, idx) => (
            <div key={idx} className={`break-inside-avoid ${boxed ? 'rounded-lg border border-slate-200 p-3' : ''}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-[13px] font-bold text-slate-900">{proj.title}</span>
                    {proj.link && (
                        <a href={proj.link} target="_blank" rel="noreferrer" dir="ltr" className="text-[11px] underline" style={{ color }}>
                            {proj.link.replace(/^https?:\/\//, '')}
                        </a>
                    )}
                </div>
                <Description text={proj.description} className="mt-0.5 text-[11.5px] text-slate-600" />
            </div>
        ));

    const languageRows = (className = 'text-xs text-slate-600') => (
        <div className={`space-y-1 ${className}`}>
            {languages.map((lang, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                    <span className="font-medium">{lang.language}</span>
                    <span className="text-[11px] capitalize opacity-75">{proficiency(lang.proficiency)}</span>
                </div>
            ))}
        </div>
    );

    // ═══ 1. ATS CLASSIC — plain serif single column ═══════════════════════════
    if (template === 'classic') {
        const Heading = ({ children }: { children: ReactNode }) => (
            <h2 className="mb-2 border-b border-slate-800 pb-0.5 text-[12px] font-bold tracking-[0.12em] text-slate-900 uppercase">{children}</h2>
        );
        return (
            <div style={rootStyle} className={`${page} flex flex-col gap-5 p-10 text-slate-900`}>
                <header className="text-center">
                    <h1 className="text-[26px] font-bold tracking-wide">{name}</h1>
                    <p className="mt-0.5 text-sm italic">{jobTitle}</p>
                    <p dir="ltr" className="mt-2 text-[11.5px] text-slate-700">
                        {[info.address, info.phone, info.email, info.website?.replace(/^https?:\/\//, '')].filter(Boolean).join('  |  ')}
                    </p>
                </header>
                {info.summary && (
                    <section>
                        <Heading>{L.summary}</Heading>
                        <Description text={info.summary} className="text-[12px] text-slate-800" />
                    </section>
                )}
                <section>
                    <Heading>{L.experience}</Heading>
                    <div className="space-y-3">{experienceItems()}</div>
                </section>
                <section>
                    <Heading>{L.education}</Heading>
                    <div className="space-y-2">{educationItems()}</div>
                </section>
                {skills.length > 0 && (
                    <section>
                        <Heading>{L.skills}</Heading>
                        <p className="text-[12px]">{skills.map((s) => s.name).join(' • ')}</p>
                    </section>
                )}
                {projects.length > 0 && (
                    <section>
                        <Heading>{L.projects}</Heading>
                        <div className="space-y-2">{projectItems()}</div>
                    </section>
                )}
                {languages.length > 0 && (
                    <section>
                        <Heading>{L.languages}</Heading>
                        <p className="text-[12px]">{languages.map((l) => `${l.language} (${proficiency(l.proficiency)})`).join(' • ')}</p>
                    </section>
                )}
            </div>
        );
    }

    // ═══ 2. MODERN SPLIT — dark sidebar ═══════════════════════════════════════
    if (template === 'modern') {
        const SideHeading = ({ children }: { children: ReactNode }) => (
            <h2 className="mb-2.5 border-b border-white/10 pb-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase">{children}</h2>
        );
        const MainHeading = ({ children }: { children: ReactNode }) => (
            <h2 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider uppercase" style={{ color }}>
                <span className="h-3.5 w-1.5 rounded-sm" style={{ backgroundColor: color }} />
                {children}
            </h2>
        );
        return (
            <div style={rootStyle} className={`${page} flex flex-col overflow-hidden md:flex-row print:flex-row`}>
                <aside className="flex w-full flex-col gap-7 bg-slate-900 p-7 text-slate-100 md:w-[34%] print:w-[34%]">
                    {info.avatar_url ? (
                        <Photo info={info} className="mx-auto size-28 rounded-full border-4" style={{ borderColor: tint('99') }} />
                    ) : (
                        <div className="mx-auto flex size-20 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-md" style={{ backgroundColor: color }}>
                            {initials(name)}
                        </div>
                    )}
                    <section>
                        <SideHeading>{L.contact}</SideHeading>
                        <ContactList info={info} color={color} className="space-y-2.5 text-[11.5px] text-slate-300" />
                    </section>
                    {skills.length > 0 && (
                        <section>
                            <SideHeading>{L.skills}</SideHeading>
                            <div className="flex flex-wrap gap-1.5">
                                {skills.map((skill, idx) => (
                                    <span key={idx} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-200">
                                        {skill.name}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}
                    {languages.length > 0 && (
                        <section>
                            <SideHeading>{L.languages}</SideHeading>
                            {languageRows('text-xs text-slate-300')}
                        </section>
                    )}
                </aside>
                <main className="flex w-full flex-col gap-6 p-8 md:w-[66%] print:w-[66%]">
                    <header className="border-b border-slate-200 pb-4">
                        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight text-slate-900">{name}</h1>
                        <p className="mt-1 text-base font-semibold" style={{ color }}>
                            {jobTitle}
                        </p>
                    </header>
                    {info.summary && (
                        <section>
                            <MainHeading>{L.summary}</MainHeading>
                            <Description text={info.summary} className="text-xs text-slate-600" />
                        </section>
                    )}
                    <section>
                        <MainHeading>{L.experience}</MainHeading>
                        <div className="space-y-4">{experienceItems()}</div>
                    </section>
                    <section>
                        <MainHeading>{L.education}</MainHeading>
                        <div className="space-y-3">{educationItems()}</div>
                    </section>
                    {projects.length > 0 && (
                        <section>
                            <MainHeading>{L.projects}</MainHeading>
                            <div className="space-y-2.5">{projectItems(true)}</div>
                        </section>
                    )}
                </main>
            </div>
        );
    }

    // ═══ 3. MINIMALIST SWISS — label column + content column ══════════════════
    if (template === 'minimal') {
        const Row = ({ label, children }: { label: string; children: ReactNode }) => (
            <section className="grid grid-cols-[120px_1fr] gap-6 border-t border-slate-200 pt-4">
                <h2 className="text-[11px] font-semibold tracking-[0.15em] text-slate-400 uppercase">{label}</h2>
                <div>{children}</div>
            </section>
        );
        return (
            <div style={rootStyle} className={`${page} flex flex-col gap-5 p-12`}>
                <header className="flex items-end justify-between gap-6 pb-4">
                    <div>
                        <h1 className="text-[40px] leading-none font-light tracking-tight text-slate-900">{name}</h1>
                        <p className="mt-3 text-sm font-medium tracking-wide" style={{ color }}>
                            {jobTitle}
                        </p>
                    </div>
                    <Photo info={info} className="size-24 shrink-0 rounded-sm grayscale" />
                </header>
                <Row label={L.contact}>
                    <ContactList info={info} color={color} className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[11.5px] text-slate-600" />
                </Row>
                {info.summary && (
                    <Row label={L.summary}>
                        <Description text={info.summary} className="text-[12px] text-slate-700" />
                    </Row>
                )}
                <Row label={L.experience}>
                    <div className="space-y-4">{experienceItems()}</div>
                </Row>
                <Row label={L.education}>
                    <div className="space-y-3">{educationItems()}</div>
                </Row>
                {skills.length > 0 && (
                    <Row label={L.skills}>
                        <p className="text-[12px] leading-relaxed text-slate-700">{skills.map((s) => s.name).join('  /  ')}</p>
                    </Row>
                )}
                {projects.length > 0 && (
                    <Row label={L.projects}>
                        <div className="space-y-2.5">{projectItems()}</div>
                    </Row>
                )}
                {languages.length > 0 && <Row label={L.languages}>{languageRows()}</Row>}
            </div>
        );
    }

    // ═══ 4. CAREER TIMELINE — vertical timeline ═══════════════════════════════
    if (template === 'timeline') {
        const Heading = ({ children }: { children: ReactNode }) => (
            <h2 className="mb-3 inline-block rounded-full px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase" style={{ backgroundColor: color }}>
                {children}
            </h2>
        );
        const Timeline = ({ children }: { children: ReactNode }) => (
            <div className="relative space-y-4 border-s-2 ps-5" style={{ borderColor: tint('40') }}>
                {children}
            </div>
        );
        const Dot = () => <span className="absolute -start-[27px] top-1 size-3 rounded-full border-2 bg-white" style={{ borderColor: color }} />;
        return (
            <div style={rootStyle} className={`${page} flex flex-col gap-6 p-10`}>
                <header className="flex items-center gap-5">
                    {info.avatar_url ? (
                        <Photo info={info} className="size-20 shrink-0 rounded-full ring-4" style={{ '--tw-ring-color': tint('33') } as CSSProperties} />
                    ) : (
                        <div className="flex size-16 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white" style={{ backgroundColor: color }}>
                            {initials(name)}
                        </div>
                    )}
                    <div className="min-w-0">
                        <h1 className="text-[28px] leading-tight font-extrabold text-slate-900">{name}</h1>
                        <p className="text-sm font-semibold" style={{ color }}>
                            {jobTitle}
                        </p>
                        <ContactList info={info} color={color} className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600" />
                    </div>
                </header>
                {info.summary && (
                    <section className="rounded-lg p-4" style={{ backgroundColor: tint('0d') }}>
                        <Description text={info.summary} className="text-[12px] text-slate-700" />
                    </section>
                )}
                <section>
                    <Heading>{L.experience}</Heading>
                    <Timeline>
                        {experienceItems().map((item, i) => (
                            <div key={i} className="relative">
                                <Dot />
                                {item}
                            </div>
                        ))}
                    </Timeline>
                </section>
                <section>
                    <Heading>{L.education}</Heading>
                    <Timeline>
                        {educationItems().map((item, i) => (
                            <div key={i} className="relative">
                                <Dot />
                                {item}
                            </div>
                        ))}
                    </Timeline>
                </section>
                <div className="grid grid-cols-2 gap-6">
                    {skills.length > 0 && (
                        <section>
                            <Heading>{L.skills}</Heading>
                            <div className="flex flex-wrap gap-1.5">
                                {skills.map((s, i) => (
                                    <span key={i} className="rounded-full border px-2.5 py-0.5 text-[11px] text-slate-700" style={{ borderColor: tint('55') }}>
                                        {s.name}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}
                    {languages.length > 0 && (
                        <section>
                            <Heading>{L.languages}</Heading>
                            {languageRows()}
                        </section>
                    )}
                </div>
                {projects.length > 0 && (
                    <section>
                        <Heading>{L.projects}</Heading>
                        <div className="space-y-2.5">{projectItems()}</div>
                    </section>
                )}
            </div>
        );
    }

    // ═══ 5. COMPACT ONE-PAGE — dense, top accent bar ══════════════════════════
    if (template === 'compact') {
        const Heading = ({ children }: { children: ReactNode }) => (
            <h2 className="mb-1.5 text-[11px] font-extrabold tracking-wider uppercase" style={{ color }}>
                {children}
            </h2>
        );
        return (
            <div style={{ ...rootStyle, borderTopColor: color }} className={`${page} flex flex-col gap-3.5 border-t-[6px] px-8 pt-6 pb-8`}>
                <header className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3">
                    <div className="min-w-0">
                        <h1 className="text-2xl leading-tight font-bold text-slate-900">{name}</h1>
                        <p className="text-[13px] font-semibold text-slate-600">{jobTitle}</p>
                    </div>
                    <ContactList info={info} color={color} iconClass="size-3" className="grid shrink-0 grid-cols-2 gap-x-4 gap-y-0.5 text-[10.5px] text-slate-600" />
                </header>
                {info.summary && <Description text={info.summary} className="text-[11px] text-slate-700" />}
                <section>
                    <Heading>{L.experience}</Heading>
                    <div className="space-y-2.5 text-[11px]">{experienceItems()}</div>
                </section>
                <div className="grid grid-cols-[1.4fr_1fr] gap-6">
                    <div className="space-y-3.5">
                        <section>
                            <Heading>{L.education}</Heading>
                            <div className="space-y-2">{educationItems()}</div>
                        </section>
                        {projects.length > 0 && (
                            <section>
                                <Heading>{L.projects}</Heading>
                                <div className="space-y-2">{projectItems()}</div>
                            </section>
                        )}
                    </div>
                    <div className="space-y-3.5">
                        {skills.length > 0 && (
                            <section>
                                <Heading>{L.skills}</Heading>
                                <ul className="grid grid-cols-1 gap-0.5 text-[11px] text-slate-700">
                                    {skills.map((s, i) => (
                                        <li key={i} className="flex items-center gap-1.5">
                                            <span className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
                                            {s.name}
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                        {languages.length > 0 && (
                            <section>
                                <Heading>{L.languages}</Heading>
                                {languageRows('text-[11px] text-slate-700')}
                            </section>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // ═══ 6. ELEGANT BANNER — tinted header, soft accents ══════════════════════
    if (template === 'elegant') {
        const Heading = ({ children }: { children: ReactNode }) => (
            <h2 className="mb-3 flex items-center gap-3 text-[13px] font-semibold tracking-wide text-slate-900">
                {children}
                <span className="h-px flex-1" style={{ backgroundColor: tint('55') }} />
            </h2>
        );
        return (
            <div style={rootStyle} className={`${page} flex flex-col overflow-hidden`}>
                <header className="flex items-center gap-6 px-10 py-8" style={{ backgroundColor: tint('14') }}>
                    <Photo info={info} className="size-28 shrink-0 rounded-full border-4 border-white shadow-md" />
                    <div className="min-w-0 flex-1">
                        <h1 className="text-[32px] leading-tight font-semibold tracking-tight text-slate-900">{name}</h1>
                        <p className="mt-1 text-[15px] font-medium" style={{ color }}>
                            {jobTitle}
                        </p>
                        <ContactList info={info} color={color} className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-slate-600" />
                    </div>
                </header>
                <div className="flex flex-col gap-6 px-10 py-8">
                    {info.summary && (
                        <section>
                            <Heading>{L.summary}</Heading>
                            <Description text={info.summary} className="text-[12px] text-slate-600" />
                        </section>
                    )}
                    <section>
                        <Heading>{L.experience}</Heading>
                        <div className="space-y-4">{experienceItems()}</div>
                    </section>
                    <section>
                        <Heading>{L.education}</Heading>
                        <div className="space-y-3">{educationItems()}</div>
                    </section>
                    {skills.length > 0 && (
                        <section>
                            <Heading>{L.skills}</Heading>
                            <div className="flex flex-wrap gap-2">
                                {skills.map((s, i) => (
                                    <span key={i} className="rounded-md px-2.5 py-1 text-[11px] font-medium" style={{ backgroundColor: tint('14'), color }}>
                                        {s.name}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}
                    <div className="grid grid-cols-2 gap-6">
                        {projects.length > 0 && (
                            <section>
                                <Heading>{L.projects}</Heading>
                                <div className="space-y-2.5">{projectItems()}</div>
                            </section>
                        )}
                        {languages.length > 0 && (
                            <section>
                                <Heading>{L.languages}</Heading>
                                {languageRows()}
                            </section>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // ═══ 7. CLEAN CREATIVE — color band + two-column body ═════════════════════
    if (template === 'creative') {
        const Heading = ({ children }: { children: ReactNode }) => (
            <h2 className="mb-3 text-sm font-extrabold" style={{ color }}>
                {children}
                <span className="mt-1 block h-1 w-8 rounded-full" style={{ backgroundColor: color }} />
            </h2>
        );
        return (
            <div style={rootStyle} className={`${page} flex flex-col overflow-hidden`}>
                <header className="relative px-10 pt-10 pb-14 text-white" style={{ backgroundColor: color }}>
                    <h1 className="text-[34px] leading-tight font-extrabold">{name}</h1>
                    <p className="mt-1 text-[15px] font-medium opacity-90">{jobTitle}</p>
                    {info.avatar_url ? (
                        <Photo info={info} className="absolute end-10 -bottom-12 size-28 rounded-2xl border-4 border-white shadow-lg" />
                    ) : (
                        <div className="absolute end-10 -bottom-10 flex size-20 items-center justify-center rounded-2xl border-4 border-white bg-white text-2xl font-extrabold shadow-lg" style={{ color }}>
                            {initials(name)}
                        </div>
                    )}
                </header>
                <div className="grid grid-cols-[1fr_230px] gap-8 px-10 pt-10 pb-10">
                    <main className="flex flex-col gap-6">
                        {info.summary && (
                            <section>
                                <Heading>{L.summary}</Heading>
                                <Description text={info.summary} className="text-[12px] text-slate-600" />
                            </section>
                        )}
                        <section>
                            <Heading>{L.experience}</Heading>
                            <div className="space-y-4">{experienceItems()}</div>
                        </section>
                        {projects.length > 0 && (
                            <section>
                                <Heading>{L.projects}</Heading>
                                <div className="space-y-2.5">{projectItems(true)}</div>
                            </section>
                        )}
                    </main>
                    <aside className="flex flex-col gap-6">
                        <section>
                            <Heading>{L.contact}</Heading>
                            <ContactList info={info} color={color} className="space-y-2 text-[11px] text-slate-600" />
                        </section>
                        <section>
                            <Heading>{L.education}</Heading>
                            <div className="space-y-3">{educationItems()}</div>
                        </section>
                        {skills.length > 0 && (
                            <section>
                                <Heading>{L.skills}</Heading>
                                <div className="flex flex-wrap gap-1.5">
                                    {skills.map((s, i) => (
                                        <span key={i} className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-white" style={{ backgroundColor: color }}>
                                            {s.name}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}
                        {languages.length > 0 && (
                            <section>
                                <Heading>{L.languages}</Heading>
                                {languageRows()}
                            </section>
                        )}
                    </aside>
                </div>
            </div>
        );
    }

    // ═══ 8. EXECUTIVE HEADER (default) — centered, corporate ══════════════════
    const Heading = ({ children }: { children: ReactNode }) => (
        <h2 className="mb-2.5 text-center text-xs font-bold tracking-[0.2em] text-slate-900 uppercase">
            <span className="inline-flex items-center gap-3">
                <span className="h-px w-10" style={{ backgroundColor: color }} />
                {children}
                <span className="h-px w-10" style={{ backgroundColor: color }} />
            </span>
        </h2>
    );
    return (
        <div style={rootStyle} className={`${page} flex flex-col gap-6 p-10`}>
            <header className="border-b-2 pb-6 text-center" style={{ borderColor: color }}>
                <Photo info={info} className="mx-auto mb-4 size-24 rounded-full border-2" style={{ borderColor: color }} />
                <h1 className="text-[30px] font-bold tracking-[0.04em] text-slate-900 uppercase">{name}</h1>
                <p className="mt-1 text-sm font-semibold tracking-wide" style={{ color }}>
                    {jobTitle}
                </p>
                <ContactList info={info} color={color} className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11.5px] text-slate-600" />
            </header>
            {info.summary && (
                <section>
                    <Heading>{L.summary}</Heading>
                    <Description text={info.summary} className="text-center text-[12px] text-slate-600" />
                </section>
            )}
            <section>
                <Heading>{L.experience}</Heading>
                <div className="space-y-4">{experienceItems()}</div>
            </section>
            <section>
                <Heading>{L.education}</Heading>
                <div className="space-y-3">{educationItems()}</div>
            </section>
            <div className="grid grid-cols-2 gap-8">
                {skills.length > 0 && (
                    <section>
                        <Heading>{L.skills}</Heading>
                        <div className="flex flex-wrap justify-center gap-1.5">
                            {skills.map((s, i) => (
                                <span key={i} className="rounded-full border px-2.5 py-0.5 text-[11px] text-slate-700" style={{ borderColor: tint('55') }}>
                                    {s.name}
                                </span>
                            ))}
                        </div>
                    </section>
                )}
                {languages.length > 0 && (
                    <section>
                        <Heading>{L.languages}</Heading>
                        {languageRows()}
                    </section>
                )}
            </div>
            {projects.length > 0 && (
                <section>
                    <Heading>{L.projects}</Heading>
                    <div className="grid grid-cols-2 gap-3">{projectItems(true)}</div>
                </section>
            )}
        </div>
    );
}
