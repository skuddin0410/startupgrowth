'use client'
/**
 * Undo, Redo, bulleted list and numbered list buttons at the start of the editor toolbar
 * (article text and Summary).
 *
 * The editor already keeps an undo history (Ctrl/Cmd+Z, Ctrl+Y or Cmd+Shift+Z); these buttons send the
 * same commands, so people who don't know the shortcuts can step back after a mistake.
 * Nothing is stored: this only adds two toolbar buttons.
 */
import { createClientFeature } from '@payloadcms/richtext-lexical/client'
import { $isRangeSelection, REDO_COMMAND, UNDO_COMMAND, type BaseSelection } from '@payloadcms/richtext-lexical/lexical'
import { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND, ListNode, REMOVE_LIST_COMMAND } from '@payloadcms/richtext-lexical/lexical/list'
import { $getNearestNodeOfType } from '@payloadcms/richtext-lexical/lexical/utils'
import React from 'react'

/** 'bullet' or 'number' when the cursor is inside a list of that kind. */
const listTypeAt = (selection: BaseSelection | null | undefined): string | null => {
  if (!selection || !$isRangeSelection(selection)) return null
  const list = $getNearestNodeOfType(selection.anchor.getNode(), ListNode)
  return list ? list.getListType() : null
}

const ListIcon = ({ numbered }: { numbered?: boolean }) => (
  <span className="csme-hist" aria-hidden="true">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M10 6h10M10 12h10M10 18h10" />
      {numbered ? (
        <path d="M4 5h1.5v4M3.5 9h3M3.5 14.5a1.3 1.3 0 0 1 2.5.4c0 .9-2.5 1.8-2.5 3.1h2.6" strokeWidth="1.5" />
      ) : (
        <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth="3" />
      )}
    </svg>
    <span className="csme-hist__label">{numbered ? '1, 2, 3' : 'List'}</span>
  </span>
)
const BulletIcon = () => <ListIcon />
const NumberIcon = () => <ListIcon numbered />

const Arrow = ({ redo }: { redo?: boolean }) => (
  <span className="csme-hist" aria-hidden="true">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={redo ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
    </svg>
    <span className="csme-hist__label">{redo ? 'Redo' : 'Undo'}</span>
  </span>
)

const UndoIcon = () => <Arrow />
const RedoIcon = () => <Arrow redo />

export const HistoryButtonsFeatureClient = createClientFeature({
  toolbarFixed: {
    groups: [
      {
        type: 'buttons',
        key: 'csmeHistory',
        order: 1,
        items: [
          {
            key: 'csmeUndo',
            label: 'Undo (Ctrl+Z)',
            order: 1,
            ChildComponent: UndoIcon,
            onSelect: ({ editor }) => {
              editor.dispatchCommand(UNDO_COMMAND, undefined)
            },
          },
          {
            key: 'csmeRedo',
            label: 'Redo (Ctrl+Y)',
            order: 2,
            ChildComponent: RedoIcon,
            onSelect: ({ editor }) => {
              editor.dispatchCommand(REDO_COMMAND, undefined)
            },
          },
        ],
      },
      {
        // Select lines and click: they become a bulleted or numbered list. Click again to undo the list.
        type: 'buttons',
        key: 'csmeLists',
        order: 2,
        items: [
          {
            key: 'csmeBullets',
            label: 'Bulleted list',
            order: 1,
            ChildComponent: BulletIcon,
            isActive: ({ selection }) => listTypeAt(selection) === 'bullet',
            onSelect: ({ editor, isActive }) => {
              editor.dispatchCommand(isActive ? REMOVE_LIST_COMMAND : INSERT_UNORDERED_LIST_COMMAND, undefined)
            },
          },
          {
            key: 'csmeNumbers',
            label: 'Numbered list',
            order: 2,
            ChildComponent: NumberIcon,
            isActive: ({ selection }) => listTypeAt(selection) === 'number',
            onSelect: ({ editor, isActive }) => {
              editor.dispatchCommand(isActive ? REMOVE_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND, undefined)
            },
          },
        ],
      },
    ],
  },
})
