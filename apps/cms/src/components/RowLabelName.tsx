'use client'

import { useRowLabel } from '@payloadcms/ui'

/** Array row label: the row's "name" (or "title"), so long lists are easy to scan. */
export const RowLabelName = () => {
  const { data, rowNumber } = useRowLabel<{ name?: string; title?: string; label?: string }>()
  const text = data?.name || data?.title || data?.label
  return <span>{text || `Item ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`}</span>
}
