import { Logo } from '@/components/cvpass/logo';
import { useLocale } from '@/hooks/use-locale';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Globe, Mail, MessageCircle } from 'lucide-react';

export function SiteFooter() {
    const { site, auth } = usePage<SharedData>().props;
    const { isAr, toggleLocale, t } = useLocale();
    const home = route('home');

    const columns = [
        {
            title: 'Product',
            links: [
                { label: 'Features', href: `${home}#features` },
                { label: 'Templates', href: `${home}#templates` },
                { label: 'Pricing', href: route('pricing') },
            ],
        },
        {
            title: 'Account',
            links: auth.user
                ? [
                      { label: 'My Resumes', href: route('cv.index') },
                      { label: 'Billing & plans', href: route('billing.index') },
                      { label: 'Settings', href: route('profile.edit') },
                  ]
                : [
                      { label: 'Sign in', href: route('login') },
                      { label: 'Create account', href: route('register') },
                  ],
        },
    ];

    const whatsapp = site?.whatsapp?.replace(/[^\d]/g, '');

    return (
        <footer className="border-t border-slate-200 bg-white">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                    <div className="col-span-2 flex flex-col gap-4">
                        <Logo name={site?.name || 'CVPass'} />
                        <p className="max-w-sm text-sm leading-6 text-slate-500">
                            {t('Build a professional, ATS-friendly CV in minutes — in Arabic or English — and land more interviews.')}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {whatsapp && (
                                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                                    <MessageCircle />
                                    {t('WhatsApp')}
                                </a>
                            )}
                            {site?.support_email && (
                                <a href={`mailto:${site.support_email}`} className="btn btn-secondary btn-sm">
                                    <Mail />
                                    {site.support_email}
                                </a>
                            )}
                        </div>
                    </div>

                    {columns.map((column) => (
                        <div key={column.title} className="flex flex-col gap-3">
                            <p className="text-sm font-semibold text-slate-900">{t(column.title)}</p>
                            {column.links.map((link) => (
                                <Link key={link.label} href={link.href} className="text-sm text-slate-500 transition hover:text-brand-600">
                                    {t(link.label)}
                                </Link>
                            ))}
                        </div>
                    ))}
                </div>

                <div className="mt-10 flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500">
                        © {new Date().getFullYear()} {site?.name || 'CVPass'}. {t('All rights reserved.')}
                    </p>
                    <button type="button" onClick={toggleLocale} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600">
                        <Globe className="size-4" />
                        {isAr ? 'English' : 'العربية'}
                    </button>
                </div>
            </div>
        </footer>
    );
}
