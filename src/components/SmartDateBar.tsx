import { useEffect, useId, useRef, useState } from 'react';
import type { ClipboardEvent as ReactClipboardEvent } from 'react';
import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR } from '../lib/matrix';
import { playDialTick, playPlateReveal } from '../lib/atelierAudio';
import {
  clampInt,
  daysInMonth,
  matchMonthQuery,
  MONTHS,
  parsePastedBirthDate,
  type DateFields,
} from '../lib/dateFields';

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
    if (!parsed) return;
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
      day: curDay > maxDay ? String(maxDay) : fields.day,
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
      day: curDay > maxDay ? String(maxDay) : fields.day,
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
      day: curDay > maxDay ? String(maxDay) : fields.day,
    });
    if (advanceToYear) {
      window.setTimeout(() => {
        yearRef.current?.focus();
        yearRef.current?.select();
      }, 0);
    }
  };

  const monthDisplayValue = monthDraft !== null ? monthDraft : compact ? currentMonth.short : currentMonth.name;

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
              if (matched) {
                const yearNum = Number(fields.year) || 1988;
                const maxDay = daysInMonth(yearNum, matched);
                const curDay = Number(fields.day) || 1;
                onChange({
                  ...fields,
                  month: String(matched),
                  day: curDay > maxDay ? String(maxDay) : fields.day,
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
