# Stargazing

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

- `content/pieces.ts` short line, page address and look for each piece. Prices, photos, stock and long text come from the Sanity CMS.
- `stage/` the 3D: `night` (home), `rail` (closet), `piece` (product), `street` (about). `wardrobe.js` holds every garment's print.
- `components/vibes/` the seven product-page looks: background, gallery, styles.
- `tools/bake-garments.mjs` cuts and drapes the garments. Run `npm run bake` after changing a pattern.
- A product added in the CMS appears by itself as a plain tee with the star, until it gets a print in `wardrobe.js` and a look in `pieces.ts`.

## CMS
The Studio is at `/studio`, on the same Sanity project and documents as the original site. Nothing was migrated.
- Products have a new optional **Page look** tab: short line, world, label colour, open on the back.
- Logins are allowed from `www.stargazingotw.online` and `localhost:3000`. Add any other address under CORS origins at sanity.io/manage.
- Published changes appear within a minute. For instant updates, set `SANITY_REVALIDATE_SECRET` and create the webhook described in `app/api/revalidate/route.ts`.
- Draft preview needs `SANITY_API_READ_TOKEN`. See `.env.example`.
- If Sanity can't be reached, the site uses `content/snapshot.json`.
