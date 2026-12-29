import React, { useState } from 'react';
import { Icon } from './icons';
import { ScriptId } from './chips';
import { FACULTY } from '../lib/data';
import type { ScriptItem, Faculty } from '../lib/data';

interface ReassignModalProps {
  isOpen: boolean;
  onClose: () => void;
  scripts: ScriptItem[];
  fromFacultyName?: string;
  fromFacultyCode?: string;
  onConfirm: (targetFaculty: Faculty, reason: string) => void;
}

const REASSIGN_REASONS = [
  'Faculty on medical / emergency leave',
  'Evaluation SLA deadline breached (Overdue)',
  'Workload rebalancing & quota optimization',
  'Evaluator conflict of interest declared',
  'Academic Council / Controller directive',
];

export const ReassignModal: React.FC<ReassignModalProps> = ({
  isOpen,
  onClose,
  scripts,
  fromFacultyName = 'Dr. Priya Ramakrishnan',
  fromFacultyCode = 'F-1042',
  onConfirm,
}) => {
  const eligibleFaculty = FACULTY.filter((f) => f.id !== fromFacultyCode);
  const [selectedTargetId, setSelectedTargetId] = useState<string>(eligibleFaculty[0]?.id || '');
  const [selectedPresetReason, setSelectedPresetReason] = useState<string>(REASSIGN_REASONS[0]);
  const [customReason, setCustomReason] = useState<string>('');
  const [acknowledged, setAcknowledged] = useState<boolean>(false);

  if (!isOpen) return null;

  const targetFaculty = eligibleFaculty.find((f) => f.id === selectedTargetId) || eligibleFaculty[0];
  const fullReason = customReason.trim() ? `${selectedPresetReason} — ${customReason.trim()}` : selectedPresetReason;

  const handleConfirm = () => {
    if (!acknowledged || !targetFaculty) return;
    onConfirm(targetFaculty, fullReason);
  };

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 580 }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-hd row gap-16 align-center">
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'var(--accent-tint)',
              color: 'var(--accent)',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <Icon.Refresh size={22} strokeWidth={2.2} />
          </div>
          <div>
            <div className="modal-eyebrow">Emergency Evaluator Substitution · Authority Action</div>
            <div className="modal-title">Re-assign {scripts.length} script{scripts.length > 1 ? 's' : ''}</div>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body">
          <p className="small" style={{ color: 'var(--ink-2)', marginTop: 0, marginBottom: 12 }}>
            Transfer uncompleted answer scripts from the currently assigned evaluator to a replacement faculty member.
            Student identities remain 100% anonymous under AES-256 tokens.
          </p>

          {/* Script summary pill box */}
          <div
            style={{
              padding: '12px 14px',
              background: 'var(--surface-2)',
              border: '1px solid var(--line)',
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            <div className="row between align-center mb-6">
              <span className="eyebrow">Scripts to transfer ({scripts.length}):</span>
              <span className="xs muted">
                Current Evaluator: <strong>{fromFacultyName} ({fromFacultyCode})</strong>
              </span>
            </div>
            <div className="row gap-6 flex-wrap">
              {scripts.slice(0, 6).map((s) => (
                <ScriptId key={s.id} id={s.id} />
              ))}
              {scripts.length > 6 && (
                <span className="xs muted" style={{ alignSelf: 'center' }}>
                  +{scripts.length - 6} more
                </span>
              )}
            </div>
          </div>

          {/* Target Faculty Selector */}
          <div className="field">
            <label className="field-label field-required">Select replacement evaluator</label>
            <select
              className="select"
              value={selectedTargetId}
              onChange={(e) => setSelectedTargetId(e.target.value)}
            >
              {eligibleFaculty.map((f) => {
                const remaining = f.capacity - f.assigned;
                return (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.id}) — {f.dept} · Free capacity: +{remaining} scripts ({Math.round(f.rate * 100)}% quality)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Selected Faculty Card Snapshot */}
          {targetFaculty && (
            <div
              style={{
                padding: '12px 14px',
                background: 'var(--primary-fade)',
                border: '1px solid var(--primary-tint)',
                borderRadius: 8,
                marginBottom: 16,
              }}
            >
              <div className="row between align-center mb-6">
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--ink)' }}>{targetFaculty.name}</div>
                  <div className="mono xs muted">
                    {targetFaculty.id} · {targetFaculty.dept} · Eligible for {targetFaculty.subjects.join(', ')}
                  </div>
                </div>
                <span
                  className={'chip ' + (targetFaculty.availability.includes('Available') ? 'answered' : 'for-review')}
                  style={{ fontSize: 10 }}
                >
                  {targetFaculty.availability}
                </span>
              </div>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, fontSize: 11 }}>
                <div>
                  <span className="muted">Current load: </span>
                  <span className="mono" style={{ fontWeight: 600 }}>
                    {targetFaculty.assigned}/{targetFaculty.capacity}
                  </span>
                </div>
                <div>
                  <span className="muted">Avg velocity: </span>
                  <span className="mono" style={{ fontWeight: 600 }}>{targetFaculty.avgTime}</span>
                </div>
                <div>
                  <span className="muted">New load: </span>
                  <span className="mono" style={{ fontWeight: 600, color: 'var(--success)' }}>
                    {targetFaculty.assigned + scripts.length}/{targetFaculty.capacity}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Preset Reason Chips */}
          <div className="field">
            <label className="field-label field-required">Administrative Justification / Reason</label>
            <div className="col gap-6 mb-8">
              {REASSIGN_REASONS.map((r) => (
                <label
                  key={r}
                  className="row gap-8 align-center"
                  style={{
                    padding: '6px 10px',
                    borderRadius: 6,
                    border: '1px solid ' + (selectedPresetReason === r ? 'var(--primary)' : 'var(--line)'),
                    background: selectedPresetReason === r ? 'var(--primary-tint)' : 'var(--surface)',
                    cursor: 'pointer',
                    fontSize: 12.5,
                  }}
                >
                  <input
                    type="radio"
                    name="reassignReason"
                    checked={selectedPresetReason === r}
                    onChange={() => setSelectedPresetReason(r)}
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>

            <textarea
              className="textarea"
              placeholder="Optional additional administrative remarks or medical certificate reference…"
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              rows={2}
            />
            <div className="field-hint">
              This justification will be permanently written to the SHA-256 tamper-evident audit ledger.
            </div>
          </div>

          {/* Controller Certification Checkbox */}
          <label
            className="row gap-8 align-start mt-12"
            style={{
              padding: '10px 12px',
              background: 'var(--warning-tint)',
              border: '1px solid #fed7aa',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              style={{ marginTop: 2 }}
            />
            <span className="xs" style={{ color: 'var(--warning)', lineHeight: 1.5 }}>
              I certify as an authorized <strong>Exam Controller / Evaluation Coordinator</strong> that this script
              re-allocation is necessary for examination continuity and adheres to university evaluation regulations.
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="modal-ft">
          <span className="mono xs muted">Signed as Exam Controller</span>
          <div className="modal-ft-actions">
            <button className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn primary"
              disabled={!acknowledged || !targetFaculty}
              onClick={handleConfirm}
            >
              <Icon.Check size={14} /> Confirm Re-assignment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
