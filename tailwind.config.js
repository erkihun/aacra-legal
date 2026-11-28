import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/**
 * Theme keys follow the EUISIS design system (navy primary, swiss greys,
 * 2–4px radii). Colours point at the runtime CSS variables in
 * resources/css/euisis-theme.css, so the dark theme and the appearance
 * settings switch them without a rebuild.
 */
const primaryScale = Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((step) => [step, `var(--color-primary-${step})`]),
);

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
        './resources/js/**/*.ts',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['var(--font-ui)', ...defaultTheme.fontFamily.sans],
                ui: ['var(--font-ui)'],
                document: ['var(--font-document)'],
                mono: ['IBM Plex Mono', ...defaultTheme.fontFamily.mono],
            },
            colors: {
                primary: {
                    // <alpha-value> lets `bg-primary/10`, `ring-primary/15` … work on the CSS-variable brand colour.
                    DEFAULT: 'color-mix(in srgb, var(--color-primary) calc(<alpha-value> * 100%), transparent)',
                    hover: 'var(--color-primary-hover)',
                    light: 'var(--color-primary-light)',
                    ...primaryScale,
                },
                accent: {
                    DEFAULT: 'var(--color-accent)',
                    hover: 'var(--color-accent-hover)',
                    light: 'var(--color-accent-light)',
                },
                surface: {
                    DEFAULT: 'var(--app-surface)',
                    muted: 'var(--app-surface-muted)',
                },
                'app-bg': 'var(--app-background)',
                'app-fg': 'var(--app-foreground)',
                'app-border': 'var(--app-border)',
                'app-border-strong': 'var(--app-border-strong)',
                'muted-foreground': 'var(--app-muted-foreground)',
                // Tailwind's stock blue repointed at the institutional navy, as in EUISIS.
                blue: {
                    50: '#eef1fa',
                    100: '#dde3f5',
                    200: '#bcc7eb',
                    300: '#8f9fd8',
                    400: '#5d72bf',
                    500: '#33499f',
                    600: '#1d3084',
                    700: '#122170',
                    800: '#0f1c5c',
                    900: '#0d1749',
                    950: '#070d2c',
                },
            },
            borderRadius: {
                control: 'var(--radius-control)',
                card: 'var(--radius-card)',
                panel: 'var(--radius-panel)',
                // The swiss style keeps large surfaces square-ish: the old 16–24px radii fold into the panel radius.
                xl: 'var(--radius-panel)',
                '2xl': 'var(--radius-panel)',
                '3xl': 'var(--radius-panel)',
            },
            height: {
                'control-sm': 'var(--control-h-sm)',
                'control-md': 'var(--control-h-md)',
                'control-lg': 'var(--control-h-lg)',
            },
            width: {
                70: '17.5rem',
            },
            spacing: {
                70: '17.5rem',
            },
            boxShadow: {
                sm: 'var(--elev-sm)',
                DEFAULT: 'var(--elev-md)',
                md: 'var(--elev-md)',
                lg: 'var(--elev-lg)',
                xl: 'var(--elev-xl)',
                '2xl': 'var(--elev-xl)',
            },
            maxWidth: {
                content: '1600px',
            },
        },
    },

    plugins: [forms],
};
