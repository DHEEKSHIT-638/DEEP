// Fake handwritten answer-script pages, rendered as SVG/CSS.
// These are the pages a faculty member sees in the center viewer.

const HandPage = ({ pageNum, children, annotations = [], onAddAnnotation, tool }) => {
  const [drawing, setDrawing] = React.useState(null);
  const svgRef = React.useRef(null);

  const startDraw = (e) => {
    if (!tool || tool === 'none') return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (tool === 'tick' || tool === 'cross' || tool === 'note') {
      onAddAnnotation({ type: tool, x, y, page: pageNum });
      return;
    }
    setDrawing({ type: tool, points: [[x, y]] });
  };
  const move = (e) => {
    if (!drawing) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setDrawing({ ...drawing, points: [...drawing.points, [x, y]] });
  };
  const endDraw = () => {
    if (drawing && drawing.points.length > 1) {
      onAddAnnotation({ ...drawing, page: pageNum });
    }
    setDrawing(null);
  };

  return (
    <div className="hand-page" data-page={pageNum} style={{
      position: 'relative',
      background: '#fbf9f2',
      backgroundImage: `
        repeating-linear-gradient(0deg, transparent 0px, transparent 27px, #d9d2be 27px, #d9d2be 28px),
        radial-gradient(circle at 15% 20%, rgba(180,160,120,0.05) 0%, transparent 35%),
        radial-gradient(circle at 85% 70%, rgba(180,160,120,0.05) 0%, transparent 40%)
      `,
      boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 8px 20px rgba(0,0,0,0.05)',
      border: '1px solid #e5dcc4',
      borderRadius: 3,
      padding: '52px 40px 40px',
      minHeight: 900,
      width: '100%',
      color: '#1a1a24',
      fontFamily: 'var(--f-hand)',
      fontSize: 19,
      lineHeight: 1.7,
      cursor: tool && tool !== 'none' ? 'crosshair' : 'auto',
    }}>
      {/* Page top: barcode + page number */}
      <div style={{
        position: 'absolute',
        top: 12, left: 40, right: 40,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontFamily: 'var(--f-mono)',
        fontSize: 10,
        color: '#8a7f5f',
      }}>
        <div style={{
          background: 'repeating-linear-gradient(90deg, #3d3d3d 0px, #3d3d3d 1.5px, transparent 1.5px, transparent 3px)',
          width: 90, height: 18, opacity: 0.7,
        }}/>
        <div>Page {pageNum} of 24</div>
      </div>
      <div style={{position:'absolute', top: 34, left: 40, fontFamily: 'var(--f-mono)', fontSize: 10, color: '#8a7f5f', letterSpacing: '0.06em'}}>ANON-24OS-8492</div>

      {children}

      {/* SVG annotation overlay */}
      <svg
        ref={svgRef}
        style={{position:'absolute', inset:0, pointerEvents: tool && tool !== 'none' ? 'auto' : 'none'}}
        onMouseDown={startDraw}
        onMouseMove={move}
        onMouseUp={endDraw}
        onMouseLeave={endDraw}
        viewBox="0 0 100 100"
        preserveAspectRatio="none">
        {annotations.filter(a => a.page === pageNum).map((a, i) => (
          <AnnotationEl key={i} anno={a}/>
        ))}
        {drawing && drawing.points.length > 1 && (
          <AnnotationEl anno={drawing}/>
        )}
      </svg>
    </div>
  );
};

const AnnotationEl = ({ anno }) => {
  if (anno.type === 'pen' || anno.type === 'highlighter') {
    const pts = anno.points.map(p => p.join(',')).join(' ');
    return <polyline points={pts}
                     fill="none"
                     stroke={anno.type === 'highlighter' ? '#fde68a' : '#dc2626'}
                     strokeWidth={anno.type === 'highlighter' ? 3.5 : 0.5}
                     strokeOpacity={anno.type === 'highlighter' ? 0.55 : 1}
                     strokeLinecap="round"
                     strokeLinejoin="round"
                     vectorEffect="non-scaling-stroke"
                     style={{strokeWidth: anno.type === 'highlighter' ? 12 : 2.2, mixBlendMode: anno.type === 'highlighter' ? 'multiply' : 'normal'}}/>;
  }
  if (anno.type === 'tick') {
    return (
      <g transform={`translate(${anno.x}, ${anno.y})`}>
        <path d="M -1.2 0 L -0.3 1 L 1.5 -1.5" stroke="#166534" strokeWidth="0.35" fill="none" strokeLinecap="round" style={{strokeWidth: 2, transform: 'scale(2.4)', transformOrigin: '0 0'}}/>
      </g>
    );
  }
  if (anno.type === 'cross') {
    return (
      <g transform={`translate(${anno.x}, ${anno.y})`}>
        <path d="M -1.2 -1.2 L 1.2 1.2 M 1.2 -1.2 L -1.2 1.2" stroke="#dc2626" strokeWidth="0.35" style={{strokeWidth: 2.5, transform: 'scale(2', transformOrigin: '0 0'}}/>
      </g>
    );
  }
  if (anno.type === 'note') {
    return (
      <g transform={`translate(${anno.x}, ${anno.y})`}>
        <rect x="-3" y="-2" width="8" height="4.5" fill="#fef3c7" stroke="#d97706" strokeWidth="0.15"/>
        <circle cx="4.2" cy="-2" r="0.4" fill="#d97706"/>
      </g>
    );
  }
  return null;
};

