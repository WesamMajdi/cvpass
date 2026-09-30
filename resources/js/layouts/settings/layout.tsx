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
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
            <nav className="scrollbar-thin flex gap-1 overflow-x-auto border-b border-slate-200">
                {items.map(({ title, route: name, icon: Icon }) => {
                    const active = route().current(name);
                    return (
                        <Link
                            key={name}
                            href={route(name)}
                            prefetch
                            className={cn(
                                '-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition',
                                active ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800',
                            )}
                        >
                            <Icon className="size-4" />
                            {t(title)}
                        </Link>
                    );
                })}
            </nav>

            <div className="flex min-w-0 flex-col gap-6">{children}</div>
        </div>
    );
}
