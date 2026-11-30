import { planName, usePlanPeriod } from '@/components/billing/pricing-grid';
import { JawwalPayForm, type JawwalOtp } from '@/components/billing/jawwal-pay-form';
import { StatusBadge } from '@/components/billing/status-badge';
import InputError from '@/components/input-error';
import { useLocale } from '@/hooks/use-locale';
import UserLayout from '@/layouts/user-layout';
import { formatDate, formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type Order, type PaymentMethod, type SharedData } from '@/types';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    Building2,
    Check,
    CheckCircle2,
    Copy,
    FileUp,
    Hourglass,
    LoaderCircle,
    MessageCircle,
    PartyPopper,
    Smartphone,
    Wallet,
    X,
} from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

const methodIcons: Record<string, typeof Wallet> = { bank: Building2, jawwal_pay: Smartphone, palpay: Wallet };

function Stepper({ status }: { status: Order['status'] }) {
    const { t } = useLocale();
    const current = status === 'paid' ? 3 : status === 'review' ? 2 : 1;
    const steps = ['Order created', 'Send payment', 'Verification', 'Plan activated'];

    return (
        <ol className="grid grid-cols-4 gap-2">
            {steps.map((label, i) => {
                const done = i < current || (status === 'paid' && i === 3);
                const active = i === current && status !== 'paid';
                return (
                    <li key={label} className="flex flex-col gap-2">
                        <span className={cn('h-1.5 rounded-full transition-colors', done ? 'bg-emerald-500' : active ? 'bg-brand-500' : 'bg-slate-200')} />
                        <span className={cn('text-[11px] font-semibold sm:text-xs', done ? 'text-emerald-700' : active ? 'text-brand-700' : 'text-slate-400')}>{t(label)}</span>
                    </li>
                );
            })}
        </ol>
    );
}

function CopyButton({ value }: { value: string }) {
    const { t } = useLocale();
    const [copied, setCopied] = useState(false);
    return (
        <button
            type="button"
            onClick={() => {
                navigator.clipboard?.writeText(value);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
            }}
            className="btn btn-secondary btn-sm shrink-0"
        >
            {copied ? <Check className="text-emerald-600" /> : <Copy />}
            {copied ? t('Copied') : t('Copy')}
        </button>
    );
}

