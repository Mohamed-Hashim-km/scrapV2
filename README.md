# Hashim portfolio

This authorized reproduction serves the published portfolio through a local Next.js App Router project. It uses the original rendered documents, compiled walkthrough, styles, font files, 3D models, textures, photographs, and records. All gallery resources are served locally.

## Run locally

Use Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open [the local walkthrough](http://localhost:3000). Enter through the door or use the menu to move between Web work, Photography, About, Listening, Paradiso, and Contact. The earlier Stillframe implementation remains available at [the Stillframe route](http://localhost:3000/stillframe).

## Implementation

- `src/app/route.ts` and `src/app/license/route.ts` serve the reference documents from `reference/documents`.
- `next.config.ts` maps the published Next.js runtime URLs to local copies in `public/reference-runtime`.
- `reference/urls.txt` lists the files used by the reproduction. Run `npm run sync:reference` to fetch the published paths again, or add `-- --missing` to fill in missing files. The portrait and share preview are local customizations.
- `scripts/sync-reference.mjs` disables analytics, guards vibration until the first user gesture, and quiets repeated SVG gradient diagnostics while preserving the reference’s rendered colors. Original attribution and the photo license remain accessible at `/license`.
- The TypeScript routes are editable here. The reference walkthrough itself is bundled as published JavaScript because its editable source and source maps were unavailable.

## Verify and build

```sh
npm run lint
npm run typecheck
npm run build
npm start
```
