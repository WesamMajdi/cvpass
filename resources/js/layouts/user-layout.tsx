import AppShell, { type ShellNavGroup } from '@/components/shell/app-shell';
import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { CreditCard, FilePlus2, HandCoins, Infinity as InfinityIcon, LayoutDashboard, Settings, ShieldCheck, Sparkles, Tags } from 'lucide-react';
import { type ReactNode } from 'react';

/** CV credits at the bottom of the sidebar, with an upgrade shortcut. */
function PlanCard({ collapsed }: { collapsed: boolean }) {
    const { auth } = usePage<SharedData>().props;
    const { t } = useLocale();
    const quota = auth.quota;
    if (!quota) return null;

    const unlimited = auth.isAdmin || quota.unlimited;
    const href = quota.can_create ? route('billing.index') : route('pricing');

    if (collapsed) {
        return (
            <Link
                href={href}
                title={unlimited ? t('Unlimited CVs') : t('{n} CVs left', { n: quota.remaining })}
                className={cn(
                    'mx-auto flex size-11 flex-col items-center justify-center rounded-xl text-xs font-bold',
                    quota.can_create ? 'bg-brand-50 text-brand-700' : 'bg-amber-50 text-amber-700',
                )}
            >
                {unlimited ? <InfinityIcon className="size-4" /> : quota.remaining}
            </Link>
        );
    }

    return (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-sky-500 p-4 text-white">
            <div className="pointer-events-none absolute -top-8 -end-8 size-24 rounded-full bg-white/15 blur-xl" />
            <p className="relative flex items-center gap-1.5 text-xs font-medium text-brand-100">
                <Sparkles className="size-3.5" />
                {auth.isAdmin ? t('Admin') : quota.plan ? t(quota.plan) : t('No active plan')}
            </p>
            <p className="relative mt-1.5 font-display text-2xl font-extrabold">
                {unlimited ? (
                    <span className="flex items-center gap-2">
                        <InfinityIcon className="size-6" /> <span className="text-base">{t('Unlimited CVs')}</span>
                    </span>
                ) : (
                    <>
                        {quota.remaining} <span className="text-sm font-medium text-brand-100">{t('CVs remaining')}</span>
                    </>
                )}
            </p>
            {!auth.isAdmin && (
                <Link href={href} className="relative mt-3 flex w-full items-center justify-center rounded-xl bg-white/15 py-2 text-xs font-semibold ring-1 ring-white/25 transition hover:bg-white/25">
                    {quota.can_create ? t('Manage plan') : t('Choose a plan')}
                </Link>
            )}
        </div>
    );
}

export default function UserLayout({
    title,
    description,
    actions,
    bleed,
    children,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
    bleed?: boolean;
    children: ReactNode;
}) {
    const { auth } = usePage<SharedData>().props;

    const nav: ShellNavGroup[] = [
        {
            items: [
                { label: 'My Resumes', route: 'dashboard', match: ['dashboard', 'cv.index', 'cv.edit', 'cv.ats', 'cv.preview'], icon: LayoutDashboard },
                { label: 'New CV', route: 'cv.create', icon: FilePlus2 },
            ],
        },
        {
            label: 'Account',
            items: [
                { label: 'Billing & plans', route: 'billing.index', match: ['billing.*', 'orders.*'], icon: CreditCard },
                { label: 'Pricing', route: 'pricing', icon: Tags },
                { label: 'Settings', route: 'profile.edit', match: ['profile.*', 'password.*', 'appearance'], icon: Settings },
            ],
        },
        ...(auth.isPartner ? [{ label: 'Partnership', items: [{ label: 'Partner dashboard', route: 'partner.dashboard', icon: HandCoins }] }] : []),
        ...(auth.isAdmin ? [{ label: 'Admin', items: [{ label: 'Admin dashboard', route: 'admin.dashboard', icon: ShieldCheck }] }] : []),
    ];

    return (
        <AppShell title={title} description={description} nav={nav} actions={actions} bleed={bleed} footer={(collapsed) => <PlanCard collapsed={collapsed} />}>
            {children}
        </AppShell>
    );
}
