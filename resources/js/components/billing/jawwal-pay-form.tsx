import InputError from '@/components/input-error';
import { useLocale } from '@/hooks/use-locale';
import { formatMoney } from '@/lib/format';
import { type Order } from '@/types';
import { router, useForm } from '@inertiajs/react';
import { LoaderCircle, MessageSquareText, ShieldCheck, Smartphone } from 'lucide-react';
import { type FormEventHandler } from 'react';

export type JawwalOtp = { id: number; mobile: string; attempts_left: number | null } | null;

/** Jawwal Pay through its API: mobile number → SMS code → paid on the spot. */
export function JawwalPayForm({ order, otp, defaultMobile }: { order: Order; otp: JawwalOtp; defaultMobile: string }) {
    const { t, locale } = useLocale();
    const start = useForm({ mobile: /^05\d{8}$/.test(defaultMobile) ? defaultMobile : '' });
    const confirm = useForm({ otp: '' });

    const sendCode: FormEventHandler = (e) => {
        e.preventDefault();
        start.post(route('orders.jawwal.start', order.id), { preserveScroll: true });
    };

    const pay: FormEventHandler = (e) => {
        e.preventDefault();
        if (!otp) return;
        confirm.post(route('orders.jawwal.confirm', [order.id, otp.id]), { preserveScroll: true, onSuccess: () => confirm.reset('otp') });
    };

    const restart = () => {
        if (otp) router.post(route('orders.jawwal.cancel', [order.id, otp.id]), {}, { preserveScroll: true });
    };

    const amount = formatMoney(order.amount, order.currency, locale);

    if (otp) {
        return (
            <form onSubmit={pay} className="flex flex-col gap-4 rounded-2xl border-2 border-brand-200 bg-brand-50/40 p-5">
                <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
                        <MessageSquareText className="size-5" />
                    </span>
                    <div>
                        <p className="font-semibold text-slate-900">{t('Enter the code we sent by SMS')}</p>
                        <p className="mt-0.5 text-sm text-slate-500">
                            {t('Sent to {mobile}. Entering it pays {amount} from your Jawwal Pay wallet.', { mobile: `⁦${otp.mobile}⁩`, amount })}
                        </p>
                    </div>
                </div>
                <div>
                    <label className="field-label" htmlFor="otp">
                        {t('Code')}
                    </label>
                    <input
                        id="otp"
                        className="field text-center font-mono text-2xl tracking-[0.5em]"
                        dir="ltr"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={8}
                        value={confirm.data.otp}
                        onChange={(e) => confirm.setData('otp', e.target.value.replace(/\D/g, ''))}
                        autoFocus
                        required
                    />
                    <InputError message={confirm.errors.otp} className="mt-1" />
                    {otp.attempts_left !== null && <p className="mt-1 text-xs text-slate-400">{t('{n} tries', { n: otp.attempts_left })}</p>}
                </div>
                <button type="submit" disabled={confirm.processing || confirm.data.otp.length < 3} className="btn btn-gradient btn-lg w-full">
                    {confirm.processing ? <LoaderCircle className="animate-spin" /> : <ShieldCheck />}
                    {t('Pay {amount}', { amount })}
                </button>
                <button type="button" onClick={restart} className="text-sm font-medium text-slate-500 hover:text-brand-600">
                    {t('Use another number')}
                </button>
            </form>
        );
    }

    return (
        <form onSubmit={sendCode} className="flex flex-col gap-4">
            <div>
                <label className="field-label" htmlFor="mobile">
                    {t('Your Jawwal Pay mobile number')}
                </label>
                <div className="relative">
                    <Smartphone className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                        id="mobile"
                        className="field ps-9 font-mono"
                        dir="ltr"
                        inputMode="tel"
                        placeholder="059xxxxxxx"
                        maxLength={10}
                        value={start.data.mobile}
                        onChange={(e) => start.setData('mobile', e.target.value.replace(/\D/g, ''))}
                        required
                    />
                </div>
                <InputError message={start.errors.mobile} className="mt-1" />
            </div>
            <button type="submit" disabled={start.processing || !/^05\d{8}$/.test(start.data.mobile)} className="btn btn-gradient btn-lg w-full">
                {start.processing && <LoaderCircle className="animate-spin" />}
                {t('Send the payment code')}
            </button>
            <p className="text-center text-xs text-slate-400">{t('Your plan is activated as soon as the payment goes through, no waiting for review.')}</p>
        </form>
    );
}
