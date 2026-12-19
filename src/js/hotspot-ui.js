(function () {
  var THEME_KEY = 'hotspot_theme';
  var LANG_KEY = 'hotspot_lang';

  var I18N = {
    id: {
      login_prompt: 'Tolong masuk untuk menggunakan layanan internet hotspot',
      trial_prefix: 'Tersedia Trial Gratis, ',
      trial_link: 'klik disini',
      tab_voucher: 'Voucher',
      tab_member: 'Anggota',
      ph_voucher: 'Kode Voucher',
      ph_username: 'Nama Pengguna',
      ph_password: 'Kata Sandi',
      btn_login: 'Masuk',
      alogin_title: 'Anda sudah masuk',
      alogin_desc: 'Jika tidak otomatis dialihkan, klik ',
      alogin_link: 'disini',
      status_badge: 'Terhubung',
      status_hi_trial: 'Halo, pengguna trial!',
      status_hi_user: 'Halo, ',
      status_sub: 'Status koneksi hotspot aktif Anda saat ini.',
      lbl_ip: 'IP Address',
      lbl_mac: 'MAC Address',
      lbl_bytes: 'Bytes Up / Down',
      lbl_uptime_left: 'Terhubung / Sisa',
      lbl_uptime: 'Terhubung',
      lbl_duration: 'Durasi Sesi',
      lbl_time_left: 'Sisa Waktu',
      lbl_status: 'Status',
      lbl_refresh: 'Refresh Status',
      advert_req: 'Iklan diperlukan',
      btn_logout: 'Keluar (Log out)',
      logout_title: 'Anda telah keluar!',
      logout_sub: 'Ringkasan sesi hotspot Anda.',
      lbl_username: 'Username',
      btn_relogin: 'Masuk Kembali',
      error_title: 'Terjadi Kesalahan Hotspot',
      btn_back_login: 'Kembali ke Halaman Login',
      radvert_title: 'Iklan Hotspot',
      radvert_desc_1: 'Jika tidak otomatis terbuka, buka ',
      radvert_link: 'halaman iklan',
      radvert_desc_2: ' secara manual.',
    },
    en: {
      login_prompt: 'Please log in to use the hotspot internet service',
      trial_prefix: 'Free trial is available, ',
      trial_link: 'click here',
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
      lbl_bytes: 'Bytes Up / Down',
      lbl_uptime_left: 'Connected / Left',
      lbl_uptime: 'Connected',
      lbl_duration: 'Session Time',
      lbl_time_left: 'Time Left',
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
    },
  };

  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || 'dark';
    } catch (e) {
      return 'dark';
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

  function applyTheme(theme) {
    var root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    var btn = document.getElementById('hs-theme-btn');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀' : '☾';
      btn.title = theme === 'dark' ? 'Light mode' : 'Dark mode';
    }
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

    var lBtn = document.getElementById('hs-lang-btn');
    if (lBtn) lBtn.textContent = lang.toUpperCase();
  }

  function mountControls() {
    if (document.getElementById('hs-controls')) return;
    var wrap = document.createElement('div');
    wrap.id = 'hs-controls';
    wrap.className = 'fixed top-3 right-3 z-50 flex items-center gap-1.5';

    var langBtn = document.createElement('button');
    langBtn.id = 'hs-lang-btn';
    langBtn.type = 'button';
    langBtn.className =
      'px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-gray-300 bg-white/90 text-gray-800 hover:border-lime-500 dark:border-gray-700 dark:bg-gray-900/90 dark:text-gray-100 cursor-pointer transition-colors';
    langBtn.addEventListener('click', function () {
      applyLang(getLang() === 'id' ? 'en' : 'id');
    });

    var themeBtn = document.createElement('button');
    themeBtn.id = 'hs-theme-btn';
    themeBtn.type = 'button';
    themeBtn.className =
      'w-8 h-7 flex items-center justify-center rounded-lg text-sm border border-gray-300 bg-white/90 text-gray-800 hover:border-lime-500 dark:border-gray-700 dark:bg-gray-900/90 dark:text-gray-100 cursor-pointer transition-colors';
    themeBtn.addEventListener('click', function () {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    });

    wrap.appendChild(langBtn);
    wrap.appendChild(themeBtn);
    document.body.appendChild(wrap);
  }

  // Expose helper so Alpine.js <template x-if> re-applies translations when switching tabs
  window.hotspotApplyLang = function () {
    applyLang(getLang());
  };

  // Apply theme immediately to avoid flash
  applyTheme(getTheme());

  document.addEventListener('DOMContentLoaded', function () {
    mountControls();
    applyTheme(getTheme());
    applyLang(getLang());
  });
})();
