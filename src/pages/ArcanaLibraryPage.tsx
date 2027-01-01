import { type FormEvent, useMemo, useState } from 'react';
import '../styles/arcana-pages.css';
import '../styles/karmic-child-pages.css';
import { ArrowRight, ArrowUpRight, Compass, Search } from 'lucide-react';
import type { ArcanaNumber, ArcanaQuadrant } from '../types/matrix';
import { ARCANA_LIST, ARCANA_NUMBERING_NOTE, ARCANA_QUADRANTS } from '../data/arcana';
import {
  ARCANA_LOOKUP_ERROR,
  ARCANA_POSITIONS_NOTE,
  lookupArcanaNumber,
} from '../lib/arcanaLookup';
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

const QUICK_NUMBERS: ReadonlyArray<ArcanaNumber> = Array.from(
  { length: 22 },
  (_, index) => (index + 1) as ArcanaNumber,
);

export function ArcanaLibraryPage({ onNavigate }: ArcanaLibraryPageProps) {
  const [numberInput, setNumberInput] = useState('');
  const [submittedEmpty, setSubmittedEmpty] = useState(false);
  const [quadrant, setQuadrant] = useState<'all' | ArcanaQuadrant>('all');
  const [query, setQuery] = useState('');

  const lookup = useMemo(() => lookupArcanaNumber(numberInput), [numberInput]);
  const validationError =
    lookup.status === 'invalid'
      ? lookup.message
      : submittedEmpty && lookup.status === 'empty'
        ? ARCANA_LOOKUP_ERROR
        : null;
  const activeNumber = lookup.status === 'valid' ? lookup.number : null;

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

  const handleLookupSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lookup.status === 'valid') {
      playSwitchDetent();
      onNavigate(lookup.href);
      return;
    }
    if (lookup.status === 'empty') {
      setSubmittedEmpty(true);
    }
  };

  return (
    <div className="ap-page-stage">
      <div className="ap-editorial-shell" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <header className="ap-route-hero">
          <div>
            <span className="ap-act-eyebrow">Illuminated Major Arcana Codex</span>
            <h1 style={{ color: 'var(--ivory)' }}>
              Find Your Destiny Matrix Number and Read Its Meaning
            </h1>
            <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', maxWidth: '66ch', fontSize: '1.02rem' }}>
              Pick any number from 1 to 22 to inspect its archetype, shadow loop, love and livelihood themes, or calculate your 39-node chart from your birth date.
            </p>
            <p style={{ marginTop: '0.45rem', color: 'var(--ivory-subtle)', fontSize: '0.86rem', maxWidth: '68ch' }}>
              {ARCANA_NUMBERING_NOTE}
            </p>
          </div>
        </header>

        {/* Two-Path Atelier Chooser */}
        <section
          className="ap-arcana-chooser"
          aria-label="Choose how to find your Destiny Matrix Arcana meaning"
        >
          {/* Path A: Direct 1-22 Lookup */}
          <article className="ap-v3-folio-card ap-arcana-path-card is-lookup">
            <div className="ap-arcana-path-head">
              <span className="ap-vertex-chip is-locked">Path A</span>
              <span className="ap-arcana-path-kicker">Direct 1–22 lookup</span>
            </div>

            <h2 className="ap-arcana-path-title">I know my number</h2>

            <form className="ap-arcana-lookup-form" onSubmit={handleLookupSubmit} noValidate>
              <label htmlFor="arcana-number-input" className="ap-arcana-input-label">
                Enter a whole number from 1 to 22
              </label>
              <div className="ap-arcana-input-row">
                <input
                  id="arcana-number-input"
                  name="arcanaNumber"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 9"
                  className="ap-arcana-number-input tabular"
                  value={numberInput}
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={validationError ? 'arcana-lookup-error' : undefined}
                  onChange={(e) => {
                    setSubmittedEmpty(false);
                    setNumberInput(e.target.value);
                  }}
                />
                <button type="submit" className="ap-btn ap-btn-brass">
                  Go
                  <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
              {validationError && (
                <p
                  id="arcana-lookup-error"
                  role="alert"
                  className="ap-arcana-lookup-error"
                >
                  {validationError}
                </p>
              )}
            </form>

            <div className="ap-arcana-quickstrip-wrap">
              <span className="ap-arcana-quickstrip-label">Or quick-pick 1–22</span>
              <div
                className="ap-arcana-quickstrip"
                role="group"
                aria-label="Quick-pick Destiny Matrix numbers 1 through 22"
              >
                {QUICK_NUMBERS.map((num) => {
                  const selected = activeNumber === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      className={
                        selected
                          ? 'ap-arcana-quicknum tabular is-active'
                          : 'ap-arcana-quicknum tabular'
                      }
                      aria-pressed={selected}
                      onClick={() => {
                        playSwitchDetent();
                        setSubmittedEmpty(false);
                        setNumberInput(String(num));
                      }}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ap-arcana-preview-slot" aria-live="polite">
              {lookup.status === 'valid' ? (
                <div className="ap-arcana-preview-card">
                  <div className="ap-arcana-preview-top">
                    <div className="ap-arcana-preview-sigil" aria-hidden="true">
                      <ArcanaSigil number={lookup.number} size={38} tone="brass" decorative />
                    </div>
                    <div className="ap-arcana-preview-heading">
                      <div className="ap-arcana-preview-chips">
                        <span className="ap-vertex-chip">Arcana {lookup.number}</span>
                        <span className="ap-vertex-chip">
                          {ARCANA_QUADRANTS[lookup.entry.quadrant].label}
                        </span>
                      </div>
                      <h3 className="ap-arcana-preview-title">{lookup.label}</h3>
                      <p className="ap-arcana-preview-keyword">{lookup.entry.keyword}</p>
                    </div>
                  </div>

                  <p className="ap-arcana-preview-essence">{lookup.entry.essence}</p>

                  <p className="ap-arcana-preview-positions">
                    <Compass size={14} strokeWidth={1.8} aria-hidden="true" />
                    <span>
                      <strong>Example chart positions:</strong> {ARCANA_POSITIONS_NOTE}
                    </span>
                  </p>

                  <div className="ap-arcana-preview-actions">
                    <a
                      href={lookup.href}
                      className="ap-btn ap-btn-gold"
                      onClick={(e) => {
                        e.preventDefault();
                        playSwitchDetent();
                        onNavigate(lookup.href);
                      }}
                    >
                      <span>Read {lookup.label}</span>
                      <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ) : (
                <p className="ap-arcana-preview-hint">
                  Enter or select any number from 1 to 22 to preview its Roman archetype, keyword, chart roles, and jump directly to its full monograph essay.
                </p>
              )}
            </div>
          </article>

          {/* Path B: Calculate From Birth Date */}
          <article className="ap-v3-folio-card ap-arcana-path-card is-calculate">
            <div className="ap-arcana-path-head">
              <span className="ap-vertex-chip">Path B</span>
              <span className="ap-arcana-path-kicker">Start with your birth date</span>
            </div>

            <h2 className="ap-arcana-path-title">Calculate my chart</h2>

            <p className="ap-arcana-calc-lead">
              Not sure which number to choose? Start with your birth date.
            </p>

            <p className="ap-arcana-calc-body">
              Cast your 39-node Destiny Matrix locally in your browser to see which Arcana sit in your Center, Talents, Love &amp; Money bridge, and Karmic Tail — with open arithmetic proofs for every position.
            </p>

            <div className="ap-arcana-calc-cta-row">
              <a
                href="/"
                className="ap-btn ap-btn-gold"
                onClick={(e) => {
                  e.preventDefault();
                  playSwitchDetent();
                  onNavigate('/');
                }}
              >
                <span>Calculate my chart</span>
                <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>

            <div className="ap-arcana-secondary-links">
              <a
                href="/sample-report"
                className="ap-hairline-link"
                onClick={(e) => {
                  e.preventDefault();
                  playSwitchDetent();
                  onNavigate('/sample-report');
                }}
              >
                Preview a sample reading
              </a>
              <a
                href="/methodology"
                className="ap-hairline-link"
                onClick={(e) => {
                  e.preventDefault();
                  playSwitchDetent();
                  onNavigate('/methodology');
                }}
              >
                How positions are calculated
              </a>
            </div>

            <p className="ap-arcana-disclosure">
              Free meanings and sample preview. Optional Personal reading $9.99 one-time — symbolic self-reflection without fate guarantees.
            </p>
          </article>
        </section>

        {/* 4-Quadrant Filter Chips & Keyword Search */}
        <section aria-labelledby="arcana-browse-heading" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="ap-arcana-browse-toolbar">
            <div>
              <h2 id="arcana-browse-heading" style={{ fontSize: '1.6rem', color: 'var(--ivory)' }}>
                Browse all 22 Major Arcana
              </h2>
              <div className="ap-filter-pill-row" role="tablist" aria-label="Filter Arcana by behavioral quadrant" style={{ marginTop: '0.75rem' }}>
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
                  <h3 style={{ fontSize: '1.38rem', color: 'var(--ivory)' }}>
                    {entry.title}
                  </h3>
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
        </section>
      </div>
    </div>
  );
}
