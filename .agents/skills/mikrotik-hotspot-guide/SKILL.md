---
name: mikrotik-hotspot-guide
description: Beginner-friendly bilingual (ID/EN) guide for creating MikroTik Hotspot captive portal templates following official RouterOS best practices — works for both plain HTML/CSS and Vite + Tailwind CSS projects. Use when a user (especially a beginner) asks to create, customize, fix, or understand a MikroTik Hotspot login/status/logout/error template or deploy it via Winbox.
---

# MikroTik Hotspot Beginner Guide Skill (ID / EN)

Use this skill whenever a user wants to build, customize, or troubleshoot a **MikroTik Hotspot Captive Portal** template following official RouterOS documentation:
<https://manual.mikrotik.com/docs/authentication-authorization-accounting/hotspot-captive-portal/>

> **Tone:** Friendly, jargon-free, step-by-step. Always explain *why* a MikroTik rule exists in plain language while keeping exact RouterOS variable names (`$(chap-id)`, `$(link-login-only)`, etc.) untouched.

---

## 1. Short Intake Interview (Before Writing Code)

When a beginner asks to create a hotspot template (e.g., *"buatkan template hotspot untuk cafe/warkop saya"*), ask **3–5 simple questions** first:

1. **Nama WiFi / Brand** — What title should appear on the login page? (e.g., *Warkop Santai WiFi*)
2. **Tipe Login** — Voucher only, Member (Username + Password), Both (Voucher & Member), and/or Free Trial?
3. **Bahasa & Tema** — Indonesian (`id`), English (`en`), or Bilingual (`ID/EN`)? Dark, Light, or System switcher?
4. **Gaya & Warna** — Minimal/flat or card? Accent color? Do they have a logo/background file?
5. **Pendekatan Teknis** — Pure HTML/CSS (easiest, zero Node.js required) or **Vite + Tailwind CSS** (great if this repo or a build pipeline is used)?

---

## 2. File Map — What Every File Does (ID / EN)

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
| `errors.txt` | **Tempat resmi menerjemahkan pesan error** (mis. salah password/kuota habis). | **Official file to translate/customize `$(error)` messages.** | **Yes** |
| `md5.js` | Library lokal pengacak password untuk **HTTP CHAP** (wajib ada!). | Local MD5 library required for **HTTP CHAP** auth. | **Yes** |
| `api.json` | Respon Captive Portal API (RFC 8908) untuk Android/iOS modern. | Captive Portal API (RFC 8908) JSON response. | **Yes** |
| `xml/*` | Template WISPr XML untuk login otomatis aplikasi hotspot. | WISPr XML templates for automated hotspot clients. | **Yes** |

---

## 3. Essential Variables & Conditionals

### Links (`action` & `href`)
- `$(link-login-only)` — Target `action` for the login `<form method="post">`.
- `$(link-login)` — Link back to the login page (with destination param).
- `$(link-orig)` / `$(link-orig-esc)` — Original URL the user tried to open.
- `$(link-redirect)` / `$(link-redirect-esc)` — Redirect URL after login or ad.
- `$(link-status)` — Link to `status.html`.
- `$(link-logout)` — Target `action` for the logout form.
- `$(link-advert)` — Pending advertisement URL.

### Client & Session Info
- `$(username)` — Logged-in username or voucher code.
- `$(ip)` — Client IP seen by Hotspot *(Note: RouterOS has NO separate `$(dhcp-ip)` variable — set Hotspot `Address Pool` to `none` so DHCP IP = Hotspot IP).*
- `$(mac)` / `$(mac-esc)` — Client MAC address (use `-esc` in URLs!).
- `$(bytes-in-nice)` / `$(bytes-out-nice)` — **Upload** (*in* to router) / **Download** (*out* from router).
- `$(uptime)` — Connected duration.
- `$(session-time-left)` — Remaining time (empty if unlimited).
- `$(remain-bytes-total-nice)` — Remaining data quota (empty if unlimited).
- `$(limit-bytes-total)` — Total data quota in **raw bytes** (format via JS if displayed).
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
> Always verify every `$(if ...)` has a matching `$(endif)`.

