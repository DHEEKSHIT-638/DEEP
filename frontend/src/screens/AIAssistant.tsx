import React, { useState } from 'react';
import { Icon } from '../components/icons';

interface AIAssistantDockProps {
  open: boolean;
  onClose: () => void;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  sources?: string[];
}

export const AIAssistantDock: React.FC<AIAssistantDockProps> = ({ open, onClose }) => {
  const [q, setQ] = useState('');
  const [thread, setThread] = useState<Message[]>([
    {
      role: 'user',
      text: 'What batches are stuck in processing today?',
    },
    {
      role: 'assistant',
      text: 'One batch is currently in processing: BATCH-2025-DB-011 (24CS504 DBMS). It has been at stage 3 (Script Splitting) for 4 minutes, which is within normal range.',
      sources: ['scan_batches · live', 'pipeline logs'],
    },
    {
      role: 'user',
      text: 'Who has capacity to take 5 more OS scripts?',
    },
    {
      role: 'assistant',
      text: 'Prof. Anitha Suresh has 35 remaining capacity slots and is eligible for 24CS501. Dr. Priya Ramakrishnan has 15 free slots. Recommendation: distribute 3 to Anitha and 2 to Priya. (This is a recommendation only — please confirm in Allocation Center.)',
      sources: ['faculty · workload', 'subject eligibility'],
    },
  ]);

  if (!open) return null;

  const handleSend = () => {
    if (!q.trim()) return;
    const userText = q.trim();
    const newThread: Message[] = [...thread, { role: 'user', text: userText }];
    setThread(newThread);
    setQ('');

    setTimeout(() => {
      let reply = 'Advisory query received. System metrics and schedules are functioning normally.';
      let sources = ['operational telemetry'];
      if (userText.toLowerCase().includes('batch')) {
        reply = 'Current batch pipeline is running with 94.2% average barcode confidence. 1 batch requires manual resolution in Scan Center.';
        sources = ['scanner_pipeline', 'exceptions'];
      } else if (userText.toLowerCase().includes('freeze')) {
        reply = '22 scripts in 24CS502 Compiler Design meet all 7 readiness criteria and are ready for Exam Controller freeze.';
        sources = ['evaluations', 'readiness_gate'];
      } else if (userText.toLowerCase().includes('delta')) {
        reply = '7 scripts have evaluation variance |E1 - E2| > 15%. Chief Examiner moderation is active in the Review Queue.';
        sources = ['moderation_service', 'delta_threshold'];
      }
      setThread((prev) => [...prev, { role: 'assistant', text: reply, sources }]);
    }, 600);
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: 0,
        top: 52,
        bottom: 0,
        width: 400,
        background: 'var(--surface)',
        borderLeft: '1px solid var(--line)',
        boxShadow: '-8px 0 24px rgba(0,0,0,0.06)',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        className="row between align-center"
        style={{ padding: '14px 16px', borderBottom: '1px solid var(--line-hairline)' }}
      >
        <div>
          <div className="eyebrow">Operational assistant</div>
          <div className="row gap-6 align-center mt-4">
            <Icon.Sparkles size={14} style={{ color: 'var(--primary)' }} />
            <div style={{ fontSize: 14, fontWeight: 500 }}>Ask G-Eval</div>
          </div>
        </div>
        <button type="button" className="btn small ghost" onClick={onClose} aria-label="Close assistant">
          <Icon.X size={14} />
        </button>
      </div>

      <div style={{ padding: '10px 16px', background: 'var(--surface-2)', borderBottom: '1px solid var(--line-hairline)' }}>
        <div className="xs muted">
          <Icon.Info size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          Read-only assistant for operational status, workload, and policy.{' '}
          <strong style={{ color: 'var(--ink)' }}>Never suggests marks.</strong>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
        {thread.map((m, i) => (
          <div key={i} style={{ marginBottom: 14 }}>
            {m.role === 'user' ? (
              <div style={{ padding: '10px 12px', background: 'var(--paper-2)', borderRadius: 6, marginLeft: 24 }}>
                <div className="eyebrow mb-4" style={{ fontSize: 9.5 }}>
                  You
                </div>
                <div className="small">{m.text}</div>
              </div>
            ) : (
              <div
                style={{
                  padding: '10px 12px',
                  background: 'var(--primary-fade)',
                  borderRadius: 6,
                  border: '1px solid var(--primary-tint)',
                  marginRight: 12,
                }}
              >
                <div className="eyebrow mb-4" style={{ fontSize: 9.5, color: 'var(--primary)' }}>
                  Assistant
                </div>
                <div className="small">{m.text}</div>
                {m.sources && (
                  <div className="row gap-4 mt-8 flex-wrap">
                    {m.sources.map((s, j) => (
                      <span
                        key={j}
                        style={{
                          padding: '1px 6px',
                          background: 'var(--surface)',
                          border: '1px solid var(--line)',
                          borderRadius: 3,
                          fontSize: 10,
                          fontFamily: 'var(--f-mono)',
                          color: 'var(--muted)',
                        }}
                      >
                        ◦ {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ padding: 12, borderTop: '1px solid var(--line-hairline)' }}>
        <div className="col gap-6">
          <div className="row gap-4 flex-wrap">
            {['Batch progress', 'Overdue schedules', 'Delta alerts', 'Freeze readiness'].map((s) => (
              <button
                key={s}
                onClick={() => setQ(s + '?')}
                style={{
                  padding: '3px 8px',
                  background: 'var(--paper-2)',
                  border: '1px solid var(--line)',
                  borderRadius: 3,
                  fontSize: 11,
                  cursor: 'pointer',
                  color: 'var(--ink-2)',
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="row gap-6">
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder="Ask about operations, workload, or policy…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button type="button" className="btn primary" onClick={handleSend} aria-label="Send message">
              <Icon.Send size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
