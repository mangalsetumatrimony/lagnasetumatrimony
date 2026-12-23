# Marriage Biodata Maker

A clean, scalable multi-step Marriage Biodata builder supporting **English, Hindi, and Gujarati** with shareable public links.

## Why Single-Page Steps (with Hash Routing) instead of separate `.html` files?
- **No full-page reloads** when moving Next/Back between steps (faster & smoother on mobile).
- **Photos stay intact** in memory + **IndexedDB** persistence across reloads (separate `.html` pages would drop in-memory base64 images on every navigation).
- **Shared URLs (`#lang`, `#step-1` .. `#step-6`, `#preview`)** still let the browser Back/Forward buttons work like separate pages.
- **No duplicate HTML/CSS boilerplate** across 7–8 HTML files.
- **Works everywhere** (double-clicking `index.html` via `file://` as well as any HTTP server / Vercel / Netlify / GitHub Pages) because scripts use `defer` classic modules under `window.Bio` instead of ES modules (which CORS blocks on `file://`).

## Folder Structure

```text
Marriage Biodata Project/
├── index.html                 # App shell, stylesheets, and script loader
├── css/
│   ├── base.css               # Design tokens (:root), reset, background, buttons, dialogs
│   ├── form.css               # Wizard steps, inputs, photo slots, height dropdown, wheel picker
│   └── biodata.css            # Preview & shared biodata page, hero, grid, family cards, gallery
└── js/
    ├── config.js              # Supabase config, storage keys, image quality, height list
    ├── schema.js              # Form steps & fields definition
    ├── utils.js               # DOM helpers, escaping, clipboard copy, image compression
    ├── store.js               # State + localStorage (text) + IndexedDB (photos)
    ├── i18n.js                # English / Hindi / Gujarati translations
    ├── services/
    │   └── api.js             # Supabase publish & public fetch service
    ├── components/
    │   ├── particles.js       # Floating canvas background particles
    │   ├── picker.js          # Date / time wheel picker modal
    │   └── gallery.js         # Gallery slider, hero crossfade, zoom & grid modal
    ├── views/
    │   ├── language.js        # Language selection screen
    │   ├── step-form.js       # Step 1–6 form renderer & validator
    │   └── biodata.js         # Preview & shared public biodata view
    └── app.js                 # Main controller, hash routing, event delegation
```

## Supabase Setup (for Publish / Unpublish / Public Share Link)
Open [`js/config.js`](js/config.js) and set:
- `SB_URL` — your Supabase project URL
- `SB_KEY` — your Supabase anon/public key
- `STORAGE_BUCKET` — bucket name (default: `'biodata'`)

To allow **Unpublish** (`DELETE`), make sure your Supabase Storage bucket policy permits `DELETE` (ideally scoped with an owner/edit token before opening to the public).
