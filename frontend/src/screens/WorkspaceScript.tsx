import React, { useState, useRef, useEffect } from 'react';
import { Icon } from '../components/icons';

export interface AnnotationItem {
  id?: number;
  type: 'pen' | 'highlighter' | 'tick' | 'cross' | 'note';
  page: number;
  x?: number;
  y?: number;
  points?: number[][];
  text?: string;
}

export const AnnotationContext = React.createContext<{
  onDeleteAnnotation?: (id: number) => void;
}>({});

interface HandPageProps {
  pageNum: number;
  children: React.ReactNode;
  annotations?: AnnotationItem[];
  onAddAnnotation: (anno: AnnotationItem) => void;
  onSelectNote?: (id: number) => void;
  tool: string;
}

export const HandPage: React.FC<HandPageProps> = ({
  pageNum,
  children,
  annotations = [],
  onAddAnnotation,
  onSelectNote,
  tool,
}) => {
  const [drawing, setDrawing] = useState<{ type: 'pen' | 'highlighter'; points: number[][] } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const startDraw = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!tool || tool === 'none' || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (tool === 'tick' || tool === 'cross') {
      const newId = Date.now() + Math.floor(Math.random() * 10000);
      onAddAnnotation({ id: newId, type: tool, x, y, page: pageNum });
      return;
    }
    if (tool === 'note') {
      const newId = Date.now() + Math.floor(Math.random() * 1000);
      onAddAnnotation({ id: newId, type: 'note', x, y, page: pageNum, text: '' });
      if (onSelectNote) {
        onSelectNote(newId);
      }
      return;
    }
    if (tool === 'pen' || tool === 'highlighter') {
      setDrawing({ type: tool, points: [[x, y]] });
    }
  };

  const move = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!drawing || !svgRef.current) return;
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
    <div
      id={`script-page-${pageNum}`}
      className="hand-page"
      data-page={pageNum}
      style={{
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
      }}
    >
      {/* Page top: barcode + page number */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 40,
          right: 40,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'var(--f-mono)',
          fontSize: 10,
          color: '#8a7f5f',
        }}
      >
        <div
          style={{
            background: 'repeating-linear-gradient(90deg, #3d3d3d 0px, #3d3d3d 1.5px, transparent 1.5px, transparent 3px)',
            width: 90,
            height: 18,
            opacity: 0.7,
          }}
        />
        <div>Page {pageNum} of 24</div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 40,
          fontFamily: 'var(--f-mono)',
          fontSize: 10,
          color: '#8a7f5f',
          letterSpacing: '0.06em',
        }}
      >
        ANON-24OS-8492
      </div>

      {children}

      {/* SVG annotation overlay */}
      <svg
        ref={svgRef}
        style={{ position: 'absolute', inset: 0, pointerEvents: tool && tool !== 'none' ? 'auto' : 'none' }}
        onMouseDown={startDraw}
        onMouseMove={move}
        onMouseUp={endDraw}
        onMouseLeave={endDraw}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {annotations
          .filter((a) => a.page === pageNum)
          .map((a, i) => (
            <AnnotationEl key={a.id || i} anno={a} onSelectNote={onSelectNote} />
          ))}
        {drawing && drawing.points.length > 1 && <AnnotationEl anno={drawing} />}
      </svg>
    </div>
  );
};

