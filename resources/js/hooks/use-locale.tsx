import { ar } from '@/i18n/ar';
import { router } from '@inertiajs/react';
import { useCallback, useSyncExternalStore } from 'react';

export type Locale = 'en' | 'ar';
export type TranslateVars = Record<string, string | number>;

const STORAGE_KEY = 'cvpass-locale';
const COOKIE_KEY = 'cvpass_locale';
const listeners = new Set<() => void>();

function readLocale(): Locale {
    if (typeof window === 'undefined') return 'ar';
    try {
        return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar';
    } catch {
        return 'ar';
    }
}

/** Sets <html lang/dir> so the whole site (layout, fonts, Radix menus) flips to RTL. */
export function applyLocale(locale: Locale = readLocale()) {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    // Mirrored in a cookie so the server renders the right lang/dir and translated messages.
    document.cookie = `${COOKIE_KEY}=${locale};path=/;max-age=31536000;SameSite=Lax`;
}

export function initializeLocale() {
    applyLocale();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function interpolate(text: string, vars?: TranslateVars) {
    return vars ? text.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? `{${key}}`)) : text;
}

/** Translate an English UI string to the active locale (English strings are the keys). */
export function translate(locale: Locale, text: string, vars?: TranslateVars) {
    return interpolate(locale === 'ar' ? (ar[text] ?? text) : text, vars);
}

/**
 * Interface language shared across CVPass pages (English / Arabic).
 * Persists in localStorage + cookie and notifies every component using the hook.
 */
export function useLocale() {
    const locale = useSyncExternalStore(subscribe, readLocale, () => 'ar' as Locale);

    const setLocale = useCallback((next: Locale) => {
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Storage unavailable: the choice simply won't persist.
        }
        applyLocale(next);
        listeners.forEach((listener) => listener());
        // Re-fetch props so server-generated text (e.g. ATS findings) comes back in the new language.
        router.reload();
    }, []);

    const toggleLocale = useCallback(() => setLocale(readLocale() === 'ar' ? 'en' : 'ar'), [setLocale]);

    const t = useCallback((text: string, vars?: TranslateVars) => translate(locale, text, vars), [locale]);

    return { locale, isAr: locale === 'ar', dir: locale === 'ar' ? ('rtl' as const) : ('ltr' as const), setLocale, toggleLocale, t };
}
