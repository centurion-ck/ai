export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'WARN' | 'INFO'
export type EventType = 'operational' | 'security' | 'both'
export type ServiceStatus = 'healthy' | 'degraded' | 'critical'
export type AuditAction = 'APPROVED' | 'DISMISSED' | 'AUTO_RESOLVED'

export interface OWASPEntry {
  id: string
  label: string
  description: string
}

export interface LogEvent {
  id: string
  ts: string
  severity: Severity
  type: EventType
  service: string
  message: string
  owasp: OWASPEntry | null
  confidence: number
  resolved: boolean
}

export interface ServiceMetric {
  name: string
  cpu: number
  mem: number
  rps: number
  latency: number
  errorRate: number
  status: ServiceStatus
}

export interface AuditEntry {
  id: string
  ts: string
  action: AuditAction
  event: LogEvent
  by: string
  note: string
}

export interface RunbookStep {
  step: number
  action: string
}

export interface Runbook {
  title: string
  steps: RunbookStep[]
}
