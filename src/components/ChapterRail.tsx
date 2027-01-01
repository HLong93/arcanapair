import { memo, useEffect, useState } from 'react';
import { playSwitchDetent } from '../lib/atelierAudio';
import { useFunnel } from './useFunnel';

export interface ChapterItem {
  id: string;
  roman: string;
  label: string;
}

export const HOME_CHAPTERS: readonly ChapterItem[] = [
  { id: 'calculator-top', roman: 'I', label: 'Celestial Orrery' },
  { id: 'act-spread', roman: 'II', label: 'Arcana Spread' },
  { id: 'act-fusion', roman: 'III', label: 'Harmonic Pair Fusion' },
  { id: 'act-horizon', roman: 'IV', label: 'Celestial Horizon' },
  { id: 'act-editions', roman: 'V', label: 'Monograph Editions' },
];

export interface ChapterRailProps {
  chapters?: readonly ChapterItem[];
}

function ChapterRailImpl({ chapters = HOME_CHAPTERS }: ChapterRailProps) {
  const measure = useFunnel('page');
  const [activeId, setActiveId] = useState<string>(chapters[0]?.id ?? 'calculator-top');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    // ChapterRail is hidden below 1280px; skip IntersectionObserver setup on mobile/tablet.
    if (window.innerWidth < 1280) return;

    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-34% 0px -48% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  const handleJump = (id: string) => {
    playSwitchDetent();
    setActiveId(id);
    const target = document.getElementById(id);
    if (!target) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <nav className="ap-chapter-rail no-print" aria-label="Chapter meridian navigation">
      <span className="ap-chapter-rail-spine" aria-hidden="true" />
      {chapters.map((chapter) => {
        const active = activeId === chapter.id;
        return (
          <button
            key={chapter.id}
            type="button"
            className={active ? 'ap-chapter-stop is-active' : 'ap-chapter-stop'}
            aria-label={`Jump to Act ${chapter.roman}, ${chapter.label}`}
            aria-current={active ? 'location' : undefined}
            onClick={event => {
              if (event.isTrusted && chapter.id === 'act-editions') measure('nav_pricing_click');
              handleJump(chapter.id);
            }}
          >
            <span className="ap-chapter-tooltip" aria-hidden="true">
              {chapter.label}
            </span>
            <span className="ap-chapter-roman">{chapter.roman}</span>
            <span className="ap-chapter-pip" aria-hidden="true" />
          </button>
        );
      })}
    </nav>
  );
}

export const ChapterRail = memo(ChapterRailImpl);
