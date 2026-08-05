'use strict';

/**
 * Engine-free corpus analysis layer (Task #5, FR-8, EPIC-01-FOUNDATIONS.md
 * "Initial analysis and manual audit").
 *
 * Implements DECISIONS.md's "Analysis policy" exactly: legal move
 * reconstruction, material accounting, forcing-move generation, and clock
 * metadata when present — no chess engine anywhere in this module. Every
 * function here answers a narrow, mechanical, reproducible question about a
 * single game; it never asserts *why* a move was played, and it never
 * scores a position. Turning any of this into "the learner's reason for a
 * move" is explicitly out of scope (FR-12) and is reserved for the human
 * audit recorded in analysis/AUDIT.md.
 *
 * Legality is proven by reusing tools/chess-rules.js's replayPgnPlies
 * (independent replay from the standard starting position), the same
 * module checks/chess-legality.js gates position/PGN fixtures with. This
 * module does not re-implement or second-guess legality; a PGN that fails
 * replayPgnPlies is rejected before any material/forcing/clock analysis
 * runs on it.
 *
 * What this module proves: captured material totals, whether an immediate
 * capture/recapture sequence is worth presenting to a reviewer as a material
 * loss candidate, whether a legal forcing move (capture or check) existed
 * and was or was not played, the
 * ply at which each side first castles or finishes developing its minor
 * pieces, and the clock reading (when a PGN carries `%clk` comments) after
 * each ply. It says nothing about whether a flagged event was actually a
 * mistake, whether an available-but-unplayed forcing move would have helped, or what caused
 * any of it — see analysis/README.md "What this module does not prove".
 */

const { Chess } = require('chess.js');
const { replayPgnPlies } = require('./chess-rules');

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

const WHITE_MINOR_HOME_SQUARES = { n: ['b1', 'g1'], b: ['c1', 'f1'] };
const BLACK_MINOR_HOME_SQUARES = { n: ['b8', 'g8'], b: ['c8', 'f8'] };

// ---------------------------------------------------------------------------
// Material accounting
// ---------------------------------------------------------------------------

/**
 * Sum material value (pawn=1..queen=9, king excluded) for each side directly
 * from a FEN's piece-placement field. Used for descriptive final-balance
 * reporting; the per-ply "material event" classification below is derived
 * from individual capture values, not from diffing this total, because a
 * whole-board diff cannot distinguish a fair trade from a hang (both leave
 * the same net count of pieces removed).
 *
 * @param {string} fen
 * @returns {{white: number, black: number}}
 */
function materialFromFen(fen) {
  const placement = String(fen).split(' ')[0] || '';
  const totals = { white: 0, black: 0 };
  for (const char of placement) {
    const lower = char.toLowerCase();
    if (!(lower in PIECE_VALUES)) continue;
    const value = PIECE_VALUES[lower];
    if (char === lower) totals.black += value;
    else totals.white += value;
  }
  return totals;
}

function isCaptureMove(move) {
  return Boolean(move) && (move.flags.includes('c') || move.flags.includes('e'));
}

function isForcingMove(move) {
  if (!move) return false;
  if (isCaptureMove(move)) return true;
  return move.san.endsWith('+') || move.san.endsWith('#');
}

function otherColor(color) {
  return color === 'w' ? 'b' : 'w';
}

/**
 * Select narrow material-loss candidates by comparing a capture to the ply
 * immediately before it:
 *
 *  - "immediate-capture": the previous ply moved a piece onto this exact
 *    square without capturing, and the opponent captured it immediately.
 *    This is only a review candidate; it may still be a sound sacrifice.
 *  - "unequal-immediate-recapture": the previous ply *also* captured on this
 *    exact square, and this capture takes a more valuable piece than the
 *    previous one gave up — i.e. an uneven trade that lost net material for
 *    whoever captured first.
 *
 * Ordinary captures of pieces that were already standing on a square are
 * accounted for in captureSummary, but are not called loss events. A
 * same-square recapture of equal or lesser value is also not selected. This
 * is deliberately not a full static-exchange evaluation (no engine, no
 * search of further recaptures) — see
 * analysis/README.md for the acknowledged limitation.
 *
 * @param {Array<object>} verboseHistory chess.js verbose move history
 * @returns {Array<{ply: number, san: string, capturedBy: 'white'|'black', attributedTo: 'white'|'black', valueLost: number, type: string, square: string}>}
 */
