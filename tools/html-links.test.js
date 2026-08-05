'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const {
  validateHtmlDocument,
  collectLinkTargets,
  isWithinRoot,
  validateSiteDir,
} = require('./html-links');
const { scanHtmlTags } = require('./html-parser');

const REPO_ROOT = path.join(__dirname, '..');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'data', 'fixtures', 'html');
const GOOD_SITE = path.join(FIXTURES_ROOT, 'good', 'site');
const CLI = path.join(REPO_ROOT, 'checks', 'html-links.js');

// ---------------------------------------------------------------------------
// validateHtmlDocument: unit-level checks against inline HTML strings.
// ---------------------------------------------------------------------------

test('validateHtmlDocument: accepts a well-formed minimal document', () => {
  const html = `<!doctype html>
<html lang="en"><head><title>T</title></head><body><main id="main">hi</main></body></html>`;
  const result = validateHtmlDocument(html);
  assert.deepEqual(result.errors, []);
});

test('validateHtmlDocument: flags a missing doctype', () => {
  const html = `<html lang="en"><head><title>T</title></head><body><main id="main">hi</main></body></html>`;
  const result = validateHtmlDocument(html);
  assert.ok(result.errors.some((e) => e.includes('doctype')));
});

test('validateHtmlDocument: flags a missing required element', () => {
  const html = `<!doctype html>
<html lang="en"><head></head><body><main id="main">hi</main></body></html>`;
  const result = validateHtmlDocument(html);
  assert.ok(result.errors.some((e) => e.includes('missing required <title>')));
});

test('validateHtmlDocument: flags more than one <title>', () => {
  const html = `<!doctype html>
<html><head><title>A</title><title>B</title></head><body><main id="main">hi</main></body></html>`;
  const result = validateHtmlDocument(html);
  assert.ok(result.errors.some((e) => e.includes('more than one <title>')));
});

test('validateHtmlDocument: flags unbalanced tag nesting', () => {
  const html = `<!doctype html>
<html><head><title>T</title></head><body><main id="main"><strong>bold</main></body></html>`;
  const result = validateHtmlDocument(html);
  assert.ok(result.errors.some((e) => e.includes('closed while') && e.includes('<strong>')));
});

test('validateHtmlDocument: flags a duplicate id', () => {
  const html = `<!doctype html>
<html><head><title>T</title></head><body><main id="main"><p id="dup">a</p><p id="dup">b</p></main></body></html>`;
  const result = validateHtmlDocument(html);
  assert.ok(result.errors.some((e) => e.includes('duplicate id "dup"')));
});

