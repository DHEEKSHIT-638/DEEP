// Scan Center + Exception Queue

const ScanCenter = ({ onNav }) => {
  const [tab, setTab] = React.useState('batches');
  const [selectedBatch, setSelectedBatch] = React.useState(SCAN_BATCHES[3]);

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Scan Center · Document Ingestion</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Scanned batches & exceptions</h1>
            <div className="page-sub">Upload multi-page exam batch PDFs. The pipeline detects barcodes, splits scripts, hides identity pages, and seals each script with a SHA-256 hash before it becomes available for allocation.</div>
          </div>
          <div className="row gap-8">
            <button className="btn secondary"><Icon.Filter size={14}/> Filter</button>
            <button className="btn primary"><Icon.Upload size={14}/> New scan batch</button>
          </div>
        </div>
      </div>

      <div className="pad-lg">
        {/* Upload zone */}
        <div style={{
          padding: '24px',
          background: 'var(--surface)',
          border: '1.5px dashed var(--line-strong)',
          borderRadius: 10,
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: 10, background: 'var(--primary-tint)',
            display: 'grid', placeItems: 'center', color: 'var(--primary)', flexShrink:0,
          }}>
            <Icon.Upload size={22}/>
          </div>
          <div className="flex-1">
            <div style={{fontSize:15, fontWeight:500}}>Drop scanned batch PDFs here, or click to select</div>
            <div className="xs muted mt-4">Accepted: PDF up to 200 MB · Multi-page exam batches · One batch per subject / session recommended</div>
          </div>
          <div className="col gap-4 align-end">
            <div className="row gap-6 xs muted">
              <span>Batch name</span>
              <input className="input" style={{width:220, height:28, fontSize:12, padding:'4px 8px'}} placeholder="e.g. BATCH-2025-CD-007" />
            </div>
            <div className="row gap-6 xs muted mt-4">
              <span>Assign to exam</span>
              <select className="select" style={{width:220, height:28, fontSize:12, padding:'4px 8px'}}>
                <option>24CS501 · Operating Systems</option>
                <option>24CS502 · Compiler Design</option>
              </select>
            </div>
          </div>
          <button className="btn primary">Start upload</button>
        </div>

        {/* Batch metrics */}
        <div className="grid g-cols-5" style={{marginBottom: 20}}>
          <Metric label="Batches today" value="7" />
          <Metric label="Processing" value="1" sub="BATCH-2025-DB-011" />
          <Metric label="Ready to release" value="18" accent="var(--success)" />
          <Metric label="Exceptions" value="14" accent="var(--accent)" sub="6 critical" />
          <Metric label="Avg confidence" value="94.2%" deltaDir="up" delta="↑ 1.4 vs yesterday" />
        </div>

        {/* Tabs */}
        <div className="row gap-4 mb-16">
          <button className={'btn ' + (tab === 'batches' ? 'secondary' : 'ghost')} onClick={() => setTab('batches')}>
            <Icon.Grid size={14}/> All batches <span className="mono xs muted">7</span>
          </button>
          <button className={'btn ' + (tab === 'exceptions' ? 'secondary' : 'ghost')} onClick={() => setTab('exceptions')}>
            <Icon.Alert size={14}/> Exception queue <span className="chip critical" style={{fontSize:10}}>6</span>
          </button>
        </div>

        {tab === 'batches' ? <BatchesTable onSelect={setSelectedBatch} selected={selectedBatch}/> : <ExceptionQueue/>}
      </div>
    </>
  );
};

