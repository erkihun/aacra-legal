import { createElement, ReactNode, RefObject, useEffect } from 'react';

/*
 * The glyph every text action gets, by its label, as in EUISIS
 * (resources/js/Components/ui/actionIcons.tsx there): "Save", "Delete",
 * "Export" and the rest carry the same Lucide outline on every page without
 * each page adding one. EUISIS matches translated `common.*` labels; ACLCMS
 * labels come from many page-specific keys, so the rules match the words
 * themselves, in English and Amharic.
 */

type GlyphName =
    | 'plus'
    | 'check'
    | 'x'
    | 'pencil'
    | 'trash'
    | 'restore'
    | 'eye'
    | 'search'
    | 'filter'
    | 'download'
    | 'upload'
    | 'printer'
    | 'arrowLeft'
    | 'arrowRight'
    | 'send'
    | 'userPlus';

const PATHS: Record<GlyphName, string[]> = {
    plus: ['M12 5v14', 'M5 12h14'],
    check: ['M20 6 9 17l-5-5'],
    x: ['M18 6 6 18', 'M6 6l12 12'],
    pencil: ['M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z'],
    trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
    restore: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5'],
    eye: ['M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
    search: ['M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', 'm21 21-4.3-4.3'],
    filter: ['M22 3H2l8 9.5V19l4 2v-8.5z'],
    download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
    upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
    printer: ['M6 9V2h12v7', 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2', 'M6 14h12v8H6z'],
    arrowLeft: ['M19 12H5', 'M12 19l-7-7 7-7'],
    arrowRight: ['M5 12h14', 'M12 5l7 7-7 7'],
    send: ['m22 2-7 20-4-9-9-4Z', 'M22 2 11 13'],
    userPlus: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M19 8v6', 'M22 11h-6'],
};

/** First match wins, so the specific intents (Delete, Apply filters) come before the broad ones (Save, Create). */
/*
 * Amharic buttons use the polite (government) imperative — ይሰርዙ, ያስቀምጡ, ያስተካክሉ (see
 * docs/amharic-style-guide.md) — and older familiar forms (ሰርዝ, አስቀምጥ) still match.
 */
const RULES: Array<[GlyphName, RegExp]> = [
    ['trash', /\b(delete|remove|ban)\b|ሰርዝ|ይሰርዙ|አስወግድ|ያስወግዱ|አግድ|ያግዱ/i],
    ['x', /\b(cancel|close|reject|dismiss|deactivate)\b|ይቅር|ዝጋ|ይዝጉ|ውድቅ/i],
    ['pencil', /\b(edit|modify)\b|አርትዕ|ያርትዑ|አስተካክል|ያስተካክሉ|ያርሙ|አሻሽል|ያሻሽሉ/i],
    ['printer', /\bprint\b|አትም|ያትሙ/i],
    ['download', /\b(download|export)\b|አውርድ|ያውርዱ|ወደ ውጭ ይላኩ/i],
    ['upload', /\b(upload|import|attach)\b|ጫን|ይጫኑ|አባሪ/i],
    ['filter', /\b(filter|filters)\b|ማጣሪያ|ያጣሩ/i],
    ['restore', /\b(reset|restore|clear|refresh|retry|reopen|resubmit)\b|ዳግም|እንደገና|ያጽዱ/i],
    ['eye', /\b(view|preview|details|open)\b|ተመልከት|ይመልከቱ|ቅድመ እይታ|ዝርዝር|ይክፈቱ/i],
    ['search', /\bsearch\b|ፈልግ|ይፈልጉ/i],
    ['arrowLeft', /\b(back|previous)\b|ተመለስ|ይመለሱ|ቀዳሚ/i],
    ['arrowRight', /\b(next|continue|forward)\b|ቀጣይ|ቀጥል|ይቀጥሉ/i],
    ['userPlus', /\b(assign|reassign|delegate)\b|መድብ|ይመድቡ/i],
    ['send', /\b(send|reply|respond)\b|ላክ|ይላኩ|ምላሽ ስጥ|ምላሽ ይስጡ/i],
    ['check', /\b(save|submit|update|confirm|approve|apply|activate|accept|complete|close case)\b|አስቀምጥ|ያስቀምጡ|አስገባ|ያስገቡ|አረጋግጥ|ያረጋግጡ|አጽድቅ|ያጽድቁ|ተግብር|ይተግብሩ|አንቃ|ያንቁ|ተቀበል|ይቀበሉ|ያቅርቡ/i],
    ['plus', /\b(create|add|new|register|record)\b|ፍጠር|ይፍጠሩ|አክል|ያክሉ|ጨምር|ይጨምሩ|መዝግብ|ይመዝግቡ|ይመዝገቡ|አዲስ/i],
];

export function actionGlyphName(label: string): GlyphName | null {
    const text = label.replace(/\s+/g, ' ').trim();
    if (!text || text.length > 48) return null;
    for (const [name, rule] of RULES) {
        if (rule.test(text)) return name;
    }
    return null;
}

/** The glyph as a React node, for a menu item or button rendered in code. */
export function ActionGlyph({ name, className = 'h-4 w-4' }: { name: GlyphName; className?: string }): ReactNode {
    return createElement(
        'svg',
        {
            viewBox: '0 0 24 24',
            className: `${className} shrink-0`,
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 2,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            'aria-hidden': true,
        },
        PATHS[name].map((d, index) => createElement('path', { key: index, d })),
    );
}

export function actionIcon(label: ReactNode, className?: string): ReactNode {
    if (typeof label !== 'string') return null;
    const name = actionGlyphName(label);
    return name ? <ActionGlyph name={name} className={className} /> : null;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function glyphElement(name: GlyphName): SVGSVGElement {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('data-action-icon', name);
    svg.setAttribute('class', 'h-4 w-4 shrink-0');
    for (const d of PATHS[name]) {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', d);
        svg.appendChild(path);
    }
    return svg;
}

/**
 * Gives every text button (`.btn-base`) under `root` its EUISIS action glyph.
 *
 * Pages write their buttons as plain markup, so the glyph is added to the
 * rendered element, the way EUISIS's kit Button adds it from the label. A
 * button that already shows an icon, has no text, or opts out with
 * `data-no-icon` is left alone. Returns a function that stops watching.
 */
export function decorateActionButtons(root: HTMLElement): () => void {
    const decorate = (button: HTMLElement) => {
        if (button.hasAttribute('data-no-icon')) return;
        const existing = button.querySelector(':scope > svg[data-action-icon]');
        const ownIcon = [...button.querySelectorAll('svg, img')].some((node) => !node.hasAttribute('data-action-icon'));
        const label = (button.textContent ?? '').trim();
        const name = ownIcon ? null : actionGlyphName(label);

        if (!name) {
            existing?.remove();
            return;
        }
        if (existing?.getAttribute('data-action-icon') === name && existing === button.firstElementChild) return;
        existing?.remove();
        button.insertBefore(glyphElement(name), button.firstChild);
    };

    const scan = () => root.querySelectorAll<HTMLElement>('.btn-base').forEach(decorate);
    let frame = 0;
    const observer = new MutationObserver(() => {
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
            frame = 0;
            scan();
        });
    });

    scan();
    observer.observe(root, { childList: true, subtree: true, characterData: true });

    return () => {
        observer.disconnect();
        if (frame) window.cancelAnimationFrame(frame);
    };
}

/** Decorates the text buttons inside the element `ref` points at, for as long as it is mounted. */
export function useActionButtonIcons(ref: RefObject<HTMLElement | null>) {
    useEffect(() => {
        if (!ref.current) return;
        return decorateActionButtons(ref.current);
    }, [ref]);
}
