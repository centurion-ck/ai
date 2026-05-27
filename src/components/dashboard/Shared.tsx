import type { Severity, EventType, ServiceStatus } from '../../types'
import { SEV_COLOR } from '../../data/constants'

// ── Severity Badge ────────────────────────────────────────────────────────────
const SEV_BG: Record<string, string> = {
  CRITICAL: '#2a0a10', HIGH: '#1f1006', MEDIUM: '#1f1800',
  WARN: '#1f1800', INFO: '#001a1f', ERROR: '#2a0a10',
}
export function SevBadge({ sev }: { sev: Severity }) {
  return (
    <span style={{
      background: SEV_BG[sev] || '#111',
      color: SEV_COLOR[sev] || '#888',
      border: `1px solid ${SEV_COLOR[sev] || '#888'}44`,
      borderRadius: 4, padding: '1px 7px',
      fontSize: 10, fontWeight: 700,
      letterSpacing: 1, fontFamily: 'monospace',
    }}>{sev}</span>
  )
}

// ── Type Badge ────────────────────────────────────────────────────────────────
const TYPE_MAP: Record<EventType, [string, string]> = {
  operational: ['#00e5ff', 'OPS'],
  security:    ['#ff3b5c', 'SEC'],
  both:        ['#b388ff', 'OPS+SEC'],
}
export function TypeBadge({ type }: { type: EventType }) {
  const [col, label] = TYPE_MAP[type]
  return (
    <span style={{ color: col, fontSize: 10, fontWeight: 700, fontFamily: 'monospace' }}>
      [{label}]
    </span>
  )
}

// ── OWASP Tag ─────────────────────────────────────────────────────────────────
export function OWASPTag({ id }: { id: string }) {
  return (
    <span style={{
      background: '#ff3b5c18', color: '#ff3b5c',
      border: '1px solid #ff3b5c44',
      borderRadius: 4, padding: '1px 6px',
      fontSize: 10, fontWeight: 700, fontFamily: 'monospace',
    }}>{id}</span>
  )
}

// ── Status Dot ────────────────────────────────────────────────────────────────
const STATUS_COLOR: Record<ServiceStatus, string> = {
  healthy: '#00e676', degraded: '#ffd740', critical: '#ff3b5c',
}
export function StatusDot({ status }: { status: ServiceStatus }) {
  const col = STATUS_COLOR[status]
  return (
    <span style={{
      display: 'inline-block', width: 8, height: 8,
      borderRadius: '50%', background: col,
      boxShadow: `0 0 5px ${col}`, marginRight: 6,
    }} />
  )
}

// ── Mini Bar ──────────────────────────────────────────────────────────────────
export function MiniBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div style={{ width: '100%', height: 4, background: `${color}22`, borderRadius: 2 }}>
      <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 2, transition: 'width 0.5s' }} />
    </div>
  )
}

// ── Panel ─────────────────────────────────────────────────────────────────────
interface PanelProps {
  title: string
  children: React.ReactNode
  style?: React.CSSProperties
  extra?: React.ReactNode
}
export function Panel({ title, children, style = {}, extra }: PanelProps) {
  return (
    <div style={{
      background: 'var(--panel)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '14px 16px', ...style,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{
          color: 'var(--accent)', fontFamily: 'monospace',
          fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase',
        }}>{title}</span>
        {extra}
      </div>
      {children}
    </div>
  )
}

// ── Confidence Bar ────────────────────────────────────────────────────────────
export function ConfBar({ value }: { value: number }) {
  const color = value > 80 ? '#00e676' : value > 60 ? '#ffd740' : '#ff3b5c'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace' }}>AI CONFIDENCE</span>
        <span style={{ color, fontSize: 11, fontFamily: 'monospace', fontWeight: 700 }}>{value}%</span>
      </div>
      <MiniBar value={value} color={color} />
      <div style={{ color: 'var(--muted)', fontSize: 10, marginTop: 4 }}>
        {value > 80 ? '✓ High — auto-remediation eligible'
          : value > 60 ? '⚠ Medium — human review recommended'
          : '⚡ Low — manual investigation required'}
      </div>
    </div>
  )
}
