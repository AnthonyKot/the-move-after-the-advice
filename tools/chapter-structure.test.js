'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const {
  SECTION_ORDER,
  LIFECYCLE_STATUSES,
  stripHtmlComments,
  validateChapterMetadata,
  extractSections,
  validateChapterSections,
  extractInlineSourceIds,
  validateProvenanceReferences,
  loadSourcesRegistry,
  loadChaptersRoot,
  validateChaptersRoot,
} = require('./chapter-structure');

const REPO_ROOT = path.join(__dirname, '..');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'data', 'fixtures', 'chapters');
const GOOD_ROOT = path.join(FIXTURES_ROOT, 'good', 'chapters');
const GOOD_SOURCES = path.join(FIXTURES_ROOT, 'good', 'sources.json');
const MISSING_SECTION_ROOT = path.join(FIXTURES_ROOT, 'bad', 'missing-section', 'chapters');
const MISSING_SECTION_SOURCES = path.join(FIXTURES_ROOT, 'bad', 'missing-section', 'sources.json');
const BROKEN_PROVENANCE_ROOT = path.join(FIXTURES_ROOT, 'bad', 'broken-provenance', 'chapters');
const BROKEN_PROVENANCE_SOURCES = path.join(FIXTURES_ROOT, 'bad', 'broken-provenance', 'sources.json');
const CLI = path.join(REPO_ROOT, 'checks', 'chapter-structure.js');

function readJson(...segments) {
  return JSON.parse(fs.readFileSync(path.join(...segments), 'utf8'));
}

// ---------------------------------------------------------------------------
// validateChapterMetadata: unit-level checks against inline objects.
// ---------------------------------------------------------------------------

test('validateChapterMetadata: accepts a fully-formed record', () => {
  const result = validateChapterMetadata(
    {
      id: 'sample-chapter',
      title: 'Sample Chapter',
      advice: 'Some advice.',
      decision: 'Some decision.',
      status: 'draft',
      dependencies: [],
      provenance: [],
    },
    { dirId: 'sample-chapter' }
  );
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
});

test('validateChapterMetadata: rejects a non-object value', () => {
  const result = validateChapterMetadata('not an object');
  assert.equal(result.ok, false);
  assert.ok(result.errors[0].includes('must contain a JSON object'));
});

test('validateChapterMetadata: rejects a missing id', () => {
  const result = validateChapterMetadata({ title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: [], provenance: [] });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('id is missing')));
});

test('validateChapterMetadata: rejects an id that does not match its directory (negative control)', () => {
  const result = validateChapterMetadata(
    { id: 'wrong-id', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: [], provenance: [] },
    { dirId: 'right-id' }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('does not match its directory name')));
});

test('validateChapterMetadata: rejects a non-kebab-case id', () => {
  const result = validateChapterMetadata(
    { id: 'Not Kebab Case', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: [], provenance: [] },
    { dirId: 'Not Kebab Case' }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('lowercase kebab-case')));
});

for (const field of ['title', 'advice', 'decision']) {
  test(`validateChapterMetadata: rejects a missing "${field}"`, () => {
    const record = { id: 'x', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: [], provenance: [] };
    delete record[field];
    const result = validateChapterMetadata(record, { dirId: 'x' });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes(`${field} is missing`)));
  });
}

test('validateChapterMetadata: rejects an unrecognised lifecycle status (negative control)', () => {
  const result = validateChapterMetadata(
    { id: 'x', title: 't', advice: 'a', decision: 'd', status: 'in-progress', dependencies: [], provenance: [] },
    { dirId: 'x' }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('status is missing or must be exactly one of')));
});

test('validateChapterMetadata: accepts every documented lifecycle status', () => {
  for (const status of LIFECYCLE_STATUSES) {
    const result = validateChapterMetadata(
      { id: 'x', title: 't', advice: 'a', decision: 'd', status, dependencies: [], provenance: [] },
      { dirId: 'x' }
    );
    assert.equal(result.ok, true, `status "${status}" unexpectedly rejected: ${result.errors.join('; ')}`);
  }
});

