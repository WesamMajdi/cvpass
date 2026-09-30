import { cn } from '@/lib/utils';

/** Accessible on/off switch; the knob slides toward the reading end in both LTR and RTL. */
export function SwitchToggle({
    checked,
    onChange,
    label,
    className,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    className?: string;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={cn(
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25',
                checked ? 'bg-brand-600' : 'bg-slate-300',
                className,
            )}
        >
            <span
                className={cn(
                    'size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.3)] transition-transform duration-200',
                    checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0',
                )}
            />
        </button>
    );
}
