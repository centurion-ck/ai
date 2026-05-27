import './index.css'
import { useLiveEngine } from './hooks/useLiveEngine'
import { useStore } from './hooks/useStore'
import { NavBar } from './components/dashboard/NavBar'
import { Overview } from './components/dashboard/Overview'
import { Security } from './components/security/Security'
import { Services } from './components/services/Services'
import { AuditTrail } from './components/audit/AuditTrail'
import { AIAssistant } from './components/ai/AIAssistant'
import { AIModal } from './components/ai/AIModal'

export default function App() {
  useLiveEngine()
  const { activeTab } = useStore()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <NavBar />
      <div style={{ padding: '20px 24px', maxWidth: 1600, margin: '0 auto' }}>
        {activeTab === 'overview'      && <Overview />}
        {activeTab === 'security'      && <Security />}
        {activeTab === 'services'      && <Services />}
        {activeTab === 'audit'         && <AuditTrail />}
        {activeTab === 'ai-assistant'  && <AIAssistant />}
      </div>
      <AIModal />
    </div>
  )
}
