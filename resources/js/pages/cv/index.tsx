import { CV_TEMPLATES } from '@/components/cv/cv-template-preview';
import { TemplateThumb } from '@/components/cv/template-thumb';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { type TranslateVars, useLocale } from '@/hooks/use-locale';
import UserLayout from '@/layouts/user-layout';
import { daysUntil } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type Cv, type CvAtsSummary, type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Copy,
    Download,
    Eye,
    FilePlus2,
    FileText,
    Gauge,
    Infinity as InfinityIcon,
    MoreHorizontal,
    Pencil,
    Plus,
    ScanSearch,
    Search,
    Sparkles,
    Trash2,
    Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';

type DashboardCv = Cv & {
    ats: CvAtsSummary;
    experiences_count?: number;
    educations_count?: number;
    skills_count?: number;
    projects_count?: number;
};

type Filter = 'all' | 'ready' | 'attention';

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

function scoreTone(score: number) {
    if (score >= 85) return { text: 'text-emerald-700', bg: 'bg-emerald-50', ring: 'ring-emerald-200', bar: 'bg-emerald-500' };
    if (score >= 60) return { text: 'text-amber-700', bg: 'bg-amber-50', ring: 'ring-amber-200', bar: 'bg-amber-500' };
    return { text: 'text-rose-700', bg: 'bg-rose-50', ring: 'ring-rose-200', bar: 'bg-rose-500' };
}