test('validateChapterMetadata: rejects a missing "dependencies" field', () => {
  const result = validateChapterMetadata(
    { id: 'x', title: 't', advice: 'a', decision: 'd', status: 'draft', provenance: [] },
    { dirId: 'x' }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('dependencies is required')));
});

test('validateChapterMetadata: rejects a dangling dependency (negative control)', () => {
  const result = validateChapterMetadata(
    { id: 'x', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: ['no-such-chapter'], provenance: [] },
    { dirId: 'x', knownChapterIds: new Set(['x']) }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('dangling dependency')));
});

test('validateChapterMetadata: rejects a self-dependency (negative control)', () => {
  const result = validateChapterMetadata(
    { id: 'x', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: ['x'], provenance: [] },
    { dirId: 'x', knownChapterIds: new Set(['x']) }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('depend on itself')));
});

test('validateChapterMetadata: accepts a dependency that resolves within the known set', () => {
  const result = validateChapterMetadata(
    { id: 'y', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: ['x'], provenance: [] },
    { dirId: 'y', knownChapterIds: new Set(['x', 'y']) }
  );
  assert.equal(result.ok, true, result.errors.join('; '));
});

test('validateChapterMetadata: rejects a missing "provenance" field', () => {
  const result = validateChapterMetadata(
    { id: 'x', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: [] },
    { dirId: 'x' }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('provenance is required')));
});

test('validateChapterMetadata: rejects a provenance entry that is not a "src-..." id', () => {
  const result = validateChapterMetadata(
    { id: 'x', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: [], provenance: ['not-a-source-id'] },
    { dirId: 'x' }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('must be a "src-..." id')));
});

test('validateChapterMetadata: rejects a non-integer "order"', () => {
  const result = validateChapterMetadata(
    { id: 'x', title: 't', advice: 'a', decision: 'd', status: 'draft', dependencies: [], provenance: [], order: 'first' },
    { dirId: 'x' }
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('order, when present, must be an integer')));
});

// ---------------------------------------------------------------------------
// validateChapterSections: section order, per CONSTITUTION.md §4.
// ---------------------------------------------------------------------------

function htmlWithSections(names) {
  return names.map((name) => `<section data-section="${name}">x</section>`).join('\n');
}

test('extractSections: reads data-section values in document order', () => {
  const html = htmlWithSections(['advice', 'hold', 'procedure']);
  assert.deepEqual(extractSections(html), ['advice', 'hold', 'procedure']);
});

test('stripHtmlComments: removes comment content, including tag-shaped text inside it', () => {
  const html = '<!-- no <section data-section="hold"> here --><section data-section="advice">x</section>';
  assert.equal(stripHtmlComments(html), '<section data-section="advice">x</section>');
});

test('extractSections: ignores a data-section-shaped mention inside an HTML comment (regression: a documentation comment must not be read as a real section, and must not hide a real one)', () => {
  const html = `
    <!-- Deliberately no "boundary-and-counterexample" section here. -->
    ${htmlWithSections(['advice', 'hold'])}
  `;
  assert.deepEqual(extractSections(html), ['advice', 'hold']);
});

test('extractInlineSourceIds: ignores a data-source-shaped mention inside an HTML comment', () => {
  const html = '<!-- see data-source="src-not-really-cited" --><p data-source="src-real">x</p>';
  assert.deepEqual(extractInlineSourceIds(html), ['src-real']);
});

test('validateChapterSections: accepts every required section, present once, in order', () => {
  const result = validateChapterSections(htmlWithSections(SECTION_ORDER));
  assert.equal(result.ok, true, result.errors.join('; '));
});

test('validateChapterSections: accepts single-quoted data-section attributes as valid HTML', () => {
  const html = SECTION_ORDER.map((name) => `<section data-section='${name}'>x</section>`).join('\n');
  const result = validateChapterSections(html);
  assert.equal(result.ok, true, result.errors.join('; '));
});

