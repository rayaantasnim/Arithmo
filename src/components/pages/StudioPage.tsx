import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import MetricCounter from '../MetricCounter';
import type { PageId } from '../../types/navigation';

type VisualMode = 'vision' | 'motion' | 'synthesis' | 'neural';
type Intensity = 'subtle' | 'balanced' | 'kinetic';

interface ModeInfo {
  id: VisualMode;
  label: string;
  headline: string;
  story: string;
  highlights: string[];
  metricValue: number;
  metricSuffix: string;
  metricLabel: string;
}

const MODE_DATA: Record<VisualMode, ModeInfo> = {
  vision: {
    id: 'vision',
    label: 'Vision',
    headline: 'Chromatic spatial refraction across every pixel and frame.',
    story:
      'In Vision mode, the model perceives composition, lighting, depth cues, and fine geometric detail simultaneously—transforming raw visual scenes into structured spatial understanding.',
    highlights: [
      'Direct high-resolution frame interpretation without downscaling loss',
      'Coherent object, diagram, and architectural relationship mapping',
      'Instant cross-referencing across thousands of visual artifacts',
    ],
    metricValue: 258,
    metricSuffix: ' tok/frame',
    metricLabel: 'High-density visual encoding resolution',
  },
  motion: {
    id: 'motion',
    label: 'Motion',
    headline: 'Continuous temporal ribbons tracking velocity, causality, and rhythm.',
    story:
      'In Motion mode, time becomes a first-class creative dimension. Analyze two-hour video sequences, track subtle kinematic transitions, and synchronize audio-visual beats fluidly.',
    highlights: [
      'Frame-accurate event localization across long-form video timelines',
      'Fluid trajectory comprehension across multi-camera sequences',
      'Real-time temporal storytelling and pacing synthesis',
    ],
    metricValue: 120,
    metricSuffix: ' min',
    metricLabel: 'Continuous video context per session',
  },
  synthesis: {
    id: 'synthesis',
    label: 'Synthesis',
    headline: 'Harmonic interference blending sound, language, and visual atmosphere.',
    story:
      'In Synthesis mode, disparate creative signals converge into one generative field—translating mood boards, acoustic textures, and narrative direction into cohesive experiences.',
    highlights: [
      'Cross-sensory concept translation between imagery and sound',
      'Expressive tone and stylistic consistency across long narratives',
      'Zero-latency iterative refinement for live creative direction',
    ],
    metricValue: 4,
    metricSuffix: ' streams',
    metricLabel: 'Simultaneous sensory modalities fused',
  },
  neural: {
    id: 'neural',
    label: 'Neural',
    headline: 'Self-organizing synaptic constellations adapting reasoning depth dynamically.',
    story:
      'In Neural mode, adaptive compute allocates deeper multi-step deliberation when a problem demands rigor, while gliding at sub-second speed for fluid real-time interaction.',
    highlights: [
      'Dynamic reasoning depth scaled automatically to task complexity',
      'Verified factual grounding anchored to live world context',
      'Deterministic structural reliability for production experiences',
    ],
    metricValue: 99,
    metricSuffix: '.8%',
    metricLabel: 'Structural consistency on complex reasoning',
  },
};

