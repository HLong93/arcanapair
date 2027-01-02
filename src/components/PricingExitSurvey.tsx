import { useEffect, useRef, useState } from 'react';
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
      const start = armedAtRef.current ?? Date.now();
      const elapsed = Date.now() - start;
      if (controller.tryTrigger(elapsed)) {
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

  if (!open || disabled) return null;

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

  return (
    <aside
      className="ap-exit-survey no-print"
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
    </aside>
  );
}
