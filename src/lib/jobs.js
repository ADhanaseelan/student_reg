import { useEffect, useState } from 'react'
import { API_URL, DEMO } from '../config.js'
import { SAMPLE_JOBS } from '../sampleJobs.js'

// state: 'loading', 'ready' or 'error'
export function useJobs() {
  const [data, setData] = useState(DEMO ? { state: 'ready', jobs: SAMPLE_JOBS } : { state: API_URL ? 'loading' : 'error', jobs: [] })
  useEffect(() => {
    if (DEMO || !API_URL) return
    fetch(API_URL).then((r) => r.json())
      .then((out) => setData(out.ok ? { state: 'ready', jobs: out.jobs } : { state: 'error', jobs: [] }))
      .catch(() => setData({ state: 'error', jobs: [] }))
  }, [])
  return data
}

export function niceDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return y && m && d ? new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : iso
}
