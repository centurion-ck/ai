import { useStore } from '../../hooks/useStore'
import { StatusDot, MiniBar } from '../dashboard/Shared'

export function Services() {
  const { metrics } = useStore()

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))', gap: 12 }}>
      {metrics.map(m => {
        const borderColor = m.status === 'critical' ? '#ff3b5c66' : m.status === 'degraded' ? '#ffd74044' : 'var(--border)'
        const cpuColor    = m.cpu > 85 ? '#ff3b5c' : m.cpu > 70 ? '#ffd740' : '#00e676'
        const memColor    = m.mem > 85 ? '#ff3b5c' : m.mem > 70 ? '#ffd740' : '#00e5ff'
        const latColor    = m.latency > 300 ? '#ff3b5c' : m.latency > 150 ? '#ffd740' : '#00e676'

        return (
          <div key={m.name} style={{
            background: 'var(--panel)', border: `1px solid ${borderColor}`,
            borderRadius: 10, padding: '14px 16px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <StatusDot status={m.status} />
                <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12 }}>{m.name}</span>
              </div>
              <span style={{
                color: m.status === 'healthy' ? '#00e676' : m.status === 'degraded' ? '#ffd740' : '#ff3b5c',
                fontSize: 9, fontFamily: 'monospace', fontWeight: 700, textTransform: 'uppercase',
              }}>{m.status}</span>
            </div>

            {[
              { label: 'CPU',     value: m.cpu,     max: 100,  unit: '%',  color: cpuColor },
              { label: 'MEMORY',  value: m.mem,     max: 100,  unit: '%',  color: memColor },
              { label: 'RPS',     value: m.rps,     max: 2000, unit: '',   color: '#b388ff' },
              { label: 'P95 LAT', value: m.latency, max: 500,  unit: 'ms', color: latColor },
            ].map(row => (
              <div key={row.label} style={{ marginBottom: 9 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace' }}>{row.label}</span>
                  <span style={{ color: row.color, fontSize: 11, fontFamily: 'monospace', fontWeight: 700 }}>
                    {row.value}{row.unit}
                  </span>
                </div>
                <MiniBar value={row.value} max={row.max} color={row.color} />
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border)', marginTop: 4 }}>
              <span style={{ color: 'var(--muted)', fontSize: 10 }}>Error rate</span>
              <span style={{ color: m.errorRate > 10 ? '#ff3b5c' : m.errorRate > 5 ? '#ffd740' : '#00e676', fontFamily: 'monospace', fontSize: 11, fontWeight: 700 }}>
                {m.errorRate}%
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
