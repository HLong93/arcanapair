import { useEffect, useId, useRef, useState } from 'react';
import type { ClipboardEvent as ReactClipboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { MAX_BIRTH_YEAR, MIN_BIRTH_YEAR } from '../lib/matrix';
import { playDialTick, playPlateReveal } from '../lib/atelierAudio';
import {
  clampInt,
  daysInMonth,
  formatMonthCompact,
  formatMonthOption,
  matchMonthQuery,
  MONTHS,
  normalizeSwappedMonthDay,
  parsePastedBirthDate,
  validateDateFields,
  type DateFieldName,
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
  showErrorsImmediately?: boolean;
  onCommitComplete?: (next: DateFields) => void;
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
  showErrorsImmediately = false,
  onCommitComplete,
}: SmartDateBarProps) {
  const [focusedField, setFocusedField] = useState<DateFieldName | null>(null);
  const [blurredFields, setBlurredFields] = useState<Partial<Record<DateFieldName, boolean>>>({});
  const [monthOpen, setMonthOpen] = useState(false);
  const [monthDraft, setMonthDraft] = useState<string | null>(null);
  const [autoNotice, setAutoNotice] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const monthBoxRef = useRef<HTMLDivElement | null>(null);
  const dayRef = useRef<HTMLInputElement | null>(null);
  const monthInputRef = useRef<HTMLInputElement | null>(null);
  const yearRef = useRef<HTMLInputElement | null>(null);
  const monthPopoverId = useId();
  const feedbackId = useId();

  useEffect(() => {
    setFocusedField(null);
    setBlurredFields({});
    setMonthDraft(null);
    setMonthOpen(false);
    setAutoNotice(null);
  }, [idPrefix]);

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

  const matchedMonth = matchMonthQuery(fields.month);
  const monthNum = matchedMonth ?? 7;
  const currentMonth = matchedMonth ? MONTHS[matchedMonth - 1] : null;
  const validation = validateDateFields(fields);
  const shouldShowValidationError =
    !validation.valid &&
    (!validation.isIncomplete ||
      showErrorsImmediately ||
      (Boolean(blurredFields[validation.field]) && focusedField !== validation.field));
  const visibleError = !validation.valid
    ? shouldShowValidationError
      ? validation.error
      : null
    : (error ?? null);
  const invalidField = !validation.valid && shouldShowValidationError ? validation.field : null;

  const applySwappedNormalization = (candidate: DateFields): boolean => {
    const normalized = normalizeSwappedMonthDay(candidate);
    if (!normalized.swapped) return false;
    setMonthDraft(null);
    setMonthOpen(false);
    setAutoNotice(normalized.notice ?? null);
    onChange(normalized.fields);
    if (validateDateFields(normalized.fields).valid) {
      onCommitComplete?.(normalized.fields);
    }
    return true;
  };

  const applyTypedFullDate = (raw: string): boolean => {
    const parsed = parsePastedBirthDate(raw);
    if (!parsed) return false;
    playPlateReveal();
    setMonthDraft(null);
    setMonthOpen(false);
    setAutoNotice(null);
    const nextFields: DateFields = {
      ...fields,
      day: parsed.day,
      month: parsed.month,
      year: parsed.year,
    };
    onChange(nextFields);
    onCommitComplete?.(nextFields);
    return true;
  };

  const handlePaste = (event: ReactClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData?.getData('text') ?? '';
    if (!applyTypedFullDate(pasted)) return;
    event.preventDefault();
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
    const nextMonth = ((monthNum - 1 + delta + 12) % 12) + 1;
    playDialTick();
    setMonthDraft(null);
    onChange({ ...fields, month: String(nextMonth) });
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
    playDialTick();
    setMonthDraft(null);
    setMonthOpen(false);
    onChange({ ...fields, month: String(num) });
    if (advanceToYear) {
      window.setTimeout(() => {
        yearRef.current?.focus();
        yearRef.current?.select();
      }, 0);
    }
  };

  const monthDisplayValue =
    monthDraft !== null
      ? monthDraft
      : currentMonth
        ? formatMonthCompact(currentMonth)
        : fields.month;

  return (
    <div ref={wrapRef} className="ap-smart-date-wrap" data-clarity-mask="true">
      <div
        className={[
          'ap-smart-date-pill',
          compact ? 'is-compact' : '',
          visibleError ? 'has-error' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="ap-smart-field is-day-field">
          <label htmlFor={`${idPrefix}-day`} className="ap-smart-field-label">
            Day
          </label>
          <input
            ref={dayRef}
            id={`${idPrefix}-day`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={2}
            min={1}
            max={31}
            className={
              invalidField === 'day'
                ? 'ap-smart-num is-day is-invalid'
                : 'ap-smart-num is-day'
            }
            aria-label="Birth day (1 to 31)"
            aria-invalid={invalidField === 'day' ? 'true' : undefined}
            aria-describedby={visibleError ? feedbackId : undefined}
            placeholder="DD"
            value={fields.day}
            onFocus={(e) => {
              setFocusedField('day');
              setMonthOpen(false);
              e.currentTarget.select();
            }}
            onBlur={() => {
              setFocusedField((cur) => (cur === 'day' ? null : cur));
              setBlurredFields((prev) => ({ ...prev, day: true }));
              applySwappedNormalization(fields);
            }}
            onPaste={handlePaste}
            onChange={(e) => {
              setAutoNotice(null);
              const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
              const nextFields: DateFields = { ...fields, day: digits };
              onChange(nextFields);
              if (digits.length === 2) {
                const dayNum = Number(digits);
                if (dayNum >= 1 && dayNum <= 31) {
                  playDialTick();
                  monthInputRef.current?.focus();
                  monthInputRef.current?.select();
                }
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

        <span className="ap-dock-slash" aria-hidden="true">/</span>

        <div className="ap-smart-field is-month-field">
          <label htmlFor={`${idPrefix}-month`} className="ap-smart-field-label">
            Month
          </label>
          <div ref={monthBoxRef} className="ap-smart-month-box">
            <input
              ref={monthInputRef}
              id={`${idPrefix}-month`}
              type="text"
              inputMode="text"
              autoComplete="off"
              role="combobox"
              aria-label="Birth month (type 01-12 or month name, or use picker button)"
              aria-expanded={monthOpen}
              aria-controls={monthPopoverId}
              aria-autocomplete="list"
              aria-invalid={invalidField === 'month' ? 'true' : undefined}
              aria-describedby={visibleError ? feedbackId : undefined}
              placeholder={compact ? 'MM / Jul' : '01-12 or Month'}
              className={[
                'ap-smart-month-input',
                compact ? 'is-compact' : '',
                invalidField === 'month' ? 'is-invalid' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              value={monthDisplayValue}
              onFocus={(e) => {
                setFocusedField('month');
                e.currentTarget.select();
                if (!compact) setMonthOpen(true);
              }}
              onClick={() => {
                if (!compact) setMonthOpen(true);
              }}
              onPaste={handlePaste}
              onChange={(e) => {
                setAutoNotice(null);
                const raw = e.target.value;
                setMonthDraft(raw);
                const matched = matchMonthQuery(raw);
                if (matched) {
                  onChange({ ...fields, month: String(matched) });
                  const trimmed = raw.trim();
                  const isCompleteNumeric =
                    /^\d{2}$/.test(trimmed) || (/^[2-9]$/.test(trimmed) && trimmed.length === 1);
                  if (isCompleteNumeric) {
                    playDialTick();
                    setMonthDraft(null);
                    setMonthOpen(false);
                    yearRef.current?.focus();
                    yearRef.current?.select();
                  }
                } else {
                  onChange({ ...fields, month: raw });
                }
              }}
              onBlur={(e) => {
                setFocusedField((cur) => (cur === 'month' ? null : cur));
                setBlurredFields((prev) => ({ ...prev, month: true }));
                const candidateRaw = monthDraft ?? fields.month;
                if (!applyTypedFullDate(candidateRaw) && !applySwappedNormalization({ ...fields, month: candidateRaw.trim() })) {
                  if (matchedMonth) {
                    setMonthDraft(null);
                  }
                }
                if (!monthBoxRef.current?.contains(e.relatedTarget as Node | null)) {
                  setMonthOpen(false);
                }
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
                  const candidateRaw = monthDraft ?? fields.month;
                  if (applyTypedFullDate(candidateRaw) || applySwappedNormalization({ ...fields, month: candidateRaw.trim() })) {
                    return;
                  }
                  if (matchedMonth) setMonthDraft(null);
                  setMonthOpen(false);
                  yearRef.current?.focus();
                  yearRef.current?.select();
                } else if (e.key === 'Escape') {
                  if (matchedMonth) setMonthDraft(null);
                  setMonthOpen(false);
                }
              }}
            />

            <button
              type="button"
              className="ap-smart-month-toggle"
              aria-label="Choose birth month from 01 January to 12 December"
              aria-expanded={monthOpen}
              aria-controls={monthPopoverId}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const nextOpen = !monthOpen;
                // Dismiss soft keyboard on mobile before toggling the 12-month grid
                monthInputRef.current?.blur();
                setMonthOpen(nextOpen);
              }}
            >
              <ChevronDown size={compact ? 13 : 14} strokeWidth={1.9} aria-hidden="true" />
            </button>

            {monthOpen && (
              <div
                id={monthPopoverId}
                className={
                  popoverPlacement === 'top'
                    ? 'ap-dock-popover'
                    : 'ap-dock-popover is-below'
                }
                role="listbox"
                aria-label="Choose birth month"
              >
                <div className="ap-month-grid">
                  {MONTHS.map((m) => (
                    <button
                      key={m.num}
                      type="button"
                      role="option"
                      aria-selected={m.num === matchedMonth}
                      aria-label={formatMonthOption(m)}
                      className={m.num === matchedMonth ? 'ap-month-cell is-active' : 'ap-month-cell'}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectMonth(m.num, true)}
                    >
                      <span className="ap-month-cell-code tabular">{m.code}</span>
                      <span className="ap-month-cell-name">{m.short}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <span className="ap-dock-slash" aria-hidden="true">/</span>

        <div className="ap-smart-field is-year-field">
          <label htmlFor={`${idPrefix}-year`} className="ap-smart-field-label">
            Year
          </label>
          <input
            ref={yearRef}
            id={`${idPrefix}-year`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={4}
            min={MIN_BIRTH_YEAR}
            max={MAX_BIRTH_YEAR}
            className={
              invalidField === 'year'
                ? 'ap-smart-num is-year is-invalid'
                : 'ap-smart-num is-year'
            }
            aria-label={`Birth year (4 digits, ${MIN_BIRTH_YEAR} to ${MAX_BIRTH_YEAR})`}
            aria-invalid={invalidField === 'year' ? 'true' : undefined}
            aria-describedby={visibleError ? feedbackId : undefined}
            placeholder="YYYY"
            value={fields.year}
            onFocus={(e) => {
              setFocusedField('year');
              setMonthOpen(false);
              e.currentTarget.select();
            }}
            onBlur={() => {
              setFocusedField((cur) => (cur === 'year' ? null : cur));
              setBlurredFields((prev) => ({ ...prev, year: true }));
            }}
            onPaste={handlePaste}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
              const nextFields: DateFields = { ...fields, year: digits };
              onChange(nextFields);
              if (digits.length === 4) {
                playDialTick();
                if (validateDateFields(nextFields).valid) {
                  onCommitComplete?.(nextFields);
                }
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
      </div>

      <div id={feedbackId} className="ap-smart-feedback-slot">
        {visibleError ? (
          <p role="alert" className="ap-smart-feedback-error">
            {visibleError}
          </p>
        ) : autoNotice ? (
          <p role="status" className="ap-smart-feedback-hint" style={{ color: 'var(--emerald-glow)' }}>
            {autoNotice}
          </p>
        ) : (
          <p className="ap-smart-feedback-hint">
            DD / Month / YYYY — Calculated locally
          </p>
        )}
      </div>

      {showName && (
        <input
          id={`${idPrefix}-name`}
          type="text"
          maxLength={36}
          autoComplete="off"
          className="ap-input"
          style={{ minHeight: '42px', fontSize: '0.88rem' }}
          aria-label={namePlaceholder}
          placeholder={namePlaceholder}
          value={fields.name}
          onChange={(e) => onChange({ ...fields, name: e.target.value })}
        />
      )}
    </div>
  );
}
