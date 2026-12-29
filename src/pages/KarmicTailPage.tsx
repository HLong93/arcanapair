import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  Search,
  Sparkles,
} from 'lucide-react';
import type { MatrixChart, NodeId } from '../types/matrix';
import { computeSoloMatrix, validateBirthDate } from '../lib/matrix';
import { describeKarmicTail, KARMIC_TAILS } from '../data/karmicTails';
import { getArcana } from '../data/arcana';
import { playSwitchDetent } from '../lib/atelierAudio';
import { SmartDateBar, type DateFields } from '../components/DateInstrument';
import type { AppRoute } from '../components/Header';
import type { PosterEdition } from '../lib/posterCanvas';

export interface KarmicTailPageProps {
  initialDate?: DateFields;
  onNavigate: (path: AppRoute) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenPoster: (
    chart: MatrixChart,
    edition?: PosterEdition,
    initialFormat?: 'poster' | 'foil-card' | 'karmic-card' | 'vector-svg'
  ) => void;
}

const ROOT_FILTERS = ['all', 3, 6, 9, 12, 15, 18, 21] as const;
type RootFilter = (typeof ROOT_FILTERS)[number];

const DEFAULT_DATE: DateFields = { name: '', day: '14', month: '7', year: '1988' };

export function KarmicTailPage({
  initialDate,
  onNavigate,
  onInspectNode,
  onOpenPoster,
}: KarmicTailPageProps) {
  const [fields, setFields] = useState<DateFields>(initialDate ?? DEFAULT_DATE);
  const [rootFilter, setRootFilter] = useState<RootFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const parsed = useMemo(() => {
    const day = Number(fields.day);
    const month = Number(fields.month);
    const year = Number(fields.year);
    const check = validateBirthDate(year, month, day);
    if (!check.valid) return { valid: false as const, error: check.error ?? 'Enter a valid date.' };
    return { valid: true as const, day, month, year };
  }, [fields]);

  const fallbackChart = useMemo(
    () => computeSoloMatrix({ year: 1988, month: 7, day: 14, label: '1988-07-14' }),
    []
  );

  const chart = useMemo(() => {
    if (!parsed.valid) return fallbackChart;
    return computeSoloMatrix({
      year: parsed.year,
      month: parsed.month,
      day: parsed.day,
      label: fields.name.trim() || undefined,
    });
  }, [parsed, fallbackChart, fields.name]);

  const myTail = useMemo(
    () =>
      describeKarmicTail(
        chart.karmicTail.inner,
        chart.karmicTail.middle,
        chart.karmicTail.outer
      ),
    [chart]
  );

  const filteredTails = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KARMIC_TAILS.filter((tail) => {
      if (rootFilter !== 'all' && tail.inner !== rootFilter) return false;
      if (!q) return true;
      return (
        tail.key.includes(q) ||
        tail.title.toLowerCase().includes(q) ||
        tail.corePattern.toLowerCase().includes(q) ||
        tail.shadowLoop.toLowerCase().includes(q) ||
        tail.affirmation.toLowerCase().includes(q)
      );
    });
  }, [rootFilter, searchQuery]);

  const activeExpandedKey = expandedKey ?? myTail.key;

  return (
    <div className="ap-page-stage ap-calculator-page">
      <div className="ap-editorial-shell" style={{ display: 'flex', flexDirection: 'column', gap: '2.2rem' }}>
        <header className="ap-route-hero">
          <div>
            <span className="ap-act-eyebrow">Rule v1.1 Karmic Tail Finder &amp; 26-Triad Illuminated Archive</span>
            <h1 style={{ color: 'var(--ivory)' }}>Karmic Tail Calculator &amp; All 26 Meanings</h1>
            <p className="ap-date-hint">Edit the sample birth date to find your three Karmic Tail numbers.</p>
          </div>
        </header>

        {/* Instant Birth-Date Karmic Tail Finder */}
        <section className="ap-v3-folio-card ap-route-panel" aria-labelledby="my-tail-heading">
          <div className="ap-split-2" style={{ alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <span className="ap-act-eyebrow" style={{ marginBottom: 0 }}>
                Instant birth-date lookup
              </span>
              <h2 id="my-tail-heading" style={{ fontSize: '1.78rem', color: 'var(--ivory)' }}>
                Find Your Karmic Tail Code
              </h2>
              <SmartDateBar
                idPrefix="karmic-finder"
                fields={fields}
                onChange={(next) => {
                  setFields(next);
                  setExpandedKey(null);
                }}
                error={parsed.valid ? null : parsed.error}
              />

              <div className="ap-v3-inlay is-emerald" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <strong style={{ fontSize: '0.84rem', color: 'var(--emerald-glow)' }}>
                  Open Rule v1.1 mod-9 Mathematical Proof
                </strong>
                <p style={{ fontSize: '0.86rem', color: 'var(--ivory-muted)', lineHeight: 1.56 }}>
                  Because <span className="tabular">E = reduce22(2D)</span> and <span className="tabular">D2 = reduce22(D + E)</span>, every Gregorian birth date satisfies <span className="tabular">D2 ≡ 3D (mod 9)</span> and <span className="tabular">D1 = reduce22(D2 + D)</span>. Thus inner node <span className="tabular">D2</span> is always a multiple of 3 (<span className="tabular">3, 6, 9, 12, 15, 18, 21</span>), restricting all solo birth dates to exactly <strong>26 canonical triads</strong>.
                </p>
              </div>
            </div>

            <div className="ap-v3-inlay" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: '1.25rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span className="ap-vertex-chip is-locked">Your Live Triad</span>
                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  {[myTail.inner, myTail.middle, myTail.outer].map((num, i) => (
                    <button
                      key={`${num}-${i}`}
                      type="button"
                      className="ap-quickfill-chip tabular"
                      onClick={() => onNavigate(`/arcana/${num}`)}
                    >
                      {getArcana(num).roman} ({num})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-lapidary tabular" style={{ fontSize: '2.15rem', color: 'var(--gold-bright)', lineHeight: 1.05 }}>
                  {myTail.inner} — {myTail.middle} — {myTail.outer}
                </div>
                <h3 style={{ fontSize: '1.48rem', color: 'var(--ivory)', marginTop: '0.2rem' }}>
                  {myTail.title}
                </h3>
              </div>

              <p style={{ fontSize: '0.94rem', color: 'var(--ivory-muted)', lineHeight: 1.62 }}>
                {myTail.corePattern}
              </p>
              <p style={{ fontSize: '0.9rem', color: 'var(--ivory-muted)', lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--ivory)' }}>Shadow loop:</strong> {myTail.shadowLoop}
              </p>

              <div className="ap-v3-inlay is-copper" style={{ fontSize: '0.88rem', color: 'var(--ivory)' }}>
                <strong style={{ color: 'var(--copper-glow)', display: 'block', marginBottom: '0.2rem' }}>
                  Week-1 Micro-Step
                </strong>
                {myTail.weeklyStep}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="ap-btn ap-btn-gold"
                  onClick={() => onInspectNode(chart, 'D1')}
                >
                  <Compass size={15} strokeWidth={1.8} />
                  Trace D2–D1–D Math
                </button>
                <button
                  type="button"
                  className="ap-btn ap-btn-brass"
                  onClick={() => onOpenPoster(chart, 'midnight', 'karmic-card')}
                >
                  <Download size={15} strokeWidth={1.8} />
                  Export Karmic Card PNG
                </button>
              </div>
            </div>
          </div>
        </section>

        <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', maxWidth: '64ch', fontSize: '1.02rem' }}>
          Derive your lower triad (<span className="tabular">D2–D1–D</span>) instantly from your birth date, inspect its 5-Step Pattern Reset, and explore all 26 mathematically reachable canonical triads — written in 100% original cultural prose.
          {' '}<a href="/" className="ap-chart-link">View your Karmic Tail in the full Destiny Matrix calculator</a>
        </p>

        {/* Searchable & Filterable Archive of All 26 Canonical Karmic Tails */}
        <section aria-labelledby="archive-26-heading" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
            <div>
              <span className="ap-act-eyebrow">Complete illuminated index</span>
              <h2 id="archive-26-heading" style={{ color: 'var(--ivory)' }}>
                All 26 Canonical Karmic Tails ({filteredTails.length} shown)
              </h2>
            </div>

            <div className="ap-search-box">
              <Search size={16} strokeWidth={1.8} color="#B2925A" aria-hidden="true" />
              <input
                type="search"
                className="ap-search-input"
                aria-label="Search Karmic Tails by numbers or keyword"
                placeholder="Search code (e.g. 15-20-5) or theme..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="ap-filter-pill-row" role="tablist" aria-label="Filter Karmic Tails by inner root D2">
            {ROOT_FILTERS.map((root) => {
              const active = rootFilter === root;
              return (
                <button
                  key={String(root)}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={active ? 'ap-filter-pill is-active' : 'ap-filter-pill'}
                  onClick={() => {
                    playSwitchDetent();
                    setRootFilter(root);
                  }}
                >
                  {root === 'all' ? 'All 26 Triads' : `Inner Root ${root}`}
                </button>
              );
            })}
          </div>

          <div className="ap-tail-archive-list">
            {filteredTails.map((tail) => {
              const isMine = tail.key === myTail.key;
              const isOpen = activeExpandedKey === tail.key;
              return (
                <article
                  key={tail.key}
                  className={
                    isMine
                      ? 'ap-tail-archive-card is-mine'
                      : isOpen
                        ? 'ap-tail-archive-card is-open'
                        : 'ap-tail-archive-card'
                  }
                >
                  <button
                    type="button"
                    className="ap-tail-archive-trigger"
                    aria-expanded={isOpen}
                    onClick={() => {
                      playSwitchDetent();
                      setExpandedKey(isOpen ? '__none__' : tail.key);
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem', textAlign: 'left' }}>
                      <span className="ap-tail-code-badge tabular">
                        {tail.inner} — {tail.middle} — {tail.outer}
                      </span>
                      <strong className="font-display" style={{ fontSize: '1.3rem', color: 'var(--ivory)' }}>
                        {tail.title}
                      </strong>
                      {isMine && (
                        <span className="ap-vertex-chip is-locked">
                          <Sparkles size={11} />
                          Your Chart
                        </span>
                      )}
                    </div>
                    <span style={{ color: 'var(--gold)', flexShrink: 0 }}>
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="ap-tail-archive-body">
                      <p style={{ color: 'var(--ivory)', lineHeight: 1.64 }}>{tail.corePattern}</p>

                      <div className="ap-split-2" style={{ gap: '1rem' }}>
                        <div className="ap-v3-inlay">
                          <strong style={{ fontSize: '0.84rem', color: 'var(--copper-glow)' }}>Shadow Loop</strong>
                          <p style={{ fontSize: '0.89rem', color: 'var(--ivory-muted)', marginTop: '0.28rem' }}>
                            {tail.shadowLoop}
                          </p>
                        </div>
                        <div className="ap-v3-inlay is-emerald">
                          <strong style={{ fontSize: '0.84rem', color: 'var(--emerald-glow)' }}>Growth Invitation</strong>
                          <p style={{ fontSize: '0.89rem', color: 'var(--ivory-muted)', marginTop: '0.28rem' }}>
                            {tail.growthInvitation}
                          </p>
                        </div>
                      </div>

                      <div className="ap-v3-inlay">
                        <strong style={{ fontSize: '0.88rem', color: 'var(--gold-bright)', display: 'block', marginBottom: '0.45rem' }}>
                          5-Step Pattern Reset
                        </strong>
                        <ol style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.38rem', color: 'var(--ivory-muted)', fontSize: '0.9rem' }}>
                          {tail.fiveStepReset.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="ap-split-2" style={{ gap: '1rem' }}>
                        <div className="ap-v3-inlay is-copper">
                          <strong style={{ fontSize: '0.83rem', color: 'var(--copper-glow)' }}>One Step This Week</strong>
                          <p style={{ fontSize: '0.88rem', color: 'var(--ivory)', marginTop: '0.24rem' }}>
                            {tail.weeklyStep}
                          </p>
                        </div>
                        <div className="ap-v3-inlay">
                          <strong style={{ fontSize: '0.83rem', color: 'var(--gold-bright)' }}>Grounded Affirmation</strong>
                          <p style={{ fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--ivory)', marginTop: '0.24rem' }}>
                            &ldquo;{tail.affirmation}&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
