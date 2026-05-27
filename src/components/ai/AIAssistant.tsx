import { useState } from 'react'
import { useStore } from '../../hooks/useStore'
import { Panel } from '../dashboard/Shared'

const QUICK = [
  'Summarize top 3 threats right now',
  'Which service is most at risk?',
  'Any OWASP A03 injection activity?',
  'Recommend immediate actions',
  'Auth failure pattern analysis',
  'What should I escalate to my manager?',
]

export function AIAssistant() {
  const { logs } = useStore()
  const [query, setQuery] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)

  const ask = async (q?: string) => {
    const question = q || query
    if (!question.trim()) return
    setLoading(true)
    setAnswer('')
    if (q) setQuery(q)

    const context = logs.slice(0, 12)
      .map(l => `[${l.severity}] [${l.type}] ${l.service}: ${l.message}${l.owasp ? ` (OWASP ${l.owasp.id})` : ''}`)
      .join('\n')

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are an AIOps + AppSec AI assistant. Here are the last 12 production events:\n\n${context}\n\nQuestion: ${question}\n\nAnswer concisely and technically. Be direct and actionable. Max 150 words.`,
          }],
        }),
      })
      const data = await res.json()
      setAnswer(data.content?.find((b: { type: string }) => b.type === 'text')?.text || 'No response.')
    } catch {
      setAnswer('AI assistant temporarily unavailable. Check your network connection.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      <Panel title="◈ Ask the AI Ops Assistant">
        <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 12 }}>
          Ask anything about current production state, security posture, or get recommendations.
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask()}
            placeholder="e.g. What are the top threats right now?"
            style={{
              flex: 1, background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 7, padding: '8px 12px', color: 'var(--text)',
              fontFamily: 'monospace', fontSize: 12, outline: 'none',
            }}
          />
          <button onClick={() => ask()} disabled={loading} style={{
            padding: '8px 16px', background: '#00e5ff18', color: '#00e5ff',
            border: '1px solid #00e5ff44', borderRadius: 7,
            fontFamily: 'monospace', fontWeight: 700, fontSize: 12,
            opacity: loading ? 0.5 : 1,
          }}>{loading ? '…' : 'ASK'}</button>
        </div>

        <div style={{
          background: '#0a0e1a', borderRadius: 8, padding: '14px 16px',
          minHeight: 180, border: '1px solid #00e5ff22',
        }}>
          {loading ? (
            <div style={{ color: 'var(--muted)', fontFamily: 'monospace', fontSize: 12 }}>
              Analyzing production state…
            </div>
          ) : answer ? (
            <div style={{ color: 'var(--text)', fontFamily: 'monospace', fontSize: 12, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {answer}
            </div>
          ) : (
            <div style={{ color: 'var(--muted)', fontFamily: 'monospace', fontSize: 11, opacity: 0.5 }}>
              AI response will appear here…
            </div>
          )}
        </div>

        <div style={{ marginTop: 14 }}>
          <div style={{ color: 'var(--muted)', fontSize: 10, marginBottom: 8, fontFamily: 'monospace', letterSpacing: 1 }}>
            QUICK PROMPTS
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {QUICK.map(q => (
              <button key={q} onClick={() => ask(q)} style={{
                padding: '5px 10px', background: 'var(--card)', color: 'var(--muted)',
                border: '1px solid var(--border)', borderRadius: 5,
                cursor: 'pointer', fontSize: 10, fontFamily: 'monospace',
              }}>{q}</button>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="◈ Live Context (last 12 events)">
        <div style={{ maxHeight: 460, overflowY: 'auto' }}>
          {logs.slice(0, 12).map(log => (
            <div key={log.id} style={{ padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', gap: 6, marginBottom: 3, alignItems: 'center' }}>
                <span style={{
                  background: log.severity === 'CRITICAL' ? '#2a0a10' : '#1f1006',
                  color: log.severity === 'CRITICAL' ? '#ff3b5c' : '#ff8c42',
                  border: `1px solid ${log.severity === 'CRITICAL' ? '#ff3b5c' : '#ff8c42'}44`,
                  borderRadius: 4, padding: '1px 6px', fontSize: 9, fontWeight: 700, fontFamily: 'monospace',
                }}>{log.severity}</span>
                {log.owasp && (
                  <span style={{ color: '#ff3b5c', fontSize: 9, fontFamily: 'monospace', fontWeight: 700 }}>
                    {log.owasp.id}
                  </span>
                )}
                <span style={{ color: 'var(--muted)', fontSize: 10, fontFamily: 'monospace', marginLeft: 'auto' }}>
                  {log.ts.slice(11)}
                </span>
              </div>
              <div style={{ color: 'var(--text)', fontSize: 11 }}>{log.message}</div>
              <div style={{ color: 'var(--accent)', fontSize: 10, fontFamily: 'monospace', marginTop: 2 }}>{log.service}</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
