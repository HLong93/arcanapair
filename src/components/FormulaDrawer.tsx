import { Fragment, useEffect, useRef } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { MatrixChart, NodeId } from '../types/matrix';
import { getArcana } from '../data/arcana';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { ArcanaSigil } from './ArcanaSigils';
import { playSwitchDetent } from '../lib/atelierAudio';

export interface FormulaDrawerProps {
  chart: MatrixChart;
  nodeId: NodeId | null;
  onClose: () => void;
  onSelectNode: (nodeId: NodeId) => void;
}

export function FormulaDrawer({ chart, nodeId, onClose, onSelectNode }: FormulaDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!nodeId) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      lastFocusedRef.current?.focus?.();
    };
  }, [nodeId, onClose]);

  if (!nodeId) return null;

  const node = chart.nodes[nodeId];
  if (!node) return null;

  const arcana = getArcana(node.value);
  const compatCenter =
    chart.kind === 'compatibility' && nodeId === 'E' ? COMPATIBILITY_DATA[node.value] : null;
  const parentSum = node.parents.reduce((sum, pid) => sum + (chart.nodes[pid]?.value ?? 0), 0);

  return (
    <div
      className="ap-backdrop no-print"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="ap-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="formula-drawer-title"
      >
        <div className="ap-dialog-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem', minWidth: 0 }}>
            <div className="ap-drawer-sigil" aria-hidden="true">
              <ArcanaSigil number={node.value} size={36} tone="brass" decorative />
            </div>
            <div style={{ minWidth: 0 }}>
              <span
                className="tabular font-lapidary"
                style={{
                  fontSize: '0.74rem',
                  letterSpacing: '0.12em',
                  color: 'var(--gold-muted)',
                  display: 'block',
                }}
              >
                NODE {node.id} — ARCANA {arcana.roman} ({node.value})
              </span>
              <h2
                id="formula-drawer-title"
                style={{ fontSize: '1.58rem', lineHeight: 1.12, color: 'var(--ivory)', marginTop: '0.16rem' }}
              >
                {node.label}
              </h2>
              <span
                className="font-display"
                style={{ fontStyle: 'italic', fontSize: '1.08rem', color: 'var(--gold-bright)' }}
              >
                {arcana.roman}. {arcana.title} — {arcana.keyword}
              </span>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="ap-icon-close"
            onClick={onClose}
            aria-label="Close arithmetic proof folio"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Visual Equation Proof */}
        <section aria-labelledby="math-derivation-heading">
          <h3
            id="math-derivation-heading"
            style={{ fontSize: '1.16rem', color: 'var(--ivory)', marginBottom: '0.6rem' }}
          >
            Rule v1.0 arithmetic proof
          </h3>

          {node.parents.length > 0 ? (
            <div className="ap-equation-box" aria-label="Visual equation trace">
              {node.parents.map((pid, idx) => {
                const parent = chart.nodes[pid];
                if (!parent) return null;
                return (
                  <Fragment key={pid}>
                    {idx > 0 && <span className="ap-eq-op">+</span>}
                    <button
                      type="button"
                      className="ap-eq-pill"
                      onClick={() => {
                        playSwitchDetent();
                        onSelectNode(pid);
                      }}
                      title={`Inspect ${parent.label}`}
                    >
                      <span>{parent.shortLabel}</span>
                      <strong style={{ color: 'var(--gold-bright)' }}>{parent.value}</strong>
                    </button>
                  </Fragment>
                );
              })}
              <span className="ap-eq-op">=</span>
              {parentSum > 22 && (
                <>
                  <span className="ap-eq-pill tabular">{parentSum}</span>
                  <ArrowRight size={14} strokeWidth={1.8} color="#D9B372" aria-hidden="true" />
                </>
              )}
              <span className="ap-eq-pill is-result tabular">{node.value}</span>
            </div>
          ) : (
            <div
              className="ap-equation-box tabular"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.16rem',
                fontWeight: 500,
                color: 'var(--gold-bright)',
              }}
            >
              {node.formula}
            </div>
          )}

          <p className="tabular" style={{ marginTop: '0.52rem', fontSize: '0.84rem', color: 'var(--ivory-subtle)' }}>
            Formula record: {node.formula}
          </p>

          {node.steps.length > 0 ? (
            <ol className="ap-trace-list" style={{ marginTop: '0.78rem' }}>
              {node.steps.map((step, index) => (
                <li key={`${step.from}-${step.to}-${index}`} className="ap-trace-step">
                  <span className="tabular" style={{ color: 'var(--ivory-subtle)', fontSize: '0.8rem' }}>
                    Step {index + 1}
                  </span>
                  <span className="tabular" style={{ color: 'var(--ivory)' }}>
                    {step.from} reduced via {step.expression}
                  </span>
                  <strong className="tabular font-lapidary" style={{ fontSize: '1.08rem', color: 'var(--gold-bright)' }}>
                    {step.to}
                  </strong>
                </li>
              ))}
            </ol>
          ) : (
            <p style={{ marginTop: '0.6rem', fontSize: '0.88rem' }}>
              Already between 1 and 22, so no further digit reduction is needed under Rule v1.0.
            </p>
          )}

          {node.note && (
            <p style={{ marginTop: '0.6rem', fontSize: '0.88rem' }}>{node.note}</p>
          )}

          {chart.kind === 'compatibility' && nodeId === 'E' && chart.alternateCenterNote && (
            <div className="ap-v3-inlay is-emerald" style={{ marginTop: '0.9rem' }}>
              <strong style={{ fontSize: '0.85rem', color: 'var(--emerald-glow)', display: 'block' }}>
                Alternate direct-sum comparison
              </strong>
              <p style={{ fontSize: '0.85rem', marginTop: '0.24rem' }}>
                <span className="tabular">{chart.alternateCenterNote.formula}</span> ={' '}
                <strong className="tabular" style={{ color: 'var(--ivory)' }}>
                  {chart.alternateCenterNote.value}
                </strong>
                . {chart.alternateCenterNote.explanation}
              </p>
            </div>
          )}
        </section>

        {/* Clickable Parent Traversal */}
        {node.parents.length > 0 && (
          <section aria-labelledby="parent-nodes-heading">
            <h3
              id="parent-nodes-heading"
              style={{ fontSize: '1.06rem', color: 'var(--ivory)', marginBottom: '0.52rem' }}
            >
              Trace source vertices
            </h3>
            <div className="ap-chip-row">
              {node.parents.map((parentId) => {
                const parent = chart.nodes[parentId];
                if (!parent) return null;
                return (
                  <button
                    key={parentId}
                    type="button"
                    className="ap-parent-chip"
                    onClick={() => {
                      playSwitchDetent();
                      onSelectNode(parentId);
                    }}
                  >
                    <span>{parent.label}</span>
                    <strong className="tabular font-lapidary" style={{ fontSize: '0.92rem', color: 'var(--gold-bright)' }}>
                      {parent.value}
                    </strong>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Tactile Ivory Proof Bookplate Folio */}
        <section
          aria-labelledby="interpretation-heading"
          className="ap-drawer-ivory-folio"
        >
          <div>
            <h3 id="interpretation-heading" style={{ fontSize: '1.3rem', color: 'var(--etch-ink)' }}>
              {compatCenter ? compatCenter.unionTitle : `${arcana.title} in reflection`}
            </h3>
            <p style={{ fontSize: '0.93rem', marginTop: '0.35rem' }}>
              {compatCenter ? compatCenter.gift : arcana.essence}
            </p>
          </div>

          {compatCenter ? (
            <>
              <div>
                <strong style={{ fontSize: '0.85rem', color: 'var(--etch-ink)' }}>Recurring friction</strong>
                <p style={{ fontSize: '0.91rem', marginTop: '0.2rem' }}>{compatCenter.friction}</p>
              </div>
              <div className="ap-inlay is-copper">
                <strong style={{ fontSize: '0.85rem', color: 'var(--copper)' }}>Communication cue</strong>
                <p style={{ fontSize: '0.9rem', marginTop: '0.2rem' }}>{compatCenter.communicationCue}</p>
              </div>
              <div>
                <strong style={{ fontSize: '0.85rem', color: 'var(--etch-ink)' }}>Shared money style</strong>
                <p style={{ fontSize: '0.9rem', marginTop: '0.2rem' }}>{compatCenter.sharedMoneyStyle}</p>
              </div>
            </>
          ) : (
            <>
              <div>
                <strong style={{ fontSize: '0.85rem', color: 'var(--emerald)' }}>Constructive expression</strong>
                <p style={{ fontSize: '0.91rem', marginTop: '0.2rem' }}>{arcana.upright}</p>
              </div>
              <div>
                <strong style={{ fontSize: '0.85rem', color: 'var(--copper)' }}>Shadow habit to notice</strong>
                <p style={{ fontSize: '0.91rem', marginTop: '0.2rem' }}>{arcana.shadow}</p>
              </div>
              <div className="ap-inlay is-copper">
                <strong style={{ fontSize: '0.85rem', color: 'var(--etch-ink)' }}>Reflection prompt</strong>
                <p style={{ fontSize: '0.91rem', marginTop: '0.2rem', fontStyle: 'italic' }}>
                  {arcana.reflectionPrompt}
                </p>
              </div>
              <div>
                <strong style={{ fontSize: '0.85rem', color: 'var(--etch-ink)' }}>Small practical experiment</strong>
                <p style={{ fontSize: '0.91rem', marginTop: '0.2rem' }}>{arcana.firstAction}</p>
              </div>
            </>
          )}
        </section>
      </aside>
    </div>
  );
}
