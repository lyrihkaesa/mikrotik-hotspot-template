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
    }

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
    .device-group {
      display: flex;
      gap: 4px;
      background: #020617;
      padding: 3px;
      border-radius: 8px;
      border: 1px solid #1e293b;
    }
    .dev-btn {
      background: transparent;
      color: #94a3b8;
      border: none;
      border-radius: 6px;
      padding: 5px 11px;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .dev-btn:hover { color: #f8fafc; }
    .dev-btn.active {
      background: #84cc16;
      color: #0f172a;
    }
    .stage-meta {
      display: flex;
      align-items: center;
      gap: 8px;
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

      <div class="sb-footer" id="sb-footer">
        Tidak ikut masuk ke dist/ saat npm run build
      </div>
    </aside>

    <section class="stage-wrap">
      <header class="stage-bar">
        <div class="device-group">
          <button class="dev-btn active" data-device="desktop" id="dev-desktop" type="button">Desktop</button>
          <button class="dev-btn" data-device="tablet" id="dev-tablet" type="button">Tablet</button>
          <button class="dev-btn" data-device="android" id="dev-android" type="button">Android</button>
        </div>
        <div class="stage-meta">
          <span id="viewport-label">100% × 100%</span>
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
        desktop: { w: '100%', h: '100%', label: 'Desktop (100%)', cls: 'desktop' },
        tablet: { w: '768px', h: '960px', label: '768 × 960', cls: 'tablet' },
        android: { w: '390px', h: '844px', label: '390 × 844', cls: 'mobile' }
      };

      var lang = localStorage.getItem('mt-lang') || 'id';
      var device = localStorage.getItem('mt-device') || 'android';
      var activeTab = 'page';
      var currentPage = DATA.currentPage;
      var currentScenario = DATA.currentScenario;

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
      var frameShell = document.getElementById('frame-shell');
      var iframe = document.getElementById('preview-frame');
      var vpLabel = document.getElementById('viewport-label');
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
        return '/' + currentPage + '?__raw=1&scenario=' + encodeURIComponent(currentScenario);
      }

      function syncFrame() {
        document.cookie = 'mt_scenario=' + encodeURIComponent(currentScenario) + '; path=/';
        var newUrl = '/' + currentPage + '?scenario=' + encodeURIComponent(currentScenario);
        if (window.location.pathname + window.location.search !== newUrl) {
          history.replaceState(null, '', newUrl);
        }
        iframe.src = previewUrl();
      }

      function applyDevice(dev) {
        device = DEVICES[dev] ? dev : 'desktop';
        localStorage.setItem('mt-device', device);
        var cfg = DEVICES[device];
        frameShell.className = 'frame-shell ' + cfg.cls;
        frameShell.style.width = cfg.w;
        frameShell.style.height = cfg.h;
        vpLabel.textContent = cfg.label;
        document.querySelectorAll('.dev-btn').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-device') === device);
        });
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

      document.querySelectorAll('.dev-btn').forEach(function (btn) {
        btn.addEventListener('click', function () { applyDevice(btn.getAttribute('data-device')); });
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
