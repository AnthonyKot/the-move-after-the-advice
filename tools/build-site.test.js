'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { validatePositionRecord } = require('./chess-rules');
const {
  loadValidatedPositions,
  renderPositionPage,
  renderPositionsIndexPage,
  renderAll,
  checkSite,
} = require('./build-site');

const REPO_ROOT = path.join(__dirname, '..');
const SITE_DIR = path.join(REPO_ROOT, 'site');

function readSiteFile(...segments) {
  return fs.readFileSync(path.join(SITE_DIR, ...segments), 'utf8');
}

// ---------------------------------------------------------------------------
// The generator only ever renders data that has already passed the same
// chess-rules validation the legality gate uses.
// ---------------------------------------------------------------------------

test('loadValidatedPositions: the committed positions file has at least one record and all pass validation', () => {
  const records = loadValidatedPositions();
  assert.ok(records.length > 0, 'expected at least one committed sample position');
  for (const record of records) {
    const result = validatePositionRecord(record);
    assert.equal(result.ok, true, `${record.id}: ${result.errors.join('; ')}`);
  }
});

test('renderPositionPage: refuses to render a record that fails chess-rules validation (negative control)', () => {
  const badFixturePath = path.join(
    REPO_ROOT,
    'data',
    'fixtures',
    'chess',
    'bad',
    'positions',
    'illegal-move.json'
  );
  const [badRecord] = JSON.parse(fs.readFileSync(badFixturePath, 'utf8'));

  // Confirm this really is an invalid record before asserting the generator
  // rejects it, so the negative control cannot silently stop testing
  // anything if the fixture ever changes.
  assert.equal(validatePositionRecord(badRecord).ok, false);

  // renderPositionPage() does not re-run full record validation (that is
  // loadValidatedPositions()'s job), but it must still refuse to render a
  // FEN it cannot parse a legal position from — here the move that this bad
  // fixture claims ("e5") is illegal, but the *position* itself parses, so
  // exercise the defence-in-depth guard against an unparseable FEN instead.
  const unparseable = { ...badRecord, fen: 'not a fen' };
  assert.throws(() => renderPositionPage(unparseable), /fen does not parse/);
});

// ---------------------------------------------------------------------------
// Structural and accessibility shape of each generated position page.
// ---------------------------------------------------------------------------

