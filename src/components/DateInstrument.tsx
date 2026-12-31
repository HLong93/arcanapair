import { useEffect, useId, useRef, useState } from 'react';
import type { ClipboardEvent as ReactClipboardEvent } from 'react';
import { Lock, Minus, Plus, RotateCcw } from 'lucide-react';
import type { OctagramZone } from './OctagramSvg';
import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR, validateBirthDate } from '../lib/matrix';
import { SAMPLE_PERSONAS } from '../data/compatibility';
import { playDialTick, playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';

export interface DateFields {
  name: string;
  day: string;
  month: string;
  year: string;
}

export function sameDate(a: DateFields, b: DateFields): boolean {
  return Number(a.day) === Number(b.day) && Number(a.month) === Number(b.month) && Number(a.year) === Number(b.year);
}

export interface ArchivePreset {
  id: 'kahlo' | 'turing' | 'sagan' | 'pair';
  label: string;
  sublabel: string;
  kind: 'solo' | 'pair';
  dateA: DateFields;
  dateB?: DateFields;
}

function sampleFields(person: typeof SAMPLE_PERSONAS.partnerA | typeof SAMPLE_PERSONAS.partnerB): DateFields {
  return { name: person.name, day: String(person.day), month: String(person.month), year: String(person.year) };
}

export const SAMPLE_PAIR = {
  id: 'pair', label: 'Claire & Julian', sublabel: 'Pair — Shared VIII', kind: 'pair',
  dateA: sampleFields(SAMPLE_PERSONAS.partnerA), dateB: sampleFields(SAMPLE_PERSONAS.partnerB),
} satisfies ArchivePreset;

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
  SAMPLE_PAIR,
];

export const MONTHS = [
  { num: 1, name: 'January', dial: 'Jan', short: 'Jan', roman: 'I' },
  { num: 2, name: 'February', dial: 'Feb', short: 'Feb', roman: 'II' },
  { num: 3, name: 'March', dial: 'March', short: 'Mar', roman: 'III' },
  { num: 4, name: 'April', dial: 'April', short: 'Apr', roman: 'IV' },
  { num: 5, name: 'May', dial: 'May', short: 'May', roman: 'V' },
  { num: 6, name: 'June', dial: 'June', short: 'Jun', roman: 'VI' },
  { num: 7, name: 'July', dial: 'July', short: 'Jul', roman: 'VII' },
  { num: 8, name: 'August', dial: 'Aug', short: 'Aug', roman: 'VIII' },
  { num: 9, name: 'September', dial: 'Sept', short: 'Sep', roman: 'IX' },
  { num: 10, name: 'October', dial: 'Oct', short: 'Oct', roman: 'X' },
  { num: 11, name: 'November', dial: 'Nov', short: 'Nov', roman: 'XI' },
  { num: 12, name: 'December', dial: 'Dec', short: 'Dec', roman: 'XII' },
] as const;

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

export function clampInt(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

export function daysInMonth(year: number, month: number): number {
  const safeYear =
    Number.isInteger(year) && year >= MIN_BIRTH_YEAR && year <= MAX_BIRTH_YEAR ? year : 2000;
  const safeMonth = clampInt(Number.isInteger(month) ? month : 1, 1, 12);
  return new Date(Date.UTC(safeYear, safeMonth, 0)).getUTCDate();
}

/**
 * Matches typed month strings such as "09", "9", "sep", "september", or Roman "ix".
 */
export function matchMonthQuery(raw: string): number | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;

  if (/^\d{1,2}$/.test(cleaned)) {
    const n = Number(cleaned);
    if (n >= 1 && n <= 12) return n;
    return null;
  }

  for (const m of MONTHS) {
    if (
      m.name.toLowerCase().startsWith(cleaned) ||
      m.short.toLowerCase() === cleaned ||
      m.dial.toLowerCase() === cleaned ||
      m.roman.toLowerCase() === cleaned
    ) {
      return m.num;
    }
  }
  return null;
}

/**
 * Parses whole-date pasted strings in ISO, European, US, or written month formats:
 *   - 1994-09-23 / 1994.09.23 / 1994/09/23
 *   - 23.09.1994 / 23/09/1994 / 23-09-1994
 *   - 09/23/1994 / 09-23-1994
 *   - 23 Sep 1994 / September 23, 1994
 */
