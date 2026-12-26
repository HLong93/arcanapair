import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Compass, X } from 'lucide-react';
import { getArcana } from '../data/arcana';
import { playSwitchDetent } from '../lib/atelierAudio';
import type { ArcanaNumber, MatrixChart } from '../types/matrix';
import { ArcanaFoilCard } from './ArcanaFoilCard';
import type { FoilFinish } from './ArcanaCardArt';
import '../styles/vault-modal.css';

export interface ArcanaVaultModalProps {
  open: boolean;
  onClose: () => void;
  chart: MatrixChart;
  onInspectArcana?: (num: ArcanaNumber) => void;
  onNavigate?: (path: string) => void;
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
  addRole(chart.nodes.S.value, 'Ancestral');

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
  onNavigate,
}: ArcanaVaultModalProps) {
  const [filter, setFilter] = useState<'all' | 'active'>('all');
  const [selectedArcana, setSelectedArcana] = useState<ArcanaNumber>(chart.nodes.E.value);

  useEffect(() => {
    if (open) {
      setSelectedArcana(chart.nodes.E.value);
    }
  }, [open, chart.nodes.E.value]);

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

  const selectedEntry = getArcana(selectedArcana);
  const selectedPresence = presenceMap.get(selectedArcana);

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
              <X size={16} strokeWidth={1.8} />
              <span>Close</span>
            </button>
          </div>
        </header>

        {/* Selected Arcana Detail Pane with "Read Full Essay" navigation */}
        <section className="ap-vault-detail-bar" aria-label="Selected Arcana spotlight">
          <div className="ap-vault-detail-copy">
            <div className="ap-vault-detail-heading">
              {`${selectedEntry.roman} — ${selectedEntry.title} | ${selectedEntry.keyword}`}
              {selectedPresence ? ` (${selectedPresence.roles.slice(0, 2).join(', ')})` : ''}
            </div>
            <p className="ap-vault-detail-text">{selectedEntry.essence}</p>
          </div>

          <div className="ap-vault-detail-actions">
            {onInspectArcana && (
              <button
                type="button"
                className="ap-vault-action-btn"
                onClick={() => {
                  playSwitchDetent();
                  onInspectArcana(selectedArcana);
                  onClose();
                }}
              >
                <Compass size={15} strokeWidth={1.7} />
                <span>Inspect Math</span>
              </button>
            )}
            {onNavigate && (
              <button
                type="button"
                className="ap-vault-action-btn is-primary"
                onClick={() => {
                  playSwitchDetent();
                  onClose();
                  onNavigate(`/arcana/${selectedArcana}`);
                }}
              >
                <span>Read Full Essay</span>
                <ArrowUpRight size={15} strokeWidth={1.8} />
              </button>
            )}
          </div>
        </section>

        <div className="ap-vault-body">
          <div className="ap-vault-grid">
            {visibleNumbers.map((num) => {
              const info = presenceMap.get(num);
              const entry = getArcana(num);
              const finish: FoilFinish = info ? info.finish : 'obsidian-gold';
              const tagLabel = info ? info.roles.slice(0, 2).join(', ') : null;
              const isSelected = selectedArcana === num;

              return (
                <div
                  key={num}
                  className={isSelected ? 'ap-vault-cell is-selected' : 'ap-vault-cell'}
                  data-vault-arcana={num}
                  onClick={() => setSelectedArcana(num)}
                >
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

                  {onNavigate && (
                    <button
                      type="button"
                      className={
                        isSelected
                          ? 'ap-vault-cell-select-btn is-active'
                          : 'ap-vault-cell-select-btn'
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        playSwitchDetent();
                        onClose();
                        onNavigate(`/arcana/${num}`);
                      }}
                    >
                      Essay {entry.roman}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
