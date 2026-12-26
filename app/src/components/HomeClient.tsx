'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { scrollToId } from './motion/SmoothScroll';
import { Navigation } from './Navigation';
import { StudioHero, StudioInfo, Showcase } from './Studio';
import ContactSection from './ContactSection';
import Footer from './Footer';

export default function HomeClient() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const scrollToHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (!hash) return;
      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(hash);
        if (el) {
          scrollToId(hash);
        } else if (attempts < 10) {
          attempts++;
          setTimeout(tryScroll, 120);
        }
      };
      tryScroll();
    };

    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[#F5F8FF] dark:bg-[#090f22] text-stone-900 dark:text-stone-100 relative transition-colors duration-300">
      {/* Content wrapper */}
      <div className="relative z-10">
        <div aria-hidden="true" className="intro-curtain signature">
          <p>
            {Array.from('Balaraj R.').map((c, i) => (
              <span key={i} style={{ animationDelay: i * 0.045 + 's' }}>
                {c === ' ' ? '\u00a0' : c}
              </span>
            ))}
          </p>
        </div>
        <Navigation />
        <main id="main-content">
          <div className="studio">
            <StudioHero />
            <Showcase />
            <StudioInfo />
          </div>
          <ContactSection />
        </main>
        <Footer compact />
      </div>
    </div>
  );
}
