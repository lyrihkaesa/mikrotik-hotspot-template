import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  REQUIRED_MIKROTIK_FILES,
  renderMikrotikTemplate,
  validateMikrotikDist,
} from './mikrotik-template.js';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const UI_PAGES = ['login.html', 'alogin.html', 'status.html', 'logout.html', 'error.html', 'radvert.html'];
const MOCK = JSON.parse(fs.readFileSync(path.join(ROOT, 'mock/mikrotik.json'), 'utf8'));

function strictCheckConditionals(content) {
  const tokenRegex = /\$\((if\s+[^)]+|elif\s+[^)]+|else|endif)\)/g;
  const stack = [];
  const issues = [];
  let match;

  while ((match = tokenRegex.exec(content)) !== null) {
    const token = match[1].trim();
    const pos = match.index;

    if (token.startsWith('if ')) {
      stack.push({ seenElse: false, pos });
    } else if (token.startsWith('elif ')) {
      if (stack.length === 0) {
        issues.push(`Orphan $(elif) di karakter ${pos}`);
      } else if (stack[stack.length - 1].seenElse) {
        issues.push(`$(elif) muncul setelah $(else) di karakter ${pos}`);
      }
    } else if (token === 'else') {
      if (stack.length === 0) {
        issues.push(`Orphan $(else) di karakter ${pos}`);
      } else if (stack[stack.length - 1].seenElse) {
        issues.push(`Duplikat $(else) dalam satu blok $(if) di karakter ${pos}`);
      } else {
        stack[stack.length - 1].seenElse = true;
      }
    } else if (token === 'endif') {
      if (stack.length === 0) {
        issues.push(`Orphan $(endif) di karakter ${pos}`);
      } else {
        stack.pop();
      }
    }
  }

  for (const unclosed of stack) {
    issues.push(`Blok $(if) tidak ditutup $(endif) (mulai di karakter ${unclosed.pos})`);
  }

  return issues;
}

test('dist/ exists and passes built-in MikroTik validator', () => {
  assert.ok(fs.existsSync(DIST), 'Folder dist/ belum ada — jalankan npm run build terlebih dahulu.');
  const report = validateMikrotikDist(DIST);
  assert.deepEqual(report.errors, [], `Error validasi dist/: ${report.errors.join('; ')}`);
  assert.ok(report.totalBytes < 250 * 1024, `Ukuran dist/ terlalu besar (${report.totalKB} KB >= 250 KB)`);
});

test('all required MikroTik files exist and no Studio/mock code leaks into dist/', () => {
  for (const rel of REQUIRED_MIKROTIK_FILES) {
    assert.ok(fs.existsSync(path.join(DIST, rel)), `File wajib hilang: dist/${rel}`);
  }
  assert.equal(fs.existsSync(path.join(DIST, 'css/input.css')), false, 'css/input.css tidak boleh masuk dist/');
  assert.equal(fs.existsSync(path.join(DIST, 'img/logo.png')), false, 'Raw img/logo.png tidak boleh masuk dist/');

  for (const page of UI_PAGES) {
    const html = fs.readFileSync(path.join(DIST, page), 'utf8');
    assert.equal(html.includes('mt-preview-bar'), false, `${page} mengandung toolbar dev`);
    assert.equal(html.includes('MikroTik Hotspot Studio'), false, `${page} mengandung Studio shell`);
  }
});

test('strict $(if)/$(elif)/$(else)/$(endif) structure is valid across all HTML and api.json', () => {
  const targets = [...UI_PAGES, 'redirect.html', 'rlogin.html', 'api.json'];
  for (const rel of targets) {
    const content = fs.readFileSync(path.join(DIST, rel), 'utf8');
    const issues = strictCheckConditionals(content);
    assert.deepEqual(issues, [], `${rel} memiliki error kondisional: ${issues.join(', ')}`);
  }
});