### CHAP vs PAP (Explain Simply!)
- **HTTP CHAP (default MikroTik):** Sends `$(chap-id)` & `$(chap-challenge)` so the browser hashes the password with `md5.js` — passwords are **never sent in plain text** over WiFi.
- **HTTP PAP (without CHAP):** Sends passwords directly without hashing (only active if HTTP CHAP is disabled in Server Profile).
- **Best practice for Voucher forms:** Always include hidden `username` & `password` inputs and copy the voucher code into them on submit so **both CHAP and PAP work seamlessly**!

---

## 4. Golden Rules (MikroTik Best Practices)

1. **100% Offline** — Never load Google Fonts, CDNs (Tailwind/Alpine/Bootstrap CDN), or external images. Unauthenticated hotspot users **have no internet before login**.
2. **No Cache on HTML** — Keep `<meta http-equiv="pragma" content="no-cache">` and `<meta http-equiv="expires" content="-1">` on every HTML page so `$(chap-id)`, `$(error)`, and stats stay fresh.
3. **Keep Asset Filenames Clean (No Hashing)** — Avoid random hashed filenames like `app-8f2a9.js` that pile up and fill router flash storage (16–64 MB) on re-upload.
4. **Stay Flash-Friendly** — Optimize logos (`favicon.ico` 16/32/48px, logo PNG ≤ 150px) and backgrounds (compressed WebP). Target total template size **< 250 KB**.
5. **Translate Errors in `errors.txt`** — Customize user-friendly messages inside `errors.txt` instead of hardcoding error strings in HTML.
6. **Use Relative Paths** — Prefer `./css/...`, `./js/...`, `./md5.js`, `./favicon.ico` over leading-slash absolute paths.
7. **Always Use `HTML Directory Override`** — Never overwrite the default `flash/hotspot` folder on the router. Upload custom templates to a separate folder (e.g., `flash/hotspot-custom`) so RouterOS keeps a safe fallback.

---

## 5. Common Beginner Mistakes Checklist

When reviewing or delivering a template, verify none of these mistakes exist:
- [ ] External CDN link (`https://cdn...`, Google Fonts) breaks styling before login.
- [ ] Missing `md5.js` or deleted `$(if chap-id) ... $(endif)` breaks HTTP CHAP login.
- [ ] Voucher `<input name="voucher">` without mapping to `username` / `password` breaks HTTP PAP login.
- [ ] Unclosed `$(if ...)` missing its `$(endif)` hides half the page on RouterOS.
- [ ] Huge unoptimized `favicon.ico` (> 50 KB) or raw 2 MB PNG logo wastes router flash.
- [ ] Uploading `.git`, `node_modules`, `README.md`, or raw source files to Winbox.
- [ ] Missing `<link rel="icon" type="image/x-icon" href="./favicon.ico" />` or using invalid `<link rel="preload" as="icon">`.
- [ ] Overwriting `flash/hotspot` instead of using **HTML Directory Override**.
- [ ] Forgetting to set `copy` fallback (`document.execCommand('copy')`) for HTTP-only captive portals where `navigator.clipboard` is blocked.

---

## 6. Deployment Guide (Winbox)

Share this exact checklist when handing a finished template to a beginner:
1. Build / collect **only the clean template files** (HTML, CSS, JS, images, `errors.txt`, `api.json`, `md5.js`, `favicon.ico`, `xml/`).
2. Open **Winbox → Files**, drag & drop the folder (rename it e.g. `hotspot-custom`).
3. Go to **IP → Hotspot → Server Profiles → select your profile → General tab**.
4. Set **HTML Directory Override** to `flash/hotspot-custom` (or `hotspot-custom` depending on router storage layout).
5. *(Recommended)* Go to **IP → Hotspot → Servers → `Address Pool`** and set it to **`none`** so DHCP IP matches Hotspot IP.
6. Test on a real phone:
   - Connect to WiFi → captive portal pops up (`login.html`).
   - Test wrong voucher → friendly message from `errors.txt` appears.
   - Test valid voucher → redirects via `alogin.html` to `status.html`.
   - Test `status.html` → timers tick, data updates on refresh, **Logout** shows `logout.html`.
