'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  readPgnHeaders,
  ratingBandFor,
  evaluateStatelessCriteria,
  sampleCorpus,
  validateCorpusProvenance,
} = require('./corpus-sampling');

const REPO_ROOT = path.join(__dirname, '..');
const CORPUS_DIR = path.join(REPO_ROOT, 'data', 'fixtures', 'corpus');

function pgn(headerLines, moves) {
  return `${headerLines.map((l) => `[${l}]`).join('\n')}\n\n${moves}\n`;
}

const VALID_HEADERS = [
  'Event "Live Chess"',
  'White "Player-a"',
  'Black "Player-b"',
  'Result "1-0"',
  'WhiteElo "600"',
  'BlackElo "650"',
  'TimeControl "600"',
  'Termination "White won by checkmate"',
];

// ---------------------------------------------------------------------------
// readPgnHeaders: independent of move-list legality
// ---------------------------------------------------------------------------

test('readPgnHeaders: reads standard and custom tag pairs', () => {
  const headers = readPgnHeaders(pgn(VALID_HEADERS, '1. e4 e5 *'));
  assert.equal(headers.Event, 'Live Chess');
  assert.equal(headers.WhiteElo, '600');
  assert.equal(headers.TimeControl, '600');
});

test('readPgnHeaders: still reads headers even when the move list is illegal (kept independent of legality)', () => {
  const headers = readPgnHeaders(pgn(VALID_HEADERS, '1. e4 e5 2. Nf3 Nf9 *'));
  assert.equal(headers.Event, 'Live Chess');
  assert.equal(headers.TimeControl, '600');
});

// ---------------------------------------------------------------------------
// ratingBandFor
// ---------------------------------------------------------------------------

test('ratingBandFor: maps boundary and mid-band values to the correct stratum', () => {
  assert.equal(ratingBandFor(400), '400-599');
  assert.equal(ratingBandFor(599), '400-599');
  assert.equal(ratingBandFor(600), '600-799');
  assert.equal(ratingBandFor(999), '800-999');
  assert.equal(ratingBandFor(1000), '1000-1200');
  assert.equal(ratingBandFor(1200), '1000-1200');
});

test('ratingBandFor: returns null outside the band and for non-integers', () => {
  assert.equal(ratingBandFor(399), null);
  assert.equal(ratingBandFor(1201), null);
  assert.equal(ratingBandFor(NaN), null);
});

// ---------------------------------------------------------------------------
// evaluateStatelessCriteria — one isolated reason per violated criterion
// ---------------------------------------------------------------------------

test('evaluateStatelessCriteria: a fully valid record passes with no reasons', () => {
  const record = { pgnText: pgn(VALID_HEADERS, '1. e4 e5 2. Nf3 Nc6 *'), headers: Object.fromEntries(
    VALID_HEADERS.map((l) => {
      const m = /^(\w+) "(.*)"$/.exec(l);
      return [m[1], m[2]];
    })
  ) };
  assert.deepEqual(evaluateStatelessCriteria(record), []);
});

test('evaluateStatelessCriteria: flags every violated criterion independently', () => {
  const headers = {
    Event: 'Casual Game', // wrong
    WhiteElo: '1350', // out of band
    BlackElo: '650',
    TimeControl: '300', // wrong
    Result: '*', // unresolved
    Termination: '', // missing
  };
  const record = { pgnText: '1. e4 e5 *', headers };
  const reasons = evaluateStatelessCriteria(record);
  assert.ok(reasons.some((r) => r.includes('Event is')));
  assert.ok(reasons.some((r) => r.includes('WhiteElo')));
  assert.ok(reasons.some((r) => r.includes('TimeControl is')));
  assert.ok(reasons.some((r) => r.includes('Result header')));
  assert.ok(reasons.some((r) => r.includes('Termination header')));
});

// ---------------------------------------------------------------------------
// sampleCorpus — deterministic order, duplicate-id, and per-username cap
// ---------------------------------------------------------------------------

function record(id, overrides) {
  const headers = {
    Event: 'Live Chess',
    White: 'Player-x',
    Black: 'Player-y',
    Result: '1-0',
    WhiteElo: '600',
    BlackElo: '650',
    TimeControl: '600',
    Termination: 'White won by checkmate',
    ...overrides,
  };
  const headerLines = Object.entries(headers).map(([k, v]) => `${k} "${v}"`);
  return { id, source: `src-${id}`, exampleType: 'constructed', pgnText: pgn(headerLines, '1. e4 e5 *') };
}

