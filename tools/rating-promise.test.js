'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const { scanText, isNegated, scanRoots } = require('./rating-promise');

const REPO_ROOT = path.join(__dirname, '..');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'data', 'fixtures', 'rating-promise');
const SITE_ROOT = path.join(REPO_ROOT, 'site');
const CLI = path.join(REPO_ROOT, 'checks', 'rating-promise.js');

// ---------------------------------------------------------------------------
// scanText / isNegated: unit-level.
// ---------------------------------------------------------------------------

test('scanText: flags a numeric gain tied to a gain verb', () => {
  const findings = scanText('Follow this drill and you will gain 200 rating points within a month.');
  assert.ok(findings.some((f) => f.patternId === 'numeric-gain-verb'));
});

test('scanText: flags a specific numeric rating target', () => {
  const findings = scanText('Stick with this plan and you will reach 1000 elo by next season.');
  assert.ok(findings.some((f) => f.patternId === 'reach-numeric-rating'));
});

test('scanText: flags a guarantee tied to rating', () => {
  const findings = scanText('We guarantee your rating once you master this procedure.');
  assert.ok(findings.some((f) => f.patternId === 'guarantee-rating'));
});

test('scanText: flags an unqualified will-raise-your-rating claim', () => {
  const findings = scanText('This procedure will raise your rating no matter your level.');
  assert.ok(findings.some((f) => f.patternId === 'will-raise-rating'));
});

test('scanText: flags an unqualified rating-will-rise claim', () => {
  const findings = scanText('Play this way every game and your rating will rise steadily.');
  assert.ok(findings.some((f) => f.patternId === 'rating-will-rise'));
});

test('scanText: does not flag the real disclaimer sentence', () => {
  const findings = scanText(
    "No chapter promises a specific rating improvement. Rating is a noisy, lagging outcome; it is never the thing a chapter's success is measured by."
  );
  assert.deepEqual(findings, []);
});

test('scanText: a disclaimer cannot hide a contradictory promise later in the sentence', () => {
  const findings = scanText('We do not promise miracles, but this will increase your rating.');
  assert.equal(findings.length, 1);
  assert.equal(findings[0].patternId, 'will-raise-rating');
});

test('scanText: "no matter what" and "not only" are not treated as claim negation', () => {
  assert.equal(scanText('No matter what, you will gain 200 Elo.').length, 1);
  assert.equal(scanText('This will not only increase your rating but also save time.').length, 1);
});

test('scanText: does not confuse generic points with rating points', () => {
  assert.deepEqual(scanText('This exercise lets you earn 100 practice points.'), []);
});

test('scanText: does not flag incidental, non-promising mentions of rating', () => {
  const findings = scanText(
    'The seed reader remains stuck near 600 rating on a defined pool. This book is written for a 400-1200 rating band.'
  );
  assert.deepEqual(findings, []);
});

test('isNegated: applies a nearby negation but not one cancelled by a contrast', () => {
  const denied = 'We do not guarantee a rating improvement.';
  assert.equal(isNegated(denied, denied.indexOf('guarantee')), true);
  const contradicted = 'We do not promise miracles, but this will increase your rating.';
  assert.equal(isNegated(contradicted, contradicted.indexOf('will increase')), false);
  assert.equal(isNegated('This will increase your rating.', 5), false);
});

// ---------------------------------------------------------------------------
// scanRoots + CLI
// ---------------------------------------------------------------------------

test('scanRoots: the real site/ tree makes no unqualified promise', () => {
  const results = scanRoots([SITE_ROOT]);
  assert.ok(results.length > 0);
  for (const result of results) {
    assert.deepEqual(result.findings, [], `${result.file}: ${JSON.stringify(result.findings)}`);
  }
});

test('scanRoots: the good fixture passes', () => {
  const results = scanRoots([path.join(FIXTURES_ROOT, 'good')]);
  assert.equal(results.length, 1);
  assert.equal(results[0].ok, true);
});

test('CLI: the default (real site/ + content/chapters/) roots pass', () => {
  const output = execFileSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.doesNotMatch(output, /\bFAIL\b/);
});

const BAD_FIXTURES = ['numeric-gain', 'reach-target', 'guarantee', 'will-raise', 'rating-will-rise'];

for (const name of BAD_FIXTURES) {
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
        return true;
      }
    );
  });
}