export const AnnotationEl: React.FC<{
  anno: { id?: number; type: string; points?: number[][]; x?: number; y?: number; text?: string };
  onSelectNote?: (id: number) => void;
}> = ({ anno, onSelectNote }) => {
  const { onDeleteAnnotation } = React.useContext(AnnotationContext);

  if (anno.type === 'pen' || anno.type === 'highlighter') {
    const pts = (anno.points || []).map((p) => p.join(',')).join(' ');
    return (
      <polyline
        points={pts}
        fill="none"
        stroke={anno.type === 'highlighter' ? '#fde68a' : '#dc2626'}
        strokeWidth={anno.type === 'highlighter' ? 3.5 : 0.5}
        strokeOpacity={anno.type === 'highlighter' ? 0.55 : 1}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        style={{
          strokeWidth: anno.type === 'highlighter' ? 12 : 2.2,
          mixBlendMode: anno.type === 'highlighter' ? 'multiply' : 'normal',
        }}
      />
    );
  }
  if (anno.type === 'tick' && anno.x != null && anno.y != null) {
    return (
      <g
        transform={`translate(${anno.x}, ${anno.y})`}
        style={{ cursor: onDeleteAnnotation ? 'pointer' : 'default', pointerEvents: 'auto' }}
        onClick={(e) => {
          if (onDeleteAnnotation && anno.id) {
            e.stopPropagation();
            onDeleteAnnotation(anno.id);
          }
        }}
      >
        <title>Correct (✓) · Click to remove</title>
        {/* Invisible hit area for crisp clicking */}
        <circle cx="0.1" cy="0" r="1.4" fill="transparent" />
        {/* Professional, crisp academic checkmark (✓) */}
        <path
          d="M -0.65 0.05 L -0.15 0.65 L 0.85 -0.6"
          stroke="#16a34a"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    );
  }
  if (anno.type === 'cross' && anno.x != null && anno.y != null) {
    return (
      <g
        transform={`translate(${anno.x}, ${anno.y})`}
        style={{ cursor: onDeleteAnnotation ? 'pointer' : 'default', pointerEvents: 'auto' }}
        onClick={(e) => {
          if (onDeleteAnnotation && anno.id) {
            e.stopPropagation();
            onDeleteAnnotation(anno.id);
          }
        }}
      >
        <title>Incorrect (✗) · Click to remove</title>
        {/* Invisible hit area for crisp clicking */}
        <circle cx="0" cy="0" r="1.2" fill="transparent" />
        {/* Professional, crisp academic cross (✗) */}
        <path
          d="M -0.5 -0.5 L 0.5 0.5 M 0.5 -0.5 L -0.5 0.5"
          stroke="#dc2626"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    );
  }
  if (anno.type === 'note' && anno.x != null && anno.y != null) {
    const preview = anno.text
      ? anno.text.length > 22
        ? anno.text.substring(0, 20) + '…'
        : anno.text
      : 'Click to write remark…';
    return (
      <g
        transform={`translate(${anno.x}, ${anno.y})`}
        style={{ cursor: 'pointer', pointerEvents: 'auto' }}
        onClick={(e) => {
          e.stopPropagation();
          if (onSelectNote && anno.id) {
            onSelectNote(anno.id);
          }
        }}
      >
        {/* Drop shadow */}
        <rect x="-0.5" y="-0.5" width="22" height="10" rx="0.8" fill="rgba(0,0,0,0.18)" />
        {/* Sticky note card body */}
        <rect x="-1" y="-1" width="22" height="10" rx="0.8" fill="#fef3c7" stroke="#d97706" strokeWidth="0.3" />
        {/* Amber top stripe / tape */}
        <rect x="-1" y="-1" width="22" height="2.5" rx="0.8" fill="#f59e0b" />
        {/* Pushpin circle */}
        <circle cx="9.8" cy="0.2" r="0.7" fill="#b45309" />
        {/* Header */}
        <text x="0" y="0.8" fontSize="1.6" fill="#78350f" fontWeight="bold" fontFamily="sans-serif">
          NOTE
        </text>
        {/* Text content preview */}
        <text x="0" y="5.0" fontSize="1.6" fill="#1e293b" fontFamily="sans-serif">
          {preview}
        </text>
      </g>
    );
  }
  return null;
};

export interface AnswerScriptProps {
  annotations: AnnotationItem[];
  onAddAnnotation: (anno: AnnotationItem) => void;
  onUpdateAnnotation?: (id: number, text: string) => void;
  onDeleteAnnotation?: (id: number) => void;
  tool: string;
  zoom?: number;
  rotation?: number;
  currentPage?: number;
  blankPages?: number[];
  roughWorkPages?: number[];
  onToggleBlankPage?: (pageNum: number) => void;
}