test('validateChapterSections: rejects empty/missing html', () => {
  assert.equal(validateChapterSections('').ok, false);
  assert.equal(validateChapterSections(undefined).ok, false);
});

test('validateChapterSections: rejects a missing required section (negative control)', () => {
  const withoutBoundary = SECTION_ORDER.filter((name) => name !== 'boundary-and-counterexample');
  const result = validateChapterSections(htmlWithSections(withoutBoundary));
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('missing required section: data-section="boundary-and-counterexample"')));
});

test('validateChapterSections: rejects a duplicated section (negative control)', () => {
  const withDuplicate = [...SECTION_ORDER, 'advice'];
  const result = validateChapterSections(htmlWithSections(withDuplicate));
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('appears 2 times')));
});

test('validateChapterSections: rejects an unrecognised section name (negative control)', () => {
  const withUnknown = [...SECTION_ORDER, 'bonus-section'];
  const result = validateChapterSections(htmlWithSections(withUnknown));
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('unrecognised section: data-section="bonus-section"')));
});

test('validateChapterSections: rejects the hold appearing after a later section (FR-7 negative control)', () => {
  const reordered = SECTION_ORDER.filter((name) => name !== 'hold');
  reordered.splice(reordered.indexOf('procedure') + 1, 0, 'hold'); // move hold to after "procedure"
  const result = validateChapterSections(htmlWithSections(reordered));
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('sections are out of order')));
  assert.ok(result.errors.some((e) => e.includes('expected "hold" at position 4')));
});

test('validateChapterSections: rejects contract sections without closing tags (regression)', () => {
  const html = SECTION_ORDER.map((name) => `<section data-section="${name}">`).join('\n');
  const result = validateChapterSections(html);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('missing its closing </section> tag')));
});

test('validateChapterSections: ignores tag-shaped text inside script and template content (regression)', () => {
  const tagText = SECTION_ORDER.map((name) => `<section data-section="${name}">x</section>`).join('');
  const scriptResult = validateChapterSections(`<script>const fake = \`${tagText}\`;</script>`);
  const templateResult = validateChapterSections(`<template>${tagText}</template>`);
  assert.equal(scriptResult.ok, false);
  assert.equal(templateResult.ok, false);
  assert.ok(scriptResult.errors.some((e) => e.includes('missing required section')));
  assert.ok(templateResult.errors.some((e) => e.includes('missing required section')));
});

// ---------------------------------------------------------------------------
// Provenance-reference resolution.
// ---------------------------------------------------------------------------

test('extractInlineSourceIds: reads distinct data-source ids in first-seen order', () => {
  const html = '<p data-source="src-a">x</p><p data-source="src-b">y</p><p data-source="src-a">z</p>';
  assert.deepEqual(extractInlineSourceIds(html), ['src-a', 'src-b']);
});

test('extractInlineSourceIds: reads single-quoted and unquoted HTML attributes', () => {
  const html = "<p data-source='src-single'>x</p><p data-source=src-unquoted>y</p>";
  assert.deepEqual(extractInlineSourceIds(html), ['src-single', 'src-unquoted']);
});

test('validateProvenanceReferences: accepts a registered, consistent reference', () => {
  const metadata = { provenance: ['src-known'] };
  const html = '<p data-source="src-known">x</p>';
  const errors = validateProvenanceReferences(metadata, html, new Set(['src-known']));
  assert.deepEqual(errors, []);
});

test('validateProvenanceReferences: rejects a dangling metadata.provenance reference (negative control)', () => {
  const metadata = { provenance: ['src-missing'] };
  const errors = validateProvenanceReferences(metadata, '<p>no citations here</p>', new Set());
  assert.ok(errors.some((e) => e.includes('does not resolve to any record in the sources registry')));
});

test('validateProvenanceReferences: rejects a dangling inline data-source reference (negative control)', () => {
  const metadata = { provenance: [] };
  const html = '<p data-source="src-missing">x</p>';
  const errors = validateProvenanceReferences(metadata, html, new Set());
  assert.ok(errors.some((e) => e.includes('does not resolve to any record in the sources registry')));
});

