'use strict';

const crypto = require('node:crypto');

/**
 * Corpus sampling and exclusion layer (Task #5, FR-8, POLICIES.md §4-§5,
 * DECISIONS.md "Comparative corpus").
 *
 * Applies the inclusion criteria DECISIONS.md fixes for the primary 10+0
 * comparative sample to a raw list of PGN-backed game records, mechanically,
 * in a committed deterministic order (sorted by id — POLICIES.md §4 forbids
 * manual cherry-picking). Every exclusion is recorded with an explicit
 * reason, and every included game is tagged with the rating-band stratum of
 * its lower-rated player, so that a generated report can state sample size
 * and exclusions in the same artifact as any statistic drawn from it
 * (POLICIES.md §4, last bullet).
 *
 * This module makes no chess-legality judgement of its own: "does the move
 * sequence parse and replay legally" is delegated to
 * tools/chess-rules.js's replayPgnPlies, the same function
 * checks/chess-legality.js gates fixtures with, so the sampling gate and the
 * legality gate can never silently disagree about what counts as a legal
 * game.
 */

const { replayPgnPlies } = require('./chess-rules');

const RATING_BANDS = [
  { key: '400-599', min: 400, max: 599 },
  { key: '600-799', min: 600, max: 799 },
  { key: '800-999', min: 800, max: 999 },
  { key: '1000-1200', min: 1000, max: 1200 },
];

const REQUIRED_TIME_CONTROL = '600';
const REQUIRED_EVENT = 'Live Chess';
const MIN_RATING = 400;
const MAX_RATING = 1200;
const MAX_GAMES_PER_USERNAME = 2;

const PGN_TAG_PATTERN = /^\s*\[(\w+)\s+"([^"]*)"\]\s*$/;

/**
 * Read the PGN header tag pairs for one game directly from its tag-pair
 * section, by regex line scan rather than through chess.js's move parser.
 * This deliberately keeps header reading independent of move-list
 * legality: a PGN with a broken move sequence still reports its real
 * Event/rating/TimeControl/Result/Termination values here, so the
 * "does not parse legally" exclusion reason (from replayPgnPlies) stays
 * isolated from unrelated header-based exclusion reasons instead of both
 * firing together as an artifact of how the move parser fails.
 *
 * @param {string} pgnText
 * @returns {Record<string, string>}
 */
function readPgnHeaders(pgnText) {
  const headers = {};
  if (typeof pgnText !== 'string') return headers;
  for (const line of pgnText.split(/\r?\n/)) {
    if (line.trim() === '') break; // tag-pair section ends at the first blank line
    const match = PGN_TAG_PATTERN.exec(line);
    if (!match) continue;
    headers[match[1]] = match[2];
  }
  return headers;
}

/**
 * @param {string} key rating-band key or null
 * @returns {string|null}
 */
function ratingBandFor(lowerRating) {
  if (!Number.isInteger(lowerRating)) return null;
  const band = RATING_BANDS.find((b) => lowerRating >= b.min && lowerRating <= b.max);
  return band ? band.key : null;
}

/**
 * Evaluate every DECISIONS.md inclusion criterion that can be checked
 * without reference to other games in the corpus (i.e. everything except
 * duplicate-id and per-username-cap, which require processing order).
 * Collects *every* violated criterion, not just the first, so a fixture
 * record's `expectedExclusionReason` can be matched against the full text.
 *
 * @param {object} record {id, headers, pgnText}
 * @returns {string[]} reasons (empty when the record passes every
 *   stateless criterion)
 */
function evaluateStatelessCriteria(record) {
  const reasons = [];
  const headers = record.headers || {};

  if (headers.Event !== REQUIRED_EVENT) {
    reasons.push(`Event is ${JSON.stringify(headers.Event ?? null)}, required exactly "${REQUIRED_EVENT}"`);
  }

  const whiteElo = Number.parseInt(headers.WhiteElo, 10);
  const blackElo = Number.parseInt(headers.BlackElo, 10);
  const whiteEloValid = Number.isInteger(whiteElo) && whiteElo >= MIN_RATING && whiteElo <= MAX_RATING;
  const blackEloValid = Number.isInteger(blackElo) && blackElo >= MIN_RATING && blackElo <= MAX_RATING;
  if (!whiteEloValid) {
    reasons.push(`WhiteElo ${JSON.stringify(headers.WhiteElo ?? null)} is not an integer in [${MIN_RATING}, ${MAX_RATING}]`);
  }
  if (!blackEloValid) {
    reasons.push(`BlackElo ${JSON.stringify(headers.BlackElo ?? null)} is not an integer in [${MIN_RATING}, ${MAX_RATING}]`);
  }

  if (headers.TimeControl !== REQUIRED_TIME_CONTROL) {
    reasons.push(
      `TimeControl is ${JSON.stringify(headers.TimeControl ?? null)}, required exactly "${REQUIRED_TIME_CONTROL}"`
    );
  }

  if (String(headers.BotFlagged).toLowerCase() === 'true') {
    reasons.push('record is bot-flagged (both players must be human per the available record)');
  }

  const replay = replayPgnPlies(record.pgnText);
  if (replay.error) {
    reasons.push(`move sequence does not parse/replay legally: ${replay.error}`);
  }

  if (!headers.Result || headers.Result === '*') {
    reasons.push('Result header is missing or unresolved ("*")');
  }
  if (!headers.Termination || !String(headers.Termination).trim()) {
    reasons.push('Termination header is missing or empty');
  }

  return reasons;
}

