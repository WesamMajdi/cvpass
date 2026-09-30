import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import { type Paginated } from '@/types';
import { Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Inbox, type LucideIcon, Search } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

export function StatCard({
    label,
    value,
    hint,
    icon: Icon,
    tint = 'bg-brand-50 text-brand-600',
    trend,
}: {
    label: string;
    value: ReactNode;
    hint?: ReactNode;
    icon: LucideIcon;
    tint?: string;
    trend?: number | null;
}) {
    const { t } = useLocale();
    return (
        <div className="card flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">{t(label)}</span>
                <span className={cn('flex size-10 items-center justify-center rounded-xl', tint)}>
                    <Icon className="size-5" />
                </span>
            </div>
            <div>
                <p className="font-display text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    {trend !== undefined && trend !== null && (
                        <span className={cn('rounded-full px-1.5 py-0.5 font-semibold', trend >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700')} dir="ltr">
                            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
                        </span>
                    )}
                    {hint}
                </div>
            </div>
        </div>
    );
}

export function Panel({ title, action, children, className, bodyClassName }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
    const { t } = useLocale();
    return (
        <section className={cn('card overflow-hidden', className)}>
            {(title || action) && (
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                    {title && <h2 className="font-display text-base font-bold text-slate-900">{t(title)}</h2>}
                    {action}
                </div>
            )}
            <div className={bodyClassName}>{children}</div>
        </section>
    );
}

export function EmptyState({ message, icon: Icon = Inbox }: { message: string; icon?: LucideIcon }) {
    const { t } = useLocale();
    return (
        <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Icon className="size-5" />
            </span>
            <p className="text-sm text-slate-500">{t(message)}</p>
        </div>
    );
}

/** Pushes filter changes into the query string (debounced for typing). */
export function useFilters(routeName: string, filters: Record<string, string>) {
    return (next: Record<string, string>) => {
        const params = Object.fromEntries(Object.entries({ ...filters, ...next }).filter(([, v]) => v !== '' && v !== undefined));
        router.get(route(routeName), params, { preserveState: true, preserveScroll: true, replace: true });
    };
}

export function SearchBox({ value, onSearch, placeholder = 'Search…' }: { value: string; onSearch: (value: string) => void; placeholder?: string }) {
    const { t } = useLocale();
    const [text, setText] = useState(value);
    const first = useRef(true);

    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        const id = setTimeout(() => onSearch(text), 350);
        return () => clearTimeout(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text]);

    return (
        <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-slate-400" />
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t(placeholder)} className="field ps-9" />
        </div>
    );
}

export function FilterTabs({ value, options, onChange }: { value: string; options: { value: string; label: string; count?: number }[]; onChange: (value: string) => void }) {
    const { t } = useLocale();
    return (
        <div className="scrollbar-thin flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    onClick={() => onChange(option.value)}
                    className={cn(
                        'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition',
                        value === option.value ? 'bg-white text-brand-700 shadow-soft' : 'text-slate-500 hover:text-slate-900',
                    )}
                >
                    {t(option.label)}
                    {option.count !== undefined && (
                        <span className={cn('rounded-full px-1.5 text-xs', value === option.value ? 'bg-brand-50 text-brand-700' : 'bg-slate-200/70 text-slate-500')}>{option.count}</span>
                    )}
                </button>
            ))}
        </div>
    );
}

export function Pagination<T>({ data }: { data: Paginated<T> }) {
    const { t, isAr } = useLocale();
    if (data.last_page <= 1) return null;
    const prev = data.links[0]?.url;
    const next = data.links[data.links.length - 1]?.url;
    const Prev = isAr ? ChevronRight : ChevronLeft;
    const Next = isAr ? ChevronLeft : ChevronRight;

    return (
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
            <span className="text-slate-500">{t('{from}–{to} of {total}', { from: data.from ?? 0, to: data.to ?? 0, total: data.total })}</span>
            <div className="flex gap-1">
                {prev ? (
                    <Link href={prev} preserveScroll className="btn btn-secondary btn-sm">
                        <Prev />
                    </Link>
                ) : (
                    <span className="btn btn-secondary btn-sm opacity-40">
                        <Prev />
                    </span>
                )}
                <span className="flex items-center px-2 font-medium text-slate-700">
                    {data.current_page} / {data.last_page}
                </span>
                {next ? (
                    <Link href={next} preserveScroll className="btn btn-secondary btn-sm">
                        <Next />
                    </Link>
                ) : (
                    <span className="btn btn-secondary btn-sm opacity-40">
                        <Next />
                    </span>
                )}
            </div>
        </div>
    );
}

/** Table shell that scrolls sideways on small screens. */
export function DataTable({ head, children, minWidth = 760 }: { head: string[]; children: ReactNode; minWidth?: number }) {
    const { t } = useLocale();
    return (
        <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full text-sm" style={{ minWidth }}>
                <thead className="bg-slate-50/80 text-xs font-semibold text-slate-500">
                    <tr>
                        {head.map((h, i) => (
                            <th key={i} className="px-5 py-3 text-start whitespace-nowrap">
                                {h ? t(h) : ''}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">{children}</tbody>
            </table>
        </div>
    );
}
