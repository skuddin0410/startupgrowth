import { createServerFeature } from '@payloadcms/richtext-lexical'

/** AI assist in the article editor: tidy pasted text, alt text for new images (components/editor/AiTidy.tsx). */
export const AiTidyFeature = createServerFeature({
  key: 'aiTidy',
  feature: {
    ClientFeature: '/components/editor/AiTidy#AiTidyFeatureClient',
  },
})
