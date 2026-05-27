import { useStore } from '../../hooks/useStore'
import { Panel, SevBadge } from '../dashboard/Shared'

export function AuditTrail() {
  const { auditTrail } = useStore()

  return (
    <Panel title="📋 Audit Trail — All AI Decisions & Actions">
      {auditTrail.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>📋</div>
          <div style={{ fontFamily: 'monospace', fontSize: 13 }}>No audit entries yet.</div>
          <div style={{ fontSize: 11, marginTop: 6 }}>Approve or dismiss events to generate entries.</div>
        </div>
      ) : (
        <div>
          {auditTrail.map(entry => (
            <div key={entry.id} style={{
              padding: '12px 14px', borderBottom: '1px solid var(--border)',
              display: 'grid', gridTemplateColumns: '160px 1fr 180px', gap: 12, alignItems: 'start',
            }}>
              <div>
                <div style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace', marginBottom: 4 }}>{entry.ts}</div>
                <SevBadge sev={entry.event.severity} />
              </div>
              <div>
                <div style={{
                  color: entry.action === 'APPROVED' ? '#00e676' : entry.action === 'DISMISSED' ? '#ffd740' : '#00e5ff',
                  fontFamily: 'monospace', fontSize: 11, fontWeight: 700, marginBottom: 4,
                }}>{entry.action}</div>
                <div style={{ color: 'var(--text)', fontSize: 12, marginBottom: 3 }}>{entry.event.message}</div>
                <div style={{ color: 'var(--accent)', fontSize: 10, fontFamily: 'monospace' }}>{entry.event.service}</div>
                <div style={{ color: 'var(--muted)', fontSize: 10, marginTop: 2 }}>{entry.note}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--muted)', fontSize: 10 }}>BY</div>
                <div style={{ color: 'var(--text)', fontSize: 11, marginTop: 2 }}>{entry.by}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}
