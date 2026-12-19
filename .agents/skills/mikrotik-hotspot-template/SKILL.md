---
name: mikrotik-hotspot-template
description: Guide for working on this MikroTik Hotspot template repository (Vite + Tailwind CSS v4 + offline ID/EN i18n + Filament-style Light/Dark/System theme + Hotspot Studio simulator + asset optimizer). Use when editing hotspot pages, styles, mock variables, scripts, or optimizing logos/backgrounds for RouterOS.
---

# MikroTik Hotspot Template Skill (Vite + Tailwind CSS v4 + Studio)

> **Don't want Node.js / Vite / `src/` → `dist/`?** Use the companion skill **`mikrotik-hotspot-guide`** instead (plain HTML/CSS/JS in a single folder).

## Beginner-Friendly Workflow Rules (WAJIB)

When helping a beginner use this repo's tools, keep explanations simple and jargon-free:
1. **Always explain the simple flow:**
   ```text
   Edit di src/  ──►  Preview di Studio (npm run dev)  ──►  Compile (npm run build)  ──►  Upload isi dist/ ke Winbox
   ```
   - **`src/`** = tempat edit (kode sumber, teks, warna, logo).
   - **`dist/`** = hasil jadi (otomatis dibuat oleh `npm run build`, **jangan edit manual**).
2. **Avoid confusing terms** like *"figura"*, *"bundling"*, or *"hash busting"* — use plain words (e.g. *Datar tanpa kotak pembungkus* vs *Model Kartu dalam kotak rapi*).
3. **Never ask confusing folder questions** — inside this repo, always edit `src/`, verify in Studio, and run `npm run build`.
4. **Always end finished tasks with 2 clear actions:** how to preview (`npm run dev` / `npm run preview`) and how to upload (`dist/` → Winbox `Files` → **HTML Directory Override**).

## Repository Structure

```
mikrotik-hotspot-template/
├── src/                         # SOURCE ONLY — compiled/copied to dist/
│   ├── css/input.css            # Tailwind CSS v4 entry (@import "tailwindcss"; + @custom-variant dark)
│   ├── js/
│   │   ├── hotspot-ui.js        # Offline ID/EN i18n (default: id) + Light/Dark/System switcher (default: system)
│   │   └── alpine-3.14.8/       # Local Alpine.js (NO external CDN allowed)
│   ├── img/favicon-150x150.png  # Optimized login logo (generated via npm run assets)
│   ├── xml/                     # WISPr XML templates (must remain intact)
│   ├── favicon.ico              # Multi-size 16/32/48px ICO (generated via npm run assets)
│   ├── login.html               # Main captive portal login (Voucher/Member tabs, trial, CHAP/PAP)
│   ├── alogin.html              # Post-login redirect + status popup trigger
│   ├── status.html              # Active session dashboard (IP, bytes, uptime, logout)
│   ├── logout.html              # Post-logout session summary
│   ├── error.html               # General hotspot error page
│   ├── radvert.html             # Advertisement redirect page
│   ├── redirect.html            # Internal RouterOS HTTP redirect (keep minimal)
│   ├── rlogin.html              # Internal RouterOS login redirect (keep minimal)
│   ├── errors.txt               # RouterOS error message dictionary
│   ├── api.json                 # Captive Portal API (RFC 8908) response
│   └── md5.js                   # Local MD5 library required for CHAP auth
├── dist/                        # BUILD OUTPUT — drag & drop directly to Winbox -> Files (gitignored)
├── mock/mikrotik.json           # Mock $(...) variables & scenarios for Studio dev/preview
├── scripts/
│   ├── vite-plugin-mikrotik.js  # Vite plugin: Studio middleware, raw iframe handler, copy to dist/, validator
│   ├── mikrotik-studio.js       # Split-screen Studio UI (left: settings & docs, right: Desktop/Tablet/Android preview)
│   ├── mikrotik-template.js     # $(if)/$(elif)/$(else)/$(endif) evaluator + dist/ validator
│   ├── mikrotik-docs.js         # Bilingual (ID/EN) page & variable docs including CHAP vs PAP
│   └── generate-favicon.js      # Logo -> favicon.ico/150px PNG & bg.* -> compressed WebP optimizer
├── vite.config.js               # Vite + @tailwindcss/vite config (compiles input.css -> dist/css/output.css, no hash)
└── README.md                    # Bilingual developer & deployment guide
```

