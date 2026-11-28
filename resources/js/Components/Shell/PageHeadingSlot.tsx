import { createContext, ReactNode, useContext, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';

type HeadingSlot = {
    node: HTMLElement | null;
    claim: () => () => void;
};

const PageHeadingContext = createContext<HeadingSlot | null>(null);

export const PageHeadingProvider = PageHeadingContext.Provider;

/**
 * Renders a page's title block in the EUISIS heading band of the shell (the
 * white band under the top bar, with the breadcrumbs above the title). Pages
 * keep rendering their header where they always have; outside the
 * authenticated shell it simply stays in place.
 */
export function InPageHeading({ children }: { children: ReactNode }) {
    const slot = useContext(PageHeadingContext);

    useLayoutEffect(() => (slot ? slot.claim() : undefined), [slot]);

    if (slot?.node) {
        return createPortal(children, slot.node);
    }

    return <>{children}</>;
}

export function useInShell(): boolean {
    return useContext(PageHeadingContext) !== null;
}