function classifyMaterialEvents(verboseHistory) {
  const events = [];
  for (let i = 0; i < verboseHistory.length; i += 1) {
    const move = verboseHistory[i];
    if (!isCaptureMove(move)) continue;

    const ply = i + 1;
    const capturedValue = PIECE_VALUES[move.captured] || 0;
    const prev = i > 0 ? verboseHistory[i - 1] : null;
    const prevIsCapture = isCaptureMove(prev);
    const prevSameSquare = Boolean(prev) && prev.to === move.to;

    if (prevSameSquare && !prevIsCapture) {
      events.push({
        ply,
        san: move.san,
        capturedBy: move.color === 'w' ? 'white' : 'black',
        attributedTo: prev.color === 'w' ? 'white' : 'black',
        valueLost: capturedValue,
        type: 'immediate-capture',
        square: move.to,
      });
    } else if (prevSameSquare && prevIsCapture) {
      const prevValue = PIECE_VALUES[prev.captured] || 0;
      if (capturedValue > prevValue) {
        events.push({
          ply,
          san: move.san,
          capturedBy: move.color === 'w' ? 'white' : 'black',
          attributedTo: prev.color === 'w' ? 'white' : 'black',
          valueLost: capturedValue - prevValue,
          type: 'unequal-immediate-recapture',
          square: move.to,
        });
      }
    }
  }
  return events;
}

function summarizeCaptures(verboseHistory) {
  const summary = { count: 0, materialCapturedByWhite: 0, materialCapturedByBlack: 0 };
  for (const move of verboseHistory) {
    if (!isCaptureMove(move)) continue;
    summary.count += 1;
    const field = move.color === 'w' ? 'materialCapturedByWhite' : 'materialCapturedByBlack';
    summary[field] += PIECE_VALUES[move.captured] || 0;
  }
  return summary;
}

// ---------------------------------------------------------------------------
// Forcing-move generation
// ---------------------------------------------------------------------------

/**
 * For every ply, list the legal forcing moves (captures, en-passant
 * captures, and checks/checkmates — promotions are not counted as forcing
 * by themselves) available to the mover *before* their actual move, and
 * record whether the move actually played was itself forcing. This proves
 * only that the option existed; it does not say the option was better.
 *
 * @param {Array<object>} verboseHistory
 * @returns {Array<{ply: number, color: 'white'|'black', san: string, playedWasForcing: boolean, forcingAlternatives: string[]}>}
 */
function analyzeForcingMoves(verboseHistory) {
  const rows = [];
  const replay = new Chess();
  for (let i = 0; i < verboseHistory.length; i += 1) {
    const move = verboseHistory[i];
    const available = replay.moves({ verbose: true });
    const forcing = available.filter(isForcingMove).map((m) => m.san);
    const playedWasForcing = isForcingMove(move);
    rows.push({
      ply: i + 1,
      color: move.color === 'w' ? 'white' : 'black',
      san: move.san,
      playedWasForcing,
      forcingAlternatives: playedWasForcing ? [] : forcing.filter((san) => san !== move.san),
    });
    replay.move(move.san);
  }
  return rows;
}

// ---------------------------------------------------------------------------
// Opening-exit markers (castling ply, full minor-piece development ply)
// ---------------------------------------------------------------------------

/**
 * For each side, find the ply of its first castling move and the ply at
 * which both knights and both bishops have each moved at least once away
 * from their starting square. Both are narrow, purely positional facts read
 * off the move list; neither claims the side "left the opening well".
 *
 * @param {Array<object>} verboseHistory
 * @returns {{white: {castledPly: number|null, fullyDevelopedPly: number|null}, black: {castledPly: number|null, fullyDevelopedPly: number|null}}}
 */
