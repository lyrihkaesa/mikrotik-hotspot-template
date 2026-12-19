import fs from 'node:fs';
import path from 'node:path';
import { PAGE_DOCS, EXTRA_FILES_DOCS, VARIABLE_GROUPS } from './mikrotik-docs.js';

export const REQUIRED_MIKROTIK_FILES = [
  'login.html',
  'alogin.html',
  'logout.html',
  'status.html',
  'error.html',
  'errors.txt',
  'rlogin.html',
  'redirect.html',
  'radvert.html',
  'md5.js',
  'api.json',
  'xml/login.html',
  'xml/logout.html',
  'xml/alogin.html',
  'xml/error.html',
  'xml/flogout.html',
  'xml/rlogin.html',
  'xml/WISPAccessGatewayParam.xsd',
];

export const PREVIEW_PAGES = [
  'login.html',
  'alogin.html',
  'status.html',
  'logout.html',
  'error.html',
  'radvert.html',
  'redirect.html',
  'rlogin.html',
];

const SIZE_WARN_BYTES = 250 * 1024;
const SIZE_CRITICAL_BYTES = 500 * 1024;

function evalCondition(expr, vars) {
  const trimmed = expr.trim();

  const eqMatch = trimmed.match(/^([a-zA-Z0-9_-]+)\s*(==|!=)\s*(?:'([^']*)'|"([^"]*)"|([^\s)]+))$/);
  if (eqMatch) {
    const [, key, op, sq, dq, bare] = eqMatch;
    const actual = vars[key] ?? '';
    const expected = sq ?? dq ?? bare ?? '';
    return op === '==' ? String(actual) === String(expected) : String(actual) !== String(expected);
  }

  const val = vars[trimmed];
  return val !== undefined && val !== null && String(val) !== '' && String(val) !== 'false' && String(val) !== '0';
}

/**
 * Evaluates MikroTik Hotspot template conditionals ($(if)/$(elif)/$(else)/$(endif))
 * and substitutes $(var) placeholders using mock variables.
 */
export function renderMikrotikTemplate(html, vars) {
  const tokenRegex = /\$\((if\s+[^)]+|elif\s+[^)]+|else|endif)\)/g;
  const frames = [];
  let output = '';
  let lastIndex = 0;

  const isActive = () => frames.every((f) => f.emitting);

  let match;
  while ((match = tokenRegex.exec(html)) !== null) {
    const chunk = html.slice(lastIndex, match.index);
    if (isActive()) output += chunk;
    lastIndex = tokenRegex.lastIndex;

    const directive = match[1].trim();
    if (directive.startsWith('if ')) {
      const parentActive = isActive();
      const cond = parentActive ? evalCondition(directive.slice(3), vars) : false;
      frames.push({
        parentActive,
        matched: cond,
        emitting: parentActive && cond,
      });
    } else if (directive.startsWith('elif ')) {
      const top = frames[frames.length - 1];
      if (!top) continue;
      if (top.parentActive && !top.matched) {
        const cond = evalCondition(directive.slice(5), vars);
        top.matched = cond;
        top.emitting = cond;
      } else {
        top.emitting = false;
      }
    } else if (directive === 'else') {
      const top = frames[frames.length - 1];
      if (!top) continue;
      top.emitting = top.parentActive && !top.matched;
      top.matched = true;
    } else if (directive === 'endif') {
      frames.pop();
    }
  }

  if (isActive()) output += html.slice(lastIndex);

  return output.replace(/\$\(([a-zA-Z0-9_-]+)\)/g, (full, key) => {
    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : full;
  });
}

