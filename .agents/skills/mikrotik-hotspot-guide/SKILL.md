---
name: mikrotik-hotspot-guide
description: Beginner-friendly bilingual (ID/EN) guide for creating MikroTik Hotspot captive portal templates using plain HTML/CSS/JS (no Node.js, no Vite, no build step) following official RouterOS best practices. For the Vite + Tailwind CSS v4 repo with Studio preview (src/ -> dist/), use mikrotik-hotspot-template instead.
---

# MikroTik Hotspot Beginner Guide Skill — Plain HTML/CSS/JS (Tanpa Node.js)

Use this skill when a beginner wants to create, customize, or understand a **MikroTik Hotspot Captive Portal** template **directly in plain HTML/CSS/JS** (no Node.js, no npm, no `src/`/`dist/` build step), following official RouterOS documentation:
<https://manual.mikrotik.com/docs/authentication-authorization-accounting/hotspot-captive-portal/>

> **Need Vite + Tailwind CSS + Studio Preview?** Use the companion skill **`mikrotik-hotspot-template`** instead.

---

## 0. Rules for Talking to Beginners (WAJIB)

1. **No Node.js, no build tools.** Every file is edited directly and ready to upload to Winbox as-is. Never mention `src/`, `dist/`, `npm`, or Vite here unless pointing the user to the `mikrotik-hotspot-template` skill.
2. **No confusing jargon.** Never use unexplained terms like *"figura"*, *"bundling"*, *"hash busting"*, or *"Walled Garden"* without a 1-sentence plain explanation right next to it.
3. **Every finished task must end with 2 clear actions for the user:**
   - **Cara lihat hasil (Preview):** open `login.html` in the browser (note that `$(...)` variables show as raw text locally until uploaded to MikroTik).
   - **Cara pasang ke router:** drag & drop the template folder into **Winbox → Files** and set **HTML Directory Override**.

---

## 1. Simple Intake Interview (Before Editing Code)

