# Kaesa Hotspot — MikroTik Hotspot Template (Vite + Tailwind CSS v4)

> **🇮🇩 Bahasa Indonesia** &nbsp;|&nbsp; [🇬🇧 English](#-english)

Template & tooling developer untuk membuat **MikroTik Hotspot Captive Portal** menggunakan **Vite + Tailwind CSS v4**, lengkap dengan:
- **MikroTik Hotspot Studio** (*split-screen*: pengaturan, panduan 2 bahasa, Show/Hide field di kiri; live preview responsif ala Chrome DevTools dengan preset **Samsung Galaxy A55**, iPhone, Tablet, Desktop, Custom & Rotate di kanan)
- **Simulator variabel `$(...)`** via `mock/mikrotik.json` + simulasi trafik auto-refresh
- **Multi-bahasa (`ID` default / `EN`)** & **Dark / Light / System Mode** ala Filament PHP (100% offline)
- **Asset Optimizer (`npm run assets`)** untuk konversi otomatis `logo.*` → `favicon.ico` + `favicon-150x150.png` dan `bg.*` → `bg.webp`
- **Timer live per detik** & **klik-untuk-salin** Alamat IP / MAC di `status.html` dan `logout.html`
- **Validasi otomatis best practice MikroTik** saat `npm run build` (total `dist/` hanya **~146 KB**)

---

## Pratinjau / Screenshots

### MikroTik Hotspot Studio (`login.html` & `status.html`)

| Studio — Login (`Samsung Galaxy A55`) | Studio — Status (`Show / Hide` + Live Timer) |
| --- | --- |
| ![Studio Login](./images/studio-login.png) | ![Studio Status](./images/studio-status.png) |

### Halaman Template (`Error`, `Logout`, `Hotspot Error`)

| Login Error (`errors.txt`) | Logout (Ringkasan Sesi) | Error Umum |
| --- | --- | --- |
| ![Login Error](./images/studio-login-error.png) | ![Logout](./images/studio-logout.png) | ![Error](./images/studio-error.png) |

---

## 🇮🇩 Bahasa Indonesia

### 1. Mulai Cepat
```bash
npm install
npm run dev      # Buka MikroTik Hotspot Studio (live reload + simulator + panduan)
npm run assets   # Konversi & kompres otomatis logo.* -> favicon.ico/150px & bg.* -> bg.webp
npm run build    # Compile src/ -> dist/ (bersih, minified, siap upload ke MikroTik)
npm run test     # Jalankan 8 pengujian otomatis terhadap dist/ (if/endif, CHAP/PAP, api.json, dll.)
npm run preview  # Preview hasil akhir folder dist/ di dalam Studio sebelum upload
```

### 2. Struktur Folder (Tree)
```text
mikrotik-hotspot-template/
├── src/                              # KODE SUMBER — di-compile/salin ke dist/
│   ├── css/
│   │   └── input.css                 # Entry Tailwind CSS v4 (@import "tailwindcss"; + @custom-variant dark)
│   ├── js/
│   │   ├── hotspot-ui.js             # i18n ID/EN (default: id), tema Light/Dark/System, klik-salin IP/MAC
│   │   └── alpine-3.14.8/
│   │       └── cdn.min.js            # Alpine.js lokal (tanpa internet/CDN)
│   ├── img/
│   │   ├── logo.png                  # Sumber logo mentah (TIDAK disalin ke dist/)
│   │   └── favicon-150x150.png       # Hasil optimasi 150×150px dari `npm run assets`
│   ├── xml/                          # Template WISPr XML (wajib utuh untuk auto-login OS/aplikasi)
│   │   ├── alogin.html
│   │   ├── error.html
│   │   ├── flogout.html
│   │   ├── login.html
│   │   ├── logout.html
│   │   ├── rlogin.html
│   │   └── WISPAccessGatewayParam.xsd
│   ├── favicon.ico                   # Multi-size 16/32/48px hasil dari `npm run assets`
│   ├── login.html                    # Halaman login utama (Voucher & Anggota, CHAP & PAP, Trial)
│   ├── alogin.html                   # Redirect setelah login berhasil + pemicu popup status
│   ├── status.html                   # Status sesi aktif (IP, MAC, kuota, timer live, tombol Keluar)
│   ├── logout.html                   # Ringkasan sesi setelah logout
│   ├── error.html                    # Halaman error fatal/sistem hotspot
│   ├── radvert.html                  # Halaman redirect/popup iklan (advertisement)
│   ├── redirect.html                 # Redirect HTTP internal RouterOS
│   ├── rlogin.html                   # Redirect login internal RouterOS
│   ├── errors.txt                    # Kamus pesan error MikroTik (Bahasa Indonesia)
│   ├── api.json                      # Respon Captive Portal API (RFC 8908)
│   └── md5.js                        # Library MD5 lokal untuk autentikasi CHAP (wajib ada)
├── dist/                             # HASIL BUILD — siap drag & drop ke Winbox -> Files (gitignored)
├── mock/
│   └── mikrotik.json                 # Variabel dummy $(...) & skenario simulasi Studio
├── scripts/
│   ├── vite-plugin-mikrotik.js       # Plugin Vite: middleware Studio, iframe murni, copy dist/, validator
│   ├── mikrotik-studio.js            # UI split-screen Studio + preset device & Show/Hide field
│   ├── mikrotik-template.js          # Evaluator $(if)/$(elif)/$(else)/$(endif) + validator dist/
│   ├── mikrotik-docs.js              # Kamus panduan 2 bahasa (ID/EN) termasuk CHAP vs PAP
│   ├── test-hotspot.js               # 8 pengujian otomatis dist/ (`npm test`)
│   └── generate-favicon.js           # Tool optimasi logo/background (`npm run assets`)
├── images/                           # Screenshot README & gambar dokumentasi
├── .agents/skills/
│   ├── mikrotik-hotspot-template/
│   │   └── SKILL.md                  # Skill repo ini (Vite + Tailwind v4 + Studio: src/ -> dist/)
│   └── mikrotik-hotspot-guide/
│       └── SKILL.md                  # Skill umum ramah pemula (HTML/CSS/JS murni, tanpa Node.js)
├── vite.config.js                    # Konfigurasi Vite + @tailwindcss/vite
├── package.json
└── README.md
```

### 3. Cara Pakai Tooling

#### A. Edit & Preview di Studio (`npm run dev` / `npm run preview`)
- **Sidebar Kiri:** Pilih halaman (`login.html`, `status.html`, dll.), ganti skenario (`Normal`, `Login Error`, `Tanpa Trial`, `Tanpa CHAP (PAP)`, `Status: User Trial`, `Status: Advert Pending`), baca dokumentasi di tab **Halaman / Semua File / Variabel**, dan centang **Show / Hide Field** saat membuka `status.html`.
- **Stage Kanan:** Pilih preset layar (**Samsung Galaxy A55**, S24, iPhone 15/16, Android Compact, Tablet, Desktop, Responsive), ketik ukuran **Lebar × Tinggi** bebas, atau klik **`⇄`** untuk memutar Portrait ↔ Landscape.
- Semua perubahan pada `src/` akan langsung ter-reload. Kode Studio, panduan, dan mock **tidak pernah masuk ke `dist/`**.

#### B. Ganti Logo & Background Otomatis (`npm run assets`)
Taruh file logo (`logo.png`/`logo.jpg`/`logo.svg`/`logo.webp`) atau background (`bg.*`/`background.*`) di `src/img/`, `images/`, atau root project, lalu jalankan:
```bash
npm run assets                        # Auto-deteksi & optimasi logo + background
npm run assets -- path/ke/logo.png    # Atau tentukan path file secara manual
npm run build                         # Build ulang dist/
```
File sumber mentah `logo.*` / `bg.*` / `background.*` (kecuali `bg.webp`) otomatis **diabaikan saat build** sehingga tidak memboroskan flash storage router.

#### C. Multi-Bahasa & Tema (Bawaan Template)
- **Bahasa:** Default **`id`** (Bahasa Indonesia), switch ke **`en`** via pill di pojok kanan atas (`localStorage`: `hotspot_lang`).
- **Tema:** 3-way switcher ala Filament PHP (**`Light` / `Dark` / `System`**, default **`system`**), tersimpan di `localStorage` (`hotspot_theme`).
- **Klik-untuk-salin:** Alamat IP & MAC di `status.html` dan `logout.html` bisa langsung diklik untuk disalin (mendukung HTTP biasa via fallback).

### 4. Penjelasan Singkat: CHAP vs PAP
- **CHAP (*Challenge-Handshake Authentication Protocol*):** Metode login default MikroTik agar password **tidak dikirim polos** lewat WiFi. Browser menggabungkan `$(chap-id) + password + $(chap-challenge)` lalu mengacaknya jadi **hash MD5** memakai `md5.js`.
- **HTTP PAP (Tanpa CHAP):** Password dikirim langsung tanpa di-hash (jika *HTTP CHAP* dimatikan di Server Profile). Form tab **Voucher** di `login.html` sudah mendukung **keduanya**.

### 5. Cara Pasang ke MikroTik
1. Jalankan `npm run build` dan `npm test` (pastikan lulus tanpa error).
2. Upload folder `dist/` ke **Winbox → Files** (mis. rename jadi `hotspot-custom`).
3. Buka **IP → Hotspot → Server Profiles → pilih profil → tab General**.
4. Isi **HTML Directory Override** dengan `flash/hotspot-custom` (agar template bawaan `flash/hotspot` tetap aman sebagai fallback).
   - Atau lewat **Terminal RouterOS**:
     ```routeros
     /ip hotspot profile set [find name=hsprof1] html-directory-override=hotspot-custom
     ```
   - Jika ingin reset ke template bawaan pabrik:
     ```routeros
     /ip hotspot reset-html <nama-hotspot>
     ```
5. *(Tips)* Pada **IP → Hotspot → Servers → `Address Pool`**, disarankan set ke **`none`** agar **IP DHCP = IP Hotspot**.
6. *(Walled Garden)* Jika ada domain eksternal yang ingin tetap bisa diakses sebelum login:
   ```routeros
   /ip hotspot walled-garden add dst-host=domain-tujuan.com action=allow
   ```

![HTML Directory Override](./images/01-hotspot-server-profile.png)

### 6. Validasi Otomatis (`npm run build` & `npm test`)
- **Laporan berwarna saat `npm run build`:** mengecek kelengkapan file wajib RouterOS, keseimbangan `$(if)`/`$(endif)`, ukuran `dist/` (target < 250 KB; saat ini **~147 KB**), dan peringatan URL eksternal lengkap dengan **perintah Terminal Walled Garden**.
- **`npm test` (8 pengujian otomatis):** validasi ketat `$(if)/$(elif)/$(else)/$(endif)`, 6 halaman × 6 skenario mock (**0 sisa tag `$(...)`**), kompatibilitas **CHAP & HTTP PAP**, `api.json` valid JSON, `errors.txt` lengkap, dan **0 kode Studio bocor ke `dist/`**.

### 7. Kompatibilitas RouterOS v6 vs v7 & Branch Referensi
- **RouterOS v6 & v7:** Seluruh halaman HTML, variabel `$(...)`, `$(if)/$(elif)/$(else)/$(endif)`, `errors.txt`, `md5.js`, `xml/*`, `HTML Directory Override`, dan perintah Walled Garden **bekerja sama di v6 maupun v7**.
- **Perbedaan utama:** `api.json` (*Captive Portal API / RFC 8908*) adalah fitur **RouterOS v7** (di v6 otomatis diabaikan dan tetap aman disimpan). Tampilan Tailwind CSS v4 bergantung pada browser HP user, bukan versi RouterOS.
- **Branch referensi bawaan:** File hotspot asli default MikroTik disimpan di branch **`origin/default`** untuk perbandingan atau restore file standar.

### 8. Agent Skills (Panduan AI Assistant)
Repo ini menyediakan **2 Agent Skill** di folder `.agents/skills/` (otomatis terdeteksi oleh AI — cukup panggil lewat bahasa natural, bukan slash command `/`):
| Skill | Kapan Dipakai | Alur |
| --- | --- | --- |
| [`mikrotik-hotspot-template`](./.agents/skills/mikrotik-hotspot-template/SKILL.md) | Mengembangkan / mengubah template di **repo ini** (Vite + Tailwind CSS v4 + Studio). | Edit di `src/` → preview (`npm run dev`) → `npm run build` → upload `dist/` |
| [`mikrotik-hotspot-guide`](./.agents/skills/mikrotik-hotspot-guide/SKILL.md) | Panduan ramah pemula untuk membuat template **tanpa Node.js** (HTML/CSS/JS biasa). | Edit di satu folder (`hotspot-nama-wifi/`) → cek di browser → upload ke Winbox |

Contoh perintah:
- *"Pakai skill `mikrotik-hotspot-guide`, buatkan template hotspot untuk warkop saya."*
- *"Pakai skill `mikrotik-hotspot-template`, tambahkan info harga paket di halaman login."*

---

## 🇬🇧 English

### 1. Quick Start
```bash
npm install
npm run dev      # Open MikroTik Hotspot Studio (live reload + mock simulator + docs)
npm run assets   # Auto-convert & compress logo.* -> favicon.ico/150px & bg.* -> bg.webp
npm run build    # Compile src/ -> dist/ (clean, minified, RouterOS-ready)
npm run test     # Run 8 automated tests against dist/ (if/endif, CHAP/PAP, api.json, etc.)
npm run preview  # Preview the exact compiled dist/ bundle inside Studio
```

### 2. Key Features
- **Split-Screen Studio (`dev` & `preview`):** Settings, bilingual docs (`ID`/`EN`), and `status.html` Show/Hide field toggles on the left; Chrome DevTools-style responsive iframe preview (**Samsung Galaxy A55**, S24, iPhone 15/16, Tablet, Desktop, custom W×H, Rotate) on the right. Zero Studio code enters `dist/`.
- **100% Offline Template:** Local Alpine.js, Tailwind CSS v4 (class-based `Light` / `Dark` / `System` Filament-style theme), `ID` (default) / `EN` i18n, click-to-copy IP/MAC (with HTTP fallback), and live 1-second session timers in `status.html`.
- **Both CHAP & HTTP PAP Compatible:** Voucher login tab properly maps `voucher` → `username` / `password` for both CHAP (`md5.js`) and PAP.
- **Indonesian `errors.txt`:** Friendly localized RouterOS error messages following official best practice.
- **Automatic Asset Optimization & Build Validation:** Raw `logo.*`/`bg.*` sources are excluded from `dist/`, keeping the final upload bundle around **~146 KB**.

### 3. Deployment & RouterOS v6/v7 Compatibility
1. Run `npm run build && npm test`.
2. Upload `dist/` to **Winbox → Files** (e.g., rename to `hotspot-custom`).
3. Set **HTML Directory Override** under **IP → Hotspot → Server Profiles → General** to `flash/hotspot-custom` (or via Terminal: `/ip hotspot profile set [find name=hsprof1] html-directory-override=hotspot-custom`).
4. **RouterOS v6 & v7:** All HTML templates, variables, conditionals, `errors.txt`, `md5.js`, `xml/*`, and Walled Garden work on **both v6 and v7**. `api.json` (RFC 8908) is **v7-only** (safely ignored on v6). Unmodified stock MikroTik files are stored on branch **`origin/default`**.
5. Official MikroTik docs: <https://manual.mikrotik.com/docs/authentication-authorization-accounting/hotspot-captive-portal/>

### 4. Agent Skills
- [`mikrotik-hotspot-template`](./.agents/skills/mikrotik-hotspot-template/SKILL.md) — For this Vite + Tailwind CSS v4 repo (`src/` → Studio preview → `npm run build` → `dist/`).
- [`mikrotik-hotspot-guide`](./.agents/skills/mikrotik-hotspot-guide/SKILL.md) — Beginner-friendly plain HTML/CSS/JS guide (**no Node.js**, single folder `hotspot-nama-wifi/` ready for Winbox).
