import type {OpenEdition} from '../lib/folio';
import '../styles/karmic-child-pages.css';
import '../styles/home-vitrine.css';
import '../styles/monograph-sheet.css';
import {useBilling} from '../billing';
import { UnlockTrust } from '../components/UnlockTrust';
import { useMemo, useState } from 'react';
import {
  Compass,
  Gift,
  Heart,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { MatrixChart, NodeId } from '../types/matrix';
import { computeSoloMatrix } from '../lib/matrix';
import { validateDateFields } from '../lib/dateFields';
import { synthesizeChildDossier } from '../lib/synthesis';
import { listSavedCharts } from '../lib/vault';
import { getArcana } from '../data/arcana';
import { CHILD_MATRIX_DISCLAIMER, CHILD_MATRIX_INTRO } from '../data/childMatrix';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';
import { SmartDateBar, type DateFields } from '../components/DateInstrument';
import { ArcanaSigil } from '../components/ArcanaSigils';
import { emitCheckoutClick } from '../lib/pricingMicroscope';
import type { AppRoute } from '../components/Header';

export interface ChildMatrixPageProps {
  onNavigate: (path: AppRoute) => void;
  onInspectNode: (chart: MatrixChart, nodeId: NodeId) => void;
  onOpenCheckout: OpenEdition;
  vaultVersion?: number;
}

const DEFAULT_CHILD: DateFields = { name: 'Leo', day: '18', month: '4', year: '2019' };
const DEFAULT_PARENT: DateFields = { name: 'Parent', day: '14', month: '7', year: '1988' };

function parseFields(fields: DateFields) {
  const check = validateDateFields(fields);
  if (!check.valid) return { valid: false as const, error: check.error };
  return { valid: true as const, day: check.day, month: check.month, year: check.year };
}

export function ChildMatrixPage({
  onNavigate,
  onInspectNode,
  onOpenCheckout,
  vaultVersion = 0,
}: ChildMatrixPageProps) {
  const [childFields, setChildFields] = useState<DateFields>(DEFAULT_CHILD);
  const [parentFields, setParentFields] = useState<DateFields>(DEFAULT_PARENT);
  const [includeParent, setIncludeParent] = useState(true);
  const [activeSeasonIdx, setActiveSeasonIdx] = useState(4);

  const billing = useBilling();
  const savedCharts = useMemo(
    () => listSavedCharts(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vaultVersion]
  );

  const parsedChild = useMemo(() => parseFields(childFields), [childFields]);
  const parsedParent = useMemo(() => parseFields(parentFields), [parentFields]);

  const fallbackChild = useMemo(
    () => computeSoloMatrix({ year: 2019, month: 4, day: 18, label: 'Leo' }),
    []
  );

  const childChart = useMemo(() => {
    if (!parsedChild.valid) return fallbackChild;
    return computeSoloMatrix({
      year: parsedChild.year,
      month: parsedChild.month,
      day: parsedChild.day,
      label: childFields.name.trim() || 'Child Chart',
    });
  }, [parsedChild, fallbackChild, childFields.name]);

  const parentChart = useMemo(() => {
    if (!includeParent || !parsedParent.valid) return null;
    return computeSoloMatrix({
      year: parsedParent.year,
      month: parsedParent.month,
      day: parsedParent.day,
      label: parentFields.name.trim() || 'Parent',
    });
  }, [includeParent, parsedParent, parentFields.name]);

  const dossier = useMemo(
    () =>
      synthesizeChildDossier(childChart, {
        birthDate: parsedChild.valid
          ? { year: parsedChild.year, month: parsedChild.month, day: parsedChild.day }
          : undefined,
        parentChart,
      }),
    [childChart, parsedChild, parentChart]
  );

  const coreEntry = getArcana(dossier.temperament.arcana);
  const socialEntry = getArcana(dossier.socialTone.arcana);
  const activeSeason = dossier.earlySeasons[activeSeasonIdx] ?? dossier.earlySeasons[0];

  return (
    <div className="ap-page-stage ap-calculator-page">
      <div className="ap-editorial-shell" style={{ display: 'flex', flexDirection: 'column', gap: '2.1rem' }}>
        <header className="ap-route-hero">
          <div>
            <span className="ap-act-eyebrow">Nurturing parenting &amp; play promptbook</span>
            <h1 style={{ color: 'var(--ivory)' }}>Child Destiny Matrix &amp; Talents Lens</h1>
            <p className="ap-date-hint">Edit the sample date to explore a child’s strengths as conversation prompts.</p>
          </div>
        </header>

        {/* Child Date + Optional Parent Harmony Bridge Inputs */}
        <section className="ap-pair-input-grid" aria-label="Child and optional Parent birth date inputs">
          <div className="ap-v3-folio-card ap-route-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <strong className="font-display" style={{ fontSize: '1.32rem', color: 'var(--gold-bright)' }}>
                Child&apos;s Birth Date — {childChart.label}
              </strong>
              <span className="ap-vertex-chip">
                Core <strong>{coreEntry.roman}</strong>
              </span>
            </div>
            <SmartDateBar
              idPrefix="child-date"
              fields={childFields}
              onChange={setChildFields}
              error={parsedChild.valid ? null : parsedChild.error}
              showName
              namePlaceholder="Child name or nickname (optional)"
            />
          </div>

          <div className="ap-v3-folio-card ap-route-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
              <strong className="font-display" style={{ fontSize: '1.32rem', color: '#6AC2A8' }}>
                Parent × Child Harmony Bridge
              </strong>
              <button
                type="button"
                role="switch"
                aria-checked={includeParent}
                className={includeParent ? 'ap-filter-pill is-active' : 'ap-filter-pill'}
                onClick={() => {
                  playSwitchDetent();
                  setIncludeParent((prev) => !prev);
                }}
              >
                <Users size={14} />
                {includeParent ? 'Bridge On' : 'Add Parent'}
              </button>
            </div>

            {includeParent ? (
              <>
                <SmartDateBar
                  idPrefix="parent-date"
                  fields={parentFields}
                  onChange={setParentFields}
                  error={parsedParent.valid ? null : parsedParent.error}
                  showName
                  namePlaceholder="Parent or caregiver name"
                />
                {savedCharts.length > 0 && (
                  <div className="ap-vault-quickfill">
                    <span style={{ fontSize: '0.76rem', color: 'var(--ivory-subtle)' }}>Pick from Vault:</span>
                    {savedCharts.slice(0, 4).map((rec) => (
                      <button
                        key={rec.id}
                        type="button"
                        className="ap-quickfill-chip"
                        onClick={() => {
                          playPlateReveal();
                          setParentFields({
                            name: rec.name,
                            day: String(rec.birthDate.day),
                            month: String(rec.birthDate.month),
                            year: String(rec.birthDate.year),
                          });
                        }}
                      >
                        {rec.name}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p style={{ fontSize: '0.9rem', color: 'var(--ivory-muted)', lineHeight: 1.6 }}>
                Toggle &ldquo;Add Parent&rdquo; to compare your household cadence with your child&apos;s temperament for calm, everyday communication prompts.
              </p>
            )}
          </div>
        </section>

        {/* Prominent Non-Clinical Cultural Reflection Disclaimer Banner */}
        <aside className="ap-v3-inlay is-emerald" role="note" aria-label="Cultural reflection notice">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
            <ShieldCheck size={19} strokeWidth={1.8} color="#6AC2A8" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
            <p style={{ fontSize: '0.9rem', color: 'var(--ivory)', lineHeight: 1.56 }}>
              <strong>Gentle Cultural Reflection Notice:</strong> {CHILD_MATRIX_DISCLAIMER}
            </p>
          </div>
        </aside>

        <p style={{ marginTop: '0.55rem', color: 'var(--ivory-muted)', maxWidth: '64ch', fontSize: '1.02rem' }}>
          {CHILD_MATRIX_INTRO.lead}
          {' '}<a href="/" className="ap-chart-link">Open the full Destiny Matrix calculator</a>
        </p>

        {/* Core Temperament (E) + Social Tone (A) + Calm Growth Cue */}
        <section className="ap-split-2" aria-label="Temperament and calm communication">
          <article className="ap-v3-folio-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div className="ap-drawer-sigil" aria-hidden="true">
                <ArcanaSigil number={coreEntry.number} size={34} tone="brass" decorative />
              </div>
              <div>
                <span className="ap-act-eyebrow" style={{ marginBottom: '0.1rem' }}>
                  Core Temperament — Center E
                </span>
                <h2 style={{ fontSize: '1.58rem', color: 'var(--ivory)' }}>
                  {coreEntry.roman} {coreEntry.title} ({coreEntry.number})
                </h2>
              </div>
            </div>

            <p style={{ color: 'var(--ivory-muted)', lineHeight: 1.64 }}>
              {dossier.temperament.gift}
            </p>

            <div className="ap-v3-inlay is-emerald">
              <strong style={{ fontSize: '0.85rem', color: 'var(--emerald-glow)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Heart size={14} />
                Calm Caregiver Communication Cue
              </strong>
              <p style={{ fontSize: '0.9rem', color: 'var(--ivory)', marginTop: '0.26rem' }}>
                {dossier.temperament.careCue}
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <button
                type="button"
                className="ap-btn ap-btn-brass"
                onClick={() => onInspectNode(childChart, 'E')}
              >
                <Compass size={15} />
                Inspect Core E Math
              </button>
              <button
                type="button"
                className="ap-btn ap-btn-quiet"
                onClick={() => onNavigate(`/arcana/${coreEntry.number}`)}
              >
                Read full {coreEntry.roman} essay
              </button>
            </div>
          </article>

          <article className="ap-v3-folio-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <span className="ap-act-eyebrow" style={{ marginBottom: '0.1rem' }}>
                Social Tone (Vertex A) &amp; Calm Growth Cue (Tail {dossier.calmGrowthCue.tailKey})
              </span>
              <h2 style={{ fontSize: '1.58rem', color: 'var(--ivory)' }}>
                First Impressions — {socialEntry.roman} {socialEntry.title}
              </h2>
            </div>

            <p style={{ color: 'var(--ivory-muted)', lineHeight: 1.62 }}>
              {dossier.socialTone.lens}
            </p>

            <div className="ap-v3-inlay is-copper">
              <strong style={{ fontSize: '0.85rem', color: 'var(--copper-glow)' }}>
                Calm Growth Cue — {dossier.calmGrowthCue.title} ({dossier.calmGrowthCue.tailKey})
              </strong>
              <p style={{ fontSize: '0.9rem', color: 'var(--ivory)', marginTop: '0.26rem' }}>
                {dossier.calmGrowthCue.gentleGuide}
              </p>
            </div>
          </article>
        </section>

        {/* Natural Talents Triad (B-B1-B2) */}
        <section className="ap-v3-folio-card" aria-labelledby="child-talents-heading">
          <span className="ap-act-eyebrow">Upper Vertical Axis B–B1–B2</span>
          <h2 id="child-talents-heading" style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>
            Natural Talents &amp; Play Palette ({childChart.talents.join(' — ')})
          </h2>
          <div className="ap-child-talents-grid" style={{ marginTop: '1.15rem' }}>
            {dossier.naturalTalents.map((t, idx) => (
              <div key={`${t.arcana}-${idx}`} className="ap-v3-inlay" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="tabular" style={{ fontSize: '0.76rem', color: 'var(--gold)' }}>
                    {idx === 0 ? 'Vertex B (Primary)' : idx === 1 ? 'Node B1 (Craft)' : 'Node B2 (Inner Anchor)'}
                  </span>
                  <strong className="font-lapidary" style={{ color: 'var(--gold-bright)' }}>{t.arcana}</strong>
                </div>
                <strong className="font-display" style={{ fontSize: '1.22rem', color: 'var(--ivory)' }}>
                  {t.title}
                </strong>
                <p style={{ fontSize: '0.89rem', color: 'var(--ivory-muted)', lineHeight: 1.58 }}>
                  {t.lens}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Parent x Child Harmony Bridge (When Enabled) */}
        {dossier.parentBridge && parentChart && (
          <section className="ap-v3-folio-card" style={{ borderColor: 'rgba(106, 194, 168, 0.42)' }} aria-labelledby="parent-bridge-heading">
            <span className="ap-act-eyebrow" style={{ color: 'var(--emerald-glow)' }}>
              Parent ({parentChart.label}) × Child ({childChart.label})
            </span>
            <h2 id="parent-bridge-heading" style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>
              {dossier.parentBridge.headline}
            </h2>
            <p style={{ marginTop: '0.65rem', color: 'var(--ivory-muted)', lineHeight: 1.66, maxWidth: '72ch' }}>
              {dossier.parentBridge.body}
            </p>
            <div className="ap-v3-inlay is-emerald" style={{ marginTop: '1rem' }}>
              <strong style={{ fontSize: '0.84rem', color: 'var(--emerald-glow)' }}>
                Gentle Kitchen-Table Question
              </strong>
              <p style={{ fontSize: '0.94rem', fontStyle: 'italic', color: 'var(--ivory)', marginTop: '0.2rem' }}>
                {dossier.parentBridge.prompt}
              </p>
            </div>
          </section>
        )}

        {/* 0-20 Early Seasons Precision Timeline (16 x 1.25-Year Windows) */}
        <section className="ap-v3-folio-card" aria-labelledby="early-seasons-heading">
          <span className="ap-act-eyebrow">Rule v1.1 1.25-year precision increments</span>
          <h2 id="early-seasons-heading" style={{ color: 'var(--ivory)', fontSize: '1.72rem' }}>
            Early Seasons Timeline (Ages 0 to 20)
          </h2>
          <p style={{ marginTop: '0.4rem', color: 'var(--ivory-muted)', fontSize: '0.94rem' }}>
            Tap any 1.25-year milestone below to read its imaginative play and growth reflection cue.
          </p>

          <div className="ap-early-seasons-rail" role="tablist" aria-label="Select early season milestone">
            {dossier.earlySeasons.map((season, idx) => {
              const active = idx === activeSeasonIdx;
              return (
                <button
                  key={season.startAge}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={active ? 'ap-season-chip is-active' : 'ap-season-chip'}
                  onClick={() => {
                    playSwitchDetent();
                    setActiveSeasonIdx(idx);
                  }}
                >
                  <span className="tabular" style={{ fontSize: '0.73rem', opacity: 0.8 }}>
                    {season.startAge}–{season.endAge}
                  </span>
                  <strong className="font-lapidary">{getArcana(season.arcana).roman}</strong>
                </button>
              );
            })}
          </div>

          {activeSeason && (
            <div className="ap-v3-inlay" style={{ marginTop: '1rem', padding: '1.15rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem' }}>
                <strong className="font-display" style={{ fontSize: '1.3rem', color: 'var(--gold-bright)' }}>
                  Ages {activeSeason.startAge} to {activeSeason.endAge} — {getArcana(activeSeason.arcana).roman}{' '}
                  {getArcana(activeSeason.arcana).title} ({activeSeason.arcana})
                </strong>
                <span className="ap-vertex-chip">1.25-Year Window</span>
              </div>
              <p style={{ marginTop: '0.48rem', fontSize: '0.94rem', color: 'var(--ivory-muted)', lineHeight: 1.62 }}>
                {activeSeason.prompt}
              </p>
            </div>
          )}
        </section>

        {/* Family & Circle 5-Chart Pass CTA */}
        <section className="ap-family-pass-strip" aria-label="Family and Circle Pass offer">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxWidth: '62ch', minWidth: 0 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span className="ap-vertex-chip" style={{ borderColor: 'rgba(217, 179, 114, 0.48)', color: 'var(--gold-bright)' }}>
                <Gift size={12} strokeWidth={1.8} />
                5-Chart Pass
              </span>
              <span className="ap-edition-value-note">
                Up to 5 charts in your local Vault
              </span>
            </div>
            <h3 style={{ fontSize: '1.46rem', color: 'var(--ivory)' }}>
              Print Keepsake Folios for the Whole Household ($29.99)
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--ivory-muted)' }}>
              Unlocks Personal, Couples, and Child Matrix printable A4 monographs for up to 5 saved charts in your browser Vault, plus a Gift Keepsake Certificate.
            </p>
            {!billing.access.includes('family') && <UnlockTrust />}
          </div>
          <button
            type="button"
            className="ap-btn ap-btn-gold"
            disabled={!parsedChild.valid || (includeParent && !parsedParent.valid)}
            onClick={() => {
              emitCheckoutClick(
                { sku: 'family', surface: 'child_pass', source: 'child_matrix' },
                { path: '/child-matrix' },
              );
              onOpenCheckout('family', childChart.label + ' — Family & Circle Vault', {
                dateA:childFields, dateB:includeParent ? parentFields : undefined, view:'child',
                confirmedA:childFields !== DEFAULT_CHILD, confirmedB:includeParent && parentFields !== DEFAULT_PARENT,
              });
            }}
          >
            <Sparkles size={15} />
            {billing.access.includes('family') ? 'Open Child Matrix folio' : 'Unlock Family Pass ($29.99)'}
          </button>
        </section>
      </div>
    </div>
  );
}
