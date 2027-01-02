// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  formatMonthCompact,
  formatMonthOption,
  matchMonthQuery,
  MONTHS,
  normalizeSwappedMonthDay,
  parseForecastMonthDay,
  parsePastedBirthDate,
  parseTypedForecastInput,
  validateDateFields,
  type DateFields,
} from '../lib/dateFields';
import { finishChartTask, startChartTask } from '../lib/analytics';
import { validateBirthDate } from '../lib/matrix';
import { SmartDateBar } from '../components/SmartDateBar';
import { CommandDock } from '../components/CommandDock';
import { MobileCastingBar } from '../components/MobileCastingBar';
import ForecastPage from '../pages/ForecastPage';

vi.mock('../lib/atelierAudio', () => ({
  playDialTick: vi.fn(),
  playPlateReveal: vi.fn(),
  playSwitchDetent: vi.fn(),
}));
vi.mock('../billing', () => ({
  useBilling: () => ({ ready: true, access: [] }),
}));
vi.mock('../lib/analytics', () => ({
  startChartTask: vi.fn(),
  finishChartTask: vi.fn(),
  track: vi.fn(),
}));

describe('matchMonthQuery', () => {
  it('accepts numeric, abbreviated, full, Roman, and numbered month formats', () => {
    expect(matchMonthQuery('1')).toBe(1);
    expect(matchMonthQuery('07')).toBe(7);
    expect(matchMonthQuery('12')).toBe(12);
    expect(matchMonthQuery('Jan')).toBe(1);
    expect(matchMonthQuery('Jul')).toBe(7);
    expect(matchMonthQuery('Sep')).toBe(9);
    expect(matchMonthQuery('Sept')).toBe(9);
    expect(matchMonthQuery('Sept.')).toBe(9);
    expect(matchMonthQuery('February')).toBe(2);
    expect(matchMonthQuery('September')).toBe(9);
    expect(matchMonthQuery('07 - July')).toBe(7);
    expect(matchMonthQuery('07 — July')).toBe(7);
    expect(matchMonthQuery('12 — December')).toBe(12);
    expect(matchMonthQuery('VII')).toBe(7);
  });

  it('rejects out-of-range, empty, mismatched, or garbage month inputs', () => {
    expect(matchMonthQuery('')).toBeNull();
    expect(matchMonthQuery('0')).toBeNull();
    expect(matchMonthQuery('13')).toBeNull();
    expect(matchMonthQuery('abc')).toBeNull();
    expect(matchMonthQuery('07 - March')).toBeNull();
    expect(matchMonthQuery('99 - July')).toBeNull();
  });
});

