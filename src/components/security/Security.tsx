import { useStore } from '../../hooks/useStore'
import { OWASP_TOP10 } from '../../data/constants'
import { Panel, SevBadge, OWASPTag, MiniBar } from '../dashboard/Shared'

export function Security() {
  const { logs, setSelectedLog } = useStore()
  const secLogs = logs.filter(l => l.type !== 'operational')

  const owaspCounts = OWASP_TOP10.map(o => ({
    ...o, count: logs.filter(l => l.owasp?.id === o.id).length,
  }))
  const maxCount = Math.max(...owaspCounts.map(o => o.count), 1)

  return (
    <div>
      {/* OWASP grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10, marginBottom: 16 }}>
        {owaspCounts.map(o => (
          <div key={o.id} style={{
            background: 'var(--panel)',
            border: `1px solid ${o.count > 0 ? '#ff3b5c44' : 'var(--border)'}`,
            borderRadius: 10, padding: '12px 14px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ color: '#ff3b5c', fontFamily: 'monospace', fontWeight: 700, fontSize: 12 }}>{o.id}</span>
              <span style={{ color: o.count > 0 ? '#ff3b5c' : 'var(--muted)', fontFamily: 'monospace', fontWeight: 700, fontSize: 20 }}>
                {o.count}
              </span>
            </div>
            <div style={{ color: 'var(--text)', fontSize: 10, marginBottom: 8, lineHeight: 1.4 }}>{o.label}</div>
            <MiniBar value={o.count} max={maxCount} color="#ff3b5c" />
          </div>
        ))}
      </div>

      {/* Security feed */}
      <Panel title="◈ Security Event Log" extra={
        <span style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace' }}>{secLogs.length} events</span>
      }>
        <div style={{ maxHeight: 460, overflowY: 'auto' }}>
          {secLogs.length === 0 ? (
            <div style={{ color: 'var(--muted)', textAlign: 'center', padding: '40px 0', fontSize: 12 }}>
              No security events yet — feed is live
            </div>
          ) : secLogs.map(log => (
            <div key={log.id} onClick={() => setSelectedLog(log)}
              style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 12, padding: '10px', borderBottom: '1px solid var(--border)', cursor: 'pointer', borderRadius: 4 }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--card)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <SevBadge sev={log.severity} />
              <div>
                <div style={{ color: 'var(--text)', fontSize: 12, marginBottom: 4 }}>{log.message}</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ color: 'var(--accent)', fontSize: 10, fontFamily: 'monospace' }}>{log.service}</span>
                  {log.owasp && <OWASPTag id={log.owasp.id} />}
                  {log.owasp && <span style={{ color: 'var(--muted)', fontSize: 10 }}>{log.owasp.label}</span>}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace' }}>{log.ts.slice(11)}</div>
                <div style={{ color: log.confidence > 80 ? '#00e676' : log.confidence > 60 ? '#ffd740' : '#ff3b5c', fontSize: 10, fontFamily: 'monospace' }}>
                  {log.confidence}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