test('sampleCorpus: includes a valid record and assigns its rating band by the lower-rated player', () => {
  const result = sampleCorpus([record('game-a', { WhiteElo: '500', BlackElo: '900' })]);
  assert.equal(result.included.length, 1);
  assert.equal(result.included[0].ratingBand, '400-599');
  assert.deepEqual(result.excluded, []);
});

test('sampleCorpus: excludes the second occurrence of a duplicate id, keeping the first in sorted order', () => {
  const result = sampleCorpus([record('dup', { White: 'Player-first' }), record('dup', { White: 'Player-second' })]);
  assert.equal(result.included.length, 1);
  assert.equal(result.excluded.length, 1);
  assert.ok(result.excluded[0].reasons[0].includes('duplicate game id'));
});

test('sampleCorpus: caps a username at two included games and excludes a third (processed in deterministic id order)', () => {
  const result = sampleCorpus([
    record('a-first', { White: 'Player-shared', Black: 'Player-1' }),
    record('b-second', { White: 'Player-2', Black: 'Player-shared' }),
    record('c-third', { White: 'Player-shared', Black: 'Player-3' }),
  ]);
  assert.deepEqual(result.included.map((i) => i.id), ['a-first', 'b-second']);
  assert.equal(result.excluded.length, 1);
  assert.equal(result.excluded[0].id, 'c-third');
  assert.ok(result.excluded[0].reasons[0].includes('duplicate contributor beyond 2-game cap'));
});

test('sampleCorpus: countsByBand only counts included games, covering all four bands even when empty', () => {
  const result = sampleCorpus([record('only-one', { WhiteElo: '1100', BlackElo: '1150' })]);
  assert.deepEqual(result.countsByBand, {
    '400-599': 0,
    '600-799': 0,
    '800-999': 0,
    '1000-1200': 1,
  });
});

// ---------------------------------------------------------------------------
// Fixture-set check: every committed manifest entry reaches its
// self-documented expected outcome — ties the module to the real corpus,
// not just inline examples (mirrors tools/chess-rules.test.js's convention).
// ---------------------------------------------------------------------------

test('committed corpus manifest: every fixture reaches its self-documented expected outcome', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'manifest.json'), 'utf8'));
  assert.ok(manifest.length > 0, 'expected at least one manifest entry');

  const rawRecords = manifest.map((entry) => ({
    id: entry.id,
    source: entry.source,
    exampleType: entry.exampleType,
    contributorKeys: entry.contributorKeys,
    pgnText: fs.readFileSync(path.join(REPO_ROOT, entry.pgnFile), 'utf8'),
  }));
  const sampling = sampleCorpus(rawRecords);

  for (const entry of manifest) {
    if (entry.expectedOutcome === 'included') {
      const inc = sampling.included.find((i) => i.id === entry.id);
      assert.ok(inc, `${entry.id}: expected included but was excluded`);
      if (entry.expectedRatingBand) {
        assert.equal(inc.ratingBand, entry.expectedRatingBand, `${entry.id}: unexpected rating band`);
      }
    } else if (entry.expectedOutcome === 'excluded') {
      const exc = sampling.excluded.find((e) => e.id === entry.id);
      assert.ok(exc, `${entry.id}: expected excluded but was included`);
      if (entry.expectedExclusionReasonContains) {
        assert.ok(
          exc.reasons.some((r) => r.includes(entry.expectedExclusionReasonContains)),
          `${entry.id}: expected a reason containing "${entry.expectedExclusionReasonContains}", got: ${exc.reasons.join('; ')}`
        );
      }
    } else {
      assert.fail(`${entry.id}: manifest entry is missing a recognised expectedOutcome`);
    }
  }
});

test('committed corpus sources registry: every fixture satisfies the full provenance contract', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'manifest.json'), 'utf8'));
  const sources = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'sources.json'), 'utf8'));
  assert.deepEqual(validateCorpusProvenance(manifest, sources), []);
});

test('corpus provenance negative control: a derived source missing its DOI is rejected', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'manifest.json'), 'utf8'));
  const sources = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'sources.json'), 'utf8'));
  const target = manifest.find((entry) => entry.exampleType === 'derived');
  const broken = sources.map((source) => source.id === target.source ? { ...source, doi: '' } : source);
  assert.ok(validateCorpusProvenance(manifest, broken).some((error) => error.includes('missing doi')));
});