export function buildPreviewToolbar({ currentPage, currentScenario, scenarios, modeLabel }) {
  const pageOptions = PREVIEW_PAGES.map((p) => {
    const label = PAGE_DOCS[p]?.id?.title?.split('—')[1]?.trim() || '';
    return `<option value="${p}"${p === currentPage ? ' selected' : ''}>${p}${label ? ` · ${label}` : ''}</option>`;
  }).join('');

  const scenarioOptions = Object.entries(scenarios)
    .map(
      ([id, info]) =>
        `<option value="${id}"${id === currentScenario ? ' selected' : ''}>${info.label || id}</option>`
    )
    .join('');

  const serializedDocs = JSON.stringify({
    currentPage,
    pageDocs: PAGE_DOCS,
    extraFiles: EXTRA_FILES_DOCS,
    varGroups: VARIABLE_GROUPS,
  }).replace(/</g, '\\u003c');

  return `
<!-- mikrotik-preview-toolbar (dev/preview only, stripped in dist/) -->
<style>
  #mt-preview-bar {
    position: fixed;
    right: 12px;
    bottom: 12px;
    z-index: 2147483646;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 8px 10px;
    background: rgba(15, 23, 42, 0.95);
    color: #e2e8f0;
    border: 1px solid rgba(148, 163, 184, 0.35);
    border-radius: 10px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45);
    font: 12px/1.25 system-ui, -apple-system, sans-serif;
    backdrop-filter: blur(8px);
  }
  #mt-preview-bar select, #mt-preview-bar button {
    background: #1e293b;
    color: #f8fafc;
    border: 1px solid #334155;
    border-radius: 6px;
    padding: 5px 8px;
    font: inherit;
    cursor: pointer;
  }
  #mt-preview-bar select:hover, #mt-preview-bar button:hover {
    border-color: #84cc16;
  }
  #mt-guide-btn {
    background: #84cc16 !important;
    color: #0f172a !important;
    border-color: #84cc16 !important;
    font-weight: 600 !important;
  }
  #mt-preview-badge {
    background: ${modeLabel === 'DIST PREVIEW' ? '#0ea5e9' : '#1e293b'};
    color: ${modeLabel === 'DIST PREVIEW' ? '#0f172a' : '#84cc16'};
    border: 1px solid ${modeLabel === 'DIST PREVIEW' ? '#0ea5e9' : '#4d7c0f'};
    font-weight: 700;
    padding: 4px 6px;
    border-radius: 5px;
    letter-spacing: 0.03em;
    font-size: 10px;
  }
  #mt-preview-bar.collapsed .mt-hide-collapsed { display: none; }

  #mt-guide-backdrop {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    background: rgba(2, 6, 23, 0.72);
    backdrop-filter: blur(4px);
    align-items: center;
    justify-content: center;
    padding: 16px;
    font: 13px/1.5 system-ui, -apple-system, sans-serif;
  }
  #mt-guide-backdrop.open { display: flex; }
  #mt-guide-panel {
    width: 100%;
    max-width: 760px;
    max-height: 85vh;
    background: #0f172a;
    color: #e2e8f0;
    border: 1px solid #334155;
    border-radius: 14px;
    box-shadow: 0 25px 60px rgba(0,0,0,0.6);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  #mt-guide-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 18px;
    border-bottom: 1px solid #1e293b;
  }
  #mt-guide-tabs {
    display: flex;
    gap: 6px;
    padding: 10px 18px 0;
    border-bottom: 1px solid #1e293b;
  }
  .mt-tab {
    background: transparent;
    color: #94a3b8;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 8px 12px;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .mt-tab.active {
    color: #84cc16;
    border-bottom-color: #84cc16;
  }
  #mt-guide-body {
    padding: 16px 18px;
    overflow-y: auto;
    space-y: 12px;
  }
  .mt-card {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 10px;
    padding: 12px 14px;
    margin-bottom: 12px;
  }
  .mt-chip {
    display: inline-block;
    background: #0f172a;
    color: #a3e635;
    border: 1px solid #365314;
    border-radius: 6px;
    padding: 2px 7px;
    margin: 3px 4px 3px 0;
    font-family: ui-monospace, SFMono-Regular, monospace;
    font-size: 11px;
    cursor: pointer;
  }
  .mt-chip:hover { background: #1a2e05; }
  .mt-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .mt-table td, .mt-table th {
    text-align: left;
    padding: 8px 10px;
    border-bottom: 1px solid #1e293b;
    vertical-align: top;
  }
  .mt-table a { color: #a3e635; text-decoration: none; font-family: ui-monospace, monospace; }
  .mt-table a:hover { text-decoration: underline; }
  #mt-guide-close, .mt-lang-btn {
    background: #1e293b;
    color: #f8fafc;
    border: 1px solid #334155;
    border-radius: 6px;
    padding: 4px 10px;
    font: inherit;
    font-size: 12px;
    cursor: pointer;
  }
</style>

<div id="mt-preview-bar">
  <span id="mt-preview-badge">${modeLabel}</span>
  <select class="mt-hide-collapsed" id="mt-page-select" aria-label="Pilih halaman hotspot">${pageOptions}</select>
  <select class="mt-hide-collapsed" id="mt-scenario-select" aria-label="Pilih skenario variabel">${scenarioOptions}</select>
  <button class="mt-hide-collapsed" id="mt-guide-btn" type="button">? Panduan</button>
  <button class="mt-hide-collapsed mt-lang-btn" id="mt-lang-btn" type="button" title="Ganti Bahasa / Switch Language">ID</button>
  <button id="mt-toggle-btn" type="button" title="Tampilkan / Sembunyikan toolbar">–</button>
</div>

<div id="mt-guide-backdrop" role="dialog" aria-modal="true" aria-label="MikroTik Hotspot Guide">
  <div id="mt-guide-panel">
    <div id="mt-guide-header">
      <div>
        <strong id="mt-guide-title" style="font-size:15px;color:#fff;">Panduan MikroTik Hotspot</strong>
        <div id="mt-guide-sub" style="font-size:11px;color:#94a3b8;">Klik variabel untuk menyalin · Hanya tampil di dev/preview</div>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="mt-lang-btn" id="mt-modal-lang-btn" type="button">ID / EN</button>
        <button id="mt-guide-close" type="button">✕</button>
      </div>
    </div>
    <div id="mt-guide-tabs">
      <button class="mt-tab active" data-tab="page" type="button" id="mt-tab-page">Halaman Ini</button>
      <button class="mt-tab" data-tab="files" type="button" id="mt-tab-files">Semua File</button>
      <button class="mt-tab" data-tab="vars" type="button" id="mt-tab-vars">Variabel $(...)</button>
    </div>
    <div id="mt-guide-body"></div>
  </div>
</div>

<script>
  (function () {
    var DATA = ${serializedDocs};
    var bar = document.getElementById('mt-preview-bar');
    var pageSel = document.getElementById('mt-page-select');
    var scenSel = document.getElementById('mt-scenario-select');
    var toggleBtn = document.getElementById('mt-toggle-btn');
    var guideBtn = document.getElementById('mt-guide-btn');
    var langBtn = document.getElementById('mt-lang-btn');
    var modalLangBtn = document.getElementById('mt-modal-lang-btn');
    var backdrop = document.getElementById('mt-guide-backdrop');
    var closeBtn = document.getElementById('mt-guide-close');
    var bodyEl = document.getElementById('mt-guide-body');
    var titleEl = document.getElementById('mt-guide-title');
    var subEl = document.getElementById('mt-guide-sub');
    var tabPage = document.getElementById('mt-tab-page');
    var tabFiles = document.getElementById('mt-tab-files');
    var tabVars = document.getElementById('mt-tab-vars');

    var lang = localStorage.getItem('mt-lang') || 'id';
    var activeTab = 'page';

    function t(idText, enText) { return lang === 'en' ? enText : idText; }

    function copyText(text, el) {
      if (navigator.clipboard) navigator.clipboard.writeText(text);
      var orig = el.textContent;
      el.textContent = t('✓ Tersalin', '✓ Copied');
      setTimeout(function () { el.textContent = orig; }, 900);
    }

    function renderLabels() {
      guideBtn.textContent = t('? Panduan', '? Guide');
      langBtn.textContent = lang.toUpperCase();
      modalLangBtn.textContent = lang === 'id' ? 'ID → EN' : 'EN → ID';
      titleEl.textContent = t('Panduan MikroTik Hotspot', 'MikroTik Hotspot Guide');
      subEl.textContent = t('Klik variabel untuk menyalin · Hanya tampil di dev/preview (tidak masuk dist/)', 'Click any variable to copy · Dev/preview only (never bundled into dist/)');
      tabPage.textContent = t('Halaman Ini', 'This Page');
      tabFiles.textContent = t('Semua File', 'All Files');
      tabVars.textContent = t('Variabel $(...)', 'Variables $(...)');
    }

    function renderGuide() {
      renderLabels();
      var html = '';
      if (activeTab === 'page') {
        var doc = DATA.pageDocs[DATA.currentPage];
        if (doc) {
          var info = doc[lang];
          html += '<div class="mt-card">'
            + '<div style="font-size:15px;font-weight:700;color:#fff;margin-bottom:6px;">' + info.title + '</div>'
            + '<p style="margin:0 0 8px;color:#cbd5e1;"><strong>' + t('Kapan ditampilkan:', 'When it is served:') + '</strong> ' + info.when + '</p>'
            + '<p style="margin:0;color:#a3e635;font-size:12px;"><strong>' + t('Tips:', 'Tip:') + '</strong> ' + info.tips + '</p>'
            + '</div>';
          html += '<div class="mt-card">'
            + '<div style="font-weight:600;color:#fff;margin-bottom:6px;">' + t('Variabel yang dipakai di halaman ini:', 'Variables used on this page:') + '</div>';
          doc.vars.forEach(function (v) {
            html += '<span class="mt-chip" data-copy="' + v.replace(/"/g, '&quot;') + '">' + v + '</span>';
          });
          html += '</div>';
        }
      } else if (activeTab === 'files') {
        html += '<table class="mt-table"><thead><tr><th>' + t('File', 'File') + '</th><th>' + t('Fungsi', 'Purpose') + '</th></tr></thead><tbody>';
        Object.keys(DATA.pageDocs).forEach(function (file) {
          var info = DATA.pageDocs[file][lang];
          html += '<tr><td><a href="/' + file + '?scenario=' + encodeURIComponent(scenSel.value) + '">' + file + '</a></td><td>' + info.when + '</td></tr>';
        });
        DATA.extraFiles.forEach(function (item) {
          html += '<tr><td style="font-family:ui-monospace,monospace;color:#94a3b8;">' + item.file + '</td><td>' + item[lang] + '</td></tr>';
        });
        html += '</tbody></table>';
      } else {
        DATA.varGroups.forEach(function (group) {
          html += '<div class="mt-card"><div style="font-weight:700;color:#fff;margin-bottom:8px;">' + group[lang] + '</div><table class="mt-table"><tbody>';
          group.items.forEach(function (item) {
            html += '<tr><td style="width:42%;"><span class="mt-chip" data-copy="' + item.v.replace(/"/g, '&quot;') + '">' + item.v + '</span></td><td>' + item[lang] + '</td></tr>';
          });
          html += '</tbody></table></div>';
        });
      }
      bodyEl.innerHTML = html;
      bodyEl.querySelectorAll('.mt-chip').forEach(function (chip) {
        chip.addEventListener('click', function () { copyText(chip.getAttribute('data-copy'), chip); });
      });
    }

    function toggleLang() {
      lang = lang === 'id' ? 'en' : 'id';
      localStorage.setItem('mt-lang', lang);
      renderGuide();
    }

    if (localStorage.getItem('mt-toolbar-collapsed') === '1') {
      bar.classList.add('collapsed');
      toggleBtn.textContent = '+';
    }

    toggleBtn.addEventListener('click', function () {
      var collapsed = bar.classList.toggle('collapsed');
      toggleBtn.textContent = collapsed ? '+' : '–';
      localStorage.setItem('mt-toolbar-collapsed', collapsed ? '1' : '0');
    });

    guideBtn.addEventListener('click', function () {
      renderGuide();
      backdrop.classList.add('open');
    });
    closeBtn.addEventListener('click', function () { backdrop.classList.remove('open'); });
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) backdrop.classList.remove('open'); });
    langBtn.addEventListener('click', toggleLang);
    modalLangBtn.addEventListener('click', toggleLang);

    document.querySelectorAll('.mt-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.mt-tab').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeTab = btn.getAttribute('data-tab');
        renderGuide();
      });
    });

    pageSel.addEventListener('change', function () {
      window.location.href = '/' + pageSel.value + '?scenario=' + encodeURIComponent(scenSel.value);
    });

    scenSel.addEventListener('change', function () {
      document.cookie = 'mt_scenario=' + encodeURIComponent(scenSel.value) + '; path=/';
      var url = new URL(window.location.href);
      url.searchParams.set('scenario', scenSel.value);
      window.location.href = url.toString();
    });

    renderLabels();
  })();
</script>
`;
}

