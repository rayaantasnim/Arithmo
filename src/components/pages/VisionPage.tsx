import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import MetricCounter from '../MetricCounter';
import type { PageId } from '../../types/navigation';

const BENCHMARKS = [
  {
    tier: 'Gemini 2.5 Pro',
    summary: 'Deepest multi-step synthesis & two-million-token reasoning',
    latency: '390 ms',
    barPct: 100,
    gradient: 'from-white via-cyan-300 to-indigo-400',
  },
  {
    tier: 'Gemini 2.5 Flash',
    summary: 'Balanced multimodal speed for real-time interactive worlds',
    latency: '240 ms',
    barPct: 84,
    gradient: 'from-cyan-300 via-blue-400 to-violet-400',
  },
  {
    tier: 'Gemini 2.5 Flash-Lite',
    summary: 'Ultra-low-latency streaming at massive global concurrency',
    latency: '135 ms',
    barPct: 68,
    gradient: 'from-violet-300 via-indigo-400 to-cyan-400',
  },
];

const ROADMAP_MILESTONES = [
  {
    era: '2024 · Foundation',
    title: 'Native multimodality unified from the first layer',
    body: 'Instead of stitching separate vision, audio, and language models together, Google AI Studio launched on a single natively multimodal foundation capable of reasoning across modalities simultaneously.',
  },
  {
    era: '2025 · Horizon Expansion',
    title: 'Two-million-token active creative memory',
    body: 'Long-context architecture unlocked full-film analysis, multi-hour audio indexing, and sprawling multi-document synthesis without lossy chunking or retrieval blind spots.',
  },
  {
    era: '2026 · Fluid Studio',
    title: 'Sub-second perceptual loops & spatial intelligence',
    body: 'Real-time streaming and spatial geometry understanding transformed AI Studio from a static prompt box into a living creative instrument for motion, sound, and interactive 3D canvases.',
  },
  {
    era: 'Beyond · Autonomous Worlds',
    title: 'Persistent collaborative intelligence everywhere',
    body: 'Looking ahead, Gemini models will power continuous, context-aware environments that adapt organically across devices, sensors, and global creative teams.',
  },
];

function GlobalScaleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let t = 0;

    // Stylized global edge hub coordinates (normalized)
    const hubs = [
      { x: 0.18, y: 0.38 },
      { x: 0.26, y: 0.44 },
      { x: 0.32, y: 0.68 },
      { x: 0.48, y: 0.34 },
      { x: 0.53, y: 0.42 },
      { x: 0.56, y: 0.62 },
      { x: 0.72, y: 0.4 },
      { x: 0.81, y: 0.42 },
      { x: 0.86, y: 0.72 },
    ];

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

      // Subtle latitude / longitude grid arcs
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (h / 6) * i);
        ctx.lineTo(w, (h / 6) * i);
        ctx.stroke();
      }

      // Connect nearby edge hubs with curved light arcs
      for (let i = 0; i < hubs.length - 1; i++) {
        const a = hubs[i];
        const b = hubs[i + 1];
        const ax = a.x * w;
        const ay = a.y * h;
        const bx = b.x * w;
        const by = b.y * h;

        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo((ax + bx) * 0.5, Math.min(ay, by) - 42, bx, by);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Moving signal pulse
        const p = (t * 0.4 + i * 0.21) % 1;
        const inv = 1 - p;
        const cx = (ax + bx) * 0.5;
        const cy = Math.min(ay, by) - 42;
        const px = inv * inv * ax + 2 * inv * p * cx + p * p * bx;
        const py = inv * inv * ay + 2 * inv * p * cy + p * p * by;

        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#22D3EE';
        ctx.fill();
      }

      // Hub nodes
      hubs.forEach((hub, idx) => {
        const x = hub.x * w;
        const y = hub.y * h;
        const pulse = (Math.sin(t * 2.2 + idx) * 0.5 + 0.5) * 10 + 8;

        const g = ctx.createRadialGradient(x, y, 0, x, y, pulse);
        g.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
        g.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        t += 0.02;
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
      className="h-60 w-full sm:h-72"
      aria-label="Global edge intelligence network visualization"
    />
  );
}

