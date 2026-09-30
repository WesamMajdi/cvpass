import { SiteFooter } from '@/components/cvpass/site-footer';
import { SiteHeader, type SiteNavKey } from '@/components/cvpass/site-header';
import { FlashMessages } from '@/components/flash-messages';
import { cn } from '@/lib/utils';
import { type ReactNode } from 'react';

interface SiteLayoutProps {
    children: ReactNode;
    active?: SiteNavKey;
    className?: string;
    hideFooter?: boolean;
}

/**
 * Public-facing CVPass shell: sticky header, page body on the light surface, footer.
 */
export default function SiteLayout({ children, active, className, hideFooter = false }: SiteLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-cv-surface font-sans text-cv-on-surface antialiased">
            <SiteHeader active={active} />
            <FlashMessages />
            <main className={cn('flex-1', className)}>{children}</main>
            {!hideFooter && <SiteFooter />}
        </div>
    );
}
