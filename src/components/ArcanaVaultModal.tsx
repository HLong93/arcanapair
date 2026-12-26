import { useEffect, useMemo, useState } from 'react';
import { getArcana } from '../data/arcana';
import { playSwitchDetent } from '../lib/atelierAudio';
import type { ArcanaNumber, MatrixChart } from '../types/matrix';
import { ArcanaFoilCard } from './ArcanaFoilCard';
import type { FoilFinish } from './ArcanaCardArt';

export interface ArcanaVaultModalProps {
  open: boolean;
  onClose: () => void;
  chart: MatrixChart;
  onInspectArcana?: (num: ArcanaNumber) => void;
}

const VAULT_STYLE_ID = 'ap-v4-vault-modal-styles';

const VAULT_CSS = `
.ap-vault-backdrop {
  position: fixed;
  inset: 0;
  z-index: 140;
  background: rgba(4, 8, 7, 0.88);
  backdrop-filter: blur(14px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(0.75rem, 2.2vw, 1.75rem);
  animation: apVaultFadeIn 240ms ease both;
}

@keyframes apVaultFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.ap-vault-dialog {
  position: relative;
  width: 100%;
  max-width: 1120px;
  max-height: min(90dvh, 880px);
  display: flex;
  flex-direction: column;
  background: radial-gradient(ellipse 80% 50% at 50% 0%, rgba(217, 179, 114, 0.08) 0%, #09110f 52%, #060b0a 100%);
  border: 1px solid rgba(217, 179, 114, 0.34);
  border-radius: 14px;
  box-shadow:
    0 36px 90px rgba(0, 0, 0, 0.84),
    inset 0 1px 0 rgba(244, 224, 176, 0.16);
  overflow: hidden;
  color: #f3ece0;
}

.ap-vault-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem 1.25rem;
  padding: 1.15rem 1.5rem 1rem;
  border-bottom: 1px solid rgba(217, 179, 114, 0.22);
  background: rgba(7, 13, 11, 0.72);
  flex-shrink: 0;
}

.ap-vault-title-group {
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.ap-vault-subtitle {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.96rem;
  color: #d9b879;
  line-height: 1.2;
}

.ap-vault-title {
  margin: 0;
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-size: clamp(1.45rem, 2.2vw, 1.9rem);
  font-weight: 600;
  letter-spacing: -0.015em;
  color: #f6efe2;
  line-height: 1.12;
}

.ap-vault-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.ap-vault-filter-bar {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid rgba(217, 179, 114, 0.28);
  background: rgba(12, 20, 17, 0.9);
  gap: 2px;
}

.ap-vault-filter-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: #bfb6a6;
  border-radius: 999px;
  padding: 0.36rem 0.85rem;
  min-height: 36px;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 160ms ease, color 160ms ease;
}

.ap-vault-filter-btn:hover {
  color: #f6efe2;
}

.ap-vault-filter-btn.is-active {
  background: linear-gradient(180deg, rgba(217, 179, 114, 0.26) 0%, rgba(168, 128, 62, 0.2) 100%);
  color: #f8e7bf;
  box-shadow: inset 0 0 0 1px rgba(232, 198, 132, 0.45);
}

.ap-vault-close-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-height: 38px;
  padding: 0.38rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(217, 179, 114, 0.34);
  background: rgba(16, 26, 23, 0.9);
  color: #efe7d8;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 160ms ease, color 160ms ease, background 160ms ease;
}

.ap-vault-close-btn:hover {
  border-color: #ebd094;
  color: #ffffff;
  background: rgba(25, 38, 33, 0.96);
}

.ap-vault-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 1.35rem 1.5rem 1.75rem;
  scrollbar-width: thin;
  scrollbar-color: rgba(217, 179, 114, 0.35) transparent;
}

.ap-vault-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.45rem 1.15rem;
  align-items: start;
  justify-items: center;
}

@media (max-width: 1020px) {
  .ap-vault-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .ap-vault-header {
    padding: 0.95rem 1rem 0.85rem;
  }

  .ap-vault-body {
    padding: 1rem 0.85rem 1.4rem;
  }

  .ap-vault-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.1rem 0.72rem;
  }
}

.ap-vault-cell {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
}

.ap-vault-badge-row {
  min-height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
}

.ap-vault-constellation-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.16rem 0.56rem;
  border-radius: 999px;
  border: 1px solid rgba(226, 192, 126, 0.48);
  background: rgba(217, 179, 114, 0.14);
  color: #f3dfb0;
  font-family: var(--font-sans, 'Source Sans 3', system-ui, sans-serif);
  font-size: 0.69rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.25;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ap-vault-star-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #f0d494;
  flex-shrink: 0;
}

.ap-vault-quiet-num {
  font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
  font-style: italic;
  font-size: 0.78rem;
  color: rgba(196, 186, 168, 0.62);
}

.ap-vault-cell .ap-foil-wrap[data-size="compact"] {
  width: min(196px, 100%);
}

@media (prefers-reduced-motion: reduce) {
  .ap-vault-backdrop {
    animation: none;
  }
}
`;

