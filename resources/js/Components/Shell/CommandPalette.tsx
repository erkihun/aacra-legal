import { SearchIcon } from '@/Components/NavIcons';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { filterNavItem, flattenItems, homeItem, NavItem, navSections } from './navigation';

type Entry = { item: NavItem; section: string };

/**
 * The EUISIS command menu (Ctrl/⌘ K): type to find any page the person may
 * open, arrow keys to move, Enter to go.
 */
export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
    const { props } = usePage<PageProps>();
    const { t } = useI18n();
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const listRef = useRef<HTMLUListElement>(null);
    const permissions = props.auth.user?.permissions ?? [];

    const entries = useMemo<Entry[]>(() => {
        const list: Entry[] = [];
        const home = filterNavItem(homeItem, permissions);
        if (home) list.push({ item: home, section: t('navigation.dashboard') });
        for (const section of navSections) {
            const items = section.items
                .map((item) => filterNavItem(item, permissions))
                .filter((item): item is NavItem => item !== null);
            for (const item of flattenItems(items)) list.push({ item, section: t(section.labelKey) });
        }
        return list;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [permissions, props.locale]);

    const normalized = query.trim().toLocaleLowerCase();
    const results = normalized
        ? entries.filter(({ item, section }) => `${t(item.labelKey)} ${section}`.toLocaleLowerCase().includes(normalized))
        : entries;

    useEffect(() => {
        if (open) {
            setQuery('');
            setActive(0);
        }
    }, [open]);

    useEffect(() => setActive(0), [normalized]);

    useEffect(() => {
        listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
    }, [active]);

    const go = (entry?: Entry) => {
        if (!entry?.item.routeName) return;
        onClose();
        router.visit(route(entry.item.routeName));
    };

    return (
        <Dialog open={open} onClose={onClose} className="relative z-[60]">
            <DialogBackdrop transition className="fixed inset-0 bg-black/40 transition-opacity duration-150 data-[closed]:opacity-0" />
            <div className="fixed inset-0 flex items-start justify-center p-4 pt-[12vh]">
                <DialogPanel
                    transition
                    className="w-full max-w-xl overflow-hidden rounded-panel border border-[color:var(--app-border)] bg-[color:var(--app-surface)] text-[color:var(--app-foreground)] shadow-xl transition duration-150 data-[closed]:scale-[0.98] data-[closed]:opacity-0"
                >
                    <DialogTitle className="sr-only">{t('navigation.command_menu')}</DialogTitle>
                    <div className="flex items-center gap-2.5 border-b border-[color:var(--app-border)] px-4">
                        <SearchIcon className="h-4 w-4 shrink-0 text-[color:var(--app-muted-foreground)]" aria-hidden="true" />
                        <input
                            autoFocus
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'ArrowDown') {
                                    event.preventDefault();
                                    setActive((index) => Math.min(index + 1, results.length - 1));
                                } else if (event.key === 'ArrowUp') {
                                    event.preventDefault();
                                    setActive((index) => Math.max(index - 1, 0));
                                } else if (event.key === 'Enter') {
                                    event.preventDefault();
                                    go(results[active]);
                                }
                            }}
                            placeholder={t('navigation.search_navigation')}
                            aria-label={t('navigation.search_navigation')}
                            role="combobox"
                            aria-expanded="true"
                            aria-controls="command-palette-results"
                            className="h-12 w-full border-0 bg-transparent p-0 text-sm text-[color:var(--app-foreground)] placeholder:text-[color:var(--app-muted-foreground)] focus:outline-none focus:ring-0"
                        />
                        <kbd className="shrink-0 rounded-sm border border-[color:var(--app-border)] px-1.5 py-0.5 text-[10px] font-medium text-[color:var(--app-muted-foreground)]">Esc</kbd>
                    </div>
                    <ul id="command-palette-results" ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto p-1.5">
                        {results.length === 0 ? (
                            <li className="px-3 py-8 text-center text-sm text-[color:var(--app-muted-foreground)]">{t('navigation.no_results')}</li>
                        ) : (
                            results.map((entry, index) => {
                                const Icon = entry.item.icon;
                                const selected = index === active;

                                return (
                                    <li key={entry.item.key} role="option" aria-selected={selected} data-active={selected}>
                                        <button
                                            type="button"
                                            onMouseMove={() => setActive(index)}
                                            onClick={() => go(entry)}
                                            className={[
                                                'flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-start text-sm',
                                                selected ? 'bg-[color:var(--app-surface-muted)]' : '',
                                            ].join(' ')}
                                        >
                                            <Icon className="h-[18px] w-[18px] shrink-0 text-[color:var(--app-muted-foreground)]" aria-hidden="true" />
                                            <span className="min-w-0 flex-1 truncate font-medium">{t(entry.item.labelKey)}</span>
                                            <span className="shrink-0 text-xs text-[color:var(--app-muted-foreground)]">{entry.section}</span>
                                        </button>
                                    </li>
                                );
                            })
                        )}
                    </ul>
                </DialogPanel>
            </div>
        </Dialog>
    );
}
