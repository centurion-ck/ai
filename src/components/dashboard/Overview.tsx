import { useStore } from '../../hooks/useStore'
import { OWASP_TOP10 } from '../../data/constants'
import { Panel, SevBadge, TypeBadge, OWASPTag, MiniBar } from './Shared'
import type { LogEvent } from '../../types'

function KPICard({ label, value, color, icon }: { label: string; value: string | number; color: string; icon: string }) {
  return (
    <div style={{
      background: 'var(--panel)', border: '1px solid var(--border)',
      borderTop: `2px solid ${color}`, borderRadius: 10, padding: '12px 14px',
    }}>
      <div style={{ color: 'var(--muted)', fontSize: 9, fontFamily: 'monospace', letterSpacing: 1.5, marginBottom: 8 }}>
        {icon} {label}
      </div>
      <div style={{ color, fontSize: 26, fontWeight: 700, fontFamily: 'monospace' }}>{value}</div>
    </div>
  )
}

function LogRow({ log, isNew, onClick }: { log: LogEvent; isNew: boolean; onClick: () => void }) {
  return (
    <div className={isNew ? 'new-row' : ''} onClick={onClick} style={{
      padding: '8px 10px', borderBottom: '1px solid var(--border)',
      cursor: 'pointer', borderRadius: 4, transition: 'background 0.15s',
    }}
      onMouseEnter={e => (e.currentTarget.style.background = 'var(--card)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
        <SevBadge sev={log.severity} />
        <TypeBadge type={log.type} />
        {log.owasp && <OWASPTag id={log.owasp.id} />}
        <span style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace', marginLeft: 'auto' }}>
          {log.ts.slice(11)}
        </span>
      </div>
      <div style={{ color: 'var(--text)', fontSize: 12, marginBottom: 3 }}>{log.message}</div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <span style={{ color: 'var(--accent)', fontSize: 10, fontFamily: 'monospace' }}>{log.service}</span>
        <span style={{ color: 'var(--muted)', fontSize: 10 }}>
          confidence: <span style={{ color: log.confidence > 80 ? '#00e676' : log.confidence > 60 ? '#ffd740' : '#ff3b5c' }}>
            {log.confidence}%
          </span>
        </span>
        <span style={{ color: 'var(--muted)', fontSize: 10, marginLeft: 'auto', fontFamily: 'monospace' }}>→ click to analyze</span>
      </div>
    </div>
  )
}

export function Overview() {
  const { logs, approvalQueue, auditTrail, metrics, setSelectedLog, approveLog, dismissLog } = useStore()

  const criticals  = logs.filter(l => l.severity === 'CRITICAL').length
  const secEvents  = logs.filter(l => l.type !== 'operational').length
  const owaspHits  = logs.filter(l => l.owasp).length
  const healthy    = metrics.filter(m => m.status === 'healthy').length

  const owaspCounts = OWASP_TOP10.map(o => ({
    ...o, count: logs.filter(l => l.owasp?.id === o.id).length,
  })).filter(o => o.count > 0).sort((a, b) => b.count - a.count)

  const maxOwasp = Math.max(...owaspCounts.map(o => o.count), 1)

  return (
    <div>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12, marginBottom: 16 }}>
        <KPICard label="CRITICAL ALERTS" value={criticals}               color="#ff3b5c" icon="🔴" />
        <KPICard label="SECURITY EVENTS" value={secEvents}               color="#b388ff" icon="🛡" />
        <KPICard label="OWASP HITS"      value={owaspHits}               color="#ff8c42" icon="⚠" />
        <KPICard label="HEALTHY SERVICES" value={`${healthy}/${metrics.length}`} color="#00e676" icon="✓" />
        <KPICard label="APPROVAL QUEUE"  value={approvalQueue.length}    color="#ffd740" icon="⏳" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 14 }}>
        {/* Live Log Feed */}
        <Panel title="◈ Live Event Feed" extra={
          <span style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace' }}>{logs.length} events</span>
        }>
          <div style={{ maxHeight: 500, overflowY: 'auto' }}>
            {logs.slice(0, 50).map((log, i) => (
              <LogRow key={log.id} log={log} isNew={i === 0} onClick={() => setSelectedLog(log)} />
            ))}
          </div>
        </Panel>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Approval Queue */}
          <Panel title="⏳ Approval Queue">
            {approvalQueue.length === 0 ? (
              <div style={{ color: 'var(--muted)', fontSize: 11, textAlign: 'center', padding: '20px 0' }}>
                No pending approvals
              </div>
            ) : approvalQueue.slice(0, 4).map(log => (
              <div key={log.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                  <SevBadge sev={log.severity} />
                  {log.owasp && <OWASPTag id={log.owasp.id} />}
                </div>
                <div style={{ color: 'var(--text)', fontSize: 11, marginBottom: 6 }}>
                  {log.message.slice(0, 58)}…
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => setSelectedLog(log)} style={{
                    flex: 1, padding: '4px 0', fontSize: 10, fontFamily: 'monospace', fontWeight: 700,
                    background: '#00e5ff18', color: '#00e5ff', border: '1px solid #00e5ff44', borderRadius: 5,
                  }}>REVIEW</button>
                  <button onClick={() => approveLog(log.id)} style={{
                    flex: 1, padding: '4px 0', fontSize: 10, fontFamily: 'monospace', fontWeight: 700,
                    background: '#00e67618', color: '#00e676', border: '1px solid #00e67644', borderRadius: 5,
                  }}>✓ OK</button>
                  <button onClick={() => dismissLog(log.id)} style={{
                    flex: 1, padding: '4px 0', fontSize: 10, fontFamily: 'monospace', fontWeight: 700,
                    background: '#ff3b5c12', color: '#ff3b5c', border: '1px solid #ff3b5c33', borderRadius: 5,
                  }}>✗</button>
                </div>
              </div>
            ))}
          </Panel>

          {/* OWASP Distribution */}
          <Panel title="🛡 OWASP Distribution">
            {owaspCounts.length === 0 ? (
              <div style={{ color: 'var(--muted)', fontSize: 11, textAlign: 'center', padding: '16px 0' }}>
                No OWASP events yet
              </div>
            ) : owaspCounts.slice(0, 7).map(o => (
              <div key={o.id} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ color: '#ff3b5c', fontSize: 10, fontFamily: 'monospace', fontWeight: 700 }}>{o.id}</span>
                  <span style={{ color: 'var(--muted)', fontSize: 10 }}>{o.label.slice(0, 22)}</span>
                  <span style={{ color: '#ff3b5c', fontSize: 10, fontFamily: 'monospace', fontWeight: 700 }}>{o.count}</span>
                </div>
                <MiniBar value={o.count} max={maxOwasp} color="#ff3b5c" />
              </div>
            ))}
          </Panel>

          {/* Audit count */}
          <Panel title="📋 Audit Trail">
            <div style={{ color: 'var(--muted)', fontSize: 11, textAlign: 'center', padding: '10px 0' }}>
              <span style={{ color: '#00e5ff', fontSize: 22, fontFamily: 'monospace', fontWeight: 700, display: 'block' }}>
                {auditTrail.length}
              </span>
              decisions logged → see Audit Trail tab
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
