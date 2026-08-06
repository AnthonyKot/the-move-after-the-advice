'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const {
  materialFromFen,
  isCaptureMove,
  isForcingMove,
  classifyMaterialEvents,
  summarizeCaptures,
  analyzeForcingMoves,
  analyzeOpeningExit,
  parseClockComments,
  analyzeClockUsage,
  analyzeGame,
} = require('./corpus-analysis');
const { serialise, buildReport, checkDrift } = require('./build-corpus-analysis');

const REPO_ROOT = path.join(__dirname, '..');
const CORPUS_DIR = path.join(REPO_ROOT, 'data', 'fixtures', 'corpus');
const CLI = path.join(REPO_ROOT, 'checks', 'corpus-analysis.js');
const { validateAuditStatus } = require('../checks/corpus-analysis');

function readGame(id) {
  return fs.readFileSync(path.join(CORPUS_DIR, 'games', `${id}.pgn`), 'utf8');
}

// ---------------------------------------------------------------------------
// materialFromFen
// ---------------------------------------------------------------------------

test('materialFromFen: sums standard starting material for both sides', () => {
  const totals = materialFromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  // 8 pawns + 2 knights + 2 bishops + 2 rooks + 1 queen = 8+6+6+10+9 = 39
  assert.deepEqual(totals, { white: 39, black: 39 });
});

test('materialFromFen: reflects material actually removed from the board', () => {
  const totals = materialFromFen('8/P7/8/8/8/8/8/k6K w - - 0 1');
  assert.deepEqual(totals, { white: 1, black: 0 });
});

// ---------------------------------------------------------------------------
// isCaptureMove / isForcingMove
// ---------------------------------------------------------------------------

test('isForcingMove: a capture is forcing even without check', () => {
  assert.equal(isForcingMove({ flags: 'c', san: 'Nxe5' }), true);
});

test('isForcingMove: a check is forcing even without capture', () => {
  assert.equal(isForcingMove({ flags: 'n', san: 'Qh5+' }), true);
});

test('isForcingMove: a quiet developing move is not forcing', () => {
  assert.equal(isForcingMove({ flags: 'n', san: 'Nf3' }), false);
});

test('isCaptureMove: en passant counts as a capture', () => {
  assert.equal(isCaptureMove({ flags: 'e' }), true);
});

// ---------------------------------------------------------------------------
// classifyMaterialEvents — narrow review candidates, not every capture
// ---------------------------------------------------------------------------

test('classifyMaterialEvents: a piece moved onto a square and captured next ply is an immediate-capture candidate', () => {
  const history = [
    { color: 'w', san: 'Ng5', from: 'f3', to: 'g5', piece: 'n', flags: 'n' },
    { color: 'b', san: 'hxg5', from: 'h6', to: 'g5', piece: 'p', flags: 'c', captured: 'n' },
  ];
  const events = classifyMaterialEvents(history);
  assert.equal(events.length, 1);
  assert.equal(events[0].type, 'immediate-capture');
  assert.equal(events[0].attributedTo, 'white');
  assert.equal(events[0].valueLost, 3);
});

test('classifyMaterialEvents: a same-square recapture of greater value is an unequal-immediate-recapture candidate', () => {
  // A leading non-capturing setup ply is included so the recapture pair
  // being tested is not itself at index 0 — index 0 has no previous ply by
  // definition (see the dedicated "first ply" test below), which would
  // otherwise make the first capture read as its own, separate
  // ordinary capture instead of isolating the recapture check.
  const history = [
    { color: 'b', san: 'Nc6', from: 'b8', to: 'c6', piece: 'n', flags: 'n' },
    // White's Qxe5+ itself captures a separately-standing pawn — its own,
    // unrelated event. The property under test is Black's recapture next.
    { color: 'w', san: 'Qxe5+', from: 'h5', to: 'e5', piece: 'q', flags: 'c', captured: 'p' },
    { color: 'b', san: 'Nxe5', from: 'c6', to: 'e5', piece: 'n', flags: 'c', captured: 'q' },
  ];
  const events = classifyMaterialEvents(history);
  const recapture = events.find((e) => e.ply === 3);
  assert.ok(recapture, 'expected the ply-3 recapture to be classified');
  assert.equal(recapture.type, 'unequal-immediate-recapture');
  assert.equal(recapture.attributedTo, 'white');
  assert.equal(recapture.valueLost, 8); // gave up a queen(9) to win a pawn(1)
});

test('classifyMaterialEvents: a same-square recapture of equal value is a fair trade and adds no event of its own', () => {
  const history = [
    { color: 'b', san: 'Nc6', from: 'b8', to: 'c6', piece: 'n', flags: 'n' },
    // White's Nxd5 captures a separately standing black piece; ordinary
    // captures are counted by captureSummary, not called loss candidates.
    { color: 'w', san: 'Nxd5', from: 'f3', to: 'd5', piece: 'n', flags: 'c', captured: 'n' },
    // Black's equal-value recapture on the same square is a fair trade: it
    // must add no *further* event beyond White's capture above.
    { color: 'b', san: 'Qxd5', from: 'd8', to: 'd5', piece: 'q', flags: 'c', captured: 'n' },
  ];
  const events = classifyMaterialEvents(history);
  assert.deepEqual(events, []);
});

