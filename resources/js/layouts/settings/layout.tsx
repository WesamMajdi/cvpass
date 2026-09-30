import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { CreditCard, KeyRound, UserRound } from 'lucide-react';

const items = [
    { title: 'Profile', route: 'profile.edit', icon: UserRound },
    { title: 'Password', route: 'password.edit', icon: KeyRound },
    { title: 'Billing & plans', route: 'billing.index', icon: CreditCard },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    const { t } = useLocale();

    return (
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">{t('Settings')}</h1>
            <p className="mt-1 text-slate-500">{t('Manage your profile and account settings')}</p>

            <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:gap-10">
                <nav className="scrollbar-thin -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:w-56 lg:shrink-0 lg:flex-col lg:px-0">
                    {items.map(({ title, route: name, icon: Icon }) => {
                        const active = route().current(name);
                        return (
                            <Link
                                key={name}
                                href={route(name)}
                                prefetch
                                className={cn(
                                    'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition',
                                    active ? 'bg-white text-brand-700 shadow-card ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white/70 hover:text-slate-900',
                                )}
                            >
                                <Icon className={cn('size-4', active ? 'text-brand-600' : 'text-slate-400')} />
                                {t(title)}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
            </div>
        </div>
    );
}
