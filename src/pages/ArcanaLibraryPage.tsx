import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import type { ArcanaQuadrant } from '../types/matrix';
import { ARCANA_LIST, ARCANA_NUMBERING_NOTE, ARCANA_QUADRANTS } from '../data/arcana';
import { playSwitchDetent } from '../lib/atelierAudio';
import { ArcanaSigil } from '../components/ArcanaSigils';
import type { AppRoute } from '../components/Header';

export interface ArcanaLibraryPageProps {
  onNavigate: (path: AppRoute) => void;
}

const QUADRANT_TABS: ReadonlyArray<{ id: 'all' | ArcanaQuadrant; label: string }> = [
  { id: 'all', label: 'All 22 Arcana' },
  { id: 'architect', label: 'Architect' },
  { id: 'catalyst', label: 'Catalyst' },
  { id: 'luminance', label: 'Luminance' },
  { id: 'depth', label: 'Depth' },
];

export function ArcanaLibraryPage({ onNavigate }: ArcanaLibraryPageProps) {
  const [quadrant, setQuadrant] = useState<'all' | ArcanaQuadrant>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARCANA_LIST.filter((entry) => {
      if (quadrant !== 'all' && entry.quadrant !== quadrant) return false;
      if (!q) return true;
      return (
        String(entry.number) === q ||
        entry.roman.toLowerCase() === q ||
        entry.title.toLowerCase().includes(q) ||
        entry.keyword.toLowerCase().includes(q) ||
        entry.essence.toLowerCase().includes(q)
      );
    });
  }, [quadrant, query]);

  return (
    <div className="ap-page-stage">
      <div className="ap-editorial-shell" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <header className="ap-route-hero">
          <div>
            <span className="ap-act-eyebrow">Illuminated Major Arcana Codex</span>
            <h1 style={{ color: 'var(--ivory)' }}>All 22 Major Arcana in the Destiny Matrix</h1>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', maxWidth: '66ch', fontSize: '1.02rem' }}>
              Explore every archetype from I The Magician through XXII The Fool — organized across four behavioral quadrants with deep literary essays on shadow sabotage, love needs, livelihood shifts, child curiosity, and 2026 / 2027 annual themes.
            </p>
            <p style={{ marginTop: '0.45rem', color: 'var(--ivory-subtle)', fontSize: '0.86rem', maxWidth: '66ch' }}>
              {ARCANA_NUMBERING_NOTE}
            </p>
          </div>

          <div className="ap-search-box">
            <Search size={16} strokeWidth={1.8} color="#B2925A" aria-hidden="true" />
            <input
              type="search"
              className="ap-search-input"
              aria-label="Search 22 Major Arcana by number or theme"
              placeholder="Search VIII, Justice, craft..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </header>

        {/* 4-Quadrant Filter Chips */}
        <div className="ap-filter-pill-row" role="tablist" aria-label="Filter Arcana by behavioral quadrant">
          {QUADRANT_TABS.map((tab) => {
            const active = quadrant === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={active ? 'ap-filter-pill is-active' : 'ap-filter-pill'}
                onClick={() => {
                  playSwitchDetent();
                  setQuadrant(tab.id);
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {quadrant !== 'all' && (
          <div className="ap-v3-inlay" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <strong style={{ color: 'var(--gold-bright)' }}>
              {ARCANA_QUADRANTS[quadrant].label} Quadrant — {ARCANA_QUADRANTS[quadrant].subtitle}
            </strong>
            <span className="tabular" style={{ fontSize: '0.85rem', color: 'var(--ivory-muted)' }}>
              Arcana {ARCANA_QUADRANTS[quadrant].arcana.join(', ')}
            </span>
          </div>
        )}

        {/* 22 Illuminated Foil Plates Grid */}
        <div className="ap-arcana-library-grid">
          {filtered.map((entry) => (
            <a
              key={entry.number}
              href={`/arcana/${entry.number}`}
              className="ap-arcana-plate-card"
              onClick={(e) => {
                e.preventDefault();
                playSwitchDetent();
                onNavigate(`/arcana/${entry.number}`);
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <span className="font-lapidary tabular" style={{ fontSize: '1.15rem', color: 'var(--gold-bright)' }}>
                  {entry.roman}
                </span>
                <span className="ap-vertex-chip">
                  {ARCANA_QUADRANTS[entry.quadrant].label}
                </span>
              </div>

              <div className="ap-arcana-plate-sigil" aria-hidden="true">
                <ArcanaSigil number={entry.number} size={44} tone="brass" decorative />
              </div>

              <div>
                <h2 style={{ fontSize: '1.38rem', color: 'var(--ivory)' }}>
                  {entry.title}
                </h2>
                <span style={{ fontSize: '0.82rem', color: 'var(--gold)', fontStyle: 'italic' }}>
                  {entry.keyword}
                </span>
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--ivory-muted)', lineHeight: 1.56, flex: 1 }}>
                {entry.essence.slice(0, 140)}...
              </p>

              <span className="ap-arcana-plate-cta">
                <span>Read Monograph Essay</span>
                <ArrowUpRight size={15} strokeWidth={1.8} />
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
