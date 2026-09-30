import AuthShell from '@/layouts/auth/auth-shell';

export default function AuthLayout({ children, title, description }: { children: React.ReactNode; title: string; description: string }) {
    return (
        <AuthShell title={title} description={description}>
            {children}
        </AuthShell>
    );
}
