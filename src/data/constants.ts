import type { OWASPEntry } from '../types'

export const OWASP_TOP10: OWASPEntry[] = [
  { id: 'A01', label: 'Broken Access Control',      description: 'Restrictions on authenticated users not properly enforced.' },
  { id: 'A02', label: 'Cryptographic Failures',     description: 'Failures related to cryptography exposing sensitive data.' },
  { id: 'A03', label: 'Injection',                  description: 'SQL, NoSQL, OS, LDAP injection via untrusted data.' },
  { id: 'A04', label: 'Insecure Design',            description: 'Missing or ineffective control design.' },
  { id: 'A05', label: 'Security Misconfiguration',  description: 'Improperly configured permissions, defaults, or cloud storage.' },
  { id: 'A06', label: 'Vulnerable Components',      description: 'Using components with known vulnerabilities.' },
  { id: 'A07', label: 'Auth Failures',              description: 'Broken authentication allowing account compromise.' },
  { id: 'A08', label: 'Data Integrity Failures',    description: 'Code and infrastructure not protected from integrity violations.' },
  { id: 'A09', label: 'Logging Failures',           description: 'Insufficient logging and monitoring of security events.' },
  { id: 'A10', label: 'SSRF',                       description: 'Server-Side Request Forgery fetching remote resources unsafely.' },
]

export const SERVICES = [
  'api-gateway', 'auth-service', 'payment-svc',
  'user-db', 'cache-layer', 'ml-pipeline',
  'notification-svc', 'search-engine',
]

export const COLORS = {
  bg:      '#08090d',
  panel:   '#0e1018',
  card:    '#111420',
  border:  '#1c1f2e',
  accent:  '#00e5ff',
  red:     '#ff3b5c',
  orange:  '#ff8c42',
  green:   '#00e676',
  yellow:  '#ffd740',
  purple:  '#b388ff',
  text:    '#e2e8f0',
  muted:   '#64748b',
}

export const SEV_COLOR: Record<string, string> = {
  CRITICAL: COLORS.red,
  HIGH:     COLORS.orange,
  MEDIUM:   COLORS.yellow,
  WARN:     COLORS.yellow,
  INFO:     COLORS.accent,
}
