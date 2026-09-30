import UserLayout from '@/layouts/user-layout';
import { type BreadcrumbItem } from '@/types';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

/** Account settings pages live inside the signed-in app shell. */
export default function AppLayout({ children }: AppLayoutProps) {
    return (
        <UserLayout title="Settings" description="Manage your profile and account settings">
            {children}
        </UserLayout>
    );
}
