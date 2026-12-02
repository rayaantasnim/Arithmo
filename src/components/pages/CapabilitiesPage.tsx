import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Eye, Layers, Radio, Sparkles, Waves } from 'lucide-react';
import MetricCounter from '../MetricCounter';
import type { PageId } from '../../types/navigation';

interface CapabilitiesPageProps {
  onNavigate: (page: PageId) => void;
}

function ObsidianGlassModule({
  className = '',
  glow = 'rgba(34, 211, 238, 0.16)',
  children,
}: {
  className?: string;
  glow?: string;
  children: ReactNode;
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative overflow-hidden rounded-3xl border border-white/10 border-t-white/25 bg-zinc-950/60 p-7 backdrop-blur-xl shadow-[0_28px_80px_rgba(0,0,0,0.85)] transition-colors hover:border-white/20 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full opacity-70 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(circle, ${glow}, transparent 70%)` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(460px circle at ${spot.x}% ${spot.y}%, rgba(34, 211, 238, 0.12), rgba(168, 85, 247, 0.05) 45%, transparent 75%)`,
        }}
      />
      <div className="relative z-10 flex h-full flex-col justify-between">{children}</div>
    </motion.div>
  );
}

function SpectralAuraCanvas({ mode }: { mode: 'sight' | 'sound' | 'motion' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let t = 0;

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
      ctx.clearRect(0, 0, w, h);

      const bars = 48;
      const step = w / bars;
      const freqMult = mode === 'sound' ? 0.42 : mode === 'motion' ? 0.25 : 0.16;

      for (let i = 0; i < bars; i++) {
        const x = i * step + step * 0.5;
        const norm = i / bars;
        const amp =
          (Math.sin(i * freqMult + t * 2.2) * 0.5 + 0.5) *
          Math.sin(norm * Math.PI) *
          (h * 0.68);
        const barH = Math.max(8, amp);

        const grad = ctx.createLinearGradient(x, h * 0.5 - barH * 0.5, x, h * 0.5 + barH * 0.5);
        grad.addColorStop(0, mode === 'sound' ? '#C084FC' : '#22D3EE');
        grad.addColorStop(0.5, '#6366F1');
        grad.addColorStop(1, mode === 'motion' ? '#38BDF8' : '#A855F7');

        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(2, step * 0.42);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, h * 0.5 - barH * 0.5);
        ctx.lineTo(x, h * 0.5 + barH * 0.5);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        t += 0.03;
        frameId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      className="h-40 w-full"
      aria-label="Live spectral frequency wave visualizer"
    />
  );
}

function SpatialPrismCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let t = 0;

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
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // Flowing concentric spatial perspective grids
      for (let i = 0; i < 9; i++) {
        const phase = ((t * 0.35 + i / 9) % 1);
        const scale = 0.2 + phase * 0.9;
        const alpha = (1 - phase) * 0.65;
        const rx = w * 0.42 * scale;
        const ry = h * 0.38 * scale;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(t * 0.5 + i * 0.2) * 0.14);
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(34, 211, 238, ${alpha})`
            : `rgba(129, 140, 248, ${alpha})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(-rx, -ry, rx * 2, ry * 2, 24 * scale);
        ctx.stroke();
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        t += 0.018;
        frameId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="h-44 w-full"
      aria-label="Spatial perspective depth visualizer"
    />
  );
}

export default function CapabilitiesPage({ onNavigate }: CapabilitiesPageProps) {
  const [waveMode, setWaveMode] = useState<'sight' | 'sound' | 'motion'>('sight');

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Page Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          <p className="text-sm font-medium tracking-wide text-cyan-300">
            Core Capabilities
          </p>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-white [text-wrap:balance] sm:text-7xl">
            Intelligence without{' '}
            <span className="bg-gradient-to-r from-white via-cyan-200 to-indigo-400 bg-clip-text text-transparent">
              sensory walls.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Every Gemini model inside Google AI Studio operates natively across visual
            streams, acoustic harmonics, spatial geometry, and long-horizon memory—giving
            creators a unified canvas where modalities reinforce one another.
          </p>
        </motion.div>

        {/* Interactive Visual Bento Modules (Zero Code / Terminals) */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Module 01: Spectral Frequency Synthesis */}
          <ObsidianGlassModule className="lg:col-span-7" glow="rgba(34, 211, 238, 0.22)">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-cyan-300">
                  <Waves className="h-5 w-5" />
                </div>

                <div
                  role="tablist"
                  aria-label="Spectral stream mode"
                  className="inline-flex gap-1 rounded-full border border-white/15 bg-black/70 p-1"
                >
                  {(['sight', 'sound', 'motion'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="tab"
                      aria-selected={waveMode === m}
                      onClick={() => setWaveMode(m)}
                      className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                        waveMode === m ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                01. Real-Time Multimodal Resonance
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                Inspect live audio cadence, emotional inflection, and temporal video rhythm
                in parallel. Models reason over raw sensory waves rather than flattened text
                summaries.
              </p>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/75 p-4">
              <SpectralAuraCanvas mode={waveMode} />
            </div>
          </ObsidianGlassModule>

          {/* Module 02: Spatial & Geometric Understanding */}
          <ObsidianGlassModule className="lg:col-span-5" glow="rgba(99, 102, 241, 0.24)">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-indigo-300">
                <Eye className="h-5 w-5" />
              </div>
              <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                02. Spatial &amp; Depth Perception
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                Understand layout hierarchy, architectural schematics, and 3D scene
                relationships directly from high-resolution imagery and continuous video.
              </p>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/75 p-2">
              <SpatialPrismCanvas />
            </div>
          </ObsidianGlassModule>

          {/* Module 03: Two-Million Token Horizon */}
          <ObsidianGlassModule className="lg:col-span-4" glow="rgba(168, 85, 247, 0.22)">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-violet-300">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-white">
                03. Long-Horizon Memory
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                Keep entire creative universes, feature-length films, and multi-year
                research archives active in one coherent session.
              </p>
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <div className="font-display text-4xl font-semibold tracking-tight text-white">
                <MetricCounter target={2} suffix="M" />
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Simultaneous context tokens per session
              </p>
            </div>
          </ObsidianGlassModule>

          {/* Module 04: Streaming Thought Synthesis */}
          <ObsidianGlassModule className="lg:col-span-4" glow="rgba(34, 211, 238, 0.2)">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-cyan-300">
                <Radio className="h-5 w-5" />
              </div>
              <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-white">
                04. Fluid Live Streaming
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                Sub-second perceptual response cycles designed for interactive canvases,
                conversational voice interfaces, and real-time collaborative media.
              </p>
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <div className="font-display text-4xl font-semibold tracking-tight text-cyan-300">
                <MetricCounter target={240} suffix=" ms" />
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Median time to first creative signal
              </p>
            </div>
          </ObsidianGlassModule>

          {/* Module 05: Grounded Truth & Precision */}
          <ObsidianGlassModule className="lg:col-span-4" glow="rgba(129, 140, 248, 0.22)">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-indigo-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-white">
                05. Verified Grounding
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                Anchor creative synthesis to live world knowledge and deterministic rules so
                every output stays accurate, cited, and production-dependable.
              </p>
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-all hover:bg-cyan-50"
              >
                <span>Experience in Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </ObsidianGlassModule>
        </div>
      </div>
    </div>
  );
}