/**
 * Apply the full DECISIONS.md/POLICIES.md sampling and exclusion policy to
 * a raw list of game records, in the committed deterministic order (sorted
 * by id — never manual cherry-picking, POLICIES.md §4).
 *
 * Derived PGNs deliberately use the role labels White/Black. Their
 * `contributorKeys` come from the private acquisition pass and preserve the
 * two-games-per-source-player cap without committing usernames.
 *
 * @param {Array<{id: string, source: string, exampleType: string, pgnText: string, contributorKeys?: string[]}>} rawRecords
 * @returns {{
 *   consideredCount: number,
 *   included: Array<{id: string, ratingBand: string, whiteElo: number, blackElo: number}>,
 *   excluded: Array<{id: string, reasons: string[]}>,
 *   countsByBand: Record<string, number>,
 * }}
 */
function sampleCorpus(rawRecords) {
  const sorted = [...rawRecords].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const included = [];
  const excluded = [];
  const seenIds = new Set();
  const usernameCounts = new Map();

  for (const raw of sorted) {
    if (seenIds.has(raw.id)) {
      excluded.push({ id: raw.id, reasons: ['duplicate game id (already selected under this id)'] });
      continue;
    }
    seenIds.add(raw.id);

    const headers = readPgnHeaders(raw.pgnText);
    const record = { ...raw, headers };
    const reasons = evaluateStatelessCriteria(record);

    if (reasons.length > 0) {
      excluded.push({ id: raw.id, reasons });
      continue;
    }

    const [whiteKey, blackKey] = Array.isArray(raw.contributorKeys) && raw.contributorKeys.length === 2
      ? raw.contributorKeys
      : [headers.White, headers.Black];
    const whiteCount = usernameCounts.get(whiteKey) || 0;
    const blackCount = usernameCounts.get(blackKey) || 0;
    if (whiteCount >= MAX_GAMES_PER_USERNAME || blackCount >= MAX_GAMES_PER_USERNAME) {
      const overCap = whiteCount >= MAX_GAMES_PER_USERNAME ? whiteKey : blackKey;
      excluded.push({
        id: raw.id,
        reasons: [`duplicate contributor beyond ${MAX_GAMES_PER_USERNAME}-game cap ("${overCap}")`],
      });
      continue;
    }

    const whiteElo = Number.parseInt(headers.WhiteElo, 10);
    const blackElo = Number.parseInt(headers.BlackElo, 10);
    const ratingBand = ratingBandFor(Math.min(whiteElo, blackElo));

    usernameCounts.set(whiteKey, whiteCount + 1);
    usernameCounts.set(blackKey, blackCount + 1);
    included.push({ id: raw.id, ratingBand, whiteElo, blackElo });
  }

  const countsByBand = {};
  for (const band of RATING_BANDS) countsByBand[band.key] = 0;
  for (const entry of included) {
    if (entry.ratingBand) countsByBand[entry.ratingBand] += 1;
  }

  return {
    consideredCount: sorted.length,
    included,
    excluded,
    countsByBand,
  };
}

const DERIVED_SOURCE_FIELDS = [
  'parent_source',
  'title',
  'authors',
  'version',
  'url',
  'doi',
  'licence',
  'licence_url',
  'retrieved_date',
  'sha256',
  'source_row',
  'selection_key',
  'transformation',
];

/**
 * Validate the provenance contract for every committed corpus fixture.
 * In particular, a derived fixture must carry the complete CC BY attribution
 * and row/key information required by POLICIES.md §8-§9; merely registering
 * the parent dataset is not enough.
 */
function validateCorpusProvenance(manifest, sources) {
  const errors = [];
  const byId = new Map();
  for (const source of sources || []) {
    if (byId.has(source.id)) errors.push(`duplicate source id: ${source.id}`);
    byId.set(source.id, source);
  }

  for (const entry of manifest || []) {
    const source = byId.get(entry.source);
    if (!source) {
      errors.push(`${entry.id}: source ${JSON.stringify(entry.source)} is not registered`);
      continue;
    }
    if (entry.exampleType !== 'derived') continue;
    if (source.kind !== 'derived') errors.push(`${entry.id}: derived fixture source kind must be "derived"`);
    for (const field of DERIVED_SOURCE_FIELDS) {
      if (typeof source[field] !== 'string' || source[field].trim() === '') {
        errors.push(`${entry.id}: derived source is missing ${field}`);
      }
    }
    if (source.anonymised !== true) errors.push(`${entry.id}: derived source must set anonymised=true`);
    if (!Array.isArray(entry.contributorKeys) || entry.contributorKeys.length !== 2) {
      errors.push(`${entry.id}: derived manifest entry needs two opaque contributorKeys`);
    }
    if (source.source_row !== entry.sourceRow) errors.push(`${entry.id}: source_row does not match manifest sourceRow`);
    if (source.selection_key !== entry.selectionKey) {
      errors.push(`${entry.id}: selection_key does not match manifest selectionKey`);
    }
    const rowMatch = /^AllGames!(\d+)$/.exec(entry.sourceRow || '');
    if (!rowMatch) {
      errors.push(`${entry.id}: sourceRow must use AllGames!<row>`);
    } else {
      const expectedKey = crypto.createHash('sha256').update(`AllGames:${rowMatch[1]}`).digest('hex');
      if (entry.selectionKey !== expectedKey) errors.push(`${entry.id}: selectionKey is not SHA-256(AllGames:<row>)`);
    }
  }
  return errors;
}

module.exports = {
  RATING_BANDS,
  REQUIRED_TIME_CONTROL,
  REQUIRED_EVENT,
  MIN_RATING,
  MAX_RATING,
  MAX_GAMES_PER_USERNAME,
  readPgnHeaders,
  ratingBandFor,
  evaluateStatelessCriteria,
  sampleCorpus,
  validateCorpusProvenance,
};
