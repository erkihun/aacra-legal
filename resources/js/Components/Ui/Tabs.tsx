import { ReactNode, useEffect, useState } from 'react';
import { cn } from '@/lib/cn';

export type TabItem = {
    key: string;
    label: string;
    content: ReactNode;
};

/** EUISIS AppTabNav: one underlined row; the active tab is primary and medium weight. */
const stripClass = 'flex gap-1 overflow-x-auto overflow-y-hidden border-b border-[color:var(--app-border)]';

function tabClass(active: boolean) {
    return cn(
        'focus-ring -mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors',
        active
            ? 'border-primary font-medium text-primary'
            : 'border-transparent text-[color:var(--app-muted-foreground)] hover:text-[color:var(--app-foreground)]',
    );
}

export default function Tabs({
    items,
    defaultTab,
    onChange,
}: {
    items: TabItem[];
    defaultTab?: string;
    onChange?: (key: string) => void;
}) {
    const [activeTab, setActiveTab] = useState(defaultTab ?? items[0]?.key);

    useEffect(() => {
        if (defaultTab !== undefined) {
            setActiveTab(defaultTab);
        }
    }, [defaultTab]);

    const activeItem = items.find((item) => item.key === activeTab) ?? items[0];

    return (
        <div className="space-y-5">
            <div className={stripClass} role="tablist">
                {items.map((item) => {
                    const active = item.key === activeItem?.key;

                    return (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                                setActiveTab(item.key);
                                onChange?.(item.key);
                            }}
                            role="tab"
                            aria-selected={active}
                            aria-controls={`tab-panel-${item.key}`}
                            id={`tab-${item.key}`}
                            className={tabClass(active)}
                        >
                            {item.label}
                        </button>
                    );
                })}
            </div>

            <div
                role="tabpanel"
                id={`tab-panel-${activeItem?.key ?? 'panel'}`}
                aria-labelledby={`tab-${activeItem?.key ?? 'tab'}`}
            >
                {activeItem?.content}
            </div>
        </div>
    );
}

/**
 * The same strip for a list's segments (all / civil / criminal …) where the
 * page owns the state and the panel below: buttons, no panel of its own.
 */
export function TabStrip({
    items,
    current,
    onSelect,
    label,
    className,
}: {
    items: Array<{ key: string; label: ReactNode; count?: number }>;
    current: string;
    onSelect: (key: string) => void;
    label: string;
    className?: string;
}) {
    return (
        <nav aria-label={label} className={cn(stripClass, className)}>
            {items.map((item) => {
                const active = item.key === current;
                return (
                    <button key={item.key} type="button" aria-current={active ? 'page' : undefined} onClick={() => onSelect(item.key)} className={tabClass(active)}>
                        {item.label}
                        {item.count !== undefined ? <span className="text-xs tabular-nums text-[color:var(--app-muted-foreground)]">{item.count}</span> : null}
                    </button>
                );
            })}
        </nav>
    );
}
