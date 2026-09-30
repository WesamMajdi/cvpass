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
import { ChevronDown, Globe, type LucideIcon, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';

export interface ShellNavItem {
    label: string;
    route: string;
    /** Route-name patterns that mark this item active (defaults to `route`). */
    match?: string[];
    icon: LucideIcon;
    badge?: number;
}

export interface ShellNavGroup {
    label?: string;
    items: ShellNavItem[];
}

interface AppShellProps {
    title: string;
    description?: string;
    nav: ShellNavGroup[];
    /** Extra block at the bottom of the sidebar (plan card, links…). */
    footer?: (collapsed: boolean) => ReactNode;
    /** Buttons shown in the top bar next to the account menu. */
    actions?: ReactNode;
    /** Small label under the brand, e.g. "Admin panel". */
    scope?: string;
    /** Tighter page gutters for full-bleed tools such as the CV builder. */
    bleed?: boolean;
    children: ReactNode;
}

const STORAGE_KEY = 'cvpass-sidebar-collapsed';

function readCollapsed() {
    try {
        return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
        return false;
    }
}

function isActive(item: ShellNavItem) {
    return (item.match ?? [item.route]).some((pattern) => route().current(pattern));
}

function NavList({ nav, collapsed, onNavigate }: { nav: ShellNavGroup[]; collapsed: boolean; onNavigate?: () => void }) {
    const { t } = useLocale();

    return (
        <nav className="flex flex-col gap-6">
            {nav.map((group, gi) => (
                <div key={gi} className="flex flex-col gap-1">
                    {group.label &&
                        (collapsed ? (
                            <span className="mx-auto mb-1 h-px w-6 bg-slate-200" />
                        ) : (
                            <p className="mb-1 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{t(group.label)}</p>
                        ))}
                    {group.items.map((item) => {
                        const active = isActive(item);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.route + item.label}
                                href={route(item.route)}
                                onClick={onNavigate}
                                title={collapsed ? t(item.label) : undefined}
                                className={cn(
                                    'group relative flex items-center gap-3 rounded-xl text-sm font-medium transition-colors',
                                    collapsed ? 'mx-auto size-11 justify-center' : 'px-3 py-2.5',
                                    active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                                )}
                            >
                                {active && <span className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-brand-600" />}
                                <Icon className={cn('size-[18px] shrink-0', active ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600')} />
                                {!collapsed && <span className="truncate">{t(item.label)}</span>}
                                {!!item.badge &&
                                    (collapsed ? (
                                        <span className="absolute top-1.5 end-1.5 size-2 rounded-full bg-amber-500 ring-2 ring-white" />
                                    ) : (
                                        <span className="ms-auto rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700">{item.badge}</span>
                                    ))}
                            </Link>
                        );
                    })}
                </div>
            ))}
        </nav>
    );
}

function Brand({ collapsed, scope }: { collapsed: boolean; scope?: string }) {
    const { site } = usePage<SharedData>().props;
    const { t } = useLocale();
    return (
        <Link href={route('home')} className={cn('flex items-center gap-2.5', collapsed && 'justify-center')} dir="ltr">
            <LogoMark className="h-9" />
            {!collapsed && (
                <span className="flex min-w-0 flex-col">
                    <Wordmark name={site?.name || 'CVPass'} className="text-xl" />
                    {scope && <span className="text-[11px] font-medium text-slate-400">{t(scope)}</span>}
                </span>
            )}
        </Link>
    );
}

export default function AppShell({ title, description, nav, footer, actions, scope, bleed = false, children }: AppShellProps) {
    const { auth } = usePage<SharedData>().props;
    const { t, isAr, toggleLocale } = useLocale();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => setCollapsed(readCollapsed()), []);

    const toggleCollapsed = () => {
        setCollapsed((value) => {
            try {
                localStorage.setItem(STORAGE_KEY, value ? '0' : '1');
            } catch {
                // Preference simply won't persist.
            }
            return !value;
        });
    };

    const CollapseIcon = collapsed !== isAr ? PanelLeftOpen : PanelLeftClose;

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased print:bg-white">
            <Head title={t(title)} />
            <FlashMessages />

            {/* Desktop sidebar */}
            <aside
                className={cn(
                    'fixed inset-y-0 start-0 z-30 hidden flex-col border-e border-slate-200/80 bg-white transition-[width] duration-300 lg:flex print:hidden',
                    collapsed ? 'w-20' : 'w-[272px]',
                )}
            >
                <div className={cn('flex h-16 shrink-0 items-center border-b border-slate-100', collapsed ? 'justify-center px-2' : 'px-5')}>
                    <Brand collapsed={collapsed} scope={scope} />
                </div>
                <div className={cn('scrollbar-thin flex-1 overflow-y-auto py-5', collapsed ? 'px-2' : 'px-3')}>
                    <NavList nav={nav} collapsed={collapsed} />
                </div>
                {footer && <div className={cn('shrink-0 border-t border-slate-100', collapsed ? 'p-2' : 'p-3')}>{footer(collapsed)}</div>}
            </aside>

            <div className={cn('transition-[padding] duration-300 print:ps-0', collapsed ? 'lg:ps-20' : 'lg:ps-[272px]')}>
                {/* Top bar */}
                <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-6 print:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <button type="button" className="btn btn-ghost px-2 lg:hidden" aria-label={t('Open menu')}>
                                <Menu className="!size-5" />
                            </button>
                        </SheetTrigger>
                        <SheetContent side={isAr ? 'right' : 'left'} className="flex w-[290px] flex-col gap-0 border-slate-200 bg-white p-0">
                            <SheetTitle className="sr-only">{t('Menu')}</SheetTitle>
                            <div className="flex h-16 items-center border-b border-slate-100 px-5">
                                <Brand collapsed={false} scope={scope} />
                            </div>
                            <div className="flex-1 overflow-y-auto px-3 py-5">
                                <NavList nav={nav} collapsed={false} onNavigate={() => setMobileOpen(false)} />
                            </div>
                            {footer && <div className="border-t border-slate-100 p-3">{footer(false)}</div>}
                        </SheetContent>
                    </Sheet>

                    <button
                        type="button"
                        onClick={toggleCollapsed}
                        className="btn btn-ghost hidden px-2 lg:inline-flex"
                        aria-label={t(collapsed ? 'Expand sidebar' : 'Collapse sidebar')}
                        title={t(collapsed ? 'Expand sidebar' : 'Collapse sidebar')}
                    >
                        <CollapseIcon className="!size-[18px]" />
                    </button>

                    <div className="min-w-0 flex-1 px-1">
                        <h1 className="truncate font-display text-base font-bold text-slate-900 sm:text-lg">{t(title)}</h1>
                        {description && <p className="hidden truncate text-xs text-slate-500 md:block">{t(description)}</p>}
                    </div>

                    {actions && <div className="hidden items-center gap-2 sm:flex">{actions}</div>}

                    <button type="button" onClick={toggleLocale} className="btn btn-ghost px-2.5" aria-label={t('Switch interface language')}>
                        <Globe />
                        <span className={cn('hidden md:inline', isAr ? 'font-sans' : 'font-arabic')}>{isAr ? 'English' : 'العربية'}</span>
                    </button>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button type="button" className="flex items-center gap-2 rounded-full py-1 ps-1 pe-2 transition hover:bg-slate-100" aria-label={t('Account menu')}>
                                <UserAvatar user={auth.user} className="size-8" />
                                <span className="hidden max-w-32 truncate text-sm font-semibold text-slate-700 xl:block">{auth.user.name}</span>
                                <ChevronDown className="hidden size-4 text-slate-400 xl:block" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-64 rounded-xl p-1.5" align="end">
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </header>

                <main className={cn(bleed ? '' : 'mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8', 'print:m-0 print:max-w-none print:p-0')}>
                    {actions && <div className="flex flex-wrap gap-2 sm:hidden print:hidden">{actions}</div>}
                    {children}
                </main>
            </div>
        </div>
    );
}
