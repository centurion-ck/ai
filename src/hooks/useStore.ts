import { create } from 'zustand'
import type { LogEvent, ServiceMetric, AuditEntry } from '../types'
import { generateLog, generateMetrics } from '../data/generators'

interface Store {
  logs: LogEvent[]
  metrics: ServiceMetric[]
  approvalQueue: LogEvent[]
  auditTrail: AuditEntry[]
  paused: boolean
  activeTab: string
  selectedLog: LogEvent | null

  addLog: () => void
  refreshMetrics: () => void
  approveLog: (id: string) => void
  dismissLog: (id: string) => void
  setPaused: (v: boolean) => void
  setActiveTab: (t: string) => void
  setSelectedLog: (log: LogEvent | null) => void
  clearLogs: () => void
}

const uid = () => Math.random().toString(36).slice(2, 9)
const now = () => new Date().toISOString().replace('T', ' ').slice(0, 19)

export const useStore = create<Store>((set, get) => ({
  logs: Array.from({ length: 15 }, generateLog),
  metrics: generateMetrics(),
  approvalQueue: [],
  auditTrail: [],
  paused: false,
  activeTab: 'overview',
  selectedLog: null,

  addLog: () => {
    const log = generateLog()
    set(s => ({
      logs: [log, ...s.logs].slice(0, 100),
      approvalQueue: (log.severity === 'CRITICAL' || log.type === 'security')
        ? [log, ...s.approvalQueue].slice(0, 10)
        : s.approvalQueue,
    }))
  },

  refreshMetrics: () => set({ metrics: generateMetrics() }),

  approveLog: (id) => {
    const log = get().logs.find(l => l.id === id) || get().approvalQueue.find(l => l.id === id)
    if (!log) return
    const entry: AuditEntry = {
      id: uid(), ts: now(), action: 'APPROVED', event: log,
      by: 'AI Engine (Human Approved)', note: 'Auto-remediation dispatched.',
    }
    set(s => ({
      approvalQueue: s.approvalQueue.filter(l => l.id !== id),
      auditTrail: [entry, ...s.auditTrail],
      selectedLog: null,
    }))
  },

  dismissLog: (id) => {
    const log = get().logs.find(l => l.id === id) || get().approvalQueue.find(l => l.id === id)
    if (!log) return
    const entry: AuditEntry = {
      id: uid(), ts: now(), action: 'DISMISSED', event: log,
      by: 'Engineer Override', note: 'Manual handling assigned.',
    }
    set(s => ({
      approvalQueue: s.approvalQueue.filter(l => l.id !== id),
      auditTrail: [entry, ...s.auditTrail],
      selectedLog: null,
    }))
  },

  setPaused: (v) => set({ paused: v }),
  setActiveTab: (t) => set({ activeTab: t }),
  setSelectedLog: (log) => set({ selectedLog: log }),
  clearLogs: () => set({ logs: [], approvalQueue: [] }),
}))
