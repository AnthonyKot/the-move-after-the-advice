'use strict';

/**
 * Offline chess-rules validation layer.
 *
 * Wraps a pinned `chess.js` (see package.json / DECISIONS.md) to answer three
 * narrow, mechanically checkable questions, per METAPLAN.md's "Gating
 * checks" and EPIC-01-FOUNDATIONS.md's "Chess correctness gates":
 *
 *   1. Does a registered FEN parse, with side to move stated explicitly and
 *      consistent with the FEN itself?
 *   2. Is a presented move (or each of a list of candidate moves) legal from
 *      its stated position?
 *   3. Does a registered PGN fixture parse, and does replaying it actually
 *      reach every position it claims to reach?
 *
 * This module proves only these narrow properties. It says nothing about
 * whether a position is pedagogically good, whether a move is the *best*
 * move, or whether a claim's provenance is trustworthy — those are reserved
 * for other checkers and for human review (see METAPLAN.md "Human review").
 *
 * The module has no network dependency and is deterministic: identical
 * inputs always produce identical results. It is designed to be required
 * both by a standalone CLI gate (checks/chess-legality.js) and later by the
 * structural checker and corpus analysis tooling described in
 * EPIC-01-FOUNDATIONS.md.
 */

const { Chess } = require('chess.js');

const SIDE_TO_MOVE_CODES = { white: 'w', black: 'b' };
const VALID_SIDE_TO_MOVE_VALUES = Object.keys(SIDE_TO_MOVE_CODES);

/**
 * Attempt to load a FEN string. chess.js validates FEN structure (piece
 * placement, active colour, castling rights, en-passant target, and that
 * the position is not already "impossible", e.g. a side already in
 * checkmate to move) and throws on an invalid string.
 *
 * @param {string} fen
 * @returns {{chess: import('chess.js').Chess|null, error: string|null}}
 */
function loadFen(fen) {
  try {
    return { chess: new Chess(fen), error: null };
  } catch (err) {
    return { chess: null, error: err.message };
  }
}

/**
 * Attempt a single move (SAN, or any string chess.js can parse loosely)
 * against a fresh copy of the given FEN, without mutating any shared state.
 *
 * @param {string} fen
 * @param {string} move
 * @returns {boolean} true if the move is legal from that exact position.
 */
function isLegalMoveFromFen(fen, move) {
  if (typeof move !== 'string' || move.trim() === '') return false;
  let chess;
  try {
    chess = new Chess(fen);
  } catch (err) {
    return false;
  }
  try {
    const result = chess.move(move);
    return Boolean(result);
  } catch (err) {
    return false;
  }
}

/**
 * Every legal move from a FEN, in SAN. Returns [] if the FEN does not parse
 * (the caller has already reported that as its own error).
 *
 * @param {string} fen
 * @returns {string[]}
 */
