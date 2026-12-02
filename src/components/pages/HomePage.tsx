import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Compass, Layers, Sparkles } from 'lucide-react';
import LiquidLightField3D from '../LiquidLightField3D';
import MetricCounter from '../MetricCounter';
import type { PageId } from '../../types/navigation';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

function ChapterWaveCanvas() {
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

      const mid = h * 0.5;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
        grad.addColorStop(0.3, i % 2 === 0 ? '#22D3EE' : '#818CF8');
        grad.addColorStop(0.7, '#A855F7');
        grad.addColorStop(1, 'rgba(168, 85, 247, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = i === 0 ? 2.5 : 1.25;
        ctx.globalAlpha = i === 0 ? 0.95 : 0.48 - i * 0.08;

        for (let x = 0; x <= w; x += 6) {
          const envelope = Math.sin((x / w) * Math.PI);
          const y =
            mid +
            Math.sin(x * 0.016 + t * (1 + i * 0.2) + i) * 36 * envelope +
            Math.cos(x * 0.031 - t * 0.8 + i * 0.7) * 14 * envelope;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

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
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="h-56 w-full sm:h-64"
      aria-label="Animated harmonic frequency waves"
    />
  );
}

function ChapterOrbitalCanvas() {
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
      const maxR = Math.min(w, h) * 0.42;

      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
      glow.addColorStop(0, 'rgba(34, 211, 238, 0.24)');
      glow.addColorStop(0.45, 'rgba(79, 70, 229, 0.14)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx.fill();

      for (let ring = 1; ring <= 4; ring++) {
        const rx = maxR * (ring / 4) * (0.94 + Math.sin(t + ring) * 0.04);
        const ry = rx * 0.52;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.15 * (ring % 2 === 0 ? 1 : -1) + ring * 0.35);

        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle =
          ring % 2 === 0 ? 'rgba(34, 211, 238, 0.45)' : 'rgba(168, 85, 247, 0.4)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Orbiting luminous node
        const angle = t * (0.8 - ring * 0.1) + ring * 1.4;
        const nx = Math.cos(angle) * rx;
        const ny = Math.sin(angle) * ry;
        ctx.beginPath();
        ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        ctx.restore();
      }

      if (!prefersReducedMotion) {
        t += 0.016;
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
      className="h-56 w-full sm:h-64"
      aria-label="Animated long-context memory orbital visualizer"
    />
  );
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const heroRef = useRef<HTMLElement>(null);
  const chapter1Ref = useRef<HTMLDivElement>(null);
  const chapter2Ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const headlineY = useTransform(heroScroll, [0, 1], [0, 80]);
  const headlineOpacity = useTransform(heroScroll, [0, 0.72], [1, 0.15]);
  const fieldScale = useTransform(heroScroll, [0, 1], [1, 1.12]);

  const { scrollYProgress: ch1Scroll } = useScroll({
    target: chapter1Ref,
    offset: ['start end', 'end start'],
  });
  const ch1Scale = useTransform(ch1Scroll, [0, 0.45, 1], [0.94, 1, 0.98]);

  const { scrollYProgress: ch2Scroll } = useScroll({
    target: chapter2Ref,
    offset: ['start end', 'end start'],
  });
  const ch2Scale = useTransform(ch2Scroll, [0, 0.45, 1], [0.94, 1, 0.98]);

  return (
    <div>
      {/* Full-Screen 3D Liquid-Light Hero */}
      <section
        ref={heroRef}
        className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden pt-16 pb-12 sm:pt-20 sm:pb-16"
      >
        <motion.div
          style={{ scale: fieldScale }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[540px] w-[920px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.2),rgba(79,70,229,0.16)_42%,rgba(168,85,247,0.1)_65%,transparent_80%)] blur-3xl"
          />
          <LiquidLightField3D />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black via-black/75 to-transparent"
          />
        </motion.div>

        <motion.div
          style={{ y: headlineY, opacity: headlineOpacity }}
          className="relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-col items-center px-4 text-center sm:px-6 lg:px-8"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 text-sm font-medium tracking-wide text-cyan-300/95"
          >
            Google AI Studio · Creative Intelligence Platform
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display max-w-5xl text-5xl font-semibold leading-[0.94] tracking-[-0.04em] text-white [text-wrap:balance] sm:text-7xl lg:text-8xl"
          >
            Build with{' '}
            <span className="bg-gradient-to-r from-white via-cyan-200 to-indigo-400 bg-clip-text text-transparent">
              liquid intelligence.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg"
          >
            Shape vision, motion, sound, and deep reasoning inside a frictionless dark-glass
            canvas built for modern creators and teams.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black shadow-[0_0_32px_rgba(255,255,255,0.28),0_0_54px_rgba(34,211,238,0.26)] transition-all duration-200 hover:bg-cyan-50 hover:shadow-[0_0_46px_rgba(34,211,238,0.5)] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>Enter Studio Showcase</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('capabilities')}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 border-t-white/35 bg-zinc-950/60 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-xl transition-all duration-200 hover:border-white/35 hover:bg-zinc-900/70 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>Explore Capabilities</span>
            </button>
          </motion.div>
        </motion.div>

        {/* Animated Social Proof Metrics Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto mt-14 w-full max-w-6xl px-4 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-2 gap-6 border-t border-white/15 pt-6 sm:grid-cols-4">
            <div className="space-y-1">
              <div className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                <MetricCounter target={2000000} />
              </div>
              <div className="text-xs text-zinc-400">Active context tokens</div>
            </div>
            <div className="space-y-1">
              <div className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                <MetricCounter target={240} suffix=" ms" />
              </div>
              <div className="text-xs text-zinc-400">Median response start</div>
            </div>
            <div className="space-y-1">
              <div className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                <MetricCounter target={4} />
              </div>
              <div className="text-xs text-zinc-400">Unified sensory streams</div>
            </div>
            <div className="space-y-1">
              <div className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                <MetricCounter target={42} suffix="+" />
              </div>
              <div className="text-xs text-zinc-400">Global edge regions</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Scroll-Choreographed Story Chapters */}
      <section className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6 lg:px-8">
          {/* Chapter I */}
          <motion.div
            ref={chapter1Ref}
            style={{ scale: ch1Scale }}
            className="relative overflow-hidden rounded-3xl border border-white/15 border-t-white/25 bg-zinc-950/60 p-8 backdrop-blur-xl shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.18),rgba(79,70,229,0.12)_55%,transparent_75%)] blur-3xl"
            />
            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-sm font-medium text-cyan-300">01. Sensory Convergence</p>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.02] tracking-[-0.03em] text-white [text-wrap:balance] sm:text-5xl">
                  Sight, sound, and motion processed as one thought.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-300">
                  Traditional tools splice media into disconnected pipelines. Google AI
                  Studio interprets visual frames, ambient acoustics, and natural language
                  simultaneously so nuance is never lost in translation.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('capabilities')}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-cyan-300 transition-colors hover:text-white"
                >
                  <span>Inspect multimodal depth</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/75 p-4 lg:col-span-6">
                <ChapterWaveCanvas />
              </div>
            </div>
          </motion.div>

          {/* Chapter II */}
          <motion.div
            ref={chapter2Ref}
            style={{ scale: ch2Scale }}
            className="relative overflow-hidden rounded-3xl border border-white/15 border-t-white/25 bg-zinc-950/60 p-8 backdrop-blur-xl shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.2),rgba(34,211,238,0.1)_55%,transparent_75%)] blur-3xl"
            />
            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="order-2 overflow-hidden rounded-2xl border border-white/10 bg-black/75 p-4 lg:order-1 lg:col-span-6">
                <ChapterOrbitalCanvas />
              </div>
              <div className="order-1 lg:order-2 lg:col-span-6">
                <p className="text-sm font-medium text-violet-300">02. Infinite Horizon</p>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.02] tracking-[-0.03em] text-white [text-wrap:balance] sm:text-5xl">
                  Two million tokens of living creative memory.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-300">
                  Hold hours of high-definition cinema, sprawling research libraries, and
                  complete product archives in active attention—discovering subtle patterns
                  across the entire canvas instantaneously.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('vision')}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-violet-300 transition-colors hover:text-white"
                >
                  <span>Read the Architecture &amp; Vision</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Destination Portal Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: Layers,
                title: 'Capabilities Matrix',
                desc: 'Explore multimodal intelligence, spatial reasoning, and real-time wave synthesis.',
                page: 'capabilities' as PageId,
              },
              {
                icon: Sparkles,
                title: 'Studio Showcase',
                desc: 'Switch between live Vision, Motion, Synthesis, and Neural visualizers.',
                page: 'studio' as PageId,
              },
              {
                icon: Compass,
                title: 'Architecture & Vision',
                desc: 'Discover our global speed benchmarks, philosophy, and multi-year roadmap.',
                page: 'vision' as PageId,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.page}
                  type="button"
                  onClick={() => onNavigate(card.page)}
                  className="group flex flex-col justify-between rounded-3xl border border-white/10 border-t-white/25 bg-zinc-950/60 p-7 text-left backdrop-blur-xl transition-all duration-200 hover:border-white/25 hover:bg-zinc-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-cyan-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-white">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{card.desc}</p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-white group-hover:text-cyan-300">
                    <span>Open page</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
