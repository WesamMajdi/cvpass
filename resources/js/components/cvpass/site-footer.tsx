import { useLocale } from '@/hooks/use-locale';
import { Link } from '@inertiajs/react';

const columns = [
    { title: 'Product', links: ['ATS Resume Scanner', 'CV Templates', 'Subscription Plans'] },
    { title: 'Resources', links: ['ATS Knowledge Base', 'Keyword Optimization', 'Career Insights'] },
];

export function SiteFooter() {
    const { toggleLocale, t } = useLocale();
    const home = route('home');

    return (
        <footer className="w-full bg-cv-surface-low py-8 drop-shadow-[0px_1px_4px_rgba(0,0,0,0.04)]">
            <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
                <div className="grid grid-cols-1 gap-8 pb-8 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex flex-col gap-2">
                        <Link href={home} className="font-display text-xl leading-7 font-semibold tracking-[-0.5px] text-cv-primary">
                            CVPass
                        </Link>
                        <p className="max-w-[280px] text-sm leading-5 text-cv-on-surface-variant">
                            {t("Intelligent ATS resume evaluation and optimization for job seekers and career-driven professionals.")}
                        </p>
                    </div>

                    {columns.map((column) => (
                        <div key={column.title} className="flex flex-col gap-1 pb-1">
                            <p className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t(column.title)}</p>
                            {column.links.map((label) => (
                                <a key={label} href={`${home}#features`} className="text-sm leading-5 text-cv-on-surface-variant hover:text-cv-primary">
                                    {t(label)}
                                </a>
                            ))}
                        </div>
                    ))}

                    <div className="flex flex-col gap-1 pb-4">
                        <p className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t("Preferences & Legal")}</p>
                        <button type="button" onClick={toggleLocale} className="flex items-center gap-1 py-1 text-start">
                            <img src="/images/cvpass/footer/language.svg" alt="" className="h-[15px] w-[16.575px]" />
                            <span className="text-sm leading-5 text-cv-on-surface-variant">{t("Language:")}</span>
                            <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-primary">English (US) / العربية</span>
                        </button>
                        <div className="flex gap-4 pt-1">
                            <a href="#" className="text-sm leading-5 text-cv-on-surface-variant hover:text-cv-primary">
                                {t("Privacy Policy")}
                            </a>
                            <a href="#" className="text-sm leading-5 text-cv-on-surface-variant hover:text-cv-primary">
                                {t("Terms of Service")}
                            </a>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-2 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm leading-5 text-cv-on-surface-variant">{t("© 2026 Hanan Ashour. All rights reserved.")}</p>
                    <p className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">
                        {t("Engineered for ATS compliance & precision hiring.")}
                    </p>
                </div>
            </div>
        </footer>
    );
}
