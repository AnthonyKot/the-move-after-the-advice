'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const {
  checkNavLabels,
  checkFormLabels,
  checkImageAlt,
  checkHeadingOrder,
  checkAriaHiddenFocusable,
  validateAccessibility,
  validateAccessibilityDir,
} = require('./accessibility');
const { scanHtmlTags } = require('./html-parser');

const REPO_ROOT = path.join(__dirname, '..');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'data', 'fixtures', 'accessibility');
const SITE_ROOT = path.join(REPO_ROOT, 'site');
const CLI = path.join(REPO_ROOT, 'checks', 'accessibility.js');

function tokensOf(html) {
  return scanHtmlTags(html).tokens;
}

// ---------------------------------------------------------------------------
// Individual check functions, unit-level.
// ---------------------------------------------------------------------------

test('checkNavLabels: passes a labelled nav, fails an unlabelled one', () => {
  assert.deepEqual(checkNavLabels(tokensOf('<nav aria-label="Primary"></nav>')), []);
  assert.deepEqual(
    checkNavLabels(tokensOf('<h2 id="chapters-label">Chapters</h2><nav aria-labelledby="chapters-label"></nav>')),
    []
  );
  assert.equal(checkNavLabels(tokensOf('<nav></nav>')).length, 1);
  assert.equal(checkNavLabels(tokensOf('<nav aria-label=""></nav>')).length, 1);
  assert.equal(checkNavLabels(tokensOf('<nav aria-labelledby="missing"></nav>')).length, 1);
});

test('checkFormLabels: accepts explicit for/id, implicit wrapping, and aria-label', () => {
  assert.deepEqual(
    checkFormLabels(tokensOf('<label for="a">A</label><input id="a" type="text">')),
    []
  );
  assert.deepEqual(checkFormLabels(tokensOf('<label>B <input type="text"></label>')), []);
  assert.deepEqual(checkFormLabels(tokensOf('<input type="text" aria-label="C">')), []);
  assert.deepEqual(
    checkFormLabels(tokensOf('<span id="c-label">C</span><input type="text" aria-labelledby="c-label">')),
    []
  );
});

test('checkFormLabels: flags an unlabelled input/textarea/select', () => {
  assert.equal(checkFormLabels(tokensOf('<input type="text" id="x">')).length, 1);
  assert.equal(checkFormLabels(tokensOf('<textarea id="y"></textarea>')).length, 1);
  assert.equal(checkFormLabels(tokensOf('<select id="z"></select>')).length, 1);
  assert.equal(checkFormLabels(tokensOf('<input type="text" aria-label="">')).length, 1);
  assert.equal(checkFormLabels(tokensOf('<input type="text" aria-labelledby="missing">')).length, 1);
});

test('checkFormLabels: exempts hidden/submit/button/reset/image inputs', () => {
  assert.deepEqual(checkFormLabels(tokensOf('<input type="hidden" name="x">')), []);
  assert.deepEqual(checkFormLabels(tokensOf('<input type="submit" value="Go">')), []);
});

test('checkImageAlt: flags a missing alt, accepts alt=""', () => {
  assert.equal(checkImageAlt(tokensOf('<img src="a.png">')).length, 1);
  assert.deepEqual(checkImageAlt(tokensOf('<img src="a.png" alt="">')), []);
});

test('checkHeadingOrder: flags a skipped level, accepts a sequential one', () => {
  assert.deepEqual(checkHeadingOrder(tokensOf('<h1>A</h1><h2>B</h2><h2>C</h2>')), []);
  assert.equal(checkHeadingOrder(tokensOf('<h1>A</h1><h3>B</h3>')).length, 1);
});

test('checkAriaHiddenFocusable: flags a focusable element inside aria-hidden="true"', () => {
  assert.equal(
    checkAriaHiddenFocusable(tokensOf('<div aria-hidden="true"><button>x</button></div>')).length,
    1
  );
  assert.deepEqual(
    checkAriaHiddenFocusable(tokensOf('<div aria-hidden="true"><span>x</span></div>')),
    []
  );
  assert.deepEqual(
    checkAriaHiddenFocusable(tokensOf('<button>outside, fine</button>')),
    []
  );
  assert.equal(
    checkAriaHiddenFocusable(tokensOf('<button aria-hidden="true">hidden itself</button>')).length,
    1
  );
  assert.equal(
    checkAriaHiddenFocusable(tokensOf('<span aria-hidden="true" tabindex="0">focusable span</span>')).length,
    1
  );
});

test('checkAriaHiddenFocusable: does not flag a link with no href (a named anchor)', () => {
  assert.deepEqual(
    checkAriaHiddenFocusable(tokensOf('<div aria-hidden="true"><a name="x">x</a></div>')),
    []
  );
});

// ---------------------------------------------------------------------------
// validateAccessibilityDir + CLI
// ---------------------------------------------------------------------------

test('validateAccessibility: a clean document has no errors', () => {
  const html = `<!doctype html><html lang="en"><head><title>T</title></head><body>
    <nav aria-label="Primary"><a href="x">x</a></nav>
    <main id="main"><h1>Title</h1><h2>Sub</h2>
      <label for="f">Field</label><input id="f" type="text">
    </main></body></html>`;
  assert.deepEqual(validateAccessibility(html), []);
});

test('validateAccessibilityDir: the real site/ tree passes', () => {
  const results = validateAccessibilityDir(SITE_ROOT);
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
  ['missing-nav-label', /<nav> is missing an "aria-label"/],
  ['unlabeled-input', /has no associated <label/],
  ['img-missing-alt', /<img> is missing an "alt"/],
  ['heading-skip', /heading level skips/],
  ['hidden-focusable', /focusable but sits inside an aria-hidden/],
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
