import { FlashMessages } from '@/components/flash-messages';
import { Logo } from '@/components/cvpass/logo';
import { TemplateThumb } from '@/components/cv/template-thumb';
import { useLocale } from '@/hooks/use-locale';
import { Link } from '@inertiajs/react';
import { Check, Globe } from 'lucide-react';
import { type ReactNode } from 'react';

const perks = ['Live ATS score out of 100', 'Arabic & English templates', 'Download print-ready PDF'];

/**
 * Split-screen auth frame: form on one side, a brand showcase on large screens.
 */
export default function AuthShell({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
    const { t, isAr, toggleLocale } = useLocale();

    return (
        <div className="flex min-h-screen bg-white font-sans text-slate-900 antialiased">
            <FlashMessages />

            <div className="flex w-full flex-col px-5 py-6 sm:px-10 lg:w-1/2 lg:px-16 xl:px-24">
                <div className="flex items-center justify-between">
                    <Link href={route('home')} aria-label="CVPass">
                        <Logo />
                    </Link>
                    <button type="button" onClick={toggleLocale} className="btn btn-ghost btn-sm">
                        <Globe />
                        {isAr ? 'English' : 'العربية'}
                    </button>
                </div>

                <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
                    <div className="animate-fade-up">
                        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">{t(title)}</h1>
                        {description && <p className="mt-2 text-slate-500">{t(description)}</p>}
                        <div className="mt-8">{children}</div>
                    </div>
                </div>

                <p className="text-center text-xs text-slate-400">© {new Date().getFullYear()} CVPass</p>
            </div>

            <div className="relative hidden overflow-hidden bg-slate-950 lg:flex lg:w-1/2">
                <div className="pointer-events-none absolute -top-32 -start-24 size-[520px] rounded-full bg-brand-600/40 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -end-24 size-[460px] rounded-full bg-sky-600/35 blur-3xl" />
                <div className="bg-grid pointer-events-none absolute inset-0 opacity-[0.07] invert" />

                <div className="relative m-auto flex w-full max-w-lg flex-col gap-10 px-12 py-16">
                    <div className="relative mx-auto w-72">
                        <div className="rotate-[-3deg] rounded-2xl bg-white p-1.5 shadow-2xl ring-1 ring-white/10">
                            <TemplateThumb data={{ template: 'elegant', theme_color: '#2563eb' }} className="rounded-xl" ratio={1.25} />
                        </div>
                        <div className="absolute -end-10 bottom-10 animate-float rounded-2xl bg-white p-3 shadow-2xl">
                            <p className="text-[11px] font-medium text-slate-500">{t('ATS score')}</p>
                            <p className="font-display text-2xl font-extrabold text-emerald-600">96</p>
                        </div>
                    </div>

                    <div>
                        <h2 className="font-display text-3xl leading-tight font-extrabold text-white">{t('Your next job starts with a better CV.')}</h2>
                        <ul className="mt-6 flex flex-col gap-3">
                            {perks.map((perk) => (
                                <li key={perk} className="flex items-center gap-3 text-slate-300">
                                    <span className="flex size-6 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                                        <Check className="size-3.5" strokeWidth={3} />
                                    </span>
                                    {t(perk)}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
