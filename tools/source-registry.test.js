'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const { validateSourceRecord, validateSourcesRegistry } = require('./source-registry');

const REPO_ROOT = path.join(__dirname, '..');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'data', 'fixtures', 'sources');
const GOOD_SOURCES = path.join(FIXTURES_ROOT, 'good', 'sources.json');
const CLI = path.join(REPO_ROOT, 'checks', 'provenance.js');

// ---------------------------------------------------------------------------
// validateSourceRecord: unit-level.
// ---------------------------------------------------------------------------

test('validateSourceRecord: accepts a fully-formed "game" record', () => {
  const result = validateSourceRecord({
    id: 'src-seed-172020746012',
    kind: 'game',
    title: 'Owner-supplied seed game',
    licence: 'owner-supplied',
    retrieved_date: '2026-08-05',
    anonymised: true,
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
});

test('validateSourceRecord: rejects a non-object value', () => {
  const result = validateSourceRecord('not an object');
  assert.equal(result.ok, false);
});

test('validateSourceRecord: rejects an id not matching src-...', () => {
  const result = validateSourceRecord({
    id: 'not-src-prefixed',
    kind: 'constructed',
    title: 'x',
    licence: 'constructed-no-licence-needed',
    retrieved_date: '2026-08-05',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('must match')));
});

test('validateSourceRecord: requires authors for dataset/instructional', () => {
  const result = validateSourceRecord({
    id: 'src-x',
    kind: 'dataset',
    title: 'x',
    licence: 'CC BY 4.0',
    licence_url: 'https://example.org/licence',
    retrieved_date: '2026-08-05',
    anonymised: false,
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('"authors"')));
});

test('validateSourceRecord: requires licence_url for a named public licence', () => {
  const result = validateSourceRecord({
    id: 'src-x',
    kind: 'constructed',
    title: 'x',
    licence: 'CC BY 4.0',
    retrieved_date: '2026-08-05',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('"licence_url"')));
});

test('validateSourceRecord: does not require licence_url for owner-supplied/constructed', () => {
  const result = validateSourceRecord({
    id: 'src-x',
    kind: 'constructed',
    title: 'x',
    licence: 'constructed-no-licence-needed',
    retrieved_date: '2026-08-05',
  });
  assert.equal(result.ok, true);
});

test('validateSourceRecord: rejects a non-ISO retrieved_date', () => {
  const result = validateSourceRecord({
    id: 'src-x',
    kind: 'constructed',
    title: 'x',
    licence: 'constructed-no-licence-needed',
    retrieved_date: 'August 5th, 2026',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('ISO date')));
});

test('validateSourceRecord: requires transformation for kind "derived"', () => {
  const result = validateSourceRecord({
    id: 'src-x',
    kind: 'derived',
    title: 'x',
    licence: 'owner-supplied',
    retrieved_date: '2026-08-05',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('"transformation"')));
});

test('validateSourceRecord: requires anonymised (boolean) for game/dataset', () => {
  const result = validateSourceRecord({
    id: 'src-x',
    kind: 'game',
    title: 'x',
    licence: 'owner-supplied',
    retrieved_date: '2026-08-05',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('"anonymised"')));
});

test('validateSourceRecord: a third-party dataset (kind dataset + doi) requires version and sha256', () => {
  const result = validateSourceRecord({
    id: 'src-x',
    kind: 'dataset',
    title: 'x',
    authors: 'Someone, S.',
    doi: '10.17632/example.1',
    licence: 'CC BY 4.0',
    licence_url: 'https://example.org/licence',
    retrieved_date: '2026-08-05',
    anonymised: false,
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('"version"')));
  assert.ok(result.errors.some((e) => e.includes('"sha256"')));
});

// ---------------------------------------------------------------------------
// validateSourcesRegistry: whole-file, including duplicate-id detection.
// ---------------------------------------------------------------------------

test('validateSourcesRegistry: accepts the committed good fixture registry', () => {
  const results = validateSourcesRegistry(GOOD_SOURCES);
  assert.equal(results.length, 4);
  for (const result of results) {
    assert.deepEqual(result.errors, [], `${result.id}: ${result.errors.join('; ')}`);
  }
});

test('validateSourcesRegistry: returns [] for a file that does not exist', () => {
  assert.deepEqual(validateSourcesRegistry(path.join(FIXTURES_ROOT, 'does-not-exist.json')), []);
});

test('validateSourcesRegistry: flags a duplicate id across two records', () => {
  const results = validateSourcesRegistry(path.join(FIXTURES_ROOT, 'bad', 'duplicate-id.json'));
  assert.equal(results.length, 2);
  assert.ok(results.every((r) => !r.ok));
  assert.ok(results.every((r) => r.errors.some((e) => e.includes('more than one record'))));
});

// Foundations committed this as "the real registry is empty ([])". Epic 02's
// pilot chapter registers its sources there, so the assertion is restated as
// the property it was really protecting: every record in the real registry
// satisfies POLICIES.md §8/§9 — never as a claim about how many there are.
test('validateSourcesRegistry: every record in the real content/sources/sources.json is valid', () => {
  const results = validateSourcesRegistry(path.join(REPO_ROOT, 'content', 'sources', 'sources.json'));
  const failing = results.filter((r) => !r.ok);
  assert.deepEqual(
    failing.map((r) => `${r.id}: ${r.errors.join('; ')}`),
    [],
    'the real source registry must satisfy POLICIES.md §8 and §9'
  );
});

// ---------------------------------------------------------------------------
// CLI (checks/provenance.js)
// ---------------------------------------------------------------------------

test('CLI: exits 0 on the committed good sources fixture with no chapters root', () => {
  const output = execFileSync(
    process.execPath,
    [CLI, '--sources', GOOD_SOURCES, '--chapters-root', path.join(FIXTURES_ROOT, 'does-not-exist-chapters')],
    { encoding: 'utf8' }
  );
  assert.doesNotMatch(output, /\bFAIL\b/);
  assert.match(output, /4\/4 source records valid\./);
});

test('CLI: the default (real content/sources/ + content/chapters/) roots pass', () => {
  const output = execFileSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.doesNotMatch(output, /\bFAIL\b/);
});

const BAD_FIXTURES = [
  ['missing-title.json', /"title" is required/],
  ['bad-id.json', /must match/],
  ['dataset-missing-authors.json', /"authors" is required/],
  ['missing-licence-url.json', /"licence_url" is required/],
  ['derived-missing-transformation.json', /"transformation" is required/],
  ['dataset-missing-attribution.json', /"version" is required.*POLICIES/],
  ['duplicate-id.json', /more than one record/],
];

for (const [file, pattern] of BAD_FIXTURES) {
  test(`CLI: exits non-zero on the committed ${file} fixture`, () => {
    assert.throws(
      () => {
        execFileSync(
          process.execPath,
          [
            CLI,
            '--sources',
            path.join(FIXTURES_ROOT, 'bad', file),
            '--chapters-root',
            path.join(FIXTURES_ROOT, 'does-not-exist-chapters'),
          ],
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
