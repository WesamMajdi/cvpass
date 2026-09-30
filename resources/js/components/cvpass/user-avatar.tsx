import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';

// Deterministic tint per user so lists of avatars stay easy to scan.
const tints = ['from-brand-500 to-violet-brand', 'from-sky-500 to-cyan-500', 'from-emerald-500 to-teal-500', 'from-amber-500 to-orange-500', 'from-rose-500 to-pink-500'];

export function UserAvatar({ user, className }: { user: { id?: number; name: string; avatar?: string | null }; className?: string }) {
    const tint = tints[(user.id ?? user.name.length) % tints.length];

    return (
        <span className={cn('relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br text-xs font-bold text-white', tint, className)}>
            {user.avatar ? (
                <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
            ) : (
                <span>{initials(user.name) || '?'}</span>
            )}
        </span>
    );
}
