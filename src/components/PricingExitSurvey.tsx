import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { CheckoutSku } from '../types/matrix';
import {
  CHECKOUT_CLICK_WINDOW_EVENT,
  EXIT_SURVEY_MIN_DWELL_MS,
  EXIT_SURVEY_OPTIONS,
  createExitSurveyController,
  shouldTriggerMobileUpwardExit,
  type ExitSurveyReason,
  type MicroscopeSource,
  type MicroscopeSurface,
} from '../lib/pricingMicroscope';
import '../styles/pricing-exit-survey.css';

const CONSENT_PROMPT_SELECTOR = 'aside.ap-analytics-choice.is-prompt';
const MOBILE_OFFER_BAR_SELECTOR = '.ap-mobile-offer-bar';
const MOBILE_OFFER_BAR_GAP_PX = 12;
const MOBILE_OFFER_BAR_MIN_OFFSET_PX = 88;

function hasActiveConsentPrompt(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(document.querySelector(CONSENT_PROMPT_SELECTOR));
}

function measureMobileOfferBarOffset(): number | null {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;
  const bars = document.querySelectorAll<HTMLElement>(MOBILE_OFFER_BAR_SELECTOR);
  let maxOffset: number | null = null;

  for (const el of bars) {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const barRect = el.getBoundingClientRect();
    if (barRect.height <= 0) continue;
    const computedOffset =
      barRect.top > 0 && barRect.top < window.innerHeight
        ? Math.ceil(window.innerHeight - barRect.top + MOBILE_OFFER_BAR_GAP_PX)
        : MOBILE_OFFER_BAR_MIN_OFFSET_PX;
    const offset = Math.max(MOBILE_OFFER_BAR_MIN_OFFSET_PX, computedOffset);
    if (maxOffset === null || offset > maxOffset) {
      maxOffset = offset;
    }
  }

  return maxOffset;
}

export interface PricingExitSurveyProps {
  surface: MicroscopeSurface;
  path: string;
  source?: MicroscopeSource;
  sku?: CheckoutSku;
  armed?: boolean;
  disabled?: boolean;
  minDwellMs?: number;
}

