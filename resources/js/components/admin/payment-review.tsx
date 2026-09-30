import { StatusBadge } from '@/components/billing/status-badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLocale } from '@/hooks/use-locale';
import { formatDate, formatMoney } from '@/lib/format';
import { type Payment } from '@/types';
import { router } from '@inertiajs/react';
import { Check, ExternalLink, X } from 'lucide-react';
import { useState } from 'react';

/** Card with a payment's proof + approve / reject actions. */
export function PaymentReview({ payment, methodName }: { payment: Payment; methodName: string }) {
    const { t, locale } = useLocale();
    const [rejecting, setRejecting] = useState(false);
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);

    const approve = () => {
        if (!confirm(t('Approve this payment and activate the plan?'))) return;
        setBusy(true);
        router.post(route('admin.payments.approve', payment.id), {}, { preserveScroll: true, onFinish: () => setBusy(false) });
    };

    const reject = () => {
        setBusy(true);
        router.post(
            route('admin.payments.reject', payment.id),
            { admin_note: note },
            {
                preserveScroll: true,
                onSuccess: () => setRejecting(false),
                onFinish: () => setBusy(false),
            },
        );
    };

    const rows: [string, React.ReactNode][] = [
        ['Method', methodName],
        ['Reference', <span className="font-mono break-all">{payment.reference}</span>],
        ['Sender', payment.payer_name],
        ['Phone', <span dir="ltr">{payment.payer_phone}</span>],
        ['Amount', <span dir="ltr">{formatMoney(payment.amount, payment.currency, locale)}</span>],
        ['Submitted', formatDate(payment.created_at, locale, true)],
    ];

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-slate-900">{t('Payment #{id}', { id: payment.id })}</p>
                <StatusBadge status={payment.status} kind="payment" />
            </div>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
                {rows.map(([label, value]) => (
                    <div key={label} className="contents">
                        <dt className="text-slate-500">{t(label)}</dt>
                        <dd className="font-medium text-slate-900">{value || '—'}</dd>
                    </div>
                ))}
            </dl>
            {payment.note && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">“{payment.note}”</p>}
            {payment.admin_note && (
                <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                    <span className="font-semibold">{t('Admin note')}:</span> {payment.admin_note}
                </p>
            )}
            {payment.reviewer && (
                <p className="mt-3 text-xs text-slate-400">{t('Reviewed by {name} on {date}', { name: payment.reviewer.name, date: formatDate(payment.reviewed_at, locale, true) })}</p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
                {payment.has_receipt && (
                    <a href={route('payments.receipt', payment.id)} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                        <ExternalLink />
                        {t('View receipt')}
                    </a>
                )}
                {payment.status === 'pending' && (
                    <>
                        <button type="button" onClick={approve} disabled={busy} className="btn btn-success btn-sm">
                            <Check />
                            {t('Approve & activate')}
                        </button>
                        <button type="button" onClick={() => setRejecting(true)} disabled={busy} className="btn btn-sm border border-rose-200 bg-white text-rose-600 hover:bg-rose-50">
                            <X />
                            {t('Reject')}
                        </button>
                    </>
                )}
            </div>

            <Dialog open={rejecting} onOpenChange={setRejecting}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('Reject payment')}</DialogTitle>
                        <DialogDescription>{t('Tell the customer what went wrong. They will see this note and can submit again.')}</DialogDescription>
                    </DialogHeader>
                    <textarea
                        rows={3}
                        className="field"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={t('e.g. The transfer was not found. Please check the reference number.')}
                    />
                    <DialogFooter className="gap-2">
                        <button type="button" className="btn btn-secondary" onClick={() => setRejecting(false)}>
                            {t('Cancel')}
                        </button>
                        <button type="button" className="btn btn-danger" disabled={busy || !note.trim()} onClick={reject}>
                            {t('Reject payment')}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
