import { ColorWheelIcon } from '@sanity/icons/ColorWheel';
import { ExpandIcon } from '@sanity/icons/Expand';
import { defineArrayMember, defineField, defineType } from 'sanity';
const look = (name: string, title: string, type: 'string' | 'boolean', description: string, extra = {}) => defineField({ name, title, type, description, group: 'look', ...extra } as never);

// Same names and types as the original site, so every existing product opens unchanged.
// The "Page look" tab is new and optional: leave it empty and the site uses its built-in choice.
export default defineType({
  name: 'product', title: 'Product', type: 'document',
  groups: [{ name: 'shop', title: 'Product', default: true }, { name: 'photos', title: 'Photos' }, { name: 'look', title: 'Page look' }],
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', group: 'shop', validation: (r) => r.required() }),
    defineField({ name: 'itemType', title: 'Item Type', type: 'string', group: 'shop', description: 'For example: T-shirt, Jacket, Pant. Also decides the closet filter.', validation: (r) => r.required() }),
    defineField({ name: 'releaseDate', title: 'Release Date', type: 'date', group: 'shop', options: { dateFormat: 'DD-MMMM-YYYY' }, validation: (r) => r.required() }),
    defineField({ name: 'description', title: 'Description', type: 'text', group: 'shop', description: 'Each sentence becomes its own line on the page.' }),
    defineField({ name: 'disclaimer', title: 'Disclaimer', type: 'text', group: 'shop' }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', group: 'shop', options: { source: 'name', maxLength: 96, isUnique: (v, c) => c.defaultIsUnique(v, c) }, validation: (r) => r.required() }),
    defineField({ name: 'price', title: 'Price', type: 'number', group: 'shop', description: 'In kyat', validation: (r) => r.required().integer().positive() }),
    defineField({ name: 'soldout', title: 'Sold Out', type: 'boolean', group: 'shop', initialValue: false }),
    defineField({
      name: 'variants', title: 'Variants', type: 'array', group: 'shop', validation: (r) => r.required(),
      of: [defineArrayMember({
        type: 'object', icon: ColorWheelIcon,
        fields: [
          defineField({ name: 'color', title: 'Color', type: 'string', validation: (r) => r.required() }),
          defineField({ name: 'sizes', title: 'Sizes', type: 'array', of: [defineArrayMember({
            type: 'object', icon: ExpandIcon,
            fields: [
              defineField({ name: 'size', title: 'Size', type: 'string', options: { list: [{ title: 'Medium', value: 'M' }, { title: 'Large', value: 'L' }, { title: 'Extra Large', value: 'XL' }], layout: 'radio' }, validation: (r) => r.required() }),
              defineField({ name: 'stock', title: 'In stock', type: 'boolean', initialValue: true }),
            ],
            preview: { select: { title: 'size', stock: 'stock' }, prepare: ({ title, stock }) => ({ title, subtitle: stock ? 'In stock' : 'Out of stock' }) },
          })] }),
        ],
      })],
    }),
    defineField({ name: 'featuredImage', title: 'Featured Image', type: 'image', group: 'photos', description: 'The small picture in the closet list, and the large one on soda pages', validation: (r) => r.required() }),
    defineField({ name: 'pictures', title: 'Pictures', type: 'array', group: 'photos', of: [defineArrayMember({ type: 'image', options: { hotspot: true } })], validation: (r) => r.required() }),
    defineField({ name: 'sizeChart', title: 'Size Chart', type: 'image', group: 'photos', options: { hotspot: true } }),
    look('line', 'Short line', 'string', 'One sentence beside the garment.', { validation: (r: { max: (n: number) => unknown }) => r.max(110) }),
    look('look', 'World', 'string', 'Background, layout and gallery of this product’s page.', { options: { list: [{ title: 'Static (TV snow)', value: 'static' }, { title: 'Concrete (rain, red name)', value: 'thirteen' }, { title: 'Club (long exposure)', value: 'club' }, { title: 'Flash (fisheye circles)', value: 'flash' }, { title: 'Soda (label and white studio)', value: 'soda' }, { title: 'Layers (three greys)', value: 'layers' }, { title: 'Fire (forest, embers)', value: 'fire' }] } }),
    look('lookColor', 'Label colour', 'string', 'Soda only. A hex colour such as #078446.', { hidden: ({ document }: { document?: { look?: string } }) => !!document?.look && document.look !== 'soda', validation: (r: { regex: (x: RegExp, o: object) => unknown }) => r.regex(/^#[0-9a-fA-F]{6}$/, { name: 'hex colour' }) }),
    look('openOnBack', 'Turn to the back on opening', 'boolean', 'For pieces whose main print is on the back.'),
  ],
  orderings: [{ title: 'Newest drop', name: 'new', by: [{ field: 'releaseDate', direction: 'desc' }] }],
  preview: { select: { title: 'name', variants: 'variants', media: 'featuredImage', soldout: 'soldout' }, prepare: ({ title, variants, media, soldout }) => ({ title, media, subtitle: [soldout && 'Sold out', ...(variants || []).map((v: { color?: string }) => v.color)].filter(Boolean).join(', ') }) },
});
