import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import { type OrderStatus, type PaymentStatus } from '@/types';

const styles: Record<string, { label: string; className: string; dot: string }> = {
    pending: { label: 'Awaiting payment', className: 'bg-slate-100 text-slate-700 ring-slate-200', dot: 'bg-slate-400' },
    review: { label: 'Under review', className: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500 animate-pulse' },
    paid: { label: 'Paid', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
    rejected: { label: 'Rejected', className: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500' },
    cancelled: { label: 'Cancelled', className: 'bg-slate-50 text-slate-500 ring-slate-200', dot: 'bg-slate-300' },
    approved: { label: 'Approved', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
    active: { label: 'Active', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
    expired: { label: 'Expired', className: 'bg-slate-50 text-slate-500 ring-slate-200', dot: 'bg-slate-300' },
    admin: { label: 'Admin', className: 'bg-brand-50 text-brand-700 ring-brand-200', dot: 'bg-brand-500' },
    blocked: { label: 'Blocked', className: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500' },
};

/** Payment "pending" reads differently from order "pending". */
export function StatusBadge({ status, kind = 'order', className }: { status: OrderStatus | PaymentStatus | string; kind?: 'order' | 'payment'; className?: string }) {
    const { t } = useLocale();
    const style = kind === 'payment' && status === 'pending' ? { ...styles.review, label: 'Pending review' } : (styles[status] ?? styles.pending);

    return (
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset', style.className, className)}>
            <span className={cn('size-1.5 rounded-full', style.dot)} />
            {t(style.label)}
        </span>
    );
}
