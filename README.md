# Spatial UI Developer Portfolio — Next.js App Router + Three.js

A minimalistic, futuristic **Spatial UI** portfolio rebuilt in **Next.js (App Router + TypeScript)** and **Three.js**, pairing a dark sculpted wireframe topographic landscape with **coarse-grained solid 3D paper-cardstock capsules** and **lively glowing solid loaders / `%` status showers**.

## Highlights

- **Persistent Three.js Wireframe Terrain (`src/components/TerrainCanvas.tsx`):** Lives in the root `layout.tsx` so navigating across routes smoothly pans the camera and illuminates ridge beacons **without reloading the WebGL context**.
- **Coarse-Grained Solid 3D Paper UI (`src/app/globals.css`):** Pressed mineral cardstock surfaces with fractal SVG paper grain, top bevels, debossed input wells, and tactile 3D keycap extrusions.
- **Lively Glowing Solid Loaders & `%` Showers:** Animated 3-bar HUD equalizer & route sync bar, SVG readiness ring gauge, sweeping luminous `%` capability & metric bars, project status showers, and multi-stage transmission loaders.
- **Spatial Command Palette (`Cmd/Ctrl + K`):** Quick-launcher to jump across routes (`1`–`5`), inspect any project, copy email, open/print Resume, or toggle terrain motion.
- **Print-Ready Curriculum Vitae:** Built-in `@media print` stylesheet inside `ResumeModal`.

## Five App Router Routes

1. **`/` & `/about`** — Left-aligned cardstock capsule with animated readiness ring, glowing capability tracks, and compact timeline.
2. **`/projects`** — Project switcher (`←` / `→` buttons, keyboard arrows, and vertical index rail `01`–`04`) with expandable **System Notes**, live status shower, and synchronized terrain camera panning + ridge beacons.
3. **`/products`** — Filterable (`All`, `LIVE`, `OPEN SOURCE`, `BETA`) 2-column grid of product capsules with glowing metric tracks, one-click CLI install copy pills, and solid white `↗` launch buttons.
4. **`/collaborate`** — Centered paper terminal with pill inputs, selectable track tabs, and animated multi-stage transmission loader.
5. **`/vault`** — SHA-256 verified Secret Passphrase Vault (`src/data/vault.ts`) unlocking private gifts, offer codes, or messages.

## Customizing Vault Passphrases

Edit `src/data/vault.ts` and replace the sample SHA-256 hashes with digests of your own secret phrases (kept lowercase & trimmed):

```bash
node -e "console.log(require('crypto').createHash('sha256').update('your-secret-phrase').digest('hex'))"
```

Sample demo passphrases:
- `obsidian-coffee-2026`
- `neural-summit-vip`
- `systems-guild-42`

## Getting Started

```bash
npm run dev
```

Or production build:

```bash
npm run build
npm run start
```
