import { CV_TEMPLATES } from '@/components/cv/cv-template-preview';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { type TranslateVars, useLocale } from '@/hooks/use-locale';
import SiteLayout from '@/layouts/site-layout';
import { cn } from '@/lib/utils';
import { type Cv, type CvAtsSummary, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const IMG = '/images/cvpass/dashboard';

type DashboardCv = Cv & {
    ats: CvAtsSummary;
    experiences_count?: number;
    educations_count?: number;
    skills_count?: number;
    projects_count?: number;
};

interface IndexProps {
    cvs: DashboardCv[];
}

type CardStatus = 'ready' | 'attention' | 'progress';
type Filter = 'all' | 'ready' | 'attention';

function statusOf(cv: DashboardCv): CardStatus {
    if (cv.ats.rating === 'excellent') return 'ready';
    return cv.ats.completion < 70 ? 'progress' : 'attention';
}

function timeAgo(iso: string, t: (text: string, vars?: TranslateVars) => string): string {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (minutes < 1) return t('just now');
    if (minutes < 60) return t(minutes === 1 ? '{n} min ago' : '{n} mins ago', { n: minutes });
    const hours = Math.round(minutes / 60);
    if (hours < 24) return t(hours === 1 ? '{n} hour ago' : '{n} hours ago', { n: hours });
    const days = Math.round(hours / 24);
    if (days === 1) return t('Yesterday');
    return t('{n} days ago', { n: days });
}

const templateLabels: Record<string, string> = Object.fromEntries(CV_TEMPLATES.map((tpl) => [tpl.id, tpl.name]));

const statusStyles: Record<CardStatus, { pill: string; dot: string; text: string; label: string; subtitle: string }> = {
    ready: { pill: 'bg-white', dot: 'bg-cv-tertiary-fixed', text: 'text-cv-tertiary-dark', label: 'Ready & Optimized', subtitle: 'text-cv-primary' },
    attention: { pill: 'bg-cv-error-container', dot: 'bg-cv-error', text: 'text-cv-on-error-container', label: 'Needs Improvement', subtitle: 'text-cv-secondary' },
    progress: { pill: 'bg-white', dot: 'bg-cv-secondary', text: 'text-cv-on-surface-variant', label: 'In Progress', subtitle: 'text-cv-outline' },
};

function ScoreChip({ status, score }: { status: CardStatus; score: number }) {
    const chip = {
        ready: { icon: 'score-check.svg', iconClass: 'size-[11.667px]', text: 'text-cv-tertiary-dark' },
        attention: { icon: 'warning.svg', iconClass: 'h-[11.083px] w-[12.833px]', text: 'text-cv-secondary' },
        progress: { icon: 'score-star.svg', iconClass: 'size-[11.667px]', text: 'text-cv-primary' },
    }[status];

    return (
        <span className="flex shrink-0 items-center gap-1 rounded-xl bg-cv-surface-low px-2.5 py-0.5">
            <img src={`${IMG}/${chip.icon}`} alt="" className={chip.iconClass} />
            <span className={`text-xs leading-4 font-medium tracking-[0.24px] ${chip.text}`}>{score}/100</span>
        </span>
    );
}

function DocThumbnail({ status }: { status: CardStatus }) {
    return (
        <div className="mx-auto w-[268px] max-w-full rounded-t-[4px] bg-white p-3 opacity-95 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
            {status === 'ready' && (
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <span className="size-6 rounded-xl bg-cv-primary-fixed" />
                        <span className="flex flex-1 flex-col gap-1">
                            <span className="h-2 w-24 rounded-[2px] bg-[rgba(68,70,83,0.3)]" />
                            <span className="h-1.5 w-16 rounded-[2px] bg-[rgba(68,70,83,0.2)]" />
                        </span>
                    </div>
                    <span className="h-1.5 w-full rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                    <span className="h-1.5 w-[76%] rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                    <span className="h-1.5 w-[61%] rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                </div>
            )}
            {status === 'attention' && (
                <div className="flex flex-col gap-2">
                    <span className="h-2 w-28 rounded-[2px] bg-[rgba(68,70,83,0.3)]" />
                    <span className="h-1.5 w-full rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                    <span className="h-1.5 w-[73%] rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                    <span className="h-2 w-[68%] rounded-[2px] bg-[rgba(255,218,214,0.6)]" />
                </div>
            )}
            {status === 'progress' && (
                <div className="flex flex-col gap-2">
                    <span className="h-2 w-20 rounded-[2px] bg-[rgba(68,70,83,0.3)]" />
                    <span className="h-1.5 w-full rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                    <span className="h-1.5 w-full rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                    <span className="h-1.5 w-[68%] rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                    <span className="h-1.5 w-[46%] rounded-[2px] bg-[rgba(68,70,83,0.15)]" />
                </div>
            )}
        </div>
    );
}

function InfoRow({ icon, iconClass, children }: { icon: string; iconClass: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-1">
            <img src={`${IMG}/${icon}`} alt="" className={`shrink-0 ${iconClass}`} />
            <span className="truncate text-sm leading-5 text-cv-on-surface-variant">{children}</span>
        </div>
    );
}

function ResumeCard({
    cv,
    onDelete,
    onDuplicate,
    duplicating,
}: {
    cv: DashboardCv;
    onDelete: (cv: DashboardCv) => void;
    onDuplicate: (id: number) => void;
    duplicating: boolean;
}) {
    const { t } = useLocale();
    const status = statusOf(cv);
    const style = statusStyles[status];
    const skills = cv.skills ?? [];
    const role = cv.personal_info?.job_title || t('Target role not set');
    const primaryBtn = 'flex flex-1 items-center justify-center gap-1 rounded-lg bg-cv-primary-container py-2 transition-colors hover:bg-cv-primary';
    const secondaryBtn = 'flex flex-1 items-center justify-center gap-1 rounded-lg bg-cv-surface-container py-2 transition-colors hover:bg-cv-surface-high';

    return (
        <article className="flex flex-col justify-between overflow-hidden rounded-lg bg-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
            <div className="flex flex-col">
                <div className="flex h-44 flex-col justify-between bg-cv-surface-low px-4 pt-4 pb-1">
                    <div className="flex items-center justify-between">
                        <span className={`flex items-center gap-1 rounded-xl px-2 py-1 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] ${style.pill}`}>
                            <span className={`size-2 rounded-xl ${style.dot}`} />
                            <span className={`text-xs leading-4 font-medium tracking-[0.24px] ${style.text}`}>{t(style.label)}</span>
                        </span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    aria-label={t('More actions')}
                                    className="flex size-8 items-center justify-center rounded-xl bg-white/80 backdrop-blur-[2px] hover:bg-white"
                                >
                                    <img src={`${IMG}/more.svg`} alt="" className="h-3 w-[3px]" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                                <DropdownMenuItem asChild>
                                    <Link href={route('cv.edit', cv.id)}>{t("Edit CV")}</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href={route('cv.preview', cv.id)}>{t('Preview & Export')}</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href={route('cv.ats', cv.id)}>{t("ATS Report")}</Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onSelect={() => onDuplicate(cv.id)}>{t("Duplicate")}</DropdownMenuItem>
                                <DropdownMenuItem className="text-cv-error" onSelect={() => onDelete(cv)}>
                                    {t("Delete")}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    <DocThumbnail status={status} />
                </div>

                <div className="flex flex-col gap-4 p-6">
                    <div className="flex flex-col gap-0.5">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-cv-on-surface">{cv.title}</h3>
                            <ScoreChip status={status} score={cv.ats.score} />
                        </div>
                        <p className={`text-xs leading-4 font-medium tracking-[0.24px] ${style.subtitle}`}>
                            {cv.personal_info?.full_name || t('Untitled candidate')}
                        </p>
                    </div>

                    {status === 'attention' && cv.ats.missing_keyword_count > 0 && (
                        <div className="flex items-start gap-1 rounded-lg bg-cv-surface-low p-2">
                            <img src={`${IMG}/info.svg`} alt="" className="h-[17px] w-[15px] shrink-0" />
                            <p className="text-sm leading-[19.25px] text-cv-on-surface">
                                {t('Missing')}{' '}
                                <span className="font-semibold text-cv-primary">
                                    {t(cv.ats.missing_keyword_count === 1 ? '{n} critical keyword' : '{n} critical keywords', { n: cv.ats.missing_keyword_count })}
                                </span>
                                : <em>{cv.ats.missing_keywords.join('، ')}</em>.
                            </p>
                        </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                        <InfoRow icon={status === 'progress' ? 'school.svg' : 'briefcase.svg'} iconClass={status === 'progress' ? 'h-3 w-[14.667px]' : 'h-[12.667px] w-[13.333px]'}>
                            {t('Role:')} {role}
                        </InfoRow>
                        <InfoRow icon="clock.svg" iconClass="size-[13.333px]">
                            {t('Last edited:')} {timeAgo(cv.updated_at, t)}
                        </InfoRow>
                        {status === 'ready' && (
                            <InfoRow icon="lines.svg" iconClass="size-3">
                                {t('Format:')} {t(templateLabels[cv.template] ?? cv.template)}
                            </InfoRow>
                        )}
                        {status === 'progress' && (
                            <InfoRow icon="layers.svg" iconClass="h-[12.7px] w-3">
                                {t('Sections: {e} experience, {d} education, {p} projects', { e: cv.experiences_count ?? 0, d: cv.educations_count ?? 0, p: cv.projects_count ?? 0 })}
                            </InfoRow>
                        )}
                    </div>

                    {status === 'ready' && skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {skills.slice(0, 3).map((skill) => (
                                <span key={skill.name} className="rounded-md bg-cv-surface-low px-2 py-0.5 text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">
                                    {skill.name}
                                </span>
                            ))}
                            {skills.length > 3 && (
                                <span className="rounded-md bg-cv-surface-low px-2 py-0.5 text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">
                                    {t('+{n} more', { n: skills.length - 3 })}
                                </span>
                            )}
                        </div>
                    )}

                    {status === 'progress' && (
                        <div className="flex flex-col gap-1 pt-1">
                            <div className="flex justify-between text-xs leading-4 font-medium tracking-[0.24px]">
                                <span className="text-cv-on-surface-variant">{t("Draft Completion")}</span>
                                <span className="text-cv-on-surface">{cv.ats.completion}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-xl bg-cv-surface-container">
                                <div className="h-full rounded-xl bg-cv-primary" style={{ width: `${cv.ats.completion}%` }} />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1 px-6 pb-6">
                <div className="flex gap-1">
                    <Link href={route('cv.edit', cv.id)} className={primaryBtn}>
                        <img src={`${IMG}/${status === 'progress' ? 'pencil.svg' : 'edit.svg'}`} alt="" className={status === 'progress' ? 'size-3' : 'h-[10.667px] w-3'} />
                        <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-white">{status === 'progress' ? t('Continue') : t('Edit CV')}</span>
                    </Link>
                    {status === 'ready' && (
                        <Link href={route('cv.preview', cv.id)} className={secondaryBtn}>
                            <img src={`${IMG}/eye.svg`} alt="" className="h-2.5 w-[14.667px]" />
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t("Preview")}</span>
                        </Link>
                    )}
                    {status === 'attention' && (
                        <Link href={route('cv.ats', cv.id)} className={secondaryBtn}>
                            <img src={`${IMG}/bulb.svg`} alt="" className="h-[13.333px] w-2.5" />
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">
                                {t(cv.ats.fix_count === 1 ? 'View {n} Fix' : 'View {n} Fixes', { n: cv.ats.fix_count })}
                            </span>
                        </Link>
                    )}
                    {status === 'progress' && (
                        <Link href={route('cv.preview', cv.id)} className={secondaryBtn}>
                            <img src={`${IMG}/download.svg`} alt="" className="size-[10.667px]" />
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t("Export PDF")}</span>
                        </Link>
                    )}
                </div>
                <div className="flex items-center justify-between pt-1">
                    {status === 'ready' && (
                        <Link href={route('cv.ats', cv.id)} className="flex items-center gap-1 hover:underline">
                            <img src={`${IMG}/history.svg`} alt="" className="size-3" />
                            <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("ATS Check")}</span>
                        </Link>
                    )}
                    {status === 'attention' && (
                        <Link href={route('cv.preview', cv.id)} className="flex items-center gap-1 hover:underline">
                            <img src={`${IMG}/download-small.svg`} alt="" className="size-[10.667px]" />
                            <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("Export PDF")}</span>
                        </Link>
                    )}
                    {status === 'progress' && (
                        <Link href={route('cv.ats', cv.id)} className="flex items-center gap-1 hover:underline">
                            <img src={`${IMG}/refresh.svg`} alt="" className="h-[12.3px] w-[10.667px]" />
                            <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("Re-evaluate")}</span>
                        </Link>
                    )}
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => onDuplicate(cv.id)}
                            disabled={duplicating}
                            aria-label={t('Duplicate CV')}
                            className="rounded-[4px] px-1.5 pt-1.5 pb-3 hover:bg-cv-surface-low disabled:opacity-50"
                        >
                            <img src={`${IMG}/copy.svg`} alt="" className="h-[15px] w-[12.75px]" />
                        </button>
                        <button type="button" onClick={() => onDelete(cv)} aria-label={t('Delete CV')} className="rounded-[4px] px-1.5 pt-1.5 pb-3 hover:bg-cv-error-container">
                            <img src={`${IMG}/trash.svg`} alt="" className="h-[13.5px] w-3" />
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default function CvIndex({ cvs }: IndexProps) {
    const { auth } = usePage<SharedData>().props;
    const { isAr, toggleLocale, t } = useLocale();
    const [filter, setFilter] = useState<Filter>('all');
    const [cvToDelete, setCvToDelete] = useState<DashboardCv | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [duplicatingId, setDuplicatingId] = useState<number | null>(null);

    const firstName = auth.user?.name?.split(' ')[0] ?? '';

    const stats = useMemo(() => {
        const scores = cvs.map((cv) => cv.ats.score);
        const best = cvs.reduce<DashboardCv | null>((top, cv) => (!top || cv.ats.score > top.ats.score ? cv : top), null);
        return {
            ready: cvs.filter((cv) => statusOf(cv) === 'ready').length,
            attention: cvs.filter((cv) => statusOf(cv) === 'attention').length,
            best,
            average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
        };
    }, [cvs]);

    const visible = cvs.filter((cv) => filter === 'all' || statusOf(cv) === filter);
    const latest = cvs[0];

    const handleDelete = () => {
        if (!cvToDelete) return;
        setIsDeleting(true);
        router.delete(route('cv.destroy', cvToDelete.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setCvToDelete(null);
            },
        });
    };

    const handleDuplicate = (id: number) => {
        setDuplicatingId(id);
        router.post(route('cv.duplicate', id), {}, { onFinish: () => setDuplicatingId(null) });
    };

    const filters: { key: Filter; label: string }[] = [
        { key: 'all', label: t('All Resumes ({n})', { n: cvs.length }) },
        { key: 'ready', label: t('Optimized ({n})', { n: stats.ready }) },
        { key: 'attention', label: t('Attention ({n})', { n: stats.attention }) },
    ];

    const statCard = 'flex flex-col justify-between overflow-hidden rounded-lg bg-white p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]';
    const statLabel = 'text-xs leading-4 font-medium tracking-[0.6px] text-cv-on-surface-variant uppercase';

    return (
        <SiteLayout active="resumes">
            <Head title={t('My Resumes')} />

            <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-4 py-8 sm:px-8">
                {/* Welcome */}
                <section className="flex flex-col gap-6 rounded-lg bg-white p-6 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] sm:p-8 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex max-w-[672px] flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <span className="rounded-xl bg-cv-surface-high px-2 py-0.5 text-xs leading-4 font-medium tracking-[0.3px] text-cv-primary uppercase">
                                {t("CAREER COMMAND HUB")}
                            </span>
                            {latest && (
                                <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t('Updated {time}', { time: timeAgo(latest.updated_at, t) })}</span>
                            )}
                        </div>
                        <h1 className="font-display text-3xl leading-[44px] font-bold tracking-[-0.9px] text-cv-on-surface sm:text-4xl">{t('Welcome back, {name}!', { name: firstName })} 👋</h1>
                        <p className="text-base leading-[26px] text-cv-on-surface-variant">
                            {t("Manage your resumes, check compatibility scores, and create tailored CVs calibrated specifically for modern corporate applicant tracking algorithms.")}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <button
                            type="button"
                            onClick={toggleLocale}
                            className="flex items-center gap-1 rounded-lg bg-cv-surface-container px-4 py-2.5 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-colors hover:bg-cv-surface-high"
                        >
                            <img src={`${IMG}/translate.svg`} alt="" className="h-[15px] w-[16.575px]" />
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">
                                {t("Switch to")} <span className="font-arabic">{isAr ? 'English' : 'العربية'}</span>
                            </span>
                        </button>
                        <Link
                            href={route('cv.create')}
                            className="flex items-center gap-1 rounded-lg bg-cv-primary-container px-6 py-2.5 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-colors hover:bg-cv-primary"
                        >
                            <img src={`${IMG}/plus.svg`} alt="" className="size-[11.667px]" />
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-white">{t("Create New Resume")}</span>
                        </Link>
                    </div>
                </section>

                {/* Stats */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className={statCard}>
                        <div className="flex items-center justify-between">
                            <span className={statLabel}>{t("ACTIVE RESUMES")}</span>
                            <span className="flex size-8 items-center justify-center rounded-[4px] bg-cv-surface-low">
                                <img src={`${IMG}/doc.svg`} alt="" className="h-[16.667px] w-[13.333px]" />
                            </span>
                        </div>
                        <div className="flex flex-col gap-2 pt-4">
                            <div className="flex items-baseline gap-1">
                                <span className="font-display text-4xl leading-[44px] font-bold tracking-[-0.72px] text-cv-on-surface">{cvs.length}</span>
                                <span className="text-sm leading-5 text-cv-on-surface-variant">{t("/ 5 slots")}</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-xl bg-cv-surface-container">
                                <div className="h-full rounded-xl bg-cv-primary" style={{ width: `${Math.min(cvs.length / 5, 1) * 100}%` }} />
                            </div>
                        </div>
                        <div className="flex items-center gap-1 pt-2">
                            <img src={`${IMG}/verified.svg`} alt="" className="h-[12.25px] w-[12.833px]" />
                            <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t('{n} verified ATS-ready', { n: stats.ready })}</span>
                        </div>
                    </div>

                    <div className={statCard}>
                        <div className="flex items-center justify-between">
                            <span className={statLabel}>{t("HIGHEST ATS SCORE")}</span>
                            <span className="flex size-8 items-center justify-center rounded-[4px] bg-cv-surface-low">
                                <img src={`${IMG}/gear-badge.svg`} alt="" className="size-[18.833px]" />
                            </span>
                        </div>
                        <div className="flex items-center justify-between pt-4">
                            <div className="flex flex-col">
                                <div className="flex items-baseline gap-1">
                                    <span className="font-display text-4xl leading-[44px] font-bold tracking-[-0.72px] text-cv-primary">{stats.best?.ats.score ?? 0}</span>
                                    <span className="text-sm leading-5 text-cv-on-surface-variant">/100</span>
                                </div>
                                <span className="max-w-[130px] truncate text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">
                                    {stats.best?.title ?? t('No resumes yet')}
                                </span>
                            </div>
                            <img src={`${IMG}/mini-donut.svg`} alt="" className="size-12" />
                        </div>
                        <p className="pt-2 text-xs leading-4 font-semibold tracking-[0.24px] text-cv-tertiary-dark">
                            {(stats.best?.ats.score ?? 0) >= 85 ? t('Top 5% candidate match') : t('Keep optimizing to reach 85+')}
                        </p>
                    </div>

                    <div className={statCard}>
                        <div className="flex items-center justify-between">
                            <span className={statLabel}>{t("AVERAGE COMPATIBILITY")}</span>
                            <span className="flex size-8 items-center justify-center rounded-[4px] bg-cv-surface-low">
                                <img src={`${IMG}/trend.svg`} alt="" className="h-[14.167px] w-[18.333px]" />
                            </span>
                        </div>
                        <div className="flex items-end justify-between pt-4">
                            <div className="flex flex-col gap-[5.5px] pb-[2.5px]">
                                <div className="flex items-baseline gap-1">
                                    <span className="font-display text-4xl leading-[44px] font-bold tracking-[-0.72px] text-cv-on-surface">{stats.average}</span>
                                    <span className="text-sm leading-5 text-cv-on-surface-variant">/100</span>
                                </div>
                                <span className="text-xs leading-4 font-semibold tracking-[0.24px] text-cv-secondary">
                                    {t(cvs.length === 1 ? 'Across {n} resume' : 'Across {n} resumes', { n: cvs.length })}
                                </span>
                            </div>
                            <div className="flex h-8 items-end gap-1" aria-hidden>
                                <span className="h-3 w-1.5 rounded-xl bg-cv-surface-high" />
                                <span className="h-5 w-1.5 rounded-xl bg-cv-surface-high" />
                                <span className="h-4 w-1.5 rounded-xl bg-cv-secondary" />
                                <span className="h-7 w-1.5 rounded-xl bg-cv-secondary" />
                                <span className="h-8 w-1.5 rounded-xl bg-cv-primary" />
                            </div>
                        </div>
                        <p className="pt-2 text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">
                            {t(stats.average >= 85 ? 'Healthy baseline across formats' : stats.average >= 60 ? 'Good baseline, room to improve' : 'Needs attention')}
                        </p>
                    </div>

                    <div className="flex flex-col justify-between overflow-hidden rounded-lg bg-cv-primary p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs leading-4 font-medium tracking-[0.6px] text-cv-primary-fixed uppercase opacity-90">{t("INSTANT DIAGNOSTIC")}</span>
                            <img src={`${IMG}/target.svg`} alt="" className="size-[16.667px]" />
                        </div>
                        <div className="flex flex-col gap-1 py-1">
                            <span className="font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-white">{t("Run ATS Scan")}</span>
                            <span className="text-sm leading-5 text-cv-primary-fixed opacity-90">{t("Get a keyword and formatting score for your latest resume.")}</span>
                        </div>
                        <Link
                            href={latest ? route('cv.ats', latest.id) : route('cv.create')}
                            className="flex w-full items-center justify-center gap-1 rounded-lg bg-white px-4 py-2 transition-colors hover:bg-cv-surface-low"
                        >
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-primary">{t("Analyze Latest Resume")}</span>
                            <img src={`${IMG}/arrow-right.svg`} alt="" className="size-[10.667px] rtl:-scale-x-100" />
                        </Link>
                    </div>
                </section>

                {/* Resume list */}
                <section className="flex flex-col gap-8">
                    <div className="flex flex-col gap-4 pt-1 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="font-display text-2xl leading-8 font-semibold tracking-[-0.6px] text-cv-on-surface">{t("Active Resumes")}</h2>
                            <p className="text-sm leading-5 text-cv-on-surface-variant">{t("Calibrated for university recruiting systems, internships, and graduate programs.")}</p>
                        </div>
                        <div role="tablist" className="flex gap-1 self-start rounded-lg bg-cv-surface-low p-1">
                            {filters.map((item) => (
                                <button
                                    key={item.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={filter === item.key}
                                    onClick={() => setFilter(item.key)}
                                    className={cn(
                                        'rounded-[4px] px-4 py-1.5 text-xs leading-4 font-medium tracking-[0.24px] transition-colors',
                                        filter === item.key ? 'bg-white text-cv-primary drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]' : 'text-cv-on-surface-variant hover:text-cv-primary',
                                    )}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {visible.length > 0 ? (
                        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {visible.map((cv) => (
                                <ResumeCard
                                    key={cv.id}
                                    cv={cv}
                                    onDelete={setCvToDelete}
                                    onDuplicate={handleDuplicate}
                                    duplicating={duplicatingId === cv.id}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-lg bg-white p-10 text-center shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                            <p className="font-display text-xl font-semibold text-cv-on-surface">
                                {t(cvs.length === 0 ? 'No resumes yet' : 'No resumes in this view')}
                            </p>
                            <p className="mt-1 text-sm text-cv-on-surface-variant">
                                {t(cvs.length === 0 ? 'Create your first ATS-friendly CV to see its score here.' : 'Try another filter.')}
                            </p>
                        </div>
                    )}
                </section>

                {/* Quick starts */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="flex items-start gap-6 rounded-lg bg-white p-6 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] sm:p-8">
                        <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-cv-surface-low">
                            <img src={`${IMG}/doc-plus.svg`} alt="" className="h-[23.333px] w-[18.667px]" />
                        </span>
                        <div className="flex flex-col gap-1">
                            <h3 className="font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-cv-on-surface">{t("Start with a Blank Document")}</h3>
                            <p className="text-sm leading-5 text-cv-on-surface-variant">
                                {t("Design a custom structure from scratch. Our real-time ATS syntax validator will continuously inspect headers, margins, and parsable tags.")}
                            </p>
                            <div className="pt-2">
                                <Link href={route('cv.create')} className="inline-flex items-center gap-1 rounded-lg bg-cv-surface-container px-4 py-2 hover:bg-cv-surface-high">
                                    <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t("Create Blank Resume")}</span>
                                    <img src={`${IMG}/arrow-right-dark.svg`} alt="" className="size-[10.667px] rtl:-scale-x-100" />
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-start gap-6 rounded-lg bg-white p-6 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] sm:p-8">
                        <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-cv-primary-fixed">
                            <img src={`${IMG}/grid.svg`} alt="" className="size-[21px]" />
                        </span>
                        <div className="flex flex-col gap-1">
                            <h3 className="font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-cv-on-surface">{t("Browse ATS-Approved Templates")}</h3>
                            <p className="text-sm leading-5 text-cv-on-surface-variant">
                                {t("Choose from high-pass templates engineered specifically for Taleo, Workday, and Greenhouse software with 100% extraction rates.")}
                            </p>
                            <div className="pt-2">
                                <Link
                                    href={route('cv.create')}
                                    className="inline-flex items-center gap-1 rounded-lg bg-cv-primary-container px-4 py-2 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] hover:bg-cv-primary"
                                >
                                    <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-white">{t("Explore Templates")}</span>
                                    <img src={`${IMG}/book.svg`} alt="" className="h-[13px] w-[14.667px]" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Tip of the day */}
                <section className="flex flex-col gap-6 overflow-hidden rounded-lg bg-white p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] sm:p-8 md:flex-row md:items-center md:justify-between">
                    <div className="flex max-w-[768px] items-start gap-4">
                        <span className="mt-0.5 flex size-12 shrink-0 items-center justify-center rounded-lg bg-cv-surface-low">
                            <img src={`${IMG}/lightbulb.svg`} alt="" className="h-[23.833px] w-[24.375px]" />
                        </span>
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1">
                                <span className="text-xs leading-4 font-semibold tracking-[0.6px] text-cv-secondary uppercase">{t("ATS TIP OF THE DAY")}</span>
                                <span className="text-base leading-6 text-cv-on-surface-variant">•</span>
                                <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t("Parsability Standard #4")}</span>
                            </div>
                            <h3 className="font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-cv-on-surface">{t("Avoid multi-column tables and text-box overlays.")}</h3>
                            <p className="text-base leading-[26px] text-cv-on-surface-variant">
                                {t("“Did you know? Fancy multi-column layouts cause")} <strong className="font-semibold">{t("60% of ATS parsing errors")}</strong> {t("by reading lines across columns horizontally instead of top-down. Stick to standard single-column formats with clean headers.”")}
                            </p>
                        </div>
                    </div>
                    <a
                        href={`${route('home')}#ats-framework`}
                        className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-cv-surface-container px-4 py-2 hover:bg-cv-surface-high md:self-auto"
                    >
                        <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t("Read ATS Guide")}</span>
                        <img src={`${IMG}/book-dark.svg`} alt="" className="h-[10.667px] w-[14.667px]" />
                    </a>
                </section>
            </div>

            <Dialog open={!!cvToDelete} onOpenChange={(open) => !open && setCvToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t("Delete resume?")}</DialogTitle>
                        <DialogDescription>
                            {t('"{title}" and all of its sections will be permanently removed. This cannot be undone.', { title: cvToDelete?.title ?? '' })}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={() => setCvToDelete(null)}
                            className="rounded-lg bg-cv-surface-container px-4 py-2 text-sm font-semibold text-cv-on-surface hover:bg-cv-surface-high"
                        >
                            {t("Cancel")}
                        </button>
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="rounded-lg bg-cv-error px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                        >
                            {isDeleting ? t('Deleting…') : t('Delete')}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </SiteLayout>
    );
}
