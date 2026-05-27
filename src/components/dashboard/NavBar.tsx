import { useStore } from '../../hooks/useStore'

const TABS = ['overview', 'security', 'services', 'audit', 'ai-assistant']

export function NavBar() {
  const { paused, setPaused, clearLogs, activeTab, setActiveTab, approvalQueue, logs } = useStore()

  return (
    <div style={{ background: 'var(--panel)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 50 }}>
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', height: 52 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'linear-gradient(135deg,#00e5ff,#b388ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15,
          }}>⚡</div>
          <div>
            <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 13, letterSpacing: 1 }}>AIOPS COMMAND CENTER</div>
            <div style={{ color: 'var(--muted)', fontSize: 9, fontFamily: 'monospace', letterSpacing: 2 }}>PRODUCTION · LIVE · OWASP-AWARE</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: 'monospace', fontSize: 10, color: 'var(--muted)' }}>{logs.length} events</span>

          {approvalQueue.length > 0 && (
            <div style={{
              background: '#ff3b5c22', border: '1px solid #ff3b5c55',
              borderRadius: 6, padding: '3px 10px', color: '#ff3b5c',
              fontFamily: 'monospace', fontSize: 10, fontWeight: 700,
              animation: 'pulse 1.2s infinite',
            }}>⚠ {approvalQueue.length} AWAITING APPROVAL</div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%',
              background: paused ? '#ffd740' : '#00e676',
              display: 'inline-block',
              animation: paused ? 'none' : 'blink 2s infinite',
            }} />
            <span style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace' }}>
              {paused ? 'PAUSED' : 'LIVE'}
            </span>
          </div>

          <button onClick={() => setPaused(!paused)} style={{
            background: 'none', border: '1px solid var(--border)',
            color: paused ? '#00e676' : '#ffd740',
            borderRadius: 6, padding: '4px 12px',
            fontFamily: 'monospace', fontSize: 10, fontWeight: 700,
          }}>{paused ? '▶ RESUME' : '⏸ PAUSE'}</button>

          <button onClick={clearLogs} style={{
            background: 'none', border: '1px solid var(--border)',
            color: 'var(--muted)', borderRadius: 6, padding: '4px 12px',
            fontFamily: 'monospace', fontSize: 10,
          }}>CLEAR</button>
        </div>
      </div>

      {/* Tab row */}
      <div style={{ display: 'flex', gap: 2, padding: '0 20px' }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            background: 'none', border: 'none',
            color: activeTab === t ? 'var(--accent)' : 'var(--muted)',
            borderBottom: activeTab === t ? '2px solid var(--accent)' : '2px solid transparent',
            padding: '7px 16px', fontFamily: 'monospace',
            fontSize: 10, fontWeight: 700, letterSpacing: 1.5,
            textTransform: 'uppercase', borderRadius: 0, transition: 'all 0.15s',
          }}>{t.replace('-', ' ')}</button>
        ))}
      </div>
    </div>
  )
}
