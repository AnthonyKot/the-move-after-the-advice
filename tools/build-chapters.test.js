'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const {
  loadValidatedChapters,
  sortForContents,
  renderContentsPage,
  renderStatusPage,
  renderAll,
  renderChapterPage,
  checkChapterSurfaces,
} = require('./build-chapters');
const { LIFECYCLE_STATUSES, commissionSentence } = require('./chapter-structure');

const REPO_ROOT = path.join(__dirname, '..');
const SITE_DIR = path.join(REPO_ROOT, 'site');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'data', 'fixtures', 'chapters');
const GOOD_ROOT = path.join(FIXTURES_ROOT, 'good', 'chapters');
const GOOD_SOURCES = path.join(FIXTURES_ROOT, 'good', 'sources.json');
const MISSING_SECTION_ROOT = path.join(FIXTURES_ROOT, 'bad', 'missing-section', 'chapters');
const MISSING_SECTION_SOURCES = path.join(FIXTURES_ROOT, 'bad', 'missing-section', 'sources.json');

function readSiteFile(...segments) {
  return fs.readFileSync(path.join(SITE_DIR, ...segments), 'utf8');
}

// ---------------------------------------------------------------------------
// loadValidatedChapters: refuses to generate from invalid data, mirroring
// tools/build-site.js's "never render an unvalidated record" rule.
// ---------------------------------------------------------------------------

// Foundations committed this as "the real root is empty ([])". Epic 02
// commissions the pilot chapter, so the assertion is restated as the
// property it was really protecting: whatever is in the real root loads and
// passes the book constitution's structural checks — never as a claim about
// how many chapters exist.
test('loadValidatedChapters: every chapter in the real content/chapters/ root loads and validates', () => {
  const chapters = loadValidatedChapters();
  assert.ok(Array.isArray(chapters));
  for (const chapter of chapters) {
    assert.ok(chapter && typeof chapter.id === 'string' && chapter.id !== '');
    assert.ok(LIFECYCLE_STATUSES.includes(chapter.status), `${chapter.id} has an unknown status`);
  }
  assert.ok(
    chapters.some((c) => c.id === 'learn-openings'),
    'the pilot chapter commissioned by EPIC-02-PILOT-LEARN-OPENINGS.md must be present'
  );
});

test('loadValidatedChapters: loads both committed good fixture chapters', () => {
  const chapters = loadValidatedChapters(GOOD_ROOT, GOOD_SOURCES);
  assert.equal(chapters.length, 2);
  assert.deepEqual(
    chapters.map((c) => c.id).sort(),
    ['fixture-sample-advice', 'fixture-sample-followup']
  );
});

test('loadValidatedChapters: refuses to generate from a root containing an invalid chapter (negative control)', () => {
  assert.throws(
    () => loadValidatedChapters(MISSING_SECTION_ROOT, MISSING_SECTION_SOURCES),
    /refusing to generate chapter surfaces.*missing required section/s
  );
});

// ---------------------------------------------------------------------------
// sortForContents
// ---------------------------------------------------------------------------

test('sortForContents: orders by explicit "order" field, unordered chapters last by id', () => {
  const chapters = [
    { id: 'z-no-order', title: 'Z' },
    { id: 'b-second', title: 'B', order: 2 },
    { id: 'a-first', title: 'A', order: 1 },
    { id: 'a-no-order', title: 'A2' },
  ];
  const sorted = sortForContents(chapters).map((c) => c.id);
  assert.deepEqual(sorted, ['a-first', 'b-second', 'a-no-order', 'z-no-order']);
});

test('sortForContents: fixture chapters sort advice (order:1) before followup (order:2)', () => {
  const chapters = loadValidatedChapters(GOOD_ROOT, GOOD_SOURCES);
  const sorted = sortForContents(chapters).map((c) => c.id);
  assert.deepEqual(sorted, ['fixture-sample-advice', 'fixture-sample-followup']);
});

// ---------------------------------------------------------------------------
// renderContentsPage / renderStatusPage: generated purely from metadata.
// ---------------------------------------------------------------------------

test('renderContentsPage: renders a placeholder, not an empty/broken page, when there are no chapters', () => {
  const html = renderContentsPage([]);
  assert.match(html, /No chapters are commissioned yet/);
  assert.match(html, /<html lang="en">/);
});

