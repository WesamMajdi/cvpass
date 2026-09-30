import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export type SiteNavKey = 'features' | 'ats' | 'templates' | 'pricing' | 'resumes';

interface SiteHeaderProps {
    active?: SiteNavKey;
}

export function SiteHeader({ active }: SiteHeaderProps) {
    const { auth } = usePage<SharedData>().props;
    const { isAr, toggleLocale, t } = useLocale();
    const home = route('home');

    const navItems: { key: SiteNavKey; label: string; href: string }[] = [
        { key: 'features', label: 'Features', href: `${home}#features` },
        { key: 'ats', label: 'ATS Checker', href: `${home}#ats-framework` },
        { key: 'templates', label: 'Templates', href: auth.user ? route('cv.create') : `${home}#features` },
        { key: 'pricing', label: 'Pricing', href: `${home}#pricing` },
        { key: 'resumes', label: 'My Resumes', href: route('cv.index') },
    ];

    return (
        <header className="sticky top-0 z-40 w-full bg-[rgba(250,248,255,0.9)] shadow-[0px_1px_8px_0px_rgba(0,0,0,0.04)] backdrop-blur-[12px]">
            <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
                <div className="flex items-center gap-6">
                    <Link href={home} className="font-display text-xl leading-7 font-semibold tracking-[-0.5px] text-cv-primary">
                        CVPass
                    </Link>
                    <nav className="hidden items-center gap-6 lg:flex">
                        {navItems.map((item) => (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'font-semibold whitespace-nowrap transition-colors hover:text-cv-primary',
                                    item.key === active
                                        ? 'text-base leading-6 text-cv-primary'
                                        : 'text-sm leading-5 tracking-[0.14px] text-cv-on-surface-variant',
                                )}
                            >
                                {t(item.label)}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        type="button"
                        onClick={toggleLocale}
                        className="hidden items-center gap-1 rounded-[4px] bg-cv-surface-low px-2 py-1 transition-colors hover:bg-cv-surface-container sm:flex"
                        aria-label={t("Switch interface language")}
                    >
                        <img src="/images/cvpass/header/globe.svg" alt="" className="size-[15px]" />
                        <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{isAr ? 'العربية' : 'English'}</span>
                        <img src="/images/cvpass/header/chevron-down.svg" alt="" className="h-[4.933px] w-2" />
                    </button>

                    {!auth.user && (
                        <a
                            href={route('login')}
                            className="flex items-center gap-1 rounded-lg bg-white px-4 py-1 drop-shadow-[0px_1px_1.5px_rgba(15,23,42,0.05)] transition-colors hover:bg-cv-surface-low"
                        >
                            <img src="/images/cvpass/header/google.svg" alt="" className="size-4" />
                            <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t("Sign in")}</span>
                        </a>
                    )}

                    <Link
                        href={auth.user ? route('cv.create') : route('login')}
                        className="hidden items-center gap-1 rounded-lg bg-cv-primary-container px-4 py-1 drop-shadow-[0px_1px_1.5px_rgba(15,23,42,0.05)] transition-colors hover:bg-cv-primary sm:flex"
                    >
                        <span className="text-sm leading-5 font-semibold tracking-[0.14px] whitespace-nowrap text-white">{t("Build ATS CV Free")}</span>
                        <img src="/images/cvpass/header/arrow-right.svg" alt="" className="size-3 rtl:-scale-x-100" />
                    </Link>

                    {auth.user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="flex size-8 items-center justify-center overflow-hidden rounded-xl bg-cv-primary transition-opacity hover:opacity-90"
                                    aria-label={t("Account menu")}
                                >
                                    {auth.user.avatar ? (
                                        <img src={auth.user.avatar} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
                                    ) : (
                                        <img src="/images/cvpass/header/user.svg" alt="" className="size-3" />
                                    )}
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                <UserMenuContent user={auth.user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Link
                            href={route('login')}
                            className="flex size-8 items-center justify-center rounded-xl bg-cv-primary transition-opacity hover:opacity-90"
                            aria-label={t("Account")}
                        >
                            <img src="/images/cvpass/header/user.svg" alt="" className="size-3" />
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}
