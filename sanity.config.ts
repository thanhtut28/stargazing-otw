'use client';
/* The Studio, served at /studio. Same project, dataset and documents as before. */
import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { presentationTool } from 'sanity/presentation';
import { structureTool } from 'sanity/structure';
import { unsplashImageAsset } from 'sanity-plugin-asset-source-unsplash';
import { apiVersion, dataset, projectId } from './sanity/env';
import product from './sanity/schemas/product';
import settings from './sanity/schemas/settings';
export default defineConfig({
  basePath: '/studio', projectId, dataset, title: process.env.NEXT_PUBLIC_SANITY_PROJECT_TITLE || 'Stargazing',
  schema: { types: [product, settings] },
  // Settings is a single document: it can't be created twice or duplicated
  document: {
    newDocumentOptions: (prev, { creationContext }) => (creationContext.type === 'global' ? prev.filter((t) => t.templateId !== 'settings') : prev),
    actions: (prev, { schemaType }) => (schemaType === 'settings' ? prev.filter(({ action }) => action !== 'duplicate') : prev),
  },
  plugins: [
    structureTool({ structure: (S) => S.list().title('Content').items([
      S.listItem().title('Settings').icon(settings.icon as never).child(S.editor().id('settings').schemaType('settings').documentId('settings')), S.divider(),
      ...S.documentTypeListItems().filter((i) => i.getId() !== 'settings'),
    ]) }),
    presentationTool({ title: 'Preview', previewUrl: { previewMode: { enable: '/api/draft', disable: '/api/disable-draft' } }, resolve: { locations: { product: { select: { title: 'name', slug: 'slug.current' }, resolve: (d) => ({ locations: [{ title: d?.title || 'Product', href: `/products/${d?.slug}` }, { title: 'Closet', href: '/closet' }] }) }, settings: { message: 'Used on every page', tone: 'caution' } } } }),
    unsplashImageAsset(), visionTool({ defaultApiVersion: apiVersion }),
  ],
});
