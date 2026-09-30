import { SwitchToggle } from '@/components/ui/switch-toggle';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { type PaymentMethod } from '@/types';
import { useForm } from '@inertiajs/react';
import { Building2, ChevronDown, CreditCard, Globe2, LoaderCircle, Megaphone, Plus, RotateCcw, Smartphone, Trash2, UserPlus, Wallet } from 'lucide-react';
import { type ReactNode, useState } from 'react';

type Settings = {
    site_name: string;
    support_email: string;
    whatsapp: string;
    signup_bonus_cvs: number;
    announcement: string;
    announcement_ar: string;
    payment_methods: PaymentMethod[];
};

const methodIcons: Record<string, typeof Wallet> = { jawwal_pay: Smartphone, palpay: Wallet, bank: Building2 };

const sections = [
    { id: 'general', label: 'General', icon: Globe2 },
    { id: 'growth', label: 'Sign-up & announcements', icon: Megaphone },
    { id: 'payments', label: 'Payment methods', icon: CreditCard },
];

function Section({
    id,
    icon: Icon,
    title,
    description,
    action,
    children,
}: {
    id: string;
    icon: typeof Wallet;
    title: string;
    description: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    const { t } = useLocale();
    return (
        <section id={id} className="card scroll-mt-24 overflow-hidden">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
                <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <Icon className="size-5" />
                    </span>
                    <div>
                        <h2 className="font-display text-base font-bold text-slate-900">{t(title)}</h2>
                        <p className="text-sm text-slate-500">{t(description)}</p>
                    </div>
                </div>
                {action}
            </header>
            <div className="p-5 sm:p-6">{children}</div>
        </section>
    );
}

function Field({ label, hint, error, className, children }: { label: string; hint?: string; error?: string; className?: string; children: ReactNode }) {
    const { t } = useLocale();
    return (
        <div className={className}>
            <label className="field-label">{t(label)}</label>
            {children}
            {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{t(hint)}</p>}
            {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
        </div>
    );
}

function MethodCard({
    method,
    index,
    errors,
    onChange,
    onRemove,
    defaultOpen,
}: {
    method: PaymentMethod;
    index: number;
    errors: Record<string, string>;
    onChange: (patch: Partial<PaymentMethod>) => void;
    onRemove: () => void;
    defaultOpen: boolean;
}) {
    const { t, isAr } = useLocale();
    const [open, setOpen] = useState(defaultOpen);
    const Icon = methodIcons[method.key] ?? Wallet;
    const hasError = Object.keys(errors).some((k) => k.startsWith(`payment_methods.${index}.`));

    return (
        <div className={cn('overflow-hidden rounded-2xl border transition', hasError ? 'border-rose-300' : open ? 'border-brand-200 shadow-card' : 'border-slate-200')}>
            <div className={cn('flex items-center gap-3 px-4 py-3.5', method.enabled ? 'bg-white' : 'bg-slate-50')}>
                <button type="button" onClick={() => setOpen((v) => !v)} className="flex min-w-0 flex-1 items-center gap-3 text-start" aria-expanded={open}>
                    <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', method.enabled ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500')}>
                        <Icon className="size-5" />
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-slate-900">{(isAr ? method.name_ar : method.name) || t('New method')}</span>
                        <span className="block truncate font-mono text-xs text-slate-500" dir="ltr">
                            {method.account || '—'}
                        </span>
                    </span>
                    <span className={cn('chip ms-auto hidden sm:inline-flex', method.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200/70 text-slate-500')}>
                        {t(method.enabled ? 'Shown to customers' : 'Hidden')}
                    </span>
                    <ChevronDown className={cn('size-5 shrink-0 text-slate-400 transition', open && 'rotate-180')} />
                </button>
                <SwitchToggle checked={method.enabled} onChange={(enabled) => onChange({ enabled })} label={t('Enabled')} />
            </div>

            {open && (
                <div className="grid grid-cols-1 gap-5 border-t border-slate-100 bg-slate-50/40 p-4 sm:grid-cols-2 sm:p-5">
                    <Field label="Account / wallet number shown to customers" error={errors[`payment_methods.${index}.account`]}>
                        <input className="field font-mono" dir="ltr" value={method.account} onChange={(e) => onChange({ account: e.target.value })} />
                    </Field>
                    <Field label="Account holder name" hint="Helps customers confirm they are sending to the right person.">
                        <input className="field" value={method.account_name ?? ''} onChange={(e) => onChange({ account_name: e.target.value })} />
                    </Field>
                    <Field label="Name (Arabic)" error={errors[`payment_methods.${index}.name_ar`]}>
                        <input className="field" dir="rtl" value={method.name_ar} onChange={(e) => onChange({ name_ar: e.target.value })} />
                    </Field>
                    <Field label="Name (English)" error={errors[`payment_methods.${index}.name`]}>
                        <input className="field" dir="ltr" value={method.name} onChange={(e) => onChange({ name: e.target.value })} />
                    </Field>
                    <Field label="Instructions (Arabic)" hint="One step per line.">
                        <textarea rows={5} dir="rtl" className="field leading-7" value={method.instructions_ar} onChange={(e) => onChange({ instructions_ar: e.target.value })} />
                    </Field>
                    <Field label="Instructions (English)" hint="One step per line.">
                        <textarea rows={5} dir="ltr" className="field leading-7" value={method.instructions} onChange={(e) => onChange({ instructions: e.target.value })} />
                    </Field>
                    <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4 sm:col-span-2">
                        <Field label="Key" hint="Internal identifier (a–z, 0–9, _)." error={errors[`payment_methods.${index}.key`]} className="w-full sm:w-64">
                            <input className="field font-mono" dir="ltr" value={method.key} onChange={(e) => onChange({ key: e.target.value })} />
                        </Field>
                        <button type="button" onClick={onRemove} className="btn btn-ghost text-rose-600 hover:bg-rose-50">
                            <Trash2 />
                            {t('Remove method')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function AdminSettings({ settings }: { settings: Settings }) {
    const { t } = useLocale();
    const form = useForm<Settings>({ ...settings, announcement: settings.announcement ?? '', announcement_ar: settings.announcement_ar ?? '' });
    const errors = form.errors as Record<string, string>;
    const methods = form.data.payment_methods;

    const setMethod = (index: number, patch: Partial<PaymentMethod>) =>
        form.setData(
            'payment_methods',
            methods.map((m, i) => (i === index ? { ...m, ...patch } : m)),
        );

    const addMethod = () =>
        form.setData('payment_methods', [
            ...methods,
            { key: `method_${methods.length + 1}`, name: '', name_ar: '', enabled: true, account: '', account_name: '', instructions: '', instructions_ar: '' },
        ]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(route('admin.settings.update'), { preserveScroll: true });
    };

    return (
        <AdminLayout title="Settings" description="Site details, sign-up bonus and payment methods.">
            <form onSubmit={submit} className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
                {/* Section nav */}
                <nav className="hidden lg:block">
                    <div className="sticky top-24 flex flex-col gap-1">
                        {sections.map(({ id, label, icon: Icon }) => (
                            <a
                                key={id}
                                href={`#${id}`}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900 hover:shadow-soft"
                            >
                                <Icon className="size-4 text-slate-400" />
                                {t(label)}
                            </a>
                        ))}
                    </div>
                </nav>

                <div className="flex min-w-0 flex-col gap-6">
                    <Section id="general" icon={Globe2} title="General" description="How your site presents itself and how customers reach you.">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field label="Site name" error={errors.site_name}>
                                <input className="field" value={form.data.site_name} onChange={(e) => form.setData('site_name', e.target.value)} />
                            </Field>
                            <Field label="Support email" error={errors.support_email}>
                                <input className="field" dir="ltr" value={form.data.support_email ?? ''} onChange={(e) => form.setData('support_email', e.target.value)} />
                            </Field>
                            <Field label="WhatsApp number" hint="With country code, e.g. +970599000000. Shown on checkout for payment help.">
                                <input className="field" dir="ltr" placeholder="+970599000000" value={form.data.whatsapp ?? ''} onChange={(e) => form.setData('whatsapp', e.target.value)} />
                            </Field>
                        </div>
                    </Section>

                    <Section id="growth" icon={UserPlus} title="Sign-up & announcements" description="Welcome gifts for new users and the banner at the top of the site.">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field label="Free CVs for new accounts" hint="0 = new users must buy a plan before creating a CV." error={errors.signup_bonus_cvs} className="sm:col-span-2">
                                <input
                                    type="number"
                                    min={0}
                                    max={50}
                                    className="field sm:w-40"
                                    value={form.data.signup_bonus_cvs}
                                    onChange={(e) => form.setData('signup_bonus_cvs', Number(e.target.value))}
                                />
                            </Field>
                            <Field label="Announcement bar (Arabic)" hint="Leave empty to hide the bar.">
                                <input className="field" dir="rtl" value={form.data.announcement_ar} onChange={(e) => form.setData('announcement_ar', e.target.value)} />
                            </Field>
                            <Field label="Announcement bar (English)">
                                <input className="field" dir="ltr" value={form.data.announcement} onChange={(e) => form.setData('announcement', e.target.value)} />
                            </Field>
                        </div>
                    </Section>

                    <Section
                        id="payments"
                        icon={CreditCard}
                        title="Payment methods"
                        description="Wallets and accounts customers transfer to. Enabled methods appear on checkout in this order."
                        action={
                            <button type="button" onClick={addMethod} className="btn btn-secondary btn-sm">
                                <Plus />
                                {t('Add method')}
                            </button>
                        }
                    >
                        <div className="flex flex-col gap-3">
                            {methods.map((method, i) => (
                                <MethodCard
                                    key={i}
                                    index={i}
                                    method={method}
                                    errors={errors}
                                    defaultOpen={i === 0}
                                    onChange={(patch) => setMethod(i, patch)}
                                    onRemove={() => form.setData('payment_methods', methods.filter((_, idx) => idx !== i))}
                                />
                            ))}
                            {errors.payment_methods && <p className="text-sm text-rose-600">{errors.payment_methods}</p>}
                        </div>
                    </Section>

                    {/* Save bar: sticks to the bottom of the content column */}
                    <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lift backdrop-blur">
                        <p className={cn('flex items-center gap-2 text-sm', form.isDirty ? 'font-medium text-amber-700' : 'text-slate-400')}>
                            <span className={cn('size-2 rounded-full', form.isDirty ? 'bg-amber-500' : 'bg-slate-300')} />
                            {t(form.isDirty ? 'You have unsaved changes' : 'All changes saved')}
                        </p>
                        <div className="flex gap-2">
                            {form.isDirty && (
                                <button type="button" onClick={() => form.reset()} className="btn btn-ghost">
                                    <RotateCcw />
                                    <span className="hidden sm:inline">{t('Discard')}</span>
                                </button>
                            )}
                            <button type="submit" disabled={form.processing || !form.isDirty} className="btn btn-primary">
                                {form.processing && <LoaderCircle className="animate-spin" />}
                                {t('Save settings')}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
