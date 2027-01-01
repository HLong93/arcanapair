import { useEffect, useRef, useState } from 'react';
import '../styles/formula-drawer.css';
import '../styles/saved-vault.css';
import {
  BookmarkPlus,
  Check,
  Download,
  GitCompareArrows,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type { BirthDateInput, MatrixChart, SavedChartRecord } from '../types/matrix';
import { formatBirthDateIso, parseBirthDateIso } from '../lib/matrix';
import {
  clearVault,
  deleteSavedChart,
  exportVaultJson,
  listSavedCharts,
  renameSavedChart,
  saveChartRecord,
  VAULT_TAGS,
} from '../lib/vault';
import { getArcana } from '../data/arcana';
import { playPlateReveal, playSwitchDetent } from '../lib/atelierAudio';

export interface SavedChartsDrawerProps {
  open: boolean;
  onClose: () => void;
  activeChart: MatrixChart;
  activeBirthDate?: BirthDateInput | null;
  onLoadSolo: (record: SavedChartRecord) => void;
  onComparePair: (recordA: SavedChartRecord, recordB: SavedChartRecord) => void;
  onVaultChange?: (count: number) => void;
}

export function SavedChartsDrawer({
  open,
  onClose,
  activeChart,
  activeBirthDate,
  onLoadSolo,
  onComparePair,
  onVaultChange,
}: SavedChartsDrawerProps) {
  const [records, setRecords] = useState<SavedChartRecord[]>(() => listSavedCharts());
  const [saveName, setSaveName] = useState('');
  const [saveTag, setSaveTag] = useState<SavedChartRecord['tag']>('Self');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editTag, setEditTag] = useState<SavedChartRecord['tag']>('Self');
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const wasOpenRef = useRef(false);

  // Initialize drawer state strictly ONCE per open transition (never calls onVaultChange!)
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      const latest = listSavedCharts();
      setRecords(latest);
      const rawLabel = (activeChart.label ?? '').trim();
      const isAutoDateLabel =
        !rawLabel ||
        rawLabel === 'Preview plate' ||
        rawLabel === activeChart.birthDateSummary ||
        /^\d{4}-\d{2}-\d{2}$/.test(rawLabel);
      setSaveName(isAutoDateLabel ? '' : rawLabel);
      setConfirmClear(false);
      setStatusMessage(null);
    }
    wasOpenRef.current = open;
  }, [open, activeChart.label, activeChart.birthDateSummary]);

  // Decoupled Escape key listener — never resets form state
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const effectiveBirthDate =
    activeBirthDate ?? parseBirthDateIso(activeChart.birthDateSummary) ?? null;

  const refresh = (notice?: string) => {
    const next = listSavedCharts();
    setRecords(next);
    setSelectedIds((prev) => prev.filter((id) => next.some((r) => r.id === id)));
    onVaultChange?.(next.length);
    if (notice) setStatusMessage(notice);
  };

  const handleSaveCurrent = (event: React.FormEvent) => {
    event.preventDefault();
    if (!effectiveBirthDate) return;
    const fallbackName =
      activeChart.label && activeChart.label !== 'Preview plate'
        ? activeChart.label
        : formatBirthDateIso(effectiveBirthDate);
    const saved = saveChartRecord({
      name: saveName.trim() || fallbackName,
      tag: saveTag,
      birthDate: effectiveBirthDate,
      coreArcana: activeChart.nodes.E.value,
      karmicTailKey: activeChart.karmicTail.key,
    });
    playPlateReveal();
    setSaveName('');
    refresh(`Saved "${saved.name}" to your local browser vault.`);
  };

  const toggleSelectForPair = (id: string) => {
    playSwitchDetent();
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleCompareSelected = () => {
    if (selectedIds.length !== 2) return;
    const recA = records.find((r) => r.id === selectedIds[0]);
    const recB = records.find((r) => r.id === selectedIds[1]);
    if (!recA || !recB) return;
    playPlateReveal();
    onComparePair(recA, recB);
    onClose();
  };

  const startEditing = (rec: SavedChartRecord) => {
    playSwitchDetent();
    setEditingId(rec.id);
    setEditName(rec.name);
    setEditTag(rec.tag);
  };

  const commitEdit = (id: string) => {
    renameSavedChart(id, editName, editTag);
    setEditingId(null);
    playSwitchDetent();
    refresh('Updated chart details.');
  };

  const handleDelete = (id: string, name: string) => {
    deleteSavedChart(id);
    playSwitchDetent();
    refresh(`Removed "${name}" from local storage.`);
  };

  const handleExportJson = () => {
    const json = exportVaultJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `arcanapair-vault-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMessage('Exported local Vault JSON backup.');
  };

  const handleClearAll = () => {
    clearVault();
    setConfirmClear(false);
    setSelectedIds([]);
    refresh('Cleared all charts from local browser storage.');
  };

  return (
    <div
      className="ap-backdrop no-print"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="ap-drawer ap-vault-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-vault-title"
      >
        <div className="ap-dialog-head">
          <div>
            <span className="ap-act-eyebrow" style={{ marginBottom: '0.14rem' }}>
              100% browser-local storage
            </span>
            <h2 id="saved-vault-title" style={{ fontSize: '1.68rem', color: 'var(--ivory)' }}>
              Saved Charts Vault ({records.length})
            </h2>
            <p style={{ fontSize: '0.86rem', marginTop: '0.2rem' }}>
              Save family, partners, or friends on this device and compare any two in one click.
            </p>
          </div>
          <button
            type="button"
            className="ap-icon-close"
            style={{ minWidth: '40px', minHeight: '40px' }}
            onClick={onClose}
            aria-label="Close Saved Charts Vault"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Save Active Chart Form */}
        {effectiveBirthDate && (
          <form onSubmit={handleSaveCurrent} className="ap-v3-inlay" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--gold-bright)' }}>
                Save active chart
              </strong>
              <span className="tabular" style={{ fontSize: '0.8rem', color: 'var(--ivory-muted)' }}>
                {formatBirthDateIso(effectiveBirthDate)} — Core {getArcana(activeChart.nodes.E.value).roman}
              </span>
            </div>

            <input
              type="text"
              maxLength={48}
              className="ap-input"
              aria-label="Chart label to save"
              placeholder="e.g. Elena — Solo Chart"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
            />

            <div className="ap-vault-tag-row" role="group" aria-label="Choose chart tag">
              {VAULT_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={saveTag === tag}
                  className={saveTag === tag ? 'ap-vault-tag-btn is-active' : 'ap-vault-tag-btn'}
                  onClick={() => {
                    playSwitchDetent();
                    setSaveTag(tag);
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>

            <button type="submit" className="ap-btn ap-btn-gold" style={{ width: '100%' }}>
              <BookmarkPlus size={16} strokeWidth={1.8} />
              Save to Local Vault
            </button>
          </form>
        )}

        {statusMessage && (
          <div className="ap-v3-inlay is-emerald" role="status" style={{ fontSize: '0.84rem', color: 'var(--ivory)' }}>
            {statusMessage}
          </div>
        )}

        {/* Compare Any 2 Action Bar */}
        {records.length >= 2 && (
          <div className="ap-vault-compare-bar">
            <span style={{ fontSize: '0.84rem', color: 'var(--ivory-muted)' }}>
              {selectedIds.length === 2
                ? 'Two charts selected for synastry comparison'
                : `Select any 2 charts below (${selectedIds.length}/2)`}
            </span>
            <button
              type="button"
              className="ap-btn ap-btn-wax"
              disabled={selectedIds.length !== 2}
              onClick={handleCompareSelected}
            >
              <GitCompareArrows size={16} strokeWidth={1.8} />
              Compare Pair
            </button>
          </div>
        )}

        {/* Saved Records List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', flex: 1 }}>
          {records.length === 0 ? (
            <div className="ap-v3-inlay" style={{ textAlign: 'center', paddingBlock: '1.5rem' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--ivory-muted)' }}>
                Your local vault is empty. Cast any birth date and save it above — nothing ever leaves your browser.
              </p>
            </div>
          ) : (
            records.map((rec) => {
              const isSelected = selectedIds.includes(rec.id);
              const isEditing = editingId === rec.id;
              const core = getArcana(rec.coreArcana);
              return (
                <div
                  key={rec.id}
                  className={isSelected ? 'ap-vault-record is-selected' : 'ap-vault-record'}
                >
                  {isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      <input
                        type="text"
                        maxLength={48}
                        className="ap-input"
                        aria-label="Edit saved chart name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                      <div className="ap-vault-tag-row">
                        {VAULT_TAGS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            className={editTag === tag ? 'ap-vault-tag-btn is-active' : 'ap-vault-tag-btn'}
                            onClick={() => setEditTag(tag)}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="ap-btn ap-btn-gold"
                          style={{ flex: 1 }}
                          onClick={() => commitEdit(rec.id)}
                        >
                          <Check size={15} />
                          Save
                        </button>
                        <button
                          type="button"
                          className="ap-btn ap-btn-brass"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.65rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                          <button
                            type="button"
                            className={isSelected ? 'ap-vault-check is-checked' : 'ap-vault-check'}
                            aria-pressed={isSelected}
                            aria-label={`Select ${rec.name} for pair comparison`}
                            onClick={() => toggleSelectForPair(rec.id)}
                          >
                            {isSelected && <Check size={14} strokeWidth={2.4} />}
                          </button>
                          <div style={{ minWidth: 0 }}>
                            <strong style={{ display: 'block', fontSize: '0.96rem', color: 'var(--ivory)' }}>
                              {rec.name}
                            </strong>
                            <span className="tabular" style={{ fontSize: '0.8rem', color: 'var(--ivory-muted)' }}>
                              {formatBirthDateIso(rec.birthDate)} | Core {core.roman} ({rec.coreArcana}) | Tail {rec.karmicTailKey}
                            </span>
                          </div>
                        </div>

                        <span className="ap-vertex-chip">{rec.tag}</span>
                      </div>

                      <div className="ap-vault-record-actions">
                        <button
                          type="button"
                          className="ap-btn ap-btn-brass"
                          style={{ flex: 1, minHeight: '40px' }}
                          onClick={() => {
                            playPlateReveal();
                            onLoadSolo(rec);
                            onClose();
                          }}
                        >
                          Load Solo
                        </button>
                        <button
                          type="button"
                          className="ap-icon-close"
                          style={{ minWidth: '40px', minHeight: '40px' }}
                          aria-label={`Rename ${rec.name}`}
                          onClick={() => startEditing(rec)}
                        >
                          <Pencil size={15} strokeWidth={1.7} />
                        </button>
                        <button
                          type="button"
                          className="ap-icon-close"
                          style={{ minWidth: '40px', minHeight: '40px' }}
                          aria-label={`Delete ${rec.name}`}
                          onClick={() => handleDelete(rec.id, rec.name)}
                        >
                          <Trash2 size={15} strokeWidth={1.7} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Backup & Clear Controls */}
        <div
          style={{
            borderTop: '1px solid rgba(217, 179, 114, 0.2)',
            paddingTop: '0.9rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.6rem',
            justifyContent: 'space-between',
          }}
        >
          <button
            type="button"
            className="ap-btn ap-btn-brass"
            disabled={records.length === 0}
            onClick={handleExportJson}
          >
            <Download size={15} strokeWidth={1.7} />
            Export JSON Backup
          </button>

          {records.length > 0 && !confirmClear && (
            <button
              type="button"
              className="ap-btn ap-btn-quiet"
              style={{ minHeight: '42px', color: '#F6B092' }}
              onClick={() => setConfirmClear(true)}
            >
              Clear All
            </button>
          )}

          {confirmClear && (
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                className="ap-btn ap-btn-wax"
                onClick={handleClearAll}
              >
                Confirm Clear
              </button>
              <button
                type="button"
                className="ap-btn ap-btn-brass"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