export default function VisionPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-24 px-4 sm:px-6 lg:px-8">
        {/* Parallax Editorial Hero */}
        <motion.div ref={heroRef} style={{ y: titleY }} className="max-w-4xl">
          <p className="text-sm font-medium tracking-wide text-cyan-300">
            Architecture &amp; Vision
          </p>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-white [text-wrap:balance] sm:text-7xl lg:text-8xl">
            Designed for the{' '}
            <span className="bg-gradient-to-r from-white via-cyan-200 to-violet-400 bg-clip-text text-transparent">
              next decade of creation.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            We believe generative intelligence should disappear into the creative flow—fast
            enough to feel tactile, broad enough to hold an entire world in memory, and
            dependable enough to carry ideas from first spark to global scale.
          </p>
        </motion.div>

        {/* Speed & Scale Benchmarks */}
        <section className="rounded-3xl border border-white/15 border-t-white/25 bg-zinc-950/60 p-8 backdrop-blur-xl shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-cyan-300">Speed &amp; Scale</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Engineered for sub-second creative flow.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                Every tier of the Gemini 2.5 family is tuned on custom TPU infrastructure to
                balance Frontier reasoning depth with instantaneous perceptual latency.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-6">
                <div>
                  <div className="font-display text-3xl font-semibold text-white">
                    <MetricCounter target={99} suffix=".99%" />
                  </div>
                  <div className="mt-1 text-xs text-zinc-400">Global availability SLA</div>
                </div>
                <div>
                  <div className="font-display text-3xl font-semibold text-cyan-300">
                    <MetricCounter target={42} suffix="+" />
                  </div>
                  <div className="mt-1 text-xs text-zinc-400">Edge inference regions</div>
                </div>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-7">
              {BENCHMARKS.map((item, idx) => (
                <motion.div
                  key={item.tier}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="rounded-2xl border border-white/10 bg-black/70 p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-display text-lg font-semibold text-white">
                        {item.tier}
                      </div>
                      <div className="text-xs text-zinc-400">{item.summary}</div>
                    </div>
                    <div className="font-mono text-sm font-medium text-cyan-300 tabular-nums shrink-0">
                      {item.latency}
                    </div>
                  </div>
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.barPct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full bg-gradient-to-r ${item.gradient}`}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Global Edge Network Showcase */}
        <section className="overflow-hidden rounded-3xl border border-white/15 border-t-white/25 bg-zinc-950/60 p-8 backdrop-blur-xl sm:p-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-violet-300">Planetary Backbone</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Distributed edge routing across six continents.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-all hover:bg-cyan-50 self-start whitespace-nowrap shrink-0"
            >
              <span>Test in Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-8 rounded-2xl border border-white/10 bg-black/75 p-3">
            <GlobalScaleCanvas />
          </div>
        </section>

        {/* Glowing Timeline Roadmap */}
        <section>
          <div className="mb-12 max-w-2xl">
            <p className="text-sm font-medium text-cyan-300">Evolution Roadmap</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              From unified foundation to autonomous creative worlds.
            </h2>
          </div>

          <div className="relative space-y-8 before:absolute before:left-[11px] before:top-2 before:h-[calc(100%-16px)] before:w-px before:bg-gradient-to-b before:from-cyan-400 before:via-indigo-500 before:to-transparent">
            {ROADMAP_MILESTONES.map((step, idx) => (
              <motion.div
                key={step.era}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="relative pl-10"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-cyan-400/50 bg-black shadow-[0_0_20px_rgba(34,211,238,0.55)]"
                >
                  <span className="h-2 w-2 rounded-full bg-cyan-300" />
                </span>

                <div className="rounded-3xl border border-white/10 border-t-white/20 bg-zinc-950/60 p-6 backdrop-blur-xl sm:p-8">
                  <p className="text-xs font-medium text-cyan-300">{step.era}</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {step.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
