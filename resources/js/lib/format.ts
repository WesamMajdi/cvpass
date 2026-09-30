import { type Locale } from '@/hooks/use-locale';

// Latin digits in both languages keep prices and references easy to read and copy.
const intlLocale = (locale: Locale) => (locale === 'ar' ? 'ar-u-nu-latn' : 'en-US');

export function formatMoney(amount: number | string, currency = 'ILS', locale: Locale = 'ar') {
    const value = Number(amount) || 0;
    return new Intl.NumberFormat(intlLocale(locale), {
        style: 'currency',
        currency,
        minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(value);
}

export function formatNumber(value: number, locale: Locale = 'ar') {
    return new Intl.NumberFormat(intlLocale(locale)).format(value);
}

export function formatDate(iso: string | null | undefined, locale: Locale = 'ar', withTime = false) {
    if (!iso) return '—';
    return new Intl.DateTimeFormat(intlLocale(locale), {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(new Date(iso));
}

export function daysUntil(iso: string | null | undefined) {
    if (!iso) return null;
    return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));
}

export function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}
