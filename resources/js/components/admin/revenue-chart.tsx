import { useLocale } from '@/hooks/use-locale';
import { formatMoney } from '@/lib/format';
import { useMemo, useState } from 'react';

type Point = { date: string; total: number; orders: number };

const W = 720;
const H = 240;
const PAD = { top: 12, right: 8, bottom: 26, left: 44 };

/** Rounded-top bar anchored to the baseline (4px data-end radius). */
function barPath(x: number, y: number, w: number, h: number) {
    const r = Math.min(4, w / 2, h);
    return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

function niceMax(value: number) {
    if (value <= 0) return 100;
    const pow = 10 ** Math.floor(Math.log10(value));
    return Math.ceil(value / pow) * pow;
}

/** Daily revenue, single series — no legend, the panel title names it. */
export function RevenueChart({ data, currency = 'ILS' }: { data: Point[]; currency?: string }) {
    const { t, locale } = useLocale();
    const [hover, setHover] = useState<number | null>(null);

    const { max, bars, ticks } = useMemo(() => {
        const maxValue = niceMax(Math.max(...data.map((d) => d.total), 0));
        const innerW = W - PAD.left - PAD.right;
        const innerH = H - PAD.top - PAD.bottom;
        const slot = innerW / data.length;
        const barW = Math.max(3, slot - 2); // 2px surface gap between bars
        return {
            max: maxValue,
            ticks: [0, 0.5, 1].map((f) => ({ value: maxValue * f, y: PAD.top + innerH - innerH * f })),
            bars: data.map((d, i) => {
                const h = maxValue ? (d.total / maxValue) * innerH : 0;
                return { ...d, x: PAD.left + i * slot + (slot - barW) / 2, slotX: PAD.left + i * slot, slot, y: PAD.top + innerH - h, w: barW, h };
            }),
        };
    }, [data]);

    const active = hover !== null ? bars[hover] : null;
    const shortDate = (iso: string) => new Intl.DateTimeFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'en-US', { month: 'short', day: 'numeric' }).format(new Date(iso));
    const total = data.reduce((sum, d) => sum + d.total, 0);

    return (
        <div className="relative" dir="ltr">
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t('Daily revenue, last 30 days')} onMouseLeave={() => setHover(null)}>
                {ticks.map((tick) => (
                    <g key={tick.value}>
                        <line x1={PAD.left} x2={W - PAD.right} y1={tick.y} y2={tick.y} stroke="#e2e8f0" strokeDasharray={tick.value === 0 ? undefined : '3 4'} />
                        <text x={PAD.left - 8} y={tick.y + 4} textAnchor="end" className="fill-slate-400 text-[11px]">
                            {Math.round(tick.value)}
                        </text>
                    </g>
                ))}

                {bars.map((bar, i) => (
                    <g key={bar.date}>
                        {bar.h > 0 ? (
                            <path d={barPath(bar.x, bar.y, bar.w, bar.h)} fill={hover === i ? '#1d4ed8' : '#3b82f6'} opacity={hover === null || hover === i ? 1 : 0.55} />
                        ) : (
                            <rect x={bar.x} y={H - PAD.bottom - 1} width={bar.w} height={1} fill="#e2e8f0" />
                        )}
                        {/* Hit target spans the whole slot, taller than the mark */}
                        <rect x={bar.slotX} y={PAD.top} width={bar.slot} height={H - PAD.top - PAD.bottom} fill="transparent" onMouseEnter={() => setHover(i)} />
                        {i % 5 === 0 && (
                            <text x={bar.x + bar.w / 2} y={H - 8} textAnchor="middle" className="fill-slate-400 text-[11px]">
                                {shortDate(bar.date)}
                            </text>
                        )}
                    </g>
                ))}
            </svg>

            {active && (
                <div
                    className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-lift"
                    style={{ left: `${((active.x + active.w / 2) / W) * 100}%`, top: `${(Math.min(active.y, H - PAD.bottom - 20) / H) * 100}%` }}
                >
                    <p className="font-semibold">{shortDate(active.date)}</p>
                    <p className="text-slate-300">
                        {formatMoney(active.total, currency, locale)} · {t('{n} orders', { n: active.orders })}
                    </p>
                </div>
            )}

            <span className="sr-only">
                {t('Total')}: {formatMoney(total, currency, locale)} ({max})
            </span>
        </div>
    );
}
