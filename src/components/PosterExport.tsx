import { useEffect, useMemo, useState } from 'react';
import { Check, Download, FileCode2, Layers, Lock, Sparkles, X } from 'lucide-react';
import type { MatrixChart } from '../types/matrix';
import {
  renderFoilCardDataUrl,
  renderKarmicTailCard,
  renderPosterDataUrl,
  triggerPosterDownload,
  type PosterEdition,
} from '../lib/posterCanvas';
import {
  buildStandaloneMatrixSvg,
  downloadMatrixSvg,
  type SvgExportTheme,
} from '../lib/svgExport';
import { finishToolJob, track, trackEvent } from '../lib/analytics';

export type ExportFormat = 'poster' | 'foil-card' | 'karmic-card' | 'vector-svg';

export interface PosterExportProps {
  chart: MatrixChart;
  open: boolean;
  onClose: () => void;
  initialEdition?: PosterEdition;
  initialFormat?: ExportFormat;
}

const FORMAT_OPTIONS: ReadonlyArray<{
  id: ExportFormat;
  label: string;
  dim: string;
}> = [
  { id: 'poster', label: '9:16 Story PNG', dim: '1080 × 1920' },
  { id: 'foil-card', label: 'Foil Card PNG', dim: '1080 × 1500' },
  { id: 'karmic-card', label: 'Karmic Tail PNG', dim: '1080 × 1350' },
  { id: 'vector-svg', label: 'Clean Vector SVG', dim: 'Scalable SVG' },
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
    subtitle: 'Velvet botanical obsidian with golden lantern light & brass astrolabe',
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
    subtitle: 'Gallery dark vector plate with 39-node octagon, Karmic Tail & Core badges',
    swatchBg: '#08120F',
    swatchBorder: '#DFBA75',
  },
  {
    id: 'parchment',
    name: 'Linen Parchment & Ink',
    subtitle: 'Print-ready archival cotton vector plate ideal for framing or study notes',
    swatchBg: '#F6F0E4',
    swatchBorder: '#A67E3E',
  },
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function getInitialExportDisplayName(chart: MatrixChart): string {
  const raw = (chart.label ?? '').trim();
  if (!raw || raw === chart.birthDateSummary || ISO_DATE_RE.test(raw)) {
    return '';
  }
  return raw;
}

