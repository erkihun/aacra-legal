import { type ReactNode, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';

/*
 * The sign-in stage, either side of the form (ported from EUISIS, re-told for ACLCMS):
 *
 *   left   NetworkFlow     the Legal Department
 *                                 │
 *                          its teams: advisory, litigation, complaints, letters
 *                                 │
 *                          legal experts (12)       each request travels down as a wave of light
 *
 *   centre CaseFileOrbit   the court case file the expert works: its stages light up from filing
 *                          to judgment and a RESOLVED stamp presses onto it, with the services the
 *                          department runs (advisory, litigation, complaints, letters, hearings,
 *                          reports) orbiting it in depth
 *
 * Each is a fixed design canvas scaled to its column and centred. The network, the waves and the
 * file effects are CSS keyframes on one shared 4 s clock (resources/css/login-stage.css); the orbit
 * is one requestAnimationFrame loop that moves six chips and stops when motion is off. The
 * reduced-motion preference and an animations switch leave a still, complete picture.
 */

export type FlowStep = { key: string; title: string; text: string };
export type FlowService = { key: string; label: string };

/** Motion is allowed unless the OS asks for less or animations are switched off on <html>. */
export function useMotionAllowed(): boolean {
    const [allowed, setAllowed] = useState(false);
    useEffect(() => {
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setAllowed(!query.matches && document.documentElement.dataset.animations !== 'false');
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    return allowed;
}

type Pt = { x: number; y: number };
const H = 560;
const MID = 280;

/** Fit a canvas of design height H into a box: height sets the scale, never above 1.25. */
function useFit(minWidth: number, stretch: boolean) {
    const ref = useRef<HTMLDivElement>(null);
    const [fit, setFit] = useState({ scale: 1, width: minWidth, top: 0, left: 0 });
    useLayoutEffect(() => {
        const box = ref.current;
        if (!box) return;
        const update = () => {
            const cw = box.clientWidth;
            const ch = box.clientHeight;
            let scale = Math.max(0.35, Math.min(ch / H, 1.25));
            let width = stretch ? cw / scale : minWidth;
            if (cw / scale < minWidth) {
                scale = cw / minWidth;
                width = minWidth;
            }
            setFit({ scale, width: Math.round(width), top: (ch - H * scale) / 2, left: stretch ? 0 : (cw - minWidth * scale) / 2 });
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(box);
        return () => observer.disconnect();
    }, [minWidth, stretch]);
    return { ref, fit };
}

function Caption({ x, y, width, align = 'left', step, tier }: { x: number; y: number; width: number; align?: 'left' | 'center'; step: FlowStep; tier: number }) {
    return (
        <div className={`lg-caption lg-tier-${tier} absolute ${align === 'center' ? 'text-center' : ''}`} style={{ left: x, top: y, width }}>
            <p className="lg-caption-title">{step.title}</p>
            <p className="lg-caption-text">{step.text}</p>
        </div>
    );
}

const findStep = (steps: FlowStep[], key: string) => steps.find((s) => s.key === key) ?? { key, title: key, text: '' };

// ── Left: the legal department, its teams and experts, top to bottom ──────────
// A 580 × 560 canvas: tier captions in a gutter on the left, the tree on the right.

const NET_W = 580;
const NET_ROOT: Pt = { x: 378, y: 72 };
const NET_TEAM_Y = 236;
const NET_TEAM_X = [214, 323, 432, 541];
/** One team per service line, drawn with that service's glyph. */
const NET_TEAMS = ['advisory', 'litigation', 'complaints', 'letters'] as const;
const NET_EXPERT_Y = 404;
const NET_EXPERT_SPREAD = [-34, 0, 34];
/** The expert whose matter continues to the case file: the last of the last team, nearest the file. */
const NET_SELECTED: Pt = { x: NET_TEAM_X[NET_TEAM_X.length - 1] + NET_EXPERT_SPREAD[NET_EXPERT_SPREAD.length - 1], y: NET_EXPERT_Y };

/** A 24-unit line glyph drawn at `size` px, centred on (x, y). */
function Glyph({ d, x, y, size, color, width = 1.8 }: { d: string; x: number; y: number; size: number; color: string; width?: number }) {
    const k = size / 24;
    return (
        <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${k})`}>
            <path d={d} fill="none" stroke={color} strokeWidth={width / k} strokeLinecap="round" strokeLinejoin="round" />
        </g>
    );
}

/** Vertical S-curve: leaves and arrives upright, the way an org chart reads. */
function drop(a: Pt, b: Pt): string {
    const mid = (a.y + b.y) / 2;
    return `M${a.x} ${a.y} C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`;
}

export function NetworkFlow({ steps }: { steps: FlowStep[] }) {
    const { ref, fit } = useFit(NET_W, false);
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const linkGradient = `lg-link-${uid}`;
    const rootGlow = `lg-root-${uid}`;

    const net = useMemo(() => {
        const edges: { d: string; tier: 0 | 1 | 2 }[] = [];
        const teams = NET_TEAM_X.map((x) => ({ x, y: NET_TEAM_Y }));
        const experts: Pt[] = [];
        teams.forEach((team) => {
            edges.push({ d: drop(NET_ROOT, team), tier: 0 });
            NET_EXPERT_SPREAD.forEach((dx, j) => {
                const expert = { x: team.x + dx, y: NET_EXPERT_Y + (j === 1 ? 26 : 0) };
                experts.push(expert);
                edges.push({ d: drop(team, expert), tier: 1 });
            });
        });
        return { edges, teams, experts };
    }, []);
    const root = NET_ROOT;

    return (
        <div ref={ref} className="relative h-full w-full" aria-hidden="true">
            <div className="lg-org absolute left-0 top-0" style={{ width: NET_W, height: H, transform: `translate(${fit.left}px, ${fit.top}px) scale(${fit.scale})`, transformOrigin: '0 0' }}>
                <svg viewBox={`0 0 ${NET_W} ${H}`} width={NET_W} height={H} className="absolute inset-0 overflow-visible">
                    <defs>
                        <linearGradient id={linkGradient} x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#ffb08a" stopOpacity="0.55" />
                            <stop offset="45%" stopColor="#93c5fd" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.15" />
                        </linearGradient>
                        <radialGradient id={rootGlow}>
                            <stop offset="0%" stopColor="#ffb08a" stopOpacity="0.9" />
                            <stop offset="100%" stopColor="#f76b3c" stopOpacity="0" />
                        </radialGradient>
                    </defs>

                    {/* Guides from each caption to its tier. */}
                    {[root.y, NET_TEAM_Y, NET_EXPERT_Y + 13].map((y) => (
                        <line key={y} x1={158} y1={y} x2={176} y2={y} className="lg-guide" />
                    ))}

                    {/* Links draw in once, then carry each request down — department, team, expert — one tier per second. */}
                    {net.edges.map((l, i) => (
                        <g key={i}>
                            <path d={l.d} pathLength={100} className={`lg-link lg-link-${l.tier}`} stroke={`url(#${linkGradient})`} />
                            <path d={l.d} pathLength={100} className={`lg-wave lg-wave-${l.tier}`} />
                        </g>
                    ))}

                    {/* Legal experts: a person each. */}
                    {net.experts.map((e, i) => (
                        <g key={`e${i}`} className="lg-node" style={{ animationDelay: `${0.55 + i * 0.03}s` }}>
                            <circle cx={e.x} cy={e.y} r={12} className="lg-hit lg-hit-1b" />
                            <circle cx={e.x} cy={e.y} r={9} fill="#16245e" stroke="#93c5fd" strokeOpacity={0.55} strokeWidth={1} />
                            <circle cx={e.x} cy={e.y - 2.6} r={2.6} fill="#e0ecff" />
                            <path d={`M${e.x - 4.6} ${e.y + 5.2}a4.6 4.2 0 0 1 9.2 0`} fill="#e0ecff" />
                        </g>
                    ))}

                    {/* The four teams, each marked with its service. */}
                    {net.teams.map((p, i) => (
                        <g key={`t${i}`} className="lg-node" style={{ animationDelay: `${0.35 + i * 0.06}s` }}>
                            <circle cx={p.x} cy={p.y} r={23} className="lg-hit lg-hit-1" />
                            <rect x={p.x - 15} y={p.y - 15} width={30} height={30} rx={8} fill="#1d3aa6" stroke="#93c5fd" strokeWidth={1.4} />
                            <Glyph d={SERVICE_ICONS[NET_TEAMS[i]]} x={p.x} y={p.y} size={17} color="#e0ecff" width={1.5} />
                        </g>
                    ))}

                    {/* The Legal Department: scales of justice. */}
                    <g className="lg-node">
                        <circle cx={root.x} cy={root.y} r={58} fill={`url(#${rootGlow})`} className="lg-root-glow" />
                        <circle cx={root.x} cy={root.y} r={32} className="lg-hit lg-hit-0" />
                        <circle cx={root.x} cy={root.y} r={25} fill="#f76b3c" />
                        <Glyph d={SERVICE_ICONS.litigation} x={root.x} y={root.y} size={26} color="#ffffff" width={1.9} />
                    </g>
                </svg>

                {/* What each tier is, in words, level with it. */}
                <Caption x={0} y={root.y - 26} width={150} step={findStep(steps, 'department')} tier={0} />
                <Caption x={0} y={NET_TEAM_Y - 26} width={150} step={findStep(steps, 'teams')} tier={1} />
                <Caption x={0} y={NET_EXPERT_Y - 13} width={150} step={findStep(steps, 'experts')} tier={2} />
                {/* The selected expert, marked, and the static anchor FlowBridge starts from. */}
                <div data-flow-out className="absolute h-px w-px" style={{ left: NET_SELECTED.x, top: NET_SELECTED.y }} />
                <svg className="absolute inset-0 overflow-visible" width={NET_W} height={H}>
                    <circle cx={NET_SELECTED.x} cy={NET_SELECTED.y} r={16} className="lg-plug-ring lg-selected-ring" />
                    <circle cx={NET_SELECTED.x} cy={NET_SELECTED.y} r={7} className="lg-plug-core" />
                </svg>
            </div>
        </div>
    );
}

// ── Centre: the legal file, with the legal department's services in orbit ───

const SERVICE_ICONS: Record<string, string> = {
    // A speech bubble with a check: legal advice given.
    advisory: 'M8 10h8m-8 4h5m-7 6 3-3h9a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3',
    // Scales of justice.
    litigation: 'M12 3v18m-7 0h14M5 7h14M5 7l-3 7a3 3 0 0 0 6 0L5 7Zm14 0-3 7a3 3 0 0 0 6 0l-3-7Z',
    // A flag raised on an issue.
    complaints: 'M5 21V4m0 0h11l-2 4 2 4H5',
    // An envelope.
    letters: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 0 9 6 9-6',
    // A calendar with a check: a scheduled court hearing.
    hearings: 'M8 3v3m8-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm4 9 2 2 4-4',
    reports: 'M4 20V10m6 10V4m6 16v-7m6 7H2',
};

const ORBIT_W = 480;
/** The file face is laid out at 280 × 176 and scaled up as a whole, so its contents stay in proportion. */
const CARD_FACE = { w: 280, h: 176 };
const CARD_SCALE = 420 / CARD_FACE.w;
const CARD = { w: Math.round(CARD_FACE.w * CARD_SCALE), h: Math.round(CARD_FACE.h * CARD_SCALE) };
const CARD_POS = { x: (ORBIT_W - CARD.w) / 2, y: MID - CARD.h / 2 };
const CARD_CENTER: Pt = { x: CARD_POS.x + CARD.w / 2, y: MID };
const ORBIT = { rx: 232, ry: 165 };

/** What the case file says; every string comes translated from the page. */
export type CaseFileLabels = {
    title: string;
    caseNo: string;
    court: string;
    plaintiff: string;
    defendant: string;
    versus: string;
    stages: [string, string, string, string];
    resolved: string;
};

export function CaseFileOrbit({ services, brandName, logo, labels, motion }: {
    services: FlowService[];
    brandName: string;
    logo: ReactNode;
    labels: CaseFileLabels;
    motion: boolean;
}) {
    const { ref, fit } = useFit(ORBIT_W, false);
    const chipRefs = useRef<(HTMLDivElement | null)[]>([]);

    // Services orbit the file in depth: behind it at the top of the ellipse, in front at the bottom.
    useEffect(() => {
        const place = (time: number) => {
            chipRefs.current.forEach((chip, i) => {
                if (!chip) return;
                const angle = (i / services.length) * Math.PI * 2 + time * 0.00018;
                const depth = (Math.sin(angle) + 1) / 2; // 0 back … 1 front
                const x = CARD_CENTER.x + Math.cos(angle) * ORBIT.rx;
                const y = CARD_CENTER.y + Math.sin(angle) * ORBIT.ry;
                chip.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(0.8 + depth * 0.28).toFixed(3)})`;
                chip.style.opacity = (0.4 + depth * 0.6).toFixed(3);
                chip.style.zIndex = depth > 0.5 ? '30' : '5';
            });
        };
        if (!motion) {
            place(0);
            return;
        }
        let frame = 0;
        const tick = (time: number) => {
            place(time);
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [motion, services.length]);

    // The file answers the cursor. Anywhere on the stage it leans gently toward it; over the file it
    // tilts fully under the pointer, lifts, the glare follows the pointer and the seal and stamp shift
    // in depth. Eased each frame, and restyled only while something is still moving.
    const cardRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const card = cardRef.current;
        if (!motion || !card) return;
        let targetX = 0, targetY = 0, targetLift = 0, tiltX = 0, tiltY = 0, lift = 0, frame = 0;
        const stage = card.closest('[data-login-stage]') ?? document.body;
        const onMove = (event: Event) => {
            const e = event as PointerEvent;
            const rect = card.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const over = e.clientX >= rect.left - 12 && e.clientX <= rect.right + 12 && e.clientY >= rect.top - 12 && e.clientY <= rect.bottom + 12;
            if (over) {
                targetX = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width / 2)));
                targetY = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height / 2)));
                targetLift = 1;
            } else {
                const reach = Math.max(window.innerWidth, 1) / 2;
                targetX = Math.max(-0.35, Math.min(0.35, (e.clientX - cx) / reach));
                targetY = Math.max(-0.35, Math.min(0.35, (e.clientY - cy) / (reach * 0.7)));
                targetLift = 0;
            }
        };
        const onLeave = () => { targetX = 0; targetY = 0; targetLift = 0; };
        const tick = () => {
            if (Math.abs(targetX - tiltX) > 0.001 || Math.abs(targetY - tiltY) > 0.001 || Math.abs(targetLift - lift) > 0.001) {
                tiltX += (targetX - tiltX) * 0.1;
                tiltY += (targetY - tiltY) * 0.1;
                lift += (targetLift - lift) * 0.12;
                card.style.setProperty('--lg-tilt-x', `${(-tiltY * 16).toFixed(2)}deg`);
                card.style.setProperty('--lg-tilt-y', `${(tiltX * 20).toFixed(2)}deg`);
                card.style.setProperty('--lg-glare-x', `${(50 + tiltX * 50).toFixed(1)}%`);
                card.style.setProperty('--lg-glare-y', `${(50 + tiltY * 50).toFixed(1)}%`);
                card.style.setProperty('--lg-lift', (1 + lift * 0.06).toFixed(4));
                card.style.setProperty('--lg-glare-o', (0.55 + lift * 0.45).toFixed(3));
                card.style.setProperty('--lg-px', tiltX.toFixed(3));
                card.style.setProperty('--lg-py', tiltY.toFixed(3));
            }
            frame = requestAnimationFrame(tick);
        };
        stage.addEventListener('pointermove', onMove);
        stage.addEventListener('pointerleave', onLeave);
        frame = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(frame);
            stage.removeEventListener('pointermove', onMove);
            stage.removeEventListener('pointerleave', onLeave);
        };
    }, [motion]);

    return (
        <div ref={ref} className="relative h-full w-full" aria-hidden="true">
            <div className="lg-org absolute left-0 top-0" style={{ width: ORBIT_W, height: H, transform: `translate(${fit.left}px, ${fit.top}px) scale(${fit.scale})`, transformOrigin: '0 0' }}>
                <svg viewBox={`0 0 ${ORBIT_W} ${H}`} width={ORBIT_W} height={H} className="absolute inset-0 overflow-visible">
                    <ellipse cx={CARD_CENTER.x} cy={CARD_CENTER.y} rx={ORBIT.rx} ry={ORBIT.ry} className="lg-orbit-track" />
                </svg>

                {/* Static anchor for FlowBridge: where the single line from the experts arrives. */}
                <div data-flow-in className="absolute h-px w-px" style={{ left: CARD_POS.x, top: MID }} />

                {/* The court case file: its stages light up in turn, then RESOLVED is stamped on it. */}
                <div className="lg-idc-float absolute z-20" style={{ left: CARD_POS.x, top: CARD_POS.y, width: CARD.w, height: CARD.h }}>
                    <div style={{ width: CARD_FACE.w, height: CARD_FACE.h, transform: `scale(${CARD_SCALE})`, transformOrigin: '0 0', perspective: '900px' }}>
                        <div ref={cardRef} className="lg-idc lg-case relative h-full w-full rounded-[14px] text-white">
                            {/* The folder's tab, with the file's owner. */}
                            <div className="lg-case-tab absolute -top-[13px] left-4 flex h-[14px] items-center gap-1 rounded-t-[7px] px-2.5 text-[7px] font-semibold uppercase tracking-[0.16em] text-white/80">
                                {labels.title}
                            </div>
                            <div className="relative h-full w-full overflow-hidden rounded-[14px] p-3.5">
                                <div className="lg-idc-glare pointer-events-none absolute inset-0" />

                                {/* Masthead: department, case number. */}
                                <div className="relative flex items-start justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center">{logo}</div>
                                        <div className="min-w-0 leading-tight">
                                            <p className="truncate text-[12.5px] font-bold">{brandName}</p>
                                            <p className="truncate text-[8.5px] text-white/60">{labels.court}</p>
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right leading-tight">
                                        <p className="text-[7.5px] uppercase tracking-[0.14em] text-white/55">{labels.caseNo}</p>
                                        <p className="font-mono text-[11px] font-semibold tracking-wide text-orange-200">LC-2026/0142</p>
                                    </div>
                                </div>

                                {/* The parties. */}
                                <div className="relative mt-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-lg bg-white/[0.07] px-2.5 py-1.5 ring-1 ring-white/10">
                                    <div className="min-w-0">
                                        <p className="text-[7.5px] uppercase tracking-[0.12em] text-white/55">{labels.plaintiff}</p>
                                        <div className="lg-idc-line mt-1 h-1.5 w-[82%] rounded-full" />
                                    </div>
                                    <span className="text-[10px] font-semibold italic text-orange-200/90">{labels.versus}</span>
                                    <div className="min-w-0">
                                        <p className="text-[7.5px] uppercase tracking-[0.12em] text-white/55">{labels.defendant}</p>
                                        <div className="lg-idc-line mt-1 h-1.5 w-[70%] rounded-full" />
                                    </div>
                                </div>

                                {/* Filed → Assigned → Hearing → Judgment, lighting in turn as the matter arrives. */}
                                <div className="relative mt-3 px-1">
                                    <div className="absolute left-[14px] right-[14px] top-[6px] h-[2px] rounded-full bg-white/15" />
                                    <div className="lg-case-progress absolute left-[14px] top-[6px] h-[2px] rounded-full bg-gradient-to-r from-orange-300 to-emerald-400" />
                                    <div className="relative flex justify-between">
                                        {labels.stages.map((stage, i) => (
                                            <div key={stage} className="flex w-14 flex-col items-center gap-1">
                                                <span className={`lg-case-dot lg-case-dot-${i} block h-3.5 w-3.5 rounded-full`} />
                                                <span className="text-center text-[8px] leading-tight text-white/70">{stage}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* The department's seal, bottom right. */}
                                <div className="lg-idc-px-1 absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-white/25">
                                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-white/60" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d={SERVICE_ICONS.litigation} />
                                    </svg>
                                </div>
                                <div className="absolute inset-x-0 bottom-0 h-1 bg-[linear-gradient(90deg,#f76b3c,#fbbf24,#34d399)]" />

                                {/* The rubber stamp: pressed on once judgment is reached. */}
                                <div className="lg-idc-px-2 pointer-events-none absolute bottom-5 left-[34%]">
                                    <div className="lg-case-stamp flex items-center gap-1 rounded-md border-[2.5px] border-emerald-400 px-2 py-0.5 text-[13px] font-extrabold uppercase tracking-[0.18em] text-emerald-300">
                                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.2} aria-hidden="true">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="m5 12.5 4.5 4.5L19 7.5" />
                                        </svg>
                                        {labels.resolved}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {services.map((service, i) => (
                    <div
                        key={service.key}
                        ref={(el) => { chipRefs.current[i] = el; }}
                        className="lg-orbit-chip absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#111c4d] px-3.5 py-2 text-[13px] font-medium text-white/90 shadow-[0_10px_26px_-10px_rgba(0,0,0,0.7)]"
                    >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10">
                            <svg className="h-3.5 w-3.5 text-orange-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d={SERVICE_ICONS[service.key] ?? SERVICE_ICONS.reports} />
                            </svg>
                        </span>
                        {service.label}
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * The single line from the selected expert (NetworkFlow) to the case file (CaseFileOrbit).
 * The two canvases sit in different columns and scale independently, so the line is drawn in the
 * row's own pixels between the two static anchors, re-measured whenever the row resizes. It carries
 * the same wave as the network: it leaves the expert as the matter arrives there.
 */
export function FlowBridge() {
    const ref = useRef<SVGSVGElement>(null);
    const [d, setD] = useState('');
    useLayoutEffect(() => {
        const svg = ref.current;
        const row = svg?.parentElement;
        if (!svg || !row) return;
        const measure = () => {
            const from = row.querySelector('[data-flow-out]')?.getBoundingClientRect();
            const to = row.querySelector('[data-flow-in]')?.getBoundingClientRect();
            const origin = row.getBoundingClientRect();
            if (!from || !to || (from.width === 0 && from.left === 0)) { setD(''); return; }
            const a = { x: from.left - origin.left, y: from.top - origin.top };
            const b = { x: to.left - origin.left, y: to.top - origin.top };
            const bend = Math.max(60, (b.x - a.x) * 0.55);
            setD(`M${a.x.toFixed(1)} ${a.y.toFixed(1)} C${(a.x + bend).toFixed(1)} ${a.y.toFixed(1)} ${(b.x - bend).toFixed(1)} ${b.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`);
        };
        // The canvases lay themselves out in a layout effect of their own; measure after them.
        const frame = requestAnimationFrame(measure);
        const observer = new ResizeObserver(() => requestAnimationFrame(measure));
        observer.observe(row);
        return () => { cancelAnimationFrame(frame); observer.disconnect(); };
    }, []);

    return (
        <svg ref={ref} className="lg-org pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible lg:block" aria-hidden="true">
            {d && (
                <>
                    <path d={d} pathLength={100} className="lg-link lg-link-3 lg-bridge" />
                    <path d={d} pathLength={100} className="lg-wave lg-wave-bridge" />
                </>
            )}
        </svg>
    );
}

/** Phones and tablets: the same journey as a left-to-right stepper that runs into the form. */
export function FlowStepper({ steps }: { steps: FlowStep[] }) {
    return (
        <div className="lg-stepper" aria-hidden="true">
            <div className="mx-auto flex max-w-md items-start justify-between">
                {steps.map((s, i) => (
                    <div key={s.key} className="relative flex w-16 flex-col items-center text-center">
                        {i < steps.length - 1 && <span className="lg-stepper-line absolute left-[calc(50%+18px)] top-[18px] h-px w-[calc(100%-36px)]" style={{ animationDelay: `${i * 0.5}s` }} />}
                        <span className="lg-stepper-dot relative flex h-9 w-9 items-center justify-center rounded-full" style={{ animationDelay: `${i * 0.5}s` }}>{i + 1}</span>
                        <span className="mt-1.5 text-[10px] leading-tight text-white/70">{s.title}</span>
                    </div>
                ))}
            </div>
            <div className="lg-stepper-drop mx-auto mt-3 h-7 w-px" />
        </div>
    );
}
