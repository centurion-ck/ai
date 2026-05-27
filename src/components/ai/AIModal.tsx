import { useState, useEffect } from 'react'
import { useStore } from '../../hooks/useStore'
import { getRunbook, getRCA } from '../../data/generators'
import { SevBadge, TypeBadge, OWASPTag, ConfBar } from '../dashboard/Shared'

export function AIModal() {
  const { selectedLog, setSelectedLog, approveLog, dismissLog } = useStore()
  const [approved, setApproved] = useState(false)
  const [aiReasoning, setAiReasoning] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!selectedLog) { setApproved(false); setAiReasoning(''); return }
    setApproved(false)
    setLoading(true)
    setAiReasoning('')

    const prompt = `You are an AIOps + Security AI engine. Analyze this production event:

Service: ${selectedLog.service}
Severity: ${selectedLog.severity}
Type: ${selectedLog.type}
Message: ${selectedLog.message}
${selectedLog.owasp ? `OWASP: ${selectedLog.owasp.id} — ${selectedLog.owasp.label}` : ''}
Confidence: ${selectedLog.confidence}%

Provide in exactly this format:
ROOT CAUSE: (2 sentences)
RISK: (1 sentence on impact)  
BLAST RADIUS: (what else could be affected)
ACTION: (single most important action to take now)`

    fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
      .then(r => r.json())
      .then(d => setAiReasoning(d.content?.find((b: { type: string }) => b.type === 'text')?.text || getRCA(selectedLog)))
      .catch(() => setAiReasoning(getRCA(selectedLog)))
      .finally(() => setLoading(false))
  }, [selectedLog?.id])

  if (!selectedLog) return null

  const runbook = getRunbook(selectedLog)

  const handleApprove = () => {
    setApproved(true)
    approveLog(selectedLog.id)
  }
  const handleDismiss = () => {
    dismissLog(selectedLog.id)
    setSelectedLog(null)
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) setSelectedLog(null) }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
        zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div style={{
        background: 'var(--panel)', border: '1px solid #00e5ff44',
        borderRadius: 14, width: 'min(740px,95vw)',
        maxHeight: '88vh', overflowY: 'auto', padding: 26,
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <div>
            <div style={{ color: 'var(--accent)', fontFamily: 'monospace', fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>
              AI DECISION ENGINE — REASONING PANEL
            </div>
            <div style={{ color: 'var(--text)', fontSize: 15, fontWeight: 600, marginBottom: 8 }}>
              {selectedLog.message}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <SevBadge sev={selectedLog.severity} />
              <TypeBadge type={selectedLog.type} />
              {selectedLog.owasp && <OWASPTag id={selectedLog.owasp.id} />}
              <span style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace' }}>
                {selectedLog.ts} · {selectedLog.service}
              </span>
            </div>
          </div>
          <button onClick={() => setSelectedLog(null)} style={{
            background: 'none', border: 'none', color: 'var(--muted)', fontSize: 20,
          }}>✕</button>
        </div>

        {/* Confidence */}
        <div style={{ background: 'var(--card)', borderRadius: 8, padding: '12px 14px', marginBottom: 16, border: '1px solid var(--border)' }}>
          <ConfBar value={selectedLog.confidence} />
        </div>

        {/* AI Reasoning */}
        <div style={{ background: '#0a0e1a', borderRadius: 8, padding: '14px 16px', marginBottom: 16, border: '1px solid #00e5ff22', minHeight: 110 }}>
          <div style={{ color: 'var(--accent)', fontSize: 10, fontFamily: 'monospace', letterSpacing: 2, marginBottom: 10 }}>◈ AI REASONING</div>
          {loading ? (
            <div style={{ color: 'var(--muted)', fontFamily: 'monospace', fontSize: 12 }}>Analyzing event pattern…</div>
          ) : (
            <div style={{ color: 'var(--text)', fontSize: 12, lineHeight: 1.8, fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
              {aiReasoning}
            </div>
          )}
        </div>

        {/* OWASP detail */}
        {selectedLog.owasp && (
          <div style={{ background: '#ff3b5c0a', borderRadius: 8, padding: '12px 14px', marginBottom: 16, border: '1px solid #ff3b5c33' }}>
            <div style={{ color: '#ff3b5c', fontSize: 10, fontFamily: 'monospace', letterSpacing: 2, marginBottom: 6 }}>
              🛡 OWASP {selectedLog.owasp.id} — {selectedLog.owasp.label.toUpperCase()}
            </div>
            <div style={{ color: 'var(--text)', fontSize: 12 }}>{selectedLog.owasp.description}</div>
          </div>
        )}

        {/* Runbook */}
        <div style={{ background: 'var(--card)', borderRadius: 8, padding: '14px 16px', marginBottom: 18, border: '1px solid var(--border)' }}>
          <div style={{ color: '#ffd740', fontSize: 10, fontFamily: 'monospace', letterSpacing: 2, marginBottom: 10 }}>
            📋 MATCHED RUNBOOK: {runbook.title.toUpperCase()}
          </div>
          {runbook.steps.map(s => (
            <div key={s.step} style={{ display: 'flex', gap: 10, marginBottom: 7 }}>
              <span style={{ color: 'var(--accent)', fontFamily: 'monospace', fontSize: 11, fontWeight: 700, minWidth: 22 }}>
                {String(s.step).padStart(2, '0')}
              </span>
              <span style={{ color: 'var(--text)', fontSize: 12 }}>{s.action}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        {!approved ? (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button onClick={handleApprove} style={{
              flex: 1, minWidth: 160, padding: '10px 20px',
              background: '#00e67618', color: '#00e676',
              border: '1px solid #00e676', borderRadius: 8,
              fontFamily: 'monospace', fontWeight: 700, fontSize: 12, letterSpacing: 1,
            }}>✓ APPROVE AUTO-REMEDIATION</button>
            <button onClick={handleDismiss} style={{
              flex: 1, minWidth: 160, padding: '10px 20px',
              background: '#ff3b5c12', color: '#ff3b5c',
              border: '1px solid #ff3b5c44', borderRadius: 8,
              fontFamily: 'monospace', fontWeight: 700, fontSize: 12, letterSpacing: 1,
            }}>✗ DISMISS / MANUAL HANDLE</button>
            <button onClick={() => setSelectedLog(null)} style={{
              padding: '10px 20px', background: 'none', color: 'var(--muted)',
              border: '1px solid var(--border)', borderRadius: 8,
              fontFamily: 'monospace', fontSize: 12,
            }}>CLOSE</button>
          </div>
        ) : (
          <div style={{ padding: '12px 16px', background: '#00e67612', border: '1px solid #00e67633', borderRadius: 8, color: '#00e676', fontFamily: 'monospace', fontSize: 12 }}>
            ✓ Remediation approved. Action dispatched. Logged to audit trail.
          </div>
        )}
      </div>
    </div>
  )
}
