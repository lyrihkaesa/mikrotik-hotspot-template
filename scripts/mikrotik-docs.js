export const PAGE_DOCS = {
  'login.html': {
    id: {
      title: 'login.html — Halaman Login Utama',
      when: 'Ditampilkan otomatis oleh MikroTik saat user yang belum login mencoba membuka website HTTP/HTTPS (captive portal).',
      tips: 'Wajib punya form POST ke $(link-login-only). Jika CHAP aktif ($(if chap-id)), password harus di-hash MD5 menggunakan md5.js.',
    },
    en: {
      title: 'login.html — Main Login Page',
      when: 'Automatically served by MikroTik when an unauthenticated user requests any HTTP/HTTPS site (captive portal).',
      tips: 'Must contain a form posting to $(link-login-only). When CHAP is enabled ($(if chap-id)), hash the password with md5.js.',
    },
    vars: ['$(link-login-only)', '$(link-orig)', '$(link-orig-esc)', '$(mac-esc)', '$(chap-id)', '$(chap-challenge)', '$(trial)', '$(error)', '$(popup)'],
  },
  'alogin.html': {
    id: {
      title: 'alogin.html — Redirect Setelah Login Berhasil',
      when: 'Ditampilkan sesaat setelah autentikasi berhasil sebelum mengarahkan user ke URL tujuan awal.',
      tips: 'Juga bertugas membuka popup status.html jika $(popup) bernilai true.',
    },
    en: {
      title: 'alogin.html — Post-Login Redirect Page',
      when: 'Shown briefly after successful login before redirecting the user to their original destination URL.',
      tips: 'Also opens the status.html popup window when $(popup) is true.',
    },
    vars: ['$(link-redirect)', '$(link-redirect-esc)', '$(link-status)', '$(popup)'],
  },
  'status.html': {
    id: {
      title: 'status.html — Dashboard Status Sesi Aktif',
      when: 'Ditampilkan saat user sudah login dan membuka alamat hotspot (atau dari popup setelah login).',
      tips: 'Gunakan $(refresh-timeout-secs) untuk auto-refresh statistik. Tampilkan tombol Logout hanya jika $(if login-by-mac != \'yes\').',
    },
    en: {
      title: 'status.html — Active Session Status Dashboard',
      when: 'Shown when a logged-in user visits the hotspot address (or inside the post-login popup).',
      tips: 'Use $(refresh-timeout-secs) for auto-refreshing stats. Hide Logout when $(if login-by-mac != \'yes\') is false.',
    },
    vars: ['$(username)', '$(login-by)', '$(login-by-mac)', '$(ip)', '$(bytes-in-nice)', '$(bytes-out-nice)', '$(uptime)', '$(session-time-left)', '$(refresh-timeout)', '$(refresh-timeout-secs)', '$(blocked)', '$(advert-pending)', '$(link-advert)', '$(link-logout)'],
  },
  'logout.html': {
    id: {
      title: 'logout.html — Halaman Setelah Logout',
      when: 'Ditampilkan setelah user menekan tombol Keluar / Logout untuk mengakhiri sesi.',
      tips: 'Tampilkan ringkasan sesi (durasi, kuota terpakai) dan tombol untuk kembali ke $(link-login).',
    },
    en: {
      title: 'logout.html — Post-Logout Summary Page',
      when: 'Shown after a user clicks Logout to terminate their session.',
      tips: 'Display the session summary (uptime, data used) and a button pointing back to $(link-login).',
    },
    vars: ['$(username)', '$(ip)', '$(mac)', '$(uptime)', '$(session-time-left)', '$(bytes-in-nice)', '$(bytes-out-nice)', '$(link-login)'],
  },
  'error.html': {
    id: {
      title: 'error.html — Halaman Error Umum Hotspot',
      when: 'Ditampilkan saat terjadi error fatal/sistem di luar kegagalan input form login.',
      tips: 'Tampilkan pesan $(error) dengan jelas dan sediakan tombol kembali ke $(link-login).',
    },
    en: {
      title: 'error.html — General Hotspot Error Page',
      when: 'Shown when a fatal/system error occurs outside normal login form validation.',
      tips: 'Clearly show $(error) and provide a button linking back to $(link-login).',
    },
    vars: ['$(error)', '$(link-login)'],
  },
  'radvert.html': {
    id: {
      title: 'radvert.html — Halaman Iklan (Advertisement)',
      when: 'Ditampilkan saat fitur advertisement di Hotspot User Profile aktif.',
      tips: 'Memuat redirect ke $(link-redirect) dan kembali ke $(link-orig-esc) secara otomatis.',
    },
    en: {
      title: 'radvert.html — Advertisement Redirect Page',
      when: 'Shown when advertisements are enabled in the Hotspot User Profile.',
      tips: 'Automatically opens $(link-redirect) and redirects back to $(link-orig-esc).',
    },
    vars: ['$(link-orig)', '$(link-orig-esc)', '$(link-redirect)', '$(link-redirect-esc)'],
  },
  'redirect.html': {
    id: {
      title: 'redirect.html — Redirect HTTP Internal',
      when: 'File internal RouterOS untuk mengarahkan browser ke halaman tujuan dengan status HTTP.',
      tips: 'Biasanya tidak perlu diubah desainnya; jaga variabel $(http-status) & $(http-header) tetap utuh.',
    },
    en: {
      title: 'redirect.html — Internal HTTP Redirect',
      when: 'Internal RouterOS file used to redirect browsers with the proper HTTP status/header.',
      tips: 'Usually no styling needed; keep $(http-status) & $(http-header) intact.',
    },
    vars: ['$(http-status)', '$(http-header)', '$(link-redirect)'],
  },
  'rlogin.html': {
    id: {
      title: 'rlogin.html — Redirect Login Internal',
      when: 'File internal RouterOS untuk redirect klien ke halaman login hotspot.',
      tips: 'Biasanya tidak perlu diubah desainnya; biarkan tetap ringan dan utuh.',
    },
    en: {
      title: 'rlogin.html — Internal Login Redirect',
      when: 'Internal RouterOS file used to redirect clients to the hotspot login page.',
      tips: 'Usually no styling needed; keep it lightweight and intact.',
    },
    vars: ['$(http-status)', '$(http-header)', '$(link-login)'],
  },
};

