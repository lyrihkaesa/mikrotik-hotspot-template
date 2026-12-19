import fs from 'node:fs';
import path from 'node:path';
import {
  renderMikrotikTemplate,
  validateMikrotikDist,
} from './mikrotik-template.js';
import { buildStudioHtml } from './mikrotik-studio.js';

function loadMockConfig(rootDir) {
  const mockPath = path.resolve(rootDir, 'mock/mikrotik.json');
  if (!fs.existsSync(mockPath)) {
    return { defaultScenario: 'normal', defaults: {}, scenarios: { normal: { label: 'Normal', vars: {} } } };
  }
  return JSON.parse(fs.readFileSync(mockPath, 'utf8'));
}

function parseCookie(header = '') {
  const map = {};
  header.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    map[pair.slice(0, idx).trim()] = decodeURIComponent(pair.slice(idx + 1).trim());
  });
  return map;
}

function resolveScenario(req, urlObj, mock) {
  const cookies = parseCookie(req.headers.cookie);
  const requested = urlObj.searchParams.get('scenario') || cookies.mt_scenario || mock.defaultScenario;
  if (mock.scenarios[requested]) return requested;
  return mock.defaultScenario && mock.scenarios[mock.defaultScenario]
    ? mock.defaultScenario
    : Object.keys(mock.scenarios)[0];
}

function copyDirRecursive(src, dest, shouldSkip) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcFull = path.join(src, entry.name);
    const destFull = path.join(dest, entry.name);
    if (shouldSkip && shouldSkip(srcFull, entry)) continue;
    if (entry.isDirectory()) {
      copyDirRecursive(srcFull, destFull, shouldSkip);
    } else {
      fs.copyFileSync(srcFull, destFull);
    }
  }
}