test('renderContentsPage: every chapter appears with its title, advice, and status, and nothing is hand-typed per chapter', () => {
  const chapters = sortForContents(loadValidatedChapters(GOOD_ROOT, GOOD_SOURCES));
  const html = renderContentsPage(chapters);
  for (const chapter of chapters) {
    assert.match(html, new RegExp(`data-chapter-id="${chapter.id}"`));
    assert.match(html, new RegExp(escapeRegex(chapter.title)));
    assert.match(html, new RegExp(escapeRegex(chapter.advice)));
    assert.match(html, new RegExp(`Status: <code>${chapter.status}</code>`));
  }
});

test('renderStatusPage: groups the fixture chapters under their declared statuses', () => {
  const chapters = loadValidatedChapters(GOOD_ROOT, GOOD_SOURCES);
  const html = renderStatusPage(chapters);
  // fixture-sample-advice is "draft", fixture-sample-followup is "contract".
  const draftHeadingIndex = html.indexOf('id="status-draft-heading"');
  const adviceMentionIndex = html.indexOf('fixture-sample-advice', draftHeadingIndex);
  assert.ok(draftHeadingIndex > -1 && adviceMentionIndex > draftHeadingIndex,
    'expected fixture-sample-advice to be listed under the "draft" status group');

  const contractHeadingIndex = html.indexOf('id="status-contract-heading"');
  const followupMentionIndex = html.indexOf('fixture-sample-followup', contractHeadingIndex);
  assert.ok(contractHeadingIndex > -1 && followupMentionIndex > contractHeadingIndex,
    'expected fixture-sample-followup to be listed under the "contract" status group');
});