function ResumeCard({ cv, onDelete, onDuplicate }: { cv: DashboardCv; onDelete: (cv: DashboardCv) => void; onDuplicate: (id: number) => void }) {
    const { t } = useLocale();
    const tone = scoreTone(cv.ats.score);

    return (
        <article className="group card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
            <div className="relative overflow-hidden border-b border-slate-100 bg-slate-100/70 px-6 pt-6">
                <Link href={route('cv.edit', cv.id)} className="absolute inset-0 z-10" aria-label={t('Edit')} />
                <div className="overflow-hidden rounded-t-lg shadow-card ring-1 ring-slate-900/5 transition duration-500 group-hover:scale-[1.02]">
                    <TemplateThumb data={cv} ratio={0.62} />
                </div>
                <span className={cn('absolute top-3 start-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ring-1 backdrop-blur', tone.bg, tone.text, tone.ring)}>
                    <Gauge className="size-3.5" />
                    {cv.ats.score}/100
                </span>
                {cv.is_published && (
                    <span className="absolute top-3 end-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{t('Public')}</span>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold text-slate-900">{cv.title}</h3>
                        <p className="truncate text-sm text-slate-500">
                            {cv.personal_info?.full_name || t('Untitled candidate')}
                            {cv.personal_info?.job_title ? ` · ${cv.personal_info.job_title}` : ''}
                        </p>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button type="button" aria-label={t('More actions')} className="btn btn-ghost -me-2 px-2">
                                <MoreHorizontal />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 rounded-xl p-1.5">
                            <DropdownMenuItem asChild>
                                <Link href={route('cv.preview', cv.id)} className="gap-2">
                                    <Eye className="size-4" />
                                    {t('Preview & Export')}
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={route('cv.ats', cv.id)} className="gap-2">
                                    <ScanSearch className="size-4" />
                                    {t('ATS Report')}
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => onDuplicate(cv.id)} className="gap-2">
                                <Copy className="size-4" />
                                {t('Duplicate')}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="gap-2 text-rose-600 focus:text-rose-700" onSelect={() => onDelete(cv)}>
                                <Trash2 className="size-4" />
                                {t('Delete')}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <div>
                    <div className="mb-1.5 flex justify-between text-xs font-medium">
                        <span className="text-slate-500">{t('Completion')}</span>
                        <span className="text-slate-700">{cv.ats.completion}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div className={cn('h-full rounded-full', tone.bar)} style={{ width: `${cv.ats.completion}%` }} />
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">{t(templateLabels[cv.template] ?? cv.template)}</span>
                    <span>·</span>
                    <span>{t('Edited {time}', { time: timeAgo(cv.updated_at, t) })}</span>
                </div>

                {cv.ats.fix_count > 0 && (
                    <Link href={route('cv.ats', cv.id)} className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100">
                        <Sparkles className="size-3.5 shrink-0" />
                        {t(cv.ats.fix_count === 1 ? '{n} suggestion to improve your score' : '{n} suggestions to improve your score', { n: cv.ats.fix_count })}
                    </Link>
                )}

                <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
                    <Link href={route('cv.edit', cv.id)} className="btn btn-primary">
                        <Pencil />
                        {t('Edit')}
                    </Link>
                    <Link href={route('cv.preview', cv.id)} className="btn btn-secondary">
                        <Download />
                        {t('Export')}
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default function CvIndex({ cvs }: { cvs: DashboardCv[] }) {
    const { auth } = usePage<SharedData>().props;
    const { t, isAr } = useLocale();
    const [filter, setFilter] = useState<Filter>('all');
    const [query, setQuery] = useState('');
    const [cvToDelete, setCvToDelete] = useState<DashboardCv | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const quota = auth.quota;
    const Arrow = isAr ? ArrowLeft : ArrowRight;
    const firstName = auth.user?.name?.split(' ')[0] ?? '';

    const stats = useMemo(() => {
        const scores = cvs.map((cv) => cv.ats.score);
        return {
            ready: cvs.filter((cv) => cv.ats.score >= 85).length,
            attention: cvs.filter((cv) => cv.ats.score < 85).length,
            best: scores.length ? Math.max(...scores) : 0,
            average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
        };
    }, [cvs]);

    const visible = cvs.filter((cv) => {
        if (filter === 'ready' && cv.ats.score < 85) return false;
        if (filter === 'attention' && cv.ats.score >= 85) return false;
        if (!query) return true;
        const haystack = `${cv.title} ${cv.personal_info?.full_name ?? ''} ${cv.personal_info?.job_title ?? ''}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
    });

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
        if (!auth.isAdmin && !quota?.unlimited && !confirm(t('Duplicating uses one CV credit. Continue?'))) return;
        router.post(route('cv.duplicate', id));
    };

    const statCards = [
        { label: 'Resumes', value: cvs.length, icon: FileText, tint: 'bg-brand-50 text-brand-600' },
        { label: 'Best ATS score', value: stats.best, suffix: '/100', icon: Trophy, tint: 'bg-amber-50 text-amber-600' },
        { label: 'Average score', value: stats.average, suffix: '/100', icon: Gauge, tint: 'bg-sky-50 text-sky-600' },
        { label: 'Ready to send', value: stats.ready, icon: Sparkles, tint: 'bg-emerald-50 text-emerald-600' },
    ];

    const filters: { key: Filter; label: string }[] = [
        { key: 'all', label: t('All ({n})', { n: cvs.length }) },
        { key: 'ready', label: t('Ready ({n})', { n: stats.ready }) },
        { key: 'attention', label: t('Needs work ({n})', { n: stats.attention }) },
    ];

    const daysLeft = daysUntil(quota?.ends_at);

    return (
        <UserLayout
            title="My Resumes"
            actions={
                <Link href={route('cv.create')} className="btn btn-primary">
                    <Plus />
                    {t('New CV')}
                </Link>
            }
        >
            <div className="flex flex-col gap-8">
                {/* Header */}
                <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
                    <div className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-card ring-1 ring-slate-200/80 sm:p-8">
                        <div className="pointer-events-none absolute -top-24 -end-16 size-72 rounded-full bg-gradient-to-br from-brand-200/60 to-sky-200/40 blur-3xl" />
                        <div className="relative flex h-full flex-col justify-between gap-6">
                            <div>
                                <p className="text-sm font-medium text-brand-600">{t('Dashboard')}</p>
                                <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t('Welcome back, {name}!', { name: firstName })}</h1>
                                <p className="mt-2 max-w-xl text-slate-500">{t('Create, polish and export CVs that pass ATS filters and impress recruiters.')}</p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <Link href={route('cv.create')} className="btn btn-gradient btn-lg">
                                    <Plus />
                                    {t('Create New Resume')}
                                </Link>
                                {cvs[0] && (
                                    <Link href={route('cv.edit', cvs[0].id)} className="btn btn-secondary btn-lg">
                                        {t('Continue editing')}
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Plan card */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-brand-950 to-brand-800 p-6 text-white shadow-lift sm:p-7">
                        <div className="pointer-events-none absolute -bottom-16 -start-10 size-56 rounded-full bg-sky-500/30 blur-3xl" />
                        <div className="relative flex h-full flex-col gap-5">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-brand-200">{t('Your plan')}</span>
                                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">{auth.isAdmin ? t('Admin') : quota?.plan ? t(quota.plan) : t('No plan')}</span>
                            </div>
                            <div>
                                {auth.isAdmin || quota?.unlimited ? (
                                    <div className="flex items-center gap-3">
                                        <InfinityIcon className="size-12" strokeWidth={2.5} />
                                        <span className="font-display text-xl font-bold">{t('Unlimited CVs')}</span>
                                    </div>
                                ) : (
                                    <p className="flex items-baseline gap-2">
                                        <span className="font-display text-5xl font-extrabold">{quota?.remaining ?? 0}</span>
                                        <span className="text-slate-300">{t('CVs remaining')}</span>
                                    </p>
                                )}
                                {daysLeft !== null && !auth.isAdmin && <p className="mt-1 text-sm text-slate-300">{t('{n} days left in your plan', { n: daysLeft })}</p>}
                            </div>
                            <Link href={auth.isAdmin ? route('admin.dashboard') : quota?.can_create ? route('billing.index') : route('pricing')} className="btn mt-auto bg-white text-slate-900 hover:bg-brand-50">
                                {auth.isAdmin ? t('Admin dashboard') : quota?.can_create ? t('Manage plan') : t('Choose a plan')}
                                <Arrow />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Stats */}
                <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {statCards.map(({ label, value, suffix, icon: Icon, tint }) => (
                        <div key={label} className="card flex items-center gap-4 p-4 sm:p-5">
                            <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-2xl', tint)}>
                                <Icon className="size-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">{t(label)}</p>
                                <p className="font-display text-2xl font-extrabold text-slate-900">
                                    {value}
                                    {suffix && <span className="text-sm font-medium text-slate-400">{suffix}</span>}
                                </p>
                            </div>
                        </div>
                    ))}
                </section>

                {/* List */}
                <section className="flex flex-col gap-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <h2 className="font-display text-2xl font-bold text-slate-900">{t('My Resumes')}</h2>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-slate-400" />
                                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search resumes…')} className="field ps-9 sm:w-60" />
                            </div>
                            <div role="tablist" className="flex gap-1 rounded-xl bg-slate-100 p-1">
                                {filters.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        role="tab"
                                        aria-selected={filter === item.key}
                                        onClick={() => setFilter(item.key)}
                                        className={cn(
                                            'flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:text-sm',
                                            filter === item.key ? 'bg-white text-brand-700 shadow-soft' : 'text-slate-500 hover:text-slate-900',
                                        )}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {cvs.length === 0 ? (
                        <div className="card flex flex-col items-center gap-4 border-dashed p-12 text-center">
                            <span className="flex size-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-600">
                                <FilePlus2 className="size-7" />
                            </span>
                            <h3 className="font-display text-xl font-bold text-slate-900">{t('No resumes yet')}</h3>
                            <p className="max-w-sm text-sm text-slate-500">{t('Create your first ATS-friendly CV to see its score here.')}</p>
                            <Link href={route('cv.create')} className="btn btn-primary">
                                <Plus />
                                {t('Create New Resume')}
                            </Link>
                        </div>
                    ) : visible.length === 0 ? (
                        <div className="card p-10 text-center text-sm text-slate-500">{t('No resumes match your search.')}</div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                            {visible.map((cv) => (
                                <ResumeCard key={cv.id} cv={cv} onDelete={setCvToDelete} onDuplicate={handleDuplicate} />
                            ))}
                            <Link
                                href={route('cv.create')}
                                className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-500 transition hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-700"
                            >
                                <span className="flex size-14 items-center justify-center rounded-2xl bg-white shadow-card">
                                    <Plus className="size-6" />
                                </span>
                                <span className="font-semibold">{t('Create New Resume')}</span>
                            </Link>
                        </div>
                    )}
                </section>
            </div>

            <Dialog open={!!cvToDelete} onOpenChange={(open) => !open && setCvToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('Delete resume?')}</DialogTitle>
                        <DialogDescription>
                            {t('"{title}" and all of its sections will be permanently removed. This cannot be undone.', { title: cvToDelete?.title ?? '' })}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <button type="button" onClick={() => setCvToDelete(null)} className="btn btn-secondary">
                            {t('Cancel')}
                        </button>
                        <button type="button" onClick={handleDelete} disabled={isDeleting} className="btn btn-danger">
                            {isDeleting ? t('Deleting…') : t('Delete')}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </UserLayout>
    );
}
