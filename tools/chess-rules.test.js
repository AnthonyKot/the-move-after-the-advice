'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const {
  validatePositionRecord,
  validatePositionsFile,
  validatePgnFixture,
  replayPgnPlies,
} = require('./chess-rules');

const REPO_ROOT = path.join(__dirname, '..');
const FIXTURES_ROOT = path.join(REPO_ROOT, 'data', 'fixtures', 'chess');
const CLI = path.join(REPO_ROOT, 'checks', 'chess-legality.js');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(FIXTURES_ROOT, relPath), 'utf8'));
}

function readText(relPath) {
  return fs.readFileSync(path.join(FIXTURES_ROOT, relPath), 'utf8');
}

// ---------------------------------------------------------------------------
// Unit-level checks on the reusable module, exercised directly against
// in-memory records so failures point at tools/chess-rules.js rather than at
// fixture-loading plumbing.
// ---------------------------------------------------------------------------

test('validatePositionRecord: accepts a legal position with explicit side to move', () => {
  const result = validatePositionRecord({
    id: 'inline-good',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    sideToMove: 'white',
    move: 'e4',
    legalMoves: ['e4', 'd4', 'Nf3'],
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
});

test('validatePositionRecord: rejects an unparseable FEN (negative control)', () => {
  const result = validatePositionRecord({
    id: 'inline-bad-fen',
    fen: 'this is not a fen string',
    sideToMove: 'white',
    move: 'e4',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('fen does not parse')));
});

test('validatePositionRecord: rejects an illegal presented move (negative control)', () => {
  const result = validatePositionRecord({
    id: 'inline-bad-move',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    sideToMove: 'white',
    move: 'e5', // illegal: a pawn cannot jump three squares
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('is not legal from the stated position')));
});

test('validatePositionRecord: rejects sideToMove that contradicts the FEN (negative control)', () => {
  const result = validatePositionRecord({
    id: 'inline-mismatch',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // FEN says white to move
    sideToMove: 'black',
    move: 'e4',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('sideToMove declares "black"')));
});

test('validatePositionRecord: rejects a missing/invalid sideToMove value', () => {
  const result = validatePositionRecord({
    id: 'inline-missing-side',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    sideToMove: 'White', // wrong case / not one of the two accepted values
    move: 'e4',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('sideToMove is missing or must be exactly')));
});

test('validatePositionRecord: flags each illegal candidate in legalMoves individually', () => {
  const result = validatePositionRecord({
    id: 'inline-bad-candidate',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    sideToMove: 'white',
    move: 'e4',
    legalMoves: ['e4', 'e5', 'Nf3'], // e5 is illegal here
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('legalMoves[1] "e5"')));
});

test('validatePositionsFile: rejects a non-array top level value', () => {
  const results = validatePositionsFile({ not: 'an array' });
  assert.equal(results.length, 1);
  assert.equal(results[0].ok, false);
});

test('replayPgnPlies: reconstructs the FEN after every ply, not just the final one', () => {
  const replay = replayPgnPlies('1. e4 e5 2. Nf3 Nc6');
  assert.equal(replay.error, null);
  assert.equal(replay.plies.length, 4);
  assert.equal(replay.plies[0].fen, 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
  assert.equal(
    replay.finalFen,
    'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'
  );
});

test('validatePgnFixture: accepts a PGN that reaches every claimed position', () => {
  const result = validatePgnFixture(
    {
      id: 'inline-good-pgn',
      claims: [
        {
          afterPly: 2,
          fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        },
        {
          afterPly: 'final',
          fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
        },
      ],
    },
    '1. e4 e5 2. Nf3 Nc6'
  );
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
});

test('validatePgnFixture: rejects PGN text that does not parse (negative control)', () => {
  const result = validatePgnFixture(
    { id: 'inline-bad-pgn', claims: [{ afterPly: 'final', fen: 'irrelevant' }] },
    '1. e4 e5 2. Zz9 garbage'
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('pgn does not parse')));
});

test('validatePgnFixture: rejects a legal PGN that does not reach its claimed position (negative control)', () => {
  const result = validatePgnFixture(
    {
      id: 'inline-wrong-claim',
      claims: [
        {
          afterPly: 'final',
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', // the starting position, not where 1.e4 leads
        },
      ],
    },
    '1. e4'
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('but replay reached')));
});

test('validatePgnFixture: rejects a claim referencing a ply beyond the game length', () => {
  const result = validatePgnFixture(
    { id: 'inline-out-of-range', claims: [{ afterPly: 99, fen: 'irrelevant' }] },
    '1. e4'
  );
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('only reaches ply')));
});

