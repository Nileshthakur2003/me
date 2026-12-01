# Spatial UI Developer Portfolio — Layered Wireframe Terrain & Smoked Glass

A minimalistic, futuristic **Spatial UI** portfolio built with **Vanilla Three.js**, pairing a dark sculpted wireframe topographic landscape with tactile, smoked-glass UI capsules (`border-radius: 28px` / `999px`).

## Highlights & Future-Proof Features

- **Obsidian Monochrome Palette:** `#0b0c0e` to `#141619` void, `#24272c` charcoal stone highlights, `#ffffff` crisp active accents, and `#8e939e` silver-gray labels.
- **Layered Wireframe Terrain (`js/scene/TerrainScene.js` & `js/scene/noise.js`):**
  - Single tilted `PlaneGeometry` sculpted via 2D ridged gradient noise (`fbm2D`).
  - Dark matte obsidian base mesh (`#0d0e11`) + elevation-shaded holographic wireframe overlay (`+0.02` Y offset) + 4 subtle topographic landmark beacons linked to each project.
  - WebGL context-loss & missing-WebGL CSS fallback, `devicePixelRatio` capped at `2`, and `prefers-reduced-motion` support.
- **Spatial Command Palette (`Cmd/Ctrl + K`):** Smoked-glass quick-launcher to jump to any page (`1`–`4`), inspect any project, copy contact email, open Resume, or toggle 3D terrain motion.
- **Print-Ready Curriculum Vitae:** Built-in `@media print` stylesheet inside the Resume capsule (`Print / PDF` button) for clean white-paper PDF exports.
- **Webhook-Ready Collaboration Terminal:** Supports an optional `formEndpoint` in `js/data/collaborate.js` (e.g. Formspree / custom API) with automatic `localStorage` logging and `mailto:` fallback.

## Four-Page Structure (`#/about`, `#/projects`, `#/products`, `#/collaborate`)

1. **About Me (`#/about`)** — Left-aligned smoked-glass capsule with staggered capability dot tracks, compact timeline, and circular action controls.
2. **My Projects (`#/projects`)** — Project switcher (`←` / `→` buttons, keyboard arrows, and right vertical index rail `01`–`04`) with expandable **System Notes** and synchronized terrain camera panning + ridge beacons.
3. **My Products (`#/products`)** — Filterable (`All`, `LIVE`, `OPEN SOURCE`, `BETA`) 2-column grid of product capsules with metric tracks, one-click CLI install copy pills, and solid white `↗` launch buttons.
4. **Collaborate (`#/collaborate`)** — Centered smoked-glass terminal with pill inputs, selectable track tabs, and `Transmission logged // 200 OK` confirmation.

## Running Locally

```bash
npx serve .
```

## Customizing Content

Edit the structured ES data modules in `js/data/`:
- `js/data/about.js`
- `js/data/projects.js`
- `js/data/products.js`
- `js/data/collaborate.js`
