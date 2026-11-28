import { ReactNode, useEffect, useState } from 'react';
import { cn } from '@/lib/cn';

export type TabItem = {
    key: string;
    label: string;
    content: ReactNode;
};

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
            <div className="flex flex-wrap gap-1 border-b border-[color:var(--app-border)]" role="tablist">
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
                            className={cn(
                                'focus-ring -mb-px border-b-2 px-3 py-2.5 text-sm font-medium transition-colors',
                                active
                                    ? 'border-primary text-[color:var(--app-foreground)]'
                                    : 'border-transparent text-[color:var(--app-muted-foreground)] hover:border-[color:var(--app-border-strong)] hover:text-[color:var(--app-foreground)]',
                            )}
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
