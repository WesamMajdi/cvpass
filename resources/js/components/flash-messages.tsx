import { usePage } from '@inertiajs/react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SharedData } from '@/types';

export function FlashMessages() {
    const { flash } = usePage<SharedData>().props;
    const [visibleMessages, setVisibleMessages] = useState<Array<{ id: string; type: 'success' | 'error' | 'warning' | 'info'; message: string }>>([]);

    useEffect(() => {
        if (!flash) return;

        const newItems: Array<{ id: string; type: 'success' | 'error' | 'warning' | 'info'; message: string }> = [];

        if (flash.success) {
            newItems.push({ id: `success-${Date.now()}`, type: 'success', message: flash.success });
        }
        if (flash.error) {
            newItems.push({ id: `error-${Date.now()}`, type: 'error', message: flash.error });
        }
        if (flash.warning) {
            newItems.push({ id: `warning-${Date.now()}`, type: 'warning', message: flash.warning });
        }
        if (flash.info || flash.status) {
            newItems.push({ id: `info-${Date.now()}`, type: 'info', message: (flash.info || flash.status) as string });
        }

        if (newItems.length > 0) {
            setVisibleMessages((prev) => [...prev, ...newItems]);
            const timer = setTimeout(() => {
                setVisibleMessages((prev) => prev.filter((item) => !newItems.some((n) => n.id === item.id)));
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    if (visibleMessages.length === 0) {
        return null;
    }

    const removeMessage = (id: string) => {
        setVisibleMessages((prev) => prev.filter((item) => item.id !== id));
    };

    return (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex w-full flex-col items-center gap-2 px-4 sm:inset-x-auto sm:end-4 sm:w-auto sm:max-w-md sm:items-stretch sm:px-0">
            {visibleMessages.map((item) => {
                const styles = {
                    success: 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-100 dark:border-emerald-800',
                    error: 'bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/80 dark:text-rose-100 dark:border-rose-800',
                    warning: 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/80 dark:text-amber-100 dark:border-amber-800',
                    info: 'bg-sky-50 text-sky-900 border-sky-300 dark:bg-sky-950/80 dark:text-sky-100 dark:border-sky-800',
                }[item.type];

                const Icon = {
                    success: CheckCircle2,
                    error: AlertCircle,
                    warning: AlertTriangle,
                    info: Info,
                }[item.type];

                const iconColors = {
                    success: 'text-emerald-600 dark:text-emerald-400',
                    error: 'text-rose-600 dark:text-rose-400',
                    warning: 'text-amber-600 dark:text-amber-400',
                    info: 'text-sky-600 dark:text-sky-400',
                }[item.type];

                return (
                    <div
                        key={item.id}
                        className={`pointer-events-auto flex items-start gap-3 w-full rounded-2xl border p-4 shadow-lift backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-top-2 ${styles}`}
                        role="alert"
                    >
                        <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColors}`} />
                        <div className="text-sm font-medium flex-1 break-words">{item.message}</div>
                        <button
                            type="button"
                            onClick={() => removeMessage(item.id)}
                            className="text-muted-foreground hover:text-foreground rounded-lg p-1 transition-colors"
                            aria-label="Close"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