// ---------------------------------------------------------------------------
// Fixture-set checks: every committed "good" fixture must pass, and every
// committed "bad" (negative-control) fixture must fail. These tie the actual
// committed corpus to the acceptance criteria, not just inline examples.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// A move list that is legal is not thereby *described*. These cover the
// fields added after the pilot chapter proved `legalMoves` was carrying four
// incompatible meanings across five records (REVIEW.md finding F-D6).
// ---------------------------------------------------------------------------

test('validatePositionRecord: verifies a declared-complete legalMoves list against the position', () => {
  // Exactly five legal moves exist here: Kg8, g6, g5, h6, h5.
  const base = {
    id: 'inline-complete',
    fen: '7k/6pp/8/8/8/8/8/K5R1 b - - 0 1',
    sideToMove: 'black',
    move: 'Kg8',
    legalMovesAreComplete: true,
  };
  const short = validatePositionRecord({ ...base, legalMoves: ['Kg8', 'g6', 'h6'] });
  assert.equal(short.ok, false, 'a short list declared complete must be rejected');
  assert.ok(short.errors.some((e) => e.includes('legalMovesAreComplete is true')));
  assert.ok(short.errors.some((e) => e.includes('missing: g5, h5')));

  const honest = validatePositionRecord({
    ...base,
    legalMoves: ['Kg8', 'g6', 'g5', 'h6', 'h5'],
  });
  assert.equal(honest.ok, true, honest.errors.join('; '));
});

test('validatePositionRecord: rejects a record that is both complete and a selection', () => {
  const result = validatePositionRecord({
    id: 'inline-both',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    sideToMove: 'white',
    move: 'e4',
    legalMoves: ['e4'],
    legalMovesAreComplete: true,
    selectionRule: 'the pawn moves I felt like listing',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('cannot both declare')));
});

test('validatePositionRecord: rejects a selectionRule that says nothing', () => {
  const result = validatePositionRecord({
    id: 'inline-empty-rule',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    sideToMove: 'white',
    move: 'e4',
    legalMoves: ['e4'],
    selectionRule: '   ',
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('selectionRule must be a non-empty string')));
});

test('the pilot chapter positions: every record passes, and every curated list declares itself', () => {
  const records = readJson(
    path.join('..', '..', '..', 'content', 'chapters', 'learn-openings', 'positions.json')
  );
  assert.equal(records.length, 5);
  for (const result of validatePositionsFile(records)) {
    assert.equal(result.ok, true, `${result.id} unexpectedly failed: ${result.errors.join('; ')}`);
  }
  for (const record of records) {
    const declared = record.legalMovesAreComplete === true || Boolean(record.selectionRule);
    assert.ok(
      declared,
      `${record.id} lists moves without saying whether the list is complete or curated`
    );
  }
});

test('good position fixtures: every committed record passes validation', () => {
  const records = readJson('good/positions/sample-positions.json');
  assert.ok(records.length > 0, 'expected at least one good position fixture');
  for (const result of validatePositionsFile(records)) {
    assert.equal(result.ok, true, `${result.id} unexpectedly failed: ${result.errors.join('; ')}`);
  }
});

test('good PGN fixtures: every committed fixture parses and reaches its claimed positions', () => {
  const manifest = readJson('good/pgn/manifest.json');
  assert.ok(manifest.length > 0, 'expected at least one good pgn fixture');
  for (const fixture of manifest) {
    const pgnText = readText(path.join('good/pgn', fixture.file));
    const result = validatePgnFixture(fixture, pgnText);
    assert.equal(result.ok, true, `${result.id} unexpectedly failed: ${result.errors.join('; ')}`);
  }
});