Ask **at most 3–4 short, plain-language questions** (skip any already answered in the user's message!):

1. **Nama WiFi / Brand** *(skip if already given)*
   - Example: *"Nama WiFi yang tampil di halaman login apa? (mis. Pondok Mbodo WiFi)"*
2. **Cara Masuk (Tipe Login)**
   - `Voucher & Anggota + Uji Coba Gratis` *(Recommended)*
   - `Hanya Voucher`
   - `Hanya Anggota (Username & Password)`
   - `Voucher & Anggota tanpa Uji Coba Gratis`
3. **Bahasa & Tema**
   - `2 Bahasa (Indonesia default / Inggris) + Tema Terang / Gelap / Ikuti Sistem` *(Recommended)*
   - `Bahasa Indonesia saja + Gelap`
   - `Bahasa Indonesia saja + Terang`
4. **Gaya Tampilan & Warna Utama** *(always explain Datar vs Kartu in plain words!)*
   - **Datar (tanpa kotak pembungkus):** Form login langsung menyatu dengan latar layar, bersih & simpel.
   - **Model Kartu (dalam kotak rapi):** Form login dibungkus satu kotak dengan warna latar & garis tipis.
   - Pilihan warna tombol/aksen: `Hijau Lime`, `Biru / Cyan`, `Amber / Hangat`, atau warna lain.

> **Logo / Background:** Do not block on asking for a logo — use the existing logo or a clean placeholder first, and remind the user they can replace `src/img/logo.png` and run `npm run assets` anytime.

---

## 2. How It Works & Folder Layout (Tanpa Node.js)

```text
Edit HTML/CSS/JS langsung di satu folder  ──►  Cek tampilan di browser  ──►  Upload folder ke Winbox
```
No `npm install`, no `npm run build`, no `src/` vs `dist/`! Put all files in **one clean folder** (e.g. `hotspot-nama-wifi/`, kept outside any Vite project so it never mixes with `src/`/`dist/`):

```text
hotspot-nama-wifi/
├── login.html, alogin.html, status.html, logout.html
├── error.html, radvert.html, redirect.html, rlogin.html
├── errors.txt, api.json, md5.js, favicon.ico
├── css/style.css
├── img/
└── xml/
```
When done, drag & drop that entire `hotspot-nama-wifi/` folder straight into **Winbox → Files**.

---

## 3. File Map — What Every File Does (ID / EN)

| File | ID — Kapan Muncul / Fungsi | EN — When Served / Purpose | Required? |
|---|---|---|---|
| `login.html` | Halaman masuk utama saat user belum login (captive portal). | Main login page shown to unauthenticated users. | **Yes** |
| `alogin.html` | Redirect singkat setelah login berhasil + membuka popup `status.html`. | Brief post-login redirect + opens `status.html` popup. | **Yes** |
| `status.html` | Info sesi aktif (IP, unggah/unduh, durasi, sisa waktu/kuota, tombol Keluar). | Active session dashboard (IP, bytes, uptime, logout). | **Yes** |
| `logout.html` | Ringkasan sesi setelah user menekan tombol Keluar. | Session summary shown after logout. | **Yes** |
| `error.html` | Error fatal/sistem hotspot di luar kesalahan input login. | Fatal/system hotspot errors. | **Yes** |
| `radvert.html` | Halaman iklan (*advertisement*) jika diaktifkan di User Profile. | Advertisement redirect page when enabled. | **Yes** |
| `redirect.html` | Redirect HTTP internal RouterOS (jangan dihapus/diubah logikanya). | Internal RouterOS HTTP redirect (keep minimal). | **Yes** |
| `rlogin.html` | Redirect login internal RouterOS (jangan dihapus/diubah logikanya). | Internal RouterOS login redirect (keep minimal). | **Yes** |
| `errors.txt` | **Tempat resmi mengubah pesan error** (mis. salah voucher / kuota habis). | **Official file to translate/customize `$(error)` messages.** | **Yes** |
| `md5.js` | File lokal pengacak password untuk login **HTTP CHAP** (wajib ada!). | Local MD5 library required for **HTTP CHAP** auth. | **Yes** |
| `api.json` | Respon Captive Portal API (RFC 8908) untuk HP Android/iOS modern. | Captive Portal API (RFC 8908) JSON response. | **Yes** |
| `xml/*` | Template WISPr XML untuk login otomatis aplikasi hotspot. | WISPr XML templates for automated hotspot clients. | **Yes** |

---

## 4. Essential Variables, Conditionals & Auth

### Links (`action` & `href`)
- `$(link-login-only)` — Target `action` for `<form method="post">`.
- `$(link-login)` — Link back to the login page (with destination param).
- `$(link-orig)` / `$(link-orig-esc)` — Original URL the user tried to open.
- `$(link-redirect)` / `$(link-redirect-esc)` — Redirect URL after login or ad.
- `$(link-status)` — Link to `status.html`.
- `$(link-logout)` — Target `action` for the logout form.
- `$(link-advert)` — Pending advertisement URL.

### Client & Session Info
- `$(username)` — Logged-in username or voucher code.
- `$(ip)` — Client IP seen by Hotspot *(Note: RouterOS has NO separate `$(dhcp-ip)` variable — set Hotspot `Address Pool` to `none` so DHCP IP = Hotspot IP).*
- `$(mac)` / `$(mac-esc)` — Client MAC address (use `-esc` inside URLs!).
- `$(bytes-in-nice)` / `$(bytes-out-nice)` — **Upload** (*in* to router) / **Download** (*out* from router).
- `$(uptime)` — Connected duration.
- `$(session-time-left)` — Remaining time (empty if unlimited).
- `$(remain-bytes-total-nice)` — Remaining data quota (empty if unlimited).
- `$(limit-bytes-total)` — Total data quota in **raw bytes** (format via JS if shown).
- `$(refresh-timeout)` / `$(refresh-timeout-secs)` — Auto-refresh interval for `status.html`.
- `$(trial)` — `'yes'` when free trial is enabled.
- `$(error)` — Error text translated from `errors.txt`.

### Conditionals
```html
$(if session-time-left)
  <p>Sisa waktu: $(session-time-left)</p>
$(else)
  <p>Akses tanpa batas waktu</p>
$(endif)
```
> Every `$(if ...)` **must** have a matching `$(endif)`.

### What is CHAP vs PAP? (Plain Explanation)
- **HTTP CHAP (default MikroTik):** MikroTik sends `$(chap-id)` & `$(chap-challenge)` so the browser scrambles the password into an MD5 hash using `md5.js`. Your password is **never sent in plain text** over WiFi.
- **HTTP PAP (tanpa CHAP):** Sends the password directly without hashing (only active if HTTP CHAP is turned off in Server Profile).
- **Voucher Login Best Practice:** Always include hidden `username` & `password` inputs and copy the voucher code into them on submit so **both CHAP and PAP work cleanly**.

---

## 5. Golden Rules (MikroTik Best Practices)

1. **100% Offline** — Never load Google Fonts, CDNs, or external images. Users before login **do not have internet access**.
2. **No Cache on HTML** — Keep `<meta http-equiv="pragma" content="no-cache">` and `<meta http-equiv="expires" content="-1">` on every HTML page so `$(chap-id)`, `$(error)`, and stats stay fresh.
3. **Clean Asset Filenames (No Hashes / No `?v=`)** — Random filenames fill up router flash storage (16–64 MB) across re-uploads.
4. **Stay Flash-Friendly** — Optimize logos (`favicon.ico` 16/32/48px, logo PNG ≤ 150px) and backgrounds (compressed WebP). Target total size **< 250 KB**.
5. **Friendly Errors in `errors.txt`** — Customize error messages in `errors.txt`, never hardcode them in HTML.
6. **Relative Paths** — Always use `./css/...`, `./js/...`, `./md5.js`, `./favicon.ico`.
7. **Always Use `HTML Directory Override`** — Never overwrite the default `flash/hotspot` folder on the router so RouterOS keeps a safe fallback.

---

## 6. Beginner Mistakes Checklist (Verify Before Finishing)

- [ ] No external CDN links (Google Fonts, Tailwind/Bootstrap/Alpine CDN).
- [ ] `md5.js` exists and `$(if chap-id) ... $(endif)` is intact.
- [ ] Voucher input copies to `username` / `password` for **both CHAP and PAP**.
- [ ] Every `$(if ...)` has a matching `$(endif)`.
- [ ] `favicon.ico` is small (< 20 KB) and every HTML page uses `<link rel="icon" type="image/x-icon" href="./favicon.ico" />`.
- [ ] No `.git`, `node_modules`, `README.md`, or raw source logos inside the upload folder (`dist/`).
- [ ] Click-to-copy buttons include a `document.execCommand('copy')` fallback (for plain HTTP portals).
- [ ] Plain-language explanation given at the end: **how to preview** + **which folder to upload to Winbox**.

## Reference Branch & RouterOS v6 vs v7

- **Stock MikroTik reference:** If working inside this repository, the untouched default MikroTik Hotspot files are kept on branch **`origin/default`** for easy comparison.
- **RouterOS v6 vs v7:** Almost everything (`login.html`–`rlogin.html`, `$(...)` variables, `$(if)/$(elif)/$(else)/$(endif)`, `errors.txt`, `md5.js`, `xml/*`, `HTML Directory Override`, and Walled Garden commands) works identically on **both v6 and v7**.
- **Main difference:** `api.json` (Captive Portal API / RFC 8908) is **RouterOS v7 only**; v6 safely ignores it. (Tip: for plain HTML/CSS targeting very old phones, avoid cutting-edge CSS features like `oklch()`/`color-mix()`.)

---

## 7. Step-by-Step Deployment (Winbox)

Share this exact checklist when finished:
1. Make sure the folder contains **only clean template files** (HTML, CSS, JS, images, `errors.txt`, `api.json`, `md5.js`, `favicon.ico`, `xml/`).
2. Open **Winbox → Files**, drag & drop the template folder (rename it e.g. `hotspot-custom`).
3. Go to **IP → Hotspot → Server Profiles → select profile → General tab**.
4. Fill **HTML Directory Override** with `flash/hotspot-custom` (keeps the default `flash/hotspot` intact as fallback).
5. *(Recommended)* Go to **IP → Hotspot → Servers → `Address Pool`** and set it to **`none`** so DHCP IP matches Hotspot IP.
6. Test on a real phone:
   - Connect to WiFi → `login.html` pops up.
   - Wrong voucher → friendly error from `errors.txt` appears.
   - Valid voucher → redirects via `alogin.html` to `status.html`.
   - `status.html` → usage updates on refresh, **Keluar** opens `logout.html`.
