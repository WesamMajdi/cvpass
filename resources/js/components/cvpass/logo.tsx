import { cn } from '@/lib/utils';
import { useId } from 'react';

/**
 * CVPass mark: a CV page with a profile, motion lines, a swoosh and a check —
 * "your CV passes". Drawn as SVG so it stays crisp at every size.
 */
export function LogoMark({ className, tile = false }: { className?: string; tile?: boolean }) {
    const id = useId().replace(/:/g, '');
    const svg = (
        <svg viewBox="0 0 120 96" className={cn('h-9 w-auto shrink-0', !tile && className)} aria-hidden>
            <defs>
                <linearGradient id={`${id}-speed`} gradientUnits="userSpaceOnUse" x1="6" x2="32" y1="0" y2="0">
                    <stop offset="0" stopColor="#22d3ee" />
                    <stop offset="1" stopColor="#2563eb" />
                </linearGradient>
                <linearGradient id={`${id}-swoosh`} x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor="#1d4ed8" />
                    <stop offset="1" stopColor="#38bdf8" />
                </linearGradient>
                <linearGradient id={`${id}-check`} x1="0" x2="1" y1="1" y2="0">
                    <stop offset="0" stopColor="#1d6ff2" />
                    <stop offset="1" stopColor="#38bdf8" />
                </linearGradient>
            </defs>

            {/* Motion lines */}
            <g stroke={`url(#${id}-speed)`} strokeWidth="5" strokeLinecap="round">
                <path d="M16 36H32" />
                <path d="M6 46H32" />
                <path d="M14 56H32" />
            </g>

            {/* Swoosh */}
            <path d="M30 74C48 90 96 90 112 58C106 78 64 88 36 70Z" fill={`url(#${id}-swoosh)`} />

            {/* CV page with folded corner */}
            <path d="M46 8H74L90 24V66a9 9 0 0 1-9 9H46a9 9 0 0 1-9-9V17a9 9 0 0 1 9-9Z" fill="#fff" stroke="#1e3a8a" strokeWidth="6" strokeLinejoin="round" />
            <path d="M74 8V19a5 5 0 0 0 5 5H90Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" strokeLinejoin="round" />

            {/* Profile + text lines */}
            <circle cx="53" cy="30" r="6" fill="#1e3a8a" />
            <path d="M43 47a10 9 0 0 1 20 0Z" fill="#1e3a8a" />
            <g fill="#6b84b8">
                <rect x="66" y="27" width="14" height="4" rx="2" />
                <rect x="66" y="36" width="17" height="4" rx="2" />
                <rect x="45" y="55" width="30" height="4" rx="2" />
                <rect x="45" y="63" width="20" height="4" rx="2" />
            </g>

            {/* Check */}
            <path d="M70 64L80 74L103 48" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M70 64L80 74L103 48" fill="none" stroke={`url(#${id}-check)`} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );

    // On dark surfaces the navy outline needs a light tile behind it.
    return tile ? <span className={cn('flex shrink-0 items-center justify-center rounded-xl bg-white px-1.5 py-1 shadow-sm', className)}>{svg}</span> : svg;
}

export function Wordmark({ className, light = false, name = 'CVPass' }: { className?: string; light?: boolean; name?: string }) {
    // The two-tone treatment only applies to the brand name itself.
    if (name !== 'CVPass') {
        return <span className={cn('font-display text-xl font-extrabold tracking-tight', light ? 'text-white' : 'text-brand-900', className)}>{name}</span>;
    }
    return (
        <span className={cn('font-display text-[22px] leading-none font-extrabold tracking-tight', className)}>
            <span className={light ? 'text-white' : 'text-brand-900'}>CV</span>
            <span className="bg-gradient-to-r from-brand-600 to-sky-400 bg-clip-text text-transparent">Pass</span>
        </span>
    );
}

export function Logo({ className, light = false, name = 'CVPass' }: { className?: string; light?: boolean; name?: string }) {
    return (
        <span dir="ltr" className={cn('inline-flex items-center gap-2', className)}>
            <LogoMark tile={light} />
            <Wordmark light={light} name={name} />
        </span>
    );
}
