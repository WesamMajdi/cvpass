import AppShell, { type ShellNavGroup } from '@/components/shell/app-shell';
import { useLocale } from '@/hooks/use-locale';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { CreditCard, ExternalLink, FileText, LayoutDashboard, Package, Receipt, Settings, UserRound, Users } from 'lucide-react';
import { type ReactNode } from 'react';

type Badges = { orders: number; payments: number } | null;

function AdminFooter({ collapsed }: { collapsed: boolean }) {
    const { t } = useLocale();
    const links = [
        { label: 'My account', href: route('dashboard'), icon: UserRound },
        { label: 'View website', href: route('home'), icon: ExternalLink },
    ];

    return (
        <div className="flex flex-col gap-1">
            {links.map(({ label, href, icon: Icon }) => (
                <Link
                    key={label}
                    href={href}
                    title={collapsed ? t(label) : undefined}
                    className={
                        collapsed
                            ? 'mx-auto flex size-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100'
                            : 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100'
                    }
                >
                    <Icon className="size-[18px] text-slate-400" />
                    {!collapsed && t(label)}
                </Link>
            ))}
        </div>
    );
}

export default function AdminLayout({ title, children, actions, description }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
    const { adminBadges } = usePage<SharedData & { adminBadges: Badges }>().props;

    const nav: ShellNavGroup[] = [
        { items: [{ label: 'Overview', route: 'admin.dashboard', icon: LayoutDashboard }] },
        {
            label: 'Sales',
            items: [
                { label: 'Orders', route: 'admin.orders.index', match: ['admin.orders.*'], icon: Receipt, badge: adminBadges?.orders },
                { label: 'Payments', route: 'admin.payments.index', match: ['admin.payments.*'], icon: CreditCard, badge: adminBadges?.payments },
                { label: 'Plans', route: 'admin.plans.index', match: ['admin.plans.*'], icon: Package },
            ],
        },
        {
            label: 'Content',
            items: [
                { label: 'Users', route: 'admin.users.index', match: ['admin.users.*'], icon: Users },
                { label: 'CVs', route: 'admin.cvs.index', match: ['admin.cvs.*'], icon: FileText },
            ],
        },
        { label: 'System', items: [{ label: 'Settings', route: 'admin.settings.edit', match: ['admin.settings.*'], icon: Settings }] },
    ];

    return (
        <AppShell
            title={title}
            description={description}
            nav={nav}
            actions={actions}
            scope="Admin panel"
            footer={(collapsed) => <AdminFooter collapsed={collapsed} />}
        >
            {children}
        </AppShell>
    );
}
