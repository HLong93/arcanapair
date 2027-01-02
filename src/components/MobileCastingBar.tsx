import { memo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import { normalizeSwappedMonthDay, validateDateFields, type DateFields } from '../lib/dateFields';
import { SmartDateBar } from './SmartDateBar';

export interface MobileCastingCommit {
  slot: 'A' | 'B';
  fields: DateFields;
}

export interface MobileCastingBarProps {
  mode: 'solo' | 'pair';
  onModeChange: (mode: 'solo' | 'pair') => void;
  dateA: DateFields;
  dateB: DateFields;
  onDateAChange: (next: DateFields) => void;
  onDateBChange: (next: DateFields) => void;
  errorA?: string | null;
  errorB?: string | null;
  onCast?: (committed?: MobileCastingCommit) => void;
}

/**
 * Mobile-only (<= 768px) obsidian-gold Screen-1 casting bar rendered
 * immediately beneath <Header /> above the Orrery so mobile visitors can
 * enter or paste their birth date without scrolling below the fold.
 */
function MobileCastingBarImpl({
  mode,
  onModeChange,
  dateA,
  dateB,
  onDateAChange,
  onDateBChange,
  errorA,
  errorB,
  onCast,
}: MobileCastingBarProps) {
  const [slot, setSlot] = useState<'A' | 'B'>('A');
  const [showErrors, setShowErrors] = useState(false);
  const [slotPrompt, setSlotPrompt] = useState<string | null>(null);

  const activeFields = mode === 'pair' && slot === 'B' ? dateB : dateA;
  const activeError = mode === 'pair' && slot === 'B' ? errorB : errorA;
  const handleActiveChange = (next: DateFields) => {
    setShowErrors(false);
    setSlotPrompt(null);
    if (mode === 'pair' && slot === 'B') {
      onDateBChange(next);
    } else {
      onDateAChange(next);
    }
  };

  const handleCastClick = () => {
    const normA = normalizeSwappedMonthDay(dateA);
    const normB = normalizeSwappedMonthDay(dateB);
    const effectiveA = normA.swapped ? normA.fields : dateA;
    const effectiveB = normB.swapped ? normB.fields : dateB;
    if (normA.swapped) onDateAChange(effectiveA);
    if (normB.swapped) onDateBChange(effectiveB);

    const checkA = validateDateFields(effectiveA);
    const checkB = validateDateFields(effectiveB);

    // Pair mode slot auto-advance: guide user softly without calling onCast() / firing task_error.
    if (mode === 'pair' && !checkA.valid && slot !== 'A') {
      setSlot('A');
      setShowErrors(false);
      setSlotPrompt("Enter Partner A's birth date first.");
      return;
    }
    if (mode === 'pair' && checkA.valid && !checkB.valid && slot !== 'B') {
      setSlot('B');
      setShowErrors(false);
      setSlotPrompt("Partner A locked in — now enter Partner B's birth date.");
      return;
    }

    // Incomplete fields guide focus inline without firing task_error.
    const hasIncomplete =
      (!checkA.valid && checkA.isIncomplete) ||
      (mode === 'pair' && !checkB.valid && checkB.isIncomplete);
    if (hasIncomplete) {
      setShowErrors(true);
      setSlotPrompt(null);
      const missingField = !checkA.valid ? checkA.field : !checkB.valid ? checkB.field : null;
      if (missingField && typeof document !== 'undefined') {
        const prefix = `mobile-${mode}-${(mode === 'pair' ? slot : 'A').toLowerCase()}`;
        document.getElementById(`${prefix}-${missingField}`)?.focus();
      }
      return;
    }

    setShowErrors(true);
    setSlotPrompt(normA.notice ?? normB.notice ?? null);

    const allValid = checkA.valid && (mode !== 'pair' || checkB.valid);
    if (allValid) {
      playPlateReveal();
    }

    onCast?.(
      normA.swapped
        ? { slot: 'A', fields: effectiveA }
        : normB.swapped
          ? { slot: 'B', fields: effectiveB }
          : undefined
    );

    if (allValid) {
      const orrery = document.querySelector('.ap-orrery-frame');
      if (orrery) {
        orrery.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  return (
    <div
      className="ap-mobile-casting-bar no-print"
      role="region"
      aria-label="Quick birth date casting bar"
      data-clarity-mask="true"
    >
      <div className="ap-mobile-casting-top">
        <div className="ap-mobile-mode-pill" role="tablist" aria-label="Casting mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'solo'}
            className={mode === 'solo' ? 'ap-mobile-mode-btn is-active' : 'ap-mobile-mode-btn'}
            onClick={() => {
              if (mode !== 'solo') {
                playSwitchDetent();
                setShowErrors(false);
                setSlotPrompt(null);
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
            className={mode === 'pair' ? 'ap-mobile-mode-btn is-active' : 'ap-mobile-mode-btn'}
            onClick={() => {
              if (mode !== 'pair') {
                playSwitchDetent();
                setShowErrors(false);
                setSlotPrompt(null);
                onModeChange('pair');
              }
            }}
          >
            Pair
          </button>
        </div>

        {mode === 'pair' && (
          <div className="ap-mobile-slot-pill" role="tablist" aria-label="Select partner date">
            <button
              type="button"
              role="tab"
              aria-selected={slot === 'A'}
              className={slot === 'A' ? 'ap-mobile-slot-btn is-a' : 'ap-mobile-slot-btn'}
              onClick={() => {
                playSwitchDetent();
                setShowErrors(false);
                setSlotPrompt(null);
                setSlot('A');
              }}
            >
              A
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={slot === 'B'}
              className={slot === 'B' ? 'ap-mobile-slot-btn is-b' : 'ap-mobile-slot-btn'}
              onClick={() => {
                playSwitchDetent();
                setShowErrors(false);
                setSlotPrompt(null);
                setSlot('B');
              }}
            >
              B
            </button>
          </div>
        )}

        <button
          type="button"
          className="ap-mobile-cast-btn"
          onClick={handleCastClick}
        >
          <Sparkles size={14} strokeWidth={1.8} />
          <span>Cast</span>
        </button>
      </div>

      <div className="ap-mobile-casting-date">
        <SmartDateBar
          idPrefix={`mobile-${mode}-${slot.toLowerCase()}`}
          fields={activeFields}
          onChange={handleActiveChange}
          error={activeError}
          compact
          popoverPlacement="bottom"
          showErrorsImmediately={showErrors}
          onCommitComplete={(nextFields) =>
            onCast?.({ slot: mode === 'pair' ? slot : 'A', fields: nextFields })
          }
        />
        {slotPrompt && (
          <p
            role="status"
            style={{
              margin: '0.35rem 0 0',
              fontSize: '0.78rem',
              color: 'var(--emerald-glow)',
            }}
          >
            {slotPrompt}
          </p>
        )}
      </div>
    </div>
  );
}

export const MobileCastingBar = memo(MobileCastingBarImpl);
