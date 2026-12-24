import { createServerFeature } from '@payloadcms/richtext-lexical'

/** Adds a drag handle to images in the article editor (see components/editor/ImageResize.tsx). */
export const ImageResizeFeature = createServerFeature({
  key: 'imageResize',
  feature: {
    ClientFeature: '/components/editor/ImageResize#ImageResizeFeatureClient',
  },
})
