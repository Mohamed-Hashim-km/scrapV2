# Hashim portfolio

Mohamed Hashim KM’s portfolio runs on Next.js and adapts an authorized 3D walkthrough. Models, textures, the profile image and the resume are local. Song previews and artwork stream from Apple Music.

## Run locally

Use Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open [the local walkthrough](http://localhost:3000). Use the menu to explore Projects, Skills, About, Listening, Leadership and Contact. The [Stillframe route](http://localhost:3000/stillframe) shares the same portfolio data.

## Implementation

- `src/app/route.ts` and `src/app/license/route.ts` serve the reference documents from `reference/documents`.
- `next.config.ts` maps the published Next.js runtime URLs to local copies in `public/reference-runtime`.
- Edit the profile in `scripts/profile-content.mjs`, work entries in `scripts/profile-projects.mjs` and songs in `scripts/profile-music.mjs`. Run `npm run sync:reference -- --profile-only` and restart Next.js to refresh the walkthrough and its asset URLs.
- The entrance, plants, server rack and acoustic panels are modeled in `scripts/studio-models.mjs`. The workstation and shared geometry helpers live in `scripts/studio-desk.mjs`. The sync command above embeds these functions through `scripts/profile-scene.mjs`, which also connects the desk to Projects.
- The live walkthrough uses Inter and the theme styles in `public/portfolio-typography.css` and `public/portfolio-theme.css`.
- `reference/urls.txt` lists the original runtime assets. Run `npm run sync:reference` to fetch them again, or add `-- --missing` to fill in missing files. Credits are available at `/license`.
- The TypeScript routes are editable here. The reference walkthrough itself is bundled as published JavaScript because its editable source and source maps were unavailable.

## Verify and build

```sh
npm run lint
npm run typecheck
npm run build
npm start
```
