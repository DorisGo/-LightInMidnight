import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import {
  createTrace,
  applyTraceUpdate,
  loadTraces,
  saveTraces,
  isToday,
  toggleSpanSession,
  setSpanStatus,
} from '../models/trace'

import { createDemoTraces, DEMO_MODE_KEY, demoRequested, loadDemoTraces, saveDemoTraces } from '../lab/demoTraces'

const TraceContext = createContext(null)

export function TraceProvider({ children }) {
  const [personalTraces, setPersonalTraces] = useState(loadTraces)
  const [demoTraces, setDemoTraces] = useState(loadDemoTraces)
  const [isDemo, setIsDemo] = useState(demoRequested)
  const traces = isDemo ? demoTraces : personalTraces
  const setTraces = isDemo ? setDemoTraces : setPersonalTraces

  useEffect(() => {
    saveTraces(personalTraces)
  }, [personalTraces])

  useEffect(() => {
    if (isDemo) saveDemoTraces(demoTraces)
  }, [demoTraces, isDemo])

  useEffect(() => {
    try { sessionStorage.setItem(DEMO_MODE_KEY, isDemo ? '1' : '0') } catch { /* Memory-only mode. */ }
  }, [isDemo])

  const setDemoMode = useCallback((enabled) => {
    setIsDemo(enabled)
    try { sessionStorage.setItem(DEMO_MODE_KEY, enabled ? '1' : '0') } catch { /* Memory-only mode. */ }
    const url = new URL(window.location.href)
    if (url.searchParams.has('demo')) {
      url.searchParams.delete('demo')
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
    }
  }, [])

  const regenerateDemo = useCallback(() => setDemoTraces(createDemoTraces()), [])

  const addTrace = useCallback((input) => {
    const trace = createTrace(input)
    setTraces((prev) => [...prev, trace])
    return trace
  }, [setTraces])

  const updateTrace = useCallback((id, input) => {
    setTraces((prev) =>
      prev.map((trace) => (trace.id === id ? applyTraceUpdate(trace, input) : trace)),
    )
  }, [setTraces])

  const deleteTrace = useCallback((id) => {
    setTraces((prev) => prev.filter((trace) => trace.id !== id))
  }, [setTraces])

  const toggleSession = useCallback((id, dayKey) => {
    setTraces((prev) =>
      prev.map((trace) => (trace.id === id ? toggleSpanSession(trace, dayKey) : trace)),
    )
  }, [setTraces])

  const changeSpanStatus = useCallback((id, status, on) => {
    setTraces((prev) =>
      prev.map((trace) => (trace.id === id ? setSpanStatus(trace, status, on) : trace)),
    )
  }, [setTraces])

  const todayTraces = traces
    .filter(isToday)
    .sort((a, b) => b.recordedAt - a.recordedAt)

  return (
    <TraceContext.Provider value={{
        traces,
        isDemo,
        setDemoMode,
        regenerateDemo,
        todayTraces,
        addTrace,
        updateTrace,
        deleteTrace,
        toggleSession,
        changeSpanStatus,
      }}>
      {children}
    </TraceContext.Provider>
  )
}

export function useTraces() {
  const ctx = useContext(TraceContext)
  if (!ctx) throw new Error('useTraces must be used within TraceProvider')
  return ctx
}
