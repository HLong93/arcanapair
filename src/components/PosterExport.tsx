import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { MatrixChart } from '../types/matrix';
import {
  buildCompatibilityShareSummary,
  renderFoilCardDataUrl,
  renderForecastShareCardDataUrl,
  renderKarmicTailCard,
  renderPosterDataUrl,
  triggerPosterDownload,
  type PartnerCorePair,
  type PosterEdition,
} from '../lib/posterCanvas';
import {
  buildForecastShareSvg,
  buildStandaloneMatrixSvg,
  downloadForecastShareSvg,
  downloadMatrixSvg,
  type SvgExportTheme,
} from '../lib/svgExport';
import { forecastSummary, type Forecast } from '../lib/forecast';
import { getArcana } from '../data/arcana';
import { describeKarmicTail } from '../data/karmicTails';
import { SITE_ORIGIN } from '../lib/seo';
import { finishToolJob, track, trackEvent } from '../lib/analytics';
import { trapModalTab } from '../lib/modalFocus';
import '../styles/share-export.css';

export type ExportFormat = 'poster' | 'foil-card' | 'karmic-card' | 'vector-svg';

export interface PosterExportProps {
  chart?: MatrixChart;
  forecast?: Forecast;
  partnerCores?: PartnerCorePair;
  open: boolean;
  onClose: () => void;
  initialEdition?: PosterEdition;
  initialFormat?: ExportFormat;
  returnFocusTo?: HTMLElement | null;
}

const MATRIX_FORMAT_OPTIONS: ReadonlyArray<{
  id: ExportFormat;
  label: string;
  dim: string;
}> = [
  { id: 'poster', label: '9:16 Share PNG', dim: '1080 × 1920' },
  { id: 'foil-card', label: 'Foil Card PNG', dim: '1080 × 1500' },
  { id: 'karmic-card', label: 'Karmic Tail PNG', dim: '1080 × 1350' },
  { id: 'vector-svg', label: 'Clean Vector SVG', dim: 'Scalable SVG' },
];

const FORECAST_FORMAT_OPTIONS: ReadonlyArray<{
  id: ExportFormat;
  label: string;
  dim: string;
}> = [
  { id: 'poster', label: '9:16 Share PNG', dim: '1080 × 1920' },
  { id: 'vector-svg', label: '9:16 Vector SVG', dim: 'Scalable 9:16' },
];

const EDITIONS: ReadonlyArray<{
  id: PosterEdition;
  numeral: string;
  name: string;
  subtitle: string;
  swatchBg: string;
  swatchBorder: string;
  swatchAccent: string;
}> = [
  {
    id: 'midnight',
    numeral: 'I',
    name: 'Midnight Celestial Gold',
    subtitle: 'Velvet botanical obsidian with golden lantern light & brass dial',
    swatchBg: '#08120F',
    swatchBorder: '#DFBA75',
    swatchAccent: '#EB8147',
  },
  {
    id: 'linen',
    numeral: 'II',
    name: 'Archival Linen & Copperplate',
    subtitle: 'Handmade cotton rag paper with oxidized copper & botanical sage',
    swatchBg: '#F6F0E4',
    swatchBorder: '#B2A289',
    swatchAccent: '#A83E1E',
  },
  {
    id: 'crimson',
    numeral: 'III',
    name: 'Obsidian Crimson Tarot',
    subtitle: 'Velvet espresso obsidian with lacquered vermilion & brushed gold',
    swatchBg: '#190B0E',
    swatchBorder: '#D8AE68',
    swatchAccent: '#D6483B',
  },
];

const SVG_THEMES: ReadonlyArray<{
  id: SvgExportTheme;
  name: string;
  subtitle: string;
  swatchBg: string;
  swatchBorder: string;
}> = [
  {
    id: 'obsidian',
    name: 'Obsidian & Brushed Gold',
    subtitle: 'Gallery dark vector plate ready for crisp scaling or editing',
    swatchBg: '#08120F',
    swatchBorder: '#DFBA75',
  },
  {
    id: 'parchment',
    name: 'Linen Parchment & Ink',
    subtitle: 'Print-ready archival cotton vector plate ideal for framing or study',
    swatchBg: '#F6F0E4',
    swatchBorder: '#A67E3E',
  },
];