test('validateHtmlDocument: does not require void elements (e.g. <meta>) to close', () => {
  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>T</title></head><body><main id="main">hi</main></body></html>`;
  const result = validateHtmlDocument(html);
  assert.deepEqual(result.errors, []);
});

// ---------------------------------------------------------------------------
// collectLinkTargets
// ---------------------------------------------------------------------------

test('collectLinkTargets: finds a[href], link[href=stylesheet], script[src], img[src]', () => {
  const html = `<a href="about.html">x</a><link rel="stylesheet" href="s.css">
    <link rel="icon" href="favicon.ico"><script src="m.js"></script><img src="pic.png">`;
  const { tokens } = scanHtmlTags(html);
  const targets = collectLinkTargets(tokens);
  const values = targets.map((t) => t.value).sort();
  assert.deepEqual(values, ['about.html', 'favicon.ico', 'm.js', 'pic.png', 's.css']);
});

test('collectLinkTargets: ignores <link rel="preconnect"> and similar non-resource rels', () => {
  const html = `<link rel="preconnect" href="https://example.com">`;
  const { tokens } = scanHtmlTags(html);
  assert.deepEqual(collectLinkTargets(tokens), []);
});

// ---------------------------------------------------------------------------
// validateSiteDir: whole-directory, cross-file resolution.
// ---------------------------------------------------------------------------

test('validateSiteDir: passes the good fixture site, including cross-document fragments', () => {
  const results = validateSiteDir(GOOD_SITE);
  assert.equal(results.length, 2);
  for (const result of results) {
    assert.deepEqual(result.errors, [], `${result.file}: ${result.errors.join('; ')}`);
    assert.equal(result.ok, true);
  }
});

test('validateSiteDir: returns [] for a directory that does not exist', () => {
  assert.deepEqual(validateSiteDir(path.join(FIXTURES_ROOT, 'does-not-exist')), []);
});

test('isWithinRoot: rejects a path that exists but sits outside the published artifact', () => {
  assert.equal(isWithinRoot(GOOD_SITE, path.join(GOOD_SITE, 'about.html')), true);
  assert.equal(isWithinRoot(GOOD_SITE, path.join(GOOD_SITE, '..', 'README.md')), false);
});

test('validateSiteDir: rejects root-absolute and artifact-escaping links', (t) => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'chess-book-links-'));
  t.after(() => fs.rmSync(parent, { recursive: true, force: true }));
  const siteRoot = path.join(parent, 'site');
  fs.mkdirSync(siteRoot);
  fs.writeFileSync(path.join(parent, 'outside.html'), '<!doctype html><title>Outside</title>');
  fs.writeFileSync(
    path.join(siteRoot, 'index.html'),
    '<!doctype html><html><head><title>T</title></head><body>' +
      '<a href="/absolute.html">absolute</a><a href="../outside.html">outside</a>' +
      '</body></html>'
  );

  const [result] = validateSiteDir(siteRoot);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.includes('root-absolute path')));
  assert.ok(result.errors.some((error) => error.includes('escapes the published artifact root')));
});

test('validateSiteDir: accepts query strings on an internal page', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'chess-book-query-'));
  try {
    fs.writeFileSync(
      path.join(parent, 'index.html'),
      '<!doctype html><html><head><title>T</title></head><body>' +
        '<a href="index.html?mode=practice">practice</a></body></html>'
    );
    const [result] = validateSiteDir(parent);
    assert.deepEqual(result.errors, []);
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// CLI-level checks: exit codes and output.
// ---------------------------------------------------------------------------

test('CLI: exits 0 on the committed good fixture site', () => {
  const output = execFileSync(process.execPath, [CLI, '--root', GOOD_SITE], { encoding: 'utf8' });
  assert.match(output, /\bPASS\b/);
  assert.doesNotMatch(output, /\bFAIL\b/);
  assert.match(output, /2\/2 HTML files valid\./);
});

test('CLI: exits non-zero on the committed broken-link fixture', () => {
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [CLI, '--root', path.join(FIXTURES_ROOT, 'bad', 'broken-link')],
        { encoding: 'utf8' }
      );
    },
    (err) => {
      assert.notEqual(err.status, 0);
      assert.match(err.stdout, /\bFAIL\b/);
      assert.match(err.stdout, /does not resolve to an existing file/);
      return true;
    }
  );
});

test('CLI: exits non-zero on the committed broken-fragment fixture', () => {
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [CLI, '--root', path.join(FIXTURES_ROOT, 'bad', 'broken-fragment')],
        { encoding: 'utf8' }
      );
    },
    (err) => {
      assert.notEqual(err.status, 0);
      assert.match(err.stdout, /fragment "#does-not-exist" does not match any id/);
      return true;
    }
  );
});

test('CLI: exits non-zero on the committed unclosed-tag fixture', () => {
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [CLI, '--root', path.join(FIXTURES_ROOT, 'bad', 'unclosed-tag')],
        { encoding: 'utf8' }
      );
    },
    (err) => {
      assert.notEqual(err.status, 0);
      assert.match(err.stdout, /closed while.*<strong>.*still open/);
      return true;
    }
  );
});

test('CLI: exits non-zero on the committed duplicate-id fixture', () => {
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [CLI, '--root', path.join(FIXTURES_ROOT, 'bad', 'duplicate-id')],
        { encoding: 'utf8' }
      );
    },
    (err) => {
      assert.notEqual(err.status, 0);
      assert.match(err.stdout, /duplicate id "dup"/);
      return true;
    }
  );
});

test('CLI: the default (real site/) root passes', () => {
  const output = execFileSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.doesNotMatch(output, /\bFAIL\b/);
});