export default function Checkout({ order, methods, jawwalOtp = null }: { order: Order; methods: PaymentMethod[]; jawwalOtp?: JawwalOtp }) {
    const { auth, site } = usePage<SharedData>().props;
    const { t, isAr, locale } = useLocale();
    const period = usePlanPeriod();
    const Arrow = isAr ? ArrowLeft : ArrowRight;
    const payable = order.status === 'pending' || order.status === 'rejected';
    const lastPayment = order.payments?.[0];

    const { data, setData, post, processing, errors, progress } = useForm<{
        method: string;
        reference: string;
        payer_name: string;
        payer_phone: string;
        note: string;
        receipt: File | null;
    }>({
        method: jawwalOtp ? 'jawwal_pay' : (methods[0]?.key ?? ''),
        reference: '',
        payer_name: auth.user.name,
        payer_phone: (auth.user.phone as string) ?? '',
        note: '',
        receipt: null,
    });

    const selected = methods.find((m) => m.key === data.method);
    // Jawwal Pay is paid through its API (SMS code), the others by a manual transfer + review.
    const isGateway = selected?.key === 'jawwal_pay';
    const whatsapp = site?.whatsapp?.replace(/[^\d]/g, '');

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('orders.pay', order.id), { preserveScroll: true, forceFormData: true });
    };

    const cancel = () => {
        if (confirm(t('Cancel this order?'))) router.post(route('orders.cancel', order.id));
    };

    const plan = order.plan;
    const features = plan ? ((isAr ? plan.features_ar : plan.features) ?? []).slice(0, 4) : [];

    return (
        <UserLayout title="Checkout">
            <div className="mx-auto w-full max-w-6xl">
                <Link href={route('billing.index')} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-600">
                    {isAr ? <ArrowRight className="size-4" /> : <ArrowLeft className="size-4" />}
                    {t('Billing & plans')}
                </Link>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">{t('Complete your order')}</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {t('Order')}{' '}
                            <span dir="ltr" className="font-mono font-semibold text-slate-700">
                                {order.number}
                            </span>{' '}
                            · <span>{formatDate(order.created_at, locale)}</span>
                        </p>
                    </div>
                    <StatusBadge status={order.status} />
                </div>

                <div className="card mt-6 p-5">
                    <Stepper status={order.status} />
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="flex flex-col gap-6">
                        {order.status === 'rejected' && lastPayment?.admin_note && (
                            <div className="flex gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
                                <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                                <div>
                                    <p className="font-semibold">{t('Your last payment could not be verified')}</p>
                                    <p className="mt-1 text-sm">{lastPayment.admin_note}</p>
                                    <p className="mt-2 text-sm">{t('Please check the details and submit again.')}</p>
                                </div>
                            </div>
                        )}

                        {order.status === 'review' && (
                            <div className="card flex flex-col items-center gap-4 p-8 text-center sm:p-10">
                                <span className="flex size-16 items-center justify-center rounded-3xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/50">
                                    <Hourglass className="size-7" />
                                </span>
                                <h2 className="font-display text-2xl font-bold text-slate-900">{t('We are verifying your payment')}</h2>
                                <p className="max-w-md text-sm leading-6 text-slate-500">
                                    {t('Thanks! Your payment details were received. Your plan will be activated as soon as our team confirms the transfer — usually within a few hours.')}
                                </p>
                                {lastPayment && (
                                    <dl className="mt-2 grid w-full max-w-md grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-start text-sm">
                                        <dt className="text-slate-500">{t('Reference')}</dt>
                                        <dd className="font-mono font-semibold break-all text-slate-900">{lastPayment.reference}</dd>
                                        <dt className="text-slate-500">{t('Method')}</dt>
                                        <dd className="font-semibold text-slate-900">
                                            {(() => {
                                                const m = methods.find((x) => x.key === lastPayment.method);
                                                return m ? (isAr ? m.name_ar : m.name) : lastPayment.method;
                                            })()}
                                        </dd>
                                        <dt className="text-slate-500">{t('Submitted')}</dt>
                                        <dd className="font-semibold text-slate-900">{formatDate(lastPayment.created_at, locale, true)}</dd>
                                    </dl>
                                )}
                                {whatsapp && (
                                    <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(order.number)}`} target="_blank" rel="noreferrer" className="btn btn-secondary">
                                        <MessageCircle className="text-emerald-600" />
                                        {t('Speed it up on WhatsApp')}
                                    </a>
                                )}
                            </div>
                        )}

                        {order.status === 'paid' && (
                            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-8 text-center text-white shadow-lift sm:p-10">
                                <div className="bg-grid pointer-events-none absolute inset-0 opacity-20" />
                                <div className="relative flex flex-col items-center gap-4">
                                    <span className="flex size-16 items-center justify-center rounded-3xl bg-white/15 ring-8 ring-white/10">
                                        <PartyPopper className="size-7" />
                                    </span>
                                    <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('Your plan is active!')}</h2>
                                    <p className="max-w-md text-sm leading-6 text-emerald-50">{t('Payment confirmed. You can start building your CVs right now.')}</p>
                                    <Link href={route('cv.create')} className="btn btn-lg mt-2 bg-white text-emerald-700 hover:bg-emerald-50">
                                        {t('Create a CV now')}
                                        <Arrow />
                                    </Link>
                                </div>
                            </div>
                        )}

                        {order.status === 'cancelled' && (
                            <div className="card flex flex-col items-center gap-4 p-10 text-center">
                                <span className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                                    <X className="size-6" />
                                </span>
                                <h2 className="font-display text-xl font-bold text-slate-900">{t('This order was cancelled')}</h2>
                                <Link href={route('pricing')} className="btn btn-primary">
                                    {t('Choose a plan')}
                                </Link>
                            </div>
                        )}

                        {payable && (
                            <div className="card flex flex-col gap-6 p-5 sm:p-7">
                                <div>
                                    <h2 className="font-display text-xl font-bold text-slate-900">{t('1. Choose how to pay')}</h2>
                                    <p className="mt-1 text-sm text-slate-500">{t('Send the exact amount using one of the methods below.')}</p>
                                </div>

                                {methods.length === 0 ? (
                                    <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{t('No payment methods are available right now. Please contact support.')}</p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {methods.map((method) => {
                                            const Icon = methodIcons[method.key] ?? Wallet;
                                            const isSelected = data.method === method.key;
                                            return (
                                                <label
                                                    key={method.key}
                                                    className={cn(
                                                        'relative flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition',
                                                        isSelected ? 'border-brand-500 bg-brand-50/60 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]' : 'border-slate-200 hover:border-slate-300',
                                                    )}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="method"
                                                        value={method.key}
                                                        checked={isSelected}
                                                        onChange={() => setData('method', method.key)}
                                                        className="sr-only"
                                                    />
                                                    <span
                                                        className={cn(
                                                            'flex size-10 items-center justify-center rounded-xl',
                                                            isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500',
                                                        )}
                                                    >
                                                        <Icon className="size-5" />
                                                    </span>
                                                    <span className="font-semibold text-slate-900">{isAr ? method.name_ar : method.name}</span>
                                                    {isSelected && <CheckCircle2 className="ms-auto size-5 text-brand-600" />}
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                                <InputError message={errors.method} />

                                {selected && (
                                    <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white">
                                        <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">{t(isGateway ? 'Pay {amount} with Jawwal Pay' : 'Send {amount} to', { amount: formatMoney(order.amount, order.currency, locale) })}</p>
                                        {selected.account && (
                                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                                <span className="font-mono text-base font-semibold break-all sm:text-lg" dir="ltr">
                                                    {selected.account}
                                                </span>
                                                <CopyButton value={selected.account} />
                                            </div>
                                        )}
                                        {selected.account_name && (
                                            <p className="mt-2 text-sm text-slate-300">
                                                {t('Account holder')}: <span className="font-semibold text-white">{selected.account_name}</span>
                                            </p>
                                        )}
                                        {(isAr ? selected.instructions_ar : selected.instructions) && (
                                            <p className="mt-3 border-t border-white/10 pt-3 text-sm leading-7 whitespace-pre-line text-slate-300">
                                                {isAr ? selected.instructions_ar : selected.instructions}
                                            </p>
                                        )}
                                        {!isGateway && (
                                            <p className="mt-3 text-xs text-slate-400">
                                                {t('Write your order number {number} in the transfer note.', { number: `⁦${order.number}⁩` })}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {isGateway ? (
                                    <div className="border-t border-slate-100 pt-6">
                                        <h2 className="mb-4 font-display text-xl font-bold text-slate-900">{t('2. Pay with Jawwal Pay')}</h2>
                                        <JawwalPayForm order={order} otp={jawwalOtp} defaultMobile={(auth.user.phone as string) ?? ''} />
                                    </div>
                                ) : (
                                <form onSubmit={submit} className="flex flex-col gap-6">
                                <div className="border-t border-slate-100 pt-6">
                                    <h2 className="font-display text-xl font-bold text-slate-900">{t('2. Confirm your payment')}</h2>
                                    <p className="mt-1 text-sm text-slate-500">{t('After sending the money, fill in the transfer details so we can verify it.')}</p>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="field-label" htmlFor="payer_name">
                                            {t('Sender name')}
                                        </label>
                                        <input id="payer_name" className="field" value={data.payer_name} onChange={(e) => setData('payer_name', e.target.value)} required />
                                        <InputError message={errors.payer_name} className="mt-1" />
                                    </div>
                                    <div>
                                        <label className="field-label" htmlFor="payer_phone">
                                            {t('Phone number')}
                                        </label>
                                        <input
                                            id="payer_phone"
                                            className="field"
                                            dir="ltr"
                                            inputMode="tel"
                                            placeholder="059xxxxxxx"
                                            value={data.payer_phone}
                                            onChange={(e) => setData('payer_phone', e.target.value)}
                                            required
                                        />
                                        <InputError message={errors.payer_phone} className="mt-1" />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="field-label" htmlFor="reference">
                                            {t('Transaction / reference number')}
                                        </label>
                                        <input
                                            id="reference"
                                            className="field font-mono"
                                            dir="ltr"
                                            value={data.reference}
                                            onChange={(e) => setData('reference', e.target.value)}
                                            placeholder="TX-123456789"
                                            required
                                        />
                                        <InputError message={errors.reference} className="mt-1" />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <span className="field-label">
                                            {t('Receipt screenshot')} <span className="font-normal text-slate-400">({t('optional')})</span>
                                        </span>
                                        <label
                                            className={cn(
                                                'flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition',
                                                data.receipt ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 hover:border-brand-300 hover:bg-brand-50/30',
                                            )}
                                        >
                                            <input
                                                type="file"
                                                accept="image/*,application/pdf"
                                                className="sr-only"
                                                onChange={(e) => setData('receipt', e.target.files?.[0] ?? null)}
                                            />
                                            {data.receipt ? <CheckCircle2 className="size-6 text-emerald-600" /> : <FileUp className="size-6 text-slate-400" />}
                                            <span className="text-sm font-medium text-slate-700">{data.receipt ? data.receipt.name : t('Click to upload an image or PDF')}</span>
                                            <span className="text-xs text-slate-400">{t('Up to 5 MB')}</span>
                                        </label>
                                        {progress && <progress value={progress.percentage} max={100} className="mt-2 h-1.5 w-full" />}
                                        <InputError message={errors.receipt} className="mt-1" />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="field-label" htmlFor="note">
                                            {t('Note')} <span className="font-normal text-slate-400">({t('optional')})</span>
                                        </label>
                                        <textarea id="note" rows={2} className="field" value={data.note} onChange={(e) => setData('note', e.target.value)} />
                                    </div>
                                </div>

                                <button type="submit" disabled={processing || methods.length === 0} className="btn btn-gradient btn-lg w-full">
                                    {processing && <LoaderCircle className="animate-spin" />}
                                    {t('Submit payment for review')}
                                </button>
                                </form>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Summary */}
                    <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
                        <div className="card overflow-hidden">
                            <div className="bg-gradient-to-br from-brand-600 to-violet-brand p-5 text-white">
                                <p className="text-xs font-semibold tracking-wider text-brand-100 uppercase">{t('Order summary')}</p>
                                <p className="mt-2 font-display text-xl font-bold">{plan ? planName(plan, isAr) : order.plan_name}</p>
                                {plan && <p className="text-sm text-brand-100">{period(plan)}</p>}
                            </div>
                            <div className="flex flex-col gap-4 p-5">
                                {features.length > 0 && (
                                    <ul className="flex flex-col gap-2 text-sm text-slate-600">
                                        {features.map((f) => (
                                            <li key={f} className="flex items-start gap-2">
                                                <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
                                    <span className="text-sm font-medium text-slate-500">{t('Total')}</span>
                                    <span className="font-display text-2xl font-extrabold text-slate-900" dir="ltr">
                                        {formatMoney(order.amount, order.currency, locale)}
                                    </span>
                                </div>
                                {payable && (
                                    <button type="button" onClick={cancel} className="text-sm font-medium text-slate-400 hover:text-rose-600">
                                        {t('Cancel order')}
                                    </button>
                                )}
                            </div>
                        </div>

                        {whatsapp && (
                            <a
                                href={`https://wa.me/${whatsapp}`}
                                target="_blank"
                                rel="noreferrer"
                                className="card flex items-center gap-3 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40"
                            >
                                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                    <MessageCircle className="size-5" />
                                </span>
                                <span>
                                    <span className="block text-sm font-semibold text-slate-900">{t('Need help paying?')}</span>
                                    <span className="block text-xs text-slate-500">{t('Chat with us on WhatsApp')}</span>
                                </span>
                            </a>
                        )}
                    </aside>
                </div>
            </div>
        </UserLayout>
    );
}