function buildSoloShareSummary(chart: MatrixChart): string {
  const core = getArcana(chart.nodes.E.value);
  const tail = describeKarmicTail(
    chart.karmicTail.inner,
    chart.karmicTail.middle,
    chart.karmicTail.outer
  );
  return [
    `Destiny Matrix Core: ${core.roman} ${core.title} (${core.keyword})`,
    `Karmic Tail: ${chart.karmicTail.key} (${tail.title}) | Talents: ${chart.talents.join('-')}`,
    core.reflectionPrompt,
    `For self-reflection, names and birth dates omitted. Explore at ${SITE_ORIGIN}/`,
  ].join('\n');
}

function isValidRenderedPngDataUrl(url: string): boolean {
  return Boolean(url && url.startsWith('data:image/png;base64,') && url.length >= 120);
}

export function PosterExport({
  chart,
  forecast,
  partnerCores,
  open,
  onClose,
  initialEdition = 'midnight',
  initialFormat = 'poster',
  returnFocusTo = null,
}: PosterExportProps) {
  const isForecast = Boolean(forecast);
  const isCompat = !isForecast && chart?.kind === 'compatibility';
  const resolvedInitialFormat: ExportFormat =
    isForecast && initialFormat !== 'vector-svg' ? 'poster' : initialFormat;
  const isVisible = open && Boolean(chart || forecast);

  // Privacy-first defaults: names and birth dates are ALWAYS excluded unless explicitly opted in.
  const [includeName, setIncludeName] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [includeDate, setIncludeDate] = useState(false);
  const [edition, setEdition] = useState<PosterEdition>(initialEdition);
  const [svgTheme, setSvgTheme] = useState<SvgExportTheme>(
    initialEdition === 'linen' ? 'parchment' : 'obsidian'
  );
  const [format, setFormat] = useState<ExportFormat>(resolvedInitialFormat);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [rendering, setRendering] = useState<boolean>(
    isVisible && resolvedInitialFormat !== 'vector-svg'
  );
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [downloadNote, setDownloadNote] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const returnFocusToRef = useRef<HTMLElement | null>(returnFocusTo);
  returnFocusToRef.current = returnFocusTo;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const closingRef = useRef(false);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    onCloseRef.current();
  }, []);

  useEffect(() => {
    if (open) {
      setIncludeName(false);
      setDisplayName('');
      setIncludeDate(false);
      setEdition(initialEdition);
      setSvgTheme(initialEdition === 'linen' ? 'parchment' : 'obsidian');
      setFormat(resolvedInitialFormat);
      setDataUrl('');
      setError(null);
      setCopyStatus('idle');
      setDownloadNote(null);
      setRenderAttempt(0);
      setRendering(Boolean(chart || forecast) && resolvedInitialFormat !== 'vector-svg');
      closingRef.current = false;
    }
  }, [chart, forecast, resolvedInitialFormat, initialEdition, open]);

  // Native modal top-layer boundary: inert background, bidirectional Tab trap, and focus restoration on close.
  useLayoutEffect(() => {
    if (!isVisible) return;
    closingRef.current = false;

    const dialog = dialogRef.current;
    const doc = dialog?.ownerDocument ?? document;
    const active = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
    const explicitOpener = returnFocusToRef.current;
    const opener =
      explicitOpener && explicitOpener.isConnected
        ? explicitOpener
        : active && active !== doc.body && !dialog?.contains(active)
          ? active
          : null;
    previousFocusRef.current = opener;

    const fallbackInertNodes: Array<{
      el: HTMLElement;
      hadInert: boolean;
      prevAriaHidden: string | null;
    }> = [];

    const prevOverflow = doc.body.style.overflow;
    doc.body.style.overflow = 'hidden';

    if (dialog) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else {
        dialog.setAttribute('open', '');
        let current: HTMLElement | null = dialog;
        while (current && current.parentElement && current !== doc.body) {
          const parent: HTMLElement = current.parentElement;
          for (const child of Array.from(parent.children)) {
            if (child === current || !(child instanceof HTMLElement)) continue;
            const hadInert = child.hasAttribute('inert');
            const prevAriaHidden = child.getAttribute('aria-hidden');
            if (!hadInert) child.setAttribute('inert', '');
            child.setAttribute('aria-hidden', 'true');
            fallbackInertNodes.push({ el: child, hadInert, prevAriaHidden });
          }
          current = parent;
        }
      }
    }

    if (closeBtnRef.current) {
      closeBtnRef.current.focus({ preventScroll: true });
    } else {
      panelRef.current?.focus({ preventScroll: true });
    }

    const handleDocKeyDown = (event: globalThis.KeyboardEvent) => {
      const dlg = dialogRef.current;
      if (!dlg) return;
      if (event.key === 'Escape') {
        if (!event.defaultPrevented) {
          event.preventDefault();
          requestClose();
        }
        return;
      }
      if (event.key === 'Tab' && !event.defaultPrevented) {
        trapModalTab(event, dlg);
      }
    };
    doc.addEventListener('keydown', handleDocKeyDown, true);

    return () => {
      doc.removeEventListener('keydown', handleDocKeyDown, true);
      doc.body.style.overflow = prevOverflow;
      if (dialog) {
        if (typeof dialog.close === 'function' && dialog.open) {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
      for (const item of fallbackInertNodes) {
        if (!item.hadInert) item.el.removeAttribute('inert');
        if (item.prevAriaHidden === null) item.el.removeAttribute('aria-hidden');
        else item.el.setAttribute('aria-hidden', item.prevAriaHidden);
      }
      const target = previousFocusRef.current;
      previousFocusRef.current = null;
      if (target && target.isConnected && !target.hasAttribute('disabled')) {
        target.focus({ preventScroll: true });
      }
    };
  }, [isVisible, requestClose]);

  const effectiveDisplayName = includeName ? displayName.trim() : '';

  const fallbackSummaryText = useMemo(() => {
    if (forecast) return forecastSummary(forecast);
    if (!chart) return '';
    if (chart.kind === 'compatibility') {
      return buildCompatibilityShareSummary(chart, partnerCores);
    }
    return buildSoloShareSummary(chart);
  }, [forecast, chart, partnerCores]);

  const svgPreviewDataUrl = useMemo(() => {
    if (!open || format !== 'vector-svg') return '';
    try {
      if (forecast) {
        const markup = buildForecastShareSvg(forecast, svgTheme, {
          displayName: effectiveDisplayName,
          includeNameLabel: includeName,
        });
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
      }
      if (!chart) return '';
      const markup = buildStandaloneMatrixSvg(chart, svgTheme, {
        displayName: effectiveDisplayName,
        includeNameLabel: includeName,
        includeDateLabel: includeDate,
      });
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    } catch {
      return '';
    }
  }, [open, format, forecast, chart, svgTheme, effectiveDisplayName, includeName, includeDate]);

  useEffect(() => {
    if (!open) return;

    if (format === 'vector-svg') {
      setRendering(false);
      setError(null);
      return;
    }

    if (!forecast && !chart) {
      setRendering(false);
      setError('No reading is ready to export yet.');
      return;
    }

    let active = true;
    setRendering(true);
    setError(null);

    const task = forecast
      ? renderForecastShareCardDataUrl({
          reading: forecast,
          displayName: effectiveDisplayName,
          includeNameLabel: includeName,
          edition,
        })
      : format === 'foil-card'
        ? renderFoilCardDataUrl({
            chart: chart!,
            displayName: effectiveDisplayName,
            includeNameLabel: includeName,
            includeDateLabel: includeDate,
            edition,
          })
        : format === 'karmic-card'
          ? renderKarmicTailCard(chart!, 1080, 1350, {
              displayName: effectiveDisplayName,
              includeNameLabel: includeName,
              includeDateLabel: includeDate,
              edition,
            })
          : renderPosterDataUrl({
              chart: chart!,
              displayName: effectiveDisplayName,
              includeNameLabel: includeName,
              includeDateLabel: includeDate,
              edition,
              partnerCores,
            });

    task
      .then((url) => {
        if (!active) return;
        if (!isValidRenderedPngDataUrl(url)) {
          setDataUrl('');
          setError('Browser canvas returned an empty image.');
          return;
        }
        setDataUrl(url);
        setError(null);
      })
      .catch((err) => {
        if (active) {
          setDataUrl('');
          setError(
            err instanceof Error && err.message
              ? err.message
              : 'Canvas image export is unavailable in this browser session.'
          );
        }
      })
      .finally(() => {
        if (active) setRendering(false);
      });

    return () => {
      active = false;
    };
  }, [
    open,
    forecast,
    chart,
    partnerCores,
    effectiveDisplayName,
    includeName,
    includeDate,
    edition,
    format,
    renderAttempt,
  ]);

  if (!isVisible) return null;

  const formatOptions = isForecast ? FORECAST_FORMAT_OPTIONS : MATRIX_FORMAT_OPTIONS;
  const isVector = format === 'vector-svg';
  const isCard = format === 'foil-card';
  const isKarmic = format === 'karmic-card';
  const activeFormatMeta =
    formatOptions.find((item) => item.id === format) ?? formatOptions[0];
  const previewSrc = isVector ? svgPreviewDataUrl : dataUrl;

  const previewAspect = isVector
    ? isForecast
      ? '9 / 16'
      : '880 / 1080'
    : isKarmic
      ? '4 / 5'
      : isCard
        ? '18 / 25'
        : '9 / 16';

  const previewMaxWidth = isVector && !isForecast
    ? '310px'
    : isKarmic
      ? '310px'
      : isCard
        ? '292px'
        : '264px';

  const modalTitle = isForecast
    ? '2027 Vertical Share Card Studio'
    : isCompat
      ? 'Couples 9:16 Share Card Studio'
      : 'Free Collector Export Atelier';

  const modalSubtitle = isForecast
    ? `Preview and download your 2027 Personal Year card (${activeFormatMeta.dim}) locally for Pinterest, TikTok, or Stories.`
    : isCompat
      ? `Preview and download your couples compatibility card (${activeFormatMeta.dim}) locally for Pinterest, TikTok, or Stories.`
      : `Export 4 museum-grade formats (${activeFormatMeta.dim}) locally in your browser with zero watermark and zero server upload.`;

  const svgThemeLabel = svgTheme === 'obsidian' ? 'Obsidian' : 'Parchment';
  const showFallback = !isVector && (Boolean(error) || (!rendering && !previewSrc));
  const fallbackMessage =
    error ?? 'Browser canvas returned an empty image in this session.';

  const handleRetryPng = () => {
    // Keep keyboard focus inside the modal while the retry button unmounts during re-render.
    panelRef.current?.focus({ preventScroll: true });
    setError(null);
    setDataUrl('');
    setDownloadNote(null);
    setRendering(true);
    setRenderAttempt((n) => n + 1);
  };

  const handleSelectFormat = (nextFormat: ExportFormat) => {
    setDownloadNote(null);
    if (nextFormat === 'vector-svg') {
      setFormat('vector-svg');
      setError(null);
      return;
    }
    if (nextFormat === format) {
      if (rendering) return;
      if (!error && isValidRenderedPngDataUrl(dataUrl)) {
        return;
      }
      setError(null);
      setDataUrl('');
      setRendering(true);
      setRenderAttempt((n) => n + 1);
      return;
    }
    setFormat(nextFormat);
    setError(null);
    setDataUrl('');
    setRendering(true);
  };

  const handleSelectEdition = (nextEdition: PosterEdition) => {
    setDownloadNote(null);
    setSvgTheme(nextEdition === 'linen' ? 'parchment' : 'obsidian');
    if (nextEdition === edition) {
      if (rendering) return;
      if (!error && isValidRenderedPngDataUrl(dataUrl)) {
        return;
      }
      setError(null);
      setDataUrl('');
      setRendering(true);
      setRenderAttempt((n) => n + 1);
      return;
    }
    setEdition(nextEdition);
    setError(null);
    setRendering(true);
  };

  const handleSelectSvgTheme = (nextTheme: SvgExportTheme) => {
    setDownloadNote(null);
    setSvgTheme(nextTheme);
  };

  const handleDownloadSvgFallback = () => {
    setDownloadNote(null);
    try {
      const themeChoice: SvgExportTheme = svgTheme;
      const themeLabel = themeChoice === 'obsidian' ? 'Obsidian' : 'Parchment';
      if (forecast) {
        downloadForecastShareSvg(forecast, themeChoice, {
          displayName: effectiveDisplayName,
          includeNameLabel: includeName,
        });
        finishToolJob('download');
        track('export', { format: 'year-card-svg' });
        trackEvent('poster_exported', {
          kind: 'forecast-2027',
          edition: themeChoice,
          format: 'year-card-svg',
          includeName,
        });
      } else if (chart) {
        downloadMatrixSvg(chart, themeChoice, {
          displayName: effectiveDisplayName,
          includeNameLabel: includeName,
          includeDateLabel: includeDate,
        });
        finishToolJob('download');
        track('export', { format: 'vector-svg' });
        trackEvent('poster_exported', {
          kind: chart.kind,
          edition: themeChoice,
          format: 'vector-svg',
          includeName,
          includeDate,
        });
      }
      setDownloadNote(`Vector SVG (${themeLabel}) saved to your device.`);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not download the vector file. Copy the privacy-safe text summary below instead.'
      );
      setCopyStatus('manual');
    }
  };

  const handleCopyFallbackSummary = async () => {
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        setCopyStatus('manual');
        return;
      }
      await navigator.clipboard.writeText(fallbackSummaryText);
      setCopyStatus('copied');
      track('export', {
        format: isForecast ? 'year-card-text' : 'compat-summary-text',
      });
    } catch {
      setCopyStatus('manual');
    }
  };

  const handleDownload = () => {
    setDownloadNote(null);
    if (isVector) {
      handleDownloadSvgFallback();
      return;
    }

    if (!dataUrl) return;

    try {
      if (forecast) {
        const romanSlug = forecast.card.roman.toLowerCase();
        triggerPosterDownload(
          dataUrl,
          `arcanapair-2027-forecast-${romanSlug}-${edition}-1080x1920.png`
        );
        finishToolJob('download');
        track('export', { format: 'year-card-png' });
        trackEvent('poster_exported', {
          kind: 'forecast-2027',
          edition,
          format: 'year-card-png',
          includeName,
        });
        setDownloadNote('9:16 PNG saved locally to your device.');
        return;
      }

      if (!chart) return;
      const slug =
        (effectiveDisplayName || (isCompat ? 'couples-matrix' : 'matrix'))
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 32) || 'matrix';
      const dimSlug = isKarmic
        ? `karmic-tail-${chart.karmicTail.key}-1080x1350`
        : isCard
          ? 'foil-card-1080x1500'
          : '1080x1920';
      triggerPosterDownload(
        dataUrl,
        `arcanapair-${chart.kind}-${edition}-${slug}-${dimSlug}.png`
      );
      finishToolJob('download');
      track('export', { format });
      trackEvent('poster_exported', {
        kind: chart.kind,
        edition,
        format,
        includeName,
        includeDate,
      });
      setDownloadNote(`PNG (${activeFormatMeta.dim}) saved locally to your device.`);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Browser download was interrupted. Try Vector SVG or copy the privacy-safe summary below.'
      );
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="ap-backdrop is-centered no-print ap-export-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-export-title"
      data-export-kind={isForecast ? 'forecast-2027' : chart?.kind ?? 'matrix'}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          if (!event.defaultPrevented) {
            event.preventDefault();
            requestClose();
          }
          return;
        }
        trapModalTab(event, dialogRef.current);
      }}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="ap-modal ap-modal-wide ap-poster-studio ap-export-dialog"
      >
        <div className="ap-export-head">
          <div>
            <h2 id="poster-export-title" className="ap-export-title">
              {modalTitle}
            </h2>
            <p className="ap-export-sub">{modalSubtitle}</p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="ap-export-close"
            onClick={requestClose}
            aria-label="Close share card studio"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <div className="ap-export-stage">
          {/* Framed Live Local Preview Column */}
          <div className="ap-export-preview-col">
            <div className="ap-export-preview-frame" aria-live="polite">
              {showFallback ? (
                <div className="ap-export-fallback" role="alert" data-export-fallback="true">
                  <div className="ap-export-fallback-head">
                    <AlertTriangle size={18} strokeWidth={1.8} aria-hidden="true" />
                    <div>
                      <p className="ap-export-fallback-title">
                        PNG preview could not render on this device
                      </p>
                      <p className="ap-export-fallback-detail">
                        {fallbackMessage} You can retry rendering, download a crisp scalable SVG without Canvas, or copy the privacy-safe text summary.
                      </p>
                    </div>
                  </div>
                  <div className="ap-export-fallback-actions">
                    <button
                      type="button"
                      className="ap-export-action-btn is-secondary"
                      onClick={handleRetryPng}
                    >
                      <RefreshCw size={15} strokeWidth={1.8} aria-hidden="true" />
                      Retry PNG render
                    </button>
                    <button
                      type="button"
                      className="ap-export-action-btn is-secondary"
                      onClick={handleDownloadSvgFallback}
                    >
                      <FileCode2 size={15} strokeWidth={1.8} aria-hidden="true" />
                      {`Download Vector SVG (${svgThemeLabel})`}
                    </button>
                    <button
                      type="button"
                      className="ap-export-action-btn is-secondary"
                      onClick={handleCopyFallbackSummary}
                    >
                      {copyStatus === 'copied' ? (
                        <Check size={15} strokeWidth={1.8} aria-hidden="true" />
                      ) : (
                        <Copy size={15} strokeWidth={1.8} aria-hidden="true" />
                      )}
                      {copyStatus === 'copied' ? 'Summary copied' : 'Copy privacy-safe summary'}
                    </button>
                  </div>
                  {copyStatus === 'copied' && (
                    <p role="status" className="ap-export-status">
                      Privacy-safe summary copied without names, birth dates, or paid report text.
                    </p>
                  )}
                  {copyStatus === 'manual' && (
                    <textarea
                      className="ap-export-fallback-textarea"
                      aria-label="Privacy-safe share summary"
                      readOnly
                      value={fallbackSummaryText}
                      onFocus={(e) => e.target.select()}
                    />
                  )}
                </div>
              ) : previewSrc ? (
                <img
                  src={previewSrc}
                  alt={`Local preview of ${activeFormatMeta.label} (${activeFormatMeta.dim}${isVector ? `, ${svgThemeLabel}` : ''}) for ArcanaPair`}
                  data-export-format={format}
                  data-export-theme={isVector ? svgTheme : edition}
                  className={rendering ? 'ap-export-preview-img is-rendering' : 'ap-export-preview-img'}
                  style={{
                    maxWidth: previewMaxWidth,
                    aspectRatio: previewAspect,
                  }}
                />
              ) : (
                <span role="status" style={{ fontSize: '0.9rem', color: '#B8B0A2' }}>
                  Engraving {activeFormatMeta.label} locally...
                </span>
              )}
            </div>

            <div className="ap-export-preview-meta">
              <span className="tabular">{activeFormatMeta.dim}</span>
              <span className="ap-export-preview-pill">
                <Lock size={13} strokeWidth={1.8} aria-hidden="true" />
                Local browser render only
              </span>
            </div>
          </div>

          {/* Tactile Studio Controls */}
          <div className="ap-export-controls">
            {/* Privacy Default Guarantee Banner */}
            <div className="ap-export-privacy-banner">
              <ShieldCheck size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>
                <strong>Privacy default:</strong> Names, birth dates, and paid private report sections are excluded by default. Nothing is uploaded or posted automatically.
              </span>
            </div>

            {/* Format Switcher */}
            <div
              role="radiogroup"
              aria-label="Share card export format"
              className="ap-export-format-grid"
            >
              {formatOptions.map((tab) => {
                const active = format === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectFormat(tab.id)}
                    className={active ? 'ap-export-format-btn is-active' : 'ap-export-format-btn'}
                  >
                    <span>{tab.label}</span>
                    <span className="ap-export-format-dim">{tab.dim}</span>
                  </button>
                );
              })}
            </div>

            {/* Edition Selector (PNG) OR Vector Theme Toggle (SVG) */}
            {isVector ? (
              <div>
                <div className="ap-export-section-label">
                  <FileCode2 size={15} strokeWidth={1.7} aria-hidden="true" />
                  <span>Vector Archival Palette</span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Vector SVG palette"
                  className="ap-export-editions"
                >
                  {SVG_THEMES.map((item) => {
                    const selected = svgTheme === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleSelectSvgTheme(item.id)}
                        className={selected ? 'ap-export-edition-btn is-selected' : 'ap-export-edition-btn'}
                      >
                        <span
                          aria-hidden="true"
                          className="ap-export-swatch"
                          style={{
                            height: '36px',
                            background: item.swatchBg,
                            border: `1.5px solid ${item.swatchBorder}`,
                          }}
                        />
                        <span className="ap-export-edition-copy">
                          <span className="ap-export-edition-name">{item.name}</span>
                          <span className="ap-export-edition-sub">{item.subtitle}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div>
                <div className="ap-export-section-label">
                  <Layers size={15} strokeWidth={1.7} aria-hidden="true" />
                  <span>Collector Edition</span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Collector card edition"
                  className="ap-export-editions"
                >
                  {EDITIONS.map((item) => {
                    const selected = edition === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleSelectEdition(item.id)}
                        className={selected ? 'ap-export-edition-btn is-selected' : 'ap-export-edition-btn'}
                      >
                        <span
                          aria-hidden="true"
                          className="ap-export-swatch"
                          style={{
                            background: item.swatchBg,
                            border: `1.5px solid ${item.swatchBorder}`,
                          }}
                        >
                          <span
                            className="ap-export-swatch-ring"
                            style={{ border: `1.5px solid ${item.swatchAccent}` }}
                          />
                        </span>
                        <span className="ap-export-edition-copy">
                          <span className="ap-export-edition-name">
                            {`Edition ${item.numeral} — ${item.name}`}
                          </span>
                          <span className="ap-export-edition-sub">{item.subtitle}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Explicit Opt-In Personalization (ALL OFF by default) */}
            <div className="ap-export-optin-group">
              <label className={includeName ? 'ap-export-check-row is-checked' : 'ap-export-check-row'}>
                <input
                  type="checkbox"
                  className="ap-export-check-input"
                  checked={includeName}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIncludeName(checked);
                    if (!checked) setDisplayName('');
                  }}
                />
                <span aria-hidden="true" className="ap-export-check-box">
                  {includeName && <Check size={12} strokeWidth={3} />}
                </span>
                <span>
                  Include optional title or initials on card. Off by default so names stay private when posting publicly.
                </span>
              </label>

              {includeName && (
                <div className="ap-export-name-field">
                  <label htmlFor="poster-label-input">Custom title or initials (optional)</label>
                  <input
                    id="poster-label-input"
                    type="text"
                    maxLength={42}
                    className="ap-input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={
                      isForecast
                        ? 'For example, My 2027 Anchor'
                        : isCompat
                          ? 'For example, C & J'
                          : 'For example, C. B.'
                    }
                  />
                </div>
              )}

              {/* Birth date opt-in ONLY available on solo charts that carry a birthDateSummary (never on couples or 2027 forecast) */}
              {!isForecast && chart?.birthDateSummary && (
                <label className={includeDate ? 'ap-export-check-row is-checked' : 'ap-export-check-row'}>
                  <input
                    type="checkbox"
                    className="ap-export-check-input"
                    checked={includeDate}
                    onChange={(e) => setIncludeDate(e.target.checked)}
                  />
                  <span aria-hidden="true" className="ap-export-check-box">
                    {includeDate && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span>
                    Print birth date line ({chart.birthDateSummary}). Hidden by default so you can share publicly without exposing your birth year.
                  </span>
                </label>
              )}
            </div>

            {/* Craft & Platform Fit Note */}
            <div className="ap-export-notes">
              <span className="ap-export-note-line">
                <Sparkles size={14} strokeWidth={1.7} color="#D9B372" aria-hidden="true" />
                <span>
                  {isVector
                    ? isForecast
                      ? 'Crisp zero-watermark 9:16 vector SVG — scales cleanly for framing or social editing.'
                      : 'Crisp zero-watermark standalone 39-node vector SVG — scales cleanly to any poster size.'
                    : isKarmic
                      ? 'Sized 1080 × 1350 (4:5) showcasing your Karmic Tail triple, shadow insight, and weekly step.'
                      : isCard
                        ? 'Sized 1080 × 1500 for portrait keepsakes, framed mini-prints, and digital albums.'
                        : 'Sized 1080 × 1920 (9:16) with clean safe margins for Pinterest Pins, TikTok, Instagram Stories, and sharing.'}
                </span>
              </span>
              <span className="ap-export-note-line">
                <Lock size={14} strokeWidth={1.7} color="#5DB399" aria-hidden="true" />
                <span>Saved only when you click Download — your chart stays entirely inside this browser tab.</span>
              </span>
            </div>

            {downloadNote && (
              <p role="status" className="ap-export-status">
                {downloadNote}
              </p>
            )}

            {/* Primary Download & Close Controls */}
            <div className="ap-export-actions">
              <button
                type="button"
                className="ap-export-action-btn is-primary"
                onClick={handleDownload}
                disabled={(!isVector && (!dataUrl || rendering || Boolean(error)))}
              >
                <Download size={16} strokeWidth={1.75} aria-hidden="true" />
                {isVector
                  ? `Download Vector SVG (${svgThemeLabel})`
                  : `Download ${activeFormatMeta.label} (${activeFormatMeta.dim})`}
              </button>
              <button
                type="button"
                className="ap-export-action-btn is-secondary"
                onClick={requestClose}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