export const EXTRA_FILES_DOCS = [
  {
    file: 'errors.txt',
    id: 'Daftar terjemahan pesan error MikroTik (bisa diterjemahkan ke Bahasa Indonesia).',
    en: 'Mapping of MikroTik error messages shown via $(error) (can be translated).',
  },
  {
    file: 'md5.js',
    id: 'Library hash MD5 lokal untuk autentikasi CHAP di login.html (wajib ada).',
    en: 'Local MD5 hashing library required for CHAP login authentication (keep intact).',
  },
  {
    file: 'api.json',
    id: 'Template respon JSON untuk Captive Portal API (RFC 8908) di perangkat modern.',
    en: 'JSON response template for the Captive Portal API (RFC 8908) on modern OSes.',
  },
  {
    file: 'xml/*',
    id: 'Template WISPr (XML) untuk login otomatis aplikasi hotspot / OS lama.',
    en: 'WISPr (XML) templates used by automated hotspot login clients.',
  },
  {
    file: 'css/output.css',
    id: 'Hasil compile Tailwind CSS v4 (otomatis dibuat oleh npm run build, jangan edit manual).',
    en: 'Compiled Tailwind CSS v4 output (auto-generated by npm run build, do not edit manually).',
  },
  {
    file: 'js/alpine-3.14.8/cdn.min.js',
    id: 'Alpine.js lokal untuk interaktivitas tab Voucher/Member tanpa internet (CDN).',
    en: 'Bundled local Alpine.js for Voucher/Member tabs without requiring internet/CDN.',
  },
];