function isNonEmptySelectionRule(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function legalMovesFromFen(fen) {
  try {
    return new Chess(fen).moves();
  } catch (err) {
    return [];
  }
}

/**
 * Validate one position-registry record of the shape described in
 * METAPLAN.md ("Interactive positions should be data-backed"):
 *
 *   {
 *     id: string,              // required, unique within its file
 *     fen: string,              // required
 *     sideToMove: "white"|"black", // required, must match the FEN
 *     move: string,              // required, the presented move (SAN)
 *     legalMoves?: string[],     // candidate moves; each must be legal
 *     legalMovesAreComplete?: boolean, // declares legalMoves is the full list
 *     selectionRule?: string,    // what curated legalMoves, when it is curated
 *     prompt?: string,
 *     source?: string,
 *     exampleType?: "observed"|"constructed"|"adapted"
 *   }
 *
 * Every entry in `legalMoves` is checked for legality, but legality alone
 * does not say what the *list* is: "all 30 legal moves", "the one capture of
 * the queen on g5", and "the eight replies that stop mate" are all lists of
 * legal moves and mean entirely different things. Two optional fields make
 * that difference machine-readable rather than prose-only:
 *
 *   - `legalMovesAreComplete: true` asserts the list is every legal move from
 *     the FEN, and is verified here by re-enumerating from the position. A
 *     record that under- or over-lists is rejected.
 *   - `selectionRule` states what selected a curated list. It is checked for
 *     shape and is mutually exclusive with `legalMovesAreComplete`.
 *
 * Both were added after the pilot chapter shipped five records whose
 * `legalMoves` field meant four different things, disambiguated only by prose
 * in each record's `notes` (REVIEW.md finding F-D6).
 *
 * `source` and `exampleType` are accepted but not validated here; provenance
 * resolution is a separate checker's responsibility.
 *
 * @param {object} record
 * @returns {{id: string, ok: boolean, errors: string[]}}
 */
function validatePositionRecord(record) {
  const errors = [];
  const id =
    record && typeof record.id === 'string' && record.id.trim() !== ''
      ? record.id
      : '(missing id)';

  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return { id, ok: false, errors: ['record is not a JSON object'] };
  }
  if (id === '(missing id)') {
    errors.push('id is missing or not a non-empty string');
  }

  const fenPresent = typeof record.fen === 'string' && record.fen.trim() !== '';
  if (!fenPresent) {
    errors.push('fen is missing or not a non-empty string');
  }

  const sideToMoveValid =
    typeof record.sideToMove === 'string' &&
    VALID_SIDE_TO_MOVE_VALUES.includes(record.sideToMove);
  if (!sideToMoveValid) {
    errors.push(
      `sideToMove is missing or must be exactly one of ${JSON.stringify(
        VALID_SIDE_TO_MOVE_VALUES
      )} (side to move must be stated explicitly, not left implicit in the FEN)`
    );
  }

  let chess = null;
  if (fenPresent) {
    const loaded = loadFen(record.fen);
    if (loaded.error) {
      errors.push(`fen does not parse: ${loaded.error}`);
    } else {
      chess = loaded.chess;
    }
  }

  if (chess && sideToMoveValid) {
    const expectedCode = SIDE_TO_MOVE_CODES[record.sideToMove];
    const actualCode = chess.turn();
    if (actualCode !== expectedCode) {
      errors.push(
        `sideToMove declares "${record.sideToMove}" but the FEN's active colour is "${actualCode}"`
      );
    }
  }

  if (chess) {
    const movePresent = typeof record.move === 'string' && record.move.trim() !== '';
    if (!movePresent) {
      errors.push('move is missing or not a non-empty string');
    } else if (!isLegalMoveFromFen(record.fen, record.move)) {
      errors.push(`move "${record.move}" is not legal from the stated position`);
    }

    if (record.legalMoves !== undefined) {
      if (!Array.isArray(record.legalMoves)) {
        errors.push('legalMoves must be an array of move strings when present');
      } else {
        record.legalMoves.forEach((candidate, index) => {
          if (!isLegalMoveFromFen(record.fen, candidate)) {
            errors.push(
              `legalMoves[${index}] "${candidate}" is not legal from the stated position`
            );
          }
        });
        // A record may *declare* that its list is the complete legal move
        // list. That declaration is then machine-checked here, so "these are
        // all the moves" stops being a prose promise. Records that do not
        // declare it keep the field's original meaning — a curated set of
        // candidate moves — and must say what curated it (below).
        if (record.legalMovesAreComplete === true) {
          const actual = legalMovesFromFen(record.fen);
          const listed = new Set(record.legalMoves);
          const missing = actual.filter((san) => !listed.has(san));
          if (missing.length > 0 || record.legalMoves.length !== actual.length) {
            errors.push(
              `legalMovesAreComplete is true but legalMoves lists ${record.legalMoves.length} of ` +
                `${actual.length} legal move(s)` +
                (missing.length > 0 ? `; missing: ${missing.join(', ')}` : '')
            );
          }
        }
      }
    }

    if (record.legalMovesAreComplete !== undefined && typeof record.legalMovesAreComplete !== 'boolean') {
      errors.push('legalMovesAreComplete must be true or false when present');
    }

    // REVIEW.md finding F-D6: `legalMoves` was carrying four incompatible
    // meanings across one chapter's five records, disambiguated only by prose
    // in each record's `notes`. `selectionRule` is where a curated list says
    // what curated it. It is checked for shape, not yet required — the
    // Foundations fixtures under data/fixtures/chess/good/ predate it and
    // would all have to be backfilled first (see the pilot's PILOT-FINDINGS.md,
    // F-D6, for the recommendation to make it mandatory once they are).
    if (record.selectionRule !== undefined && !isNonEmptySelectionRule(record.selectionRule)) {
      errors.push('selectionRule must be a non-empty string when present');
    }
    if (record.legalMovesAreComplete === true && record.selectionRule !== undefined) {
      errors.push(
        'a record cannot both declare legalMovesAreComplete: true and carry a selectionRule — ' +
          'the complete legal move list is not a selection'
      );
    }
  }

  return { id, ok: errors.length === 0, errors };
}

/**
 * Validate every record in a positions-registry file (a JSON array).
 *
 * @param {unknown} records
 * @returns {Array<{id: string, ok: boolean, errors: string[]}>}
 */
