import { createServerFeature } from '@payloadcms/richtext-lexical'

/** Undo / Redo buttons in the editor toolbar (see components/editor/HistoryButtons.tsx). */
export const HistoryButtonsFeature = createServerFeature({
  key: 'csmeHistoryButtons',
  feature: {
    ClientFeature: '/components/editor/HistoryButtons#HistoryButtonsFeatureClient',
  },
})