test('renderStatusPage: every documented lifecycle status gets a heading, even with zero chapters', () => {
  const html = renderStatusPage([]);
  for (const status of ['contract', 'draft', 'adversarial-review', 'revision', 'accepted']) {
    assert.match(html, new RegExp(`id="status-${status}-heading"`));
  }
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------------------------------------------------------------------------
// Portability and accessibility baseline, matching tools/build-site.js's
// generated-page expectations.
// ---------------------------------------------------------------------------

test('renderAll: generated pages share the stylesheet/script and use only relative URLs', () => {
  const files = renderAll(GOOD_ROOT, GOOD_SOURCES);
  for (const [name, html] of files) {
    assert.match(html, /href="\.\.\/static\/style\.css"/, `${name}: missing shared stylesheet link`);
    assert.match(html, /src="\.\.\/static\/js\/main\.js"/, `${name}: missing progressive-enhancement entry point`);
    assert.match(html, /<html lang="en">/, `${name}: missing language metadata`);
    assert.doesNotMatch(html, /(?:src|href)="https?:\/\//i, `${name}: must not reference an external URL`);
    assert.doesNotMatch(html, /(?:src|href)="\/\//i, `${name}: must not reference a protocol-relative URL`);
    assert.doesNotMatch(html, /[ \t]+$/m, `${name}: generated HTML must not contain trailing whitespace`);
  }
});

// ---------------------------------------------------------------------------
// Drift guard: committed site/chapters/*.html (generated from the real,
// currently-empty content/chapters/) must match what the generator
// produces right now.
// ---------------------------------------------------------------------------

test('checkChapterSurfaces: committed site/chapters/ output is not stale relative to the generator', () => {
  const drift = checkChapterSurfaces();
  assert.deepEqual(drift, [], `run \`npm run build\` to regenerate: ${drift.join(', ')}`);
});

test('renderAll (default, real content root): every generated file name is accounted for on disk', () => {
  const files = renderAll();
  const onDisk = fs.readdirSync(path.join(SITE_DIR, 'chapters')).filter((name) => name.endsWith('.html'));
  assert.deepEqual(onDisk.sort(), Array.from(files.keys()).sort());
});

test('site/chapters/index.html is in shared nav and links bidirectionally with status.html', () => {
  const contents = readSiteFile('chapters', 'index.html');
  const status = readSiteFile('chapters', 'status.html');
  assert.match(contents, /<h1>Chapters<\/h1>/);
  assert.match(status, /<h1>Chapter status<\/h1>/);
  assert.match(contents, /href="status\.html"/, 'chapter contents must link to the generated status surface');
  assert.match(status, /href="index\.html"/, 'chapter status must link back to generated contents');

  for (const page of ['index.html', 'about.html']) {
    assert.match(readSiteFile(page), /href="chapters\/index\.html"/, `${page}: missing nav link to Chapters`);
  }
});


// ---------------------------------------------------------------------------
// The chapter page itself (REVIEW.md findings F-D1, F-D2, F-D3).
//
// Before these, a chapter could pass every gate in the repository and still
// not be readable by anyone: nothing rendered chapter.html into site/, so the
// accessibility, link-validity and page-metadata gates — all rooted at site/
// — never saw a word of it.
// ---------------------------------------------------------------------------

test('renderAll: emits one page per chapter, alongside the two shared surfaces', () => {
  const files = renderAll(GOOD_ROOT, GOOD_SOURCES);
  assert.deepEqual(
    [...files.keys()].sort(),
    ['fixture-sample-advice.html', 'fixture-sample-followup.html', 'index.html', 'status.html']
  );
});

test('renderChapterPage: carries the chapter body verbatim inside a full document', () => {
  const chapter = { id: 'fixture-sample-advice', title: 'Sample advice', status: 'draft' };
  const body = '<article class="chapter"><h1>Sample advice</h1></article>';
  const page = renderChapterPage(chapter, body, [chapter]);

  assert.match(page, /^<!doctype html>/);
  assert.ok(page.includes(body), 'the reviewed fragment must not be rewritten by the generator');
  assert.match(page, /<title>Sample advice — The Move After the Advice<\/title>/);
  assert.match(page, /<a href="index\.html">Chapters<\/a>/);
  assert.match(page, /Status: <code>draft<\/code>/);
});

test('the contents page links to every chapter page it lists', () => {
  const chapters = loadValidatedChapters();
  const contents = readSiteFile('chapters', 'index.html');
  for (const chapter of chapters) {
    assert.match(
      contents,
      new RegExp(`href="${chapter.id}\\.html"`),
      `${chapter.id} is listed but not linked`
    );
    assert.ok(
      fs.existsSync(path.join(SITE_DIR, 'chapters', `${chapter.id}.html`)),
      `${chapter.id}.html is not committed`
    );
  }
});

test('the contents page frames advice as the advice under examination, not as its own claim', () => {
  // A bare `advice` field read as the book's own description of the chapter.
  // For the pilot that published "the rest of the game takes care of itself"
  // as the chapter's description — an outcome promise checks/rating-promise.js
  // cannot see, because it names no number (REVIEW.md F-D3).
  const contents = readSiteFile('chapters', 'index.html');
  const chapters = loadValidatedChapters();
  for (const chapter of chapters) {
    assert.ok(
      contents.includes('The advice this chapter examines:'),
      'advice must be published with its framing label'
    );
    assert.ok(contents.includes(`<q>${chapter.advice}</q>`), `${chapter.id}'s advice is unframed`);
  }
});

test('both page shells answer the commissioned-chapters question the same way', () => {
  // tools/build-site.js and tools/build-chapters.js each carry their own copy
  // of the page shell. The pilot proved what that costs: every page said "No
  // chapter has been commissioned", including the page listing one, and the
  // drift guard could not see it because the generated and committed copies
  // of the same stale sentence agreed with each other (REVIEW.md F-D2).
  const expected = commissionSentence(loadValidatedChapters());
  assert.ok(readSiteFile('chapters', 'index.html').includes(expected));
  assert.ok(readSiteFile('chapters', 'status.html').includes(expected));
  assert.ok(readSiteFile('positions', 'index.html').includes(expected));
  assert.ok(readSiteFile('index.html').includes(expected));
  assert.ok(readSiteFile('about.html').includes(expected));
});

test('commissionSentence: describes the tree, and never claims acceptance an agent could set', () => {
  assert.equal(commissionSentence([]), 'Foundations stage. No chapter has been commissioned.');
  assert.equal(
    commissionSentence([{ id: 'a', status: 'revision' }]),
    '1 chapter commissioned; none yet accepted.'
  );
  assert.equal(
    commissionSentence([{ id: 'a', status: 'accepted' }, { id: 'b', status: 'draft' }]),
    '2 chapters commissioned; 1 accepted.'
  );
});

test('checkChapterSurfaces: reports a page in the output directory that no chapter produces', () => {
  // A decommissioned chapter's page would otherwise linger, still reachable,
  // while every "is it up to date?" check passed. Exercised against a scratch
  // output directory: this must not write into the real site/ tree, which
  // other test files are reading concurrently.
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'chapters-drift-'));
  try {
    for (const [name, contents] of renderAll(GOOD_ROOT, GOOD_SOURCES)) {
      fs.writeFileSync(path.join(scratch, name), contents, 'utf8');
    }
    assert.deepEqual(checkChapterSurfaces(scratch, GOOD_ROOT, GOOD_SOURCES), []);

    fs.writeFileSync(path.join(scratch, 'no-such-chapter.html'), '<!doctype html>\n', 'utf8');
    const drift = checkChapterSurfaces(scratch, GOOD_ROOT, GOOD_SOURCES);
    assert.deepEqual(drift, ['orphaned: site/chapters/no-such-chapter.html is not produced by any chapter']);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
});
