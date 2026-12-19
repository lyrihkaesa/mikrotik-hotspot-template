(function () {
  var THEME_KEY = 'hotspot_theme';
  var LANG_KEY = 'hotspot_lang';

  var I18N = {
    id: {
      login_prompt: 'Tolong masuk untuk menggunakan layanan internet hotspot',
      trial_prefix: 'Tersedia uji coba gratis, ',
      trial_link: 'Uji coba gratis',
      tab_voucher: 'Voucher',
      tab_member: 'Anggota',
      ph_voucher: 'Kode Voucher',
      ph_username: 'Nama Pengguna',
      ph_password: 'Kata Sandi',
      btn_login: 'Masuk',
      alogin_title: 'Anda sudah masuk',
      alogin_desc: 'Jika tidak otomatis dialihkan, klik ',
      alogin_link: 'di sini',
      status_badge: 'Terhubung',
      status_hi_trial: 'Halo, pengguna uji coba!',
      status_hi_user: 'Halo, ',
      status_sub: 'Status koneksi hotspot aktif Anda saat ini.',
      lbl_ip: 'Alamat IP',
      lbl_mac: 'Alamat MAC',
      lbl_bytes: 'Unggah / Unduh',
      lbl_uptime_left: 'Terhubung / Sisa',
      lbl_uptime: 'Terhubung',
      lbl_duration: 'Durasi Sesi',
      lbl_time_left: 'Sisa Waktu',
      lbl_quota_left: 'Sisa Kuota',
      lbl_quota_total: 'Total Kuota',
      lbl_login_by: 'Metode Masuk',
      lbl_status: 'Status',
      lbl_refresh: 'Perbarui Status',
      advert_req: 'Iklan diperlukan',
      btn_logout: 'Keluar',
      logout_title: 'Anda telah keluar!',
      logout_sub: 'Ringkasan sesi hotspot Anda.',
      lbl_username: 'Nama Pengguna',
      btn_relogin: 'Masuk Kembali',
      error_title: 'Terjadi Kesalahan Hotspot',
      btn_back_login: 'Kembali ke Halaman Masuk',
      radvert_title: 'Iklan Hotspot',
      radvert_desc_1: 'Jika tidak otomatis terbuka, buka ',
      radvert_link: 'halaman iklan',
      radvert_desc_2: ' secara manual.',
      theme_light: 'Tema Terang',
      theme_dark: 'Tema Gelap',
      theme_system: 'Ikuti Sistem',
      copied: 'Tersalin!',
      copy_hint: 'Klik untuk menyalin',
    },
    en: {
      login_prompt: 'Please log in to use the hotspot internet service',
      trial_prefix: 'Free trial is available, ',
      trial_link: 'Free trial',
      tab_voucher: 'Voucher',
      tab_member: 'Member',
      ph_voucher: 'Voucher Code',
      ph_username: 'Username',
      ph_password: 'Password',
      btn_login: 'Log In',
      alogin_title: 'You are logged in',
      alogin_desc: 'If nothing happens, click ',
      alogin_link: 'here',
      status_badge: 'Connected',
      status_hi_trial: 'Hi, trial user!',
      status_hi_user: 'Hi, ',
      status_sub: 'Your active hotspot session details.',
      lbl_ip: 'IP Address',
      lbl_mac: 'MAC Address',
      lbl_bytes: 'Upload / Download',
      lbl_uptime_left: 'Connected / Left',
      lbl_uptime: 'Connected',
      lbl_duration: 'Session Time',
      lbl_time_left: 'Time Left',
      lbl_quota_left: 'Quota Left',
      lbl_quota_total: 'Total Quota',
      lbl_login_by: 'Login Method',
      lbl_status: 'Status',
      lbl_refresh: 'Status Refresh',
      advert_req: 'Advertisement required',
      btn_logout: 'Log out',
      logout_title: 'You have just logged out!',
      logout_sub: 'Summary of your hotspot session.',
      lbl_username: 'Username',
      btn_relogin: 'Log In Again',
      error_title: 'Hotspot Error',
      btn_back_login: 'Back to Login Page',
      radvert_title: 'Hotspot Advertisement',
      radvert_desc_1: 'If nothing happens, open the ',
      radvert_link: 'advertisement page',
      radvert_desc_2: ' manually.',
      theme_light: 'Light Theme',
      theme_dark: 'Dark Theme',
      theme_system: 'System Theme',
      copied: 'Copied!',
      copy_hint: 'Click to copy',
    },
  };

  var ICONS = {
    light:
      '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    dark:
      '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    system:
      '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/></svg>',
  };

  var systemMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
      return 'system';
    } catch (e) {
      return 'system';
    }
  }

  function getLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      return saved === 'en' ? 'en' : 'id';
    } catch (e) {
      return 'id';
    }
  }

  function resolveIsDark(mode) {
    if (mode === 'dark') return true;
    if (mode === 'light') return false;
    return systemMedia ? systemMedia.matches : true;
  }

  function updateThemeButtons(activeMode) {
    var dict = I18N[getLang()] || I18N.id;
    var modes = ['light', 'dark', 'system'];
    for (var i = 0; i < modes.length; i++) {
      var m = modes[i];
      var btn = document.getElementById('hs-theme-' + m);
      if (!btn) continue;
      var active = m === activeMode;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.title = dict['theme_' + m] || m;
      btn.className =
        'w-7 h-7 flex items-center justify-center rounded-lg transition-all cursor-pointer ' +
        (active
          ? 'bg-gray-100 text-lime-600 shadow-xs ring-1 ring-gray-200 dark:bg-gray-800 dark:text-lime-400 dark:ring-gray-700'
          : 'text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-200');
    }
  }

  function updateLangButtons(lang) {
    var langs = ['id', 'en'];
    for (var i = 0; i < langs.length; i++) {
      var l = langs[i];
      var btn = document.getElementById('hs-lang-' + l);
      if (!btn) continue;
      var active = l === lang;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.className =
        'px-2 h-7 flex items-center justify-center rounded-lg text-[11px] font-semibold tracking-wide transition-all cursor-pointer ' +
        (active
          ? 'bg-gray-100 text-gray-900 shadow-xs ring-1 ring-gray-200 dark:bg-gray-800 dark:text-white dark:ring-gray-700'
          : 'text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-200');
    }
  }

  function applyTheme(mode) {
    var root = document.documentElement;
    if (resolveIsDark(mode)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch (e) {}
    updateThemeButtons(mode);
  }

  function applyLang(lang) {
    var dict = I18N[lang] || I18N.id;
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      if (dict[key] !== undefined) nodes[i].textContent = dict[key];
    }

    var placeholders = document.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < placeholders.length; j++) {
      var pKey = placeholders[j].getAttribute('data-i18n-placeholder');
      if (dict[pKey] !== undefined) placeholders[j].setAttribute('placeholder', dict[pKey]);
    }

    var values = document.querySelectorAll('[data-i18n-value]');
    for (var k = 0; k < values.length; k++) {
      var vKey = values[k].getAttribute('data-i18n-value');
      if (dict[vKey] !== undefined) values[k].value = dict[vKey];
    }

    updateLangButtons(lang);
    updateThemeButtons(getTheme());
  }

  function mountControls() {
    if (document.getElementById('hs-controls')) return;
    var wrap = document.createElement('div');
    wrap.id = 'hs-controls';
    wrap.className =
      'fixed top-3.5 right-3.5 z-50 inline-flex items-center gap-1 p-1 rounded-xl border border-gray-200/90 bg-white/85 backdrop-blur-md shadow-sm dark:border-gray-800 dark:bg-gray-900/85';

    // Segmented language switcher (ID / EN)
    var langGroup = document.createElement('div');
    langGroup.className = 'flex items-center gap-0.5';
    ['id', 'en'].forEach(function (l) {
      var btn = document.createElement('button');
      btn.id = 'hs-lang-' + l;
      btn.type = 'button';
      btn.textContent = l.toUpperCase();
      btn.addEventListener('click', function () {
        applyLang(l);
      });
      langGroup.appendChild(btn);
    });

    // Subtle divider
    var divider = document.createElement('div');
    divider.className = 'w-px h-4 mx-0.5 bg-gray-200 dark:bg-gray-800';

    // Filament-style 3-way segmented theme switcher (Light / Dark / System)
    var themeGroup = document.createElement('div');
    themeGroup.className = 'flex items-center gap-0.5';

    ['light', 'dark', 'system'].forEach(function (mode) {
      var btn = document.createElement('button');
      btn.id = 'hs-theme-' + mode;
      btn.type = 'button';
      btn.innerHTML = ICONS[mode];
      btn.addEventListener('click', function () {
        applyTheme(mode);
      });
      themeGroup.appendChild(btn);
    });

    wrap.appendChild(langGroup);
    wrap.appendChild(divider);
    wrap.appendChild(themeGroup);
    document.body.appendChild(wrap);
  }

  if (systemMedia && systemMedia.addEventListener) {
    systemMedia.addEventListener('change', function () {
      if (getTheme() === 'system') applyTheme('system');
    });
  }

  window.hotspotApplyLang = function () {
    applyLang(getLang());
  };

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function bindCopyButtons() {
    var nodes = document.querySelectorAll('[data-copy-value]');
    for (var i = 0; i < nodes.length; i++) {
      (function (el) {
        if (el.getAttribute('data-copy-bound') === '1') return;
        el.setAttribute('data-copy-bound', '1');
        var dict = I18N[getLang()] || I18N.id;
        el.title = dict.copy_hint;
        el.addEventListener('click', function () {
          var val = el.getAttribute('data-copy-value') || el.textContent.trim();
          if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(val).catch(function () {
              fallbackCopy(val);
            });
          } else {
            fallbackCopy(val);
          }
          var orig = el.textContent;
          var curDict = I18N[getLang()] || I18N.id;
          el.textContent = curDict.copied;
          setTimeout(function () {
            el.textContent = orig;
          }, 1000);
        });
      })(nodes[i]);
    }
  }

  // Apply theme immediately to avoid flash
  applyTheme(getTheme());

  document.addEventListener('DOMContentLoaded', function () {
    mountControls();
    applyTheme(getTheme());
    applyLang(getLang());
    bindCopyButtons();
  });
})();