function validatePositionsFile(records) {
  if (!Array.isArray(records)) {
    return [
      {
        id: '(file)',
        ok: false,
        errors: ['positions file must contain a top-level JSON array'],
      },
    ];
  }
  return records.map(validatePositionRecord);
}

/**
 * Parse a PGN and replay it move by move from the standard starting
 * position, recording the resulting FEN after every ply. Replaying
 * independently (rather than trusting chess.js's internal end state alone)
 * is what lets validatePgnFixture check *intermediate* claimed positions,
 * not just the final one.
 *
 * @param {string} pgnText
 * @returns {{plies: Array<{ply: number, san: string, fen: string}>|null, finalFen: string|null, error: string|null}}
 */
function replayPgnPlies(pgnText) {
  const loader = new Chess();
  try {
    loader.loadPgn(pgnText);
  } catch (err) {
    return { plies: null, finalFen: null, error: err.message };
  }

  const sanMoves = loader.history();
  const replay = new Chess();
  const plies = [];

  for (let i = 0; i < sanMoves.length; i += 1) {
    const san = sanMoves[i];
    let result = null;
    try {
      result = replay.move(san);
    } catch (err) {
      return {
        plies: null,
        finalFen: null,
        error: `replay diverged at ply ${i + 1} ("${san}"): ${err.message}`,
      };
    }
    if (!result) {
      return {
        plies: null,
        finalFen: null,
        error: `replay diverged at ply ${i + 1} ("${san}"): move was rejected`,
      };
    }
    plies.push({ ply: i + 1, san, fen: replay.fen() });
  }

  return { plies, finalFen: replay.fen(), error: null };
}

/**
 * Validate one PGN fixture: does its PGN text parse, and does an
 * independent replay reach every position the fixture claims to reach?
 *
 * Fixture shape:
 *   {
 *     id: string,
 *     claims: [
 *       { afterPly: number, fen: string },   // position after ply N (1-based)
 *       { afterPly: "final", fen: string },  // position after the last move
 *       ...
 *     ]
 *   }
 *
 * @param {object} fixture
 * @param {string} pgnText
 * @returns {{id: string, ok: boolean, errors: string[]}}
 */
function validatePgnFixture(fixture, pgnText) {
  const id =
    fixture && typeof fixture.id === 'string' && fixture.id.trim() !== ''
      ? fixture.id
      : '(missing id)';
  const errors = [];

  if (!fixture || typeof fixture !== 'object' || Array.isArray(fixture)) {
    return { id, ok: false, errors: ['fixture is not a JSON object'] };
  }
  if (id === '(missing id)') {
    errors.push('id is missing or not a non-empty string');
  }
  if (typeof pgnText !== 'string' || pgnText.trim() === '') {
    return { id, ok: false, errors: [...errors, 'pgn text is missing or empty'] };
  }

  const claimsPresent = Array.isArray(fixture.claims) && fixture.claims.length > 0;
  if (!claimsPresent) {
    errors.push('fixture must declare at least one entry in "claims"');
  }

  const replay = replayPgnPlies(pgnText);
  if (replay.error) {
    return { id, ok: false, errors: [...errors, `pgn does not parse: ${replay.error}`] };
  }

  if (claimsPresent) {
    fixture.claims.forEach((claim, index) => {
      if (!claim || typeof claim.fen !== 'string' || claim.fen.trim() === '') {
        errors.push(`claims[${index}] is missing a fen to check against`);
        return;
      }

      let actualFen;
      if (claim.afterPly === 'final') {
        actualFen = replay.finalFen;
      } else if (Number.isInteger(claim.afterPly) && claim.afterPly > 0) {
        const ply = replay.plies.find((p) => p.ply === claim.afterPly);
        if (!ply) {
          errors.push(
            `claims[${index}] references afterPly=${claim.afterPly}, but the game only reaches ply ${replay.plies.length}`
          );
          return;
        }
        actualFen = ply.fen;
      } else {
        errors.push(
          `claims[${index}].afterPly must be a positive integer or the string "final", got ${JSON.stringify(
            claim.afterPly
          )}`
        );
        return;
      }

      if (actualFen !== claim.fen) {
        errors.push(
          `claims[${index}] (afterPly=${claim.afterPly}) expected fen "${claim.fen}" but replay reached "${actualFen}"`
        );
      }
    });
  }

  return { id, ok: errors.length === 0, errors };
}

module.exports = {
  VALID_SIDE_TO_MOVE_VALUES,
  loadFen,
  isLegalMoveFromFen,
  legalMovesFromFen,
  validatePositionRecord,
  validatePositionsFile,
  replayPgnPlies,
  validatePgnFixture,
};
