import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { useLocale } from '@/hooks/use-locale';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { type SharedData, type User } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { CreditCard, FileText, LayoutDashboard, LogOut, Settings } from 'lucide-react';

interface UserMenuContentProps {
    user: User;
}

export function UserMenuContent({ user }: UserMenuContentProps) {
    const cleanup = useMobileNavigation();
    const { auth } = usePage<SharedData>().props;
    const { t } = useLocale();
    const item = 'flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-700';

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-3 px-2 py-2.5">
                    <UserAvatar user={user} className="size-9" />
                    <div className="min-w-0 text-start">
                        <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                        <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                {auth.isAdmin && (
                    <DropdownMenuItem asChild>
                        <Link className={item} href={route('admin.dashboard')} onClick={cleanup}>
                            <LayoutDashboard className="size-4 text-brand-600" />
                            {t('Admin dashboard')}
                        </Link>
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                    <Link className={item} href={route('cv.index')} onClick={cleanup}>
                        <FileText className="size-4 text-slate-400" />
                        {t('My Resumes')}
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link className={item} href={route('billing.index')} onClick={cleanup}>
                        <CreditCard className="size-4 text-slate-400" />
                        {t('Billing & plans')}
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link className={item} href={route('profile.edit')} as="button" prefetch onClick={cleanup}>
                        <Settings className="size-4 text-slate-400" />
                        {t('Settings')}
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link className={`${item} text-rose-600`} method="post" href={route('logout')} as="button" onClick={cleanup}>
                    <LogOut className="size-4" />
                    {t('Log out')}
                </Link>
            </DropdownMenuItem>
        </>
    );
}
