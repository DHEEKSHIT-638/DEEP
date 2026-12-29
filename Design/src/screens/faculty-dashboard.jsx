// Faculty Dashboard — "My Schedules"

const FacultyDashboard = ({ onNav, onOpenSchedule }) => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const stats = {
    active: SCHEDULES.length,
    assigned: SCHEDULES.reduce((s, x) => s + x.assigned, 0),
    completed: SCHEDULES.reduce((s, x) => s + x.completed, 0),
    pending: SCHEDULES.reduce((s, x) => s + x.pending, 0),
  };

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Faculty Console · {CURRENT_TERM}</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">{greeting}, Priya</h1>
            <div className="page-sub">You have {stats.pending} pending evaluations across {stats.active} active schedules. Anonymized script IDs only — no student identity is ever shown here.</div>
          </div>
          <div className="row gap-8">
            <button className="btn secondary"><Icon.Analytics size={14}/> My performance</button>
            <button className="btn primary" onClick={() => onOpenSchedule(SCHEDULES[0])}>
              <Icon.Play size={14}/> Continue where I left off
            </button>
          </div>
        </div>
      </div>

      <div className="pad-lg">
        {/* Top strip metrics */}
        <div className="grid g-cols-4 mb-20">
          <Metric label="Active schedules" value={stats.active} sub="1 closes in <2 days" />
          <Metric label="Scripts assigned" value={stats.assigned} sub="Across 4 subjects" />
          <Metric label="Completed" value={stats.completed} accent="var(--success)" delta="↑ 8 this week" deltaDir="up"/>
          <Metric label="Avg evaluation time" value="12:40" sub="Per script" />
        </div>

        {/* My Schedules */}
        <div className="row between align-center mb-16">
          <div>
            <h2 style={{fontFamily:'var(--f-serif)', fontSize:20, fontWeight:500, margin:0, letterSpacing:'-0.01em'}}>My schedules</h2>
            <div className="xs muted mt-4">Cards ordered by deadline urgency</div>
          </div>
          <div className="row gap-6">
            <div className="btn-group">
              <button className="btn active"><Icon.Grid size={13}/> Cards</button>
              <button className="btn"><Icon.List size={13}/> Table</button>
            </div>
            <button className="btn secondary small"><Icon.Filter size={13}/> Filter</button>
          </div>
        </div>

        <div className="grid" style={{gridTemplateColumns:'repeat(auto-fill, minmax(360px, 1fr))', gap: 16}}>
          {SCHEDULES.map(s => (
            <ScheduleCard key={s.code} schedule={s} onOpen={() => onOpenSchedule(s)}/>
          ))}
        </div>

        {/* Recent activity */}
        <div className="grid mt-24" style={{gridTemplateColumns:'1.4fr 1fr', gap: 20}}>
          <div className="card">
            <div className="card-hd">
              <div className="card-title">Recent evaluations</div>
              <button className="btn small ghost" onClick={() => onNav('all-evals')}>View all →</button>
            </div>
            <div className="card-body flush">
              <table className="table">
                <thead>
                  <tr>
                    <th>Script</th>
                    <th>Schedule</th>
                    <th>Score</th>
                    <th>Active</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {SCRIPTS.slice(0, 6).map(s => (
                    <tr key={s.id}>
                      <td><ScriptId id={s.id}/></td>
                      <td className="xs">{s.schedule} · {s.subject}</td>
                      <td className="num">{s.score != null ? `${s.score}/${s.maxScore}` : '—'}</td>
                      <td className="num">{s.activeTime}</td>
                      <td><StatusChip status={s.status}/></td>
                      <td><button className="btn small ghost"><Icon.ArrowRight size={12}/></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-hd">
              <div className="card-title">Notifications</div>
              <span className="chip info" style={{fontSize:10}}>3 new</span>
            </div>
            <div className="card-body flush">
              {[
                { icon: 'Flag', tone:'var(--warning)', title:'Review requested for ANON-24OS-8497', sub: 'Chief examiner requested moderation', time:'2h' },
                { icon: 'Clock', tone:'var(--accent)', title:'Schedule #13979 closes in 1d 14h', sub:'Operating Systems · 7 pending', time:'4h' },
                { icon: 'Check', tone:'var(--success)', title:'Compiler Design schedule completed', sub:'#13984 · 22 scripts finalized', time:'yesterday' },
              ].map((n, i) => {
                const I = Icon[n.icon];
                return (
                  <div key={i} className="row gap-10 align-start" style={{padding:'12px 16px', borderBottom: i<2 ? '1px solid var(--line-hairline)' : 0}}>
                    <div style={{color:n.tone, marginTop:2}}><I size={14}/></div>
                    <div className="flex-1">
                      <div style={{fontSize:12.5, fontWeight:500}}>{n.title}</div>
                      <div className="xs muted mt-4">{n.sub}</div>
                    </div>
                    <div className="xs muted">{n.time}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const ScheduleCard = ({ schedule: s, onOpen }) => {
  const pct = s.assigned ? Math.round((s.completed / s.assigned) * 100) : 0;
  const urgency = countdownUrgency(s.countdownMs);
  const border = urgency === 'urgent' ? 'var(--accent)' : urgency === 'approaching' ? 'var(--warning)' : 'var(--line)';
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--line)',
      borderTop: '3px solid ' + border,
      borderRadius: 10,
      padding: 16,
      display:'flex', flexDirection:'column', gap: 14,
    }}>
      <div className="row between align-start">
        <div>
          <div className="row gap-6 align-center mb-4">
            <div className="mono xs muted">{s.code}</div>
            <span className="chip" style={{fontSize:9.5, padding:'1px 6px 1px 3px'}}>{s.cycle}</span>
          </div>
          <div style={{fontFamily:'var(--f-serif)', fontSize:16, fontWeight:500, lineHeight:1.2, letterSpacing:'-0.01em'}}>
            {s.subjectName}
          </div>
          <div className="xs muted mt-4">
            <span className="mono">{s.subject}</span> · {s.exam.split('·')[0].trim()} · <span className="mono">{s.type} / {s.session}</span>
          </div>
        </div>
        <StatusChip status={s.status}/>
      </div>

      {/* Progress ring + counts */}
      <div className="row gap-16 align-center">
        <div style={{position:'relative', width:56, height:56, flexShrink:0}}>
          <RingGauge value={s.completed} max={s.assigned} size={56} stroke={5}
                     tone={pct === 100 ? 'var(--success)' : pct > 50 ? 'var(--primary)' : 'var(--warning)'}/>
          <div style={{position:'absolute', inset:0, display:'grid', placeItems:'center', fontFamily:'var(--f-mono)', fontSize:13, fontWeight:600}}>
            {pct}%
          </div>
        </div>
        <div className="col flex-1 gap-4">
          <div style={{fontSize: 13, fontWeight: 500}}>
            <span className="mono tabular">{s.completed}</span> of <span className="mono tabular">{s.assigned}</span> scripts evaluated
          </div>
          <div className="row gap-12 xs muted">
            <span>· <span className="mono">{s.pending}</span> pending</span>
            {s.partial > 0 && <span>· <span className="mono">{s.partial}</span> partial</span>}
          </div>
          <CountdownChip ms={s.countdownMs}/>
        </div>
      </div>

      <button className="btn primary large" onClick={onOpen}>
        {s.status === 'completed' ? <>Review submissions <Icon.ArrowRight size={14}/></> :
         s.completed > 0 ? <>Continue evaluating <Icon.ArrowRight size={14}/></> :
         <>Start evaluating <Icon.Play size={12}/></>}
      </button>
    </div>
  );
};

Object.assign(window, { FacultyDashboard, ScheduleCard });