test('validateProvenanceReferences: rejects an inline citation missing from metadata.provenance', () => {
  const metadata = { provenance: [] };
  const html = '<p data-source="src-known">x</p>';
  const errors = validateProvenanceReferences(metadata, html, new Set(['src-known']));
  assert.ok(errors.some((e) => e.includes('is not listed in metadata.json')));
});

for (const malformed of ['src-BAD', 'src_bad', '']) {
  test(`validateProvenanceReferences: rejects malformed inline data-source ${JSON.stringify(malformed)}`, () => {
    const metadata = { provenance: [] };
    const html = `<p data-source="${malformed}">x</p>`;
    const errors = validateProvenanceReferences(metadata, html, new Set());
    assert.ok(errors.some((e) => e.includes('must be a "src-..." id')), errors.join('; '));
  });
}

// ---------------------------------------------------------------------------
// loadSourcesRegistry
// ---------------------------------------------------------------------------

test('loadSourcesRegistry: returns an empty set for a registry that does not exist yet', () => {
  const ids = loadSourcesRegistry(path.join(FIXTURES_ROOT, 'does-not-exist.json'));
  assert.deepEqual([...ids], []);
});

test('loadSourcesRegistry: throws on a non-array top level value', () => {
  const tmp = path.join(REPO_ROOT, 'tools', '__tmp-bad-sources.json');
  fs.writeFileSync(tmp, JSON.stringify({ not: 'an array' }));
  try {
    assert.throws(() => loadSourcesRegistry(tmp), /must contain a top-level JSON array/);
  } finally {
    fs.unlinkSync(tmp);
  }
});

// ---------------------------------------------------------------------------
// Fixture-set checks: every committed good chapter passes; every committed
// bad tree fails with an explicit, matching message. These tie the actual
// committed fixtures to Task #4's acceptance criteria, not just inline
// examples.
// ---------------------------------------------------------------------------

test('good fixtures: both committed chapters pass validation', () => {
  const results = validateChaptersRoot(GOOD_ROOT, GOOD_SOURCES);
  assert.equal(results.length, 2, 'expected exactly the two committed good fixture chapters');
  for (const result of results) {
    assert.equal(result.ok, true, `${result.id} unexpectedly failed: ${result.errors.join('; ')}`);
  }
});

test('good fixtures: the followup chapter\'s dependency resolves to the advice chapter', () => {
  const entries = loadChaptersRoot(GOOD_ROOT);
  const followup = entries.find((e) => e.dirId === 'fixture-sample-followup');
  assert.ok(followup, 'expected fixture-sample-followup to be loaded');
  assert.deepEqual(followup.metadata.dependencies, ['fixture-sample-advice']);
});

test('bad/missing-section fixture: fails validation with an explicit missing-section message, and self-documents why', () => {
  const metadata = readJson(MISSING_SECTION_ROOT, 'fixture-broken-missing-section', 'metadata.json');
  assert.equal(metadata.expectedInvalid, true, 'fixture must self-document expectedInvalid: true');
  assert.ok(metadata.expectedInvalidReason, 'fixture must self-document why it is expected to fail');

  const results = validateChaptersRoot(MISSING_SECTION_ROOT, MISSING_SECTION_SOURCES);
  assert.equal(results.length, 1);
  const [result] = results;
  assert.equal(result.ok, false, 'fixture was expected to fail validation but passed');
  assert.ok(
    result.errors.some((e) => e.includes('missing required section: data-section="boundary-and-counterexample"')),
    `expected an explicit missing-section error, got: ${result.errors.join('; ')}`
  );
  // Isolation: this fixture's provenance is registered, so nothing else fails.
  assert.ok(!result.errors.some((e) => e.includes('provenance reference')));
});