function collectFiles(dir, base = dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, base));
    } else {
      const stat = fs.statSync(full);
      results.push({
        rel: path.relative(base, full).replace(/\\/g, '/'),
        full,
        size: stat.size,
      });
    }
  }
  return results;
}

function checkBalancedConditionals(content) {
  const tokenRegex = /\$\((if\s+[^)]+|endif)\)/g;
  let depth = 0;
  let match;
  let extraEndif = 0;
  while ((match = tokenRegex.exec(content)) !== null) {
    if (match[1].startsWith('if ')) {
      depth += 1;
    } else if (match[1] === 'endif') {
      if (depth === 0) extraEndif += 1;
      else depth -= 1;
    }
  }
  return { unclosedIf: depth, extraEndif };
}

function findExternalUrls(content, ext) {
  const found = new Set();
  const patterns =
    ext === '.css'
      ? [/url\(\s*['"]?(https?:\/\/[^'")]+|\/\/[^'")]+)['"]?\s*\)/gi]
      : [/(?:src|href)\s*=\s*['"](https?:\/\/[^'"]+|\/\/[^'"]+)['"]/gi];

  for (const regex of patterns) {
    let m;
    while ((m = regex.exec(content)) !== null) {
      const url = m[1];
      if (url.includes('www.w3.org')) continue;
      if (url.includes('$(')) continue;
      found.add(url);
    }
  }
  return [...found];
}

export function validateMikrotikDist(distDir) {
  const files = collectFiles(distDir);
  const relSet = new Set(files.map((f) => f.rel));
  const errors = [];
  const warnings = [];

  for (const req of REQUIRED_MIKROTIK_FILES) {
    if (!relSet.has(req)) {
      errors.push(`File wajib MikroTik tidak ditemukan: ${req}`);
    }
  }

  for (const file of files) {
    const ext = path.extname(file.rel).toLowerCase();
    if (ext === '.html' || ext === '.htm' || ext === '.css') {
      const content = fs.readFileSync(file.full, 'utf8');

      if (ext === '.html' || ext === '.htm') {
        const { unclosedIf, extraEndif } = checkBalancedConditionals(content);
        if (unclosedIf > 0) {
          errors.push(`${file.rel}: Ada ${unclosedIf} blok $(if ...) tanpa $(endif)`);
        }
        if (extraEndif > 0) {
          errors.push(`${file.rel}: Ada ${extraEndif} $(endif) berlebih tanpa pasangan $(if ...)`);
        }
      }

      const extUrls = findExternalUrls(content, ext);
      for (const url of extUrls) {
        let host = url;
        try {
          host = new URL(url.startsWith('//') ? `https:${url}` : url).hostname;
        } catch {}
        warnings.push(
          `${file.rel}: URL eksternal terdeteksi (${url}) — user sebelum login belum punya internet. Jika ingin tetap bisa diakses, tambahkan domain "${host}" ke Walled Garden:\n      Winbox  : IP → Hotspot → Walled Garden → Dst. Host = ${host}\n      Terminal: /ip hotspot walled-garden add dst-host=${host} action=allow`
        );
      }
    }
  }

  const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
  const totalKB = (totalBytes / 1024).toFixed(1);

  if (totalBytes > SIZE_CRITICAL_BYTES) {
    warnings.push(`Ukuran total dist/ (${totalKB} KB) cukup besar untuk flash storage router MikroTik (> 500 KB)`);
  } else if (totalBytes > SIZE_WARN_BYTES) {
    warnings.push(`Ukuran total dist/ (${totalKB} KB) melebihi target hemat 250 KB`);
  }

  return { files, totalBytes, totalKB, errors, warnings };
}