## Commands

- `npm run dev` — Opens **MikroTik Hotspot Studio** with live reload, mock `$(...)` variables, and Desktop/Tablet/Android preview.
- `npm run build` — Compiles `src/` → `dist/` (minified, unhashed, RouterOS-safe) and runs automatic best-practice validation.
- `npm run preview` — Previews the exact compiled `dist/` bundle inside Studio.
- `npm run assets` (alias: `npm run favicon`) — Converts & compresses:
  - `logo.{png,jpg,jpeg,webp,svg}` (in `images/`, `src/img/`, or root) → `src/favicon.ico` (16/32/48px) + `src/img/favicon-150x150.png` (150×150px palette PNG).
  - `bg.{png,jpg,jpeg,webp,svg}` or `background.*` → `src/img/bg.webp` (max 1280px, WebP quality 72).
  - Or pass an explicit file: `npm run assets -- path/to/file.png`.

## Mandatory MikroTik Best Practices

1. **Preserve all RouterOS variables & conditionals** (`$(...)`, `$(if ...)`, `$(elif ...)`, `$(else)`, `$(endif)`, and `-esc` suffixes) intact in `src/*.html`.
2. **Keep CHAP & HTTP PAP auth working**: Never remove `$(if chap-id) ... $(endif)` or `src/md5.js`. On Voucher forms, map `voucher` → hidden `username`/`password` for both CHAP and PAP.
3. **100% offline**: Never add external CDNs, Google Fonts, or remote JS/CSS — unauthenticated hotspot users have no internet access.
4. **No Studio/mock code in `dist/`**: Dev tools live strictly under `scripts/` and `mock/`.
5. **Clean filenames (no hashes / no `?v=`)**: Keep static asset names fixed so repeated Winbox uploads overwrite instead of filling router flash.
6. **Respect flash storage**: Keep `dist/` lean (target < 250 KB; currently ~146 KB). Run `npm run assets` whenever replacing logos (`src/img/logo.png`) or backgrounds (`src/img/bg.*`).
7. **Consistent UI & i18n**: Use Tailwind CSS v4 classes with light/dark/system support (`dark:...`) and `data-i18n` attributes (default HTML text must be natural **Indonesian**, translated via `src/js/hotspot-ui.js`).
8. **Friendly errors in `src/errors.txt`**: Customize `$(error)` text inside `src/errors.txt`, never hardcode it in HTML.
9. **Always run `npm run build`** after editing `src/` and confirm validation passes with 0 errors.

## Reference Branch & RouterOS v6 vs v7 Compatibility

- **Reference default template:** The unmodified stock MikroTik Hotspot template is preserved on git branch **`origin/default`** (useful if you ever need to compare or restore original files like `xml/*`, `errors.txt`, or `md5.js`).
- **RouterOS v6 & v7 support:** All HTML templates, `$(...)` variables, `$(if)/$(elif)/$(else)/$(endif)`, `errors.txt`, `md5.js`, `xml/*`, `HTML Directory Override`, and Walled Garden commands work identically on **both v6 and v7**.
- **Key difference (v6 vs v7):**
  - `api.json` (Captive Portal API / RFC 8908) is a **RouterOS v7** feature (safely ignored on v6).
  - Visual styling uses **Tailwind CSS v4** (modern CSS), which depends on the **client phone's browser** — not the RouterOS version. Modern browsers (2023+) render identically on both v6 and v7.
