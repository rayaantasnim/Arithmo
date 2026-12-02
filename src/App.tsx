/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Navbar from './components/Navbar';
import FooterCTA from './components/FooterCTA';
import HomePage from './components/pages/HomePage';
import CapabilitiesPage from './components/pages/CapabilitiesPage';
import StudioPage from './components/pages/StudioPage';
import VisionPage from './components/pages/VisionPage';
import type { PageId } from './types/navigation';

function resolveInitialPage(): PageId {
  const path = window.location.pathname;
  if (path === '/capabilities') return 'capabilities';
  if (path === '/studio') return 'studio';
  if (path === '/vision') return 'vision';
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(resolveInitialPage);

  useEffect(() => {
    const onPopState = () => {
      setActivePage(resolveInitialPage());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = (page: PageId) => {
    if (page === activePage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const nextPath = page === 'home' ? '/' : `/${page}`;
    try {
      window.history.pushState({ page }, '', nextPath);
    } catch {
      // Safe no-op in restricted iframe contexts
    }

    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-black text-white">
        {/* Persistent Atmospheric Dot-Matrix & Volumetric Radial Mesh Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(#ffffff14_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_90%_75%_at_50%_20%,#000_60%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -top-48 left-1/4 z-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(79,70,229,0.14),transparent_70%)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-1/2 -right-32 z-0 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.1),transparent_70%)] blur-3xl"
        />

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar activePage={activePage} onNavigate={handleNavigate} />

          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                {activePage === 'home' && <HomePage onNavigate={handleNavigate} />}
                {activePage === 'capabilities' && (
                  <CapabilitiesPage onNavigate={handleNavigate} />
                )}
                {activePage === 'studio' && <StudioPage onNavigate={handleNavigate} />}
                {activePage === 'vision' && <VisionPage onNavigate={handleNavigate} />}
              </motion.div>
            </AnimatePresence>
          </main>

          <FooterCTA onNavigate={handleNavigate} />
        </div>
      </div>
    </MotionConfig>
  );
}