export const VARIABLE_GROUPS = [
  {
    id: 'Link & Redirect',
    en: 'Links & Redirects',
    items: [
      { v: '$(link-login)', id: 'URL ke halaman login beserta parameter tujuan.', en: 'Login page URL including destination parameter.' },
      { v: '$(link-login-only)', id: 'URL dasar halaman login (target action form POST).', en: 'Base login URL without extra parameters (form POST action).' },
      { v: '$(link-logout)', id: 'URL untuk mengakhiri sesi (logout).', en: 'URL to disconnect/logout the current session.' },
      { v: '$(link-status)', id: 'URL ke halaman status.html.', en: 'URL pointing to status.html.' },
      { v: '$(link-orig)', id: 'URL asli yang awalnya ingin dibuka user.', en: 'Original URL requested by the user before login.' },
      { v: '$(link-redirect)', id: 'URL tujuan redirect setelah login/iklan.', en: 'Redirect target URL after login/advertisement.' },
      { v: '$(link-advert)', id: 'URL halaman iklan yang wajib dibuka.', en: 'Pending advertisement URL.' },
    ],
  },
  {
    id: 'Klien & Jaringan',
    en: 'Client & Network',
    items: [
      { v: '$(username)', id: 'Username atau kode voucher yang sedang login.', en: 'Logged-in username or voucher code.' },
      { v: '$(ip)', id: 'Alamat IP perangkat user.', en: 'Client device IPv4 address.' },
      { v: '$(mac)', id: 'Alamat MAC perangkat user.', en: 'Client device MAC address.' },
      { v: '$(mac-esc)', id: 'Alamat MAC versi URL-encoded (aman untuk query string).', en: 'URL-encoded MAC address (safe for query strings).' },
      { v: '$(hostname)', id: 'Domain/hostname server hotspot.', en: 'Hotspot server hostname/domain.' },
      { v: '$(trial)', id: 'Bernilai yes jika akses trial aktif.', en: 'Equals "yes" when trial access is enabled.' },
    ],
  },
  {
    id: 'Sesi & Kuota',
    en: 'Session & Usage',
    items: [
      { v: '$(uptime)', id: 'Lama waktu user sudah terhubung.', en: 'Total time connected in the current session.' },
      { v: '$(session-time-left)', id: 'Sisa waktu sesi user (kosong jika unlimited).', en: 'Remaining session time (empty if unlimited).' },
      { v: '$(bytes-in-nice)', id: 'Total data upload (format mudah dibaca, mis. MiB).', en: 'Human-readable upload traffic (e.g. MiB).' },
      { v: '$(bytes-out-nice)', id: 'Total data download (format mudah dibaca, mis. MiB).', en: 'Human-readable download traffic (e.g. MiB).' },
      { v: '$(refresh-timeout)', id: 'Label interval auto-refresh status.', en: 'Status auto-refresh interval label.' },
      { v: '$(refresh-timeout-secs)', id: 'Interval auto-refresh status dalam detik.', en: 'Status auto-refresh interval in seconds.' },
    ],
  },
  {
    id: 'Kondisional & Auth (CHAP vs PAP)',
    en: 'Conditionals & Auth (CHAP vs PAP)',
    items: [
      { v: '$(if cond)...$(elif cond)...$(else)...$(endif)', id: 'Percabangan logika langsung di dalam HTML RouterOS.', en: 'Conditional branching evaluated directly by RouterOS.' },
      { v: '$(chap-id) & $(chap-challenge)', id: 'CHAP (Challenge-Handshake Authentication Protocol): metode login default MikroTik agar password tidak dikirim polos. Browser mengacak chap-id + password + chap-challenge dengan md5.js menjadi hash MD5 sebelum dikirim ke router.', en: 'CHAP (Challenge-Handshake Authentication Protocol): MikroTik default login method so passwords are never sent in plain text. The browser hashes chap-id + password + chap-challenge with md5.js before sending.' },
      { v: 'HTTP PAP (Tanpa CHAP)', id: 'Password dikirim langsung apa adanya ke router (hanya terjadi jika HTTP CHAP dimatikan di Server Profile).', en: 'Sends password directly without hashing (only active when HTTP CHAP is disabled in Server Profile).' },
      { v: '$(error)', id: 'Pesan error hasil terjemahan dari errors.txt.', en: 'Formatted error message mapped via errors.txt.' },
      { v: '*-esc', id: 'Tambahkan -esc di akhir variabel agar aman di URL/JS.', en: 'Append -esc to URL-encode any variable safely.' },
    ],
  },
];
