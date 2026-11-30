import { CV_TEMPLATES, CvTemplatePreview } from '@/components/cv/cv-template-preview';
import UserLayout from '@/layouts/user-layout';
import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import { Cv, CvAtsSummary, CvEducation, CvExperience, CvLanguage, CvProject, CvSkill, type SharedData } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    Camera,
    Check,
    CheckCircle2,
    Eye,
    FolderGit2,
    Gauge,
    GraduationCap,
    IdCard,
    KeyRound,
    Languages,
    Minus,
    Palette,
    Pencil,
    Plus,
    SlidersHorizontal,
    Sparkles,
    Trash2,
    Upload,
    X,
    Zap,
    Lock,
} from 'lucide-react';
import { type ReactNode, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';

interface BuilderProps {
    cv: Cv | null;
    ats?: CvAtsSummary | null;
    /** CV made with a basic-plan credit: basic templates only. */
    isBasic?: boolean;
    basicTemplates?: string[];
}

const THEME_COLORS = [
    { name: 'Royal Blue', value: '#2563eb' },
    { name: 'Indigo', value: '#4f46e5' },
    { name: 'Violet', value: '#7c3aed' },
    { name: 'Emerald', value: '#059669' },
    { name: 'Teal', value: '#0d9488' },
    { name: 'Rose', value: '#e11d48' },
    { name: 'Amber', value: '#d97706' },
    { name: 'Dark Slate', value: '#334155' },
];


const FONTS = [
    { id: 'inter', name: 'Inter (Modern Sans)' },
    { id: 'roboto', name: 'Roboto (Clean & Neutral)' },
    { id: 'outfit', name: 'Outfit (Friendly Geometric)' },
    { id: 'cairo', name: 'Cairo (Arabic & English Optimized)' },
];

const SUMMARY_STARTERS = ['Motivated fresh graduate', 'Proven responsive architecture', 'Collaborative agile team player'];
const ACTION_VERBS = ['Architected', 'Engineered', 'Standardized', 'Refactored', 'Accelerated', 'Launched'];

const AUTOSAVE_DELAY_MS = 3000;

const SECTIONS = [
    { id: 'personal', label: 'Personal' },
    { id: 'summary', label: 'Summary' },
    { id: 'experience', label: 'Experience' },
    { id: 'education', label: 'Education' },
    { id: 'skills', label: 'Skills' },
    { id: 'languages', label: 'Languages' },
    { id: 'design', label: 'Design' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

type BuilderForm = {
    [key: string]: any;
    title: string;
    template: string;
    theme_color: string;
    font_family: string;
    is_published: boolean;
    personal_info: {
        full_name: string;
        job_title: string;
        email: string;
        phone: string;
        address: string;
        website: string;
        summary: string;
        avatar_url: string;
    };
    experiences: CvExperience[];
    educations: CvEducation[];
    skills: CvSkill[];
    languages: CvLanguage[];
    projects: CvProject[];
};

const inputClass =
    'w-full rounded-lg bg-cv-surface-low px-3 py-2.5 text-sm text-cv-on-surface outline-none placeholder:text-cv-outline focus:ring-2 focus:ring-cv-primary-container/40 disabled:opacity-60';
const labelClass = 'text-xs font-medium text-cv-on-surface';

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: ReactNode; children: ReactNode }) {
    return (
        <label className="flex flex-col gap-1.5">
            <span className={labelClass}>{label}</span>
            {children}
            {hint}
            {error && <span className="text-[11px] text-cv-error">{error}</span>}
        </label>
    );
}

function SectionCard({
    id,
    step,
    title,
    subtitle,
    icon,
    action,
    children,
}: {
    id: SectionId;
    step: number;
    title: string;
    subtitle: string;
    icon: ReactNode;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section id={`section-${id}`} data-section={id} className="scroll-mt-40 rounded-lg bg-white p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
            <div className="mb-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-cv-surface-high font-display text-lg font-bold text-cv-primary">
                        {step}
                    </span>
                    <div>
                        <h2 className="font-display text-xl font-semibold tracking-[-0.2px] text-cv-on-surface">{title}</h2>
                        <p className="text-sm text-cv-on-surface-variant">{subtitle}</p>
                    </div>
                </div>
                {action ?? <span className="text-cv-on-surface-variant">{icon}</span>}
            </div>
            {children}
        </section>
    );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
    return (
        <button type="button" onClick={onClick} className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-cv-primary hover:bg-cv-surface-low">
            <Plus className="size-4" /> {children}
        </button>
    );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
    return (
        <button type="button" onClick={onClick} aria-label={label} className="rounded p-1 text-cv-on-surface-variant hover:bg-cv-error-container hover:text-cv-error">
            <Trash2 className="size-4" />
        </button>
    );
}

export default function CvBuilder({ cv, ats, isBasic = false, basicTemplates = [] }: BuilderProps) {
    const { t, isAr } = useLocale();
    const { auth } = usePage<SharedData>().props;
    const isEditing = !!cv?.id;
    const [activeSection, setActiveSection] = useState<SectionId>('personal');
    const [docDir, setDocDir] = useState<'ltr' | 'rtl'>(cv?.font_family === 'cairo' ? 'rtl' : 'ltr');
    const [zoom, setZoom] = useState(1);
    const [newSkill, setNewSkill] = useState('');
    const [lastSavedAt, setLastSavedAt] = useState<Date | null>(cv ? new Date(cv.updated_at) : null);
    const formColumn = useRef<HTMLDivElement>(null);
    const avatarInput = useRef<HTMLInputElement>(null);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [avatarError, setAvatarError] = useState<string | null>(null);

    const form = useForm<BuilderForm>({
        title: cv?.title || 'My Professional Resume',
        template: cv?.template || 'modern',
        theme_color: cv?.theme_color || '#2563eb',
        font_family: cv?.font_family || 'inter',
        is_published: cv?.is_published ?? false,

        personal_info: {
            full_name: cv?.personal_info?.full_name || '',
            job_title: cv?.personal_info?.job_title || '',
            email: cv?.personal_info?.email || '',
            phone: cv?.personal_info?.phone || '',
            address: cv?.personal_info?.address || '',
            website: cv?.personal_info?.website || '',
            summary: cv?.personal_info?.summary || '',
            avatar_url: cv?.personal_info?.avatar_url || '',
        },

        experiences:
            cv?.experiences && cv.experiences.length > 0
                ? cv.experiences
                : [{ company: '', position: '', location: '', start_date: '', end_date: '', is_current: false, description: '', sort_order: 0 }],

        educations:
            cv?.educations && cv.educations.length > 0
                ? cv.educations
                : [{ institution: '', degree: '', field_of_study: '', start_date: '', end_date: '', is_current: false, grade: '', sort_order: 0 }],

        skills: cv?.skills && cv.skills.length > 0 ? cv.skills : [],

        languages: cv?.languages && cv.languages.length > 0 ? cv.languages : [{ language: '', proficiency: 'fluent', sort_order: 0 }],

        projects: cv?.projects && cv.projects.length > 0 ? cv.projects : [],
    });

    const info = form.data.personal_info;
    // Template thumbnails re-render 8 previews, so let them lag slightly behind typing.
    const thumbnailData = useDeferredValue(form.data);
    const setInfo = (field: keyof typeof info, value: string) => form.setData('personal_info', { ...info, [field]: value });

    const isAutosave = useRef(false);

    // Untouched placeholder rows would fail "required" validation, so drop fully empty ones.
    form.transform((data) => ({
        ...data,
        experiences: data.experiences.filter((e) => e.company || e.position || e.description),
        educations: data.educations.filter((e) => e.institution || e.degree),
        languages: data.languages.filter((l) => l.language),
        projects: data.projects.filter((p) => p.title || p.description),
        autosave: isAutosave.current,
    }));

    const save = (onSuccess?: () => void, autosave = false) => {
        if (form.processing) return;
        isAutosave.current = autosave;
        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                // The saved content becomes the new baseline, so isDirty resets until the next edit.
                form.setDefaults();
                setLastSavedAt(new Date());
                if (!isEditing) clearDraft();
                onSuccess?.();
            },
            onFinish: () => {
                isAutosave.current = false;
            },
        };
        if (isEditing) {
            form.put(route('cv.update', cv.id), options);
        } else {
            form.post(route('cv.store'), { ...options, preserveState: false });
        }
    };

    // Existing CVs: save quietly a few seconds after the user stops typing.
    useEffect(() => {
        if (!isEditing || !form.isDirty || form.processing) return;
        const timer = setTimeout(() => save(undefined, true), AUTOSAVE_DELAY_MS);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.data, isEditing]);

    // New (never saved) CVs: keep a local draft so nothing is lost if the tab closes.
    const draftKey = `cvpass-new-cv-draft-${auth.user?.id ?? 'guest'}`;
    const [restoredDraft, setRestoredDraft] = useState(false);

    function clearDraft() {
        try {
            localStorage.removeItem(draftKey);
        } catch {
            // Storage unavailable.
        }
    }

    useEffect(() => {
        if (isEditing) return;
        try {
            const saved = localStorage.getItem(draftKey);
            if (saved) {
                form.setData(JSON.parse(saved));
                setRestoredDraft(true);
            }
        } catch {
            clearDraft();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (isEditing || !form.isDirty) return;
        const timer = setTimeout(() => {
            try {
                localStorage.setItem(draftKey, JSON.stringify(form.data));
            } catch {
                // Storage full or unavailable: the draft just isn't kept.
            }
        }, 800);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.data, isEditing]);

    const discardDraft = () => {
        clearDraft();
        form.reset();
        setRestoredDraft(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        save();
    };

    const continueToExport = () => save(() => isEditing && router.visit(route('cv.preview', cv.id)));

    /* Dynamic array helpers */
    const addExperience = () =>
        form.setData('experiences', [
            ...form.data.experiences,
            { company: '', position: '', location: '', start_date: '', end_date: '', is_current: false, description: '', sort_order: form.data.experiences.length },
        ]);
    const removeExperience = (index: number) => form.setData('experiences', form.data.experiences.filter((_, i) => i !== index));
    const updateExperience = (index: number, field: keyof CvExperience, val: any) => {
        const updated = [...form.data.experiences];
        updated[index] = { ...updated[index], [field]: val };
        form.setData('experiences', updated);
    };

    const addEducation = () =>
        form.setData('educations', [
            ...form.data.educations,
            { institution: '', degree: '', field_of_study: '', start_date: '', end_date: '', is_current: false, grade: '', sort_order: form.data.educations.length },
        ]);
    const removeEducation = (index: number) => form.setData('educations', form.data.educations.filter((_, i) => i !== index));
    const updateEducation = (index: number, field: keyof CvEducation, val: any) => {
        const updated = [...form.data.educations];
        updated[index] = { ...updated[index], [field]: val };
        form.setData('educations', updated);
    };

    const addSkill = () => {
        const names = newSkill
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s && !form.data.skills.some((skill) => skill.name.toLowerCase() === s.toLowerCase()));
        if (names.length === 0) return;
        form.setData('skills', [
            ...form.data.skills,
            ...names.map((name, i) => ({ name, level: 'intermediate', category: '', sort_order: form.data.skills.length + i })),
        ]);
        setNewSkill('');
    };
    const removeSkill = (index: number) => form.setData('skills', form.data.skills.filter((_, i) => i !== index));

    const addLanguage = () => form.setData('languages', [...form.data.languages, { language: '', proficiency: 'fluent', sort_order: form.data.languages.length }]);
    const removeLanguage = (index: number) => form.setData('languages', form.data.languages.filter((_, i) => i !== index));
    const updateLanguage = (index: number, field: keyof CvLanguage, val: any) => {
        const updated = [...form.data.languages];
        updated[index] = { ...updated[index], [field]: val };
        form.setData('languages', updated);
    };

    const addProject = () => form.setData('projects', [...form.data.projects, { title: '', description: '', link: '', sort_order: form.data.projects.length }]);
    const removeProject = (index: number) => form.setData('projects', form.data.projects.filter((_, i) => i !== index));
    const updateProject = (index: number, field: keyof CvProject, val: any) => {
        const updated = [...form.data.projects];
        updated[index] = { ...updated[index], [field]: val };
        form.setData('projects', updated);
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            setAvatarError(t('The photo must be 2 MB or smaller.'));
            return;
        }

        setAvatarError(null);
        setAvatarUploading(true);
        try {
            const body = new FormData();
            body.append('avatar', file);
            const xsrf = decodeURIComponent(document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)?.[1] ?? '');
            const response = await fetch(route('cv.avatar'), {
                method: 'POST',
                body,
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrf, 'X-Requested-With': 'XMLHttpRequest' },
            });
            const json = await response.json().catch(() => ({}));
            if (!response.ok) {
                setAvatarError(json?.errors?.avatar?.[0] ?? json?.message ?? t('Upload failed. Please try another image.'));
                return;
            }
            setInfo('avatar_url', json.url);
        } catch {
            setAvatarError(t('Upload failed. Check your connection and try again.'));
        } finally {
            setAvatarUploading(false);
        }
    };

    const appendToSummary =(text: string) => setInfo('summary', info.summary ? `${info.summary.trimEnd()} ${text}.` : `${text}.`);
    const appendVerb = (index: number, verb: string) => {
        const current = form.data.experiences[index].description || '';
        updateExperience(index, 'description', current ? `${current.trimEnd()}\n• ${verb} ` : `• ${verb} `);
    };

    const summaryWords = useMemo(() => info.summary.trim().split(/\s+/).filter(Boolean).length, [info.summary]);

    // Highlight the stepper item for the section currently in view.
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
                if (visible) setActiveSection((visible.target as HTMLElement).dataset.section as SectionId);
            },
            { rootMargin: '-160px 0px -55% 0px' },
        );
        formColumn.current?.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    const scrollTo = (id: SectionId) => document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const activeIndex = SECTIONS.findIndex((s) => s.id === activeSection);
    const saveStatus = form.processing
        ? t('Saving…')
        : form.isDirty
          ? t('Unsaved changes')
          : lastSavedAt
            ? t('Saved {time}', { time: lastSavedAt.toLocaleTimeString(isAr ? 'ar' : [], { hour: '2-digit', minute: '2-digit' }) })
            : t('Not saved yet');

    return (
        <UserLayout title={isEditing ? 'Edit CV' : 'New CV'} bleed>
            <Head title={t('{title} - Editor', { title: form.data.title || t('Resume Builder') })} />

            {/* Builder sub-bar */}
            <div className="sticky top-16 z-30 border-b border-cv-surface-container bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="hidden items-center gap-1.5 rounded-xl bg-[rgba(0,88,35,0.1)] px-2.5 py-1 text-xs font-semibold text-cv-tertiary sm:flex">
                            <span className="size-2 rounded-full bg-cv-tertiary-fixed" /> {t("ATS Engine: Connected")}
                        </span>
                        <label className="flex min-w-0 items-center gap-1.5">
                            <input
                                value={form.data.title}
                                onChange={(e) => form.setData('title', e.target.value)}
                                aria-label={t("Resume title")}
                                className="w-48 min-w-0 truncate rounded-md bg-transparent px-1 py-0.5 text-sm font-semibold text-cv-on-surface outline-none hover:bg-cv-surface-low focus:bg-cv-surface-low sm:w-64"
                            />
                            <Pencil className="size-3.5 shrink-0 text-cv-on-surface-variant" />
                        </label>
                        {form.errors.title && <span className="text-xs text-cv-error">{form.errors.title}</span>}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1 rounded-lg border border-cv-surface-container p-0.5 text-xs">
                            <button
                                type="button"
                                onClick={() => setDocDir('ltr')}
                                className={cn('rounded-md px-2 py-1 font-semibold', docDir === 'ltr' ? 'bg-cv-surface-high text-cv-primary' : 'text-cv-on-surface-variant')}
                            >
                                {t("English LTR")}
                            </button>
                            <button
                                type="button"
                                onClick={() => setDocDir('rtl')}
                                className={cn('rounded-md px-2 py-1 font-arabic', docDir === 'rtl' ? 'bg-cv-surface-high font-semibold text-cv-primary' : 'text-cv-on-surface-variant')}
                            >
                                {t("العربية RTL")}
                            </button>
                        </div>
                        {ats && (
                            <div className="flex flex-col gap-0.5 rounded-lg bg-cv-surface-low px-3 py-1" title={t("Score from the last saved version")}>
                                <span className="flex items-center gap-2 text-xs text-cv-on-surface">
                                    {t("ATS Compatibility")} <strong className="text-cv-primary">{ats.score}%</strong>
                                </span>
                                <span className="h-1 w-32 overflow-hidden rounded-full bg-cv-surface-container">
                                    <span className="block h-full rounded-full bg-cv-primary" style={{ width: `${ats.score}%` }} />
                                </span>
                            </div>
                        )}
                        {isEditing && (
                            <Link href={route('cv.ats', cv.id)} className="flex items-center gap-1 text-sm font-semibold text-cv-primary hover:underline">
                                <Zap className="size-4" /> {t("Keywords Scan")}
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="mx-auto grid max-w-[1280px] grid-cols-1 gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                {/* Form column */}
                <div ref={formColumn} className="flex min-w-0 flex-col gap-6 pb-28">
                    {restoredDraft && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-cv-surface-high p-4 text-sm text-cv-on-surface">
                            <span>{t('We restored your unsaved draft from last time.')}</span>
                            <button type="button" onClick={discardDraft} className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-cv-error hover:bg-cv-error-container">
                                {t('Discard draft')}
                            </button>
                        </div>
                    )}

                    {/* Workflow stepper */}
                    <nav className="rounded-lg bg-white p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="flex items-center gap-2 text-sm font-semibold text-cv-on-surface">
                                <SlidersHorizontal className="size-4" /> {t("Structured Builder Workflow")}
                            </span>
                            <span className="text-xs text-cv-on-surface-variant">
                                {t('Section {a} of {b} active', { a: activeIndex + 1, b: SECTIONS.length })}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {SECTIONS.map((section, i) => (
                                <button
                                    key={section.id}
                                    type="button"
                                    onClick={() => scrollTo(section.id)}
                                    className={cn(
                                        'flex items-center gap-1 rounded-xl px-3 py-1 text-xs font-medium transition-colors',
                                        activeSection === section.id ? 'bg-cv-surface-high font-semibold text-cv-primary' : 'bg-cv-surface-low text-cv-on-surface-variant hover:text-cv-primary',
                                    )}
                                >
                                    {activeSection === section.id && <span className="size-1.5 rounded-full bg-cv-primary" />}
                                    {i + 1}. {t(section.label)}
                                </button>
                            ))}
                        </div>
                    </nav>

                    {/* 1. Contact */}
                    <SectionCard id="personal" step={1} title={t("Contact & Identification")} subtitle={t("Machine parsers extract these fields into your master applicant profile.")} icon={<IdCard className="size-5" />}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field label={t("Full Legal Name *")} error={form.errors['personal_info.full_name']}>
                                <input className={inputClass} value={info.full_name} onChange={(e) => setInfo('full_name', e.target.value)} placeholder={t("e.g. Omar Al-Mansoor")} />
                            </Field>
                            <Field label={t("Target Job Title *")} error={form.errors['personal_info.job_title']}>
                                <input className={inputClass} value={info.job_title} onChange={(e) => setInfo('job_title', e.target.value)} placeholder={t("e.g. Junior Software Engineer")} />
                            </Field>
                            <Field label={t("Primary Email Address *")} error={form.errors['personal_info.email']}>
                                <input type="email" className={inputClass} value={info.email} onChange={(e) => setInfo('email', e.target.value)} placeholder={t("name@example.com")} />
                            </Field>
                            <Field
                                label={t("Phone Number *")}
                                error={form.errors['personal_info.phone']}
                                hint={
                                    /^\+\d/.test(info.phone) ? (
                                        <span className="flex items-center gap-1 text-[11px] text-cv-on-surface-variant">
                                            <CheckCircle2 className="size-3 text-cv-tertiary" /> {t("Parsable international dial code detected")}
                                        </span>
                                    ) : null
                                }
                            >
                                <input className={inputClass} value={info.phone} onChange={(e) => setInfo('phone', e.target.value)} placeholder="+966 50 123 4567" />
                            </Field>
                            <Field label={t("Location (City, Country)")}>
                                <input className={inputClass} value={info.address} onChange={(e) => setInfo('address', e.target.value)} placeholder={t("Riyadh, Saudi Arabia")} />
                            </Field>
                            <Field label={t("LinkedIn / Portfolio URL")}>
                                <input className={inputClass} value={info.website} onChange={(e) => setInfo('website', e.target.value)} placeholder={t("linkedin.com/in/your-name")} />
                            </Field>
                            <div className="flex items-center gap-4 rounded-lg bg-cv-surface-low p-3 sm:col-span-2">
                                <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white text-cv-outline">
                                    {info.avatar_url ? (
                                        <img src={info.avatar_url} alt="Profile photo" className="size-full object-cover" />
                                    ) : (
                                        <Camera className="size-6" />
                                    )}
                                </span>
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <span className={labelClass}>{t('Profile Photo (optional — skip it if you prefer; most ATS ignore photos)')}</span>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => avatarInput.current?.click()}
                                            disabled={avatarUploading}
                                            className="flex items-center gap-1.5 rounded-lg bg-cv-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-cv-primary-container disabled:opacity-60"
                                        >
                                            <Upload className="size-3.5" />
                                            {t(avatarUploading ? 'Uploading…' : info.avatar_url ? 'Change Photo' : 'Upload Photo')}
                                        </button>
                                        {info.avatar_url && (
                                            <button
                                                type="button"
                                                onClick={() => setInfo('avatar_url', '')}
                                                className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-cv-error hover:bg-cv-error-container"
                                            >
                                                {t("Remove")}
                                            </button>
                                        )}
                                    </div>
                                    <span className="text-[11px] text-cv-on-surface-variant">{t("JPG, PNG or WEBP — up to 2 MB.")}</span>
                                    {avatarError && <span className="text-[11px] text-cv-error">{avatarError}</span>}
                                </div>
                                <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarChange} />
                            </div>
                        </div>
                    </SectionCard>

                    {/* 2. Summary */}
                    <SectionCard id="summary" step={2} title={t("Professional Summary")} subtitle={t("A 40–65 word pitch loaded with your target role's keywords.")} icon={<Sparkles className="size-5" />}>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-cv-primary">
                            <Sparkles className="size-3.5" /> {t('Recommended Action Starters (Click to Append):')}
                        </p>
                        <div className="mb-3 flex flex-wrap gap-2">
                            {SUMMARY_STARTERS.map((starter) => (
                                <button
                                    key={starter}
                                    type="button"
                                    onClick={() => appendToSummary(t(starter))}
                                    className="rounded-md border border-cv-surface-container px-2 py-1 text-xs text-cv-on-surface hover:bg-cv-surface-low"
                                >
                                    + {t(starter)}
                                </button>
                            ))}
                        </div>
                        <textarea
                            rows={5}
                            value={info.summary}
                            onChange={(e) => setInfo('summary', e.target.value)}
                            className={cn(inputClass, 'text-base leading-7')}
                            placeholder={t("Diligent and innovative graduate with verified background in…")}
                        />
                        <div className="mt-2 flex justify-between text-xs text-cv-on-surface-variant">
                            <span>{t("Optimal length: 40 - 65 words")}</span>
                            <span className={summaryWords >= 40 && summaryWords <= 65 ? 'font-semibold text-cv-tertiary' : ''}>{t('{n} words', { n: summaryWords })}</span>
                        </div>
                    </SectionCard>

                    {/* 3. Experience & projects */}
                    <SectionCard
                        id="experience"
                        step={3}
                        title={t("Experience & Internships")}
                        subtitle={t("Focus on results with action verbs: Spearheaded, Accelerated, Built, Refactored.")}
                        icon={<Briefcase className="size-5" />}
                        action={<AddButton onClick={addExperience}>{t("Add Position")}</AddButton>}
                    >
                        <div className="flex flex-col gap-4">
                            {form.data.experiences.map((exp, idx) => (
                                <div key={idx} className="flex flex-col gap-3 rounded-lg bg-cv-surface-low p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="flex items-center gap-2 text-sm font-semibold text-cv-on-surface">
                                            <Briefcase className="size-4 text-cv-primary" />
                                            {exp.position || t('New Position')}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            {exp.is_current && (
                                                <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-cv-tertiary">{t("Current / Recent")}</span>
                                            )}
                                            <RemoveButton onClick={() => removeExperience(idx)} label={t("Remove position")} />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <input className={cn(inputClass, 'bg-white')} value={exp.company} onChange={(e) => updateExperience(idx, 'company', e.target.value)} placeholder={t("Company / Employer *")} aria-label={t("Company")} />
                                        <input className={cn(inputClass, 'bg-white')} value={exp.location || ''} onChange={(e) => updateExperience(idx, 'location', e.target.value)} placeholder={t("Location (e.g. Riyadh, KSA — Hybrid)")} aria-label={t("Location")} />
                                        <div className="grid grid-cols-2 gap-2">
                                            <input className={cn(inputClass, 'bg-white')} value={exp.start_date || ''} onChange={(e) => updateExperience(idx, 'start_date', e.target.value)} placeholder={t("Start (2024-07)")} aria-label={t("Start date")} />
                                            <input
                                                className={cn(inputClass, 'bg-white')}
                                                disabled={exp.is_current}
                                                value={exp.is_current ? 'Present' : exp.end_date || ''}
                                                onChange={(e) => updateExperience(idx, 'end_date', e.target.value)}
                                                placeholder={t("End (2024-12)")}
                                                aria-label={t("End date")}
                                            />
                                        </div>
                                        <input className={cn(inputClass, 'bg-white')} value={exp.position} onChange={(e) => updateExperience(idx, 'position', e.target.value)} placeholder={t("Position / Job Title *")} aria-label={t("Position")} />
                                    </div>
                                    {(form.errors[`experiences.${idx}.company`] || form.errors[`experiences.${idx}.position`]) && (
                                        <p className="text-[11px] text-cv-error">{t("Company and position are required.")}</p>
                                    )}
                                    <label className="flex items-center gap-2 text-xs text-cv-on-surface">
                                        <input type="checkbox" checked={exp.is_current} onChange={(e) => updateExperience(idx, 'is_current', e.target.checked)} className="size-4 accent-cv-primary" />
                                        {t("I currently work here")}
                                    </label>
                                    <Field label={t("Impact Bullet Points (One per line for optimal ATS recognition):")}>
                                        <textarea
                                            rows={4}
                                            value={exp.description || ''}
                                            onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                                            className={cn(inputClass, 'bg-white')}
                                            placeholder={t("• Architected and shipped 6 reusable React components, cutting duplication by 28%.")}
                                        />
                                    </Field>
                                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-cv-on-surface-variant">
                                        {t('Recommended verbs:')}
                                        {ACTION_VERBS.slice(0, 4).map((verb) => (
                                            <button
                                                key={verb}
                                                type="button"
                                                onClick={() => appendVerb(idx, verb)}
                                                className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-cv-primary hover:bg-cv-surface-high"
                                            >
                                                {verb}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            <div className="flex items-center justify-between pt-2">
                                <h3 className="flex items-center gap-2 text-sm font-semibold text-cv-on-surface">
                                    <FolderGit2 className="size-4 text-cv-primary" /> {t("Academic & Personal Projects")}
                                </h3>
                                <AddButton onClick={addProject}>{t("Add Project")}</AddButton>
                            </div>
                            {form.data.projects.map((proj, idx) => (
                                <div key={idx} className="flex flex-col gap-2 rounded-lg border border-cv-surface-container p-4">
                                    <div className="flex items-center gap-2">
                                        <input className={inputClass} value={proj.title} onChange={(e) => updateProject(idx, 'title', e.target.value)} placeholder={t("Project title *")} aria-label={t("Project title")} />
                                        <RemoveButton onClick={() => removeProject(idx)} label={t("Remove project")} />
                                    </div>
                                    <input className={inputClass} value={proj.link || ''} onChange={(e) => updateProject(idx, 'link', e.target.value)} placeholder={t("https://github.com/…")} aria-label={t("Project link")} />
                                    <textarea
                                        rows={2}
                                        value={proj.description || ''}
                                        onChange={(e) => updateProject(idx, 'description', e.target.value)}
                                        className={inputClass}
                                        placeholder={t("What you built, with which stack, and the measurable impact.")}
                                    />
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    {/* 4. Education */}
                    <SectionCard
                        id="education"
                        step={4}
                        title={t("Education & Academic Record")}
                        subtitle={t("ATS parses degree level, institution credibility, and date formatting.")}
                        icon={<GraduationCap className="size-5" />}
                        action={<AddButton onClick={addEducation}>{t("Add School")}</AddButton>}
                    >
                        <div className="flex flex-col gap-4">
                            {form.data.educations.map((edu, idx) => (
                                <div key={idx} className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', idx > 0 && 'border-t border-cv-surface-container pt-4')}>
                                    <Field label={t("Degree & Major *")} error={form.errors[`educations.${idx}.degree`]}>
                                        <input className={inputClass} value={edu.degree} onChange={(e) => updateEducation(idx, 'degree', e.target.value)} placeholder={t("B.Sc. in Computer Science")} />
                                    </Field>
                                    <Field label={t("University or College *")} error={form.errors[`educations.${idx}.institution`]}>
                                        <div className="flex items-center gap-2">
                                            <input className={inputClass} value={edu.institution} onChange={(e) => updateEducation(idx, 'institution', e.target.value)} placeholder={t("King Saud University")} />
                                            {form.data.educations.length > 1 && <RemoveButton onClick={() => removeEducation(idx)} label={t("Remove education")} />}
                                        </div>
                                    </Field>
                                    <Field label={t("Field of Study")}>
                                        <input className={inputClass} value={edu.field_of_study || ''} onChange={(e) => updateEducation(idx, 'field_of_study', e.target.value)} placeholder={t("Computer Science")} />
                                    </Field>
                                    <Field label={t("GPA / Honors (Optional)")}>
                                        <input className={inputClass} value={edu.grade || ''} onChange={(e) => updateEducation(idx, 'grade', e.target.value)} placeholder={t("3.82 / 4.00 (First Class Honors)")} />
                                    </Field>
                                    <Field label={t("Start Year")}>
                                        <input className={inputClass} value={edu.start_date || ''} onChange={(e) => updateEducation(idx, 'start_date', e.target.value)} placeholder="2020" />
                                    </Field>
                                    <Field label={t("Graduation Year / Expected *")}>
                                        <input className={inputClass} value={edu.end_date || ''} onChange={(e) => updateEducation(idx, 'end_date', e.target.value)} placeholder="2024" />
                                    </Field>
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    {/* 5. Skills */}
                    <SectionCard id="skills" step={5} title={t("Skills & ATS Keywords")} subtitle={t("Keywords matched against standard job requisitions for your target role.")} icon={<KeyRound className="size-5" />}>
                        <div className="flex gap-2">
                            <input
                                className={inputClass}
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        addSkill();
                                    }
                                }}
                                placeholder={t("Add technical skill (e.g. GraphQL, Next.js, Redux)…")}
                                aria-label={t("New skill")}
                            />
                            <button type="button" onClick={addSkill} className="flex shrink-0 items-center gap-1 rounded-lg bg-cv-primary px-4 text-sm font-semibold text-white hover:bg-cv-primary-container">
                                <Plus className="size-4" /> {t("Add")}
                            </button>
                        </div>
                        <p className="mt-4 mb-2 text-xs font-semibold text-cv-on-surface">{t("Core Technical Stack:")}</p>
                        <div className="flex flex-wrap gap-2">
                            {form.data.skills.length === 0 && <span className="text-xs text-cv-on-surface-variant">{t("No skills yet — add at least 3 for a complete profile.")}</span>}
                            {form.data.skills.map((skill, idx) => (
                                <span key={`${skill.name}-${idx}`} className="flex items-center gap-1 rounded-md bg-cv-surface-low px-2.5 py-1 text-xs font-medium text-cv-on-surface">
                                    {skill.name}
                                    <button type="button" onClick={() => removeSkill(idx)} aria-label={`Remove ${skill.name}`} className="text-cv-on-surface-variant hover:text-cv-error">
                                        <X className="size-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </SectionCard>

                    {/* 6. Languages */}
                    <SectionCard
                        id="languages"
                        step={6}
                        title={t("Languages")}
                        subtitle={t("Language competencies recruiters filter on.")}
                        icon={<Languages className="size-5" />}
                        action={<AddButton onClick={addLanguage}>{t("Add Language")}</AddButton>}
                    >
                        <div className="flex flex-col gap-2 rounded-lg bg-cv-surface-low p-3">
                            {form.data.languages.map((lang, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <input className={cn(inputClass, 'bg-white')} value={lang.language} onChange={(e) => updateLanguage(idx, 'language', e.target.value)} placeholder={t("e.g. Arabic / English")} aria-label={t("Language")} />
                                    <select
                                        value={lang.proficiency || 'fluent'}
                                        onChange={(e) => updateLanguage(idx, 'proficiency', e.target.value)}
                                        className="rounded-lg bg-white px-2 py-2.5 text-sm text-cv-on-surface"
                                        aria-label={t("Proficiency")}
                                    >
                                        <option value="basic">{t("Basic")}</option>
                                        <option value="conversational">{t("Conversational")}</option>
                                        <option value="fluent">{t("Fluent")}</option>
                                        <option value="native">{t("Native")}</option>
                                    </select>
                                    <RemoveButton onClick={() => removeLanguage(idx)} label={t("Remove language")} />
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    {/* 7. Design & publishing */}
                    <SectionCard id="design" step={7} title={t("Template, Style & Publishing")} subtitle={t("Single-column templates score highest with ATS parsers.")} icon={<Palette className="size-5" />}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {isBasic && (
                                <p className="flex items-center gap-2 rounded-lg bg-[#FEF3C7] px-3 py-2 text-xs text-[#92400E] sm:col-span-2">
                                    <Lock className="size-3.5 shrink-0" />
                                    {t('Your Basic plan includes the basic templates. Upgrade to unlock all templates.')}
                                </p>
                            )}
                            {CV_TEMPLATES.map((tmpl) => {
                                const selected = form.data.template === tmpl.id;
                                const locked = isBasic && !basicTemplates.includes(tmpl.id);
                                return (
                                    <button
                                        key={tmpl.id}
                                        type="button"
                                        onClick={() => !locked && form.setData('template', tmpl.id)}
                                        disabled={locked}
                                        aria-pressed={selected}
                                        className={cn(
                                            'group flex flex-col overflow-hidden rounded-lg border text-start transition-all',
                                            locked
                                                ? 'cursor-not-allowed border-cv-surface-container opacity-60'
                                                : selected
                                                  ? 'border-cv-primary ring-2 ring-cv-primary/25'
                                                  : 'border-cv-surface-container hover:border-cv-primary/40 hover:shadow-md',
                                        )}
                                    >
                                        <span dir="ltr" className="relative block h-48 overflow-hidden bg-cv-surface-low">
                                            <span
                                                className="pointer-events-none absolute top-3 left-1/2 block w-[794px] origin-top -translate-x-1/2 scale-[0.3] shadow-[0px_10px_25px_rgba(0,0,0,0.15)]"
                                                aria-hidden
                                            >
                                                <CvTemplatePreview data={{ ...thumbnailData, template: tmpl.id }} />
                                            </span>
                                            {selected && (
                                                <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-cv-primary text-white">
                                                    <Check className="size-4" />
                                                </span>
                                            )}
                                            {locked && (
                                                <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-cv-on-surface/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                                                    <Lock className="size-3" /> {t('Higher plans')}
                                                </span>
                                            )}
                                        </span>
                                        <span className="flex flex-col gap-0.5 border-t border-cv-surface-container p-3">
                                            <span className="flex items-center justify-between gap-2 text-sm font-semibold text-cv-on-surface">
                                                {t(tmpl.name)}
                                                <span
                                                    className={cn(
                                                        'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                                                        tmpl.atsSafe ? 'bg-[rgba(0,88,35,0.1)] text-cv-tertiary' : 'bg-[#FEF3C7] text-[#92400E]',
                                                    )}
                                                >
                                                    {tmpl.atsSafe ? t('ATS-safe') : t('Less ATS-safe')}
                                                </span>
                                            </span>
                                            <span className="text-xs text-cv-on-surface-variant">{t(tmpl.desc)}</span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <p className="mt-5 mb-2 text-xs font-semibold text-cv-on-surface">{t("Accent Theme Color")}</p>
                        <div className="flex flex-wrap items-center gap-2.5">
                            {THEME_COLORS.map((col) => (
                                <button
                                    key={col.value}
                                    type="button"
                                    onClick={() => form.setData('theme_color', col.value)}
                                    className={cn('flex size-8 items-center justify-center rounded-full transition-transform', form.data.theme_color === col.value ? 'scale-110 ring-2 ring-cv-primary ring-offset-2' : 'hover:scale-105')}
                                    style={{ backgroundColor: col.value }}
                                    title={t(col.name)}
                                    aria-label={t(col.name)}
                                >
                                    {form.data.theme_color === col.value && <Check className="size-4 text-white" />}
                                </button>
                            ))}
                            <input
                                type="color"
                                value={form.data.theme_color}
                                onChange={(e) => form.setData('theme_color', e.target.value)}
                                className="size-8 cursor-pointer rounded-full border-0 bg-transparent p-0"
                                title={t("Custom color")}
                            />
                        </div>
                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field label={t("Typography Font Family")}>
                                <select value={form.data.font_family} onChange={(e) => form.setData('font_family', e.target.value)} className={inputClass}>
                                    {FONTS.map((f) => (
                                        <option key={f.id} value={f.id}>
                                            {t(f.name)}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <label className="flex items-center justify-between gap-3 rounded-lg bg-cv-surface-low p-3">
                                <span>
                                    <span className="block text-sm font-semibold text-cv-on-surface">{t("Publish Resume Online")}</span>
                                    <span className="block text-xs text-cv-on-surface-variant">{t("Enable a public link for recruiters.")}</span>
                                </span>
                                <input type="checkbox" checked={form.data.is_published} onChange={(e) => form.setData('is_published', e.target.checked)} className="size-5 accent-cv-primary" />
                            </label>
                        </div>
                    </SectionCard>

                    {/* Floating action bar */}
                    <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-3 shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)]">
                        <span className={cn('flex items-center gap-1.5 text-xs font-semibold', form.isDirty ? 'text-[#D97706]' : 'text-cv-tertiary')}>
                            <CheckCircle2 className="size-4" /> {saveStatus}
                            <span className="font-normal text-cv-on-surface-variant">
                                · {isEditing ? t('Auto-save on') : t('Draft kept on this device')}
                            </span>
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {isEditing ? (
                                <Link
                                    href={route('cv.ats', cv.id)}
                                    className="flex items-center gap-1.5 rounded-lg bg-cv-surface-container px-4 py-2 text-sm font-semibold text-cv-primary hover:bg-cv-surface-high"
                                >
                                    <Gauge className="size-4" /> {t("Check ATS Score")}
                                </Link>
                            ) : null}
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-lg bg-cv-surface-container px-4 py-2 text-sm font-semibold text-cv-on-surface hover:bg-cv-surface-high disabled:opacity-60"
                            >
                                {isEditing ? t('Save') : t('Create Resume')}
                            </button>
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={continueToExport}
                                    disabled={form.processing}
                                    className="flex items-center gap-1.5 rounded-lg bg-cv-primary px-4 py-2 text-sm font-semibold text-white hover:bg-cv-primary-container disabled:opacity-60"
                                >
                                    {t("Continue to Export")} <ArrowRight className="size-4 rtl:-scale-x-100" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Live preview column */}
                <aside className="hidden min-w-0 lg:block">
                    <div className="sticky top-36 flex max-h-[calc(100vh-10rem)] flex-col gap-4">
                        <div className="flex items-center justify-between rounded-lg bg-white p-3 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                            <span className="flex items-center gap-2">
                                <Eye className="size-5 text-cv-tertiary" />
                                <span>
                                    <span className="block text-sm font-semibold text-cv-on-surface">{t("Live ATS Preview")}</span>
                                    <span className="block text-xs text-cv-tertiary">{t("Updates in real time")}</span>
                                </span>
                            </span>
                            <span className="flex items-center gap-1 rounded-md bg-cv-surface-low px-1 py-0.5 text-xs">
                                <button type="button" aria-label={t("Zoom out")} onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(1)))} className="rounded p-1 hover:bg-white">
                                    <Minus className="size-3" />
                                </button>
                                <span className="w-10 text-center font-semibold">{Math.round(zoom * 100)}%</span>
                                <button type="button" aria-label={t("Zoom in")} onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))} className="rounded p-1 hover:bg-white">
                                    <Plus className="size-3" />
                                </button>
                            </span>
                        </div>
                        <div className="min-h-0 flex-1 overflow-auto rounded-lg bg-cv-surface-low p-3">
                            <div dir={docDir} className="origin-top-left bg-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)]" style={{ zoom }}>
                                <CvTemplatePreview data={form.data} />
                            </div>
                        </div>
                        <div className="rounded-lg bg-white p-3 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                            <p className="mb-2 text-xs font-semibold text-cv-on-surface">{t("Parser Readability Criteria:")}</p>
                            <ul className="grid grid-cols-2 gap-1 text-xs text-cv-on-surface">
                                {[
                                    ['Single column layout', form.data.template !== 'creative'],
                                    ['No graphics / tables', true],
                                    ['Standard ASCII fonts', true],
                                    ['Explicit date ranges', form.data.experiences.every((e) => !e.company || e.start_date)],
                                ].map(([label, ok]) => (
                                    <li key={label as string} className="flex items-center gap-1">
                                        {ok ? <Check className="size-3.5 text-cv-tertiary" /> : <X className="size-3.5 text-cv-error" />}
                                        {t(label as string)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </aside>
            </form>
        </UserLayout>
    );
}
