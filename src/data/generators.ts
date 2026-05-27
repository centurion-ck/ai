import { OWASP_TOP10, SERVICES } from './constants'
import type { LogEvent, ServiceMetric, Runbook, Severity, EventType } from '../types'

const r = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a
const pick = <T>(arr: T[]): T => arr[r(0, arr.length - 1)]
const uid = () => Math.random().toString(36).slice(2, 9)
const now = () => new Date().toISOString().replace('T', ' ').slice(0, 19)

const OPS_MSGS = [
  (s: string) => `High CPU on ${s}: ${r(85, 99)}%`,
  (s: string) => `Memory pressure on ${s}: ${r(80, 95)}% used`,
  (s: string) => `Slow DB query on ${s}: ${r(2000, 8000)}ms`,
  (s: string) => `Connection pool exhausted: ${s}`,
  (s: string) => `Disk warning on ${s}: ${r(80, 95)}% full`,
  (s: string) => `Pod restart detected: ${s}`,
  (s: string) => `Latency spike on ${s}: ${r(500, 3000)}ms p99`,
]

const SEC_MSGS = [
  (s: string) => `${r(50, 500)} failed auth attempts on ${s}`,
  (s: string) => `SQL injection probe detected on ${s}`,
  (s: string) => `Brute force: ${r(200, 2000)} req/min on ${s}`,
  (s: string) => `Credential stuffing pattern on ${s}`,
  (s: string) => `Suspicious admin access to ${s}`,
  (s: string) => `JWT reuse across ${r(2, 8)} sessions: ${s}`,
  (s: string) => `Data exfil attempt: ${r(100, 900)}MB from ${s}`,
  (s: string) => `XSS payload in request body to ${s}`,
  (s: string) => `Path traversal attempt on ${s}`,
]

export function generateLog(): LogEvent {
  const isSec = Math.random() < 0.38
  const type: EventType = isSec ? 'security' : Math.random() < 0.1 ? 'both' : 'operational'
  const svc = pick(SERVICES)
  const owasp = type !== 'operational' ? pick(OWASP_TOP10) : null
  const sevPool: Severity[] = type === 'security'
    ? ['CRITICAL', 'HIGH', 'MEDIUM']
    : ['INFO', 'INFO', 'WARN', 'ERROR', 'CRITICAL'] as Severity[]
  const sev = pick(sevPool)
  const msgFn = type === 'security' ? pick(SEC_MSGS) : pick(OPS_MSGS)

  return {
    id: uid(), ts: now(), severity: sev,
    type, service: svc, message: msgFn(svc),
    owasp, confidence: r(62, 99), resolved: false,
  }
}

export function generateMetrics(): ServiceMetric[] {
  return SERVICES.map(name => {
    const cpu = r(10, 95)
    const mem = r(20, 90)
    return {
      name, cpu, mem,
      rps: r(50, 2000),
      latency: r(10, 500),
      errorRate: r(0, 25),
      status: cpu > 90 || mem > 90 ? 'critical' : cpu > 75 || mem > 75 ? 'degraded' : 'healthy',
    }
  })
}

export function getRunbook(log: LogEvent): Runbook {
  const m = log.message.toLowerCase()
  if (m.includes('cpu'))
    return { title: 'CPU Remediation', steps: [
      { step: 1, action: 'Identify top process: top -bn1' },
      { step: 2, action: 'Scale horizontally if load-balanced' },
      { step: 3, action: 'Check for infinite loop or memory leak' },
      { step: 4, action: 'Restart affected service pod' },
      { step: 5, action: 'Monitor for 5 min after restart' },
    ]}
  if (m.includes('mem'))
    return { title: 'Memory Pressure', steps: [
      { step: 1, action: 'Dump heap profile for analysis' },
      { step: 2, action: 'Identify memory leak candidate' },
      { step: 3, action: 'Rolling restart pods' },
      { step: 4, action: 'Increase limit if justified' },
      { step: 5, action: 'Alert SRE if persists > 10 min' },
    ]}
  if (m.includes('inject') || m.includes('sql') || m.includes('xss') || m.includes('traversal'))
    return { title: 'Injection Attack Response', steps: [
      { step: 1, action: 'Block source IP immediately via WAF' },
      { step: 2, action: 'Invalidate all active sessions' },
      { step: 3, action: 'Review and update WAF rules' },
      { step: 4, action: 'Capture payload for forensics' },
      { step: 5, action: 'File security incident report' },
    ]}
  if (m.includes('auth') || m.includes('brute') || m.includes('credential') || m.includes('jwt'))
    return { title: 'Auth Failure Response', steps: [
      { step: 1, action: 'Rate-limit offending IP' },
      { step: 2, action: 'Force logout all affected sessions' },
      { step: 3, action: 'Enable MFA enforcement' },
      { step: 4, action: 'Review access logs past 24h' },
      { step: 5, action: 'Notify user if legitimate account' },
    ]}
  if (m.includes('exfil'))
    return { title: 'Data Exfiltration Response', steps: [
      { step: 1, action: 'Block outbound connection immediately' },
      { step: 2, action: 'Identify data scope and classify' },
      { step: 3, action: 'Preserve network logs for forensics' },
      { step: 4, action: 'Notify security team + legal' },
      { step: 5, action: 'Initiate breach notification if required' },
    ]}
  return { title: 'General Incident', steps: [
    { step: 1, action: 'Triage and confirm severity' },
    { step: 2, action: 'Identify blast radius' },
    { step: 3, action: 'Isolate affected component' },
    { step: 4, action: 'Apply known fix or escalate' },
    { step: 5, action: 'Document in post-mortem' },
  ]}
}

export function getRCA(log: LogEvent): string {
  const m = log.message.toLowerCase()
  if (m.includes('cpu')) return 'CPU saturation likely caused by traffic spike or runaway process. Service may throttle requests imminently without intervention.'
  if (m.includes('mem')) return 'Memory pressure suggests heap leak or under-provisioning. Risk of OOM kill if not addressed within 10 minutes.'
  if (m.includes('inject') || m.includes('sql')) return 'Injection pattern matched in request payload. Attacker probing for unparameterized queries. Immediate WAF update required.'
  if (m.includes('auth') || m.includes('brute') || m.includes('credential')) return 'High-frequency auth failures indicate automated credential attack. Rate limiting and session invalidation should be applied immediately.'
  if (m.includes('exfil')) return 'Abnormal outbound data volume detected. Possible exfiltration in progress. Egress traffic should be blocked and inspected.'
  if (m.includes('jwt')) return 'JWT token reuse across multiple sessions indicates token theft or session hijacking. All tokens for affected accounts should be revoked.'
  return 'Anomaly detected deviating from established baseline. Correlate with adjacent service logs to confirm root cause before remediation.'
}
