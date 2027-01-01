import { memo, useEffect, useId, useRef, useState } from 'react';
import type { ClipboardEvent as ReactClipboardEvent } from 'react';
import {
  Archive,
  BookOpen,
  Compass,
  Download,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR } from '../lib/matrix';
import { playDialTick, playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import type { OrreryVariant, OrreryZone } from './OrreryAstrolabe';
import {
  ARCHIVE_PRESETS,
  clampInt,
  daysInMonth,
  matchMonthQuery,
  MONTHS,
  parsePastedBirthDate,
  type ArchivePreset,
  type DateFields,
} from '../lib/dateFields';

export { ARCHIVE_PRESETS, MONTHS, type ArchivePreset, type DateFields };

const DOCK_ZONES: ReadonlyArray<{ id: OrreryZone; label: string }> = [
  { id: 'all', label: 'Full Orrery' },
  { id: 'karmic', label: 'Karmic Tail' },
  { id: 'love_money', label: 'Love & Money' },
  { id: 'talents', label: 'Talents' },
  { id: 'ancestral', label: 'Ancestral' },
  { id: 'purposes', label: 'Purposes' },
];

function formatShortChipDate(fields: DateFields): string {
  const m = MONTHS[clampInt(Number(fields.month) || 1, 1, 12) - 1] ?? MONTHS[0];
  const d = fields.day.padStart(2, '0');
  return `${d} ${m.short} ${fields.year}`;
}

export interface CommandDockProps {
  mode: 'solo' | 'pair';
  onModeChange: (mode: 'solo' | 'pair') => void;
  dateA: DateFields;
  dateB: DateFields;
  onDateAChange: (next: DateFields) => void;
  onDateBChange: (next: DateFields) => void;
  errorA?: string | null;
  errorB?: string | null;
  activePresetId: ArchivePreset['id'] | null;
  onSelectPreset: (preset: ArchivePreset) => void;
  activeZone: OrreryZone;
  onZoneChange: (zone: OrreryZone) => void;
  orreryVariant: OrreryVariant;
  onToggleVariant: () => void;
  onOpenPoster: () => void;
  onOpenVault?: () => void;
  vaultCount?: number;
  showReset?: boolean;
  onReset?: () => void;
  isDefaultPreview?: boolean;
  tourActive?: boolean;
  onToggleTour?: () => void;
  inviteLockedName?: string | null;
  inviteDate?: DateFields;
  onInviteDateChange?: (next: DateFields) => void;
  inviteError?: string | null;
}

function CommandDockImpl({
  mode,
  onModeChange,
  dateA,
  dateB,
  onDateAChange,
  onDateBChange,
  errorA,
  errorB,
  activePresetId,
  onSelectPreset,
  activeZone,
  onZoneChange,
  orreryVariant,
  onToggleVariant,
  onOpenPoster,
  onOpenVault,
  vaultCount = 0,
  showReset = false,
  onReset,
  isDefaultPreview = false,
  tourActive = false,
  onToggleTour,
  inviteLockedName = null,
  inviteDate,
  onInviteDateChange,
  inviteError,
}: CommandDockProps) {
  const [editingSlot, setEditingSlot] = useState<'A' | 'B'>('A');
  const [monthOpen, setMonthOpen] = useState(false);
  const [monthDraft, setMonthDraft] = useState<string | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const dockRef = useRef<HTMLDivElement | null>(null);
  const dayInputRef = useRef<HTMLInputElement | null>(null);
  const monthInputRef = useRef<HTMLInputElement | null>(null);
  const yearInputRef = useRef<HTMLInputElement | null>(null);
  const monthPopoverId = useId();

  useEffect(() => {
    if (!monthOpen && !archiveOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) {
        setMonthOpen(false);
        setArchiveOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMonthOpen(false);
        setArchiveOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [monthOpen, archiveOpen]);

  const isInviteLive = Boolean(inviteLockedName && inviteDate && onInviteDateChange);
  const activeFields = isInviteLive
    ? (inviteDate as DateFields)
    : mode === 'pair' && editingSlot === 'B'
      ? dateB
      : dateA;

  const activeError = isInviteLive
    ? inviteError
    : mode === 'pair' && editingSlot === 'B'
      ? errorB
      : errorA;

  const commitFields = (next: DateFields) => {
    if (isInviteLive && onInviteDateChange) {
      onInviteDateChange(next);
    } else if (mode === 'pair' && editingSlot === 'B') {
      onDateBChange(next);
    } else {
      onDateAChange(next);
    }
  };

  const monthNum = clampInt(Number(activeFields.month) || 7, 1, 12);
  const currentMonth = MONTHS[monthNum - 1] ?? MONTHS[6];

  const handlePaste = (event: ReactClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData?.getData('text') ?? '';
    const parsed = parsePastedBirthDate(pasted);
    if (!parsed) return;
    event.preventDefault();
    playPlateReveal();
    setMonthDraft(null);
    setMonthOpen(false);
    commitFields({
      ...activeFields,
      day: parsed.day,
      month: parsed.month,
      year: parsed.year,
    });
  };

  const stepDay = (delta: number) => {
    const yearNum = Number(activeFields.year) || 1988;
    const maxDay = daysInMonth(yearNum, monthNum);
    const cur = clampInt(Number(activeFields.day) || 1, 1, maxDay);
    const next = ((cur - 1 + delta + maxDay) % maxDay) + 1;
    playDialTick();
    commitFields({ ...activeFields, day: String(next) });
  };

  const stepMonth = (delta: number) => {
    const yearNum = Number(activeFields.year) || 1988;
    const nextMonth = ((monthNum - 1 + delta + 12) % 12) + 1;
    const maxDay = daysInMonth(yearNum, nextMonth);
    const curDay = Number(activeFields.day) || 1;
    playDialTick();
    setMonthDraft(null);
    commitFields({
      ...activeFields,
      month: String(nextMonth),
      day: curDay > maxDay ? String(maxDay) : activeFields.day,
    });
  };

  const stepYear = (delta: number) => {
    const cur = clampInt(Number(activeFields.year) || 1988, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR);
    const nextYear = clampInt(cur + delta, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR);
    const maxDay = daysInMonth(nextYear, monthNum);
    const curDay = Number(activeFields.day) || 1;
    const clampedDay = curDay > maxDay ? String(maxDay) : activeFields.day;
    playDialTick();
    commitFields({ ...activeFields, year: String(nextYear), day: clampedDay });
  };

  const handleSelectMonth = (num: number) => {
    const yearNum = Number(activeFields.year) || 1988;
    const maxDay = daysInMonth(yearNum, num);
    const curDay = Number(activeFields.day) || 1;
    const clampedDay = curDay > maxDay ? String(maxDay) : activeFields.day;
    playDialTick();
    setMonthDraft(null);
    commitFields({ ...activeFields, month: String(num), day: clampedDay });
    setMonthOpen(false);
    window.setTimeout(() => {
      yearInputRef.current?.focus();
      yearInputRef.current?.select();
    }, 0);
  };

  const showCastingCue = isDefaultPreview && !isInviteLive && !activeError && !tourActive;

  return (
    <div className="ap-dock-shell no-print" ref={dockRef}>
      {activeError ? (
        <div className="ap-dock-error" role="alert">
          {activeError}
        </div>
      ) : !isInviteLive && mode === 'pair' ? (
        <div className="ap-dock-pair-chips" role="tablist" aria-label="Partner A and Partner B dates">
          <button
            type="button"
            role="tab"
            aria-selected={editingSlot === 'A'}
            className={editingSlot === 'A' ? 'ap-dock-pair-chip is-active-a' : 'ap-dock-pair-chip'}
            onClick={() => {
              playSwitchDetent();
              setEditingSlot('A');
              window.setTimeout(() => {
                dayInputRef.current?.focus();
                dayInputRef.current?.select();
              }, 0);
            }}
          >
            <span className="ap-dock-pair-badge is-a">A</span>
            <span>{dateA.name.trim() || 'Partner A'}</span>
            <strong className="tabular">{formatShortChipDate(dateA)}</strong>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={editingSlot === 'B'}
            className={editingSlot === 'B' ? 'ap-dock-pair-chip is-active-b' : 'ap-dock-pair-chip'}
            onClick={() => {
              playSwitchDetent();
              setEditingSlot('B');
              window.setTimeout(() => {
                dayInputRef.current?.focus();
                dayInputRef.current?.select();
              }, 0);
            }}
          >
            <span className="ap-dock-pair-badge is-b">B</span>
            <span>{dateB.name.trim() || 'Partner B'}</span>
            <strong className="tabular">{formatShortChipDate(dateB)}</strong>
          </button>
          {onOpenVault && (
            <button
              type="button"
              className="ap-dock-pair-chip"
              onClick={() => {
                playSwitchDetent();
                onOpenVault();
              }}
            >
              <Archive size={13} strokeWidth={1.8} />
              <span className="tabular">Vault ({vaultCount})</span>
            </button>
          )}
        </div>
      ) : (
        showCastingCue && (
          <button
            type="button"
            className="ap-casting-cue"
            onClick={() => {
              playSwitchDetent();
              dayInputRef.current?.focus();
              dayInputRef.current?.select();
            }}
          >
            <Sparkles size={12} strokeWidth={1.8} />
            <span>Preview Plate — Type or paste any birth date below (e.g. 1994-09-23)</span>
          </button>
        )
      )}

      <div className="ap-command-dock" role="region" aria-label="Celestial Orrery Command Dock">
        {/* 1. Zero-Friction Sculptural Birth Date Entry */}
        <div className="ap-dock-date-group">
          {!isInviteLive && mode === 'pair' && (
            <div className="ap-dock-partner-slot" role="tablist" aria-label="Choose partner date to edit">
              <button
                type="button"
                role="tab"
                aria-selected={editingSlot === 'A'}
                className={editingSlot === 'A' ? 'ap-dock-slot-btn is-active-a' : 'ap-dock-slot-btn'}
                onClick={() => {
                  if (editingSlot !== 'A') playSwitchDetent();
                  setEditingSlot('A');
                }}
                title="Edit Partner A birth date"
              >
                A
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editingSlot === 'B'}
                className={editingSlot === 'B' ? 'ap-dock-slot-btn is-active-b' : 'ap-dock-slot-btn'}
                onClick={() => {
                  if (editingSlot !== 'B') playSwitchDetent();
                  setEditingSlot('B');
                }}
                title="Edit Partner B birth date"
              >
                B
              </button>
            </div>
          )}

          <input
            ref={dayInputRef}
            type="text"
            inputMode="numeric"
            maxLength={2}
            className="ap-dock-num-input is-day"
            aria-label={
              isInviteLive
                ? 'Your birth day'
                : mode === 'pair'
                  ? `Partner ${editingSlot} birth day`
                  : 'Birth day'
            }
            value={activeFields.day}
            onFocus={(e) => e.currentTarget.select()}
            onPaste={handlePaste}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '').slice(0, 2);
              commitFields({ ...activeFields, day: cleaned });
              if (cleaned.length === 2) {
                playDialTick();
                monthInputRef.current?.focus();
                monthInputRef.current?.select();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                stepDay(1);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                stepDay(-1);
              }
            }}
          />

          <span className="ap-dock-slash" aria-hidden="true">/</span>

          <div style={{ position: 'relative' }}>
            <input
              ref={monthInputRef}
              type="text"
              role="combobox"
              aria-haspopup="dialog"
              aria-expanded={monthOpen}
              aria-controls={monthPopoverId}
              aria-label={`Birth month ${currentMonth.name}, type month number or name or click to pick`}
              className="ap-dock-month-input"
              value={monthDraft !== null ? monthDraft : currentMonth.name}
              onFocus={(e) => {
                e.currentTarget.select();
                setArchiveOpen(false);
                setMonthOpen(true);
              }}
              onClick={() => {
                setArchiveOpen(false);
                setMonthOpen(true);
              }}
              onPaste={handlePaste}
              onChange={(e) => {
                const raw = e.target.value;
                setMonthDraft(raw);
                const matched = matchMonthQuery(raw);
                if (matched) {
                  const yearNum = Number(activeFields.year) || 1988;
                  const maxDay = daysInMonth(yearNum, matched);
                  const curDay = Number(activeFields.day) || 1;
                  commitFields({
                    ...activeFields,
                    month: String(matched),
                    day: curDay > maxDay ? String(maxDay) : activeFields.day,
                  });
                  const trimmed = raw.trim();
                  if (/^\d{2}$/.test(trimmed) || /^[a-zA-Z]{3,}$/.test(trimmed)) {
                    playDialTick();
                    setMonthDraft(null);
                    setMonthOpen(false);
                    yearInputRef.current?.focus();
                    yearInputRef.current?.select();
                  }
                }
              }}
              onBlur={() => setMonthDraft(null)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  stepMonth(1);
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  stepMonth(-1);
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  setMonthDraft(null);
                  setMonthOpen(false);
                  yearInputRef.current?.focus();
                  yearInputRef.current?.select();
                } else if (e.key === 'Escape') {
                  setMonthDraft(null);
                  setMonthOpen(false);
                }
              }}
            />

            {monthOpen && (
              <div
                id={monthPopoverId}
                className="ap-dock-popover"
                role="dialog"
                aria-label="Choose birth month"
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '0.58rem',
                    fontSize: '0.84rem',
                    color: 'var(--gold)',
                  }}
                >
                  <span className="font-display" style={{ fontStyle: 'italic', fontSize: '0.98rem' }}>
                    Select or type birth month
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ivory-subtle)' }}>
                    {currentMonth.name} ({currentMonth.roman})
                  </span>
                </div>
                <div className="ap-month-grid">
                  {MONTHS.map((m) => {
                    const active = m.num === monthNum;
                    return (
                      <button
                        key={m.num}
                        type="button"
                        className={active ? 'ap-month-cell is-active' : 'ap-month-cell'}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelectMonth(m.num)}
                      >
                        <span className="ap-month-cell-name">{m.short}</span>
                        <span className="ap-month-cell-roman">{m.roman}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <span className="ap-dock-slash" aria-hidden="true">/</span>

          <input
            ref={yearInputRef}
            type="text"
            inputMode="numeric"
            maxLength={4}
            className="ap-dock-num-input is-year"
            aria-label={
              isInviteLive
                ? 'Your birth year'
                : mode === 'pair'
                  ? `Partner ${editingSlot} birth year`
                  : 'Birth year'
            }
            value={activeFields.year}
            onFocus={(e) => e.currentTarget.select()}
            onPaste={handlePaste}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '').slice(0, 4);
              commitFields({ ...activeFields, year: cleaned });
              if (cleaned.length === 4) playDialTick();
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                stepYear(1);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                stepYear(-1);
              }
            }}
          />
        </div>

        {/* 2. Solo | Pair Switch */}
        {!isInviteLive && (
          <>
            <span className="ap-dock-sep" aria-hidden="true" />
            <div className="ap-dock-mode-switch" role="tablist" aria-label="Matrix mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'solo'}
                className={mode === 'solo' ? 'ap-dock-mode-btn is-active' : 'ap-dock-mode-btn'}
                onClick={() => {
                  if (mode !== 'solo') {
                    playSwitchDetent();
                    onModeChange('solo');
                  }
                }}
              >
                Solo
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'pair'}
                className={mode === 'pair' ? 'ap-dock-mode-btn is-active' : 'ap-dock-mode-btn'}
                onClick={() => {
                  if (mode !== 'pair') {
                    playSwitchDetent();
                    onModeChange('pair');
                  }
                }}
              >
                Pair
              </button>
            </div>
          </>
        )}

        <span className="ap-dock-sep" aria-hidden="true" />

        {/* 3. Zone Spotlight Whispers (Includes Ancestral!) */}
        <div className="ap-dock-zones" role="tablist" aria-label="Orrery zone spotlight">
          {DOCK_ZONES.map((z) => {
            const active = activeZone === z.id;
            return (
              <button
                key={z.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={active ? 'ap-dock-zone-btn is-active' : 'ap-dock-zone-btn'}
                onClick={() => {
                  playSwitchDetent();
                  onZoneChange(z.id);
                }}
              >
                {z.label}
              </button>
            );
          })}
        </div>

        <span className="ap-dock-sep" aria-hidden="true" />

        {/* 4. Guided Tour + Archive + Saved Vault + Orrery/Linen + Export Studio */}
        <div className="ap-dock-tools">
          {onToggleTour && (
            <button
              type="button"
              className={tourActive ? 'ap-dock-icon-btn is-active' : 'ap-dock-icon-btn'}
              aria-pressed={tourActive}
              onClick={() => {
                playSwitchDetent();
                setMonthOpen(false);
                setArchiveOpen(false);
                onToggleTour();
              }}
            >
              <Play size={13} strokeWidth={1.8} />
              <span>Tour</span>
            </button>
          )}

          {!isInviteLive && (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className={archiveOpen ? 'ap-dock-icon-btn is-active' : 'ap-dock-icon-btn'}
                aria-haspopup="dialog"
                aria-expanded={archiveOpen}
                onClick={() => {
                  playSwitchDetent();
                  setMonthOpen(false);
                  setArchiveOpen((prev) => !prev);
                }}
              >
                <BookOpen size={14} strokeWidth={1.7} />
                <span>Archive</span>
              </button>

              {archiveOpen && (
                <div
                  className="ap-dock-popover is-right"
                  role="dialog"
                  aria-label="Historical archive presets and plate title"
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.6rem',
                    }}
                  >
                    <span
                      className="font-display"
                      style={{ fontStyle: 'italic', fontSize: '0.98rem', color: 'var(--gold)' }}
                    >
                      Archive specimens
                    </span>
                    {showReset && onReset && (
                      <button
                        type="button"
                        className="ap-btn ap-btn-sm ap-btn-quiet"
                        style={{ minHeight: '40px', fontSize: '0.78rem', padding: '0 0.65rem' }}
                        onClick={() => {
                          onReset();
                          setArchiveOpen(false);
                        }}
                      >
                        <RotateCcw size={12} strokeWidth={1.7} />
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="ap-archive-list">
                    {ARCHIVE_PRESETS.map((preset) => {
                      const active = activePresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          className={active ? 'ap-archive-item is-active' : 'ap-archive-item'}
                          onClick={() => {
                            playPlateReveal();
                            onSelectPreset(preset);
                            setArchiveOpen(false);
                          }}
                        >
                          <strong
                            style={{
                              fontSize: '0.86rem',
                              color: active ? 'var(--gold-bright)' : 'var(--ivory)',
                            }}
                          >
                            {preset.label}
                          </strong>
                          <span className="tabular" style={{ fontSize: '0.74rem', color: 'var(--ivory-subtle)' }}>
                            {preset.sublabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {onOpenVault && (
                    <button
                      type="button"
                      className="ap-btn ap-btn-brass"
                      style={{ width: '100%', marginTop: '0.7rem' }}
                      onClick={() => {
                        setArchiveOpen(false);
                        onOpenVault();
                      }}
                    >
                      <Archive size={14} strokeWidth={1.7} />
                      Open Saved Charts Vault ({vaultCount})
                    </button>
                  )}

                  <div
                    style={{
                      marginTop: '0.75rem',
                      paddingTop: '0.72rem',
                      borderTop: '1px solid rgba(217, 179, 114, 0.16)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                    }}
                  >
                    <label
                      htmlFor="dock-plate-label"
                      style={{ fontSize: '0.76rem', color: 'var(--ivory-muted)' }}
                    >
                      {mode === 'pair'
                        ? `Partner ${editingSlot} display label (optional)`
                        : 'Plate inscription label (optional)'}
                    </label>
                    <input
                      id="dock-plate-label"
                      type="text"
                      maxLength={36}
                      className="ap-input"
                      style={{ minHeight: '40px', fontSize: '0.85rem', padding: '0.35rem 0.68rem' }}
                      placeholder="For example, Claire"
                      value={activeFields.name}
                      onChange={(e) => commitFields({ ...activeFields, name: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className={orreryVariant === 'linen' ? 'ap-dock-icon-btn is-square is-active' : 'ap-dock-icon-btn is-square'}
            onClick={() => {
              playSwitchDetent();
              onToggleVariant();
            }}
            aria-label={
              orreryVariant === 'orrery'
                ? 'Switch to archival linen plate view'
                : 'Switch to brushed-brass celestial orrery view'
            }
            title={
              orreryVariant === 'orrery'
                ? 'Switch to Archival Linen plate'
                : 'Switch to Celestial Orrery'
            }
          >
            {orreryVariant === 'orrery' ? <Sun size={15} strokeWidth={1.7} /> : <Compass size={15} strokeWidth={1.7} />}
          </button>

          <button
            type="button"
            className="ap-dock-export-btn"
            onClick={onOpenPoster}
          >
            <Download size={14} strokeWidth={1.75} />
            <span>Export</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export const CommandDock = memo(CommandDockImpl);