export const AnswerScript: React.FC<AnswerScriptProps> = ({
  annotations,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  tool,
  zoom = 100,
  rotation = 0,
  blankPages = [14, 15, 16, 17],
  roughWorkPages = [18],
  onToggleBlankPage,
}) => {
  const [selectedNoteId, setSelectedNoteId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');

  const activeNote = annotations.find((a) => a.id === selectedNoteId);

  useEffect(() => {
    if (activeNote) {
      setEditingText(activeNote.text || '');
    }
  }, [selectedNoteId, activeNote]);

  return (
    <AnnotationContext.Provider value={{ onDeleteAnnotation }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 32,
          padding: '24px 40px 140px',
          transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
          transformOrigin: 'top center',
          transition: 'transform 0.15s ease-out',
          width: '100%',
        }}
      >
      {/* PAGE 3 - MCQ answers (pages 1-2 are suppressed cover identity) */}
      <HandPage pageNum={3} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand" style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 22, marginBottom: 20, textDecoration: 'underline', fontWeight: 600 }}>
            Section A — MCQ Answers
          </div>
          {[
            ['Q.1', '(c) Priority Scheduling'],
            ['Q.2', '(b) Synchronization primitive'],
            ['Q.3', "(a) Optimal / Belady's Anomaly avoidance"],
            ['Q.4', '(d) Circular wait'],
            ['Q.5', '(a) fork() system call'],
            ['Q.6', '(b) FIFO Page Replacement'],
            ['Q.7', '(c) Rate Monotonic Scheduling'],
            ['Q.8', '(b) High degree of multiprogramming'],
            ['Q.9', '(a) A high-level abstraction over condition variables'],
            ['Q.10', '(b) Disk mirroring with RAID-1'],
          ].map(([q, a], i) => (
            <div key={i} style={{ display: 'flex', gap: 24, marginBottom: 12 }}>
              <span style={{ fontWeight: 700, minWidth: 46 }}>{q}</span>
              <span>{a}</span>
            </div>
          ))}
        </div>
      </HandPage>

      {/* PAGE 4 — Q11 */}
      <HandPage pageNum={4} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontSize: 22, marginBottom: 16, textDecoration: 'underline', fontWeight: 600 }}>Section B</div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.11 — Preemptive vs Non-preemptive Scheduling</div>
            <p>
              Preemptive scheduling allows the operating system kernel to interrupt a currently running process and switch
              the CPU context to another task. This occurs when a higher-priority process arrives, or when the time quantum
              expires (e.g. Round Robin scheduling).
            </p>
            <p>
              Non-preemptive scheduling, in contrast, ensures a process retains CPU control until it voluntarily yields —
              either by completing its burst cycle, or by blocking on I/O.
            </p>
            <p>
              <span style={{ fontWeight: 700 }}>Concrete Example:</span> First-Come-First-Serve (FCFS) is purely
              non-preemptive. If process P1 (burst = 24ms) enters first, P2 (burst = 2ms) arriving at t=1 is starved for
              23ms (convoy effect). With preemptive Shortest Remaining Time First (SRTF), P2 immediately preempts P1.
            </p>
            <p style={{ marginTop: 12, color: '#555' }}>
              Preemptive scheduling yields lower average turnaround and response times, at the cost of context-switching
              overhead.
            </p>
          </div>
        </div>
      </HandPage>

      {/* PAGE 5 — Q12 */}
      <HandPage pageNum={5} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.12 — Four Necessary Conditions for Deadlock</div>
          <p style={{ marginBottom: 6 }}>
            <span style={{ fontWeight: 700 }}>(1) Mutual Exclusion:</span> At least one resource must be held in a
            non-shareable state. Only one process at a time may utilize the resource.
          </p>
          <p style={{ marginBottom: 6 }}>
            <span style={{ fontWeight: 700 }}>(2) Hold and Wait:</span> A process is currently holding at least one
            resource while waiting to acquire additional resources held by other executing processes.
          </p>
          <p style={{ marginBottom: 6 }}>
            <span style={{ fontWeight: 700 }}>(3) No Preemption:</span> Resources cannot be forcibly seized; a resource
            can only be released voluntarily by the holding process upon task conclusion.
          </p>
          <p style={{ marginBottom: 6 }}>
            <span style={{ fontWeight: 700 }}>(4) Circular Wait:</span> A closed chain of processes {'{P0, P1, ..., Pn}'}
            exists where P0 waits for resource held by P1, P1 waits for P2, and Pn waits for P0.
          </p>
          <p style={{ marginTop: 12 }}>
            All four conditions must hold simultaneously for deadlock to form. Invalidating any single condition guarantees
            deadlock prevention.
          </p>
          <p style={{ marginTop: 8, color: '#555' }}>Formally formulated by E.G. Coffman Jr. et al. (1971).</p>
        </div>
      </HandPage>

      {/* PAGE 6 — Q13 */}
      <HandPage pageNum={6} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.13 — Banker's Algorithm Safe State Determination</div>
          <p>The Banker's Algorithm dynamically avoids deadlock by verifying state safety prior to resource grants.</p>
          <p>Given 3 processes and 3 resource types (A, B, C):</p>
          <pre style={{ fontFamily: 'var(--f-hand)', fontSize: 17, lineHeight: 1.5, marginLeft: 20 }}>
            {`Available Vector = (3, 3, 2)
       Max Matrix      Allocation Matrix    Need = Max - Alloc
P0     (7, 5, 3)          (0, 1, 0)             (7, 4, 3)
P1     (3, 2, 2)          (2, 0, 0)             (1, 2, 2)
P2     (9, 0, 2)          (3, 0, 2)             (6, 0, 0)`}
          </pre>
          <p style={{ marginTop: 10 }}>
            Step 1: Check P1: Need (1, 2, 2) &le; Available (3, 3, 2). Grant resource! New Available = (3+2, 3+0, 2+0) = (5, 3, 2).
          </p>
          <p>
            Step 2: Check P2: Need (6, 0, 0) &gt; Available (5, 3, 2). P2 cannot execute yet.
          </p>
          <p>
            Step 3: Check P0: Need (7, 4, 3) &gt; Available (5, 3, 2). P0 cannot execute yet.
          </p>
          <p style={{ color: '#b45309', marginTop: 8 }}>
            &rarr; Safe sequence generation requires re-evaluating remaining allocations.
          </p>
        </div>
      </HandPage>

      {/* PAGE 7 — Q14 */}
      <HandPage pageNum={7} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.14 — Paging vs Segmentation Memory Models</div>
          <p>
            <span style={{ fontWeight: 700 }}>Paging</span> divides physical memory into fixed-size frames and virtual
            memory into equal pages. Eliminates external fragmentation entirely, but suffers from internal fragmentation on
            last page allocation.
          </p>
          <p>
            <span style={{ fontWeight: 700 }}>Segmentation</span> models memory according to programmer perspective
            (functions, arrays, heap, stack) with variable-length blocks. Suffers from external fragmentation, necessitating
            compaction.
          </p>
          <div style={{ marginTop: 14, borderLeft: '3px solid #666', paddingLeft: 12 }}>
            <p><strong>Combined Segmentation with Paging:</strong></p>
            <p>
              Architectures like Intel x86 utilize segmentation to provide protection boundaries, while dividing each
              segment into fixed 4KB pages to eliminate external memory wastage.
            </p>
          </div>
        </div>
      </HandPage>

      {/* PAGE 8 — Q15 */}
      <HandPage pageNum={8} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontSize: 22, marginBottom: 16, textDecoration: 'underline', fontWeight: 600 }}>Section C</div>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.15 — Shortest Remaining Time First (SRTF) Scheduling</div>
          <pre style={{ fontFamily: 'var(--f-hand)', fontSize: 17, lineHeight: 1.5, marginLeft: 10 }}>
            {`Process    Arrival Time    Burst Time
P1             0                7
P2             2                4
P3             4                1
P4             5                4`}
          </pre>
          <p style={{ marginTop: 10 }}>Execution Timeline (Gantt Chart):</p>
          <div
            style={{
              display: 'flex',
              border: '2px solid #222',
              width: '90%',
              marginTop: 8,
              height: 44,
              fontFamily: 'var(--f-hand)',
              fontSize: 18,
              background: '#fffdf5',
            }}
          >
            {[
              { label: 'P1 (0-2)', w: 2 },
              { label: 'P2 (2-4)', w: 2 },
              { label: 'P3 (4-5)', w: 1 },
              { label: 'P2 (5-7)', w: 2 },
              { label: 'P4 (7-11)', w: 4 },
              { label: 'P1 (11-16)', w: 5 },
            ].map((b, i) => (
              <div
                key={i}
                style={{
                  flex: b.w,
                  borderRight: i < 5 ? '1.5px solid #222' : 'none',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {b.label}
              </div>
            ))}
          </div>
          <p style={{ marginTop: 12 }}>
            Average Turnaround Time = (16 + 5 + 1 + 6) / 4 = <strong>7.0 ms</strong><br />
            Average Waiting Time = (9 + 1 + 0 + 2) / 4 = <strong>3.0 ms</strong>
          </p>
        </div>
      </HandPage>

      {/* PAGE 9 — Q16 */}
      <HandPage pageNum={9} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.16 — Virtual Memory &amp; Demand Paging Flow</div>
          <p>
            Demand Paging loads memory pages into physical RAM strictly upon request, avoiding overhead for unused code.
          </p>
          <p><strong>Page Fault Handling Sequence:</strong></p>
          <ol style={{ paddingLeft: 24, margin: '8px 0' }}>
            <li>CPU references logical address; MMU detects invalid bit in Page Table Entry (PTE).</li>
            <li>Hardware raises trap to operating system kernel (Page Fault Interrupt).</li>
            <li>OS verifies reference validity in backing store swap partition.</li>
            <li>Find free physical frame from free-frame list (or evict victim via LRU).</li>
            <li>Issue disk read I/O to transfer page into selected physical frame.</li>
            <li>Update PTE with frame address and set valid bit = 1.</li>
            <li>Restart faulted CPU instruction seamlessly.</li>
          </ol>
        </div>
      </HandPage>

      {/* PAGE 10 — Q17 */}
      <HandPage pageNum={10} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.17 — UNIX Inode File System Structure</div>
          <p>An Index Node (inode) represents file metadata and data block pointers on disk storage.</p>
          <p>A standard 128-byte Unix inode contains:</p>
          <ul style={{ paddingLeft: 20 }}>
            <li>File type, permission bits, link count, owner UID/GID, size, timestamp triad (atime, mtime, ctime).</li>
            <li><strong>Direct Pointers (12 blocks):</strong> Direct access to 12 &times; 4KB = 48KB.</li>
            <li><strong>Single Indirect Pointer:</strong> Points to block holding 1024 pointers &rarr; 4MB.</li>
            <li><strong>Double Indirect Pointer:</strong> Points to 1024 single-indirect blocks &rarr; 4GB.</li>
            <li><strong>Triple Indirect Pointer:</strong> Accommodates massive multi-terabyte files.</li>
          </ul>
        </div>
      </HandPage>

      {/* PAGE 11 — Q18 */}
      <HandPage pageNum={11} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.18 — Dining Philosophers Problem with Semaphores</div>
          <p>5 philosophers sit around circular table with 5 chopsticks; each needs two adjacent chopsticks to eat.</p>
          <pre style={{ fontFamily: 'var(--f-mono)', fontSize: 13, lineHeight: 1.4, background: 'rgba(0,0,0,0.03)', padding: 10, borderRadius: 4 }}>
{`semaphore chopstick[5] = {1, 1, 1, 1, 1};
semaphore max_diners = 4; // allow at most 4 to prevent circular wait

void philosopher(int i) {
  while(1) {
    think();
    wait(max_diners);
    wait(chopstick[i]);
    wait(chopstick[(i+1)%5]);
    eat();
    signal(chopstick[i]);
    signal(chopstick[(i+1)%5]);
    signal(max_diners);
  }
}`}
          </pre>
          <p style={{ marginTop: 8 }}>
            Limiting simultaneous contenders to 4 guarantees at least one philosopher eats, breaking circular wait!
          </p>
        </div>
      </HandPage>

      {/* PAGE 12 — Q19 */}
      <HandPage pageNum={12} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.19 — Disk Head Scheduling (SSTF vs SCAN)</div>
          <p>Given track request queue: [98, 183, 37, 122, 14, 124, 65, 67], initial head at cylinder 53.</p>
          <p>
            <strong>SSTF (Shortest Seek Time First):</strong><br />
            Order: 53 &rarr; 65 &rarr; 67 &rarr; 37 &rarr; 14 &rarr; 98 &rarr; 122 &rarr; 124 &rarr; 183<br />
            Total head movements = 12 + 2 + 30 + 23 + 84 + 24 + 2 + 59 = <strong>236 cylinders</strong>.
          </p>
          <p style={{ marginTop: 10 }}>
            <strong>SCAN (Elevator Algorithm moving outward toward 199):</strong><br />
            Order: 53 &rarr; 65 &rarr; 67 &rarr; 98 &rarr; 122 &rarr; 124 &rarr; 183 &rarr; 199 &rarr; 37 &rarr; 14<br />
            Total head movements = (199 - 53) + (199 - 14) = 146 + 185 = <strong>331 cylinders</strong>.
          </p>
        </div>
      </HandPage>

      {/* PAGE 13 — Q20 */}
      <HandPage pageNum={13} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        <div className="hand">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Q.20 — Peterson's Solution for Critical Section</div>
          <pre style={{ fontFamily: 'var(--f-mono)', fontSize: 13, lineHeight: 1.4, background: 'rgba(0,0,0,0.03)', padding: 10, borderRadius: 4 }}>
{`// Shared variables
int turn;
boolean flag[2] = {false, false};

// Process P_i
flag[i] = true;
turn = j;
while (flag[j] && turn == j); // busy wait

// --- Critical Section ---
critical_section();

// --- Remainder Section ---
flag[i] = false;`}
          </pre>
          <p style={{ marginTop: 8 }}>
            <strong>Proof of Correctness:</strong> Mutual exclusion holds because if both processes attempt entry, <code>turn</code> resolves to either 0 or 1, allowing exactly one process to pass the while loop. Progress and Bounded Waiting are strictly preserved.
          </p>
        </div>
      </HandPage>

      {/* PAGES 14–17 — Detected Blank Sheets (optional skip, faculty can manually override) */}
      {[14, 15, 16, 17].map((blankNum) => {
        const markedBlank = blankPages.includes(blankNum);
        return (
          <HandPage key={blankNum} pageNum={blankNum} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
            <div
              style={{
                minHeight: 420,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                textAlign: 'center',
                border: markedBlank ? '1.5px dashed #b9c8c4' : '1px solid #cbd5e1',
                borderRadius: 10,
                padding: 28,
                background: markedBlank ? 'rgba(241, 245, 249, 0.55)' : 'transparent',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: markedBlank ? '#e2e8f0' : '#fef3c7',
                  color: markedBlank ? '#334155' : '#92400e',
                  border: markedBlank ? '1px solid #94a3b8' : '1px solid #f59e0b',
                }}
              >
                {markedBlank ? `BLANK PAGE ${blankNum} · NO INK DETECTED` : `PAGE ${blankNum} · OVERRIDDEN AS WRITTEN`}
              </div>
              <div style={{ fontSize: 13.5, color: '#475569', maxWidth: 360, lineHeight: 1.5 }}>
                {markedBlank
                  ? 'Auto-detected as blank. With "Skip blanks" enabled, Next/Prev (J/K) jumps straight over empty sheets to the next written or rough-work page.'
                  : 'Manually marked as containing content. Navigation will stop on this page.'}
              </div>
              {onToggleBlankPage && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleBlankPage(blankNum);
                  }}
                  style={{
                    marginTop: 4,
                    padding: '6px 14px',
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: '#ffffff',
                    color: '#0f172a',
                    border: '1px solid #94a3b8',
                  }}
                >
                  {markedBlank ? 'Mark as written (include in review)' : 'Mark back as blank'}
                </button>
              )}
            </div>
          </HandPage>
        );
      })}

      {/* PAGE 18 — Last-Page Rough Work (ALWAYS PROTECTED — NEVER SKIPPED!) */}
      <HandPage pageNum={18} annotations={annotations} onAddAnnotation={onAddAnnotation} tool={tool} onSelectNote={(id) => setSelectedNoteId(id)}>
        {roughWorkPages.includes(18) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
              padding: '9px 14px',
              marginBottom: 18,
              borderRadius: 8,
              background: '#fef3c7',
              border: '1.5px solid #d97706',
              color: '#78350f',
              fontFamily: 'var(--f-sans)',
              fontSize: 12,
              fontWeight: 600,
              lineHeight: 1.35,
            }}
          >
            <span style={{ flex: '1 1 200px' }}>ROUGH / LATE WORK DETECTED AFTER BLANK PAGES (pp. 14–17)</span>
            <span
              style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 10,
                padding: '2px 7px',
                borderRadius: 4,
                background: '#d97706',
                color: '#ffffff',
                whiteSpace: 'nowrap',
              }}
            >
              PROTECTED · NEVER SKIPPED
            </span>
          </div>
        )}
        <div className="hand">
          <div style={{ fontSize: 20, marginBottom: 16, textDecoration: 'underline', fontWeight: 600 }}>
            Rough Work &amp; Auxiliary Calculations
          </div>
          <p>TLB Hit Ratio calculations for Effective Memory Access Time (EMAT):</p>
          <pre style={{ fontFamily: 'var(--f-hand)', fontSize: 14.5, marginLeft: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.55 }}>
            {`EMAT = Hit_ratio * (TLB_time + Mem_time) + (1 - Hit_ratio) * (TLB_time + 2 * Mem_time)
Given: Hit_ratio = 90% = 0.9, TLB_time = 20ns, Mem_time = 100ns
EMAT = 0.9 * (20 + 100) + 0.1 * (20 + 200)
EMAT = 0.9 * (120) + 0.1 * (220) = 108 + 22 = 130 ns.`}
          </pre>
        </div>
      </HandPage>

      {/* Interactive Sticky Note Editor Modal */}
      {activeNote && (
        <div
          className="modal-scrim"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setSelectedNoteId(null)}
        >
          <div
            className="modal"
            style={{
              maxWidth: 460,
              width: '92%',
              background: 'var(--surface)',
              borderRadius: 10,
              boxShadow: '0 8px 32px rgba(0,0,0,0.28)',
              overflow: 'hidden',
              border: '1px solid var(--line)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="row between align-center"
              style={{
                padding: '12px 16px',
                background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                borderBottom: '1px solid #f59e0b',
              }}
            >
              <div className="row gap-8 align-center">
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    background: '#f59e0b',
                    color: '#78350f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon.Note size={16} strokeWidth={2.2} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#78350f' }}>Evaluator Note</div>
                  <div className="xs" style={{ color: '#92400e' }}>
                    Page {activeNote.page} Answer Script Annotation
                  </div>
                </div>
              </div>
              <button
                className="btn ghost small"
                onClick={() => setSelectedNoteId(null)}
                style={{ width: 28, height: 28, padding: 0, color: '#78350f' }}
              >
                <Icon.X size={14} />
              </button>
            </div>

            <div className="modal-body col gap-12" style={{ padding: 16 }}>
              <div className="field">
                <label className="field-label" style={{ fontSize: 12, fontWeight: 600 }}>
                  Remark / Deduction Feedback
                </label>
                <textarea
                  autoFocus
                  className="textarea"
                  rows={4}
                  placeholder="Enter specific comments, deduction reasons, or step-by-step feedback..."
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  style={{
                    fontSize: 13.5,
                    lineHeight: 1.5,
                    fontFamily: 'var(--f-sans)',
                    borderRadius: 6,
                  }}
                />
              </div>

              <div>
                <div className="xs muted mb-6" style={{ fontWeight: 600 }}>Quick Feedback Chips:</div>
                <div className="row gap-6 wrap">
                  {[
                    'Calculation error in step 2',
                    'Incomplete derivation / formula',
                    'Missing boundary condition',
                    'Well-explained diagram (+1M)',
                    'Correct approach, minor arithmetic slip',
                    'Full credit awarded',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className="btn ghost small"
                      style={{
                        fontSize: 11,
                        padding: '3px 8px',
                        height: 'auto',
                        background: 'var(--paper-2)',
                        border: '1px solid var(--line)',
                        borderRadius: 14,
                      }}
                      onClick={() => setEditingText((prev) => (prev ? `${prev} · ${chip}` : chip))}
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              className="row between align-center"
              style={{
                padding: '12px 16px',
                borderTop: '1px solid var(--line-hairline)',
                background: 'var(--surface-2)',
              }}
            >
              <button
                type="button"
                className="btn ghost small"
                style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 6 }}
                onClick={() => {
                  if (onDeleteAnnotation && activeNote.id) {
                    onDeleteAnnotation(activeNote.id);
                  }
                  setSelectedNoteId(null);
                }}
              >
                <Icon.Trash size={13} />
                <span>Delete Note</span>
              </button>

              <div className="row gap-8">
                <button type="button" className="btn secondary small" onClick={() => setSelectedNoteId(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn primary small"
                  onClick={() => {
                    if (onUpdateAnnotation && activeNote.id) {
                      onUpdateAnnotation(activeNote.id, editingText);
                    }
                    setSelectedNoteId(null);
                  }}
                >
                  Save Remark
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </AnnotationContext.Provider>
  );
};

