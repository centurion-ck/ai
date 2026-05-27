# AIOps Command Center — Demo Project

## What This Does
Production AIOps + Security dashboard with:
- **Live log stream** — auto-generates operational + security events
- **OWASP Top 10 detection** — classifies security threats by category
- **AI reasoning** — click any event → Claude analyzes it live
- **Runbook matching** — auto-matches events to remediation playbooks
- **Human-in-the-loop** — approve or dismiss with full audit trail
- **Service health monitor** — real-time CPU, memory, RPS, latency
- **AI assistant** — ask natural language questions about production state

## Setup

### 1. Install dependencies
```bash
cd aiops-demo
npm install
```

### 2. Add your Anthropic API key
Create a `.env` file in the root:
```
VITE_ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Then update the fetch calls in:
- `src/components/ai/AIModal.tsx`
- `src/components/ai/AIAssistant.tsx`

Add this header to both fetch calls:
```js
'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
'anthropic-version': '2023-06-01',
'anthropic-dangerous-direct-browser-calls': 'true',
```

### 3. Run the dev server
```bash
npm run dev
```
Open http://localhost:5173

## Project Structure
```
src/
├── types/          # All TypeScript types
├── data/           # Constants, generators, runbooks
├── hooks/          # Zustand store + live engine
└── components/
    ├── dashboard/  # NavBar, Overview, Shared UI
    ├── security/   # OWASP grid + security feed
    ├── services/   # Service health cards
    ├── audit/      # Audit trail
    └── ai/         # AI modal + AI assistant tab
```

## Demo Flow (for your manager)

1. **Open Overview** → show live log stream with OWASP tags
2. **Click a CRITICAL event** → show AI reasoning modal with runbook
3. **Approve remediation** → show it log to audit trail
4. **Open Security tab** → show OWASP Top 10 breakdown
5. **Open Services tab** → show real-time service health
6. **Open AI Assistant** → type "What should I escalate right now?"
7. **Open Audit Trail** → show every decision is logged

## Build for production
```bash
npm run build
npm run preview
```
