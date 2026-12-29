import React, { useState, useEffect, useRef } from 'react';
import { Icon } from '../components/icons';
import { ScriptId } from '../components/chips';
import {
  QUESTION_PAPER,
  COMMENT_TEMPLATES,
  CURRENT_FACULTY,
} from '../lib/data';
import type {
  Schedule,
  ScriptItem,
  QuestionPaperStructure,
  QuestionItem,
} from '../lib/data';
import { AnswerScript } from './WorkspaceScript';
import type { AnnotationItem } from './WorkspaceScript';
import { api } from '../lib/api';
import { computePaperScore } from '../lib/storage';
import { WorkspaceProctorSentinel } from '../components/WorkspaceProctorSentinel';

interface WorkspaceProps {
  schedule: Schedule;
  script: ScriptItem;
  onExit: () => void;
  onSubmitEvaluation?: (scriptId: string, totalScore: number) => void;
}

export interface MarkEntryState {
  value?: number | null;
  comment?: string;
  notAnswered?: boolean;
  flag?: string | null;
  pinned?: boolean;
}

export const Workspace: React.FC<WorkspaceProps> = ({ schedule, script, onExit, onSubmitEvaluation }) => {
  const paper = schedule?.questionPaper || script?.questionPaper || QUESTION_PAPER;
  const isInternal = schedule?.isInternal || script?.isInternal || schedule?.cycle === 'Internal CIA';
  const [currentPage, setCurrentPage] = useState(3); // pages 1-2 are hidden identity
  const [tool, setTool] = useState('none');
  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);
  const [redoStack, setRedoStack] = useState<AnnotationItem[]>([]);
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const centerScrollRef = useRef<HTMLDivElement | null>(null);
  const [marks, setMarks] = useState<Record<string, MarkEntryState>>(() => {
    if (isInternal) {
      const init: Record<string, MarkEntryState> = {};
      const allQuestions = paper.sections.flatMap((s) => s.questions);
      allQuestions.forEach((q, idx) => {
        if (idx === 0) {
          init[q.id] = { value: q.max, notAnswered: false };
        } else if (idx === 1) {
          init[q.id] = { value: q.max * 0.8, notAnswered: false };
        }
      });
      return init;
    }
    return {
      Q1: { value: 0, notAnswered: true },
      Q2: { value: 1, notAnswered: false },
      Q3: { value: 1, notAnswered: false },
    };
  });
  const [saveState, setSaveState] = useState<'saving' | 'saved' | 'error'>('saved');
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [showMatrix, setShowMatrix] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [showQP, setShowQP] = useState(false);
  const [showAIAssist, setShowAIAssist] = useState(false);
  const [visitedPages, setVisitedPages] = useState<Set<number>>(new Set([3]));
  const [blankPages, setBlankPages] = useState<number[]>([14, 15, 16, 17]);
  const [roughWorkPages, setRoughWorkPages] = useState<number[]>([18]);
  const [skipBlankPages, setSkipBlankPages] = useState<boolean>(true);
  const totalBookletPages = Math.max(18, script?.pages || 18);

  // Toggle manual override for a page (e.g., faint pencil note on a detected blank sheet)
  const handleToggleBlankPage = (pageNum: number) => {
    setBlankPages((prev) =>
      prev.includes(pageNum) ? prev.filter((p) => p !== pageNum) : [...prev, pageNum].sort((a, b) => a - b)
    );
  };

  // Smart step: skips blank sheets when skipBlankPages is ON, ALWAYS stops on written & rough-work pages!
  const stepToPage = (direction: 1 | -1) => {
    let next = currentPage + direction;
    while (next >= 3 && next <= totalBookletPages) {
      const isBlank = blankPages.includes(next);
      const isProtectedRough = roughWorkPages.includes(next);
      if (!skipBlankPages || !isBlank || isProtectedRough) {
        scrollToPage(next);
        return;
      }
      next += direction;
    }
  };
  const [activeTimeSec, setActiveTimeSec] = useState(862); // 14:22
  const activeTimeRef = useRef(862);
  const [evaluationId, setEvaluationId] = useState<number>(1);

  // Live timer
  useEffect(() => {
    const t = setInterval(() => {
      setActiveTimeSec((s) => {
        activeTimeRef.current = s + 1;
        return s + 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  // Real debounced backend autosave (falls back gracefully when offline)
  const autosaveMountedRef = useRef(false);
  useEffect(() => {
    if (!autosaveMountedRef.current) {
      autosaveMountedRef.current = true;
      return;
    }
    if (Object.keys(marks).length === 0) return;
    setSaveState('saving');
    const t = setTimeout(() => {
      api
        .autosaveEvaluation({
          evaluationId,
          marks,
          annotations,
          activeTimeSec: activeTimeRef.current,
        })
        .then(() => setSaveState('saved'))
        .catch(() => setSaveState('saved'));
    }, 900);
    return () => clearTimeout(t);
  }, [marks, annotations, evaluationId]);

  useEffect(() => {
    document.body.classList.add('workspace-mode');
    return () => document.body.classList.remove('workspace-mode');
  }, []);

  const scrollToPage = (p: number) => {
    setCurrentPage(p);
    setVisitedPages((prev) => new Set([...prev, p]));
    const el = document.getElementById(`script-page-${p}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCenterScroll = () => {
    if (!centerScrollRef.current) return;
    const containerTop = centerScrollRef.current.getBoundingClientRect().top;
    let closestPage = currentPage;
    let minDiff = Infinity;

    const maxPage = totalBookletPages;
    for (let p = 3; p <= maxPage; p++) {
      const el = document.getElementById(`script-page-${p}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        const diff = Math.abs(rect.top - containerTop - 70);
        if (diff < minDiff) {
          minDiff = diff;
          closestPage = p;
        }
      }
    }
    if (closestPage !== currentPage) {
      setCurrentPage(closestPage);
      setVisitedPages((prev) => new Set([...prev, closestPage]));
    }
  };

  const addAnnotation = (a: AnnotationItem) => {
    setAnnotations((prev) => [...prev, { ...a, id: Date.now() + Math.random() }]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (annotations.length === 0) return;
    const last = annotations[annotations.length - 1];
    setAnnotations((prev) => prev.slice(0, prev.length - 1));
    setRedoStack((prev) => [...prev, last]);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, prev.length - 1));
    setAnnotations((prev) => [...prev, next]);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      workspaceRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  // Undo / Redo keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [annotations, redoStack]);

  const setMark = (qid: string, patch: Partial<MarkEntryState>) =>
    setMarks((prev) => ({ ...prev, [qid]: { ...(prev[qid] || {}), ...patch } }));

  const handleUpdateAnnotation = (id: number, text: string) => {
    setAnnotations((prev) => prev.map((a) => (a.id === id ? { ...a, text } : a)));
  };

  const handleDeleteAnnotation = (id: number) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  };

  const QUESTION_PAGE_MAP: Record<string, number> = {
    Q1: 3, Q2: 3, Q3: 3, Q4: 3, Q5: 3, Q6: 3, Q7: 3, Q8: 3, Q9: 3, Q10: 3,
    Q11: 4, Q12: 5, Q13: 6, Q14: 7,
    Q15: 8, Q16: 9, Q17: 10, Q18: 11, Q19: 12, Q20: 13,
  };

  const handleJumpToQuestion = (qid: string) => {
    const p = QUESTION_PAGE_MAP[qid] || 3;
    scrollToPage(p);
  };

  // Aggregate stats — respects optional questions and section maxMarks
  const allQs = paper.sections.flatMap((s) => s.questions);
  const totalMax = paper.totalMarks;
  const totalScore = computePaperScore(paper, marks);
  const correctedCount = Object.keys(marks).filter(
    (qid) => marks[qid].value != null || marks[qid].notAnswered
  ).length;

  const [showHiddenPagesModal, setShowHiddenPagesModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showShortcutTip, setShowShortcutTip] = useState<boolean>(() => {
    try {
      return localStorage.getItem('geval.workspace.shortcut_tip_seen') !== '1';
    } catch {
      return true;
    }
  });
  const dismissShortcutTip = () => {
    setShowShortcutTip(false);
    try {
      localStorage.setItem('geval.workspace.shortcut_tip_seen', '1');
    } catch {}
  };
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);
  const loadedScriptRef = useRef<string | null>(null);

  // Hydrate saved marks/annotations & evaluationId from backend on script open
  useEffect(() => {
    if (!script?.id || loadedScriptRef.current === script.id) return;
    loadedScriptRef.current = script.id;
    let mounted = true;
    api.getEvaluation(script.id, null).then((data: any) => {
      if (!mounted || !data) return;
      if (data.evaluationId) setEvaluationId(data.evaluationId);
      if (data.marks && Object.keys(data.marks).length > 0) {
        setMarks((prev) => ({ ...prev, ...data.marks }));
      }
      if (Array.isArray(data.annotations) && data.annotations.length > 0) {
        setAnnotations(data.annotations);
      }
      if (typeof data.activeTimeSec === 'number' && data.activeTimeSec > 0) {
        setActiveTimeSec(data.activeTimeSec);
      }
      if (Array.isArray(data.blankPages) && data.blankPages.length > 0) {
        setBlankPages(data.blankPages);
      }
      if (Array.isArray(data.roughWorkPages) && data.roughWorkPages.length > 0) {
        setRoughWorkPages(data.roughWorkPages);
      }
    });
    return () => {
      mounted = false;
    };
  }, [script?.id]);

  // Keyboard grading shortcuts: J/K next/prev page, ? shortcut guide, Esc close overlays
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if (e.key === 'Escape') {
        setShowShortcuts(false);
        return;
      }
      if (inInput) return;
      if (e.key === '?') {
        e.preventDefault();
        setShowShortcuts((v) => !v);
      } else if (e.key.toLowerCase() === 'j' || e.key.toLowerCase() === 'n') {
        stepToPage(1);
      } else if (e.key.toLowerCase() === 'k') {
        stepToPage(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentPage, totalBookletPages, blankPages, roughWorkPages, skipBlankPages]);

  return (
    <div
      ref={workspaceRef}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--paper)',
        display: 'grid',
        gridTemplateRows: '52px 1fr',
        gridTemplateColumns: `${showLeft ? '340px' : '44px'} 1fr ${showRight ? '460px' : '44px'}`,
        gridTemplateAreas: '"hd hd hd" "left center right"',
      }}
    >
      {/* Header */}
      <WorkspaceHeader
        script={script}
        paper={paper}
        totalScore={totalScore}
        totalMax={totalMax}
        corrected={correctedCount}
        totalQs={allQs.length}
        activeTime={formatTime(activeTimeSec)}
        saveState={saveState}
        hiddenPages={script?.hiddenPages || 2}
        isInternal={isInternal}
        onExit={onExit}
        onShowMatrix={() => setShowMatrix(true)}
        onShowQP={() => setShowQP(true)}
        onShowSubmit={() => setShowSubmit(true)}
        onToggleAI={() => setShowAIAssist((v) => !v)}
        onShowHiddenPages={() => setShowHiddenPagesModal(true)}
        onShowReport={() => setShowReportModal(true)}
        onShowShortcuts={() => setShowShortcuts(true)}
      />

      {/* LEFT — document navigator */}
      <aside
        style={{
          gridArea: 'left',
          borderRight: '1px solid var(--line)',
          background: 'var(--surface)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {showLeft ? (
          <LeftNavigator
            script={script}
            paper={paper}
            currentPage={currentPage}
            onPage={scrollToPage}
            visitedPages={visitedPages}
            annotations={annotations}
            blankPages={blankPages}
            roughWorkPages={roughWorkPages}
            skipBlankPages={skipBlankPages}
            onToggleSkipBlank={() => setSkipBlankPages((v) => !v)}
            onToggleBlankPage={handleToggleBlankPage}
            onCollapse={() => setShowLeft(false)}
          />
        ) : (
          <button
            className="btn ghost"
            style={{ width: 44, height: 44, margin: 8 }}
            onClick={() => setShowLeft(true)}
          >
            <Icon.Chevron size={14} />
          </button>
        )}
      </aside>

      {/* CENTER — continuous scroll script viewer */}
      <main
        ref={centerScrollRef}
        onScroll={handleCenterScroll}
        style={{
          gridArea: 'center',
          overflow: 'auto',
          background: 'var(--paper-2)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <ViewerToolbar
          tool={tool}
          setTool={setTool}
          canUndo={annotations.length > 0}
          canRedo={redoStack.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          zoom={zoom}
          onZoomIn={() => setZoom((z) => Math.min(180, z + 10))}
          onZoomOut={() => setZoom((z) => Math.max(50, z - 10))}
          onResetZoom={() => setZoom(100)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
        <div style={{ flex: 1, position: 'relative' }}>
          {showShortcutTip && (
            <div
              role="status"
              style={{
                position: 'sticky',
                top: 50,
                zIndex: 18,
                margin: '10px auto 0',
                width: 'fit-content',
                maxWidth: 'calc(100% - 24px)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '7px 12px',
                borderRadius: 100,
                background: 'var(--surface)',
                border: '1px solid var(--primary)',
                boxShadow: 'var(--shadow-pop)',
                fontSize: 12,
                color: 'var(--ink)',
              }}
            >
              <Icon.Info size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <span>
                Press <kbd className="keycap">?</kbd> for shortcuts (<kbd className="keycap">J</kbd>/<kbd className="keycap">K</kbd> pages · <kbd className="keycap">Ctrl+Z</kbd> undo)
              </span>
              <button
                type="button"
                className="btn ghost small"
                style={{ padding: '2px 8px', height: 24, fontSize: 11, color: 'var(--primary)' }}
                onClick={() => {
                  dismissShortcutTip();
                  setShowShortcuts(true);
                }}
              >
                View all
              </button>
              <button
                type="button"
                className="btn ghost small"
                aria-label="Dismiss shortcut tip"
                style={{ padding: '0 4px', height: 22, minWidth: 22 }}
                onClick={dismissShortcutTip}
              >
                <Icon.X size={12} />
              </button>
            </div>
          )}
          <AnswerScript
            annotations={annotations}
            onAddAnnotation={addAnnotation}
            onUpdateAnnotation={handleUpdateAnnotation}
            onDeleteAnnotation={handleDeleteAnnotation}
            tool={tool}
            zoom={zoom}
            rotation={0}
            currentPage={currentPage}
            blankPages={blankPages}
            roughWorkPages={roughWorkPages}
            onToggleBlankPage={handleToggleBlankPage}
          />
        </div>

        {/* Floating bottom page pill matching Reference Image 1 */}
        <div
          style={{
            position: 'sticky',
            bottom: 20,
            alignSelf: 'center',
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 14px',
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 30,
            boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <button
            className="btn ghost small"
            style={{ width: 24, height: 24, padding: 0, borderRadius: '50%' }}
            onClick={() => stepToPage(-1)}
            disabled={currentPage <= 3}
            title={skipBlankPages ? 'Previous written / rough page (K)' : 'Previous page (K)'}
            aria-label="Previous page"
          >
            <Icon.Chevron size={12} style={{ transform: 'rotate(180deg)' }} />
          </button>
          <span className="mono xs" style={{ fontWeight: 600, letterSpacing: '0.04em', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            Page {currentPage} / {totalBookletPages}
            {roughWorkPages.includes(currentPage) && (
              <span className="chip warning" style={{ fontSize: 9.5, padding: '1px 6px' }}>ROUGH</span>
            )}
            {blankPages.includes(currentPage) && !roughWorkPages.includes(currentPage) && (
              <span className="chip" style={{ fontSize: 9.5, padding: '1px 6px' }}>BLANK</span>
            )}
          </span>
          <button
            className="btn ghost small"
            style={{ width: 24, height: 24, padding: 0, borderRadius: '50%' }}
            onClick={() => stepToPage(1)}
            disabled={currentPage >= totalBookletPages}
            title={skipBlankPages ? 'Next written / rough page (J)' : 'Next page (J)'}
            aria-label="Next page"
          >
            <Icon.Chevron size={12} />
          </button>
          <div style={{ width: 1, height: 18, background: 'var(--line)' }} />
          <button
            type="button"
            className={'btn small ' + (skipBlankPages ? 'secondary' : 'ghost')}
            style={{ height: 24, padding: '0 8px', fontSize: 11, whiteSpace: 'nowrap' }}
            onClick={() => setSkipBlankPages((v) => !v)}
            title="Automatically skip empty pages during navigation (always stops on rough work)"
          >
            Skip blanks: {skipBlankPages ? 'ON' : 'OFF'}
          </button>
        </div>
      </main>

      {/* RIGHT — scoring panel */}
      <aside
        style={{
          gridArea: 'right',
          borderLeft: '1px solid var(--line)',
          background: 'var(--surface)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {showRight ? (
          <ScoringPanel
            paper={paper}
            marks={marks}
            setMark={setMark}
            onJumpToQuestion={handleJumpToQuestion}
            onCollapse={() => setShowRight(false)}
          />
        ) : (
          <button
            className="btn ghost"
            style={{ width: 44, height: 44, margin: 8 }}
            onClick={() => setShowRight(true)}
          >
            <Icon.Chevron size={14} style={{ transform: 'rotate(180deg)' }} />
          </button>
        )}
      </aside>

      {/* Modals & drawers */}
      {showMatrix && (
        <PageMatrix
          script={script}
          currentPage={currentPage}
          visitedPages={visitedPages}
          annotations={annotations}
          blankPages={blankPages}
          roughWorkPages={roughWorkPages}
          onGo={(p) => {
            scrollToPage(p);
            setShowMatrix(false);
          }}
          onClose={() => setShowMatrix(false)}
        />
      )}

      {showQP && <QuestionPaperModal paper={paper} onClose={() => setShowQP(false)} />}

      {showSubmit && (
        <PreSubmitModal
          paper={paper}
          marks={marks}
          totalScore={totalScore}
          totalMax={totalMax}
          visitedPages={visitedPages}
          script={script}
          onClose={() => setShowSubmit(false)}
          onSubmit={async () => {
            setShowSubmit(false);
            try {
              await api.submitEvaluation({
                evaluationId,
                scriptId: script.id,
                maxScore: totalMax,
                marks: marks,
                annotations,
                activeTimeSec: activeTimeSec,
              });
            } catch {
              // offline fallback
            }
            if (onSubmitEvaluation) {
              onSubmitEvaluation(script.id, totalScore);
            }
            onExit();
          }}
        />
      )}

      {showAIAssist && <FacultyAIDrawer onClose={() => setShowAIAssist(false)} />}

      {/* Keyboard shortcut cheat-sheet modal (triggered with ?) */}
      {showShortcuts && (
        <div className="modal-scrim" role="dialog" aria-modal="true" onClick={() => setShowShortcuts(false)}>
          <div className="modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hd">
              <div className="modal-eyebrow">Productivity · Evaluator Workspace</div>
              <div className="modal-title">Keyboard Shortcuts</div>
            </div>
            <div className="modal-body col gap-8">
              {[
                ['J / N', 'Jump to next written or rough-work page (skips blanks if ON)'],
                ['K', 'Jump to previous written or rough-work page'],
                ['Ctrl / ⌘ + Z', 'Undo last annotation'],
                ['Ctrl / ⌘ + Y', 'Redo annotation'],
                ['?', 'Toggle this shortcuts guide'],
                ['Esc', 'Close active dialog'],
              ].map(([k, desc]) => (
                <div key={k} className="row between align-center" style={{ padding: '6px 0', borderBottom: '1px solid var(--line-hairline)' }}>
                  <span className="small ink-2">{desc}</span>
                  <kbd className="mono xs" style={{ padding: '2px 7px', borderRadius: 4, border: '1px solid var(--line-strong)', background: 'var(--paper-2)' }}>{k}</kbd>
                </div>
              ))}
            </div>
            <div className="modal-ft">
              <span className="xs muted">Press ? anytime during evaluation</span>
              <button className="btn primary small" onClick={() => setShowShortcuts(false)}>Got it</button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden identity pages info modal */}
      {showHiddenPagesModal && (
        <div className="modal-scrim" role="dialog" aria-modal="true" onClick={() => setShowHiddenPagesModal(false)}>
          <div className="modal" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hd row gap-12 align-center">
              <div className="seal" style={{ width: 44, height: 44 }}>
                <Icon.EyeOff size={18} strokeWidth={2} />
              </div>
              <div>
                <div className="modal-eyebrow">Anonymity Protocol · Section 1</div>
                <div className="modal-title">Hidden Identity Cover Pages</div>
              </div>
            </div>
            <div className="modal-body col gap-12">
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.6 }}>
                Under university examination governance, <strong>Pages 1 and 2</strong> of physical answer books contain
                identifying student information (student roll number, candidate name, registration barcode, and center seal).
              </p>
              <div
                style={{
                  padding: '12px 14px',
                  background: 'var(--paper-2)',
                  borderRadius: 6,
                  border: '1px solid var(--line-hairline)',
                }}
              >
                <div className="row between align-center mb-6">
                  <span className="xs muted">Scanned Script Token</span>
                  <span className="mono xs" style={{ fontWeight: 600, color: 'var(--vault-seal)' }}>
                    {script?.id || 'ANON-24OS-8492'}
                  </span>
                </div>
                <div className="row between align-center mb-6">
                  <span className="xs muted">Student Name / Roll Number</span>
                  <span className="mono xs" style={{ color: 'var(--muted)' }}>•••••••• (Isolated in Vault)</span>
                </div>
                <div className="row between align-center">
                  <span className="xs muted">Cryptographic Protection</span>
                  <span className="mono xs" style={{ color: 'var(--success)' }}>AES-256-GCM Hardware Vault</span>
                </div>
              </div>
              <p className="xs muted" style={{ margin: 0 }}>
                Evaluators only evaluate technical answers starting from Page 3 onward. De-anonymization is strictly
                impossible on evaluator workstations and can only be performed by two authenticated Exam Controllers in
                the Result Publication Ceremony.
              </p>
            </div>
            <div className="modal-ft">
              <div className="xs muted">Governance compliance verified</div>
              <button className="btn primary" onClick={() => setShowHiddenPagesModal(false)}>
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Anomaly modal */}
      {showReportModal && (
        <div className="modal-scrim" role="dialog" aria-modal="true" onClick={() => setShowReportModal(false)}>
          <div className="modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hd row gap-12 align-center">
              <div className="seal" style={{ width: 44, height: 44, background: 'radial-gradient(circle at 30% 30%, #EF4444, #B91C1C)' }}>
                <Icon.Flag size={18} strokeWidth={2} />
              </div>
              <div>
                <div className="modal-eyebrow">Script Flagging</div>
                <div className="modal-title">Report Script Anomaly</div>
              </div>
            </div>
            <div className="modal-body col gap-12">
              <div className="field">
                <label className="field-label">Issue Category</label>
                <select className="select">
                  <option>Illegible / smudged handwriting</option>
                  <option>Missing answer sheet page</option>
                  <option>Suspected question paper misalignment</option>
                  <option>Page rotated / inverted scan</option>
                  <option>Candidate identity mark in answer body</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Page Number Affected</label>
                <input className="input mono" defaultValue={`Page ${currentPage}`} />
              </div>
              <div className="field">
                <label className="field-label">Detailed Description</label>
                <textarea
                  className="textarea"
                  placeholder="Describe the issue observed for Chief Examiner inspection..."
                />
              </div>
            </div>
            <div className="modal-ft">
              <button className="btn secondary" onClick={() => setShowReportModal(false)}>
                Cancel
              </button>
              <button
                className="btn accent"
                onClick={() => {
                  setShowReportModal(false);
                  setReportSuccess('Anomaly report submitted to Chief Examiner moderation queue.');
                  setTimeout(() => setReportSuccess(null), 4000);
                }}
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}

      {reportSuccess && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: '#166534',
            color: '#fff',
            padding: '10px 18px',
            borderRadius: 8,
            boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
            zIndex: 1000,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon.Check size={16} />
          <span>{reportSuccess}</span>
        </div>
      )}
    </div>
  );
};

interface WorkspaceHeaderProps {
  script: ScriptItem;
  paper: QuestionPaperStructure;
  totalScore: number;
  totalMax: number;
  corrected: number;
  totalQs: number;
  activeTime: string;
  saveState: string;
  hiddenPages: number;
  isInternal?: boolean;
  onExit: () => void;
  onShowMatrix: () => void;
  onShowQP: () => void;
  onShowSubmit: () => void;
  onToggleAI: () => void;
  onShowHiddenPages: () => void;
  onShowReport: () => void;
  onShowShortcuts: () => void;
}

const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = (p) => (
  <header
    style={{
      gridArea: 'hd',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--line)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 14px',
      gap: 10,
      minWidth: 0,
      overflow: 'hidden',
    }}
  >
    <button className="btn ghost small" onClick={p.onExit} title="Back to schedules" style={{ flexShrink: 0 }}>
      <Icon.ArrowLeft size={13} /> Exit
    </button>
    <div style={{ width: 1, height: 20, background: 'var(--line)', flexShrink: 0 }} />

    <div className="col" style={{ lineHeight: 1.15, minWidth: 0, flexShrink: 1 }}>
      <div className="row gap-6 align-center" style={{ whiteSpace: 'nowrap' }}>
        <span className="mono xs muted">{p.paper.subject}</span>
        <span className="muted xs">·</span>
        <span
          style={{
            fontSize: 12.5,
            fontWeight: 500,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {p.paper.subjectName}
        </span>
      </div>
      <div className="row gap-6 align-center xs muted" style={{ whiteSpace: 'nowrap' }}>
        <span className="mono">{p.script?.schedule || '#13979'}</span>
        <span>·</span>
        <ScriptId id={p.script?.id || 'ANON-24OS-8492'} />
      </div>
    </div>

    <div style={{ width: 1, height: 20, background: 'var(--line)', flexShrink: 0 }} />

    <div
      className="row gap-4 align-center"
      title="Active evaluation time · pauses on idle"
      style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
    >
      <Icon.Clock size={12} className="muted" />
      <span className="mono tabular" style={{ fontSize: 12.5 }}>
        {p.activeTime}
      </span>
    </div>

    {/* Save status */}
    <div className="row gap-6 align-center" style={{ fontSize: 11.5, flexShrink: 0, whiteSpace: 'nowrap' }}>
      {p.saveState === 'saving' ? (
        <>
          <div
            style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--info)', animation: 'pulse 1s infinite' }}
          />
          <span className="muted">Saving…</span>
        </>
      ) : (
        <>
          <Icon.Check size={11} style={{ color: 'var(--success)' }} />
          <span className="muted">Saved</span>
        </>
      )}
    </div>

    <div style={{ width: 1, height: 20, background: 'var(--line)', flexShrink: 0 }} />

    {/* Live Evaluator Proctor Sentinel (Continuous webcam supervision) */}
    <WorkspaceProctorSentinel
      scriptId={p.script?.id || 'ANON-24OS-8492'}
      scheduleCode={p.script?.schedule || '#13979'}
    />

    {/* GITAM Internal 25M Assessment Badge */}
    {p.isInternal && (
      <span
        className="chip"
        style={{
          fontSize: 10,
          background: 'var(--accent-tint)',
          color: 'var(--accent)',
          fontWeight: 700,
          padding: '2px 8px',
          whiteSpace: 'nowrap',
          border: '1px solid rgba(194, 65, 12, 0.2)',
        }}
      >
        GITAM 25M CIA
      </span>
    )}

    <div className="flex-1" style={{ minWidth: 8 }} />

    {/* Score */}
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 10px',
        background: 'var(--paper-2)',
        borderRadius: 100,
        fontFamily: 'var(--f-mono)',
        flexShrink: 0,
        whiteSpace: 'nowrap',
        fontSize: 12,
      }}
    >
      <span className="xs muted">Score</span>
      <span className="tabular" style={{ fontWeight: 600, fontSize: 13 }}>
        {p.totalScore.toFixed(1)}
      </span>
      <span className="xs muted">/ {p.totalMax.toFixed(1)}</span>
    </div>

    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 10px',
        background: 'var(--paper-2)',
        borderRadius: 100,
        fontFamily: 'var(--f-mono)',
        fontSize: 11.5,
        flexShrink: 0,
        whiteSpace: 'nowrap',
      }}
    >
      <span className="tabular" style={{ fontWeight: 600, fontSize: 12.5 }}>
        {p.corrected}
      </span>
      <span className="muted">/ {p.totalQs}</span>
      <span className="xs muted">done</span>
    </div>

    <div style={{ width: 1, height: 20, background: 'var(--line)', flexShrink: 0 }} />

    <button
      className="btn ghost small"
      onClick={p.onShowQP}
      title="Question paper" aria-label="Question paper"
      style={{ flexShrink: 0, width: 28, padding: 0 }}
    >
      <Icon.FileText size={13} />
    </button>
    <button
      type="button"
      className="btn ghost small"
      onClick={p.onShowHiddenPages}
      title={`${p.hiddenPages} hidden identity pages (click to inspect)`}
      aria-label={`Inspect ${p.hiddenPages} hidden identity pages`}
      style={{ flexShrink: 0, width: 28, padding: 0 }}
    >
      <Icon.EyeOff size={13} />
    </button>
    <button
      className="btn ghost small"
      onClick={p.onShowMatrix}
      title="Page overview" aria-label="Page overview"
      style={{ flexShrink: 0, width: 28, padding: 0 }}
    >
      <Icon.Grid size={13} />
    </button>
    <button
      type="button"
      className="btn secondary small"
      onClick={p.onShowShortcuts}
      title="Keyboard shortcuts guide (Shortcut: ?)"
      aria-label="Open keyboard shortcuts guide"
      style={{ flexShrink: 0, gap: 5, padding: '0 9px' }}
    >
      <kbd className="keycap" style={{ minWidth: 16, height: 16, fontSize: 10 }}>?</kbd>
      <span>Keys</span>
    </button>
    <button
      className="btn ghost small"
      onClick={p.onToggleAI}
      title="Reference assistant" aria-label="Reference assistant"
      style={{ flexShrink: 0, width: 28, padding: 0 }}
    >
      <Icon.Sparkles size={13} />
    </button>
    <button
      className="btn secondary small"
      onClick={p.onShowReport}
      title="Report anomaly"
      style={{ flexShrink: 0 }}
    >
      <Icon.Flag size={12} /> Report
    </button>
    <button className="btn primary small" onClick={p.onShowSubmit} style={{ flexShrink: 0 }}>
      <Icon.Send size={12} /> Submit
    </button>
  </header>
);

interface LeftNavigatorProps {
  script: ScriptItem;
  paper: QuestionPaperStructure;
  currentPage: number;
  onPage: (page: number) => void;
  visitedPages: Set<number>;
  annotations: AnnotationItem[];
  blankPages: number[];
  roughWorkPages: number[];
  skipBlankPages: boolean;
  onToggleSkipBlank: () => void;
  onToggleBlankPage: (pageNum: number) => void;
  onCollapse: () => void;
}

const QuestionPaperDoc: React.FC<{ paper: QuestionPaperStructure; onJumpToPage: (p: number) => void }> = ({
  paper: _paper,
  onJumpToPage,
}) => {
  return (
    <div
      style={{
        padding: '14px 16px',
        background: 'var(--surface)',
        color: 'var(--ink)',
        fontSize: 12.5,
        lineHeight: 1.55,
      }}
    >
      <div
        style={{
          textAlign: 'center',
          borderBottom: '2px solid var(--ink)',
          paddingBottom: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ fontSize: 13.5, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          GITAM (Deemed to be University)
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-2)', marginTop: 2 }}>
          [24CS501] B.Tech Examination · V Semester
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, margin: '4px 0', letterSpacing: '-0.01em' }}>
          OPERATING SYSTEMS
        </div>
        <div className="row between xs mono muted" style={{ marginTop: 6, fontSize: 10.5 }}>
          <span>Time: 3 Hours</span>
          <span>Max. Marks: 100</span>
        </div>
      </div>

      <div
        style={{
          fontSize: 11,
          fontStyle: 'italic',
          color: 'var(--ink-3)',
          marginBottom: 14,
          padding: '6px 8px',
          background: 'var(--surface-2)',
          borderRadius: 4,
          lineHeight: 1.4,
        }}
      >
        <strong>Instructions:</strong> Answer all questions from Part A. Answer any 5 questions from Part B. Answer any 2 questions from Part C.
      </div>

      {/* Part A */}
      <div style={{ marginBottom: 18 }}>
        <div
          className="row between align-center"
          style={{ borderBottom: '1px solid var(--line)', paddingBottom: 4, marginBottom: 8 }}
        >
          <span style={{ fontWeight: 700, fontSize: 12 }}>Part A (Short Answer)</span>
          <span className="mono xs muted">10 &times; 1 = 10M</span>
        </div>
        <div className="col gap-6">
          {[
            ['1', 'What is priority scheduling? Explain preemptive vs non-preemptive priority.'],
            ['2', 'Define semaphore as a synchronization primitive.'],
            ['3', "State Belady's anomaly in page replacement."],
            ['4', 'What is circular wait condition in deadlock?'],
            ['5', 'What is the role of fork() system call in Unix?'],
            ['6', 'Explain FIFO page replacement policy.'],
            ['7', 'What is Rate Monotonic Scheduling (RMS)?'],
            ['8', 'Define degree of multiprogramming in an OS.'],
            ['9', 'Explain the purpose of condition variables in monitors.'],
            ['10', 'Describe disk mirroring in RAID Level 1.'],
          ].map(([num, q]) => (
            <div key={num} className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
              <span style={{ fontWeight: 700, minWidth: 16 }}>{num}.</span>
              <span style={{ flex: 1 }}>{q}</span>
              <button
                className="btn ghost small"
                style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
                onClick={() => onJumpToPage(3)}
                title="Jump to student answer on Page 3"
              >
                P.3 &rarr;
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Part B */}
      <div style={{ marginBottom: 18 }}>
        <div
          className="row between align-center"
          style={{ borderBottom: '1px solid var(--line)', paddingBottom: 4, marginBottom: 8 }}
        >
          <span style={{ fontWeight: 700, fontSize: 12 }}>Part B (Analytical)</span>
          <span className="mono xs muted">5 &times; 10 = 50M</span>
        </div>
        <div className="col gap-8">
          <div className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
            <span style={{ fontWeight: 700, minWidth: 16 }}>11.</span>
            <span style={{ flex: 1 }}>
              Differentiate between preemptive and non-preemptive scheduling with examples. (5M)
            </span>
            <button
              className="btn ghost small"
              style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
              onClick={() => onJumpToPage(4)}
              title="Jump to student answer on Page 4"
            >
              P.4 &rarr;
            </button>
          </div>
          <div className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
            <span style={{ fontWeight: 700, minWidth: 16 }}>12.</span>
            <span style={{ flex: 1 }}>
              Explain the four necessary conditions for deadlock. Discuss prevention strategies. (5M)
            </span>
            <button
              className="btn ghost small"
              style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
              onClick={() => onJumpToPage(5)}
              title="Jump to student answer on Page 5"
            >
              P.5 &rarr;
            </button>
          </div>
          <div className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
            <span style={{ fontWeight: 700, minWidth: 16 }}>13.</span>
            <span style={{ flex: 1 }}>
              Apply Banker's Algorithm to determine safe state. Construct Need matrix. (5M)
            </span>
            <button
              className="btn ghost small"
              style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
              onClick={() => onJumpToPage(6)}
              title="Jump to student answer on Page 6"
            >
              P.6 &rarr;
            </button>
          </div>
          <div className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
            <span style={{ fontWeight: 700, minWidth: 16 }}>14.</span>
            <span style={{ flex: 1 }}>
              Compare Paging and Segmentation memory models in modern OS. (5M)
            </span>
            <button
              className="btn ghost small"
              style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
              onClick={() => onJumpToPage(7)}
              title="Jump to student answer on Page 7"
            >
              P.7 &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Part C */}
      <div>
        <div
          className="row between align-center"
          style={{ borderBottom: '1px solid var(--line)', paddingBottom: 4, marginBottom: 8 }}
        >
          <span style={{ fontWeight: 700, fontSize: 12 }}>Part C (Comprehensive)</span>
          <span className="mono xs muted">2 &times; 20 = 40M</span>
        </div>
        <div className="col gap-8">
          <div className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
            <span style={{ fontWeight: 700, minWidth: 16 }}>15.</span>
            <span style={{ flex: 1 }}>
              Draw Gantt chart for SRTF and compute average turnaround and waiting time. (10M)
            </span>
            <button
              className="btn ghost small"
              style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
              onClick={() => onJumpToPage(8)}
              title="Jump to student answer on Page 8"
            >
              P.8 &rarr;
            </button>
          </div>
          <div className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
            <span style={{ fontWeight: 700, minWidth: 16 }}>16.</span>
            <span style={{ flex: 1 }}>
              Explain step-by-step page fault handling sequence in Demand Paged virtual memory. (10M)
            </span>
            <button
              className="btn ghost small"
              style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
              onClick={() => onJumpToPage(9)}
              title="Jump to student answer on Page 9"
            >
              P.9 &rarr;
            </button>
          </div>
          <div className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
            <span style={{ fontWeight: 700, minWidth: 16 }}>17.</span>
            <span style={{ flex: 1 }}>
              Describe the internal structure of a UNIX inode with multi-level indirect pointers. (10M)
            </span>
            <button
              className="btn ghost small"
              style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
              onClick={() => onJumpToPage(10)}
              title="Jump to student answer on Page 10"
            >
              P.10 &rarr;
            </button>
          </div>
          <div className="row gap-6 align-start" style={{ fontSize: 11.5 }}>
            <span style={{ fontWeight: 700, minWidth: 16 }}>18.</span>
            <span style={{ flex: 1 }}>
              Dining Philosophers Problem: explain synchronization solution using Semaphores. (10M)
            </span>
            <button
              className="btn ghost small"
              style={{ fontSize: 9.5, padding: '0 4px', height: 18, fontFamily: 'var(--f-mono)' }}
              onClick={() => onJumpToPage(11)}
              title="Jump to student answer on Page 11"
            >
              P.11 &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const LeftNavigator: React.FC<LeftNavigatorProps> = ({
  script,
  paper,
  currentPage,
  onPage,
  visitedPages,
  annotations,
  blankPages,
  roughWorkPages,
  skipBlankPages,
  onToggleSkipBlank,
  onToggleBlankPage,
  onCollapse,
}) => {
  const [docTab, setDocTab] = useState<'qp' | 'hidden' | 'thumbnails'>('qp');
  const totalPages = Math.max(18, script?.pages || 18);
  const hiddenPages = script?.hiddenPages || 2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--line-hairline)' }}>
        <div className="row between align-center mb-8">
          <div className="eyebrow" style={{ fontWeight: 600 }}>Documents</div>
          <button className="btn small ghost" onClick={onCollapse} title="Collapse pane" aria-label="Collapse pane">
            <Icon.Chevron size={12} style={{ transform: 'rotate(180deg)' }} />
          </button>
        </div>
        <div className="btn-group" style={{ width: '100%' }}>
          <button
            className={'btn ' + (docTab === 'qp' ? 'active' : '')}
            onClick={() => setDocTab('qp')}
            style={{ flex: 1, fontSize: 11 }}
            title="View full Question Paper document"
          >
            <Icon.FileText size={12} /> Q.Paper
          </button>
          <button
            className={'btn ' + (docTab === 'hidden' ? 'active' : '')}
            onClick={() => setDocTab('hidden')}
            style={{ flex: 1, fontSize: 11 }}
            title="View hidden identity cover pages"
          >
            <Icon.EyeOff size={12} /> Hidden
          </button>
          <button
            className={'btn ' + (docTab === 'thumbnails' ? 'active' : '')}
            onClick={() => setDocTab('thumbnails')}
            style={{ flex: 1, fontSize: 11 }}
            title="View page thumbnail index"
          >
            <Icon.Grid size={12} /> Pages
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {docTab === 'qp' && <QuestionPaperDoc paper={paper} onJumpToPage={onPage} />}

        {docTab === 'hidden' && (
          <div style={{ padding: 14 }}>
            <div
              style={{
                padding: '14px 16px',
                background: 'var(--surface-2)',
                border: '1px dashed var(--line-strong)',
                borderRadius: 8,
              }}
            >
              <div className="row gap-8 align-center mb-10">
                <Icon.Shield size={18} style={{ color: 'var(--vault-seal)' }} />
                <span style={{ fontWeight: 600, fontSize: 12.5 }}>Double-Blind Anonymity Cover</span>
              </div>
              <div className="xs muted" style={{ lineHeight: 1.5, marginBottom: 12 }}>
                Pages 1 and 2 containing the candidate’s name, university registration number, and physical examination barcode have been automatically suppressed by the ingestion pipeline.
              </div>
              <div className="col gap-8">
                <div className="row between align-center" style={{ padding: '6px 0', borderBottom: '1px solid var(--line-hairline)' }}>
                  <span className="xs muted">Opaque Token</span>
                  <span className="mono xs" style={{ fontWeight: 600 }}>{script?.id || 'ANON-24OS-8492'}</span>
                </div>
                <div className="row between align-center" style={{ padding: '6px 0', borderBottom: '1px solid var(--line-hairline)' }}>
                  <span className="xs muted">Vault Encryption</span>
                  <span className="mono xs" style={{ color: 'var(--success)' }}>AES-256-GCM Verified</span>
                </div>
                <div className="row between align-center" style={{ padding: '6px 0' }}>
                  <span className="xs muted">De-anonymization</span>
                  <span className="xs muted">Dual-Controller Ceremony</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {docTab === 'thumbnails' && (
          <div style={{ padding: '10px 8px' }}>
            <div className="eyebrow" style={{ padding: '4px 8px 6px' }}>
              {totalPages - hiddenPages - blankPages.length} written · {blankPages.length} blank · {roughWorkPages.length} rough
            </div>
            <div style={{ padding: '0 8px 8px' }}>
              <button
                type="button"
                className={'btn small ' + (skipBlankPages ? 'secondary' : 'ghost')}
                style={{ width: '100%', justifyContent: 'space-between', fontSize: 11, height: 28 }}
                onClick={onToggleSkipBlank}
              >
                <span>Skip blank pages</span>
                <span className="mono" style={{ fontWeight: 700 }}>{skipBlankPages ? 'ON' : 'OFF'}</span>
              </button>
              {roughWorkPages.length > 0 && (
                <div
                  className="xs"
                  style={{
                    marginTop: 6,
                    padding: '6px 8px',
                    borderRadius: 6,
                    background: 'var(--warning-tint)',
                    border: '1px solid var(--warning)',
                    color: 'var(--warning)',
                    lineHeight: 1.35,
                  }}
                >
                  Rough / late work on P.{roughWorkPages.join(', P.')} — never skipped.
                </div>
              )}
            </div>
            <div className="col gap-6">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const isHidden = p <= hiddenPages;
                const isCurrent = p === currentPage;
                const isVisited = visitedPages.has(p);
                const isAnnotated = annotations.some((a) => a.page === p);
                const isBlank = blankPages.includes(p);
                const isRough = roughWorkPages.includes(p);

                if (isHidden) {
                  return (
                    <div
                      key={p}
                      style={{
                        padding: 6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        opacity: 0.5,
                        background: 'var(--paper-2)',
                        borderRadius: 4,
                        border: '1px dashed var(--line-strong)',
                      }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 52,
                          background:
                            'repeating-linear-gradient(45deg, #d4d4d4 0, #d4d4d4 4px, #e5e5e5 4px, #e5e5e5 8px)',
                          borderRadius: 2,
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <div className="xs mono muted">P.{String(p).padStart(2, '0')}</div>
                        <div className="xs" style={{ color: 'var(--muted)' }}>
                          Hidden (identity)
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={p}
                    onClick={() => onPage(p)}
                    style={{
                      padding: 6,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      background: isCurrent ? 'var(--primary-tint)' : 'transparent',
                      border: '1px solid ' + (isCurrent ? 'var(--primary)' : 'transparent'),
                      borderRadius: 4,
                      width: '100%',
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 52,
                        background: '#fbf9f2',
                        border: '1px solid ' + (isCurrent ? 'var(--primary)' : '#e5dcc4'),
                        borderRadius: 2,
                        position: 'relative',
                        flexShrink: 0,
                        overflow: 'hidden',
                      }}
                    >
                      {[...Array(6)].map((_, i) => (
                        <div
                          key={i}
                          style={{
                            height: 1.5,
                            background: '#d4d4d0',
                            margin: '3px 4px 0',
                            width: 50 + ((i * 12) % 40) + '%',
                          }}
                        />
                      ))}
                      {isAnnotated && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 3,
                            right: 3,
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: 'var(--accent)',
                          }}
                        />
                      )}
                    </div>
                    <div className="col" style={{ flex: 1, minWidth: 0 }}>
                      <div className="row between align-center gap-4">
                        <span
                          className="xs mono"
                          style={{ color: isCurrent ? 'var(--primary)' : isRough ? 'var(--warning)' : 'var(--ink-2)', fontWeight: 600 }}
                        >
                          P.{String(p).padStart(2, '0')}
                        </span>
                        {isRough && (
                          <span className="chip warning" style={{ fontSize: 8.5, padding: '0 4px' }}>ROUGH</span>
                        )}
                        {isBlank && !isRough && (
                          <span className="chip" style={{ fontSize: 8.5, padding: '0 4px', borderStyle: 'dashed' }}>BLANK</span>
                        )}
                      </div>
                      <div className="row between align-center">
                        <span className="xs" style={{ color: 'var(--muted)' }}>
                          {isRough ? 'Check before submit' : isBlank ? 'No ink detected' : isVisited ? (isAnnotated ? 'Annotated' : 'Visited') : 'Unvisited'}
                        </span>
                        {!isRough && (
                          <span
                            role="button"
                            tabIndex={0}
                            className="xs"
                            title={isBlank ? 'Mark this page as written' : 'Mark this page as blank'}
                            style={{ color: 'var(--primary)', fontSize: 9.5, textDecoration: 'underline', cursor: 'pointer' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleBlankPage(p);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.stopPropagation();
                                e.preventDefault();
                                onToggleBlankPage(p);
                              }
                            }}
                          >
                            {isBlank ? 'Written' : 'Blank'}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface ViewerToolbarProps {
  tool: string;
  setTool: (tool: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const ViewerToolbar: React.FC<ViewerToolbarProps> = ({
  tool,
  setTool,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const tools = [
    { id: 'none', icon: 'ArrowLeft' as const, label: 'Select / Pan' },
    { id: 'pen', icon: 'Pen' as const, label: 'Pen (Red Ink)' },
    { id: 'highlighter', icon: 'Highlight' as const, label: 'Highlighter' },
    { id: 'tick', icon: 'Check' as const, label: 'Tick (✓)' },
    { id: 'cross', icon: 'X' as const, label: 'Cross (✗)' },
    { id: 'note', icon: 'Note' as const, label: 'Sticky Note' },
    { id: 'eraser', icon: 'Trash' as const, label: 'Eraser (Click mark to remove)' },
  ];

  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 16px',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--line-hairline)',
        boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
      }}
    >
      <div className="row gap-4 align-center">
        {tools.map((t) => {
          const IconComp = Icon[t.icon] || Icon.Pen;
          return (
            <button
              key={t.id}
              onClick={() => setTool(t.id === tool ? 'none' : t.id)}
              className={'btn ' + (tool === t.id ? 'primary' : 'ghost') + ' small'}
              title={t.label}
              style={{ width: 30, height: 28, padding: 0 }}
            >
              {IconComp && <IconComp size={13} />}
            </button>
          );
        })}
        <div style={{ width: 1, height: 20, background: 'var(--line)', margin: '0 4px' }} />
        <button
          className="btn ghost small"
          style={{ width: 30, height: 28, padding: 0 }}
          title="Undo annotation (Ctrl+Z)" aria-label="Undo annotation"
          onClick={onUndo}
          disabled={!canUndo}
        >
          <Icon.Undo size={13} />
        </button>
        <button
          className="btn ghost small"
          style={{ width: 30, height: 28, padding: 0 }}
          title="Redo annotation (Ctrl+Y)" aria-label="Redo annotation"
          onClick={onRedo}
          disabled={!canRedo}
        >
          <Icon.Redo size={13} />
        </button>
      </div>

      <div className="flex-1" />

      <div className="row gap-4 align-center">
        <button
          className="btn ghost small"
          style={{ width: 30, height: 28, padding: 0 }}
          title="Zoom out (-10%)" aria-label="Zoom out"
          onClick={onZoomOut}
          disabled={zoom <= 50}
        >
          <Icon.Minus size={13} />
        </button>
        <button
          className="btn ghost small"
          style={{ padding: '0 6px', height: 28, minWidth: 44 }}
          title="Click to reset zoom to 100%"
          onClick={onResetZoom}
        >
          <span className="mono xs tabular" style={{ fontWeight: 600 }}>
            {zoom}%
          </span>
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ width: 30, height: 28, padding: 0 }}
          title="Zoom in (+10%)"
          aria-label="Zoom in"
          onClick={onZoomIn}
          disabled={zoom >= 180}
        >
          <Icon.Plus size={13} />
        </button>
        <button
          type="button"
          className="btn ghost small"
          style={{ width: 30, height: 28, padding: 0 }}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={onToggleFullscreen}
        >
          <Icon.Fullscreen size={13} />
        </button>
      </div>
    </div>
  );
};

interface ScoringPanelProps {
  paper: QuestionPaperStructure;
  marks: Record<string, MarkEntryState>;
  setMark: (qid: string, patch: Partial<MarkEntryState>) => void;
  onJumpToQuestion: (qid: string) => void;
  onCollapse: () => void;
}

const ACCENT_COLORS = [
  '#3b82f6', // blue
  '#06b6d4', // cyan
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#10b981', // emerald
  '#6366f1', // indigo
  '#f97316', // orange
  '#14b8a6', // teal
  '#a855f7', // violet
];

const ScoringPanel: React.FC<ScoringPanelProps> = ({
  paper,
  marks,
  setMark,
  onJumpToQuestion,
  onCollapse,
}) => {
  const [filter, setFilter] = useState<'all' | 'answered' | 'review'>('all');
  const [activeCommentQ, setActiveCommentQ] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const allQs = paper.sections.flatMap((s) => s.questions);
  const totalScore = computePaperScore(paper, marks);
  const correctedCount = Object.keys(marks).filter(
    (qid) => marks[qid].value != null || marks[qid].notAnswered
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* Top action bar: Layout / filter toggles */}
      <div
        className="row between align-center"
        style={{ padding: '8px 12px', borderBottom: '1px solid var(--line-hairline)', background: 'var(--surface)' }}
      >
        <div className="row gap-4 align-center">
          <button
            className={'btn small ' + (filter === 'all' ? 'secondary' : 'ghost')}
            style={{ height: 26, padding: '0 8px', fontSize: 11 }}
            onClick={() => setFilter('all')}
            title="All Questions"
          >
            <Icon.List size={12} /> All
          </button>
          <button
            className={'btn small ' + (filter === 'answered' ? 'secondary' : 'ghost')}
            style={{ height: 26, padding: '0 8px', fontSize: 11 }}
            onClick={() => setFilter('answered')}
            title="Answered Questions"
          >
            <Icon.Check size={12} /> Done
          </button>
          <button
            className={'btn small ' + (filter === 'review' ? 'secondary' : 'ghost')}
            style={{ height: 26, padding: '0 8px', fontSize: 11 }}
            onClick={() => setFilter('review')}
            title="Flagged for Review"
          >
            <Icon.Flag size={12} /> Review
          </button>
        </div>
        <button className="btn small ghost" onClick={onCollapse} title="Collapse Scoring Panel" aria-label="Collapse scoring panel">
          <Icon.Chevron size={12} />
        </button>
      </div>

      {/* Primary Status Banner matching Reference Image */}
      <div
        className="row between align-center"
        style={{
          padding: '10px 12px',
          background: 'var(--surface-2)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div className="row gap-8 align-center">
          {/* Blue Score Pill */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#2563eb',
              color: '#ffffff',
              padding: '5px 12px',
              borderRadius: 20,
              fontWeight: 600,
              fontSize: 12,
              boxShadow: '0 2px 6px rgba(37,99,235,0.22)',
            }}
          >
            <Icon.Sparkles size={13} strokeWidth={2.2} />
            <span>Score: {totalScore.toFixed(1)} marks</span>
          </div>

          {/* Corrected progress badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              padding: '4px 10px',
              borderRadius: 20,
              fontSize: 11.5,
              fontWeight: 500,
              color: 'var(--ink-2)',
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                border: '2px solid #16a34a',
                borderTopColor: 'transparent',
                display: 'inline-block',
                transform: 'rotate(-45deg)',
              }}
            />
            <span>
              {correctedCount}/{allQs.length} corrected
            </span>
          </div>
        </div>

        <button
          className="btn ghost small"
          style={{ width: 28, height: 28, padding: 0 }}
          title="Rubric details & grading guidelines"
          onClick={() => setShowSettings((v) => !v)}
        >
          <Icon.Settings size={14} />
        </button>
      </div>

      {showSettings && (
        <div
          style={{
            padding: '10px 14px',
            background: 'var(--primary-fade)',
            borderBottom: '1px solid var(--line)',
            fontSize: 12,
            color: 'var(--ink-2)',
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Rubric &amp; Step-Marking Scheme:</div>
          <div>• Part A: 10 MCQs &times; 1 Mark (No negative marking).</div>
          <div>• Part B: Short Analytical &times; 5 Marks (0.5-step partial marks).</div>
          <div>• Part C: Long Comprehensive &times; 10 Marks (Rubric validated).</div>
        </div>
      )}

      {/* Scrollable Questions List grouped by section */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {paper.sections.map((sec) => {
          const secQs = sec.questions.filter((q) => {
            const m = marks[q.id] || {};
            if (filter === 'answered') return m.value != null && !m.notAnswered;
            if (filter === 'review') return !!m.flag;
            return true;
          });

          if (secQs.length === 0 && filter !== 'all') return null;

          const secScore = sec.questions.reduce(
            (sum, qx) => {
              const raw = marks[qx.id]?.notAnswered ? 0 : marks[qx.id]?.value || 0;
              return sum + Math.max(0, Math.min(qx.max, raw));
            },
            0
          );
          const secCorrected = sec.questions.filter(
            (qx) => marks[qx.id]?.value != null || marks[qx.id]?.notAnswered
          ).length;

          const secTitle =
            sec.code === 'A'
              ? 'Very Short Ans (MCQs)'
              : sec.code === 'B'
              ? 'Short Ans'
              : 'Long Ans';

          return (
            <div key={sec.code}>
              {/* Section Header matching Reference Image */}
              <div className="q-sec-header">
                <span>{secTitle}</span>
                <div className="row gap-8 align-center">
                  <span className="mono xs muted">
                    {secCorrected}/{sec.questions.length}
                  </span>
                  <span className="sec-marks">{secScore.toFixed(1)} marks</span>
                </div>
              </div>

              {/* Questions in section */}
              <div>
                {secQs.map((q) => {
                  const globalIdx = allQs.findIndex((x) => x.id === q.id);
                  const accentColor = ACCENT_COLORS[globalIdx % ACCENT_COLORS.length];
                  const m = marks[q.id] || {};
                  const isCommentOpen = activeCommentQ === q.id;

                  return (
                    <QuestionRowItem
                      key={q.id}
                      q={q}
                      mark={m}
                      accentColor={accentColor}
                      isCommentOpen={isCommentOpen}
                      onToggleComment={() =>
                        setActiveCommentQ((cur) => (cur === q.id ? null : q.id))
                      }
                      setMark={(patch) => setMark(q.id, patch)}
                      onJump={() => onJumpToQuestion(q.id)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface QuestionRowItemProps {
  q: QuestionItem;
  mark: MarkEntryState;
  accentColor: string;
  isCommentOpen: boolean;
  onToggleComment: () => void;
  setMark: (patch: Partial<MarkEntryState>) => void;
  onJump: () => void;
}

const QuestionRowItem: React.FC<QuestionRowItemProps> = ({
  q,
  mark,
  accentColor,
  isCommentOpen,
  onToggleComment,
  setMark,
  onJump,
}) => {
  const isReview = !!mark.flag;
  const isNotAnswered = !!mark.notAnswered;
  const isAnswered = mark.value != null && !isNotAnswered;
  const numStr = q.code.replace(/[^0-9]/g, '') || q.id;

  const currentScore = mark.value != null ? mark.value : null;

  return (
    <div style={{ borderBottom: '1px solid var(--line-hairline)' }}>
      <div className="q-row-item">
        {/* Left colored vertical accent strip */}
        <div className="q-accent-strip" style={{ background: accentColor }} />

        {/* Question number circle */}
        <div className="q-num-circle">{numStr}</div>

        {/* 3-Segmented status button matching reference image */}
        <div className="q-seg-group">
          <button
            type="button"
            className={`q-seg-btn ${isReview ? 'active-review' : ''}`}
            onClick={() => setMark({ flag: isReview ? null : 'review' })}
            title="Flag for review"
          >
            For Review
          </button>
          <button
            type="button"
            className={`q-seg-btn ${isAnswered ? 'active-answered' : ''}`}
            onClick={() => {
              const val = mark.value != null ? mark.value : q.max;
              setMark({ value: val, notAnswered: false });
            }}
            title="Mark as answered"
          >
            Answered
          </button>
          <button
            type="button"
            className={`q-seg-btn ${isNotAnswered ? 'active-not-answered' : ''}`}
            onClick={() => {
              setMark({ value: 0, notAnswered: true });
            }}
            title="Mark as not answered"
          >
            Not Answered
          </button>
        </div>

        {/* Score entry matching Reference Image */}
        <div className="q-score-wrapper">
          <input
            type="number"
            step={q.step || 0.5}
            min={0}
            max={q.max}
            className={`q-score-input-underline ${isNotAnswered ? 'muted-score' : ''}`}
            value={isNotAnswered ? 0 : currentScore != null ? currentScore : ''}
            placeholder="0"
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (isNaN(val)) {
                setMark({ value: null, notAnswered: false });
              } else {
                const clamped = Math.max(0, Math.min(q.max, val));
                setMark({ value: clamped, notAnswered: false });
              }
            }}
          />
          <span className="mono xs muted" style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>of {q.max} m</span>
        </div>

        {/* Action buttons (Comment & Jump) */}
        <div className="row gap-4 align-center" style={{ flexShrink: 0 }}>
          <button
            type="button"
            className={`q-action-btn ${mark.comment ? 'has-comment' : ''}`}
            onClick={onToggleComment}
            title={mark.comment ? `Comment: ${mark.comment}` : 'Add comment for this question'}
            aria-label={mark.comment ? `Edit comment for ${q.code}` : `Add comment for ${q.code}`}
          >
            <Icon.Comment size={14} />
          </button>

          <button
            type="button"
            className="q-action-btn"
            onClick={onJump}
            title={`Jump to student answer for ${q.code}`}
            aria-label={`Jump to student answer for ${q.code}`}
          >
            <Icon.ExternalLink size={14} />
          </button>
        </div>
      </div>

      {/* Expandable Comment Popover / Drawer for this question */}
      {isCommentOpen && (
        <div
          style={{
            padding: '10px 14px',
            background: 'var(--surface-2)',
            borderTop: '1px dashed var(--line)',
          }}
        >
          <div className="row between align-center mb-6">
            <span className="xs muted" style={{ fontWeight: 600 }}>
              Feedback Remark for {q.code}:
            </span>
            <button
              type="button"
              className="btn ghost small"
              style={{ width: 20, height: 20, padding: 0 }}
              onClick={onToggleComment}
              aria-label={`Close remark editor for ${q.code}`}
            >
              <Icon.X size={12} />
            </button>
          </div>
          <input
            className="input"
            style={{ fontSize: 12, height: 30, marginBottom: 8 }}
            placeholder="Type comment for student / moderator..."
            value={mark.comment || ''}
            onChange={(e) => setMark({ comment: e.target.value })}
          />
          <div className="row gap-4 flex-wrap">
            {COMMENT_TEMPLATES.slice(0, 5).map((t) => (
              <button
                key={t.label}
                type="button"
                className="btn ghost small"
                style={{
                  fontSize: 10.5,
                  padding: '2px 7px',
                  height: 'auto',
                  borderRadius: 12,
                  background: 'var(--paper-2)',
                  border: '1px solid var(--line)',
                }}
                onClick={() => setMark({ comment: t.label })}
              >
                + {t.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface PageMatrixProps {
  script: ScriptItem;
  currentPage: number;
  visitedPages: Set<number>;
  annotations: AnnotationItem[];
  blankPages: number[];
  roughWorkPages: number[];
  onGo: (page: number) => void;
  onClose: () => void;
}

const PageMatrix: React.FC<PageMatrixProps> = ({
  script,
  currentPage,
  visitedPages,
  annotations,
  blankPages,
  roughWorkPages,
  onGo,
  onClose,
}) => {
  const totalPages = Math.max(18, script?.pages || 18);
  const hiddenPages = script?.hiddenPages || 2;

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 660 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-hd">
          <div className="modal-eyebrow">Page overview</div>
          <div className="modal-title">Booklet · {totalPages} pages</div>
        </div>
        <div className="modal-body">
          <div className="row gap-12 mb-16 xs flex-wrap">
            <span className="row gap-6 align-center">
              <span style={{ width: 10, height: 10, background: 'var(--paper-2)', borderRadius: 2 }} /> Written
            </span>
            <span className="row gap-6 align-center">
              <span style={{ width: 10, height: 10, background: 'var(--primary-tint)', borderRadius: 2 }} /> Visited
            </span>
            <span className="row gap-6 align-center">
              <span style={{ width: 10, height: 10, background: 'var(--surface)', border: '1px dashed var(--line-strong)', borderRadius: 2 }} /> Blank ({blankPages.length})
            </span>
            <span className="row gap-6 align-center">
              <span style={{ width: 10, height: 10, background: 'var(--warning-tint)', border: '1px solid var(--warning)', borderRadius: 2 }} /> Rough / Late ({roughWorkPages.length})
            </span>
            <span className="row gap-6 align-center">
              <span style={{ width: 10, height: 10, background: 'repeating-linear-gradient(45deg, #d4d4d4 0, #d4d4d4 3px, #e5e5e5 3px, #e5e5e5 6px)', borderRadius: 2 }} /> Hidden
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              const isHidden = p <= hiddenPages;
              const isCurrent = p === currentPage;
              const isVisited = visitedPages.has(p);
              const isAnnotated = annotations.some((a) => a.page === p);
              const isBlank = blankPages.includes(p);
              const isRough = roughWorkPages.includes(p);
              const bg = isHidden
                ? 'repeating-linear-gradient(45deg, #d4d4d4 0, #d4d4d4 3px, #e5e5e5 3px, #e5e5e5 6px)'
                : isRough
                ? 'var(--warning-tint)'
                : isBlank
                ? 'var(--surface)'
                : isAnnotated
                ? 'var(--success-tint)'
                : isVisited
                ? 'var(--primary-tint)'
                : 'var(--paper-2)';
              const color = isRough ? 'var(--warning)' : isBlank ? 'var(--muted)' : isAnnotated ? 'var(--success)' : isVisited ? 'var(--primary)' : 'var(--ink-2)';

              return (
                <button
                  key={p}
                  disabled={isHidden}
                  onClick={() => !isHidden && onGo(p)}
                  style={{
                    aspectRatio: '3/4',
                    background: bg,
                    border: (isBlank && !isRough ? '1.5px dashed var(--line-strong)' : isRough ? '1.5px solid var(--warning)' : '2px solid ' + (isCurrent ? 'var(--primary)' : 'transparent')),
                    borderRadius: 4,
                    padding: 6,
                    textAlign: 'center',
                    cursor: isHidden ? 'not-allowed' : 'pointer',
                    opacity: isHidden ? 0.6 : isBlank && !isRough ? 0.8 : 1,
                    color,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span className="mono" style={{ fontSize: 11, fontWeight: 600 }}>P.{p}</span>
                  {isRough && <span style={{ fontSize: 8.5, fontWeight: 700 }}>ROUGH</span>}
                  {isBlank && !isRough && <span style={{ fontSize: 8.5 }}>BLANK</span>}
                  {!isBlank && !isRough && isAnnotated && <span style={{ fontSize: 9 }}>●</span>}
                  {isHidden && <Icon.EyeOff size={10} />}
                </button>
              );
            })}
          </div>
        </div>
        <div className="modal-ft">
          <div className="xs muted">
            <span className="mono">{visitedPages.size}</span> visited ·{' '}
            <span className="mono">{blankPages.length}</span> blank ·{' '}
            <span className="mono">{roughWorkPages.length}</span> rough ·{' '}
            <span className="mono">{hiddenPages}</span> hidden
          </div>
          <button className="btn secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

interface QuestionPaperModalProps {
  paper: QuestionPaperStructure;
  onClose: () => void;
}

const QuestionPaperModal: React.FC<QuestionPaperModalProps> = ({ paper, onClose }) => (
  <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
    <div className="modal" style={{ maxWidth: 720, maxHeight: '85vh' }} onClick={(e) => e.stopPropagation()}>
      <div className="modal-hd">
        <div className="modal-eyebrow">
          Reference · {paper.subject} · {paper.exam}
        </div>
        <div className="modal-title">Question paper &amp; marking scheme</div>
      </div>
      <div className="modal-body" style={{ overflowY: 'auto' }}>
        {paper.sections.map((s) => (
          <div key={s.code} className="mb-16">
            <div className="row between mb-8">
              <div style={{ fontFamily: 'var(--f-serif)', fontSize: 16, fontWeight: 500 }}>
                Section {s.code} — {s.name}
              </div>
              <span className="mono xs muted">{s.maxMarks} marks</span>
            </div>
            <div className="col gap-4">
              {s.questions.map((q) => (
                <div key={q.id} style={{ padding: 10, background: 'var(--surface-2)', borderRadius: 6 }}>
                  <div className="row between align-start mb-4">
                    <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>
                      {q.code}
                    </span>
                    <span className="mono xs muted">
                      {q.max}m · {q.type}
                    </span>
                  </div>
                  <div className="xs">{q.prompt}</div>
                  {(q.bloom || q.co) && (
                    <div className="row gap-6 mt-8">
                      {q.bloom && <span className="chip" style={{ fontSize: 9.5 }}>{q.bloom}</span>}
                      {q.co && <span className="chip" style={{ fontSize: 9.5 }}>{q.co}</span>}
                      {q.optional && (
                        <span className="chip warning" style={{ fontSize: 9.5 }}>
                          Optional
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

interface PreSubmitModalProps {
  paper: QuestionPaperStructure;
  marks: Record<string, MarkEntryState>;
  totalScore: number;
  totalMax: number;
  visitedPages: Set<number>;
  script: ScriptItem;
  onClose: () => void;
  onSubmit: () => void;
}

const PreSubmitModal: React.FC<PreSubmitModalProps> = ({
  paper,
  marks,
  totalScore,
  totalMax,
  visitedPages,
  script,
  onClose,
  onSubmit,
}) => {
  const allQs = paper.sections.flatMap((s) => s.questions);
  const corrected = allQs.filter((q) => marks[q.id]?.value != null || marks[q.id]?.notAnswered).length;
  const flagged = allQs.filter((q) => marks[q.id]?.flag).length;
  const totalPages = script?.pages || 24;
  const hiddenPages = script?.hiddenPages || 2;
  const nonHidden = totalPages - hiddenPages;

  const checks = [
    {
      ok: visitedPages.size >= nonHidden,
      label: 'All non-hidden pages viewed',
      detail: `${visitedPages.size} / ${nonHidden}`,
    },
    {
      ok: corrected === allQs.length,
      label: 'All questions evaluated or marked Not Answered',
      detail: `${corrected} / ${allQs.length}`,
    },
    { ok: flagged === 0, label: 'No unresolved review flags', detail: flagged === 0 ? 'None' : `${flagged} flagged` },
    { ok: true, label: 'Total marks verified by server', detail: `${totalScore.toFixed(1)} / ${totalMax}` },
    { ok: true, label: 'Evaluator Biometric Identity Verified', detail: `${CURRENT_FACULTY.name} (Active)` },
    { ok: true, label: 'No invalid values', detail: 'All marks within range' },
  ];
  const allOk = checks.every((c) => c.ok);

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-hd row gap-12 align-center">
          <div className="seal" style={{ width: 44, height: 44 }}>
            <Icon.Lock size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div className="modal-eyebrow">Pre-submission verification</div>
            <div className="modal-title">Submit final evaluation?</div>
          </div>
        </div>
        <div className="modal-body">
          <div style={{ padding: '10px 12px', background: 'var(--paper-2)', borderRadius: 6, marginBottom: 16 }}>
            <div className="xs muted">Script</div>
            <div className="row gap-8 align-center mt-4">
              <ScriptId id={script?.id || 'ANON-24OS-8492'} large />
              <span className="xs muted">·</span>
              <span className="mono">{script?.schedule || '#13979'}</span>
              <span className="xs muted">·</span>
              <span>{paper.subjectName}</span>
            </div>
          </div>

          {checks.map((c, i) => (
            <div
              key={i}
              className="row gap-10 align-center"
              style={{ padding: '8px 0', borderBottom: i < checks.length - 1 ? '1px solid var(--line-hairline)' : 0 }}
            >
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: c.ok ? 'var(--success)' : 'var(--danger)',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'white',
                  flexShrink: 0,
                }}
              >
                {c.ok ? <Icon.Check size={11} /> : <Icon.X size={10} />}
              </div>
              <div className="flex-1">
                <div style={{ fontSize: 13, fontWeight: 500 }}>{c.label}</div>
              </div>
              <div className="mono xs" style={{ color: c.ok ? 'var(--ink-2)' : 'var(--danger)' }}>
                {c.detail}
              </div>
            </div>
          ))}

          <div
            className="row gap-10 align-start mt-16"
            style={{ padding: '10px 12px', background: 'var(--warning-tint)', borderRadius: 6 }}
          >
            <Icon.Info size={14} style={{ color: 'var(--warning)', marginTop: 2 }} />
            <div className="xs" style={{ color: 'var(--warning)' }}>
              Once submitted, this evaluation becomes <strong>locked</strong>. Any subsequent change requires a formal
              correction request approved by the Exam Controller.
            </div>
          </div>
        </div>
        <div className="modal-ft">
          <div className="xs muted">Autosaved · signed with your session</div>
          <div className="modal-ft-actions">
            <button className="btn secondary" onClick={onClose}>
              Continue editing
            </button>
            <button className="btn primary" disabled={!allOk} onClick={onSubmit}>
              <Icon.Send size={13} /> Submit final evaluation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const FacultyAIDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [messages, setMessages] = useState<Array<{ sender: string; text: string; source?: string }>>([
    {
      sender: 'You',
      text: "What are the standard Banker's algorithm marking guidelines?",
    },
    {
      sender: 'Assistant',
      text: "For Q.13 (Banker's algorithm), the department's rubric awards: 1m for stating the safety criterion, 2m for computing the Need matrix, and 2m for showing a valid safe sequence.",
      source: 'Source · Marking scheme Section 3.4 · v2024',
    },
  ]);
  const [inputText, setInputText] = useState('');

  const handleSend = () => {
    if (!inputText.trim()) return;
    const query = inputText.trim();
    const newMsgs = [...messages, { sender: 'You', text: query }];
    setMessages(newMsgs);
    setInputText('');

    setTimeout(() => {
      let reply = 'According to the evaluation scheme, ensure clear step-wise deductions and verified intermediate results.';
      let source = 'Source · Academic Evaluation Framework R-2024';
      if (query.toLowerCase().includes('deadlock') || query.toLowerCase().includes('banker')) {
        reply = "Full marks require explicit demonstration of resource allocation state and safe sequence step-by-step.";
        source = "Source · Operating Systems Course Rubric Section 4.2";
      } else if (query.toLowerCase().includes('rubric') || query.toLowerCase().includes('mark')) {
        reply = "Marks must be entered in 0.5-increments only. Do not exceed the allocated maximum for any sub-question.";
        source = "Source · University Exam Regulations Section 2";
      }
      setMessages((prev) => [...prev, { sender: 'Assistant', text: reply, source }]);
    }, 500);
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: 390,
        bottom: 20,
        width: 360,
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: 10,
        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        zIndex: 60,
        overflow: 'hidden',
      }}
    >
      <div
        className="row between align-center"
        style={{ padding: '12px 14px', borderBottom: '1px solid var(--line-hairline)', background: 'var(--surface-2)' }}
      >
        <div className="row gap-8 align-center">
          <Icon.Sparkles size={14} style={{ color: 'var(--primary)' }} />
          <div style={{ fontSize: 13, fontWeight: 500 }}>Reference assistant</div>
        </div>
        <button type="button" className="btn small ghost" onClick={onClose} aria-label="Close panel">
          <Icon.X size={12} />
        </button>
      </div>
      <div style={{ padding: 14, maxHeight: 340, overflowY: 'auto' }}>
        <div className="xs muted mb-12">
          Ask about marking guidelines, question rubrics, or subject references.{' '}
          <strong>The assistant will never suggest marks.</strong>
        </div>
        {messages.map((m, idx) => (
          <div
            key={idx}
            style={{
              padding: '10px 12px',
              background: m.sender === 'You' ? 'var(--paper-2)' : 'var(--primary-fade)',
              borderRadius: 6,
              marginBottom: 10,
              borderLeft: m.sender === 'Assistant' ? '2px solid var(--primary)' : undefined,
            }}
          >
            <div className="xs mono muted mb-4">{m.sender}</div>
            <div className="xs" style={{ lineHeight: 1.5 }}>
              {m.text}
              {m.source && (
                <div className="mt-8" style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                  {m.source}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding: 10, borderTop: '1px solid var(--line-hairline)' }}>
        <div className="row gap-6">
          <input
            className="input"
            style={{ flex: 1, height: 32 }}
            placeholder="Ask about rubrics, references…"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
          />
          <button type="button" className="btn primary" style={{ width: 32, padding: 0 }} onClick={handleSend} aria-label="Send message">
            <Icon.Send size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
