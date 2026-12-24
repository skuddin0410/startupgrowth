'use client'

import { useEffect, useState } from 'react'

/**
 * AI assist is in DEMO: it only runs in a browser where it was switched on with ?ai-demo=on
 * (and off again with ?ai-demo=off). Set AI_ASSIST_FOR_EVERYONE to true to turn it on for all editors.
 */
export const AI_ASSIST_FOR_EVERYONE = true

const KEY = 'csme-ai-assist-demo'

export function aiAssistOn(): boolean {
  if (AI_ASSIST_FOR_EVERYONE) return true
  if (typeof window === 'undefined') return false
  try {
    const p = new URLSearchParams(window.location.search).get('ai-demo')
    if (p === 'on') window.localStorage.setItem(KEY, '1')
    if (p === 'off') window.localStorage.removeItem(KEY)
    return window.localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function turnAiDemoOff() {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

/** False on the server and on first render (no hydration mismatch), then the real value. */
export function useAiAssist(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(aiAssistOn()), [])
  return on
}

/** Ask the server for alt text for a media file (saved onto it; skipped if it already has one). */
export async function requestAlt(api: string, id: string | number, force = false): Promise<string> {
  const r = await fetch(`${api}/ai-assist/alt`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, force }),
  })
  const j = await r.json().catch(() => ({}))
  return r.ok && typeof j.alt === 'string' ? j.alt : ''
}

// Read ?ai-demo=on as soon as the admin loads, before a redirect (e.g. New article → its edit page) drops it.
if (typeof window !== 'undefined') aiAssistOn()
