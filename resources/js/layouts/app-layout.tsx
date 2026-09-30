import SiteLayout from '@/layouts/site-layout';
import { type BreadcrumbItem } from '@/types';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

/** Account pages share the public site shell so the whole product feels like one app. */
export default function AppLayout({ children }: AppLayoutProps) {
    return <SiteLayout>{children}</SiteLayout>;
}