function ensureVaultStyles(): void {
  if (typeof document === 'undefined') return;
  if (!document.getElementById(VAULT_STYLE_ID)) {
    const style = document.createElement('style');
    style.id = VAULT_STYLE_ID;
    style.textContent = VAULT_CSS;
    document.head.appendChild(style);
  }
}

if (typeof document !== 'undefined') {
  ensureVaultStyles();
}

interface ChartPresence {
  roles: string[];
  finish: FoilFinish;
}

function mapChartArcanaPresence(chart: MatrixChart): Map<number, ChartPresence> {
  const rolesMap = new Map<number, Set<string>>();

  const addRole = (num: number, role: string) => {
    const existing = rolesMap.get(num) ?? new Set<string>();
    existing.add(role);
    rolesMap.set(num, existing);
  };

  addRole(chart.nodes.E.value, 'Core Center');
  addRole(chart.karmicTail.inner, 'Karmic Tail');
  addRole(chart.karmicTail.middle, 'Karmic Tail');
  addRole(chart.karmicTail.outer, 'Karmic Tail');
  addRole(chart.nodes.L.value, 'Love Line');
  addRole(chart.nodes.K.value, 'Money Line');
  addRole(chart.nodes.B.value, 'Talents');
  addRole(chart.nodes.B1.value, 'Talents');
  addRole(chart.nodes.B2.value, 'Talents');

  const result = new Map<number, ChartPresence>();
  for (const [num, roleSet] of rolesMap.entries()) {
    const roles = Array.from(roleSet);
    let finish: FoilFinish = 'emerald-gold';
    if (roles.includes('Core Center')) {
      finish = 'ivory-gold';
    } else if (roles.includes('Karmic Tail')) {
      finish = 'copper-espresso';
    }
    result.set(num, { roles, finish });
  }
  return result;
}

const ALL_ARCANA: readonly ArcanaNumber[] = Array.from({ length: 22 }, (_, i) => i + 1);

export function ArcanaVaultModal({
  open,
  onClose,
  chart,
  onInspectArcana,
}: ArcanaVaultModalProps) {
  const [filter, setFilter] = useState<'all' | 'active'>('all');

  useEffect(() => {
    ensureVaultStyles();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const presenceMap = useMemo(() => mapChartArcanaPresence(chart), [chart]);

  const visibleNumbers = useMemo(() => {
    if (filter === 'active') {
      return ALL_ARCANA.filter((num) => presenceMap.has(num));
    }
    return ALL_ARCANA;
  }, [filter, presenceMap]);

  if (!open) return null;

  return (
    <div
      className="ap-vault-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ap-vault-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="ap-vault-dialog">
        <header className="ap-vault-header">
          <div className="ap-vault-title-group">
            <span className="ap-vault-subtitle">
              Collector Cabinet — Continental Major Arcana I through XXII
            </span>
            <h2 id="ap-vault-heading" className="ap-vault-title">
              The 22 Arcana Vault
            </h2>
          </div>

          <div className="ap-vault-controls">
            <div className="ap-vault-filter-bar" role="tablist" aria-label="Filter archive plates">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                className={filter === 'all' ? 'ap-vault-filter-btn is-active' : 'ap-vault-filter-btn'}
                onClick={() => {
                  playSwitchDetent();
                  setFilter('all');
                }}
              >
                All 22 Plates
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'active'}
                className={filter === 'active' ? 'ap-vault-filter-btn is-active' : 'ap-vault-filter-btn'}
                onClick={() => {
                  playSwitchDetent();
                  setFilter('active');
                }}
              >
                Active in Your Matrix ({presenceMap.size})
              </button>
            </div>

            <button
              type="button"
              className="ap-vault-close-btn"
              onClick={onClose}
              aria-label="Close 22 Arcana Vault"
            >
              Close
            </button>
          </div>
        </header>

        <div className="ap-vault-body">
          <div className="ap-vault-grid">
            {visibleNumbers.map((num) => {
              const info = presenceMap.get(num);
              const entry = getArcana(num);
              const finish: FoilFinish = info ? info.finish : 'obsidian-gold';
              const tagLabel = info ? info.roles.slice(0, 2).join(', ') : null;

              return (
                <div key={num} className="ap-vault-cell" data-vault-arcana={num}>
                  <div className="ap-vault-badge-row">
                    {tagLabel ? (
                      <span className="ap-vault-constellation-tag">
                        <span className="ap-vault-star-dot" aria-hidden="true" />
                        <span>{tagLabel}</span>
                      </span>
                    ) : (
                      <span className="ap-vault-quiet-num">
                        Plate {entry.roman} — {entry.keyword}
                      </span>
                    )}
                  </div>

                  <ArcanaFoilCard
                    arcanaNumber={num}
                    finish={finish}
                    size="compact"
                    onInspectMath={
                      onInspectArcana
                        ? () => {
                            onInspectArcana(num);
                            onClose();
                          }
                        : undefined
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