export function parsePastedBirthDate(
  raw: string
): { day: string; month: string; year: string } | null {
  const text = raw.trim();
  if (!text) return null;

  // 1. YYYY-MM-DD / YYYY/MM/DD / YYYY.MM.DD
  const isoMatch = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(text);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (validateBirthDate(year, month, day).valid) {
      return { day: String(day), month: String(month), year: String(year) };
    }
  }

  // 2. DD.MM.YYYY / DD/MM/YYYY / MM/DD/YYYY / DD-MM-YYYY
  const dmyMatch = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(text);
  if (dmyMatch) {
    const first = Number(dmyMatch[1]);
    const second = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);

    // Unambiguous MM/DD/YYYY when second > 12 and first <= 12
    if (first <= 12 && second > 12 && validateBirthDate(year, first, second).valid) {
      return { day: String(second), month: String(first), year: String(year) };
    }
    // Standard DD/MM/YYYY or DD.MM.YYYY
    if (validateBirthDate(year, second, first).valid) {
      return { day: String(first), month: String(second), year: String(year) };
    }
    // Fallback MM/DD/YYYY
    if (validateBirthDate(year, first, second).valid) {
      return { day: String(second), month: String(first), year: String(year) };
    }
  }

  // 3. Text month: "23 Sep 1994" or "September 23, 1994"
  const dayMonYear = /^(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})$/.exec(text);
  if (dayMonYear) {
    const day = Number(dayMonYear[1]);
    const month = matchMonthQuery(dayMonYear[2]);
    const year = Number(dayMonYear[3]);
    if (month && validateBirthDate(year, month, day).valid) {
      return { day: String(day), month: String(month), year: String(year) };
    }
  }

  const monDayYear = /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(text);
  if (monDayYear) {
    const month = matchMonthQuery(monDayYear[1]);
    const day = Number(monDayYear[2]);
    const year = Number(monDayYear[3]);
    if (month && validateBirthDate(year, month, day).valid) {
      return { day: String(day), month: String(month), year: String(year) };
    }
  }

  return null;
}

/**
 * Shared compact zero-friction DD / Month / YYYY input bar with:
 *   - Auto-select on focus
 *   - Auto-advance Day (2 digits) -> Month -> Year (4 digits)
 *   - Whole-date onPaste handler
 *   - Typeable month ("09", "sep", ArrowUp/Down) + Roman 12-month grid popover (ZERO <select>)
 */
export interface SmartDateBarProps {
  idPrefix: string;
  fields: DateFields;
  onChange: (next: DateFields) => void;
  error?: string | null;
  showName?: boolean;
  namePlaceholder?: string;
  compact?: boolean;
  popoverPlacement?: 'top' | 'bottom';
  onCommitComplete?: () => void;
  /** Preserve impossible dates for explicit validation instead of silently clamping them. */
  strictCalendar?: boolean;
  onInvalidPaste?: () => void;
}