function StudioCanvas({
  mode,
  intensity,
  burstCount,
}: {
  mode: VisualMode;
  intensity: Intensity;
  burstCount: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const burstRef = useRef(0);

  useEffect(() => {
    if (burstCount > 0) burstRef.current = 1.0;
  }, [burstCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let t = 0;

    const speedMult = intensity === 'subtle' ? 0.55 : intensity === 'kinetic' ? 1.65 : 1.0;

    // Pre-generate particles for Motion & Neural modes
    const count = 90;
    const particles = Array.from({ length: count }, (_, i) => ({
      x: ((i * 0.6180339887) % 1),
      y: ((i * 0.3819660113) % 1),
      vx: Math.cos(i * 1.7) * 0.0018,
      vy: Math.sin(i * 2.3) * 0.0018,
      phase: i * 0.45,
      size: 1.5 + (i % 4) * 0.85,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const px = pointerRef.current.x * w;
      const py = pointerRef.current.y * h;

      burstRef.current *= 0.94;
      const burst = burstRef.current;

      // Subtle persistence trail for Motion mode, crisp clear for others
      if (mode === 'motion') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.clearRect(0, 0, w, h);
      }

      // Ambient pointer bloom
      const ambient = ctx.createRadialGradient(px, py, 0, px, py, Math.max(w, h) * (0.35 + burst * 0.25));
      ambient.addColorStop(0, mode === 'neural' ? 'rgba(168, 85, 247, 0.26)' : 'rgba(34, 211, 238, 0.22)');
      ambient.addColorStop(0.5, 'rgba(79, 70, 229, 0.12)');
      ambient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, w, h);

      if (mode === 'vision') {
        // Chromatic optical refraction rings & prism caustics
        const cx = w * 0.5 + (pointerRef.current.x - 0.5) * 90;
        const cy = h * 0.5 + (pointerRef.current.y - 0.5) * 60;
        for (let i = 0; i < 12; i++) {
          const angle = t * 0.45 * speedMult + (i / 12) * Math.PI * 2;
          const ox = cx + Math.cos(angle) * (46 + burst * 45);
          const oy = cy + Math.sin(angle) * (28 + burst * 30);
          const radius = 90 + Math.sin(t + i) * 28 + burst * 35;

          const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
          grad.addColorStop(0, i % 3 === 0 ? 'rgba(34,211,238,0.16)' : i % 3 === 1 ? 'rgba(99,102,241,0.14)' : 'rgba(192,132,252,0.14)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ox, oy, radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = i % 2 === 0 ? 'rgba(34,211,238,0.38)' : 'rgba(192,132,252,0.34)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, radius * 1.4, radius * 0.62, angle * 0.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (mode === 'motion') {
        // Flowing kinetic fluid stream particles
        particles.forEach((p, idx) => {
          const nx = p.x * w;
          const ny = p.y * h;
          const flowAngle =
            Math.sin(p.x * 5.2 + t * 0.8 * speedMult) * Math.PI +
            Math.cos(p.y * 4.4 - t * 0.6 * speedMult) * 1.4;

          const dx = px - nx;
          const dy = py - ny;
          const dist = Math.hypot(dx, dy) + 1;
          const attract = dist < 220 ? (1 - dist / 220) * 0.004 : 0;

          p.x += (Math.cos(flowAngle) * 0.0028 * speedMult) + (dx / dist) * attract;
          p.y += (Math.sin(flowAngle) * 0.0028 * speedMult) + (dy / dist) * attract;

          if (p.x < 0) p.x += 1;
          if (p.x > 1) p.x -= 1;
          if (p.y < 0) p.y += 1;
          if (p.y > 1) p.y -= 1;

          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.size + burst * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = idx % 2 === 0 ? '#22D3EE' : '#A855F7';
          ctx.fill();
        });
      } else if (mode === 'synthesis') {
        // Multi-band harmonic interference aurora
        for (let band = 0; band < 7; band++) {
          ctx.beginPath();
          const grad = ctx.createLinearGradient(0, 0, w, 0);
          grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
          grad.addColorStop(0.25, '#22D3EE');
          grad.addColorStop(0.55, '#6366F1');
          grad.addColorStop(0.8, '#C084FC');
          grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = band === 0 ? 2.6 : 1.3;
          ctx.globalAlpha = band === 0 ? 0.95 : 0.45 - band * 0.04;

          for (let x = 0; x <= w; x += 6) {
            const dFocus = Math.exp(-Math.pow((x - px) / 210, 2));
            const amp = (38 + dFocus * 45 + burst * 38) * Math.sin((x / w) * Math.PI);
            const y =
              h * 0.5 +
              Math.sin(x * (0.012 + band * 0.002) + t * speedMult * (1.1 + band * 0.15)) * amp +
              Math.cos(x * 0.028 - t * 0.9 + band) * 16;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        // Neural constellation network with cursor gravity & firing synapses
        const pts = particles.slice(0, 44);
        pts.forEach((p) => {
          p.x += p.vx * speedMult;
          p.y += p.vy * speedMult;
          if (p.x < 0.05 || p.x > 0.95) p.vx *= -1;
          if (p.y < 0.08 || p.y > 0.92) p.vy *= -1;
        });

        for (let i = 0; i < pts.length; i++) {
          const ax = pts[i].x * w;
          const ay = pts[i].y * h;

          for (let j = i + 1; j < pts.length; j++) {
            const bx = pts[j].x * w;
            const by = pts[j].y * h;
            const dist = Math.hypot(ax - bx, ay - by);
            if (dist < 135) {
              const alpha = (1 - dist / 135) * (0.45 + burst * 0.4);
              ctx.strokeStyle =
                (i + j) % 2 === 0
                  ? `rgba(34, 211, 238, ${alpha})`
                  : `rgba(168, 85, 247, ${alpha})`;
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }
          }

          const pDist = Math.hypot(ax - px, ay - py);
          const nearCursor = pDist < 170;
          ctx.beginPath();
          ctx.arc(ax, ay, nearCursor ? 4.2 : 2.5, 0, Math.PI * 2);
          ctx.fillStyle = nearCursor ? '#22D3EE' : '#FFFFFF';
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        t += 0.022;
        frameId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
    };
  }, [mode, intensity]);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / Math.max(1, rect.width),
          y: (e.clientY - rect.top) / Math.max(1, rect.height),
          active: true,
        };
      }}
      onClick={() => {
        burstRef.current = 1.0;
      }}
      className="h-[360px] w-full cursor-crosshair sm:h-[440px]"
      aria-label={`Interactive ${mode} generative canvas`}
    />
  );
}

export default function StudioPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [activeMode, setActiveMode] = useState<VisualMode>('vision');
  const [intensity, setIntensity] = useState<Intensity>('balanced');
  const [burstCount, setBurstCount] = useState(0);

  const info = MODE_DATA[activeMode];

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-3xl">
            <p className="text-sm font-medium tracking-wide text-cyan-300">
              Studio Showcase
            </p>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-white [text-wrap:balance] sm:text-7xl">
              Sculpt live{' '}
              <span className="bg-gradient-to-r from-white via-cyan-200 to-violet-400 bg-clip-text text-transparent">
                generative fields.
              </span>
            </h1>
          </div>

          {/* Interactive Mode Switcher Pill */}
          <div
            role="tablist"
            aria-label="Studio visual modes"
            className="inline-flex flex-wrap gap-1 rounded-full border border-white/15 bg-zinc-950/75 p-1.5 backdrop-blur-xl shrink-0"
          >
            {(Object.keys(MODE_DATA) as VisualMode[]).map((key) => {
              const active = activeMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveMode(key)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    active
                      ? 'bg-white text-black shadow-[0_0_22px_rgba(255,255,255,0.3)]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {MODE_DATA[key].label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Main Interactive Gallery Viewport */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 overflow-hidden rounded-3xl border border-white/15 border-t-white/30 bg-zinc-950/65 backdrop-blur-2xl shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
        >
          {/* Gallery Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">Field Energy</span>
              <div className="inline-flex gap-1 rounded-full border border-white/10 bg-black/70 p-1">
                {(['subtle', 'balanced', 'kinetic'] as Intensity[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setIntensity(lvl)}
                    className={`rounded-full px-3 py-1 text-xs capitalize transition-colors whitespace-nowrap shrink-0 ${
                      intensity === lvl
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBurstCount((c) => c + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black shadow-[0_0_24px_rgba(255,255,255,0.28)] transition-all hover:bg-cyan-50 active:scale-[0.97] whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Emit Resonance Pulse</span>
            </button>
          </div>

          {/* Live Generative Canvas Stage */}
          <div className="relative bg-black/80">
            <StudioCanvas mode={activeMode} intensity={intensity} burstCount={burstCount} />
            <div className="pointer-events-none absolute bottom-4 left-6 text-xs text-zinc-400">
              Move cursor or click canvas to perturb the {info.label.toLowerCase()} field
            </div>
          </div>

          {/* Rich Explanatory Storytelling Below Visualizer */}
          <div className="grid grid-cols-1 gap-8 border-t border-white/10 p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-cyan-300">{info.label} Mode</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-4xl">
                {info.headline}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-zinc-300">{info.story}</p>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <ul className="space-y-3 text-sm text-zinc-300">
                {info.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-end justify-between border-t border-white/10 pt-5">
                <div>
                  <div className="font-display text-3xl font-semibold text-white">
                    <MetricCounter
                      key={info.id}
                      target={info.metricValue}
                      suffix={info.metricSuffix}
                    />
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{info.metricLabel}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('vision')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 transition-colors hover:text-white whitespace-nowrap shrink-0"
                >
                  <span>Explore Vision</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
