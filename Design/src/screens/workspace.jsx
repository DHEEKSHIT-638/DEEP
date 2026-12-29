// FACULTY EVALUATION WORKSPACE — the star of the product.
// Three synchronized zones + workspace header + submission modal.

const Workspace = ({ schedule, script, onExit }) => {
  const paper = QUESTION_PAPER;
  const [currentPage, setCurrentPage] = React.useState(3); // pages 1-2 are hidden identity
  const [currentSection, setCurrentSection] = React.useState('A');
  const [currentQ, setCurrentQ] = React.useState('Q1');
  const [tool, setTool] = React.useState('none');
  const [annotations, setAnnotations] = React.useState([]);
  const [marks, setMarks] = React.useState({}); // { Q1: { value: 1, comment: '', notAnswered: false, flag: null } }
  const [saveState, setSaveState] = React.useState('saved'); // saving, saved, error
  const [showLeft, setShowLeft] = React.useState(true);
  const [showRight, setShowRight] = React.useState(true);
  const [showMatrix, setShowMatrix] = React.useState(false);
  const [showSubmit, setShowSubmit] = React.useState(false);
  const [showQP, setShowQP] = React.useState(false);
  const [showAIAssist, setShowAIAssist] = React.useState(false);
  const [visitedPages, setVisitedPages] = React.useState(new Set([3]));
  const [activeTimeSec, setActiveTimeSec] = React.useState(862); // 14:22

  // Live timer
  React.useEffect(() => {
    const t = setInterval(() => setActiveTimeSec(s => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const formatTime = (s) => {
    const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  };

  // Autosave sim
  React.useEffect(() => {
    if (Object.keys(marks).length === 0) return;
    setSaveState('saving');
    const t = setTimeout(() => setSaveState('saved'), 900);
    return () => clearTimeout(t);
  }, [marks, annotations]);

  React.useEffect(() => {
    document.body.classList.add('workspace-mode');
    return () => document.body.classList.remove('workspace-mode');
  }, []);

  const visitPage = (p) => {
    setCurrentPage(p);
    setVisitedPages(prev => new Set([...prev, p]));
  };

  const addAnnotation = (a) => setAnnotations(prev => [...prev, { ...a, id: Date.now() + Math.random() }]);

  const setMark = (qid, patch) => setMarks(prev => ({ ...prev, [qid]: { ...(prev[qid] || {}), ...patch } }));

  // Aggregate
  const allQs = paper.sections.flatMap(s => s.questions);
  const totalMax = paper.totalMarks;
  const totalScore = Object.entries(marks).reduce((sum, [qid, m]) => sum + (m.notAnswered ? 0 : (m.value || 0)), 0);
  const correctedCount = Object.keys(marks).filter(qid => marks[qid].value != null || marks[qid].notAnswered).length;

  return (
    <div style={{
      position:'fixed', inset:0,
      background: 'var(--paper)',
      display:'grid',
      gridTemplateRows: '52px 1fr',
      gridTemplateColumns: `${showLeft ? '260px' : '44px'} 1fr ${showRight ? '380px' : '44px'}`,
      gridTemplateAreas: '"hd hd hd" "left center right"',
    }}>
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
        currentPage={currentPage}
        totalPages={script?.pages || 24}
        hiddenPages={script?.hiddenPages || 2}
        onExit={onExit}
        onShowMatrix={() => setShowMatrix(true)}
        onShowQP={() => setShowQP(true)}
        onShowSubmit={() => setShowSubmit(true)}
        onToggleAI={() => setShowAIAssist(v => !v)}
      />

      {/* LEFT — document navigator */}
      <aside style={{
        gridArea: 'left',
        borderRight: '1px solid var(--line)',
        background: 'var(--surface)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {showLeft ? (
          <LeftNavigator
            script={script}
            paper={paper}
            currentPage={currentPage}
            onPage={visitPage}
            visitedPages={visitedPages}
            annotations={annotations}
            onCollapse={() => setShowLeft(false)}/>
        ) : (
          <button className="btn ghost" style={{width:44, height:44, margin: 8}} onClick={() => setShowLeft(true)}>
            <Icon.Chevron size={14}/>
          </button>
        )}
      </aside>

      {/* CENTER — script viewer */}
      <main style={{
        gridArea: 'center',
        overflow: 'auto',
        background: 'var(--paper-2)',
        position:'relative',
      }}>
        <ViewerToolbar tool={tool} setTool={setTool}/>
        <AnswerScript
          annotations={annotations}
          onAddAnnotation={addAnnotation}
          tool={tool}
          currentPage={currentPage}
        />
        {/* Fake floating score badge in margin (Scoring Overlay concept) */}
        {marks['Q11'] && marks['Q11'].value != null && !marks['Q11'].notAnswered && (
          <ScoreOverlay page={4} value={marks['Q11'].value} max={5}/>
        )}
      </main>

      {/* RIGHT — scoring panel */}
      <aside style={{
        gridArea: 'right',
        borderLeft: '1px solid var(--line)',
        background: 'var(--surface)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {showRight ? (
          <ScoringPanel
            paper={paper}
            marks={marks}
            setMark={setMark}
            currentSection={currentSection}
            setCurrentSection={setCurrentSection}
            currentQ={currentQ}
            setCurrentQ={setCurrentQ}
            onPageJump={visitPage}
            onCollapse={() => setShowRight(false)}
          />
        ) : (
          <button className="btn ghost" style={{width:44, height:44, margin: 8}} onClick={() => setShowRight(true)}>
            <Icon.ChevronDown size={14} style={{transform:'rotate(90deg)'}}/>
          </button>
        )}
      </aside>

      {/* Modals */}
      {showMatrix && <PageMatrix
        script={script}
        currentPage={currentPage}
        visitedPages={visitedPages}
        annotations={annotations}
        onGo={(p) => { visitPage(p); setShowMatrix(false); }}
        onClose={() => setShowMatrix(false)}/>}

      {showQP && <QuestionPaperModal paper={paper} onClose={() => setShowQP(false)}/>}

      {showSubmit && <PreSubmitModal
        paper={paper}
        marks={marks}
        totalScore={totalScore}
        totalMax={totalMax}
        visitedPages={visitedPages}
        script={script}
        onClose={() => setShowSubmit(false)}
        onSubmit={() => { setShowSubmit(false); onExit(); }}
      />}

      {showAIAssist && <FacultyAIDrawer onClose={() => setShowAIAssist(false)}/>}
    </div>
  );
};

// ============================================================
// HEADER
// ============================================================
const WorkspaceHeader = (p) => (
  <header style={{
    gridArea: 'hd',
    borderBottom: '1px solid var(--line)',
    background: 'var(--surface)',
    display: 'flex',
    alignItems: 'center',
    padding: '0 10px',
    gap: 10,
    minWidth: 0,
    overflow: 'hidden',
  }}>
    <button className="btn ghost small" onClick={p.onExit} title="Back to schedules" style={{flexShrink:0}}>
      <Icon.ArrowLeft size={13}/> Exit
    </button>
    <div style={{width:1, height:20, background:'var(--line)', flexShrink:0}}/>

    <div className="col" style={{lineHeight:1.15, minWidth:0, flexShrink: 1}}>
      <div className="row gap-6 align-center" style={{whiteSpace:'nowrap'}}>
        <span className="mono xs muted">{p.paper.subject}</span>
        <span className="muted xs">·</span>
        <span style={{fontSize:12.5, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{p.paper.subjectName}</span>
      </div>
      <div className="row gap-6 align-center xs muted" style={{whiteSpace:'nowrap'}}>
        <span className="mono">{p.script?.schedule || '#13979'}</span>
        <span>·</span>
        <ScriptId id={p.script?.id || 'ANON-24OS-8492'}/>
      </div>
    </div>

    <div style={{width:1, height:20, background:'var(--line)', flexShrink:0}}/>

    <div className="row gap-4 align-center" title="Active evaluation time · pauses on idle" style={{flexShrink:0, whiteSpace:'nowrap'}}>
      <Icon.Clock size={12} className="muted"/>
      <span className="mono tabular" style={{fontSize:12.5, fontVariantNumeric:'tabular-nums'}}>{p.activeTime}</span>
    </div>

    {/* Save status */}
    <div className="row gap-6 align-center" style={{fontSize:11.5, flexShrink:0, whiteSpace:'nowrap'}}>
      {p.saveState === 'saving' ? (
        <>
          <div style={{width:7, height:7, borderRadius:'50%', background:'var(--info)', animation:'pulse 1s infinite'}}/>
          <span className="muted">Saving…</span>
        </>
      ) : (
        <>
          <Icon.Check size={11} style={{color:'var(--success)'}}/>
          <span className="muted">Saved</span>
        </>
      )}
    </div>

    <div className="flex-1" style={{minWidth: 8}}/>

    {/* Score */}
    <div style={{
      display:'inline-flex', alignItems:'center', gap:5,
      padding:'3px 10px',
      background:'var(--paper-2)',
      borderRadius: 100,
      fontFamily:'var(--f-mono)',
      flexShrink:0,
      whiteSpace:'nowrap',
      fontSize: 12,
    }}>
      <span className="xs muted">Score</span>
      <span className="tabular" style={{fontWeight:600, fontSize:13}}>{p.totalScore.toFixed(1)}</span>
      <span className="xs muted">/ {p.totalMax.toFixed(1)}</span>
    </div>

    <div style={{
      display:'inline-flex', alignItems:'center', gap:5,
      padding:'3px 10px',
      background:'var(--paper-2)',
      borderRadius: 100,
      fontFamily:'var(--f-mono)',
      fontSize: 11.5,
      flexShrink:0,
      whiteSpace:'nowrap',
    }}>
      <span className="tabular" style={{fontWeight:600, fontSize:12.5}}>{p.corrected}</span>
      <span className="muted">/ {p.totalQs}</span>
      <span className="xs muted">done</span>
    </div>

    <div style={{width:1, height:20, background:'var(--line)', flexShrink:0}}/>

    <button className="btn ghost small" onClick={p.onShowQP} title="Question paper" style={{flexShrink:0, width:28, padding:0}}>
      <Icon.FileText size={13}/>
    </button>
    <button className="btn ghost small" title={`${p.hiddenPages} hidden identity pages`} style={{flexShrink:0, width:28, padding:0}}>
      <Icon.EyeOff size={13}/>
    </button>
    <button className="btn ghost small" onClick={p.onShowMatrix} title="Page overview" style={{flexShrink:0, width:28, padding:0}}>
      <Icon.Grid size={13}/>
    </button>
    <button className="btn ghost small" onClick={p.onToggleAI} title="Reference assistant" style={{flexShrink:0, width:28, padding:0}}>
      <Icon.Sparkles size={13}/>
    </button>
    <button className="btn secondary small" title="Report issue" style={{flexShrink:0}}>
      <Icon.Flag size={12}/> Report
    </button>
    <button className="btn primary small" onClick={p.onShowSubmit} style={{flexShrink:0}}>
      <Icon.Send size={12}/> Submit
    </button>
  </header>
);

// ============================================================
// LEFT NAVIGATOR
// ============================================================
const LeftNavigator = ({ script, paper, currentPage, onPage, visitedPages, annotations, onCollapse }) => {
  const [docTab, setDocTab] = React.useState('script');
  const totalPages = script?.pages || 24;
  const hiddenPages = script?.hiddenPages || 2;
  return (
    <div style={{display:'flex', flexDirection:'column', height:'100%', minHeight:0}}>
      <div style={{padding: '10px 12px', borderBottom: '1px solid var(--line-hairline)'}}>
        <div className="row between align-center mb-8">
          <div className="eyebrow">Documents</div>
          <button className="btn small ghost" onClick={onCollapse}><Icon.Chevron size={12} style={{transform:'rotate(180deg)'}}/></button>
        </div>
        <div className="btn-group" style={{width:'100%'}}>
          <button className={'btn ' + (docTab === 'script' ? 'active' : '')} onClick={() => setDocTab('script')} style={{flex:1}}>Answer script</button>
          <button className={'btn ' + (docTab === 'qp' ? 'active' : '')} onClick={() => setDocTab('qp')} style={{flex:1}}>Q.Paper</button>
        </div>
      </div>

      <div style={{flex:1, overflowY:'auto', padding: '10px 8px'}}>
        {docTab === 'script' ? (
          <>
            <div className="eyebrow" style={{padding:'6px 8px'}}>
              {totalPages - hiddenPages} evaluable · {hiddenPages} hidden
            </div>
            <div className="col gap-6">
              {Array.from({length: totalPages}, (_, i) => i + 1).map(p => {
                const isHidden = p <= hiddenPages;
                const isCurrent = p === currentPage;
                const isVisited = visitedPages.has(p);
                const isAnnotated = annotations.some(a => a.page === p);
                if (isHidden) {
                  return (
                    <div key={p} style={{
                      padding: 6,
                      display:'flex',
                      alignItems:'center',
                      gap: 10,
                      opacity: 0.5,
                      background:'var(--paper-2)',
                      borderRadius: 4,
                      border: '1px dashed var(--line-strong)',
                    }}>
                      <div style={{width:38, height:52, background:'repeating-linear-gradient(45deg, #d4d4d4 0, #d4d4d4 4px, #e5e5e5 4px, #e5e5e5 8px)', borderRadius:2, flexShrink:0}}/>
                      <div>
                        <div className="xs mono muted">P.{String(p).padStart(2, '0')}</div>
                        <div className="xs" style={{color:'var(--muted)'}}>Hidden (identity)</div>
                      </div>
                    </div>
                  );
                }
                return (
                  <button key={p}
                          onClick={() => onPage(p)}
                          style={{
                            padding:6,
                            display:'flex',
                            alignItems:'center',
                            gap:10,
                            background: isCurrent ? 'var(--primary-tint)' : 'transparent',
                            border: '1px solid ' + (isCurrent ? 'var(--primary)' : 'transparent'),
                            borderRadius: 4,
                            width:'100%',
                            textAlign:'left',
                          }}>
                    <div style={{
                      width: 38, height: 52,
                      background: '#fbf9f2',
                      border: '1px solid ' + (isCurrent ? 'var(--primary)' : '#e5dcc4'),
                      borderRadius: 2,
                      position: 'relative',
                      flexShrink: 0,
                      overflow: 'hidden',
                    }}>
                      {/* Miniature lines */}
                      {[...Array(6)].map((_, i) => (
                        <div key={i} style={{
                          height: 1.5,
                          background: '#d4d4d0',
                          margin: '3px 4px 0',
                          width: (50 + Math.random() * 40) + '%',
                        }}/>
                      ))}
                      {isAnnotated && (
                        <div style={{
                          position:'absolute', top:3, right:3,
                          width: 6, height: 6, borderRadius:'50%',
                          background: 'var(--accent)',
                        }}/>
                      )}
                    </div>
                    <div className="col">
                      <div className="xs mono" style={{color: isCurrent ? 'var(--primary)' : 'var(--ink-2)', fontWeight:500}}>
                        P.{String(p).padStart(2, '0')}
                      </div>
                      <div className="xs" style={{color:'var(--muted)'}}>
                        {isVisited ? (isAnnotated ? 'Annotated' : 'Visited') : 'Unvisited'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="col gap-8" style={{padding: 4}}>
            <div className="eyebrow" style={{padding:'2px 4px'}}>Sections</div>
            {paper.sections.map(s => (
              <div key={s.code} style={{
                padding:'10px 12px', background:'var(--paper-2)', borderRadius:6,
              }}>
                <div className="row between mb-4">
                  <div style={{fontSize:12, fontWeight:600}}>Section {s.code}</div>
                  <div className="mono xs muted">{s.maxMarks}m</div>
                </div>
                <div className="xs muted">{s.name}</div>
                <div className="xs muted mt-4">{s.questions.length} questions</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================
// VIEWER TOOLBAR
// ============================================================
const ViewerToolbar = ({ tool, setTool }) => {
  const tools = [
    { id: 'none', icon: 'ArrowLeft', label: 'Select' },
    { id: 'pen', icon: 'Pen', label: 'Pen' },
    { id: 'highlighter', icon: 'Highlight', label: 'Highlight' },
    { id: 'tick', icon: 'Check', label: 'Tick' },
    { id: 'cross', icon: 'X', label: 'Cross' },
    { id: 'note', icon: 'Note', label: 'Note' },
  ];
  return (
    <div style={{
      position:'sticky', top: 0, zIndex: 10,
      display:'flex', alignItems:'center', gap: 8,
      padding: '8px 16px',
      background: 'rgba(255,255,255,0.92)',
      backdropFilter: 'blur(6px)',
      borderBottom: '1px solid var(--line-hairline)',
    }}>
      <div className="row gap-2">
        {tools.map(t => {
          const I = Icon[t.icon] || Icon.Pen;
          return (
            <button key={t.id}
                    onClick={() => setTool(t.id === tool ? 'none' : t.id)}
                    className={'btn ' + (tool === t.id ? 'primary' : 'ghost') + ' small'}
                    title={t.label}
                    style={{width: 30, height: 28, padding: 0}}>
              <I size={13}/>
            </button>
          );
        })}
        <div style={{width:1, height:20, background:'var(--line)', margin:'0 4px'}}/>
        <button className="btn ghost small" style={{width:30, height:28, padding:0}} title="Undo"><Icon.Undo size={13}/></button>
        <button className="btn ghost small" style={{width:30, height:28, padding:0}} title="Redo"><Icon.Redo size={13}/></button>
      </div>

      <div className="flex-1"/>

      <div className="row gap-2">
        <button className="btn ghost small" style={{width:30, height:28, padding:0}}><Icon.Minus size={13}/></button>
        <span className="mono xs muted tabular" style={{minWidth:36, textAlign:'center'}}>100%</span>
        <button className="btn ghost small" style={{width:30, height:28, padding:0}}><Icon.Plus size={13}/></button>
        <button className="btn ghost small" style={{width:30, height:28, padding:0}}><Icon.Rotate size={13}/></button>
        <button className="btn ghost small" style={{width:30, height:28, padding:0}}><Icon.Fullscreen size={13}/></button>
      </div>
    </div>
  );
};

// ============================================================
// SCORING PANEL (RIGHT)
// ============================================================
const ScoringPanel = ({ paper, marks, setMark, currentSection, setCurrentSection, currentQ, setCurrentQ, onPageJump, onCollapse }) => {
  const section = paper.sections.find(s => s.code === currentSection) || paper.sections[0];
  const q = section.questions.find(x => x.id === currentQ) || section.questions[0];
  const m = marks[q.id] || {};

  const sectionScore = (sec) => sec.questions.reduce((sum, x) => sum + ((marks[x.id]?.notAnswered ? 0 : marks[x.id]?.value) || 0), 0);

  return (
    <div style={{display:'flex', flexDirection:'column', height:'100%', minHeight:0}}>
      <div style={{padding:'10px 14px', borderBottom:'1px solid var(--line-hairline)'}}>
        <div className="row between align-center">
          <div className="eyebrow">Scoring</div>
          <button className="btn small ghost" onClick={onCollapse}><Icon.Chevron size={12}/></button>
        </div>
      </div>

      {/* Section tabs */}
      <div style={{padding:'10px 12px', borderBottom:'1px solid var(--line-hairline)'}}>
        <div style={{
          display:'flex', gap: 2,
          padding: 3,
          background: 'var(--paper-2)',
          borderRadius: 6,
        }}>
          {paper.sections.map(s => {
            const score = sectionScore(s);
            const active = currentSection === s.code;
            return (
              <button key={s.code}
                      onClick={() => { setCurrentSection(s.code); setCurrentQ(s.questions[0].id); }}
                      style={{
                        flex:1,
                        padding:'6px 8px',
                        background: active ? 'var(--surface)' : 'transparent',
                        borderRadius: 4,
                        boxShadow: active ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                        fontSize: 11,
                        fontWeight: active ? 600 : 500,
                        color: active ? 'var(--ink)' : 'var(--ink-2)',
                        textAlign:'left',
                        cursor: 'pointer',
                      }}>
                <div className="row between align-center">
                  <span>Section {s.code}</span>
                </div>
                <div className="mono xs tabular" style={{marginTop:2, color: active ? 'var(--primary)' : 'var(--muted)'}}>
                  {score.toFixed(1)}/{s.maxMarks}m
                </div>
              </button>
            );
          })}
        </div>
        <div className="xs muted mt-8">{section.name} · {section.questions.length} questions</div>
      </div>

      {/* Question list */}
      <div style={{flex:1, overflowY:'auto', padding: '10px 8px'}}>
        <div className="col gap-4">
          {section.questions.map(qx => {
            const mx = marks[qx.id] || {};
            const status = mx.notAnswered ? 'not-answered' : (mx.value != null ? 'answered' : (mx.flag ? 'for-review' : 'unmarked'));
            const active = currentQ === qx.id;
            return (
              <QuestionRow
                key={qx.id}
                q={qx}
                mark={mx}
                status={status}
                active={active}
                onSelect={() => setCurrentQ(qx.id)}
                onPageJump={onPageJump}
              />
            );
          })}
        </div>
      </div>

      {/* Mark entry for currentQ */}
      <div style={{
        borderTop: '1px solid var(--line-hairline)',
        padding: 14,
        background: 'var(--surface-2)',
      }}>
        <MarkEntry q={q} mark={m} setMark={(patch) => setMark(q.id, patch)}/>
      </div>
    </div>
  );
};

// ============================================================
// QUESTION ROW
// ============================================================
const QuestionRow = ({ q, mark, status, active, onSelect, onPageJump }) => {
  const [expanded, setExpanded] = React.useState(active);
  React.useEffect(() => setExpanded(active), [active]);
  const scoreColor = mark.value != null && !mark.notAnswered ?
    (mark.value / q.max > 0.75 ? 'var(--success)' : mark.value / q.max > 0.4 ? 'var(--warning)' : 'var(--danger)') : 'var(--muted)';
  return (
    <div style={{
      padding: 10,
      background: active ? 'var(--primary-fade)' : 'transparent',
      border: '1px solid ' + (active ? 'var(--primary-tint)' : 'transparent'),
      borderLeft: '3px solid ' + (
        status === 'answered' ? 'var(--success)' :
        status === 'not-answered' ? 'var(--muted)' :
        status === 'for-review' ? 'var(--warning)' :
        'var(--line)'
      ),
      borderRadius: 4,
      cursor:'pointer',
    }}
         onClick={onSelect}>
      <div className="row between align-center">
        <div className="row gap-8 align-center">
          <span className="mono" style={{fontSize:12, fontWeight:600}}>{q.code}</span>
          {status === 'for-review' && <Icon.Flag size={11} style={{color:'var(--warning)'}}/>}
          {mark.pinned && <Icon.Pin size={11} style={{color:'var(--ink-3)'}}/>}
        </div>
        <div className="row gap-6 align-center">
          {mark.notAnswered ? (
            <span className="chip not-answered" style={{fontSize:9.5}}>Not Answered</span>
          ) : mark.value != null ? (
            <span className="mono tabular" style={{fontSize:13, fontWeight:600, color: scoreColor}}>
              {mark.value.toFixed(1)}<span className="muted xs" style={{marginLeft:2}}>/{q.max}</span>
            </span>
          ) : (
            <span className="mono xs muted">— / {q.max}</span>
          )}
        </div>
      </div>
      <div className="xs" style={{color:'var(--ink-2)', marginTop:4, lineHeight:1.4, overflow:'hidden', textOverflow:'ellipsis', display:'-webkit-box', WebkitLineClamp:1, WebkitBoxOrient:'vertical'}}>
        {q.prompt}
      </div>
      {mark.comment && (
        <div className="xs" style={{color:'var(--ink-3)', marginTop:4, fontStyle:'italic'}}>
          <Icon.Comment size={9} style={{marginRight:4, verticalAlign:'middle'}}/>
          {mark.comment}
        </div>
      )}
    </div>
  );
};

// ============================================================
// MARK ENTRY
// ============================================================
const MarkEntry = ({ q, mark, setMark }) => {
  const [comment, setComment] = React.useState(mark.comment || '');
  React.useEffect(() => setComment(mark.comment || ''), [q.id]);

  const commit = (v) => {
    if (v < 0) v = 0;
    if (v > q.max) v = q.max;
    setMark({ value: v, notAnswered: false });
  };

  // Quick chips: 0, 0.5, 1.0, ... up to max
  const step = q.step || 0.5;
  const chips = [];
  for (let v = 0; v <= q.max; v += step) chips.push(v);

  const inc = () => commit((mark.value || 0) + step);
  const dec = () => commit((mark.value || 0) - step);

  return (
    <div>
      <div className="row between align-center mb-8">
        <div>
          <div className="row gap-8 align-center">
            <span className="mono" style={{fontSize:13, fontWeight:600}}>{q.code}</span>
            <span className="xs muted">[Max: {q.max}]</span>
          </div>
          <div className="xs muted mt-4" style={{maxWidth:280, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{q.prompt}</div>
        </div>
        <div className="row gap-4">
          <button className="btn small ghost" title="Flag for review" style={{color: mark.flag ? 'var(--warning)' : 'var(--ink-3)'}} onClick={() => setMark({ flag: mark.flag ? null : 'review' })}>
            <Icon.Flag size={12}/>
          </button>
          <button className="btn small ghost" title="Pin" style={{color: mark.pinned ? 'var(--primary)' : 'var(--ink-3)'}} onClick={() => setMark({ pinned: !mark.pinned })}>
            <Icon.Pin size={12}/>
          </button>
        </div>
      </div>

      {/* Stepper */}
      <div className="row gap-6 align-center mb-8">
        <button className="btn secondary" onClick={dec} style={{width:32}}><Icon.Minus size={14}/></button>
        <div style={{
          flex:1, background:'var(--surface)', border:'1px solid var(--line)',
          borderRadius: 6, padding:'8px 12px',
          display:'flex', alignItems:'center', justifyContent:'center', gap: 6,
          fontFamily:'var(--f-mono)', fontSize: 18, fontWeight: 600,
        }}>
          {mark.notAnswered ? (
            <span className="muted" style={{fontSize:14}}>Not answered</span>
          ) : (
            <>
              <span className="tabular">{(mark.value ?? 0).toFixed(1)}</span>
              <span className="muted xs">/ {q.max.toFixed(1)}</span>
            </>
          )}
        </div>
        <button className="btn secondary" onClick={inc} style={{width:32}}><Icon.Plus size={14}/></button>
      </div>

      {/* Quick chips */}
      <div className="row gap-4 flex-wrap mb-8">
        {chips.map(v => (
          <button key={v}
                  onClick={() => commit(v)}
                  style={{
                    padding: '3px 8px',
                    background: mark.value === v ? 'var(--primary)' : 'var(--surface)',
                    color: mark.value === v ? 'white' : 'var(--ink-2)',
                    border: '1px solid ' + (mark.value === v ? 'var(--primary)' : 'var(--line)'),
                    borderRadius: 3,
                    fontFamily: 'var(--f-mono)',
                    fontSize: 11,
                    cursor: 'pointer',
                    minWidth: 32,
                  }}>{v.toFixed(1)}</button>
        ))}
      </div>

      <button
        onClick={() => setMark({ notAnswered: !mark.notAnswered, value: null })}
        style={{
          width:'100%', padding:'6px 10px',
          background: mark.notAnswered ? 'var(--paper-2)' : 'var(--surface)',
          border: '1px dashed ' + (mark.notAnswered ? 'var(--ink-3)' : 'var(--line-strong)'),
          borderRadius: 4,
          fontSize: 12,
          color: 'var(--ink-2)',
          cursor: 'pointer',
        }}>
        {mark.notAnswered ? '✓ Marked as not answered' : 'Mark as Not Answered'}
      </button>

      {/* Comment */}
      <div className="mt-12">
        <div className="eyebrow mb-4">Comment</div>
        <textarea
          className="textarea"
          style={{minHeight: 52, fontSize: 12}}
          placeholder="Add a comment for the student…"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onBlur={() => setMark({ comment })}
        />
        <div className="row gap-4 flex-wrap mt-8">
          {COMMENT_TEMPLATES.slice(0, 6).map(t => (
            <button key={t.label}
                    onClick={() => { setComment(t.label); setMark({ comment: t.label }); }}
                    style={{
                      padding:'2px 8px',
                      background: t.cat === 'positive' ? 'var(--success-tint)' : t.cat === 'partial' ? 'var(--warning-tint)' : 'var(--danger-tint)',
                      color: t.cat === 'positive' ? 'var(--success)' : t.cat === 'partial' ? 'var(--warning)' : 'var(--danger)',
                      border:'1px solid transparent',
                      borderRadius: 3,
                      fontSize: 10.5,
                      cursor:'pointer',
                    }}>{t.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Score overlay badge (near right margin of page)
const ScoreOverlay = ({ page, value, max }) => (
  <div style={{
    position: 'absolute',
    top: 220,
    right: 40,
    background: 'var(--surface)',
    border: '2px solid var(--success)',
    borderRadius: 100,
    padding: '2px 10px 2px 8px',
    fontFamily: 'var(--f-mono)',
    fontSize: 12,
    fontWeight: 600,
    boxShadow: '0 4px 12px rgba(22, 101, 52, 0.15)',
    color: 'var(--success)',
    zIndex: 5,
  }}>
    ✓ Q.11 · {value.toFixed(1)}/{max}
  </div>
);

// ============================================================
// PAGE MATRIX
// ============================================================
const PageMatrix = ({ script, currentPage, visitedPages, annotations, onGo, onClose }) => {
  const totalPages = script?.pages || 24;
  const hiddenPages = script?.hiddenPages || 2;
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" style={{maxWidth: 640}} onClick={e => e.stopPropagation()}>
        <div className="modal-hd">
          <div className="modal-eyebrow">Page overview</div>
          <div className="modal-title">Booklet · 24 pages</div>
        </div>
        <div className="modal-body">
          <div className="row gap-16 mb-16 xs">
            <span className="row gap-6 align-center"><span style={{width:10, height:10, background:'var(--paper-2)', borderRadius:2}}/> Unvisited</span>
            <span className="row gap-6 align-center"><span style={{width:10, height:10, background:'var(--primary-tint)', borderRadius:2}}/> Visited</span>
            <span className="row gap-6 align-center"><span style={{width:10, height:10, background:'var(--warning-tint)', borderRadius:2}}/> Annotated</span>
            <span className="row gap-6 align-center"><span style={{width:10, height:10, background:'repeating-linear-gradient(45deg, #d4d4d4 0, #d4d4d4 3px, #e5e5e5 3px, #e5e5e5 6px)', borderRadius:2}}/> Hidden</span>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(8, 1fr)', gap: 8}}>
            {Array.from({length: totalPages}, (_, i) => i + 1).map(p => {
              const isHidden = p <= hiddenPages;
              const isCurrent = p === currentPage;
              const isVisited = visitedPages.has(p);
              const isAnnotated = annotations.some(a => a.page === p);
              const bg = isHidden ? 'repeating-linear-gradient(45deg, #d4d4d4 0, #d4d4d4 3px, #e5e5e5 3px, #e5e5e5 6px)' :
                        isAnnotated ? 'var(--warning-tint)' :
                        isVisited ? 'var(--primary-tint)' : 'var(--paper-2)';
              const color = isAnnotated ? 'var(--warning)' : isVisited ? 'var(--primary)' : 'var(--ink-2)';
              return (
                <button key={p}
                        disabled={isHidden}
                        onClick={() => !isHidden && onGo(p)}
                        style={{
                          aspectRatio: '3/4',
                          background: bg,
                          border: '2px solid ' + (isCurrent ? 'var(--primary)' : 'transparent'),
                          borderRadius: 4,
                          padding: 6,
                          textAlign:'center',
                          cursor: isHidden ? 'not-allowed' : 'pointer',
                          opacity: isHidden ? 0.6 : 1,
                          color,
                          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-between',
                        }}>
                  <span className="mono" style={{fontSize:11, fontWeight:600}}>P.{p}</span>
                  {isAnnotated && <span style={{fontSize:9}}>●</span>}
                  {isHidden && <Icon.EyeOff size={10}/>}
                </button>
              );
            })}
          </div>
        </div>
        <div className="modal-ft">
          <div className="xs muted">
            <span className="mono">{visitedPages.size}</span> visited · <span className="mono">{annotations.length}</span> annotations · <span className="mono">{hiddenPages}</span> hidden
          </div>
          <button className="btn secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// QUESTION PAPER MODAL
// ============================================================
const QuestionPaperModal = ({ paper, onClose }) => (
  <div className="modal-scrim" onClick={onClose}>
    <div className="modal" style={{maxWidth: 720, maxHeight: '85vh'}} onClick={e => e.stopPropagation()}>
      <div className="modal-hd">
        <div className="modal-eyebrow">Reference · {paper.subject} · {paper.exam}</div>
        <div className="modal-title">Question paper & marking scheme</div>
      </div>
      <div className="modal-body">
        {paper.sections.map(s => (
          <div key={s.code} className="mb-16">
            <div className="row between mb-8">
              <div style={{fontFamily:'var(--f-serif)', fontSize:16, fontWeight:500}}>Section {s.code} — {s.name}</div>
              <span className="mono xs muted">{s.maxMarks} marks</span>
            </div>
            <div className="col gap-4">
              {s.questions.map(q => (
                <div key={q.id} style={{padding:10, background:'var(--surface-2)', borderRadius:6}}>
                  <div className="row between align-start mb-4">
                    <span className="mono" style={{fontSize:12, fontWeight:600}}>{q.code}</span>
                    <span className="mono xs muted">{q.max}m · {q.type}</span>
                  </div>
                  <div className="xs">{q.prompt}</div>
                  {(q.bloom || q.co) && (
                    <div className="row gap-6 mt-8">
                      {q.bloom && <span className="chip" style={{fontSize:9.5}}>{q.bloom}</span>}
                      {q.co && <span className="chip" style={{fontSize:9.5}}>{q.co}</span>}
                      {q.optional && <span className="chip warning" style={{fontSize:9.5}}>Optional</span>}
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

// ============================================================
// PRE-SUBMIT MODAL
// ============================================================
const PreSubmitModal = ({ paper, marks, totalScore, totalMax, visitedPages, script, onClose, onSubmit }) => {
  const allQs = paper.sections.flatMap(s => s.questions);
  const corrected = allQs.filter(q => marks[q.id]?.value != null || marks[q.id]?.notAnswered).length;
  const flagged = allQs.filter(q => marks[q.id]?.flag).length;
  const totalPages = script?.pages || 24;
  const hiddenPages = script?.hiddenPages || 2;
  const nonHidden = totalPages - hiddenPages;

  const checks = [
    { ok: visitedPages.size >= nonHidden, label: 'All non-hidden pages viewed', detail: `${visitedPages.size} / ${nonHidden}` },
    { ok: corrected === allQs.length, label: 'All questions evaluated or marked Not Answered', detail: `${corrected} / ${allQs.length}` },
    { ok: flagged === 0, label: 'No unresolved review flags', detail: flagged === 0 ? 'None' : `${flagged} flagged` },
    { ok: true, label: 'Total marks verified by server', detail: `${totalScore.toFixed(1)} / ${totalMax}` },
    { ok: true, label: 'No invalid values', detail: 'All marks within range' },
  ];
  const allOk = checks.every(c => c.ok);

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" style={{maxWidth: 560}} onClick={e => e.stopPropagation()}>
        <div className="modal-hd row gap-12 align-center">
          <div className="seal">§</div>
          <div>
            <div className="modal-eyebrow">Pre-submission verification</div>
            <div className="modal-title">Submit final evaluation?</div>
          </div>
        </div>
        <div className="modal-body">
          <div style={{padding:'10px 12px', background:'var(--paper-2)', borderRadius:6, marginBottom:16}}>
            <div className="xs muted">Script</div>
            <div className="row gap-8 align-center mt-4">
              <ScriptId id={script?.id || 'ANON-24OS-8492'} large/>
              <span className="xs muted">·</span>
              <span className="mono">{script?.schedule || '#13979'}</span>
              <span className="xs muted">·</span>
              <span>{paper.subjectName}</span>
            </div>
          </div>

          {checks.map((c, i) => (
            <div key={i} className="row gap-10 align-center" style={{padding:'8px 0', borderBottom: i<checks.length-1 ? '1px solid var(--line-hairline)' : 0}}>
              <div style={{
                width: 20, height: 20, borderRadius:'50%',
                background: c.ok ? 'var(--success)' : 'var(--danger)',
                display:'grid', placeItems:'center', color:'white',
                flexShrink:0,
              }}>{c.ok ? <Icon.Check size={11}/> : <Icon.X size={10}/>}</div>
              <div className="flex-1">
                <div style={{fontSize:13, fontWeight:500}}>{c.label}</div>
              </div>
              <div className="mono xs" style={{color: c.ok ? 'var(--ink-2)' : 'var(--danger)'}}>{c.detail}</div>
            </div>
          ))}

          <div className="row gap-10 align-start mt-16" style={{padding:'10px 12px', background:'var(--warning-tint)', borderRadius:6}}>
            <Icon.Info size={14} style={{color:'var(--warning)', marginTop:2}}/>
            <div className="xs" style={{color:'#7c2d12'}}>
              Once submitted, this evaluation becomes <strong>locked</strong>. Any subsequent change requires a formal correction request approved by the Exam Controller.
            </div>
          </div>
        </div>
        <div className="modal-ft">
          <div className="xs muted">Autosaved · signed with your session</div>
          <div className="modal-ft-actions">
            <button className="btn secondary" onClick={onClose}>Continue editing</button>
            <button className="btn primary" disabled={!allOk} onClick={onSubmit}>
              <Icon.Send size={13}/> Submit final evaluation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// FACULTY AI DRAWER (subtle - ai_prominence = 4)
// ============================================================
const FacultyAIDrawer = ({ onClose }) => (
  <div style={{
    position:'fixed',
    right: 20, bottom: 20,
    width: 340,
    background: 'var(--surface)',
    border: '1px solid var(--line)',
    borderRadius: 10,
    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
    zIndex: 60,
    overflow: 'hidden',
  }}>
    <div className="row between align-center" style={{padding:'12px 14px', borderBottom:'1px solid var(--line-hairline)', background:'var(--surface-2)'}}>
      <div className="row gap-8 align-center">
        <Icon.Sparkles size={14} style={{color:'var(--primary)'}}/>
        <div style={{fontSize:13, fontWeight:500}}>Reference assistant</div>
      </div>
      <button className="btn small ghost" onClick={onClose}><Icon.X size={12}/></button>
    </div>
    <div style={{padding:14, maxHeight:340, overflowY:'auto'}}>
      <div className="xs muted mb-12">
        Ask about marking guidelines, question rubrics, or subject references. <strong>The assistant will never suggest marks.</strong>
      </div>
      <div style={{padding:'10px 12px', background:'var(--paper-2)', borderRadius:6, marginBottom:10}}>
        <div className="xs mono muted mb-4">You</div>
        <div className="xs">What are the standard Banker's algorithm marking guidelines?</div>
      </div>
      <div style={{padding:'10px 12px', background:'var(--primary-fade)', borderRadius:6, borderLeft:'2px solid var(--primary)'}}>
        <div className="xs mono muted mb-4">Assistant</div>
        <div className="xs" style={{lineHeight:1.5}}>
          For Q.13 (Banker's algorithm), the department's rubric awards: 1m for stating the safety criterion, 2m for computing the Need matrix, and 2m for showing a valid safe sequence.
          <div className="mt-8" style={{fontSize:10.5, color:'var(--muted)'}}>Source · Marking scheme §3.4 · v2024</div>
        </div>
      </div>
    </div>
    <div style={{padding:10, borderTop:'1px solid var(--line-hairline)'}}>
      <div className="row gap-6">
        <input className="input" style={{flex:1, height:32}} placeholder="Ask about rubrics, references…"/>
        <button className="btn primary" style={{width:32, padding:0}}><Icon.Send size={13}/></button>
      </div>
    </div>
  </div>
);

Object.assign(window, { Workspace });