export function PricingExitSurvey({
  surface,
  path,
  source = 'exit_bubble',
  sku,
  armed = true,
  disabled = false,
  minDwellMs = EXIT_SURVEY_MIN_DWELL_MS,
}: PricingExitSurveyProps) {
  const controllerRef = useRef<ReturnType<typeof createExitSurveyController> | null>(null);
  const armedAtRef = useRef<number | null>(null);
  const skuRef = useRef<CheckoutSku | undefined>(sku);
  skuRef.current = sku;
  const hideTimerRef = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mobileBarOffset, setMobileBarOffset] = useState<number | null>(null);

  if (!controllerRef.current && typeof window !== 'undefined') {
    controllerRef.current = createExitSurveyController({
      path,
      surface,
      source,
      sku,
      minDwellMs,
    });
  }

  useEffect(() => {
    if (!controllerRef.current) {
      controllerRef.current = createExitSurveyController({
        path,
        surface,
        source,
        sku,
        minDwellMs,
      });
    }
    const controller = controllerRef.current;

    const onCheckoutClick = () => {
      controller.markCheckoutClicked();
      setOpen(false);
    };

    window.addEventListener(CHECKOUT_CLICK_WINDOW_EVENT, onCheckoutClick);

    if (disabled || !armed) {
      if (disabled) setOpen(false);
      return () => {
        window.removeEventListener(CHECKOUT_CLICK_WINDOW_EVENT, onCheckoutClick);
        window.clearTimeout(hideTimerRef.current);
      };
    }

    if (armedAtRef.current === null) {
      armedAtRef.current = Date.now();
    }

    const trigger = () => {
      if (typeof document !== 'undefined' && document.body?.classList.contains('ap-modal-open')) {
        return;
      }
      if (hasActiveConsentPrompt()) {
        return;
      }
      const start = armedAtRef.current ?? Date.now();
      const elapsed = Date.now() - start;
      if (controller.tryTrigger(elapsed)) {
        setMobileBarOffset(measureMobileOfferBarOffset());
        setOpen(true);
      }
    };

    const onMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget && event.clientY <= 12) trigger();
    };

    const onMouseLeave = (event: MouseEvent) => {
      if (event.clientY <= 12) trigger();
    };

    let maxScrollY = window.scrollY || 0;
    let lastScrollY = maxScrollY;
    let upwardBurstPx = 0;

    const onScroll = () => {
      const currentScrollY = window.scrollY || 0;
      if (currentScrollY > maxScrollY) maxScrollY = currentScrollY;
      if (currentScrollY < lastScrollY) {
        upwardBurstPx += lastScrollY - currentScrollY;
        if (shouldTriggerMobileUpwardExit({ maxScrollY, currentScrollY, upwardBurstPx })) {
          trigger();
        }
      } else if (currentScrollY > lastScrollY) {
        upwardBurstPx = 0;
      }
      lastScrollY = currentScrollY;
    };

    document.addEventListener('mouseout', onMouseOut);
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener(CHECKOUT_CLICK_WINDOW_EVENT, onCheckoutClick);
      document.removeEventListener('mouseout', onMouseOut);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(hideTimerRef.current);
    };
  }, [armed, disabled, minDwellMs, path, source, surface]);

  useEffect(() => {
    if (!open || disabled || typeof window === 'undefined' || typeof document === 'undefined') {
      setMobileBarOffset(null);
      return;
    }

    const syncMobileBarOffset = () => {
      setMobileBarOffset(measureMobileOfferBarOffset());
    };

    syncMobileBarOffset();
    window.addEventListener('scroll', syncMobileBarOffset, { passive: true });
    window.addEventListener('resize', syncMobileBarOffset, { passive: true });

    let observer: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined' && document.body) {
      observer = new MutationObserver((records) => {
        const onlySelf = records.every((record) => {
          const target = record.target;
          return target instanceof Element && Boolean(target.closest('[data-exit-survey]'));
        });
        if (!onlySelf) {
          syncMobileBarOffset();
        }
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style'],
      });
    }

    return () => {
      window.removeEventListener('scroll', syncMobileBarOffset);
      window.removeEventListener('resize', syncMobileBarOffset);
      observer?.disconnect();
    };
  }, [open, disabled]);

  if (!open || disabled) return null;
  if (typeof document === 'undefined' || !document.body) return null;

  const handleDismiss = () => {
    window.clearTimeout(hideTimerRef.current);
    controllerRef.current?.dismiss();
    setOpen(false);
  };

  const handlePick = (reason: ExitSurveyReason) => {
    const ok = controllerRef.current?.submit(reason, skuRef.current);
    if (!ok) return;
    setSubmitted(true);
    hideTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 1600);
  };

  const surveyClassName =
    mobileBarOffset !== null
      ? 'ap-exit-survey no-print ap-exit-survey--above-mobile-bar'
      : 'ap-exit-survey no-print';
  const surveyStyle =
    mobileBarOffset !== null
      ? ({ '--ap-exit-survey-bottom-offset': `${mobileBarOffset}px` } as CSSProperties)
      : undefined;

  return createPortal(
    <aside
      className={surveyClassName}
      style={surveyStyle}
      role="region"
      aria-label="Quick 1-tap question"
      data-exit-survey="true"
    >
      <div className="ap-exit-survey-head">
        <p className="ap-exit-survey-title">Quick 1-tap question: What held you back?</p>
        <button
          type="button"
          className="ap-exit-survey-close"
          aria-label="Dismiss question"
          onClick={handleDismiss}
        >
          ×
        </button>
      </div>

      {submitted ? (
        <p className="ap-exit-survey-thanks" role="status">
          Thanks — noted!
        </p>
      ) : (
        <div className="ap-exit-survey-pills">
          {EXIT_SURVEY_OPTIONS.map((opt) => (
            <button
              key={opt.reason}
              type="button"
              className="ap-exit-survey-pill"
              data-exit-reason={opt.reason}
              onClick={() => handlePick(opt.reason)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </aside>,
    document.body,
  );
}
