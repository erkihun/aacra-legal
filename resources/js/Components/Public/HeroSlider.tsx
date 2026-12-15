import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from '@/Components/NavIcons';
import { PublicContainer, publicButtonOnDark, publicButtonOnDarkGhost } from './PublicPage';

type HeroSlide = {
    title: string;
    subtitle: string;
    button_label: string;
    button_url: string;
    image_url?: string | null;
};

type HeroSliderProps = {
    slides: HeroSlide[];
    eyebrow: string;
    primaryCtaHref: string;
    primaryCtaLabel: string;
    secondaryCtaHref: string;
    secondaryCtaLabel: string;
    tertiaryCtaHref: string;
    tertiaryCtaLabel: string;
    metrics: Array<{ label: string; value: string }>;
    previousLabel: string;
    nextLabel: string;
};

function ArrowRightIcon(props: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
        </svg>
    );
}

/**
 * The home hero in the EUISIS home-hero face (Pages/Welcome.tsx): navy
 * gradient band with grid, glow and accent line; the message and calls to
 * action on the left, the glass "platform" panel on the right. ACLCMS's
 * managed slides rotate through the message and the panel image; the
 * metrics sit in the panel tiles.
 */
export default function HeroSlider({
    slides,
    eyebrow,
    primaryCtaHref,
    primaryCtaLabel,
    secondaryCtaHref,
    secondaryCtaLabel,
    tertiaryCtaHref,
    tertiaryCtaLabel,
    metrics,
    previousLabel,
    nextLabel,
}: HeroSliderProps) {
    const safeSlides: HeroSlide[] = slides.length > 0
        ? slides
        : [{ title: '', subtitle: '', button_label: '', button_url: '', image_url: null }];

    const [activeIndex, setActiveIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const count = safeSlides.length;
    const hasImages = safeSlides.some((slide) => Boolean(slide.image_url));

    useEffect(() => {
        if (count <= 1 || paused) {
            return undefined;
        }

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return undefined;
        }

        const timer = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % count);
        }, 6500);

        return () => window.clearInterval(timer);
    }, [count, paused]);

    useEffect(() => {
        if (activeIndex >= count) setActiveIndex(0);
    }, [activeIndex, count]);

    const activeSlide = safeSlides[Math.min(activeIndex, count - 1)];
    const slideHasButton = Boolean(activeSlide.button_label && activeSlide.button_url);

    return (
        <section
            aria-labelledby="hero-heading"
            aria-roledescription={count > 1 ? 'carousel' : undefined}
            className="public-hero py-8 sm:py-16 lg:py-24"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
        >
            <div className="public-hero-grid" aria-hidden="true" />
            <div className="public-hero-orb" aria-hidden="true" />

            <PublicContainer className="relative">
                <div className="grid min-w-0 grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-2">
                    <div className="min-w-0 text-center lg:text-left">
                        {eyebrow ? (
                            <span className="public-hero-enter inline-block rounded-full border border-[color:color-mix(in_srgb,var(--color-accent-on-band)_35%,transparent)] bg-[color:color-mix(in_srgb,var(--color-accent-on-band)_14%,transparent)] px-3 py-1 text-xs font-semibold text-[color:var(--color-accent-on-band)]">
                                {eyebrow}
                            </span>
                        ) : null}

                        {/* Every slide sits in the same grid cell, so the band keeps
                            the height of the longest message while they cross-fade. */}
                        <div className="public-hero-enter grid">
                            {safeSlides.map((slide, index) => {
                                const active = index === activeIndex;
                                return (
                                    <div
                                        key={`${slide.title}-${index}`}
                                        className={`min-w-0 transition-opacity duration-700 [grid-area:1/1] ${active ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                                        aria-hidden={!active}
                                        role={count > 1 ? 'group' : undefined}
                                        aria-roledescription={count > 1 ? 'slide' : undefined}
                                        aria-label={count > 1 ? `${index + 1} / ${count}` : undefined}
                                    >
                                        <h1
                                            id={active ? 'hero-heading' : undefined}
                                            className="mx-auto mt-4 max-w-[19ch] text-[clamp(1.5rem,6vw,1.875rem)] font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:mx-0 xl:text-5xl"
                                        >
                                            {slide.title}
                                        </h1>
                                        {slide.subtitle ? (
                                            <p className="mt-4 text-base leading-relaxed text-white/85 sm:mt-5 sm:text-xl">{slide.subtitle}</p>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="public-hero-enter mt-6 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start [&>a]:min-h-12 [&>a]:justify-center">
                            {slideHasButton ? (
                                <Link href={activeSlide.button_url} className={publicButtonOnDark}>
                                    {activeSlide.button_label}
                                    <ArrowRightIcon className="h-4 w-4" />
                                </Link>
                            ) : null}
                            <Link href={primaryCtaHref} className={slideHasButton ? publicButtonOnDarkGhost : publicButtonOnDark}>
                                {primaryCtaLabel}
                                <ArrowRightIcon className="h-4 w-4" />
                            </Link>
                            <Link href={secondaryCtaHref} className={publicButtonOnDarkGhost}>
                                {secondaryCtaLabel}
                                <ArrowRightIcon className="h-4 w-4" />
                            </Link>
                            <Link href={tertiaryCtaHref} className={publicButtonOnDarkGhost}>
                                {tertiaryCtaLabel}
                                <ArrowRightIcon className="h-4 w-4" />
                            </Link>
                        </div>

                        {count > 1 ? (
                            <div className="public-hero-enter mt-6 flex items-center justify-center gap-4 sm:mt-8 lg:justify-start">
                                <button
                                    type="button"
                                    aria-label={previousLabel}
                                    onClick={() => setActiveIndex((current) => (current - 1 + count) % count)}
                                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <div className="flex items-center gap-2">
                                    {safeSlides.map((slide, indicatorIndex) => (
                                        <button
                                            key={`${slide.title}-indicator-${indicatorIndex}`}
                                            type="button"
                                            aria-label={`${indicatorIndex + 1} / ${count}`}
                                            aria-current={indicatorIndex === activeIndex ? 'true' : undefined}
                                            onClick={() => setActiveIndex(indicatorIndex)}
                                            className="group flex h-11 items-center justify-center focus-visible:outline-none"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={`block h-2 rounded-full transition-all group-focus-visible:ring-2 group-focus-visible:ring-white ${indicatorIndex === activeIndex ? 'w-8 bg-white' : 'w-2 bg-white/45 group-hover:bg-white/70'}`}
                                            />
                                        </button>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    aria-label={nextLabel}
                                    onClick={() => setActiveIndex((current) => (current + 1) % count)}
                                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        ) : null}
                    </div>

                    {/* The platform panel: slide image and the service figures. */}
                    <div className="public-hero-panel-enter mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none">
                        <div className="public-hero-panel rounded-panel border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:p-6">
                            {hasImages ? (
                                <div className="mb-4 grid overflow-hidden rounded-card border border-white/15 bg-white/5">
                                    {safeSlides.map((slide, index) => (
                                        <div
                                            key={`${slide.title}-image-${index}`}
                                            className={`aspect-video transition-opacity duration-700 [grid-area:1/1] ${index === activeIndex ? 'opacity-100' : 'opacity-0'}`}
                                            aria-hidden={index !== activeIndex}
                                        >
                                            {slide.image_url ? (
                                                <img src={slide.image_url} alt={slide.title} className="h-full w-full object-cover" decoding="async" />
                                            ) : (
                                                <div className="h-full w-full bg-gradient-to-br from-white/10 to-transparent" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : null}

                            {metrics.length > 0 ? (
                                <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3">
                                    {metrics.map((metric) => (
                                        <div key={metric.label} className="public-hero-tile flex min-w-0 flex-col items-center gap-1.5 rounded-card bg-white/10 px-2 py-4 text-center">
                                            <span className="text-lg font-extrabold leading-tight text-white sm:text-xl">{metric.value}</span>
                                            <span className="text-[11px] font-medium leading-snug text-white/85">{metric.label}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : null}

                            {eyebrow ? (
                                <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-white/10 px-3 py-2">
                                    <span className="truncate text-xs text-white/75">{eyebrow}</span>
                                    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:hidden" />
                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
                                    </span>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </PublicContainer>
        </section>
    );
}