// A rich fake OS answer script - 4 pages of content
const AnswerScript = ({ annotations, onAddAnnotation, tool, currentPage }) => {
  return (
    <div style={{display:'flex', flexDirection:'column', gap: 20, padding: '20px 40px 60px', maxWidth: 780, margin: '0 auto'}}>

      {/* PAGE 3 - MCQ answers (pages 1-2 are hidden identity) */}
      {currentPage >= 3 && (
        <HandPage pageNum={3} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool}>
          <div className="hand" style={{marginBottom: 8}}>
            <div style={{fontSize: 22, marginBottom: 20, textDecoration:'underline'}}>Section A — MCQ Answers</div>
            {[
              ['Q.1', '(c) Priority Scheduling'],
              ['Q.2', '(b) Synchronization primitive'],
              ['Q.3', '(a) Optimal / Belady\'s'],
              ['Q.4', '(d) Circular wait'],
              ['Q.5', '(a) fork()'],
              ['Q.6', '(b) FIFO'],
              ['Q.7', '(c) Rate Monotonic'],
              ['Q.8', '(b) High degree of multiprogramming'],
              ['Q.9', '(a) A high-level abstraction over condition variables'],
              ['Q.10', '(b) Disk mirroring'],
            ].map(([q, a], i) => (
              <div key={i} style={{display:'flex', gap: 24, marginBottom: 8}}>
                <span style={{fontWeight: 700, minWidth: 40}}>{q}</span>
                <span>{a}</span>
              </div>
            ))}
          </div>
        </HandPage>
      )}

      {/* PAGE 4 — Q11 */}
      {currentPage >= 4 && currentPage <= 6 && (
        <HandPage pageNum={4} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool}>
          <div className="hand">
            <div style={{fontSize: 22, marginBottom: 16, textDecoration:'underline'}}>Section B</div>
            <div style={{marginBottom: 20}}>
              <div style={{fontWeight: 700, marginBottom: 10}}>Q.11 — Preemptive vs Non-preemptive Scheduling</div>
              <p>Preemptive scheduling allows the operating system to interrupt a currently running process and switch to another one. This happens when a higher priority process arrives, or when the current process's time quantum expires (as in Round Robin).</p>
              <p>Non-preemptive scheduling, on the other hand, allows a process to run until it voluntarily gives up the CPU — either by finishing, or by blocking on I/O.</p>
              <p><span style={{fontWeight:700}}>Example:</span> First-Come-First-Serve (FCFS) is a classic non-preemptive algorithm. If process P1 (burst=20ms) arrives first and P2 (burst=1ms) arrives at t=1, P2 must wait 19ms even though it is short. Under a preemptive scheduler like SRTF, P2 would preempt P1 and finish first.</p>
              <p style={{marginTop: 12, color: '#666'}}>Preemptive scheduling improves response time for short jobs but adds context-switching overhead.</p>
            </div>
          </div>
        </HandPage>
      )}

      {/* PAGE 5 — Q12 */}
      {currentPage >= 5 && currentPage <= 7 && (
        <HandPage pageNum={5} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool}>
          <div className="hand">
            <div style={{fontWeight: 700, marginBottom: 10}}>Q.12 — Four Conditions for Deadlock</div>
            <p style={{marginBottom: 4}}><span style={{fontWeight:700}}>(1) Mutual Exclusion:</span> At least one resource must be held in a non-shareable mode. Only one process can use it at a time.</p>
            <p style={{marginBottom: 4}}><span style={{fontWeight:700}}>(2) Hold and Wait:</span> A process holding at least one resource is waiting to acquire additional resources held by other processes.</p>
            <p style={{marginBottom: 4}}><span style={{fontWeight:700}}>(3) No Preemption:</span> A resource can be released only voluntarily by the process holding it, after that process has completed its task.</p>
            <p style={{marginBottom: 4}}><span style={{fontWeight:700}}>(4) Circular Wait:</span> There must exist a set {"{P1, P2, ..., Pn}"} of waiting processes such that P1 is waiting for a resource held by P2, P2 for P3, ..., and Pn for P1.</p>
            <p style={{marginTop:10}}>All four must hold simultaneously for deadlock to occur. Removing any one prevents deadlock — this is the basis of deadlock prevention strategies.</p>
            <p style={{marginTop:10, color:'#555'}}>Coffman et al. (1971) formally described these conditions.</p>
          </div>
        </HandPage>
      )}

      {/* PAGE 6 — Q13 with a strikethrough */}
      {currentPage >= 6 && currentPage <= 8 && (
        <HandPage pageNum={6} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool}>
          <div className="hand">
            <div style={{fontWeight: 700, marginBottom: 10}}>Q.13 — Banker's Algorithm</div>
            <p>The Banker's algorithm avoids deadlock by ensuring the system is always in a safe state.</p>
            <p>Consider 3 processes and 3 resource types with:</p>
            <pre style={{fontFamily:'var(--f-hand)', fontSize:17, lineHeight:1.5, marginLeft:20}}>
Available = (3, 3, 2)
        Max      Allocation   Need
P0    (7,5,3)   (0,1,0)     (7,4,3)
P1    (3,2,2)   (2,0,0)     (1,2,2)
P2    (9,0,2)   (3,0,2)     (6,0,0)
            </pre>
            <p style={{marginTop:10}}>
              <span style={{textDecoration:'line-through', color:'#888'}}>Since P0 has the highest need, we start with P0. Available (3,3,2) &lt; Need P0 (7,4,3), so P0 waits.</span>
            </p>
            <p>Try P1: Need P1 (1,2,2) ≤ Available (3,3,2). ✓ Grant. Available becomes (5,3,2).</p>
            <p>Try P2: Need P2 (6,0,0) &gt; Available (5,3,2). Wait.</p>
            <p>Try P0: Need (7,4,3) &gt; Available. Wait.</p>
            <p style={{color:'#a16207', marginTop:10}}>⚠ ran out of time — will complete safe sequence</p>
          </div>
        </HandPage>
      )}

      {/* PAGE 7 — Q14 */}
      {currentPage >= 7 && currentPage <= 9 && (
        <HandPage pageNum={7} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool}>
          <div className="hand">
            <div style={{fontWeight: 700, marginBottom: 10}}>Q.14 — Paging vs Segmentation</div>
            <p><span style={{fontWeight:700}}>Paging</span> divides memory into fixed-size blocks (pages) that map to fixed-size frames in physical memory. It suffers from internal fragmentation but eliminates external fragmentation.</p>
            <p><span style={{fontWeight:700}}>Segmentation</span> divides a program's address space into variable-sized logical units — code segment, data segment, stack — that map to physical memory. It suffers from external fragmentation but respects the program's logical structure.</p>
            <p style={{marginTop:10, fontWeight:700}}>When to prefer:</p>
            <p>• Paging: general-purpose OS where memory efficiency matters (Linux, Windows).</p>
            <p>• Segmentation: real-time or embedded systems where logical separation of code and data is more important than tight packing.</p>
            <p>Modern systems (x86-64) use paging as the primary translation, with segmentation reduced to a permissions mechanism.</p>
          </div>
        </HandPage>
      )}

      {/* PAGE 8 - Q15 Gantt chart */}
      {currentPage >= 8 && currentPage <= 10 && (
        <HandPage pageNum={8} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool}>
          <div className="hand">
            <div style={{fontSize:22, marginBottom:16, textDecoration:'underline'}}>Section C</div>
            <div style={{fontWeight: 700, marginBottom: 10}}>Q.15 — SRTF Scheduling</div>
            <pre style={{fontFamily:'var(--f-hand)', fontSize:17, lineHeight:1.5, marginLeft:10}}>
Process   Arrival   Burst
P1        0         7
P2        2         4
P3        4         1
P4        5         4
            </pre>
            <p style={{marginTop:10}}>Gantt chart (SRTF):</p>
            {/* Fake gantt chart */}
            <div style={{
              display:'flex',
              border:'1.5px solid #333',
              width:'85%',
              marginTop: 6,
              height: 40,
              fontFamily:'var(--f-hand)',
              fontSize: 18,
              background: '#fefbec',
            }}>
              {[
                { label:'P1', w:2 },
                { label:'P2', w:2 },
                { label:'P3', w:1 },
                { label:'P2', w:2 },
                { label:'P4', w:4 },
                { label:'P1', w:5 },
              ].map((b, i) => (
                <div key={i} style={{
                  flex: b.w,
                  borderRight: '1px solid #333',
                  display:'grid',
                  placeItems:'center',
                }}>{b.label}</div>
              ))}
            </div>
            <p style={{marginTop:10}}>Average waiting time = (9 + 0 + 0 + 2) / 4 = <span style={{fontWeight:700}}>2.75 ms</span></p>
          </div>
        </HandPage>
      )}

    </div>
  );
};

Object.assign(window, { HandPage, AnswerScript });