test('all UI pages render cleanly across every mock scenario with 0 leftover $(...) tags', () => {
  for (const page of UI_PAGES) {
    const raw = fs.readFileSync(path.join(DIST, page), 'utf8');
    for (const [scenarioId, scenario] of Object.entries(MOCK.scenarios)) {
      const rendered = renderMikrotikTemplate(raw, { ...MOCK.defaults, ...scenario.vars });
      const leftover = rendered.match(/\$\([^)]+\)/g) || [];
      assert.deepEqual(
        leftover,
        [],
        `${page} [skenario: ${scenarioId}] masih punya sisa variabel: ${leftover.join(', ')}`
      );
    }
  }
});

test('login.html works properly for both HTTP CHAP and HTTP PAP modes', () => {
  const raw = fs.readFileSync(path.join(DIST, 'login.html'), 'utf8');

  // CHAP mode
  const chapHtml = renderMikrotikTemplate(raw, { ...MOCK.defaults, ...MOCK.scenarios.normal.vars });
  assert.ok(chapHtml.includes('name="sendin"'), 'Form sendin harus ada saat CHAP aktif');
  assert.ok(chapHtml.includes('src="./md5.js"'), 'md5.js harus dimuat saat CHAP aktif');
  assert.ok(chapHtml.includes('hexMD5('), 'Fungsi hexMD5 harus ada saat CHAP aktif');

  // PAP mode (no CHAP)
  const papHtml = renderMikrotikTemplate(raw, { ...MOCK.defaults, ...MOCK.scenarios['no-chap'].vars });
  assert.equal(papHtml.includes('name="sendin"'), false, 'Form sendin tidak boleh muncul tanpa CHAP');
  assert.ok(
    papHtml.includes('document.login.username.value = voucher'),
    'Fallback PAP harus menyalin voucher ke username'
  );
  assert.ok(
    papHtml.includes('document.login.password.value = voucher'),
    'Fallback PAP harus menyalin voucher ke password'
  );
});

test('UI pages follow offline, no-cache, and favicon best practices', () => {
  for (const page of UI_PAGES) {
    const html = fs.readFileSync(path.join(DIST, page), 'utf8');
    assert.match(html, /pragma["']\s+content=["']no-cache/i, `${page} harus punya meta pragma no-cache`);
    assert.match(html, /expires["']\s+content=["']-1/i, `${page} harus punya meta expires -1`);
    assert.ok(html.includes('href="./favicon.ico"'), `${page} harus punya link favicon.ico`);
    assert.equal(
      /<script[^>]+src=["']https?:\/\//i.test(html),
      false,
      `${page} tidak boleh memuat script dari CDN eksternal`
    );
    assert.equal(
      /<link[^>]+rel=["']stylesheet["'][^>]+href=["']https?:\/\//i.test(html),
      false,
      `${page} tidak boleh memuat stylesheet dari CDN eksternal`
    );
  }
});

test('api.json renders valid JSON for logged-in=yes and logged-in=no', () => {
  const raw = fs.readFileSync(path.join(DIST, 'api.json'), 'utf8');
  for (const state of ['yes', 'no']) {
    const rendered = renderMikrotikTemplate(raw, {
      ...MOCK.defaults,
      'logged-in': state,
      'session-timeout-secs': '3600',
      'remain-bytes-total': '1048576',
    });
    const parsed = JSON.parse(rendered);
    assert.equal(parsed.captive, state !== 'yes');
    assert.equal(typeof parsed['user-portal-url'], 'string');
  }
});

test('errors.txt contains required RouterOS error keys', () => {
  const txt = fs.readFileSync(path.join(DIST, 'errors.txt'), 'utf8');
  for (const key of ['invalid-username', 'uptime-limit', 'traffic-limit', 'chap-missing', 'user-session-limit']) {
    assert.match(txt, new RegExp(`^${key}\\s*=`, 'm'), `errors.txt kurang key: ${key}`);
  }
});