test('classifyMaterialEvents: an ordinary capture of a standing piece is not mislabeled as a loss candidate', () => {
  const history = [
    { color: 'b', san: 'Nf6', from: 'g8', to: 'f6', piece: 'n', flags: 'n' },
    { color: 'w', san: 'Qxf7#', from: 'h5', to: 'f7', piece: 'q', flags: 'c', captured: 'p' },
  ];
  const events = classifyMaterialEvents(history);
  assert.deepEqual(events, []);
});

test('classifyMaterialEvents: the first ply cannot be an immediate sequence candidate', () => {
  const history = [{ color: 'w', san: 'Bxf7+', from: 'c4', to: 'f7', piece: 'b', flags: 'c', captured: 'p' }];
  const events = classifyMaterialEvents(history);
  assert.deepEqual(events, []);
});

test('summarizeCaptures: ordinary captures remain included in neutral material accounting', () => {
  const history = [
    { color: 'w', flags: 'c', captured: 'p' },
    { color: 'b', flags: 'c', captured: 'q' },
  ];
  assert.deepEqual(summarizeCaptures(history), {
    count: 2,
    materialCapturedByWhite: 1,
    materialCapturedByBlack: 9,
  });
});

// ---------------------------------------------------------------------------
// analyzeGame — legality gate, then per-game measurements, on real fixtures
// ---------------------------------------------------------------------------

test('analyzeGame: rejects a pgn that does not replay legally (negative control, reuses tools/chess-rules.js)', () => {
  const result = analyzeGame({ id: 'inline-bad', pgnText: '1. e4 e5 2. Nf3 Nf9 3. Bc4 *' });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('does not replay legally')));
});

test('analyzeGame: constructed control isolates an immediate-capture candidate (4.Ng5 hxg5)', () => {
  // White's knight moves to g5 (ply 7, not a capture),
  // Black's h6 pawn captures it on the very next ply (ply 8, same square),
  // so the mechanical review candidate is worth a knight (3); the analyzer
  // deliberately does not decide whether the sequence was a sound sacrifice.
  const result = analyzeGame({ id: 'comparative-600-799-a', pgnText: readGame('comparative-600-799-a') });
  assert.equal(result.ok, true);
  assert.deepEqual(result.analysis.materialEvents, [
    {
      ply: 8,
      san: 'hxg5',
      capturedBy: 'black',
      attributedTo: 'white',
      valueLost: 3,
      type: 'immediate-capture',
      square: 'g5',
    },
  ]);
});

test('analyzeGame: comparative-400-599-b — a queen captured by recapture is an unequal-immediate-recapture worth 8', () => {
  const result = analyzeGame({ id: 'comparative-400-599-b', pgnText: readGame('comparative-400-599-b') });
  assert.equal(result.ok, true);
  const recapture = result.analysis.materialEvents.find((e) => e.type === 'unequal-immediate-recapture');
  assert.ok(recapture, 'expected an unequal-immediate-recapture candidate');
  assert.equal(recapture.valueLost, 8);
  assert.equal(recapture.attributedTo, 'white');
});

test('analyzeGame: comparative-800-999-b — both sides reach fullyDevelopedPly without castling', () => {
  const result = analyzeGame({ id: 'comparative-800-999-b', pgnText: readGame('comparative-800-999-b') });
  assert.equal(result.ok, true);
  assert.equal(result.analysis.openingExit.white.fullyDevelopedPly, 11);
  assert.equal(result.analysis.openingExit.black.fullyDevelopedPly, 12);
  assert.equal(result.analysis.openingExit.white.castledPly, null);
  assert.equal(result.analysis.openingExit.black.castledPly, null);
});

test('analyzeGame: comparative control records an available but unplayed forcing option without calling it a mistake', () => {
  const result = analyzeGame({ id: 'comparative-1000-1200-a', pgnText: readGame('comparative-1000-1200-a') });
  assert.equal(result.ok, true);
  const ply12 = result.analysis.forcingMoves.find((m) => m.ply === 12);
  assert.ok(ply12, 'expected a recorded move at ply 12');
  assert.equal(ply12.san, 'Bb6');
  assert.equal(ply12.playedWasForcing, false);
  assert.ok(ply12.forcingAlternatives.includes('Bxb4'), 'expected Bxb4 to be listed as a declined capture');
});

test('analyzeGame: constructed clock control parses %clk while a derived fixture honestly reports none', () => {
  const withClock = analyzeGame({ id: 'comparative-1000-1200-b', pgnText: readGame('comparative-1000-1200-b') });
  assert.equal(withClock.analysis.clock.hasClockData, true);
  assert.ok(withClock.analysis.clock.samples.length > 0);

  const withoutClock = analyzeGame({ id: 'durge-400-599-a', pgnText: readGame('durge-400-599-a') });
  assert.equal(withoutClock.analysis.clock.hasClockData, false);
  assert.deepEqual(withoutClock.analysis.clock.samples, []);
});

