import { Logo } from '@/components/cvpass/logo';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { UserMenuContent } from '@/components/user-menu-content';
import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Globe, Infinity as InfinityIcon, LayoutDashboard, Menu, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';

export type SiteNavKey = 'home' | 'features' | 'ats' | 'templates' | 'pricing' | 'resumes' | 'billing';

interface SiteHeaderProps {
    active?: SiteNavKey;
}

/** Remaining-CV pill shown to signed-in users; links to billing. */
function QuotaPill() {
    const { auth } = usePage<SharedData>().props;
    const { t } = useLocale();
    const quota = auth.quota;
    if (!quota || auth.isAdmin) return null;

    return (
        <Link
            href={quota.can_create ? route('billing.index') : route('pricing')}
            className={cn(
                'hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition md:inline-flex',
                quota.can_create ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100',
            )}
        >
            {quota.unlimited ? <InfinityIcon className="size-3.5" /> : <Sparkles className="size-3.5" />}
            {quota.unlimited ? t('Unlimited CVs') : quota.can_create ? t('{n} CVs left', { n: quota.remaining }) : t('Get a plan')}
        </Link>
    );
}

export function SiteHeader({ active }: SiteHeaderProps) {
    const { auth, site } = usePage<SharedData>().props;
    const { isAr, toggleLocale, t } = useLocale();
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const home = route('home');
    const Arrow = isAr ? ArrowLeft : ArrowRight;

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const navItems: { key: SiteNavKey; label: string; href: string }[] = [
        { key: 'features', label: 'Features', href: `${home}#features` },
        { key: 'templates', label: 'Templates', href: `${home}#templates` },
        { key: 'ats', label: 'ATS Checker', href: `${home}#how` },
        { key: 'pricing', label: 'Pricing', href: route('pricing') },
        ...(auth.user ? [{ key: 'resumes' as SiteNavKey, label: 'My Resumes', href: route('cv.index') }] : []),
    ];

    const announcement = isAr ? site?.announcement_ar : site?.announcement;

    return (
        <>
            {announcement && (
                <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-violet-brand px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
                    {announcement}
                </div>
            )}
            <header
                className={cn(
                    'sticky top-0 z-40 w-full border-b transition-all duration-300',
                    scrolled ? 'border-slate-200/80 bg-white/80 shadow-[0_1px_12px_rgba(15,23,42,0.06)] backdrop-blur-xl' : 'border-transparent bg-white/0',
                )}
            >
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link href={home} aria-label="CVPass">
                            <Logo name={site?.name || 'CVPass'} />
                        </Link>
                        <nav className="hidden items-center gap-1 lg:flex">
                            {navItems.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className={cn(
                                        'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                        item.key === active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                                    )}
                                >
                                    {t(item.label)}
                                </Link>
                            ))}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={toggleLocale}
                            className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
                            aria-label={t('Switch interface language')}
                        >
                            <Globe className="size-4" />
                            <span className={isAr ? 'font-sans' : 'font-arabic'}>{isAr ? 'English' : 'العربية'}</span>
                        </button>

                        <QuotaPill />

                        {auth.isAdmin && (
                            <Link href={route('admin.dashboard')} className="btn btn-secondary btn-sm hidden md:inline-flex">
                                <LayoutDashboard />
                                {t('Admin')}
                            </Link>
                        )}

                        {auth.user ? (
                            <>
                                <Link href={route('cv.create')} className="btn btn-primary hidden sm:inline-flex">
                                    {t('New CV')}
                                    <Arrow />
                                </Link>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button type="button" className="rounded-full ring-offset-2 transition hover:ring-2 hover:ring-brand-200" aria-label={t('Account menu')}>
                                            <UserAvatar user={auth.user} className="size-9" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-64 rounded-xl p-1.5" align="end">
                                        <UserMenuContent user={auth.user} />
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </>
                        ) : (
                            <>
                                <Link href={route('login')} className="btn btn-ghost hidden sm:inline-flex">
                                    {t('Sign in')}
                                </Link>
                                <Link href={route('register')} className="btn btn-primary hidden sm:inline-flex">
                                    {t('Get started')}
                                    <Arrow />
                                </Link>
                            </>
                        )}

                        {/* Mobile menu */}
                        <Sheet open={open} onOpenChange={setOpen}>
                            <SheetTrigger asChild>
                                <button type="button" className="btn btn-ghost px-2.5 lg:hidden" aria-label={t('Open menu')}>
                                    <Menu className="!size-5" />
                                </button>
                            </SheetTrigger>
                            <SheetContent side={isAr ? 'left' : 'right'} className="flex w-[86%] flex-col gap-6 border-slate-200 bg-white p-5">
                                <SheetTitle className="sr-only">{t('Menu')}</SheetTitle>
                                <Logo name={site?.name || 'CVPass'} />
                                <nav className="flex flex-col gap-1">
                                    {navItems.map((item) => (
                                        <Link
                                            key={item.key}
                                            href={item.href}
                                            onClick={() => setOpen(false)}
                                            className={cn(
                                                'rounded-xl px-3 py-3 text-base font-medium',
                                                item.key === active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50',
                                            )}
                                        >
                                            {t(item.label)}
                                        </Link>
                                    ))}
                                    {auth.user && (
                                        <Link href={route('billing.index')} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium text-slate-700 hover:bg-slate-50">
                                            {t('Billing & plans')}
                                        </Link>
                                    )}
                                    {auth.isAdmin && (
                                        <Link href={route('admin.dashboard')} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium text-brand-700 hover:bg-brand-50">
                                            {t('Admin dashboard')}
                                        </Link>
                                    )}
                                </nav>
                                <div className="mt-auto flex flex-col gap-2">
                                    <button type="button" onClick={toggleLocale} className="btn btn-secondary w-full">
                                        <Globe />
                                        {isAr ? 'English' : 'العربية'}
                                    </button>
                                    {auth.user ? (
                                        <Link href={route('cv.create')} className="btn btn-primary w-full">
                                            {t('New CV')}
                                        </Link>
                                    ) : (
                                        <>
                                            <Link href={route('login')} className="btn btn-secondary w-full">
                                                {t('Sign in')}
                                            </Link>
                                            <Link href={route('register')} className="btn btn-primary w-full">
                                                {t('Get started')}
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>
        </>
    );
}