const BatchesTable = ({ onSelect, selected }) => (
  <div className="grid" style={{gridTemplateColumns:'1.4fr 1fr', gap: 20}}>
    <div className="card">
      <div className="card-hd">
        <div className="card-title">Batch management</div>
        <div className="eyebrow">7 batches · sorted by upload time</div>
      </div>
      <div className="card-body flush">
        <table className="table">
          <thead>
            <tr>
              <th>Batch</th>
              <th>Subject</th>
              <th>Scripts</th>
              <th>Confidence</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {SCAN_BATCHES.map(b => (
              <tr key={b.id}
                  onClick={() => onSelect(b)}
                  style={{cursor:'pointer', background: selected?.id === b.id ? 'var(--primary-fade)' : ''}}>
                <td className="mono xs">
                  <div style={{color: 'var(--ink)', fontWeight:500}}>{b.id}</div>
                  <div className="muted xs">{b.uploadedAt}</div>
                </td>
                <td className="xs">{b.exam}</td>
                <td className="num">
                  <span>{b.scripts}</span>
                  <span className="muted xs"> · {b.pages}p</span>
                </td>
                <td className="num" style={{color: b.confidence >= 0.9 ? 'var(--success)' : b.confidence >= 0.75 ? 'var(--warning)' : 'var(--danger)'}}>
                  {Math.round(b.confidence * 100)}%
                </td>
                <td><StatusChip status={b.status}/></td>
                <td>
                  <button className="btn small ghost"><Icon.More size={14}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Batch detail */}
    <div className="card">
      <div className="card-hd">
        <div>
          <div className="card-title">{selected?.id}</div>
          <div className="xs muted mt-4">{selected?.exam}</div>
        </div>
        <StatusChip status={selected?.status}/>
      </div>
      <div className="card-body">
        <div className="eyebrow mb-8">Pipeline progress</div>
        <PipelineStepper stage={selected?.stage || 1}/>

        <div className="hr mt-16 mb-16"/>

        <div className="grid g-cols-2" style={{gap: 12, marginBottom: 16}}>
          <div>
            <div className="eyebrow">Total pages</div>
            <div className="mono" style={{fontSize:16, fontWeight:500}}>{selected?.pages}</div>
          </div>
          <div>
            <div className="eyebrow">Detected scripts</div>
            <div className="mono" style={{fontSize:16, fontWeight:500}}>{selected?.scripts}</div>
          </div>
          <div>
            <div className="eyebrow">Barcode confidence</div>
            <div className="mono" style={{fontSize:16, fontWeight:500, color: (selected?.confidence || 0) >= 0.9 ? 'var(--success)' : 'var(--warning)'}}>
              {Math.round((selected?.confidence || 0) * 100)}%
            </div>
          </div>
          <div>
            <div className="eyebrow">Exceptions</div>
            <div className="mono" style={{fontSize:16, fontWeight:500, color: (selected?.exceptions || 0) > 0 ? 'var(--accent)' : 'var(--muted)'}}>
              {selected?.exceptions || 0}
            </div>
          </div>
        </div>

        <div className="eyebrow mb-8">Integrity</div>
        <div style={{padding: '10px 12px', background: 'var(--paper-2)', borderRadius: 6, fontFamily: 'var(--f-mono)', fontSize: 11, wordBreak:'break-all'}}>
          <div className="muted xs mb-4">SHA-256 seal</div>
          e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
        </div>

        <div className="row gap-8 mt-16">
          <button className="btn secondary flex-1"><Icon.FileText size={14}/> View pages</button>
          <button className="btn secondary flex-1"><Icon.Refresh size={14}/> Retry</button>
          {selected?.status === 'validated' && (
            <button className="btn primary flex-1"><Icon.Check size={14}/> Release</button>
          )}
        </div>
      </div>
    </div>
  </div>
);

const PipelineStepper = ({ stage }) => (
  <div className="col gap-8">
    {PIPELINE_STAGES.map((s, i) => {
      const isComplete = i < stage - 1;
      const isCurrent = i === stage - 1;
      const isFuture = i > stage - 1;
      return (
        <div key={s.key} className="row gap-10 align-center">
          <div style={{
            width: 22, height: 22, borderRadius:'50%',
            background: isComplete ? 'var(--success)' : isCurrent ? 'var(--info-tint)' : 'var(--paper-2)',
            border: '1.5px solid ' + (isComplete ? 'var(--success)' : isCurrent ? 'var(--info)' : 'var(--line)'),
            display:'grid', placeItems:'center',
            color: isComplete ? 'white' : isCurrent ? 'var(--info)' : 'var(--muted)',
            fontSize: 11, fontWeight: 600,
            fontFamily: 'var(--f-mono)',
            flexShrink: 0,
          }}>
            {isComplete ? <Icon.Check size={11}/> : i + 1}
          </div>
          <div className="flex-1">
            <div style={{fontSize: 12.5, fontWeight: isCurrent ? 500 : 400, color: isFuture ? 'var(--muted)' : 'var(--ink)'}}>
              {s.label}
            </div>
          </div>
          {isCurrent && <div className="status-chip" style={{fontSize:10}}><span className="dot"/> Running</div>}
          {isComplete && <span className="xs muted mono">✓ 00:0{i+1}</span>}
        </div>
      );
    })}
  </div>
);

const ExceptionQueue = () => {
  const [selected, setSelected] = React.useState(EXCEPTIONS[0]);
  return (
    <div className="grid" style={{gridTemplateColumns:'1fr 1.2fr', gap: 20}}>
      <div className="card">
        <div className="card-hd">
          <div className="card-title">Open exceptions</div>
          <div className="row gap-4">
            <span className="chip critical" style={{fontSize:10}}>4 critical</span>
            <span className="chip warning" style={{fontSize:10}}>2 warning</span>
          </div>
        </div>
        <div className="card-body flush">
          {EXCEPTIONS.map(ex => (
            <div key={ex.id}
                 onClick={() => setSelected(ex)}
                 style={{
                   padding:'12px 16px',
                   borderBottom: '1px solid var(--line-hairline)',
                   cursor:'pointer',
                   background: selected?.id === ex.id ? 'var(--primary-fade)' : '',
                   borderLeft: '3px solid ' + (ex.severity === 'critical' ? 'var(--danger)' : 'var(--warning)'),
                 }}>
              <div className="row between align-center mb-4">
                <div className="mono xs" style={{color:'var(--ink)', fontWeight:500}}>{ex.id}</div>
                <StatusChip status={ex.severity}/>
              </div>
              <div style={{fontSize:13, fontWeight:500}}>{ex.reason}</div>
              <div className="xs muted mt-4">
                {ex.batch} · {ex.page} · {ex.at}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-side manual resolution */}
      <div className="card">
        <div className="card-hd">
          <div>
            <div className="card-title">Manual resolution</div>
            <div className="xs muted mt-4">{selected?.id} · {selected?.batch}</div>
          </div>
          <div className="row gap-4">
            <button className="btn small secondary"><Icon.Refresh size={12}/> Retry</button>
          </div>
        </div>
        <div className="card-body">
          <div className="grid" style={{gridTemplateColumns:'1fr 1fr', gap: 12}}>
            <div>
              <div className="eyebrow mb-8">Scan preview · {selected?.page}</div>
              <FakeScanPreview reason={selected?.reason}/>
            </div>
            <div>
              <div className="eyebrow mb-8">Resolution</div>
              <div style={{padding:'10px 12px', background:'var(--warning-tint)', borderRadius:6, fontSize:12, color:'#7c2d12', marginBottom:12}}>
                <div style={{fontWeight:500}}>Suggested action</div>
                <div className="mt-4">{selected?.suggested}</div>
              </div>
              <div className="field">
                <label className="field-label">Assign Script ID</label>
                <input className="input mono" placeholder="ANON-24DSP-XXXX" />
              </div>
              <div className="field">
                <label className="field-label">Subject / Exam</label>
                <select className="select">
                  <option>24EC401 · Digital Signal Processing</option>
                  <option>24CS501 · Operating Systems</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Reason (audit)</label>
                <textarea className="textarea" placeholder="Barcode was smudged; manually verified against physical script log."/>
              </div>
              <div className="row gap-8 mt-16">
                <button className="btn secondary flex-1">Discard</button>
                <button className="btn primary flex-1"><Icon.Check size={14}/> Resolve & Release</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Fake scan preview - a stylized document with the exception issue visible
const FakeScanPreview = ({ reason }) => (
  <div style={{
    background: '#fafaf5',
    border: '1px solid var(--line)',
    borderRadius: 6,
    padding: 12,
    fontFamily: 'var(--f-mono)',
    fontSize: 9,
    color: '#a0a0a0',
    aspectRatio: '3/4',
    overflow: 'hidden',
    position: 'relative',
  }}>
    {/* Fake barcode area */}
    <div style={{
      background: reason?.includes('Barcode') ? 'repeating-linear-gradient(90deg, #666 0px, #666 1px, transparent 1px, transparent 3px)' : 'repeating-linear-gradient(90deg, #333 0px, #333 2px, transparent 2px, transparent 4px)',
      height: 24,
      marginBottom: 8,
      opacity: reason?.includes('Barcode') ? 0.3 : 0.7,
      filter: reason?.includes('Barcode') ? 'blur(1px)' : 'none',
    }}/>
    <div style={{textAlign:'center', color: reason?.includes('Barcode') ? '#c2410c' : '#666', fontSize:10, marginBottom:12}}>
      {reason?.includes('Barcode') ? '⚠ barcode unreadable' : 'ANON-24DSP-3312'}
    </div>
    {/* Fake handwritten content */}
    {[...Array(12)].map((_, i) => (
      <div key={i} style={{
        height: 6,
        background: '#d4d4d0',
        marginBottom: 6,
        width: (60 + Math.random() * 35) + '%',
        opacity: reason?.includes('Unreadable') ? 0.3 : 0.6,
        filter: reason?.includes('Unreadable') ? 'blur(2px)' : 'none',
      }}/>
    ))}
    <div style={{position:'absolute', bottom: 6, right: 8, fontSize: 9, color: '#999'}}>Page {reason?.includes('Missing') ? '??' : '184'}</div>
  </div>
);

Object.assign(window, { ScanCenter });