test('parseClockComments: reads [%clk H:MM:SS] into total seconds, keyed by resulting fen', () => {
  const byFen = parseClockComments([{ fen: 'some-fen', comment: ' [%clk 0:09:44] ' }]);
  assert.equal(byFen.get('some-fen'), 9 * 60 + 44);
});

test('analyzeClockUsage: a game with no matching fens reports hasClockData: false', () => {
  const usage = analyzeClockUsage([{ after: 'fen-a', color: 'w' }], new Map([['fen-b', 100]]));
  assert.equal(usage.hasClockData, false);
  assert.deepEqual(usage.samples, []);
});

// ---------------------------------------------------------------------------
// Every committed included fixture must analyse cleanly (ok: true); this
// ties the actual committed corpus to analyzeGame, not just inline examples.
// ---------------------------------------------------------------------------

test('every included fixture in the committed corpus analyses without error', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'manifest.json'), 'utf8'));
  const included = manifest.filter((m) => m.expectedOutcome === 'included');
  assert.ok(included.length > 0, 'expected at least one included fixture');
  for (const entry of included) {
    const pgnText = fs.readFileSync(path.join(REPO_ROOT, entry.pgnFile), 'utf8');
    const result = analyzeGame({ id: entry.id, pgnText });
    assert.equal(result.ok, true, `${entry.id} unexpectedly failed: ${result.errors.join('; ')}`);
  }
});

// ---------------------------------------------------------------------------
// Generator: determinism (drift guard) and structural sanity
// ---------------------------------------------------------------------------

test('buildReport: is deterministic — building twice produces byte-identical serialised output', () => {
  assert.equal(serialise(buildReport()), serialise(buildReport()));
});

test('buildReport: never used a chess engine and calls the unsigned audit an audit candidate', () => {
  const report = buildReport();
  assert.equal(report.engineUsed, false);
  assert.ok(report.methods.some((m) => m.includes('audit-candidate')));
});

test('audit contract: the artifact is honest about its lifecycle state and covers all three verdicts', () => {
  const status = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'analysis', 'audit-status.json'), 'utf8'));
  const audit = fs.readFileSync(path.join(REPO_ROOT, 'analysis', 'AUDIT.md'), 'utf8');
  assert.deepEqual(validateAuditStatus(status, audit), []);
  assert.ok(['pending-human-signoff', 'accepted'].includes(status.status));

  if (status.status === 'accepted') {
    // An accepted audit must name its reviewer and must not still advertise
    // itself as pending; a stale "PENDING HUMAN SIGN-OFF" banner on an
    // accepted artifact would misrepresent who signed it off.
    assert.ok(status.humanReviewer, 'accepted audit must name a human reviewer');
    assert.ok(status.reviewedAt, 'accepted audit must record a review date');
    assert.equal(status.decision, 'ACCEPT');
    assert.ok(
      !/PENDING HUMAN SIGN-OFF/.test(audit),
      'accepted audit must not still advertise itself as pending'
    );
    assert.ok(
      audit.includes(status.humanReviewer),
      'the audit artifact must name the same reviewer as audit-status.json'
    );
  } else {
    assert.match(audit, /PENDING HUMAN SIGN-OFF/);
  }
});

test('audit contract negative control: accepted without a named human is rejected', () => {
  const audit = fs.readFileSync(path.join(REPO_ROOT, 'analysis', 'AUDIT.md'), 'utf8');
  const errors = validateAuditStatus(
    { status: 'accepted', humanReviewer: null, reviewedAt: null, decision: null },
    audit
  );
  assert.ok(errors.some((error) => error.includes('accepted audit needs')));
});

test('drift guard: committed analysis/corpus-analysis-results.json matches the generator (run `node tools/build-corpus-analysis.js` to regenerate)', () => {
  assert.deepEqual(checkDrift(), []);
});

// ---------------------------------------------------------------------------
// CLI: checks/corpus-analysis.js exit-code behaviour
// ---------------------------------------------------------------------------

test('CLI: exits 0 against the committed fixture corpus', () => {
  const output = execFileSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.match(output, /15\/15 corpus fixtures reached their expected outcome\./);
  assert.match(output, /matches the fixture corpus/);
});

test('CLI: exits non-zero when a manifest claims the wrong expected outcome (negative control)', () => {
  const tmpDir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'corpus-analysis-cli-'));
  try {
    const manifestPath = path.join(tmpDir, 'manifest.json');
    const original = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'manifest.json'), 'utf8'));
    const tampered = original.map((entry) =>
      entry.id === 'exclusion-bot-flagged' ? { ...entry, expectedOutcome: 'included' } : entry
    );
    fs.writeFileSync(manifestPath, JSON.stringify(tampered));

    assert.throws(
      () => {
        execFileSync(process.execPath, [CLI, '--manifest', manifestPath], { encoding: 'utf8' });
      },
      (err) => {
        assert.notEqual(err.status, 0);
        assert.match(err.stdout, /FAIL/);
        assert.match(err.stdout, /expected "included" but was excluded/);
        return true;
      }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
