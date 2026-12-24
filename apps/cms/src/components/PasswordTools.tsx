'use client'

import { useForm, useFormFields } from '@payloadcms/ui'
import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { passwordChecks, suggestPassword } from '../admin/passwordPolicy'

/**
 * Under the New Password / Confirm Password boxes on a user: "Show passwords", "Suggest a strong
 * password" (fills both boxes) with a Copy button, and a live checklist of the password rules.
 * Payload draws the password boxes itself, so this panel is placed right after them in the page and
 * only appears while they are open (new user, or after "Change Password").
 */
const HOST = 'csme-pw-host'

export const PasswordTools = () => {
  const { dispatchFields, setModified } = useForm()
  const pw = (useFormFields(([fields]) => fields?.password?.value) as string | undefined) || ''
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)
  const [suggested, setSuggested] = useState('')
  const [copied, setCopied] = useState(false)

  // Find the password boxes (they appear and disappear with "Change Password") and sit right after them.
  useEffect(() => {
    const place = () => {
      const confirm = document.getElementById('field-confirm-password')
      const existing = document.getElementById(HOST)
      if (!confirm) {
        if (existing) existing.remove()
        setHost(null)
        return
      }
      if (existing && existing.isConnected) {
        setHost(existing)
        return
      }
      const block = (confirm.closest('[class*="__changing-password"]') as HTMLElement | null) || (confirm.closest('.field-type') as HTMLElement | null) || confirm.parentElement
      if (!block?.parentElement) return
      const el = document.createElement('div')
      el.id = HOST
      block.insertAdjacentElement('afterend', el)
      setHost(el)
    }
    place()
    const mo = new MutationObserver(place)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      mo.disconnect()
      document.getElementById(HOST)?.remove()
    }
  }, [])

  // Show / hide the typed passwords (both boxes).
  useEffect(() => {
    for (const id of ['field-password', 'field-confirm-password']) {
      const input = document.getElementById(id) as HTMLInputElement | null
      if (input) input.type = shown ? 'text' : 'password'
    }
  }, [shown, host])

  const fill = () => {
    const next = suggestPassword()
    for (const path of ['password', 'confirm-password']) {
      dispatchFields({ type: 'UPDATE', path, value: next, valid: true } as never)
    }
    setModified(true)
    setSuggested(next)
    setShown(true)
    setCopied(false)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(suggested || pw)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setShown(true)
    }
  }

  if (!host) return null
  const checks = passwordChecks(pw)
  const allOk = pw.length > 0 && checks.every((c) => c.ok)

  return createPortal(
    <div className="csme-pw">
      <div className="csme-pw__row">
        <button type="button" className="csme-pw__btn" onClick={() => setShown((s) => !s)} aria-pressed={shown}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            {shown ? <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.1A9.8 9.8 0 0112 5c5 0 9 4.5 10 7a12.4 12.4 0 01-3.1 4.2M6.6 6.6A12.3 12.3 0 002 12c1 2.5 5 7 10 7a9.9 9.9 0 004.3-1" /> : <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12zM12 9a3 3 0 110 6 3 3 0 010-6z" />}
          </svg>
          {shown ? 'Hide passwords' : 'Show passwords'}
        </button>
        <button type="button" className="csme-pw__btn csme-pw__btn--primary" onClick={fill}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 8.3l5-.7z" />
          </svg>
          Suggest a strong password
        </button>
        {pw ? (
          <button type="button" className="csme-pw__btn" onClick={copy}>
            {copied ? 'Copied ✓' : 'Copy password'}
          </button>
        ) : null}
      </div>
      {suggested && suggested === pw ? (
        <p className="csme-pw__note">
          A strong password is filled in both boxes. Copy it and give it to the person securely (not by plain email), then click Save. They can change it after logging in.
        </p>
      ) : null}
      <ul className="csme-pw__checks" aria-live="polite" aria-label="Password rules">
        {checks.map((c) => (
          <li key={c.label} className={c.ok ? 'is-ok' : ''}>
            <span aria-hidden>{c.ok ? '✓' : '•'}</span>
            {c.label}
            {c.ok ? <span className="csme-sr"> (met)</span> : null}
          </li>
        ))}
      </ul>
      {allOk ? <p className="csme-pw__good">Strong password.</p> : null}
    </div>,
    host,
  )
}

export default PasswordTools
