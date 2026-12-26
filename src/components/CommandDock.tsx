import { useEffect, useRef, useState } from 'react';
import { BookOpen, Compass, Download, Play, RotateCcw, Sparkles, Sun } from 'lucide-react';
import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR } from '../lib/matrix';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import { playDialTick, playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import type { OrreryVariant, OrreryZone } from './OrreryAstrolabe';

export interface DateFields {
  name: string;
  day: string;
  month: string;
  year: string;
}

export interface ArchivePreset {
  id: 'kahlo' | 'turing' | 'sagan' | 'pair';
  label: string;
  sublabel: string;
  kind: 'solo' | 'pair';
  dateA: DateFields;
  dateB?: DateFields;
}

export const ARCHIVE_PRESETS: readonly ArchivePreset[] = [
  {
    id: 'kahlo',
    label: 'Frida Kahlo',
    sublabel: '1907 — Core VI',
    kind: 'solo',
    dateA: { name: 'Frida Kahlo', day: '6', month: '7', year: '1907' },
  },
  {
    id: 'turing',
    label: 'Alan Turing',
    sublabel: '1912 — Core III',
    kind: 'solo',
    dateA: { name: 'Alan Turing', day: '23', month: '6', year: '1912' },
  },
  {
    id: 'sagan',
    label: 'Carl Sagan',
    sublabel: '1934 — Core XI',
    kind: 'solo',
    dateA: { name: 'Carl Sagan', day: '9', month: '11', year: '1934' },
  },
  {
    id: 'pair',
    label: 'Claire & Julian',
    sublabel: 'Pair — Shared VIII',
    kind: 'pair',
    dateA: {
      name: SAMPLE_PERSONAS.partnerA.name,
      day: String(SAMPLE_PERSONAS.partnerA.day),
      month: String(SAMPLE_PERSONAS.partnerA.month),
      year: String(SAMPLE_PERSONAS.partnerA.year),
    },
    dateB: {
      name: SAMPLE_PERSONAS.partnerB.name,
      day: String(SAMPLE_PERSONAS.partnerB.day),
      month: String(SAMPLE_PERSONAS.partnerB.month),
      year: String(SAMPLE_PERSONAS.partnerB.year),
    },
  },
];

export const MONTHS = [
  { num: 1, name: 'January', short: 'Jan', roman: 'I' },
  { num: 2, name: 'February', short: 'Feb', roman: 'II' },
  { num: 3, name: 'March', short: 'Mar', roman: 'III' },
  { num: 4, name: 'April', short: 'Apr', roman: 'IV' },
  { num: 5, name: 'May', short: 'May', roman: 'V' },
  { num: 6, name: 'June', short: 'Jun', roman: 'VI' },
  { num: 7, name: 'July', short: 'Jul', roman: 'VII' },
  { num: 8, name: 'August', short: 'Aug', roman: 'VIII' },
  { num: 9, name: 'September', short: 'Sep', roman: 'IX' },
  { num: 10, name: 'October', short: 'Oct', roman: 'X' },
  { num: 11, name: 'November', short: 'Nov', roman: 'XI' },
  { num: 12, name: 'December', short: 'Dec', roman: 'XII' },
] as const;

const DOCK_ZONES: ReadonlyArray<{ id: OrreryZone; label: string }> = [
  { id: 'all', label: 'Full Orrery' },
  { id: 'karmic', label: 'Karmic Tail' },
  { id: 'love_money', label: 'Love & Money' },
  { id: 'talents', label: 'Talents' },
  { id: 'purposes', label: 'Purposes' },
];

function clampInt(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

function daysInMonth(year: number, month: number): number {
  const safeYear = Number.isInteger(year) && year >= MIN_BIRTH_YEAR && year <= MAX_BIRTH_YEAR ? year : 2000;
  const safeMonth = clampInt(Number.isInteger(month) ? month : 1, 1, 12);
  return new Date(Date.UTC(safeYear, safeMonth, 0)).getUTCDate();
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

export function CommandDock({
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
  const [archiveOpen, setArchiveOpen] = useState(false);

  const dockRef = useRef<HTMLDivElement | null>(null);
  const dayInputRef = useRef<HTMLInputElement | null>(null);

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

  const stepDay = (delta: number) => {
    const yearNum = Number(activeFields.year) || 1988;
    const maxDay = daysInMonth(yearNum, monthNum);
    const cur = clampInt(Number(activeFields.day) || 1, 1, maxDay);
    const next = ((cur - 1 + delta + maxDay) % maxDay) + 1;
    playDialTick();
    commitFields({ ...activeFields, day: String(next) });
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
    commitFields({ ...activeFields, month: String(num), day: clampedDay });
    setMonthOpen(false);
  };

  const showCastingCue = isDefaultPreview && !isInviteLive && !activeError && !tourActive;

  return (
    <div className="ap-dock-shell no-print" ref={dockRef}>
      {activeError ? (
        <div className="ap-dock-error" role="alert">
          {activeError}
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
            <span>Preview Plate — Type your birth date below to cast yours</span>
          </button>
        )
      )}

      <div className="ap-command-dock" role="region" aria-label="Celestial Orrery Command Dock">
        {/* 1. Sculptural Display-Serif Birth Date Entry */}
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
            aria-label={isInviteLive ? 'Your birth day' : mode === 'pair' ? `Partner ${editingSlot} birth day` : 'Birth day'}
            value={activeFields.day}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '').slice(0, 2);
              commitFields({ ...activeFields, day: cleaned });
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
            <button
              type="button"
              className="ap-dock-month-trigger"
              aria-haspopup="dialog"
              aria-expanded={monthOpen}
              aria-label={`Birth month ${currentMonth.name}, click to choose month`}
              onClick={() => {
                playSwitchDetent();
                setArchiveOpen(false);
                setMonthOpen((prev) => !prev);
              }}
            >
              {currentMonth.name}
            </button>

            {monthOpen && (
              <div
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
                    Select birth month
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
            type="text"
            inputMode="numeric"
            maxLength={4}
            className="ap-dock-num-input is-year"
            aria-label={isInviteLive ? 'Your birth year' : mode === 'pair' ? `Partner ${editingSlot} birth year` : 'Birth year'}
            value={activeFields.year}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '').slice(0, 4);
              commitFields({ ...activeFields, year: cleaned });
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

        {/* 3. Zone Spotlight Whispers (Zero middle dots) */}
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

        {/* 4. Guided Tour + Archive Popover + Orrery/Linen Toggle + Export 9:16 Print */}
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
              <span>Guided Tour</span>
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
                        style={{ minHeight: '28px', fontSize: '0.78rem', padding: '0 0.5rem' }}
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
                          <strong style={{ fontSize: '0.86rem', color: active ? 'var(--gold-bright)' : 'var(--ivory)' }}>
                            {preset.label}
                          </strong>
                          <span className="tabular" style={{ fontSize: '0.74rem', color: 'var(--ivory-subtle)' }}>
                            {preset.sublabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      marginTop: '0.8rem',
                      paddingTop: '0.75rem',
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
                      {mode === 'pair' ? `Partner ${editingSlot} display label (optional)` : 'Plate inscription label (optional)'}
                    </label>
                    <input
                      id="dock-plate-label"
                      type="text"
                      maxLength={36}
                      className="ap-input"
                      style={{ minHeight: '36px', fontSize: '0.85rem', padding: '0.35rem 0.68rem' }}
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
            aria-label={orreryVariant === 'orrery' ? 'Switch to archival linen plate view' : 'Switch to brushed-brass celestial orrery view'}
            title={orreryVariant === 'orrery' ? 'Switch to Archival Linen plate' : 'Switch to Celestial Orrery'}
          >
            {orreryVariant === 'orrery' ? <Sun size={15} strokeWidth={1.7} /> : <Compass size={15} strokeWidth={1.7} />}
          </button>

          <button
            type="button"
            className="ap-dock-export-btn"
            onClick={onOpenPoster}
          >
            <Download size={14} strokeWidth={1.75} />
            <span>Export 9:16 Print</span>
          </button>
        </div>
      </div>
    </div>
  );
}