export function SmartDateBar({
  idPrefix,
  fields,
  onChange,
  error,
  showName = false,
  namePlaceholder = 'Name or label (optional)',
  compact = false,
  popoverPlacement = 'bottom',
  onCommitComplete,
  strictCalendar = false,
  onInvalidPaste,
}: SmartDateBarProps) {
  const [monthOpen, setMonthOpen] = useState(false);
  const [monthDraft, setMonthDraft] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dayRef = useRef<HTMLInputElement | null>(null);
  const monthInputRef = useRef<HTMLInputElement | null>(null);
  const yearRef = useRef<HTMLInputElement | null>(null);
  const monthPopoverId = useId();

  useEffect(() => {
    if (!monthOpen) return;
    const onDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setMonthOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMonthOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [monthOpen]);

  const monthNum = clampInt(Number(fields.month) || 7, 1, 12);
  const currentMonth = MONTHS[monthNum - 1] ?? MONTHS[6];

  const handlePaste = (event: ReactClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData?.getData('text') ?? '';
    const parsed = parsePastedBirthDate(pasted);
    if (!parsed) {
      if (strictCalendar && onInvalidPaste && /[-/.]|\s/.test(pasted.trim())) {
        event.preventDefault();
        setMonthDraft(null);
        setMonthOpen(false);
        onInvalidPaste();
      }
      return;
    }
    event.preventDefault();
    playPlateReveal();
    setMonthDraft(null);
    setMonthOpen(false);
    onChange({
      ...fields,
      day: parsed.day,
      month: parsed.month,
      year: parsed.year,
    });
    onCommitComplete?.();
  };

  const stepDay = (delta: number) => {
    const yearNum = Number(fields.year) || 1988;
    const maxDay = daysInMonth(yearNum, monthNum);
    const cur = clampInt(Number(fields.day) || 1, 1, maxDay);
    const next = ((cur - 1 + delta + maxDay) % maxDay) + 1;
    playDialTick();
    onChange({ ...fields, day: String(next) });
  };

  const stepMonth = (delta: number) => {
    const yearNum = Number(fields.year) || 1988;
    const nextMonth = ((monthNum - 1 + delta + 12) % 12) + 1;
    const maxDay = daysInMonth(yearNum, nextMonth);
    const curDay = Number(fields.day) || 1;
    playDialTick();
    setMonthDraft(null);
    onChange({
      ...fields,
      month: String(nextMonth),
      day: !strictCalendar && curDay > maxDay ? String(maxDay) : fields.day,
    });
  };

  const stepYear = (delta: number) => {
    const cur = clampInt(Number(fields.year) || 1988, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR);
    const nextYear = clampInt(cur + delta, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR);
    const maxDay = daysInMonth(nextYear, monthNum);
    const curDay = Number(fields.day) || 1;
    playDialTick();
    onChange({
      ...fields,
      year: String(nextYear),
      day: !strictCalendar && curDay > maxDay ? String(maxDay) : fields.day,
    });
  };

  const handleSelectMonth = (num: number, advanceToYear = true) => {
    const yearNum = Number(fields.year) || 1988;
    const maxDay = daysInMonth(yearNum, num);
    const curDay = Number(fields.day) || 1;
    playDialTick();
    setMonthDraft(null);
    setMonthOpen(false);
    onChange({
      ...fields,
      month: String(num),
      day: !strictCalendar && curDay > maxDay ? String(maxDay) : fields.day,
    });
    if (advanceToYear) {
      window.setTimeout(() => {
        yearRef.current?.focus();
        yearRef.current?.select();
      }, 0);
    }
  };

  const monthDisplayValue = monthDraft !== null ? monthDraft : strictCalendar && !fields.month ? '' : compact ? currentMonth.short : currentMonth.name;

  return (
    <div ref={wrapRef} className="ap-smart-date-wrap">
      <div className={compact ? 'ap-smart-date-pill is-compact' : 'ap-smart-date-pill'}>
        <input
          ref={dayRef}
          id={`${idPrefix}-day`}
          type="text"
          inputMode="numeric"
          maxLength={2}
          className="ap-smart-num is-day"
          aria-label="Birth day (DD)"
          placeholder="DD"
          value={fields.day}
          onFocus={(e) => e.currentTarget.select()}
          onPaste={handlePaste}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
            onChange({ ...fields, day: digits });
            if (digits.length === 2) {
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

        <div className="ap-smart-month-box">
          <input
            ref={monthInputRef}
            id={`${idPrefix}-month`}
            type="text"
            role="combobox"
            aria-label="Birth month (type 01-12 or month name, or click to pick)"
            aria-expanded={monthOpen}
            aria-controls={monthPopoverId}
            aria-autocomplete="list"
            className={compact ? 'ap-smart-month-input is-compact' : 'ap-smart-month-input'}
            value={monthDisplayValue}
            placeholder={strictCalendar ? 'MM' : undefined}
            onFocus={(e) => {
              e.currentTarget.select();
              setMonthOpen(true);
            }}
            onClick={() => {
              setMonthOpen(true);
            }}
            onPaste={handlePaste}
            onChange={(e) => {
              const raw = e.target.value;
              setMonthDraft(raw);
              const matched = matchMonthQuery(raw);
              if (strictCalendar && !matched) onChange({ ...fields, month: '' });
              if (matched) {
                const yearNum = Number(fields.year) || 1988;
                const maxDay = daysInMonth(yearNum, matched);
                const curDay = Number(fields.day) || 1;
                onChange({
                  ...fields,
                  month: String(matched),
                  day: !strictCalendar && curDay > maxDay ? String(maxDay) : fields.day,
                });
                const trimmed = raw.trim();
                const isCompleteNumeric = /^\d{2}$/.test(trimmed) || (/^[2-9]$/.test(trimmed) && trimmed.length === 1);
                const isThreeLetterText = /^[a-zA-Z]{3,}$/.test(trimmed);
                if (isCompleteNumeric || isThreeLetterText) {
                  playDialTick();
                  setMonthDraft(null);
                  setMonthOpen(false);
                  yearRef.current?.focus();
                  yearRef.current?.select();
                }
              }
            }}
            onBlur={() => {
              setMonthDraft(null);
            }}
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
                yearRef.current?.focus();
                yearRef.current?.select();
              } else if (e.key === 'Escape') {
                setMonthDraft(null);
                setMonthOpen(false);
              }
            }}
          />

          {monthOpen && (
            <div
              id={monthPopoverId}
              className={
                popoverPlacement === 'top'
                  ? 'ap-dock-popover'
                  : 'ap-dock-popover is-below'
              }
              role="dialog"
              aria-label="Choose birth month"
            >
              <div className="ap-month-grid">
                {MONTHS.map((m) => (
                  <button
                    key={m.num}
                    type="button"
                    className={m.num === monthNum ? 'ap-month-cell is-active' : 'ap-month-cell'}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelectMonth(m.num, true)}
                  >
                    <span className="ap-month-cell-name">{m.short}</span>
                    <span className="ap-month-cell-roman">{m.roman}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <span className="ap-dock-slash" aria-hidden="true">/</span>

        <input
          ref={yearRef}
          id={`${idPrefix}-year`}
          type="text"
          inputMode="numeric"
          maxLength={4}
          className="ap-smart-num is-year"
          aria-label="Birth year (YYYY)"
          placeholder="YYYY"
          value={fields.year}
          onFocus={(e) => e.currentTarget.select()}
          onPaste={handlePaste}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
            onChange({ ...fields, year: digits });
            if (digits.length === 4) {
              playDialTick();
              onCommitComplete?.();
            }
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

      {showName && (
        <input
          id={`${idPrefix}-name`}
          type="text"
          maxLength={36}
          className="ap-input"
          style={{ minHeight: '42px', fontSize: '0.88rem' }}
          aria-label={namePlaceholder}
          placeholder={namePlaceholder}
          value={fields.name}
          onChange={(e) => onChange({ ...fields, name: e.target.value })}
        />
      )}

      {error && (
        <p role="alert" style={{ fontSize: '0.82rem', color: '#F6B092', margin: 0 }}>
          {error}
        </p>
      )}
    </div>
  );
}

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
