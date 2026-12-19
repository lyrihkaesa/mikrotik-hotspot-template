import { PAGE_DOCS, EXTRA_FILES_DOCS, VARIABLE_GROUPS } from './mikrotik-docs.js';
import { PREVIEW_PAGES } from './mikrotik-template.js';

export function buildStudioHtml({ currentPage, currentScenario, scenarios, modeLabel }) {
  const serialized = JSON.stringify({
    currentPage,
    currentScenario,
    scenarios,
    pages: PREVIEW_PAGES,
    pageDocs: PAGE_DOCS,
    extraFiles: EXTRA_FILES_DOCS,
    varGroups: VARIABLE_GROUPS,
    modeLabel,
  }).replace(/</g, '\\u003c');

  const isDist = modeLabel === 'DIST PREVIEW';

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MikroTik Hotspot Studio — ${modeLabel}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      background: #020617;
      color: #e2e8f0;
      font: 13px/1.45 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      overflow: hidden;
    }
    .studio {
      display: grid;
      grid-template-columns: 340px 1fr;
      height: 100vh;
      width: 100vw;
    }
    /* Left Sidebar */
    .sidebar {
      background: #0f172a;
      border-right: 1px solid #1e293b;
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }
    .sb-header {
      padding: 14px 16px;
      border-bottom: 1px solid #1e293b;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .sb-brand {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .sb-brand strong { font-size: 14px; color: #f8fafc; letter-spacing: -0.01em; }
    .sb-badge {
      display: inline-block;
      width: fit-content;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 2px 6px;
      border-radius: 5px;
      background: ${isDist ? 'rgba(14,165,233,0.18)' : 'rgba(132,204,22,0.15)'};
      color: ${isDist ? '#38bdf8' : '#a3e635'};
      border: 1px solid ${isDist ? 'rgba(14,165,233,0.4)' : 'rgba(132,204,22,0.35)'};
    }
    .lang-btn {
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .lang-btn:hover { border-color: #84cc16; }

    .sb-controls {
      padding: 12px 16px;
      border-bottom: 1px solid #1e293b;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .field label {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .field select {
      width: 100%;
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 7px 10px;
      font: inherit;
      font-size: 12.5px;
      cursor: pointer;
    }
    .field select:focus { outline: none; border-color: #84cc16; }

    .sb-tabs {
      display: flex;
      border-bottom: 1px solid #1e293b;
      padding: 0 12px;
      gap: 2px;
    }
    .sb-tab {
      flex: 1;
      background: transparent;
      color: #94a3b8;
      border: none;
      border-bottom: 2px solid transparent;
      padding: 9px 6px;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .sb-tab.active {
      color: #a3e635;
      border-bottom-color: #84cc16;
    }

    .sb-body {
      flex: 1;
      overflow-y: auto;
      padding: 14px 16px;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 10px;
      padding: 11px 12px;
      margin-bottom: 10px;
    }
    .card-title { font-size: 13px; font-weight: 700; color: #f8fafc; margin-bottom: 5px; }
    .card p { margin: 0 0 6px; color: #cbd5e1; font-size: 12px; }
    .card p:last-child { margin-bottom: 0; }
    .tip { color: #a3e635 !important; font-size: 11.5px !important; }
    .chip {
      display: inline-block;
      background: #0f172a;
      color: #a3e635;
      border: 1px solid #365314;
      border-radius: 6px;
      padding: 2px 7px;
      margin: 2px 3px 2px 0;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 11px;
      cursor: pointer;
    }
    .chip:hover { background: #1a2e05; }
    .file-row {
      display: block;
      width: 100%;
      text-align: left;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 8px 10px;
      margin-bottom: 6px;
      color: #e2e8f0;
      cursor: pointer;
      font: inherit;
    }
    .file-row:hover { border-color: #84cc16; }
    .file-row.active { border-color: #84cc16; background: #1a2e05; }
    .file-name { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 700; color: #a3e635; }
    .file-desc { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
    .var-item { padding: 6px 0; border-bottom: 1px solid #334155; }
    .var-item:last-child { border-bottom: none; }
    .var-desc { font-size: 11.5px; color: #cbd5e1; margin-top: 3px; }

    .sb-footer {
      padding: 10px 16px;
      border-top: 1px solid #1e293b;
      font-size: 11px;
      color: #64748b;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .sb-footer a {
      color: #a3e635;
      text-decoration: none;
      font-weight: 500;
    }
    .sb-footer a:hover { text-decoration: underline; }

    /* Right Preview Stage */
    .stage-wrap {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
      background: radial-gradient(circle at top, #0f172a 0%, #020617 70%);
    }
    .stage-bar {
      height: 50px;
      padding: 0 18px;
      border-bottom: 1px solid #1e293b;
      background: rgba(15, 23, 42, 0.85);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-shrink: 0;
    }
    .device-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .device-select {
      background: #020617;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 7px;
      padding: 5px 9px;
      font: inherit;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
    }
    .device-select:focus { outline: none; border-color: #84cc16; }
    .dim-group {
      display: flex;
      align-items: center;
      gap: 4px;
      background: #020617;
      border: 1px solid #334155;
      border-radius: 7px;
      padding: 2px 6px;
      font-family: ui-monospace, monospace;
      font-size: 12px;
      color: #64748b;
    }
    .dim-input {
      width: 50px;
      background: transparent;
      border: none;
      color: #e2e8f0;
      font: inherit;
      font-size: 12px;
      text-align: center;
      padding: 3px 0;
    }
    .dim-input:focus { outline: none; color: #a3e635; }
    .dim-input::-webkit-inner-spin-button,
    .dim-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
    .stage-meta {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #94a3b8;
      font-family: ui-monospace, monospace;
    }
    .icon-btn {
      background: #1e293b;
      color: #e2e8f0;
      border: 1px solid #334155;
      border-radius: 6px;
      padding: 5px 10px;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
    }
    .icon-btn:hover { border-color: #84cc16; }

    .stage {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      overflow: auto;
    }
    .frame-shell {
      background: #0b1120;
      border: 1px solid #334155;
      border-radius: 12px;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.55);
      overflow: hidden;
      transition: width 0.22s ease, height 0.22s ease, border-radius 0.22s ease;
      display: flex;
      flex-direction: column;
      max-width: 100%;
      max-height: 100%;
    }
    .frame-shell.mobile {
      border-width: 8px;
      border-color: #1e293b;
      border-radius: 28px;
    }
    .frame-shell.tablet {
      border-width: 8px;
      border-color: #1e293b;
      border-radius: 18px;
    }
    .frame-shell iframe {
      width: 100%;
      height: 100%;
      border: 0;
      background: #030712;
      flex: 1;
    }

    @media (max-width: 900px) {
      .studio {
        grid-template-columns: 1fr;
        grid-template-rows: 46vh 54vh;
      }
      .sidebar { height: 46vh; border-right: none; border-bottom: 1px solid #1e293b; }
      .stage-wrap { height: 54vh; }
    }
  </style>
</head>
<body>
  <div class="studio">
    <aside class="sidebar">
      <div class="sb-header">
        <div class="sb-brand">
          <strong>MikroTik Hotspot Studio</strong>
          <span class="sb-badge">${modeLabel}</span>
        </div>
        <button class="lang-btn" id="lang-btn" type="button">ID</button>
      </div>

      <div class="sb-controls">
        <div class="field">
          <label for="page-select" id="lbl-page">Halaman Template</label>
          <select id="page-select"></select>
        </div>
        <div class="field">
          <label for="scen-select" id="lbl-scen">Skenario Variabel</label>
          <select id="scen-select"></select>
        </div>
      </div>

      <div class="sb-tabs">
        <button class="sb-tab active" data-tab="page" id="tab-page" type="button">Halaman</button>
        <button class="sb-tab" data-tab="files" id="tab-files" type="button">Semua File</button>
        <button class="sb-tab" data-tab="vars" id="tab-vars" type="button">Variabel</button>
      </div>

      <div class="sb-body" id="sb-body"></div>

      <div class="sb-footer">
        <a href="https://manual.mikrotik.com/docs/authentication-authorization-accounting/hotspot-captive-portal" target="_blank" rel="noopener noreferrer" id="sb-docs-link">↗ Dokumentasi Resmi MikroTik</a>
        <span id="sb-footer">Tidak ikut masuk ke dist/ saat npm run build</span>
      </div>
    </aside>

    <section class="stage-wrap">
      <header class="stage-bar">
        <div class="device-bar">
          <select class="device-select" id="device-select" aria-label="Preset ukuran layar">
            <option value="responsive">Responsive (100%)</option>
            <option value="galaxy-a55">Samsung Galaxy A55</option>
            <option value="galaxy-s24">Samsung Galaxy S24</option>
            <option value="iphone-15">iPhone 15 / 16</option>
            <option value="android-sm">Android Compact</option>
            <option value="tablet">Tablet / iPad</option>
            <option value="desktop">Desktop (1280×720)</option>
            <option value="custom">Custom</option>
          </select>
          <div class="dim-group" id="dim-group">
            <input type="number" class="dim-input" id="vp-w" min="240" max="2560" aria-label="Width px" />
            <span>×</span>
            <input type="number" class="dim-input" id="vp-h" min="320" max="2560" aria-label="Height px" />
          </div>
          <button class="icon-btn" id="rotate-btn" type="button" title="Putar layar (Portrait / Landscape)">⇄</button>
        </div>
        <div class="stage-meta">
          <button class="icon-btn" id="reload-btn" type="button" title="Reload preview">↻</button>
          <button class="icon-btn" id="open-btn" type="button" title="Buka di tab baru">↗</button>
        </div>
      </header>

      <div class="stage">
        <div class="frame-shell desktop" id="frame-shell" style="width:100%;height:100%;">
          <iframe id="preview-frame" title="Hotspot Preview"></iframe>
        </div>
      </div>
    </section>
  </div>

  <script>
    (function () {
      var DATA = ${serialized};
      var DEVICES = {
        'responsive': { w: 0, h: 0, cls: 'desktop' },
        'galaxy-a55': { w: 412, h: 915, cls: 'mobile' },
        'galaxy-s24': { w: 360, h: 780, cls: 'mobile' },
        'iphone-15': { w: 393, h: 852, cls: 'mobile' },
        'android-sm': { w: 360, h: 800, cls: 'mobile' },
        'tablet': { w: 768, h: 1024, cls: 'tablet' },
        'desktop': { w: 1280, h: 720, cls: 'desktop' }
      };

      var lang = localStorage.getItem('mt-lang') || 'id';
      var device = localStorage.getItem('mt-device') || 'galaxy-a55';
      var customW = parseInt(localStorage.getItem('mt-vp-w') || '412', 10);
      var customH = parseInt(localStorage.getItem('mt-vp-h') || '915', 10);
      var activeTab = 'page';
      var currentPage = DATA.currentPage;
      var currentScenario = DATA.currentScenario;
      var fieldToggles = {
        'mac': true,
        'remain-bytes-total-nice': true,
        'limit-bytes-total': true,
        'session-time-left': true,
        'refresh-timeout': true,
        'blocked': false
      };
      var FIELD_META = [
        { key: 'mac', id: 'Alamat MAC ($(mac))', en: 'MAC Address ($(mac))' },
        { key: 'remain-bytes-total-nice', id: 'Sisa Kuota ($(remain-bytes-total-nice))', en: 'Quota Left ($(remain-bytes-total-nice))' },
        { key: 'limit-bytes-total', id: 'Total Kuota ($(limit-bytes-total))', en: 'Total Quota ($(limit-bytes-total))' },
        { key: 'session-time-left', id: 'Sisa Waktu ($(session-time-left))', en: 'Time Left ($(session-time-left))' },
        { key: 'refresh-timeout', id: 'Perbarui Status ($(refresh-timeout))', en: 'Status Refresh ($(refresh-timeout))' },
        { key: 'blocked', id: 'Peringatan Iklan ($(blocked))', en: 'Advert Required ($(blocked))' }
      ];

      var langBtn = document.getElementById('lang-btn');
      var lblPage = document.getElementById('lbl-page');
      var lblScen = document.getElementById('lbl-scen');
      var pageSel = document.getElementById('page-select');
      var scenSel = document.getElementById('scen-select');
      var tabPage = document.getElementById('tab-page');
      var tabFiles = document.getElementById('tab-files');
      var tabVars = document.getElementById('tab-vars');
      var sbBody = document.getElementById('sb-body');
      var sbFooter = document.getElementById('sb-footer');
      var sbDocsLink = document.getElementById('sb-docs-link');
      var frameShell = document.getElementById('frame-shell');
      var iframe = document.getElementById('preview-frame');
      var deviceSel = document.getElementById('device-select');
      var dimGroup = document.getElementById('dim-group');
      var vpWInput = document.getElementById('vp-w');
      var vpHInput = document.getElementById('vp-h');
      var rotateBtn = document.getElementById('rotate-btn');
      var reloadBtn = document.getElementById('reload-btn');
      var openBtn = document.getElementById('open-btn');

      function t(idText, enText) { return lang === 'en' ? enText : idText; }

      function copyText(text, el) {
        if (navigator.clipboard) navigator.clipboard.writeText(text);
        var orig = el.textContent;
        el.textContent = t('✓ Tersalin', '✓ Copied');
        setTimeout(function () { el.textContent = orig; }, 900);
      }

      function previewUrl() {
        var url = '/' + currentPage + '?__raw=1&scenario=' + encodeURIComponent(currentScenario);
        if (currentPage === 'status.html') {
          var hide = [];
          var show = [];
          Object.keys(fieldToggles).forEach(function (k) {
            if (k === 'blocked') {
              if (fieldToggles[k]) show.push(k);
              else hide.push(k);
            } else if (!fieldToggles[k]) {
              hide.push(k);
            }
          });
          if (hide.length) url += '&hide=' + encodeURIComponent(hide.join(','));
          if (show.length) url += '&show=' + encodeURIComponent(show.join(','));
        }
        return url;
      }

      function syncFrame() {
        document.cookie = 'mt_scenario=' + encodeURIComponent(currentScenario) + '; path=/';
        var newUrl = '/' + currentPage + '?scenario=' + encodeURIComponent(currentScenario);
        if (window.location.pathname + window.location.search !== newUrl) {
          history.replaceState(null, '', newUrl);
        }
        iframe.src = previewUrl();
      }

      function setFrameSize(w, h, cls) {
        if (!w || !h) {
          frameShell.className = 'frame-shell desktop';
          frameShell.style.width = '100%';
          frameShell.style.height = '100%';
          dimGroup.style.opacity = '0.45';
          rotateBtn.disabled = true;
          vpWInput.value = '';
          vpHInput.value = '';
          return;
        }
        var frameCls = cls || (w <= 480 ? 'mobile' : (w <= 900 ? 'tablet' : 'desktop'));
        frameShell.className = 'frame-shell ' + frameCls;
        frameShell.style.width = w + 'px';
        frameShell.style.height = h + 'px';
        dimGroup.style.opacity = '1';
        rotateBtn.disabled = false;
        vpWInput.value = w;
        vpHInput.value = h;
        customW = w;
        customH = h;
        localStorage.setItem('mt-vp-w', String(w));
        localStorage.setItem('mt-vp-h', String(h));
      }

      function applyDevice(dev) {
        if (dev === 'custom') {
          device = 'custom';
          localStorage.setItem('mt-device', 'custom');
          deviceSel.value = 'custom';
          setFrameSize(customW || 412, customH || 915);
          return;
        }
        device = DEVICES[dev] ? dev : 'galaxy-a55';
        localStorage.setItem('mt-device', device);
        deviceSel.value = device;
        var cfg = DEVICES[device];
        setFrameSize(cfg.w, cfg.h, cfg.cls);
      }

      function renderSelects() {
        pageSel.innerHTML = DATA.pages.map(function (p) {
          var doc = DATA.pageDocs[p];
          var short = doc && doc[lang] ? doc[lang].title.split('—')[1].trim() : '';
          return '<option value="' + p + '"' + (p === currentPage ? ' selected' : '') + '>' + p + (short ? ' · ' + short : '') + '</option>';
        }).join('');

        scenSel.innerHTML = Object.keys(DATA.scenarios).map(function (id) {
          var label = DATA.scenarios[id].label || id;
          return '<option value="' + id + '"' + (id === currentScenario ? ' selected' : '') + '>' + label + '</option>';
        }).join('');
      }

      function renderLabels() {
        langBtn.textContent = lang.toUpperCase();
        lblPage.textContent = t('Halaman Template', 'Template Page');
        lblScen.textContent = t('Skenario Variabel', 'Variable Scenario');
        tabPage.textContent = t('Halaman', 'This Page');
        tabFiles.textContent = t('Semua File', 'All Files');
        tabVars.textContent = t('Variabel', 'Variables');
        sbDocsLink.textContent = t('↗ Dokumentasi Resmi MikroTik', '↗ Official MikroTik Docs');
        sbFooter.textContent = t('Hanya tampil di dev/preview — tidak masuk ke dist/.', 'Dev/preview only — never bundled into dist/.');
      }

      function renderBody() {
        var html = '';
        if (activeTab === 'page') {
          var doc = DATA.pageDocs[currentPage];
          if (doc) {
            var info = doc[lang];
            html += '<div class="card">'
              + '<div class="card-title">' + info.title + '</div>'
              + '<p><strong>' + t('Kapan muncul:', 'When served:') + '</strong> ' + info.when + '</p>'
              + '<p class="tip"><strong>' + t('Tips:', 'Tip:') + '</strong> ' + info.tips + '</p>'
              + '</div>';
            html += '<div class="card">'
              + '<div class="card-title">' + t('Variabel di halaman ini (klik untuk salin)', 'Variables on this page (click to copy)') + '</div>';
            doc.vars.forEach(function (v) {
              html += '<span class="chip" data-copy="' + v.replace(/"/g, '&quot;') + '">' + v + '</span>';
            });
            html += '</div>';

            if (currentPage === 'status.html') {
              html += '<div class="card">'
                + '<div class="card-title">' + t('Show / Hide Field (Preview)', 'Show / Hide Fields (Preview)') + '</div>';
              FIELD_META.forEach(function (f) {
                var checked = fieldToggles[f.key] ? ' checked' : '';
                html += '<label style="display:flex;align-items:center;gap:8px;padding:4px 0;font-size:12px;color:#cbd5e1;cursor:pointer;">'
                  + '<input type="checkbox" class="mt-field-toggle" data-key="' + f.key + '"' + checked + ' style="accent-color:#84cc16;cursor:pointer;" />'
                  + '<span>' + f[lang] + '</span>'
                  + '</label>';
              });
              html += '</div>';
            }
          }
        } else if (activeTab === 'files') {
          Object.keys(DATA.pageDocs).forEach(function (file) {
            var info = DATA.pageDocs[file][lang];
            html += '<button type="button" class="file-row' + (file === currentPage ? ' active' : '') + '" data-page="' + file + '">'
              + '<div class="file-name">' + file + '</div>'
              + '<div class="file-desc">' + info.when + '</div>'
              + '</button>';
          });
          DATA.extraFiles.forEach(function (item) {
            html += '<div class="card" style="padding:8px 10px;margin-bottom:6px;">'
              + '<div class="file-name" style="color:#94a3b8;">' + item.file + '</div>'
              + '<div class="file-desc">' + item[lang] + '</div>'
              + '</div>';
          });
        } else {
          DATA.varGroups.forEach(function (group) {
            html += '<div class="card"><div class="card-title">' + group[lang] + '</div>';
            group.items.forEach(function (item) {
              html += '<div class="var-item">'
                + '<span class="chip" data-copy="' + item.v.replace(/"/g, '&quot;') + '">' + item.v + '</span>'
                + '<div class="var-desc">' + item[lang] + '</div>'
                + '</div>';
            });
            html += '</div>';
          });
        }

        sbBody.innerHTML = html;
        sbBody.querySelectorAll('.chip').forEach(function (el) {
          el.addEventListener('click', function () { copyText(el.getAttribute('data-copy'), el); });
        });
        sbBody.querySelectorAll('.file-row').forEach(function (btn) {
          btn.addEventListener('click', function () {
            currentPage = btn.getAttribute('data-page');
            renderSelects();
            renderBody();
            syncFrame();
          });
        });
        sbBody.querySelectorAll('.mt-field-toggle').forEach(function (cb) {
          cb.addEventListener('change', function () {
            fieldToggles[cb.getAttribute('data-key')] = cb.checked;
            syncFrame();
          });
        });
      }

      function renderAll() {
        renderLabels();
        renderSelects();
        renderBody();
      }

      langBtn.addEventListener('click', function () {
        lang = lang === 'id' ? 'en' : 'id';
        localStorage.setItem('mt-lang', lang);
        renderAll();
      });

      pageSel.addEventListener('change', function () {
        currentPage = pageSel.value;
        renderBody();
        syncFrame();
      });

      scenSel.addEventListener('change', function () {
        currentScenario = scenSel.value;
        syncFrame();
      });

      document.querySelectorAll('.sb-tab').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('.sb-tab').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          activeTab = btn.getAttribute('data-tab');
          renderBody();
        });
      });

      deviceSel.addEventListener('change', function () { applyDevice(deviceSel.value); });

      function onDimInput() {
        var w = Math.max(240, Math.min(2560, parseInt(vpWInput.value, 10) || 412));
        var h = Math.max(320, Math.min(2560, parseInt(vpHInput.value, 10) || 915));
        device = 'custom';
        deviceSel.value = 'custom';
        localStorage.setItem('mt-device', 'custom');
        setFrameSize(w, h);
      }
      vpWInput.addEventListener('change', onDimInput);
      vpHInput.addEventListener('change', onDimInput);

      rotateBtn.addEventListener('click', function () {
        if (device === 'responsive') return;
        var w = parseInt(vpWInput.value, 10) || customW;
        var h = parseInt(vpHInput.value, 10) || customH;
        device = 'custom';
        deviceSel.value = 'custom';
        localStorage.setItem('mt-device', 'custom');
        setFrameSize(h, w);
      });

      reloadBtn.addEventListener('click', function () { iframe.contentWindow.location.reload(); });
      openBtn.addEventListener('click', function () { window.open(previewUrl(), '_blank'); });

      renderAll();
      applyDevice(device);
      syncFrame();
    })();
  </script>
</body>
</html>`;
}