export function mikrotikHotspotPlugin(options = {}) {
  const projectRoot = process.cwd();
  const srcDir = path.resolve(projectRoot, options.srcDir || 'src');
  const distDir = path.resolve(projectRoot, options.distDir || 'dist');
  const mockFile = path.resolve(projectRoot, 'mock/mikrotik.json');
  let simTick = 0;

  function formatBytesNice(bytes) {
    if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GiB`;
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
    return `${Math.max(0, Math.round(bytes / 1024))} KiB`;
  }

  function applySimulatedTraffic(vars, pathname) {
    if (pathname !== '/status.html') return;
    if (simTick > 0) {
      const addedIn = simTick * (1.2 + (simTick % 3) * 0.4) * 1024 * 1024;
      const addedOut = simTick * (0.4 + (simTick % 2) * 0.3) * 1024 * 1024;
      const baseIn = 148.2 * 1024 * 1024;
      const baseOut = 24.6 * 1024 * 1024;
      const baseRemain = 827.2 * 1024 * 1024;

      if (vars['bytes-in-nice'] === '148.2 MiB') vars['bytes-in-nice'] = formatBytesNice(baseIn + addedIn);
      if (vars['bytes-out-nice'] === '24.6 MiB') vars['bytes-out-nice'] = formatBytesNice(baseOut + addedOut);
      if (vars['remain-bytes-total-nice'] === '827.2 MiB') {
        vars['remain-bytes-total-nice'] = formatBytesNice(Math.max(0, baseRemain - addedIn - addedOut));
      }
    }
    simTick += 1;
  }

  function createHtmlMiddleware({ baseDir, modeLabel, isDev }) {
    return (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      const rawUrl = req.url || '/';
      const urlObj = new URL(rawUrl, 'http://localhost');
      let pathname = decodeURIComponent(urlObj.pathname);

      if (pathname === '/') pathname = '/login.html';
      if (!pathname.endsWith('.html')) return next();

      const filePath = path.join(baseDir, pathname);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        return next();
      }

      const mock = loadMockConfig(projectRoot);
      const scenarioId = resolveScenario(req, urlObj, mock);
      const scenarioVars = mock.scenarios[scenarioId]?.vars || {};
      const mergedVars = { ...mock.defaults, ...scenarioVars };

      // Allow Studio sidebar show/hide toggles to override mock variables dynamically
      const hideParam = urlObj.searchParams.get('hide');
      if (hideParam) {
        for (const key of hideParam.split(',').map((s) => s.trim()).filter(Boolean)) {
          if (key === 'blocked') mergedVars.blocked = 'no';
          else if (key === 'refresh-timeout') {
            mergedVars['refresh-timeout'] = '';
            mergedVars['refresh-timeout-secs'] = '';
          } else {
            mergedVars[key] = '';
          }
        }
      }
      const showParam = urlObj.searchParams.get('show');
      if (showParam) {
        for (const key of showParam.split(',').map((s) => s.trim()).filter(Boolean)) {
          if (key === 'blocked') mergedVars.blocked = 'yes';
        }
      }

      const isRaw = urlObj.searchParams.get('__raw') === '1';
      const isIframe = req.headers['sec-fetch-dest'] === 'iframe';

      if (urlObj.searchParams.get('scenario')) {
        res.setHeader('Set-Cookie', `mt_scenario=${encodeURIComponent(scenarioId)}; Path=/`);
      }

      // Serve split-screen Studio workbench unless inside raw/iframe request or /xml/*
      if (!isRaw && !isIframe && !pathname.startsWith('/xml/')) {
        const studioHtml = buildStudioHtml({
          currentPage: pathname.replace(/^\//, ''),
          currentScenario: scenarioId,
          scenarios: mock.scenarios,
          modeLabel,
        });
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(studioHtml);
        return;
      }

      let html = fs.readFileSync(filePath, 'utf8');
      applySimulatedTraffic(mergedVars, pathname);
      html = renderMikrotikTemplate(html, mergedVars);

      // In dev mode, load Tailwind CSS through Vite's HMR pipeline
      if (isDev) {
        html = html.replace(
          /href=["'](?:\.\/)?css\/output\.css["']/g,
          'href="/css/input.css"'
        );
        if (!html.includes('/@vite/client')) {
          html = html.replace('</head>', '<script type="module" src="/@vite/client"></script>\n</head>');
        }
      }

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(html);
    };
  }

  return {
    name: 'vite-plugin-mikrotik-hotspot',

    configureServer(server) {
      server.watcher.add(mockFile);
      server.watcher.add(path.join(srcDir, '**/*.html'));

      server.watcher.on('change', (changed) => {
        if (changed === mockFile || changed.endsWith('.html')) {
          server.ws.send({ type: 'full-reload' });
        }
      });

      server.middlewares.use(
        createHtmlMiddleware({
          baseDir: srcDir,
          modeLabel: 'DEV SIMULATOR',
          isDev: true,
        })
      );
    },

    configurePreviewServer(server) {
      server.middlewares.use(
        createHtmlMiddleware({
          baseDir: distDir,
          modeLabel: 'DIST PREVIEW',
          isDev: false,
        })
      );
    },

    closeBundle() {
      // Copy all MikroTik HTML, JS, images, XML, errors.txt, api.json, etc. cleanly without hashing
      const inputCssFull = path.resolve(srcDir, 'css/input.css');
      const outputCssFull = path.resolve(srcDir, 'css/output.css');

      copyDirRecursive(srcDir, distDir, (fullPath) => {
        if (fullPath === inputCssFull || fullPath === outputCssFull) return true;
        // Skip raw source logo/bg files (optimized versions live at favicon.ico, favicon-150x150.png, bg.webp)
        const baseName = path.basename(fullPath).toLowerCase();
        if (/^(logo|bg|background)\.(png|jpg|jpeg|webp|svg)$/.test(baseName) && baseName !== 'bg.webp') {
          return true;
        }
        return false;
      });

      const report = validateMikrotikDist(distDir);
      const useColor = process.stdout.isTTY !== false && !process.env.NO_COLOR;
      const c = (code, s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : s);
      const tag = c('36;1', '[mikrotik-hotspot]');
      const sizeColor =
        report.totalBytes > 500 * 1024 ? '31;1' : report.totalBytes > 250 * 1024 ? '33;1' : '32;1';

      console.log(`\n${tag} ${c('1', '=== Laporan Build & Validasi dist/ ===')}`);
      console.log(`${tag} Total file   : ${c('1', String(report.files.length))}`);
      console.log(`${tag} Total ukuran : ${c(sizeColor, `${report.totalKB} KB`)}`);

      if (report.warnings.length > 0) {
        console.log(`\n${tag} ${c('33;1', 'Peringatan:')}`);
        report.warnings.forEach((w, idx) => {
          console.warn(`  ${c('33', '⚠')} ${c('33', w)}`);
          if (idx < report.warnings.length - 1) {
            console.warn(`  ${c('90', '────────────────────────────────────────')}`);
          }
        });
      }

      if (report.errors.length > 0) {
        console.log(`\n${tag} ${c('31;1', 'Error validasi:')}`);
        for (const e of report.errors) {
          console.error(`  ${c('31', '✖')} ${c('31', e)}`);
        }
        throw new Error(`Validasi MikroTik gagal dengan ${report.errors.length} error.`);
      }

      console.log(`\n${tag} ${c('32;1', '✔ Semua cek best practice MikroTik lulus. dist/ siap upload!')}\n`);
    },
  };
}
