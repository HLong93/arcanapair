import { useEffect, useId, useRef, useState } from 'react';
import type { ClipboardEvent as ReactClipboardEvent } from 'react';
import { Lock, Minus, Plus, RotateCcw } from 'lucide-react';
import type { OctagramZone } from './OctagramSvg';
import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR } from '../lib/matrix';
import { playDialTick, playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import {
  ARCHIVE_PRESETS,
  clampInt,
  daysInMonth,
  matchMonthQuery,
  MONTHS,
  parsePastedBirthDate,
  sameDate,
  SAMPLE_PAIR,
  type ArchivePreset,
  type DateFields,
} from '../lib/dateFields';
import { SmartDateBar, type SmartDateBarProps } from './SmartDateBar';

export {
  ARCHIVE_PRESETS,
  clampInt,
  daysInMonth,
  matchMonthQuery,
  MONTHS,
  parsePastedBirthDate,
  sameDate,
  SAMPLE_PAIR,
  SmartDateBar,
  type ArchivePreset,
  type DateFields,
  type SmartDateBarProps,
};

const ZONES: ReadonlyArray<{
  id: OctagramZone;
  label: string;
  tone: 'copper' | 'sage' | 'brass';
}> = [
  { id: 'all', label: 'Full Plate', tone: 'brass' },
  { id: 'core', label: 'Core Energy', tone: 'brass' },
  { id: 'karmic', label: 'Karmic Tail', tone: 'sage' },
  { id: 'love_money', label: 'Love & Money', tone: 'copper' },
  { id: 'talents', label: 'Talents', tone: 'brass' },
  { id: 'purposes', label: 'Purposes', tone: 'brass' },
];

/**
 * Circular calibrated brass bezel SVG drawn around each horological date dial.
 */
function DialBezelRing({
  ticks,
  angleDeg,
}: {
  ticks: number;
  angleDeg: number;
}) {
  const cx = 41;
  const cy = 41;
  const ix = cx;
  const iy = 5.5;

  return (
    <svg
      className="ap-dial-ring-svg"
      viewBox="0 0 82 82"
      aria-hidden="true"
      style={{ '--dial-angle': `${angleDeg.toFixed(1)}deg` } as React.CSSProperties}
    >
      <circle cx={cx} cy={cy} r="39.2" fill="none" stroke="rgba(234, 208, 156, 0.42)" strokeWidth="0.9" />
      <circle cx={cx} cy={cy} r="31.5" fill="none" stroke="rgba(212, 175, 114, 0.24)" strokeWidth="0.7" />
      {Array.from({ length: ticks }, (_, idx) => {
        const deg = (idx * 360) / ticks;
        const rad = ((deg - 90) * Math.PI) / 180;
        const isMajor = idx % Math.max(1, Math.round(ticks / 4)) === 0;
        const rIn = isMajor ? 32.2 : 34.4;
        const rOut = 37.8;
        const x1 = Number((cx + Math.cos(rad) * rIn).toFixed(2));
        const y1 = Number((cy + Math.sin(rad) * rIn).toFixed(2));
        const x2 = Number((cx + Math.cos(rad) * rOut).toFixed(2));
        const y2 = Number((cy + Math.sin(rad) * rOut).toFixed(2));
        return (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={isMajor ? '#EAD09C' : '#D4AF72'}
            strokeOpacity={isMajor ? 0.8 : 0.34}
            strokeWidth={isMajor ? 1.05 : 0.65}
          />
        );
      })}
      <circle cx={ix} cy={iy} r="2.2" fill="#E2714B" stroke="#F6E2B8" strokeWidth="0.75" />
    </svg>
  );
}

function useContinuousDialAngle(value: number, stepDeg: number, wrapMod?: number): number {
  const stateRef = useRef<{ prev: number; angle: number }>({
    prev: value,
    angle: (value - 1) * stepDeg,
  });

  if (stateRef.current.prev !== value) {
    let delta = value - stateRef.current.prev;
    if (wrapMod && Math.abs(delta) > wrapMod / 2) {
      delta = delta > 0 ? delta - wrapMod : delta + wrapMod;
    }
    stateRef.current.angle += delta * stepDeg;
    stateRef.current.prev = value;
  }

  return stateRef.current.angle;
}

export interface HorologicalDateDialsProps {
  idPrefix: string;
  fields: DateFields;
  onChange: (next: DateFields) => void;
  error?: string | null;
  showName?: boolean;
  namePlaceholder?: string;
}

export function HorologicalDateDials({
  idPrefix,
  fields,
  onChange,
  error,
  showName = true,
  namePlaceholder = 'Optional display name',
}: HorologicalDateDialsProps) {
  const [monthOpen, setMonthOpen] = useState(false);
  const monthWrapRef = useRef<HTMLDivElement | null>(null);
  const monthBtnRef = useRef<HTMLButtonElement | null>(null);
  const yearRef = useRef<HTMLInputElement | null>(null);
  const monthPopoverId = useId();

  useEffect(() => {
    if (!monthOpen) return;
    const onOutside = (event: MouseEvent) => {
      if (monthWrapRef.current && !monthWrapRef.current.contains(event.target as Node)) {
        setMonthOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMonthOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [monthOpen]);

  const numericDay = Number(fields.day) || 1;
  const numericMonth = clampInt(Number(fields.month) || 1, 1, 12);
  const numericYear = Number(fields.year) || 1988;
  const activeMonth = MONTHS[numericMonth - 1] ?? MONTHS[6];
  const maxDayForCurrent = daysInMonth(numericYear, numericMonth);

  const dayAngle = useContinuousDialAngle(clampInt(numericDay, 1, 31), 360 / 24, maxDayForCurrent);
  const monthAngle = useContinuousDialAngle(numericMonth, 30, 12);
  const yearAngle = useContinuousDialAngle(
    clampInt(numericYear, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR) - MIN_BIRTH_YEAR + 1,
    18
  );

  const handlePaste = (event: ReactClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData?.getData('text') ?? '';
    const parsed = parsePastedBirthDate(pasted);
    if (!parsed) return;
    event.preventDefault();
    playPlateReveal();
    onChange({
      ...fields,
      day: parsed.day,
      month: parsed.month,
      year: parsed.year,
    });
  };

  const stepDay = (delta: number) => {
    let nextDay = numericDay + delta;
    if (nextDay > maxDayForCurrent) nextDay = 1;
    if (nextDay < 1) nextDay = maxDayForCurrent;
    playDialTick();
    onChange({ ...fields, day: String(nextDay) });
  };

  const stepMonth = (delta: number) => {
    let nextMonth = numericMonth + delta;
    if (nextMonth > 12) nextMonth = 1;
    if (nextMonth < 1) nextMonth = 12;
    const maxDay = daysInMonth(numericYear, nextMonth);
    const clampedDay = Math.min(numericDay, maxDay);
    playDialTick();
    onChange({
      ...fields,
      month: String(nextMonth),
      day: String(Math.max(1, clampedDay)),
    });
  };

  const selectMonth = (monthNum: number) => {
    const maxDay = daysInMonth(numericYear, monthNum);
    const clampedDay = Math.min(numericDay, maxDay);
    playDialTick();
    onChange({
      ...fields,
      month: String(monthNum),
      day: String(Math.max(1, clampedDay)),
    });
    setMonthOpen(false);
    window.setTimeout(() => {
      yearRef.current?.focus();
      yearRef.current?.select();
    }, 0);
  };

  const stepYear = (delta: number) => {
    const nextYear = clampInt(numericYear + delta, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR);
    const maxDay = daysInMonth(nextYear, numericMonth);
    const clampedDay = Math.min(numericDay, maxDay);
    playDialTick();
    onChange({
      ...fields,
      year: String(nextYear),
      day: String(Math.max(1, clampedDay)),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.68rem' }}>
      <div className="ap-dial-trio">
        <div className="ap-dial-unit">
          <label htmlFor={`${idPrefix}-day`} className="ap-dial-caption">
            Day
          </label>
          <div className="ap-dial-bezel">
            <DialBezelRing ticks={24} angleDeg={dayAngle} />
            <input
              id={`${idPrefix}-day`}
              type="text"
              inputMode="numeric"
              aria-label="Birth day (1 to 31)"
              maxLength={2}
              className="ap-dial-input"
              value={fields.day}
              onFocus={(e) => e.currentTarget.select()}
              onPaste={handlePaste}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
                if (digits) playDialTick();
                onChange({ ...fields, day: digits });
                if (digits.length === 2) {
                  monthBtnRef.current?.focus();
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
          </div>
          <div className="ap-dial-steppers">
            <button
              type="button"
              className="ap-dial-step-btn"
              onClick={() => stepDay(-1)}
              aria-label="Previous day"
            >
              <Minus size={11} strokeWidth={2} />
            </button>
            <button
              type="button"
              className="ap-dial-step-btn"
              onClick={() => stepDay(1)}
              aria-label="Next day"
            >
              <Plus size={11} strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className="ap-dial-unit" ref={monthWrapRef}>
          <span id={`${idPrefix}-month-label`} className="ap-dial-caption">
            Month
          </span>
          <div className="ap-dial-bezel">
            <DialBezelRing ticks={12} angleDeg={monthAngle} />
            <button
              ref={monthBtnRef}
              type="button"
              id={`${idPrefix}-month`}
              className="ap-dial-month-trigger"
              aria-labelledby={`${idPrefix}-month-label ${idPrefix}-month`}
              aria-haspopup="listbox"
              aria-expanded={monthOpen}
              aria-controls={monthPopoverId}
              onClick={() => {
                playSwitchDetent();
                setMonthOpen((prev) => !prev);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
                  e.preventDefault();
                  stepMonth(1);
                } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  stepMonth(-1);
                }
              }}
            >
              <span className="ap-dial-month-name">{activeMonth.dial}</span>
              <span className="ap-dial-month-roman">{activeMonth.roman}</span>
            </button>
          </div>
          <div className="ap-dial-steppers">
            <button
              type="button"
              className="ap-dial-step-btn"
              onClick={() => stepMonth(-1)}
              aria-label="Previous month"
            >
              <Minus size={11} strokeWidth={2} />
            </button>
            <button
              type="button"
              className="ap-dial-step-btn"
              onClick={() => stepMonth(1)}
              aria-label="Next month"
            >
              <Plus size={11} strokeWidth={2} />
            </button>
          </div>

          {monthOpen && (
            <div
              id={monthPopoverId}
              className="ap-month-popover"
              role="listbox"
              aria-label="Select birth month"
            >
              {MONTHS.map((m) => {
                const selected = m.num === numericMonth;
                return (
                  <button
                    key={m.num}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={selected ? 'ap-month-option is-active' : 'ap-month-option'}
                    onClick={() => selectMonth(m.num)}
                  >
                    <span className="ap-month-option-abbr">{m.short}</span>
                    <span className="ap-month-option-roman">{m.roman}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="ap-dial-unit">
          <label htmlFor={`${idPrefix}-year`} className="ap-dial-caption">
            Year
          </label>
          <div className="ap-dial-bezel">
            <DialBezelRing ticks={20} angleDeg={yearAngle} />
            <input
              ref={yearRef}
              id={`${idPrefix}-year`}
              type="text"
              inputMode="numeric"
              aria-label="Birth year (1900 to 2100)"
              maxLength={4}
              className="ap-dial-input is-year"
              value={fields.year}
              onFocus={(e) => e.currentTarget.select()}
              onPaste={handlePaste}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                if (digits.length === 4) playDialTick();
                onChange({ ...fields, year: digits });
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
          <div className="ap-dial-steppers">
            <button
              type="button"
              className="ap-dial-step-btn"
              onClick={() => stepYear(-1)}
              aria-label="Previous year"
            >
              <Minus size={11} strokeWidth={2} />
            </button>
            <button
              type="button"
              className="ap-dial-step-btn"
              onClick={() => stepYear(1)}
              aria-label="Next year"
            >
              <Plus size={11} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      {showName && (
        <div className="ap-console-name-wrap">
          <label htmlFor={`${idPrefix}-name`} className="sr-only">
            Display name or initials
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            maxLength={36}
            className="ap-console-input"
            value={fields.name}
            placeholder={namePlaceholder}
            onChange={(e) => onChange({ ...fields, name: e.target.value })}
          />
        </div>
      )}

      {error && (
        <p className="ap-console-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function ZoneSpotlightKeys({
  activeZone,
  onZoneChange,
}: {
  activeZone: OctagramZone;
  onZoneChange: (zone: OctagramZone) => void;
}) {
  return (
    <div>
      <div className="ap-zone-heading">Zone Spotlight</div>
      <div className="ap-zone-grid" role="group" aria-label="Highlight octagram zone">
        {ZONES.map((zone) => {
          const active = activeZone === zone.id;
          const toneClass =
            active && zone.tone === 'sage'
              ? ' is-sage'
              : active && zone.tone === 'brass'
                ? ' is-brass'
                : '';
          return (
            <button
              key={zone.id}
              type="button"
              aria-pressed={active}
              className={`ap-zone-key${active ? ' is-active' : ''}${toneClass}`}
              onClick={() => {
                playSwitchDetent();
                onZoneChange(zone.id);
              }}
            >
              {zone.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface DateInstrumentProps {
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
  activeZone: OctagramZone;
  onZoneChange: (zone: OctagramZone) => void;
  showReset?: boolean;
  onReset?: () => void;
}

export function DateInstrument({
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
  showReset = false,
  onReset,
}: DateInstrumentProps) {
  const [editingPartner, setEditingPartner] = useState<'A' | 'B'>('A');

  useEffect(() => {
    if (mode === 'solo') setEditingPartner('A');
  }, [mode]);

  const activeFields = mode === 'pair' && editingPartner === 'B' ? dateB : dateA;
  const activeError = mode === 'pair' && editingPartner === 'B' ? errorB : errorA;
  const handleActiveChange = mode === 'pair' && editingPartner === 'B' ? onDateBChange : onDateAChange;

  return (
    <aside className="ap-console-dock" aria-label="Chart instrument console">
      <span className="ap-rivet is-tl" aria-hidden="true" />
      <span className="ap-rivet is-tr" aria-hidden="true" />
      <span className="ap-rivet is-bl" aria-hidden="true" />
      <span className="ap-rivet is-br" aria-hidden="true" />

      <div className="ap-preset-grid" role="group" aria-label="Public archive chart presets">
        {ARCHIVE_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              className={isActive ? 'ap-preset-btn is-active' : 'ap-preset-btn'}
              aria-pressed={isActive}
              onClick={() => {
                playPlateReveal();
                onSelectPreset(preset);
              }}
            >
              <span className="ap-preset-name">{preset.label}</span>
              <span className="ap-preset-year">{preset.sublabel}</span>
            </button>
          );
        })}
      </div>
      <p className="ap-preset-note">Public archive dates for illustrative demonstration.</p>

      <hr className="ap-console-rule" />

      <div className="ap-mode-bar" role="group" aria-label="Plate calculation mode">
        <button
          type="button"
          className={mode === 'solo' ? 'ap-mode-label is-active' : 'ap-mode-label'}
          onClick={() => {
            if (mode !== 'solo') playSwitchDetent();
            onModeChange('solo');
          }}
        >
          Solo Plate
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={mode === 'pair'}
          aria-label={mode === 'pair' ? 'Switch to Solo Plate mode' : 'Switch to Pair Matrix mode'}
          className={mode === 'pair' ? 'ap-brass-switch is-pair' : 'ap-brass-switch'}
          onClick={() => {
            playSwitchDetent();
            onModeChange(mode === 'pair' ? 'solo' : 'pair');
          }}
        >
          <span className="ap-brass-track" aria-hidden="true">
            <span className="ap-brass-thumb" />
          </span>
        </button>

        <button
          type="button"
          className={mode === 'pair' ? 'ap-mode-label is-active' : 'ap-mode-label'}
          onClick={() => {
            if (mode !== 'pair') playSwitchDetent();
            onModeChange('pair');
          }}
        >
          Pair Matrix
        </button>
      </div>

      {mode === 'pair' && (
        <div className="ap-partner-tabs" role="tablist" aria-label="Select partner date to adjust">
          <button
            type="button"
            role="tab"
            aria-selected={editingPartner === 'A'}
            className={editingPartner === 'A' ? 'ap-partner-tab is-active' : 'ap-partner-tab'}
            onClick={() => {
              if (editingPartner !== 'A') playSwitchDetent();
              setEditingPartner('A');
            }}
          >
            {dateA.name.trim() || 'Partner A'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={editingPartner === 'B'}
            className={editingPartner === 'B' ? 'ap-partner-tab is-active' : 'ap-partner-tab'}
            onClick={() => {
              if (editingPartner !== 'B') playSwitchDetent();
              setEditingPartner('B');
            }}
          >
            {dateB.name.trim() || 'Partner B'}
          </button>
        </div>
      )}

      <HorologicalDateDials
        idPrefix={mode === 'pair' ? `pair-${editingPartner.toLowerCase()}` : 'solo-a'}
        fields={activeFields}
        onChange={handleActiveChange}
        error={activeError}
        namePlaceholder={
          mode === 'pair'
            ? editingPartner === 'A'
              ? 'Partner A name (optional)'
              : 'Partner B name (optional)'
            : 'Name or initials (optional)'
        }
      />

      <hr className="ap-console-rule" />

      <ZoneSpotlightKeys activeZone={activeZone} onZoneChange={onZoneChange} />

      <div className="ap-console-privacy">
        <Lock size={12} strokeWidth={1.8} color="#5DB399" />
        <span>Calculated locally — birth date stays on device</span>
        {showReset && onReset && (
          <button
            type="button"
            className="ap-reset-btn"
            onClick={onReset}
            title="Reset to preview plate"
            aria-label="Reset to preview plate"
          >
            <RotateCcw size={13} strokeWidth={1.8} />
          </button>
        )}
      </div>
    </aside>
  );
}
