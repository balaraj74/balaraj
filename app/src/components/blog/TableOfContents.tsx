'use client';

import { useEffect, useState } from 'react';
import { AlignLeft } from 'lucide-react';

interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

export function TableOfContents({ headings }: { headings: HeadingItem[] }) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    // Scroll spy
    const handleScroll = () => {
      const headingElements = headings
        .map((item) => document.getElementById(item.id))
        .filter((el): el is HTMLElement => el !== null);

      const scrollPosition = 140;

      for (let i = headingElements.length - 1; i >= 0; i--) {
        const el = headingElements[i];
        if (el.getBoundingClientRect().top <= scrollPosition) {
          setActiveId(el.id);
          return;
        }
      }
      if (headings.length > 0 && window.scrollY < 200) {
        setActiveId(headings[0].id);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav className="py-5 border-y border-stone-300 dark:border-stone-700 max-h-[55vh] overflow-y-auto">
      <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider uppercase text-stone-600 dark:text-stone-400 mb-4">
        <AlignLeft className="w-4 h-4 text-brand-600 dark:text-brand-400" />
        Table of Contents
      </div>
      <ul className="space-y-2 text-sm">
        {headings.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li
              key={item.id}
              style={{ paddingLeft: item.level === 3 ? '1rem' : '0' }}
            >
              <a
                href={`#${item.id}`}
                className={`block py-1 transition-all text-xs sm:text-sm ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400 font-semibold translate-x-1'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