test('bad/broken-provenance fixture: fails validation with an explicit dangling-reference message, and self-documents why', () => {
  const metadata = readJson(BROKEN_PROVENANCE_ROOT, 'fixture-broken-provenance', 'metadata.json');
  assert.equal(metadata.expectedInvalid, true, 'fixture must self-document expectedInvalid: true');
  assert.ok(metadata.expectedInvalidReason, 'fixture must self-document why it is expected to fail');

  const results = validateChaptersRoot(BROKEN_PROVENANCE_ROOT, BROKEN_PROVENANCE_SOURCES);
  assert.equal(results.length, 1);
  const [result] = results;
  assert.equal(result.ok, false, 'fixture was expected to fail validation but passed');
  assert.ok(
    result.errors.some((e) => e.includes('provenance reference "src-does-not-exist"') && e.includes('does not resolve')),
    `expected an explicit dangling-provenance error, got: ${result.errors.join('; ')}`
  );
  // Isolation: this fixture's section structure is complete, so nothing
  // structural also fails.
  assert.ok(!result.errors.some((e) => e.includes('missing required section')));
  assert.ok(!result.errors.some((e) => e.includes('out of order')));
});

// ---------------------------------------------------------------------------
// CLI-level checks: exit codes and output, mirroring
// tools/chess-rules.test.js's CLI coverage of checks/chess-legality.js.
// ---------------------------------------------------------------------------

test('CLI: exits 0 on the committed good fixture tree', () => {
  const output = execFileSync(
    process.execPath,
    [CLI, '--root', GOOD_ROOT, '--sources', GOOD_SOURCES],
    { encoding: 'utf8' }
  );
  assert.match(output, /\bPASS\b/);
  assert.doesNotMatch(output, /\bFAIL\b/);
  assert.match(output, /2\/2 chapters valid\./);
});

test('CLI: exits non-zero with an explicit message on the committed missing-section fixture', () => {
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [CLI, '--root', MISSING_SECTION_ROOT, '--sources', MISSING_SECTION_SOURCES],
        { encoding: 'utf8' }
      );
    },
    (err) => {
      assert.notEqual(err.status, 0);
      assert.match(err.stdout, /\bFAIL\b/);
      assert.match(err.stdout, /missing required section: data-section="boundary-and-counterexample"/);
      return true;
    }
  );
});

test('CLI: exits non-zero with an explicit message on the committed broken-provenance fixture', () => {
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [CLI, '--root', BROKEN_PROVENANCE_ROOT, '--sources', BROKEN_PROVENANCE_SOURCES],
        { encoding: 'utf8' }
      );
    },
    (err) => {
      assert.notEqual(err.status, 0);
      assert.match(err.stdout, /\bFAIL\b/);
      assert.match(err.stdout, /provenance reference "src-does-not-exist".*does not resolve/);
      return true;
    }
  );
});

test('CLI: silently succeeds ("0/0 chapters valid.") when pointed at a directory that does not exist', () => {
  const output = execFileSync(
    process.execPath,
    [CLI, '--root', path.join(FIXTURES_ROOT, 'does-not-exist')],
    { encoding: 'utf8' }
  );
  assert.match(output, /0\/0 chapters valid\./);
});

// Foundations committed this as "0/0 chapters valid." because no chapter was
// commissioned. Epic 02 commissions the pilot, so the assertion is restated
// as the property it was really protecting: the real root is gated, and
// every chapter in it passes. The "0/0" trivial-pass path is still covered
// by the does-not-exist test above.
test('CLI: the default (real content/chapters/) root passes, and includes the pilot chapter', () => {
  const output = execFileSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.doesNotMatch(output, /\[FAIL\]/);
  assert.match(output, /\[PASS\] content\/chapters\/learn-openings \(learn-openings\)/);
  const summary = /(\d+)\/(\d+) chapters valid\./.exec(output);
  assert.ok(summary, 'the CLI must print an "N/N chapters valid." summary');
  assert.equal(summary[1], summary[2], 'every chapter in the real root must be valid');
  assert.ok(Number(summary[2]) >= 1, 'the real root must contain at least the pilot chapter');
});
