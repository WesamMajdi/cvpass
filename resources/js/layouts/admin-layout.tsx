import { LogoMark, Wordmark } from '@/components/cvpass/logo';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { FlashMessages } from '@/components/flash-messages';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { UserMenuContent } from '@/components/user-menu-content';
import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { CreditCard, ExternalLink, FileText, Globe, LayoutDashboard, Menu, Package, Receipt, Settings, Users } from 'lucide-react';
import { type ReactNode, useState } from 'react';

type Badges = { orders: number; payments: number } | null;

const nav = [
    { label: 'Overview', route: 'admin.dashboard', match: 'admin.dashboard', icon: LayoutDashboard },
    { label: 'Orders', route: 'admin.orders.index', match: 'admin.orders.*', icon: Receipt, badge: 'orders' as const },
    { label: 'Payments', route: 'admin.payments.index', match: 'admin.payments.*', icon: CreditCard, badge: 'payments' as const },
    { label: 'Users', route: 'admin.users.index', match: 'admin.users.*', icon: Users },
    { label: 'Plans', route: 'admin.plans.index', match: 'admin.plans.*', icon: Package },
    { label: 'CVs', route: 'admin.cvs.index', match: 'admin.cvs.*', icon: FileText },
    { label: 'Settings', route: 'admin.settings.edit', match: 'admin.settings.*', icon: Settings },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
    const { adminBadges } = usePage<SharedData & { adminBadges: Badges }>().props;
    const { t } = useLocale();

    return (
        <nav className="flex flex-col gap-1">
            {nav.map(({ label, route: name, match, icon: Icon, badge }) => {
                const active = route().current(match);
                const count = badge && adminBadges ? adminBadges[badge] : 0;
                return (
                    <Link
                        key={name}
                        href={route(name)}
                        onClick={onNavigate}
                        className={cn(
                            'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                            active ? 'bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]' : 'text-slate-400 hover:bg-white/5 hover:text-white',
                        )}
                    >
                        <Icon className={cn('size-[18px]', active ? 'text-brand-300' : 'text-slate-500 group-hover:text-slate-300')} />
                        {t(label)}
                        {count > 0 && <span className="ms-auto rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-amber-950">{count}</span>}
                    </Link>
                );
            })}
        </nav>
    );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
    const { site } = usePage<SharedData>().props;
    const { t } = useLocale();

    return (
        <div className="flex h-full flex-col gap-8 p-4">
            <Link href={route('admin.dashboard')} className="flex items-center gap-3 px-2 pt-2" onClick={onNavigate}>
                <LogoMark tile className="h-11" />
                <span>
                    <span className="block" dir="ltr">
                        <Wordmark light name={site?.name || 'CVPass'} className="text-lg" />
                    </span>
                    <span className="block text-xs text-slate-500">{t('Admin panel')}</span>
                </span>
            </Link>
            <NavLinks onNavigate={onNavigate} />
            <div className="mt-auto">
                <Link href={route('home')} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white">
                    <ExternalLink className="size-[18px] text-slate-500" />
                    {t('View website')}
                </Link>
            </div>
        </div>
    );
}

export default function AdminLayout({ title, children, actions, description }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
    const { auth } = usePage<SharedData>().props;
    const { t, isAr, toggleLocale } = useLocale();
    const [open, setOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
            <Head title={`${t(title)} · ${t('Admin')}`} />
            <FlashMessages />

            <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 bg-slate-950 lg:block">
                <SidebarBody />
            </aside>

            <div className="lg:ps-64">
                <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <button type="button" className="btn btn-ghost px-2 lg:hidden" aria-label={t('Open menu')}>
                                <Menu className="!size-5" />
                            </button>
                        </SheetTrigger>
                        <SheetContent side={isAr ? 'right' : 'left'} className="w-72 border-0 bg-slate-950 p-0 text-white">
                            <SheetTitle className="sr-only">{t('Menu')}</SheetTitle>
                            <SidebarBody onNavigate={() => setOpen(false)} />
                        </SheetContent>
                    </Sheet>

                    <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-lg font-bold text-slate-900">{t(title)}</p>
                    </div>

                    <button type="button" onClick={toggleLocale} className="btn btn-ghost btn-sm">
                        <Globe />
                        <span className="hidden sm:inline">{isAr ? 'English' : 'العربية'}</span>
                    </button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button type="button" className="rounded-full" aria-label={t('Account menu')}>
                                <UserAvatar user={auth.user} className="size-9" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-64 rounded-xl p-1.5" align="end">
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </header>

                <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {(description || actions) && (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            {description && <p className="text-sm text-slate-500">{t(description)}</p>}
                            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