test('bad position fixtures: every committed negative control fails validation', () => {
  const dir = path.join(FIXTURES_ROOT, 'bad', 'positions');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length > 0, 'expected at least one bad position fixture file');
  for (const file of files) {
    const records = readJson(path.join('bad/positions', file));
    for (const record of records) {
      assert.equal(record.expectedInvalid, true, `${file}: fixture must self-document expectedInvalid: true`);
      const result = validatePositionRecord(record);
      assert.equal(result.ok, false, `${file}/${record.id} was expected to fail validation but passed`);
      assert.ok(result.errors.length > 0, `${file}/${record.id} failed with no explicit error message`);
    }
  }
});

test('bad PGN fixtures: every committed negative control fails validation', () => {
  const manifest = readJson('bad/pgn/manifest.json');
  assert.ok(manifest.length > 0, 'expected at least one bad pgn fixture');
  for (const fixture of manifest) {
    assert.equal(
      fixture.expectedInvalid,
      true,
      `${fixture.id}: fixture must self-document expectedInvalid: true`
    );
    const pgnText = readText(path.join('bad/pgn', fixture.file));
    const result = validatePgnFixture(fixture, pgnText);
    assert.equal(result.ok, false, `${fixture.id} was expected to fail validation but passed`);
    assert.ok(result.errors.length > 0, `${fixture.id} failed with no explicit error message`);
  }
});

// ---------------------------------------------------------------------------
// CLI-level checks: the validator must also work as a standalone script with
// explicit exit codes, since later checks (verify.sh) will shell out to it
// rather than requiring it as a module.
// ---------------------------------------------------------------------------

test('CLI: exits 0 on the committed good fixture tree', () => {
  const output = execFileSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.match(output, /\bPASS\b/);
  assert.doesNotMatch(output, /\bFAIL\b/);
});

test('CLI: a default run gates every commissioned chapter\'s positions.json', () => {
  // Before this, checks/chess-legality.js could only be aimed at a positions
  // *directory*, and a chapter directory also holds metadata.json — so a
  // chapter's positions were reachable by no gate at all, and an edit to any
  // FEN would have passed npm test silently (REVIEW.md F-D6b, contract F-9).
  const output = execFileSync(process.execPath, [CLI], { encoding: 'utf8' });
  const chapters = fs
    .readdirSync(path.join(REPO_ROOT, 'content', 'chapters'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) =>
      fs.existsSync(path.join(REPO_ROOT, 'content', 'chapters', entry.name, 'positions.json'))
    );
  for (const chapter of chapters) {
    assert.match(
      output,
      new RegExp(`content/chapters/${chapter.name}/positions\\.json`),
      `${chapter.name}'s positions.json is not covered by a default chess-legality run`
    );
  }
});

test('CLI: exits non-zero with explicit errors on the committed bad position fixtures', () => {
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [CLI, '--positions-dir', path.join(FIXTURES_ROOT, 'bad', 'positions'), '--no-pgn'],
        { encoding: 'utf8' }
      );
    },
    (err) => {
      assert.notEqual(err.status, 0);
      assert.match(err.stdout, /\bFAIL\b/);
      assert.match(err.stdout, /is not legal from the stated position/);
      return true;
    }
  );
});

test('CLI: exits non-zero with explicit errors on the committed bad PGN fixtures', () => {
  assert.throws(
    () => {
      execFileSync(
        process.execPath,
        [CLI, '--no-positions', '--pgn-dir', path.join(FIXTURES_ROOT, 'bad', 'pgn')],
        { encoding: 'utf8' }
      );
    },
    (err) => {
      assert.notEqual(err.status, 0);
      assert.match(err.stdout, /\bFAIL\b/);
      assert.match(err.stdout, /pgn does not parse|but replay reached/);
      return true;
    }
  );
});

test('CLI: silently succeeds (no fixtures found) when pointed at a directory that does not exist', () => {
  const output = execFileSync(
    process.execPath,
    [
      CLI,
      '--positions-dir',
      path.join(FIXTURES_ROOT, 'does-not-exist'),
      '--pgn-dir',
      path.join(FIXTURES_ROOT, 'also-does-not-exist'),
    ],
    { encoding: 'utf8' }
  );
  assert.match(output, /0\/0 chess fixtures valid\./);
});
