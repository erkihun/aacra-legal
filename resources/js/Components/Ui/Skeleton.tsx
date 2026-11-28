import { cn } from '@/lib/cn';

export default function Skeleton({ className }: { className?: string }) {
    return <div aria-hidden="true" className={cn('animate-pulse rounded-control bg-[color:var(--app-surface-muted)]', className)} />;
}
