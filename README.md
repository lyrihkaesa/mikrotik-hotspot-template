# MikroTik Hotspot Template (Vite + Tailwind CSS v4)

> **🇮🇩 Bahasa Indonesia** &nbsp;|&nbsp; [🇬🇧 English](#-english)

Tooling & template hotspot MikroTik berbasis **Vite + Tailwind CSS v4** lengkap dengan:
- **MikroTik Hotspot Studio** (*split-screen*: panel setting + panduan di kiri, live preview **Desktop / Tablet / Android** di kanan)
- **Simulator variabel `$(...)`** via `mock/mikrotik.json` tanpa perlu router fisik
- **Template multi-bahasa (ID default / EN)** & **Dark / Light Mode** 100% offline (`src/js/hotspot-ui.js`)
- **Semua halaman UI konsisten Tailwind CSS v4** (`login`, `alogin`, `status`, `logout`, `error`, `radvert`)
- **Validasi otomatis best practice MikroTik** saat build ke `dist/`

---

## 🇮🇩 Bahasa Indonesia

### 1. Mulai Cepat
```bash
npm install
npm run dev      # Buka Studio (setting & panduan di kiri, preview Desktop/Tablet/Android di kanan)
npm run build    # Compile src/ -> dist/ (bersih, minified, siap upload ke MikroTik)
npm run preview  # Preview hasil akhir folder dist/ di dalam Studio sebelum upload
npm run assets   # Konversi & kompres otomatis logo -> favicon.ico/150px & bg -> WebP hemat flash
```
Fitur di **MikroTik Hotspot Studio** (`dev` & `preview`):
- **Sidebar Kiri:** Pilih halaman template, ganti skenario simulasi (`normal`, `error`, `no-trial`, `no-chap`, `trial-active`, `advert`), ganti bahasa panduan **`ID` / `EN`**, serta baca 3 tab dokumentasi (**Halaman**, **Semua File**, dan **Variabel `$(...)`** yang bisa diklik untuk menyalin).
- **Stage Kanan:** Preview murni di dalam iframe dengan switch ukuran **Desktop (`100%`)**, **Tablet (`768 × 960`)**, dan **Android (`390 × 844`)**, tombol reload, dan buka di tab baru.

> Studio, panduan, dan data mock **tidak pernah ikut masuk ke folder `dist/`**.

### 2. Multi-Bahasa & Dark / Light / System Mode (di Template Asli)
Setiap halaman UI hotspot sudah dilengkapi [src/js/hotspot-ui.js](src/js/hotspot-ui.js) (~8 KB, 100% offline):
- **Bahasa:** Default **`id`** (Bahasa Indonesia), user bisa pindah ke **`en`** (English) lewat segmented pill di pojok kanan atas. Pilihan tersimpan di `localStorage` (`hotspot_lang`).
- **Tema:** 3-way switcher ala Filament PHP (**`Light` / `Dark` / `System`**) dengan ikon SVG inline; default **`system`** mengikuti tema perangkat. Pilihan tersimpan di `localStorage` (`hotspot_theme`).
- Menggunakan Tailwind CSS v4 class-based dark mode (`@custom-variant dark (&:where(.dark, .dark *));` di `src/css/input.css`).

#### Optimasi Aset (Logo, Favicon & Background)
Letakkan file gambar di `images/`, `src/img/`, atau root project, lalu jalankan:
```bash
npm run assets                        # Auto-deteksi logo.* dan bg.*/background.*
npm run assets -- path/ke/logo.png    # Atau tentukan file tertentu
```
- `logo.{png,jpg,jpeg,webp,svg}` → `src/favicon.ico` (`16/32/48px`) + `src/img/favicon-150x150.png` (`150×150px` terkompresi)
- `bg.*` / `background.*` → `src/img/bg.webp` (maks `1280px`, WebP terkompresi)

#### Agent Skill
Repo ini dilengkapi skill khusus di [.agents/skills/mikrotik-hotspot-template/SKILL.md](.agents/skills/mikrotik-hotspot-template/SKILL.md) agar AI agent otomatis memahami struktur `src/` vs `dist/`, aturan variabel `$(...)`, CHAP vs PAP, i18n, dan tooling build.

### 3. Struktur Folder
| Path | Fungsi |
|---|---|
| `src/` | Kode sumber template hotspot (HTML, `src/css/input.css`, `src/js/hotspot-ui.js`, Alpine.js lokal, gambar, `xml/*`, `errors.txt`, `api.json`, `md5.js`) |
| `dist/` | Hasil compile siap **drag & drop** ke Winbox → `Files` (tanpa file sampah & tanpa hash nama file) |
| `mock/mikrotik.json` | Nilai default & skenario variabel `$(...)` untuk simulasi dev/preview |
| `scripts/` | Plugin Vite (`vite-plugin-mikrotik.js`), renderer & validator (`mikrotik-template.js`), Studio UI (`mikrotik-studio.js`), dan kamus panduan (`mikrotik-docs.js`) |

### 4. Penjelasan File Template MikroTik
| File | Kapan Ditampilkan / Fungsi |
|---|---|
| `login.html` | Halaman login utama saat user belum terautentikasi (captive portal). |
| `alogin.html` | Halaman redirect sesaat setelah login berhasil + membuka popup `status.html`. |
| `status.html` | Dashboard sesi aktif (IP, bytes up/down, durasi, sisa waktu, tombol logout). |
| `logout.html` | Ringkasan sesi setelah user menekan tombol logout. |
| `error.html` | Halaman error sistem/fatal hotspot (`$(error)`). |
| `radvert.html` | Halaman redirect/popup iklan (advertisement). |
| `redirect.html` | File redirect HTTP internal RouterOS (umumnya tidak perlu diubah desainnya). |
| `rlogin.html` | File redirect login internal RouterOS (umumnya tidak perlu diubah desainnya). |
| `errors.txt` | Daftar pesan error MikroTik (bisa diterjemahkan ke Bahasa Indonesia). |
| `md5.js` | Library MD5 lokal untuk autentikasi CHAP di `login.html`. **Wajib ada.** |
| `api.json` | Respon Captive Portal API (RFC 8908) untuk perangkat modern. |
| `xml/*` | Template WISPr XML untuk login otomatis aplikasi hotspot. |

### 5. Variabel `$(...)` yang Paling Sering Dipakai
| Kategori | Variabel | Fungsi |
|---|---|---|
| **Link** | `$(link-login)`, `$(link-login-only)`, `$(link-logout)`, `$(link-status)`, `$(link-orig)`, `$(link-redirect)`, `$(link-advert)` | URL aksi & navigasi dari RouterOS |
| **Klien** | `$(username)`, `$(ip)`, `$(mac)`, `$(mac-esc)`, `$(hostname)`, `$(trial)` | Info perangkat & status trial |
| **Sesi** | `$(uptime)`, `$(session-time-left)`, `$(bytes-in-nice)`, `$(bytes-out-nice)`, `$(refresh-timeout)`, `$(refresh-timeout-secs)` | Statistik & batas waktu/kuota |
| **Auth/Error** | `$(chap-id)`, `$(chap-challenge)`, `$(error)`, `$(popup)` | Hash MD5 CHAP, pesan error, status popup |
| **Modifier** | `*-esc` (mis. `$(link-orig-esc)`) | URL-encode agar aman di link / JavaScript |
| **Kondisional** | `$(if cond)...$(elif cond)...$(else)...$(endif)` | Percabangan logika langsung di HTML RouterOS |

#### Apa itu CHAP vs PAP?
- **CHAP (*Challenge-Handshake Authentication Protocol*):** Metode login default MikroTik agar password **tidak dikirim polos** lewat WiFi. Browser menggabungkan `$(chap-id) + password + $(chap-challenge)`, lalu mengacaknya jadi **hash MD5** memakai `md5.js`.
- **HTTP PAP (Tanpa CHAP):** Password dikirim apa adanya tanpa di-hash (hanya aktif jika opsi *HTTP CHAP* dimatikan di **IP → Hotspot → Server Profiles → Login**).

### 6. Cara Pasang ke MikroTik
1. Jalankan `npm run build`.
2. Upload seluruh folder `dist/` ke **Winbox → Files** (mis. rename menjadi `hotspot-custom`).
3. Buka **IP → Hotspot → Server Profiles → pilih profil → tab General**.
4. Isi **HTML Directory Override** dengan nama folder yang di-upload (contoh: `flash/hotspot-custom`). Disarankan menggunakan *HTML Directory Override* agar template bawaan `flash/hotspot` tetap aman sebagai fallback.

![HTML Directory Override](./images/01-hotspot-server-profile.png)

### 7. Validasi Otomatis Saat `npm run build`
- Mengecek seluruh file wajib MikroTik ada di `dist/`.
- Mengecek keseimbangan blok `$(if ...)` / `$(endif)` di semua file HTML.
- Mendeteksi URL eksternal/CDN (user sebelum login belum memiliki akses internet).
- Menampilkan laporan ukuran total `dist/` agar flash storage router tidak penuh.

---

## 🇬🇧 English

### 1. Quick Start
```bash
npm install
npm run dev      # Open Studio (settings & docs on left, Desktop/Tablet/Android preview on right)
npm run build    # Compile src/ -> dist/ (clean, minified, RouterOS-ready)
npm run preview  # Preview the final dist/ bundle in Studio before uploading to the router
```
Features in **MikroTik Hotspot Studio** (`dev` & `preview`):
- **Left Sidebar:** Switch template pages, switch mock scenarios (`normal`, `error`, `no-trial`, `no-chap`, `trial-active`, `advert`), toggle docs language **`ID` / `EN`**, and browse 3 reference tabs (**This Page**, **All Files**, and click-to-copy **`$(...)` Variables**).
- **Right Stage:** Clean iframe preview with **Desktop (`100%`)**, **Tablet (`768 × 960`)**, and **Android (`390 × 844`)** device presets, reload, and open-in-new-tab buttons.

> The Studio UI, docs, and mock data are **never included in `dist/`**.

### 2. Multi-Language & Dark / Light Mode (Built into Template)
All hotspot UI pages include [src/js/hotspot-ui.js](src/js/hotspot-ui.js) (~6.4 KB, 100% offline):
- **Language:** Defaults to **`id`** (Indonesian), users can toggle to **`en`** (English) via the top-right pill button. Persisted in `localStorage` (`hotspot_lang`).
- **Theme:** Defaults to **`dark`**, users can toggle to **`light`** via the top-right **`☀`/`☾`** button. Persisted in `localStorage` (`hotspot_theme`).
- Powered by Tailwind CSS v4 class-based dark mode (`@custom-variant dark (&:where(.dark, .dark *));` in `src/css/input.css`).

### 3. Project Structure
| Path | Purpose |
|---|---|
| `src/` | Hotspot template source files (HTML, `src/css/input.css`, `src/js/hotspot-ui.js`, bundled Alpine.js, images, `xml/*`, `errors.txt`, `api.json`, `md5.js`) |
| `dist/` | Compiled output ready to **drag & drop** into Winbox → `Files` (no dev clutter, no hashed filenames) |
| `mock/mikrotik.json` | Default values & scenario overrides for `$(...)` simulation |
| `scripts/` | Vite plugin (`vite-plugin-mikrotik.js`), renderer & validator (`mikrotik-template.js`), Studio UI (`mikrotik-studio.js`), and bilingual docs (`mikrotik-docs.js`) |

### 4. Deploying to MikroTik
1. Run `npm run build`.
2. Upload the `dist/` folder to **Winbox → Files** (e.g. rename it to `hotspot-custom`).
3. Go to **IP → Hotspot → Server Profiles → select profile → General tab**.
4. Set **HTML Directory Override** to your uploaded folder (e.g. `flash/hotspot-custom`). Using *HTML Directory Override* keeps the default `flash/hotspot` intact as a fallback.

### 5. Automatic Checks on `npm run build`
- Verifies all required MikroTik files exist in `dist/`.
- Checks balanced `$(if ...)` / `$(endif)` conditionals across all HTML files.
- Warns about external CDN URLs (unauthenticated hotspot clients have no internet access).
- Prints total `dist/` size to help stay within router flash limits.

#### What is CHAP vs PAP?
- **CHAP (*Challenge-Handshake Authentication Protocol*):** MikroTik's default login method so passwords are **never sent in plain text** over WiFi. The browser hashes `$(chap-id) + password + $(chap-challenge)` with `md5.js` into an MD5 hash before submitting.
- **HTTP PAP (No CHAP):** Sends the password directly without hashing (only used if *HTTP CHAP* is disabled under **IP → Hotspot → Server Profiles → Login**).

Referensi resmi / Official docs: <https://manual.mikrotik.com/docs/authentication-authorization-accounting/hotspot-captive-portal/>