export function PosterExport({
  chart,
  open,
  onClose,
  initialEdition = 'midnight',
  initialFormat = 'poster',
}: PosterExportProps) {
  const [displayName, setDisplayName] = useState(() => getInitialExportDisplayName(chart));
  const [includeDate, setIncludeDate] = useState(false);
  const [edition, setEdition] = useState<PosterEdition>(initialEdition);
  const [svgTheme, setSvgTheme] = useState<SvgExportTheme>(
    initialEdition === 'linen' ? 'parchment' : 'obsidian'
  );
  const [format, setFormat] = useState<ExportFormat>(initialFormat);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDisplayName(getInitialExportDisplayName(chart));
      setEdition(initialEdition);
      setSvgTheme(initialEdition === 'linen' ? 'parchment' : 'obsidian');
      setFormat(initialFormat);
    }
  }, [chart, initialEdition, initialFormat, open]);

  const svgPreviewDataUrl = useMemo(() => {
    if (!open || format !== 'vector-svg') return '';
    const markup = buildStandaloneMatrixSvg(chart, svgTheme, {
      displayName,
      includeDateLabel: includeDate,
    });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  }, [open, format, chart, svgTheme, displayName, includeDate]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    if (format === 'vector-svg') {
      setRendering(false);
      setError(null);
      return () => {
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    let active = true;
    setRendering(true);
    setError(null);

    const task =
      format === 'foil-card'
        ? renderFoilCardDataUrl({
            chart,
            displayName,
            includeDateLabel: includeDate,
            edition,
          })
        : format === 'karmic-card'
          ? renderKarmicTailCard(chart, 1080, 1350, {
              displayName,
              includeDateLabel: includeDate,
              edition,
            })
          : renderPosterDataUrl({
              chart,
              displayName,
              includeDateLabel: includeDate,
              edition,
            });

    task
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to generate print preview.');
        }
      })
      .finally(() => {
        if (active) setRendering(false);
      });

    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, chart, displayName, includeDate, edition, format, onClose]);

  if (!open) return null;

  const isVector = format === 'vector-svg';
  const isCard = format === 'foil-card';
  const isKarmic = format === 'karmic-card';
  const activeFormatMeta =
    FORMAT_OPTIONS.find((item) => item.id === format) ?? FORMAT_OPTIONS[0];
  const previewSrc = isVector ? svgPreviewDataUrl : dataUrl;

  const previewAspect = isVector
    ? '880 / 1080'
    : isKarmic
      ? '4 / 5'
      : isCard
        ? '18 / 25'
        : '9 / 16';

  const handleDownload = () => {
    if (isVector) {
      downloadMatrixSvg(chart, svgTheme, {
        displayName,
        includeDateLabel: includeDate,
      });
      finishToolJob('download');
      track('export', { format: 'vector-svg' });
      trackEvent('poster_exported', {
        kind: chart.kind,
        edition: svgTheme,
        format: 'vector-svg',
        includeDate,
      });
      return;
    }

    if (!dataUrl) return;
    const slug =
      (displayName || 'matrix')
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
    trackEvent('poster_exported', { kind: chart.kind, edition, format, includeDate });
  };

  return (
    <div
      className="ap-backdrop is-centered no-print"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        background: 'rgba(4, 8, 7, 0.84)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        className="ap-modal ap-modal-wide ap-poster-studio"
        role="dialog"
        aria-modal="true"
        aria-labelledby="poster-export-title"
        style={{
          width: 'min(960px, 100%)',
          maxHeight: 'calc(100vh - 2rem)',
          overflowY: 'auto',
          background: 'linear-gradient(180deg, #101B17 0%, #0A1210 100%)',
          color: '#F6F0E4',
          border: '1px solid rgba(217, 179, 114, 0.42)',
          borderRadius: '10px',
          boxShadow:
            '0 34px 76px -12px rgba(0, 0, 0, 0.82), inset 0 1px 0 rgba(255, 245, 214, 0.08)',
          padding: 'clamp(1.2rem, 2.4vw, 1.85rem)',
          colorScheme: 'dark',
        }}
      >
        <div
          className="ap-dialog-head"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '1rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid rgba(217, 179, 114, 0.22)',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <h2
              id="poster-export-title"
              style={{
                margin: 0,
                fontFamily: 'var(--font-display, "Cormorant Garamond", Georgia, serif)',
                fontSize: 'clamp(1.5rem, 2.2vw, 1.88rem)',
                fontWeight: 600,
                color: '#F7E7C4',
                lineHeight: 1.12,
              }}
            >
              Free Collector Export Atelier
            </h2>
            <p
              style={{
                margin: '0.3rem 0 0',
                fontSize: '0.92rem',
                color: '#B8B0A2',
              }}
            >
              Export 4 museum-grade formats ({activeFormatMeta.dim}) locally in your browser with zero watermark and zero server upload.
            </p>
          </div>
          <button
            type="button"
            className="ap-icon-close"
            onClick={onClose}
            aria-label="Close collector print studio"
            style={{
              width: '44px',
              height: '44px',
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              background: '#08100D',
              border: '1px solid rgba(217, 179, 114, 0.28)',
              color: '#F6F0E4',
              cursor: 'pointer',
            }}
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <div
          className="ap-poster-stage"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: '1.5rem',
            alignItems: 'start',
          }}
        >
          {/* Framed Live Collector Print Preview */}
          <div
            className="ap-poster-preview"
            aria-live="polite"
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.15rem',
              borderRadius: '8px',
              background:
                'radial-gradient(ellipse 75% 70% at 50% 42%, rgba(217, 179, 114, 0.1) 0%, #050908 100%)',
              border: '1px solid rgba(217, 179, 114, 0.24)',
              minHeight: '420px',
            }}
          >
            {previewSrc ? (
              <img
                src={previewSrc}
                alt={`Preview of ${activeFormatMeta.label} (${activeFormatMeta.dim}) for ArcanaPair`}
                style={{
                  display: 'block',
                  width: '100%',
                  maxWidth: isVector || isKarmic ? '320px' : isCard ? '305px' : '278px',
                  height: 'auto',
                  aspectRatio: previewAspect,
                  borderRadius: '3px',
                  boxShadow:
                    '0 24px 52px -10px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(217, 179, 114, 0.28)',
                  opacity: rendering ? 0.62 : 1,
                  transition: 'opacity 180ms ease',
                }}
              />
            ) : (
              <span style={{ fontSize: '0.9rem', color: '#B8B0A2' }}>
                {rendering ? 'Engraving collector plate...' : 'Preview unavailable'}
              </span>
            )}
          </div>

          {/* Tactile Printmaker Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.05rem' }}>
            {/* 4-Format Switcher */}
            <div
              role="radiogroup"
              aria-label="Collector export format"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '0.45rem',
                padding: '0.3rem',
                borderRadius: '8px',
                background: '#070E0C',
                border: '1px solid rgba(217, 179, 114, 0.22)',
              }}
            >
              {FORMAT_OPTIONS.map((tab) => {
                const active = format === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setFormat(tab.id)}
                    style={{
                      minHeight: '44px',
                      padding: '0.42rem 0.65rem',
                      borderRadius: '5px',
                      border: active
                        ? '1px solid rgba(217, 179, 114, 0.56)'
                        : '1px solid transparent',
                      background: active
                        ? 'linear-gradient(180deg, #1E312A 0%, #13211C 100%)'
                        : 'transparent',
                      color: active ? '#F7E3B1' : '#B2AA9C',
                      fontSize: '0.82rem',
                      fontWeight: active ? 600 : 500,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.08rem',
                      lineHeight: 1.2,
                    }}
                  >
                    <span>{tab.label}</span>
                    <span style={{ fontSize: '0.68rem', opacity: 0.78 }}>{tab.dim}</span>
                  </button>
                );
              })}
            </div>

            {/* Edition Selector (PNG) OR Vector Theme Toggle (SVG) */}
            {isVector ? (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    color: '#EAD09C',
                    marginBottom: '0.5rem',
                  }}
                >
                  <FileCode2 size={15} strokeWidth={1.7} />
                  <span>Vector Archival Palette</span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Vector SVG palette"
                  style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}
                >
                  {SVG_THEMES.map((item) => {
                    const selected = svgTheme === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSvgTheme(item.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.82rem',
                          width: '100%',
                          minHeight: '56px',
                          padding: '0.68rem 0.82rem',
                          textAlign: 'left',
                          borderRadius: '7px',
                          cursor: 'pointer',
                          background: selected ? '#172621' : '#0A1210',
                          border: selected
                            ? '1px solid #D9B372'
                            : '1px solid rgba(217, 179, 114, 0.2)',
                          color: '#F6F0E4',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '32px',
                            height: '38px',
                            flexShrink: 0,
                            borderRadius: '3px',
                            background: item.swatchBg,
                            border: `1.5px solid ${item.swatchBorder}`,
                          }}
                        />
                        <span style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                          <span
                            style={{
                              fontWeight: 600,
                              fontSize: '0.9rem',
                              color: selected ? '#F6E2B0' : '#F6F0E4',
                            }}
                          >
                            {item.name}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: '#B5AEA0', lineHeight: 1.35 }}>
                            {item.subtitle}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    color: '#EAD09C',
                    marginBottom: '0.5rem',
                  }}
                >
                  <Layers size={15} strokeWidth={1.7} />
                  <span>Collector Edition</span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Collector poster edition"
                  style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}
                >
                  {EDITIONS.map((item) => {
                    const selected = edition === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setEdition(item.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.82rem',
                          width: '100%',
                          minHeight: '56px',
                          padding: '0.66rem 0.82rem',
                          textAlign: 'left',
                          borderRadius: '7px',
                          cursor: 'pointer',
                          background: selected ? '#172621' : '#0A1210',
                          border: selected
                            ? '1px solid #D9B372'
                            : '1px solid rgba(217, 179, 114, 0.2)',
                          boxShadow: selected
                            ? 'inset 0 0 0 1px rgba(217, 179, 114, 0.24)'
                            : 'inset 0 2px 4px rgba(0, 0, 0, 0.35)',
                          color: '#F6F0E4',
                          transition: 'border-color 160ms ease, background-color 160ms ease',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '32px',
                            height: '44px',
                            flexShrink: 0,
                            borderRadius: '2px',
                            background: item.swatchBg,
                            border: `1.5px solid ${item.swatchBorder}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.42)',
                          }}
                        >
                          <span
                            style={{
                              width: '13px',
                              height: '13px',
                              borderRadius: '50%',
                              border: `1.5px solid ${item.swatchAccent}`,
                            }}
                          />
                        </span>
                        <span style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                          <span
                            style={{
                              fontWeight: 600,
                              fontSize: '0.9rem',
                              color: selected ? '#F6E2B0' : '#F6F0E4',
                            }}
                          >
                            {`Edition ${item.numeral} — ${item.name}`}
                          </span>
                          <span
                            style={{
                              fontSize: '0.78rem',
                              color: '#B5AEA0',
                              lineHeight: 1.35,
                            }}
                          >
                            {item.subtitle}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Subject Display Name */}
            <div className="ap-field" style={{ display: 'flex', flexDirection: 'column', gap: '0.38rem' }}>
              <label
                htmlFor="poster-label-input"
                style={{
                  fontSize: '0.86rem',
                  fontWeight: 500,
                  color: '#F6F0E4',
                }}
              >
                Title or initials on print (optional)
              </label>
              <input
                id="poster-label-input"
                type="text"
                maxLength={42}
                className="ap-input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={
                  chart.kind === 'compatibility'
                    ? 'For example, Claire & Julian'
                    : 'For example, Claire'
                }
                style={{
                  width: '100%',
                  minHeight: '42px',
                  padding: '0.64rem 0.85rem',
                  borderRadius: '6px',
                  background: '#08100D',
                  color: '#F6F0E4',
                  border: '1px solid rgba(217, 179, 114, 0.34)',
                  boxShadow: 'inset 0 2px 5px rgba(0, 0, 0, 0.48)',
                  fontSize: '0.94rem',
                }}
              />
            </div>

            {/* Privacy-First Birth Date Opt-In (OFF by default) */}
            {chart.birthDateSummary && (
              <label
                className="ap-check-row"
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.68rem',
                  minHeight: '44px',
                  padding: '0.7rem 0.84rem',
                  borderRadius: '6px',
                  background: 'rgba(8, 15, 13, 0.78)',
                  border: includeDate
                    ? '1px solid rgba(217, 179, 114, 0.45)'
                    : '1px solid rgba(217, 179, 114, 0.2)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  lineHeight: 1.42,
                  color: '#B8B0A2',
                }}
              >
                <input
                  type="checkbox"
                  checked={includeDate}
                  onChange={(e) => setIncludeDate(e.target.checked)}
                  style={{
                    position: 'absolute',
                    opacity: 0,
                    width: '20px',
                    height: '20px',
                    margin: 0,
                    cursor: 'pointer',
                  }}
                />
                <span
                  aria-hidden="true"
                  style={{
                    marginTop: '0.12rem',
                    width: '18px',
                    height: '18px',
                    flexShrink: 0,
                    borderRadius: '4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: includeDate ? '#D9B372' : '#060C0A',
                    border: includeDate
                      ? '1px solid #F7E3B1'
                      : '1px solid rgba(217, 179, 114, 0.48)',
                    boxShadow: includeDate
                      ? '0 0 10px rgba(217, 179, 114, 0.28)'
                      : 'inset 0 1px 3px rgba(0, 0, 0, 0.65)',
                    color: '#0A1210',
                    transition: 'background-color 140ms ease, border-color 140ms ease',
                  }}
                >
                  {includeDate && <Check size={12} strokeWidth={3} />}
                </span>
                <span>
                  Print birth date line ({chart.birthDateSummary}). Hidden by default so you can share publicly without exposing your birth year.
                </span>
              </label>
            )}

            {/* Archival Craft & Privacy Footer Note */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
                borderTop: '1px solid rgba(217, 179, 114, 0.2)',
                paddingTop: '0.78rem',
                fontSize: '0.82rem',
                color: '#9C9486',
                lineHeight: 1.45,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.42rem' }}>
                <Sparkles size={14} strokeWidth={1.7} color="#D9B372" />
                <span>
                  {isVector
                    ? 'Crisp zero-watermark standalone 39-node vector SVG — scales cleanly to any poster size.'
                    : isKarmic
                      ? 'Sized 1080 × 1350 (4:5) showcasing your Karmic Tail triple, shadow insight, and weekly step.'
                      : isCard
                        ? 'Sized 1080 × 1500 for portrait keepsakes, framed mini-prints, and digital albums.'
                        : 'Sized 9:16 for phone wallpapers, Stories, Pinterest, and archival framing.'}
                </span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.42rem' }}>
                <Lock size={14} strokeWidth={1.7} color="#5DB399" />
                <span>Rendered locally in your browser — your birth date never leaves this device.</span>
              </span>
            </div>

            {error && (
              <p
                className="ap-field-error"
                style={{ margin: 0, color: '#F08C74', fontSize: '0.88rem' }}
              >
                {error}
              </p>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '0.1rem' }}>
              <button
                type="button"
                className="ap-btn ap-btn-wax"
                onClick={handleDownload}
                disabled={(!isVector && (!dataUrl || rendering))}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  minHeight: '44px',
                  padding: '0.66rem 1.2rem',
                  borderRadius: '6px',
                  background: 'linear-gradient(180deg, #B5362D 0%, #982721 60%, #7B1C17 100%)',
                  color: '#F8F3EA',
                  border: '1px solid rgba(226, 122, 102, 0.5)',
                  boxShadow: '0 8px 22px -4px rgba(110, 24, 20, 0.65)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: !isVector && (!dataUrl || rendering) ? 'wait' : 'pointer',
                  opacity: !isVector && (!dataUrl || rendering) ? 0.65 : 1,
                }}
              >
                <Download size={16} strokeWidth={1.75} />
                {isVector
                  ? `Download Vector SVG (${svgTheme === 'obsidian' ? 'Obsidian' : 'Parchment'})`
                  : `Download PNG (${activeFormatMeta.dim})`}
              </button>
              <button
                type="button"
                className="ap-btn ap-btn-brass"
                onClick={onClose}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '44px',
                  padding: '0.66rem 1.1rem',
                  borderRadius: '6px',
                  background: 'transparent',
                  color: '#F6F0E4',
                  border: '1px solid rgba(217, 179, 114, 0.42)',
                  fontWeight: 500,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