describe('validateDateFields and validateBirthDate', () => {
  it('accepts valid leap years and boundary dates including lenient month strings', () => {
    expect(validateBirthDate(2000, 2, 29)).toEqual({ valid: true });
    expect(validateBirthDate(2024, 2, 29)).toEqual({ valid: true });
    expect(
      validateDateFields({ name: '', day: '29', month: '02 - February', year: '2024' })
    ).toEqual({ valid: true, day: 29, month: 2, year: 2024 });
    expect(
      validateDateFields({ name: '', day: '14', month: 'Jul', year: '1988' })
    ).toEqual({ valid: true, day: 14, month: 7, year: 1988 });
  });

  it('returns specific actionable errors for non-leap Feb 29, Feb 30, and 30-day months', () => {
    expect(validateBirthDate(2023, 2, 29)).toEqual({
      valid: false,
      error: 'February 2023 has 28 days (not a leap year).',
    });
    expect(validateBirthDate(1900, 2, 29)).toEqual({
      valid: false,
      error: 'February 1900 has 28 days (not a leap year).',
    });
    expect(validateBirthDate(1998, 2, 30)).toEqual({
      valid: false,
      error: 'February only has 28 days in 1998.',
    });
    expect(validateBirthDate(2000, 2, 30)).toEqual({
      valid: false,
      error: 'February only has 29 days in 2000.',
    });
    expect(validateBirthDate(1995, 4, 31)).toEqual({
      valid: false,
      error: 'April only has 30 days.',
    });

    const febResult = validateDateFields({ name: '', day: '29', month: '2', year: '2023' });
    expect(febResult).toEqual({
      valid: false,
      field: 'day',
      error: 'February 2023 has 28 days (not a leap year).',
      isIncomplete: false,
    });
  });

  it('distinguishes incomplete typing states from out-of-range complete values', () => {
    expect(validateDateFields({ name: '', day: '14', month: '7', year: '199' })).toEqual({
      valid: false,
      field: 'year',
      error: 'Enter a 4-digit birth year (1900–2100).',
      isIncomplete: true,
    });
    expect(validateDateFields({ name: '', day: '14', month: '7', year: '88' })).toEqual({
      valid: false,
      field: 'year',
      error: 'Enter a 4-digit birth year (1900–2100).',
      isIncomplete: true,
    });
    expect(validateDateFields({ name: '', day: '14', month: 'Ju', year: '1988' })).toEqual({
      valid: false,
      field: 'month',
      error: 'Select a month from 01 (January) to 12 (December).',
      isIncomplete: true,
    });
    expect(validateDateFields({ name: '', day: '14', month: '24', year: '1988' })).toEqual({
      valid: false,
      field: 'month',
      error: 'Select a month from 01 (January) to 12 (December).',
      isIncomplete: false,
    });
    expect(validateDateFields({ name: '', day: '14', month: '7', year: '1899' })).toEqual({
      valid: false,
      field: 'year',
      error: 'Year must be between 1900 and 2100.',
      isIncomplete: false,
    });
    expect(validateDateFields({ name: '', day: '14', month: '7', year: '2101' })).toEqual({
      valid: false,
      field: 'year',
      error: 'Year must be between 1900 and 2100.',
      isIncomplete: false,
    });
    expect(validateDateFields({ name: '', day: '0', month: '7', year: '1988' })).toEqual({
      valid: false,
      field: 'day',
      error: 'Enter a day between 1 and 31.',
      isIncomplete: true,
    });
    expect(validateDateFields({ name: '', day: '32', month: '7', year: '1988' })).toEqual({
      valid: false,
      field: 'day',
      error: 'Enter a day between 1 and 31.',
      isIncomplete: false,
    });
  });
});

describe('parseForecastMonthDay', () => {
  it('accepts numeric, abbreviated, full, and numbered months including Feb 29', () => {
    expect(parseForecastMonthDay('7', '14')).toEqual({ valid: true, month: 7, day: 14 });
    expect(parseForecastMonthDay('July', '14')).toEqual({ valid: true, month: 7, day: 14 });
    expect(parseForecastMonthDay('Jul', '14')).toEqual({ valid: true, month: 7, day: 14 });
    expect(parseForecastMonthDay('02 — February', '29')).toEqual({ valid: true, month: 2, day: 29 });
  });

  it('gives clear errors for invalid forecast month or day combinations', () => {
    expect(parseForecastMonthDay('', '14')).toEqual({
      valid: false,
      field: 'month',
      error: 'Select a birth month from 01 (January) to 12 (December).',
      isIncomplete: true,
    });
    expect(parseForecastMonthDay('2', '30')).toEqual({
      valid: false,
      field: 'day',
      error: 'February only has 29 days (leap day welcome).',
      isIncomplete: false,
    });
    expect(parseForecastMonthDay('4', '31')).toEqual({
      valid: false,
      field: 'day',
      error: 'April only has 30 days.',
      isIncomplete: false,
    });
  });

  it('auto-normalizes unambiguous US MM/DD swaps and typed full dates', () => {
    expect(
      normalizeSwappedMonthDay({ name: '', day: '7', month: '24', year: '1988' })
    ).toEqual({
      fields: { name: '', day: '24', month: '7', year: '1988' },
      swapped: true,
      notice: 'Adjusted to 07 - July, Day 24',
    });
    expect(
      normalizeSwappedMonthDay({ name: '', day: '14', month: '7', year: '1988' })
    ).toEqual({
      fields: { name: '', day: '14', month: '7', year: '1988' },
      swapped: false,
    });
    expect(
      normalizeSwappedMonthDay({ name: '', day: '2', month: '31', year: '1988' }).swapped
    ).toBe(false);

    expect(parseTypedForecastInput('07/14/1988', '')).toEqual({
      month: 7,
      day: 14,
      swapped: false,
    });
    expect(parseTypedForecastInput('24', '7')).toEqual({
      month: 7,
      day: 24,
      swapped: true,
      notice: 'Adjusted to 07 - July, Day 24',
    });
  });
});