function analyzeOpeningExit(verboseHistory) {
  const homeSquares = {
    w: new Set([...WHITE_MINOR_HOME_SQUARES.n, ...WHITE_MINOR_HOME_SQUARES.b]),
    b: new Set([...BLACK_MINOR_HOME_SQUARES.n, ...BLACK_MINOR_HOME_SQUARES.b]),
  };
  const remaining = { w: new Set(homeSquares.w), b: new Set(homeSquares.b) };
  const result = {
    white: { castledPly: null, fullyDevelopedPly: null },
    black: { castledPly: null, fullyDevelopedPly: null },
  };
  const key = { w: 'white', b: 'black' };

  for (let i = 0; i < verboseHistory.length; i += 1) {
    const move = verboseHistory[i];
    const ply = i + 1;
    const side = key[move.color];

    if ((move.flags.includes('k') || move.flags.includes('q')) && result[side].castledPly === null) {
      result[side].castledPly = ply;
    }
    if ((move.piece === 'n' || move.piece === 'b') && remaining[move.color].has(move.from)) {
      remaining[move.color].delete(move.from);
      if (remaining[move.color].size === 0 && result[side].fullyDevelopedPly === null) {
        result[side].fullyDevelopedPly = ply;
      }
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// Clock metadata (present only when the PGN carries `%clk` comments)
// ---------------------------------------------------------------------------

const CLOCK_COMMENT_PATTERN = /\[%clk\s+(\d+):(\d{1,2}):(\d{1,2}(?:\.\d+)?)\]/;

/**
 * Parse every `{[%clk H:MM:SS]}` comment chess.js attached to a resulting
 * position, keyed by that position's FEN, into total seconds remaining.
 *
 * @param {Array<{fen: string, comment: string}>} comments chess.js getComments() output
 * @returns {Map<string, number>}
 */
function parseClockComments(comments) {
  const byFen = new Map();
  for (const entry of comments || []) {
    const match = CLOCK_COMMENT_PATTERN.exec(entry.comment || '');
    if (!match) continue;
    const seconds = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
    byFen.set(entry.fen, seconds);
  }
  return byFen;
}

/**
 * Attach a clock reading (seconds remaining after the move, when present) to
 * every ply. Games with no `%clk` comments at all simply produce
 * `hasClockData: false` and no samples — this is an honest "not available",
 * never a silent zero.
 *
 * @param {Array<object>} verboseHistory
 * @param {Map<string, number>} clockByFen
 * @returns {{hasClockData: boolean, samples: Array<{ply: number, color: 'white'|'black', secondsRemaining: number}>}}
 */
function analyzeClockUsage(verboseHistory, clockByFen) {
  const samples = [];
  for (let i = 0; i < verboseHistory.length; i += 1) {
    const move = verboseHistory[i];
    if (!clockByFen.has(move.after)) continue;
    samples.push({
      ply: i + 1,
      color: move.color === 'w' ? 'white' : 'black',
      secondsRemaining: clockByFen.get(move.after),
    });
  }
  return { hasClockData: samples.length > 0, samples };
}

// ---------------------------------------------------------------------------
// Whole-game analysis
// ---------------------------------------------------------------------------

/**
 * Run every mechanical measurement in this module against one game.
 * Rejects (returns {ok: false}) if the PGN does not parse or does not
 * replay legally from the standard starting position, per
 * tools/chess-rules.js — this module never analyses a game whose legality
 * has not already been proven.
 *
 * @param {object} game
 * @param {string} game.id
 * @param {string} game.pgnText
 * @returns {{id: string, ok: boolean, errors: string[], analysis: object|null}}
 */
function analyzeGame(game) {
  const id = game && game.id ? game.id : '(missing id)';
  const pgnText = game && game.pgnText;

  const replayCheck = replayPgnPlies(pgnText);
  if (replayCheck.error) {
    return { id, ok: false, errors: [`pgn does not replay legally: ${replayCheck.error}`], analysis: null };
  }

  const chess = new Chess();
  try {
    chess.loadPgn(pgnText);
  } catch (err) {
    return { id, ok: false, errors: [`chess.js could not load pgn: ${err.message}`], analysis: null };
  }

  const verboseHistory = chess.history({ verbose: true });
  const clockByFen = parseClockComments(chess.getComments());
  const finalFen = verboseHistory.length > 0 ? verboseHistory[verboseHistory.length - 1].after : chess.fen();

  const analysis = {
    plyCount: verboseHistory.length,
    finalMaterialBalance: materialFromFen(finalFen),
    captureSummary: summarizeCaptures(verboseHistory),
    materialEvents: classifyMaterialEvents(verboseHistory),
    forcingMoves: analyzeForcingMoves(verboseHistory),
    openingExit: analyzeOpeningExit(verboseHistory),
    clock: analyzeClockUsage(verboseHistory, clockByFen),
  };

  return { id, ok: true, errors: [], analysis };
}

module.exports = {
  PIECE_VALUES,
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
};
