import { useEffect } from 'react'
import { useStore } from './useStore'

export function useLiveEngine() {
  const { paused, addLog, refreshMetrics } = useStore()

  useEffect(() => {
    if (paused) return
    const logInterval = setInterval(addLog, 2500)
    const metricInterval = setInterval(refreshMetrics, 3000)
    return () => {
      clearInterval(logInterval)
      clearInterval(metricInterval)
    }
  }, [paused, addLog, refreshMetrics])
}
