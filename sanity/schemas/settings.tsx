import { CogIcon } from '@sanity/icons/Cog';
import { defineArrayMember, defineField, defineType, type ObjectInputProps } from 'sanity';
const image = (name: string, title: string, description: string) => defineField({ name, title, description, type: 'image', options: { hotspot: true }, validation: (r) => r.required() });
const images = (name: string, title: string, description: string) => defineField({ name, title, description, type: 'array', of: [defineArrayMember({ type: 'image', options: { hotspot: true } })], validation: (r) => r.required() });
function OgInput(props: ObjectInputProps) { const title = (props.value as { title?: string } | undefined)?.title || ''; return <div style={{ display: 'grid', gap: 16 }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/api/og?title=${encodeURIComponent(title)}`} alt="Social preview" style={{ width: '100%', aspectRatio: '1200/630' }} />{props.renderDefault(props)}</div>; }
export default defineType({
  name: 'settings', title: 'Settings', type: 'document', icon: CogIcon, preview: { select: { title: 'title' } },
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', description: 'The name of the site in browser tabs and search results.', initialValue: 'Stargazing', validation: (r) => r.required() }),
    defineField({ name: 'description', title: 'Description', type: 'array', description: 'One or two sentences for search results.', validation: (r) => r.max(155).required(), of: [defineArrayMember({ type: 'block', options: {}, styles: [], lists: [], marks: { decorators: [], annotations: [{ type: 'object', name: 'link', fields: [defineField({ type: 'string', name: 'href', title: 'URL', validation: (r) => r.required() })] }] } })] }),
    images('featuredImages', 'Featured Images', 'Used by the previous site. Not shown in the new design.'),
    defineField({ name: 'heroVideo', title: 'Hero Video', type: 'file', description: 'Used by the previous site. Not shown in the new design.' }),
    images('partnersImages', 'Partners Images', 'Shop logos under “Try it on at”. White on transparent works best.'),
    image('aboutImage', 'About Image', 'The full-screen photo on the About page.'),
    defineField({ name: 'ogImage', title: 'Open Graph Image', type: 'object', description: 'The card shown when someone shares the site.', components: { input: OgInput as never }, fields: [defineField({ name: 'title', title: 'Title', type: 'string', initialValue: 'Stargazing' })] }),
  ],
});