test('renderPositionPage: every generated page has an accessible 8x8 board, a hold before the analysis, and a hidden analysis section', () => {
  const records = loadValidatedPositions();
  for (const record of records) {
    const html = renderPositionPage(record);

    const cellCount = (html.match(/class="sq /g) || []).length;
    assert.equal(cellCount, 64, `${record.id}: expected 64 board cells, found ${cellCount}`);

    const holdIndex = html.indexOf('id="hold-form"');
    const analysisIndex = html.indexOf('id="analysis"');
    assert.ok(holdIndex > -1 && analysisIndex > -1, `${record.id}: missing hold or analysis section`);
    assert.ok(holdIndex < analysisIndex, `${record.id}: hold must precede analysis in document order`);

    // The analysis section must be absent from the accessibility tree by
    // default: `hidden` must appear on the analysis <section> itself, not
    // merely be toggled by CSS.
    const analysisSectionMatch = html.match(/<section class="analysis"[^>]*>/);
    assert.ok(analysisSectionMatch, `${record.id}: analysis section not found`);
    assert.match(analysisSectionMatch[0], /\bhidden\b/, `${record.id}: analysis section must start hidden`);

    // Every radio in the candidate-move group is individually keyboard
    // operable and labelled, and the group is required so the hold cannot
    // be submitted empty.
    const radioCount = (html.match(/type="radio" name="candidate-move"/g) || []).length;
    assert.ok(radioCount >= 1, `${record.id}: expected at least one candidate-move radio`);
    const requiredRadioCount = (html.match(/type="radio" name="candidate-move" id="[^"]+" value="[^"]+" required/g) || []).length;
    assert.equal(radioCount, requiredRadioCount, `${record.id}: every candidate-move radio must be required`);

    // ARIA: sections are labelled, headings exist, board has a text
    // equivalent linked via aria-describedby.
    assert.match(html, /aria-labelledby="hold-heading"/);
    assert.match(html, /aria-labelledby="analysis-heading"/);
    assert.match(html, /aria-describedby="position-[^"]+-text-equivalent"/);
    assert.match(html, /<details class="board-text-summary"/);

    // No CDN / external network resource of any kind.
    assert.doesNotMatch(html, /(?:src|href)="https?:\/\//i, `${record.id}: must not reference an external URL`);
    assert.doesNotMatch(html, /(?:src|href)="\/\//i, `${record.id}: must not reference a protocol-relative URL`);
    assert.doesNotMatch(html, /[ \t]+$/m, `${record.id}: generated HTML must not contain trailing whitespace`);
  }
});

test('renderPositionsIndexPage: links to every position by id', () => {
  const records = loadValidatedPositions();
  const html = renderPositionsIndexPage(records);
  for (const record of records) {
    assert.match(html, new RegExp(`href="${record.id}\\.html"`));
  }
});

// ---------------------------------------------------------------------------
// Drift guard: committed site/positions/*.html must match what the
// generator produces right now, so a hand-edit or a stale commit cannot
// silently diverge from the registered data it claims to represent.
// ---------------------------------------------------------------------------

test('checkSite: committed site/positions/ output is not stale relative to the generator', () => {
  const drift = checkSite();
  assert.deepEqual(drift, [], `run \`npm run build\` to regenerate: ${drift.join(', ')}`);
});

test('renderAll: every generated file name is accounted for on disk', () => {
  const files = renderAll();
  const onDisk = fs
    .readdirSync(path.join(SITE_DIR, 'positions'))
    .filter((name) => name.endsWith('.html'));
  assert.deepEqual(onDisk.sort(), Array.from(files.keys()).sort());
});

// ---------------------------------------------------------------------------
// Hand-authored pages: index.html and about.html.
// ---------------------------------------------------------------------------

test('site/index.html and site/about.html exist, share the stylesheet and JS entry point, and use only relative URLs', () => {
  for (const page of ['index.html', 'about.html']) {
    const html = readSiteFile(page);
    assert.match(html, /href="static\/style\.css"/, `${page}: missing shared stylesheet link`);
    assert.match(html, /src="static\/js\/main\.js"/, `${page}: missing progressive-enhancement entry point`);
    assert.doesNotMatch(html, /(?:src|href)="https?:\/\//i, `${page}: must not reference an external URL`);
    assert.match(html, /<html lang="en">/, `${page}: missing language metadata`);
  }
});

test('site/static/style.css defines a visible focus style and a screen-reader-only utility class', () => {
  const css = readSiteFile('static', 'style.css');
  assert.match(css, /:focus-visible/);
  assert.match(css, /\.sr-only/);
});

test('site/static/js/main.js only reveals #analysis after the #hold-form validates, inside the submit handler', () => {
  const js = readSiteFile('static', 'js', 'main.js');

  const revealIndex = js.indexOf('analysis.hidden = false');
  assert.ok(revealIndex > -1, 'expected an explicit analysis.hidden = false reveal');

  const validityCheckIndex = js.indexOf('checkValidity');
  assert.ok(validityCheckIndex > -1 && validityCheckIndex < revealIndex,
    'the hold must be validated before analysis is revealed');

  const submitListenerIndex = js.indexOf("addEventListener('submit'");
  assert.ok(submitListenerIndex > -1 && submitListenerIndex < validityCheckIndex,
    'the reveal must happen inside the submit handler, not unconditionally on load');

  // The reveal must never run outside the submit handler (e.g. no bare
  // top-level `analysis.hidden = false` before the handler is registered).
  assert.equal(js.indexOf('analysis.hidden = false'), js.lastIndexOf('analysis.hidden = false'));
});