describe('parsePastedBirthDate', () => {
  it('parses ISO, DMY, MDY, and named-month formats', () => {
    expect(parsePastedBirthDate('1994-09-23')).toEqual({ day: '23', month: '9', year: '1994' });
    expect(parsePastedBirthDate('14/07/1988')).toEqual({ day: '14', month: '7', year: '1988' });
    expect(parsePastedBirthDate('07/14/1988')).toEqual({ day: '14', month: '7', year: '1988' });
    expect(parsePastedBirthDate('14.07.1988')).toEqual({ day: '14', month: '7', year: '1988' });
    expect(parsePastedBirthDate('Jul 14, 1988')).toEqual({ day: '14', month: '7', year: '1988' });
    expect(parsePastedBirthDate('14 Sept 1988')).toEqual({ day: '14', month: '9', year: '1988' });
    expect(parsePastedBirthDate('14-Jul-1988')).toEqual({ day: '14', month: '7', year: '1988' });
  });

  it('rejects impossible calendar dates', () => {
    expect(parsePastedBirthDate('30/02/1995')).toBeNull();
    expect(parsePastedBirthDate('29/02/2023')).toBeNull();
    expect(parsePastedBirthDate('not-a-date')).toBeNull();
  });
});

describe('date input UI controls (desktop & mobile)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  function setInputValue(el: HTMLInputElement, value: string) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  it('renders accessible month combobox, picker toggle, numeric inputMode, placeholders, min/max, and non-interrupting typing & blur validation in SmartDateBar', async () => {
    const onCommit = vi.fn();

    function Harness() {
      const [fields, setFields] = useState<DateFields>({
        name: '',
        day: '14',
        month: '7',
        year: '1988',
      });
      return createElement(SmartDateBar, {
        idPrefix: 'mobile-solo-a',
        fields,
        onChange: setFields,
        compact: true,
        onCommitComplete: onCommit,
      });
    }

    await act(async () => root.render(createElement(Harness)));

    const dayInput = container.querySelector<HTMLInputElement>('#mobile-solo-a-day')!;
    const monthInput = container.querySelector<HTMLInputElement>('#mobile-solo-a-month')!;
    const monthToggle = container.querySelector<HTMLButtonElement>('.ap-smart-month-toggle')!;
    const yearInput = container.querySelector<HTMLInputElement>('#mobile-solo-a-year')!;

    expect(dayInput.inputMode).toBe('numeric');
    expect(dayInput.placeholder).toBe('DD');
    expect(dayInput.min).toBe('1');
    expect(dayInput.max).toBe('31');
    expect(monthInput.inputMode).toBe('text');
    expect(monthInput.placeholder).toBe('MM / Jul');
    expect(monthInput.value).toBe(formatMonthCompact(MONTHS[6]));
    expect(yearInput.inputMode).toBe('numeric');
    expect(yearInput.placeholder).toBe('YYYY');
    expect(yearInput.min).toBe('1900');
    expect(yearInput.max).toBe('2100');
    expect(container.querySelector('[data-clarity-mask="true"]')).not.toBeNull();

    // Tapping picker chevron opens 12 numbered month options without needing keyboard input
    await act(async () => monthToggle.click());
    const options = container.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(12);
    expect(options[6].getAttribute('aria-label')).toBe(formatMonthOption(MONTHS[6]));

    // Typing an invalid month ("24") immediately warns instead of silently reverting
    await act(async () => setInputValue(monthInput, '24'));
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Select a month from 01 (January) to 12 (December).'
    );
    expect(monthInput.getAttribute('aria-invalid')).toBe('true');

    // Typing a full month name ("Jul" -> "July") does NOT prematurely steal focus into yearInput
    await act(async () => {
      monthInput.focus();
      setInputValue(monthInput, 'Jul');
    });
    expect(document.activeElement).toBe(monthInput);
    expect(yearInput.value).toBe('1988');
    await act(async () => setInputValue(monthInput, 'July'));
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(yearInput.value).toBe('1988');

    // Typing an incomplete 3-digit year does not trigger a premature alert before blur
    await act(async () => {
      yearInput.focus();
      setInputValue(yearInput, '199');
    });
    expect(container.querySelector('[role="alert"]')).toBeNull();

    // Blurring the incomplete year surfaces clear 4-digit guidance
    await act(async () => {
      yearInput.blur();
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Enter a 4-digit birth year (1900–2100).'
    );
    expect(yearInput.getAttribute('aria-invalid')).toBe('true');

    // Completing the 4th valid digit clears the alert and emits fresh fields to onCommitComplete
    await act(async () => setInputValue(yearInput, '1992'));
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(onCommit).toHaveBeenCalledWith({
      name: '',
      day: '14',
      month: '7',
      year: '1992',
    });

    // Entering an impossible calendar date (Feb 30, 1998) immediately shows exact guidance without calling onCommitComplete
    onCommit.mockClear();
    await act(async () => setInputValue(dayInput, '30'));
    await act(async () => setInputValue(monthInput, 'Feb'));
    await act(async () => setInputValue(yearInput, '1998'));
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'February only has 28 days in 1998.'
    );
    expect(dayInput.getAttribute('aria-invalid')).toBe('true');
    expect(onCommit).not.toHaveBeenCalled();

    // Entering Feb 29 on non-leap year 2023 surfaces explicit non-leap message
    await act(async () => setInputValue(dayInput, '29'));
    await act(async () => setInputValue(yearInput, '2023'));
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'February 2023 has 28 days (not a leap year).'
    );
  });

  it('passes fresh committed fields from MobileCastingBar onCast and surfaces incomplete errors when Cast is clicked', async () => {
    const onCast = vi.fn();

    function MobileHarness() {
      const [dateA, setDateA] = useState<DateFields>({
        name: '',
        day: '14',
        month: '7',
        year: '199',
      });
      return createElement(MobileCastingBar, {
        mode: 'solo',
        onModeChange: vi.fn(),
        dateA,
        dateB: { name: '', day: '22', month: '11', year: '1991' },
        onDateAChange: setDateA,
        onDateBChange: vi.fn(),
        onCast,
      });
    }

    await act(async () => root.render(createElement(MobileHarness)));

    const castBtn = container.querySelector<HTMLButtonElement>('.ap-mobile-cast-btn')!;
    await act(async () => castBtn.click());
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Enter a 4-digit birth year (1900–2100).'
    );

    const yearInput = container.querySelector<HTMLInputElement>('#mobile-solo-a-year')!;
    await act(async () => setInputValue(yearInput, '1992'));
    expect(onCast).toHaveBeenLastCalledWith({
      slot: 'A',
      fields: { name: '', day: '14', month: '7', year: '1992' },
    });
  });

  it('renders desktop CommandDock with DD/YYYY/month placeholders, 12-month picker, and invalid date alert without hijacking typed month names', async () => {
    function DockHarness() {
      const [dateA, setDateA] = useState<DateFields>({
        name: '',
        day: '14',
        month: '7',
        year: '1988',
      });
      return createElement(CommandDock, {
        mode: 'solo',
        onModeChange: vi.fn(),
        dateA,
        dateB: { name: '', day: '22', month: '11', year: '1991' },
        onDateAChange: setDateA,
        onDateBChange: vi.fn(),
        activePresetId: null,
        onSelectPreset: vi.fn(),
        activeZone: 'all',
        onZoneChange: vi.fn(),
        orreryVariant: 'orrery',
        onToggleVariant: vi.fn(),
        onOpenPoster: vi.fn(),
      });
    }

    await act(async () => root.render(createElement(DockHarness)));

    const dayInput = container.querySelector<HTMLInputElement>('.ap-command-dock .is-day')!;
    const monthInput = container.querySelector<HTMLInputElement>('.ap-command-dock .ap-dock-month-input')!;
    const yearInput = container.querySelector<HTMLInputElement>('.ap-command-dock .is-year')!;

    expect(dayInput.placeholder).toBe('DD');
    expect(dayInput.inputMode).toBe('numeric');
    expect(monthInput.placeholder).toBe('01-12 / Jul');
    expect(monthInput.value).toBe(formatMonthOption(MONTHS[6]));
    expect(yearInput.placeholder).toBe('YYYY');
    expect(yearInput.inputMode).toBe('numeric');

    await act(async () => setInputValue(dayInput, '31'));
    await act(async () => {
      monthInput.focus();
      setInputValue(monthInput, 'Apr');
    });
    expect(document.activeElement).toBe(monthInput);
    expect(yearInput.value).toBe('1988');
    expect(container.querySelector('.ap-dock-error')?.textContent).toBe('April only has 30 days.');
    expect(dayInput.getAttribute('aria-invalid')).toBe('true');
  });

  it('accepts English month names, abbreviations, and picker choices with clear day errors on ForecastPage', async () => {
    await act(async () => root.render(createElement(ForecastPage)));

    const monthInput = container.querySelector<HTMLInputElement>('.forecast-month-input')!;
    const dayInput = container.querySelector<HTMLInputElement>('.forecast-fields input:not(.forecast-month-input)')!;
    const submitBtn = container.querySelector<HTMLButtonElement>('.forecast-fields button[type="submit"]')!;

    expect(monthInput.placeholder).toBe('01-12 or Jul');
    expect(dayInput.placeholder).toBe('DD');
    expect(dayInput.inputMode).toBe('numeric');

    // Submit "February" + 30 -> clear February 29 error
    await act(async () => setInputValue(monthInput, 'February'));
    await act(async () => setInputValue(dayInput, '30'));
    await act(async () => submitBtn.click());
    expect(container.querySelector('#forecast-error')?.textContent).toBe(
      'February only has 29 days (leap day welcome).'
    );

    // Fix to "July" + 14 -> reveals V The Hierophant (previously triggered invalid_date!)
    await act(async () => setInputValue(monthInput, 'July'));
    await act(async () => setInputValue(dayInput, '14'));
    await act(async () => submitBtn.click());
    expect(container.querySelector('#forecast-error')).toBeNull();
    expect(container.textContent).toContain('V The Hierophant');
  });

  it('closes CommandDock month popover immediately when moving focus to year, day, or blurring out after 2-digit day auto-advance', async () => {
    function DockHarness() {
      const [dateA, setDateA] = useState<DateFields>({
        name: '',
        day: '14',
        month: '7',
        year: '1988',
      });
      return createElement(CommandDock, {
        mode: 'solo',
        onModeChange: vi.fn(),
        dateA,
        dateB: { name: '', day: '22', month: '11', year: '1991' },
        onDateAChange: setDateA,
        onDateBChange: vi.fn(),
        activePresetId: null,
        onSelectPreset: vi.fn(),
        activeZone: 'all',
        onZoneChange: vi.fn(),
        orreryVariant: 'orrery',
        onToggleVariant: vi.fn(),
        onOpenPoster: vi.fn(),
      });
    }

    await act(async () => root.render(createElement(DockHarness)));

    const dayInput = container.querySelector<HTMLInputElement>('.ap-command-dock .is-day')!;
    const monthInput = container.querySelector<HTMLInputElement>('.ap-command-dock .ap-dock-month-input')!;
    const yearInput = container.querySelector<HTMLInputElement>('.ap-command-dock .is-year')!;

    // Typing a 2-digit day auto-advances into month and opens the 12-month popover
    await act(async () => {
      dayInput.focus();
      setInputValue(dayInput, '29');
    });
    expect(document.activeElement).toBe(monthInput);
    expect(container.querySelector('.ap-dock-popover')).not.toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('true');

    // Moving focus to yearInput closes the popover immediately
    await act(async () => {
      yearInput.focus();
    });
    expect(container.querySelector('.ap-dock-popover')).toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('false');

    // Re-open via month focus -> moving focus back to dayInput closes it
    await act(async () => {
      monthInput.focus();
    });
    expect(container.querySelector('.ap-dock-popover')).not.toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('true');

    await act(async () => {
      dayInput.focus();
    });
    expect(container.querySelector('.ap-dock-popover')).toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('false');

    // Re-open via month focus -> blurring outside monthBox closes it
    await act(async () => {
      monthInput.focus();
    });
    expect(container.querySelector('.ap-dock-popover')).not.toBeNull();

    await act(async () => {
      monthInput.blur();
    });
    expect(container.querySelector('.ap-dock-popover')).toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('false');
  });

  it('renders compact month label in non-compact SmartDateBar and closes month popover when focusing year, day, or blurring out', async () => {
    function CompatHarness() {
      const [fields, setFields] = useState<DateFields>({
        name: '',
        day: '22',
        month: '11',
        year: '1991',
      });
      return createElement(SmartDateBar, {
        idPrefix: 'compat-b',
        fields,
        onChange: setFields,
        compact: false,
      });
    }

    await act(async () => root.render(createElement(CompatHarness)));

    const dayInput = container.querySelector<HTMLInputElement>('#compat-b-day')!;
    const monthInput = container.querySelector<HTMLInputElement>('#compat-b-month')!;
    const yearInput = container.querySelector<HTMLInputElement>('#compat-b-year')!;

    expect(monthInput.value).toBe(formatMonthCompact(MONTHS[10]));

    // Focusing month in non-compact SmartDateBar opens the 12-month grid with full month aria-labels
    await act(async () => {
      monthInput.focus();
    });
    const popover = container.querySelector('.ap-dock-popover');
    expect(popover).not.toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelectorAll('[role="option"]')[8].getAttribute('aria-label')).toBe(
      formatMonthOption(MONTHS[8])
    );

    // Focusing yearInput closes the popover
    await act(async () => {
      yearInput.focus();
    });
    expect(container.querySelector('.ap-dock-popover')).toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('false');

    // Focusing month then dayInput closes the popover
    await act(async () => {
      monthInput.focus();
    });
    expect(container.querySelector('.ap-dock-popover')).not.toBeNull();
    await act(async () => {
      dayInput.focus();
    });
    expect(container.querySelector('.ap-dock-popover')).toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes ForecastPage month popover when focusing day input or blurring out of the month combobox', async () => {
    await act(async () => root.render(createElement(ForecastPage)));

    const monthInput = container.querySelector<HTMLInputElement>('.forecast-month-input')!;
    const monthToggle = container.querySelector<HTMLButtonElement>('.forecast-select-toggle')!;
    const dayInput = container.querySelector<HTMLInputElement>('.forecast-fields input:not(.forecast-month-input)')!;

    // Open via toggle button -> focusing day input closes the popover
    await act(async () => monthToggle.click());
    expect(container.querySelector('.forecast-month-popover')).not.toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('true');

    await act(async () => {
      dayInput.focus();
    });
    expect(container.querySelector('.forecast-month-popover')).toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('false');

    // Open via ArrowDown on monthInput -> blurring outside monthWrapRef closes the popover
    await act(async () => {
      monthInput.focus();
      monthInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(container.querySelector('.forecast-month-popover')).not.toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('true');

    await act(async () => {
      monthInput.blur();
    });
    expect(container.querySelector('.forecast-month-popover')).toBeNull();
    expect(monthInput.getAttribute('aria-expanded')).toBe('false');
  });

  it('does not call onCast when Pair mode auto-advances A to B or when solo fields are incomplete', async () => {
    const onCast = vi.fn();

    function PairHarness() {
      const [dateA, setDateA] = useState<DateFields>({
        name: '',
        day: '14',
        month: '7',
        year: '1988',
      });
      const [dateB, setDateB] = useState<DateFields>({
        name: '',
        day: '',
        month: '',
        year: '',
      });
      return createElement(MobileCastingBar, {
        mode: 'pair',
        onModeChange: vi.fn(),
        dateA,
        dateB,
        onDateAChange: setDateA,
        onDateBChange: setDateB,
        onCast,
      });
    }

    await act(async () => root.render(createElement(PairHarness)));
    const castBtn = container.querySelector<HTMLButtonElement>('.ap-mobile-cast-btn')!;
    await act(async () => castBtn.click());

    // Switched cleanly to Partner B with gentle inline prompt and zero onCast/task_error.
    expect(onCast).not.toHaveBeenCalled();
    expect(container.querySelector('[role="status"]')?.textContent).toContain("Partner B's birth date");
  });

  it('does not emit task_error on blank ForecastPage submit but still emits on Feb 31 and auto-recovers US MM/DD swap', async () => {
    await act(async () => root.render(createElement(ForecastPage)));
    const monthInput = container.querySelector<HTMLInputElement>('.forecast-month-input')!;
    const dayInput = container.querySelector<HTMLInputElement>('.forecast-fields input:not(.forecast-month-input)')!;
    const submitBtn = container.querySelector<HTMLButtonElement>('.forecast-fields button[type="submit"]')!;

    // Blank submit: guides user, 0 task_start / 0 task_error
    await act(async () => submitBtn.click());
    expect(container.querySelector('#forecast-error')).not.toBeNull();
    expect(startChartTask).not.toHaveBeenCalled();
    expect(finishChartTask).not.toHaveBeenCalled();

    // Complete invalid calendar date (Feb 31): emits invalid_date
    await act(async () => setInputValue(monthInput, '2'));
    await act(async () => setInputValue(dayInput, '31'));
    await act(async () => submitBtn.click());
    expect(finishChartTask).toHaveBeenCalledWith('invalid_date');

    // Unambiguous US MM/DD swap (month=24, day=7): auto-recovers and reveals card
    vi.mocked(finishChartTask).mockClear();
    await act(async () => setInputValue(monthInput, '24'));
    await act(async () => setInputValue(dayInput, '7'));
    await act(async () => submitBtn.click());
    expect(finishChartTask).toHaveBeenCalledWith();
    expect(container.textContent).toContain('2027 Personal Year Card Calculator');
  });
});
