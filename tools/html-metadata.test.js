'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const { validateHtmlMetadata, validateMetadataDir } = require('./html-metadata');

const REPO_ROOT = path.join(__dirname, '..');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'data', 'fixtures', 'metadata');
const SITE_ROOT = path.join(REPO_ROOT, 'site');
const CLI = path.join(REPO_ROOT, 'checks', 'metadata.js');

const VALID_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A fine title</title>
</head>
<body>
<main id="main"><h1>A fine heading</h1></main>
</body>
</html>`;

// ---------------------------------------------------------------------------
// validateHtmlMetadata: unit-level checks against inline HTML strings.
// ---------------------------------------------------------------------------

test('validateHtmlMetadata: accepts a fully-formed page', () => {
  assert.deepEqual(validateHtmlMetadata(VALID_HTML), []);
});

test('validateHtmlMetadata: flags a missing/empty lang attribute', () => {
  const html = VALID_HTML.replace('<html lang="en">', '<html>');
  const errors = validateHtmlMetadata(html);
  assert.ok(errors.some((e) => e.includes('lang')));
});

test('validateHtmlMetadata: flags a non-utf-8 charset', () => {
  const html = VALID_HTML.replace('charset="utf-8"', 'charset="iso-8859-1"');
  const errors = validateHtmlMetadata(html);
  assert.ok(errors.some((e) => e.includes('must be "utf-8"')));
});

test('validateHtmlMetadata: flags a missing viewport meta', () => {
  const html = VALID_HTML.replace(/<meta name="viewport"[^>]*>\n?/, '');
  const errors = validateHtmlMetadata(html);
  assert.ok(errors.some((e) => e.includes('viewport')));
});

test('validateHtmlMetadata: flags an empty title', () => {
  const html = VALID_HTML.replace('<title>A fine title</title>', '<title></title>');
  const errors = validateHtmlMetadata(html);
  assert.ok(errors.some((e) => e.includes('<title> must not be empty')));
});

test('validateHtmlMetadata: flags a missing h1', () => {
  const html = VALID_HTML.replace('<h1>A fine heading</h1>', '');
  const errors = validateHtmlMetadata(html);
  assert.ok(errors.some((e) => e.includes('missing an <h1>')));
});

test('validateHtmlMetadata: flags more than one h1', () => {
  const html = VALID_HTML.replace('<h1>A fine heading</h1>', '<h1>One</h1><h1>Two</h1>');
  const errors = validateHtmlMetadata(html);
  assert.ok(errors.some((e) => e.includes('more than one <h1>')));
});

// ---------------------------------------------------------------------------
// validateMetadataDir + CLI
// ---------------------------------------------------------------------------

test('validateMetadataDir: the real site/ tree passes', () => {
  const results = validateMetadataDir(SITE_ROOT);
  assert.ok(results.length > 0);
  for (const result of results) {
    assert.deepEqual(result.errors, [], `${result.file}: ${result.errors.join('; ')}`);
  }
});

test('CLI: the default (real site/) root passes', () => {
  const output = execFileSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.doesNotMatch(output, /\bFAIL\b/);
});

const BAD_FIXTURES = [
  ['missing-lang', /non-empty "lang" attribute/],
  ['bad-charset', /must be "utf-8"/],
  ['missing-viewport', /missing <meta name="viewport" content/],
  ['duplicate-h1', /more than one <h1>/],
  ['missing-title', /missing <title>/],
];

for (const [name, pattern] of BAD_FIXTURES) {
  test(`CLI: exits non-zero on the committed ${name} fixture`, () => {
    assert.throws(
      () => {
        execFileSync(
          process.execPath,
          [CLI, '--root', path.join(FIXTURES_ROOT, 'bad', name)],
          { encoding: 'utf8' }
        );
      },
      (err) => {
        assert.notEqual(err.status, 0);
        assert.match(err.stdout, /\bFAIL\b/);
        assert.match(err.stdout, pattern);
        return true;
      }
    );
  });
}
