import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { NAV_ITEMS, type PageId } from '../types/navigation';

interface FooterCTAProps {
  onNavigate: (page: PageId) => void;
}

export default function FooterCTA({ onNavigate }: FooterCTAProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'submitted'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMessage('Enter a valid email address to continue.');
      return;
    }
    setStatus('submitted');
    setErrorMessage('');
  };

  return (
    <>
      <section className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-3xl border border-white/15 border-t-white/30 bg-zinc-950/65 px-6 py-14 backdrop-blur-2xl shadow-[0_32px_100px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.14)] sm:px-14 sm:py-20"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.22),rgba(79,70,229,0.14)_50%,transparent_75%)] blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.22),transparent_70%)] blur-3xl"
            />

            <div className="relative z-10 flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-medium tracking-wide text-cyan-300/90">
                  Begin Creating
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold leading-[0.95] tracking-[-0.04em] text-white [text-wrap:balance] sm:text-6xl lg:text-7xl">
                  Create what{' '}
                  <span className="bg-gradient-to-r from-white via-cyan-200 to-violet-400 bg-clip-text text-transparent">
                    comes next.
                  </span>
                </h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-300">
                  Join creators, researchers, and product teams shaping the next generation
                  of multimodal intelligence with Google AI Studio.
                </p>
              </div>

              <div className="w-full max-w-md shrink-0">
                {status === 'submitted' ? (
                  <div className="flex items-start gap-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/10 p-4 text-sm text-cyan-100">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
                    <div>
                      <div className="font-medium text-white">
                        Welcome kit reserved for {email}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEmail('');
                          setStatus('idle');
                        }}
                        className="mt-1.5 text-xs text-cyan-300 underline underline-offset-4 hover:text-white"
                      >
                        Register another address
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-2">
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <label htmlFor="cta-email" className="sr-only">
                        Email address
                      </label>
                      <input
                        id="cta-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (status === 'error') setStatus('idle');
                        }}
                        placeholder="creator@studio.ai"
                        className="w-full rounded-full border border-white/20 bg-black/80 px-5 py-3.5 text-sm text-white placeholder-zinc-500 focus:border-cyan-400 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black shadow-[0_0_28px_rgba(255,255,255,0.28)] transition-all hover:bg-cyan-50 hover:shadow-[0_0_36px_rgba(34,211,238,0.5)] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        <span>Request Access</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                    {status === 'error' && (
                      <p role="alert" className="pl-3 text-xs text-rose-400">
                        {errorMessage}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-sm text-zinc-400">
            <span className="font-display font-semibold text-white">Google AI Studio</span>
            <span aria-hidden="true">·</span>
            <span>Multimodal intelligence workbench</span>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-6 text-xs text-zinc-400"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="transition-colors hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} Google AI Studio
          </p>
        </div>
      </footer>
    </>
  );
}
