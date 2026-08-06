#!/usr/bin/env node
'use strict';

/**
 * Chess legality gate.
 *
 * Walks committed position-registry and PGN fixtures under
 * data/fixtures/chess/ (and later, per-chapter content positions directories
 * once chapters exist), validates them with tools/chess-rules.js,
 * prints a PASS/FAIL line per fixture with explicit error text, and exits
 * non-zero if anything fails.
 *
 * This is the standalone, reusable entry point required by Task #2: it can
 * be run directly (`node checks/chess-legality.js`), required as a module by
 * the eventual structural checker or corpus analysis tooling, or wired into
 * verify.sh once that canonical gate exists (see EPIC-01-FOUNDATIONS.md).
 *
 * By default this script only gates the *good* fixture tree, so that a
 * normal `npm test` / `verify.sh` run stays green. The deliberately invalid
 * fixtures under data/fixtures/chess/bad/ are negative controls: they are
 * proven to fail validation by tools/chess-rules.test.js (which asserts
 * validatePositionRecord/validatePgnFixture reject them) and by this
 * script's own test, which spawns this CLI against the bad/ tree and asserts
 * a non-zero exit code. Point this script explicitly at the bad/ tree
 * (see --positions-dir/--pgn-dir below) to see it fail on demand.
 *
 * Usage:
 *   node checks/chess-legality.js
 *   node checks/chess-legality.js --positions-dir <dir> --pgn-dir <dir>
 *   node checks/chess-legality.js --positions-file <file> --no-pgn
 *   node checks/chess-legality.js --positions-dir <dir> --no-pgn
 *   node checks/chess-legality.js --pgn-dir <dir> --no-positions
 *
 * --positions-dir and --pgn-dir may be repeated to check multiple trees in
 * one run. Exits 0 with no fixtures found in a tree if that tree does not
 * exist yet (so this script keeps working before any chapter content is
 * authored); exits 1 if any discovered fixture fails validation.
 */

const fs = require('fs');
const path = require('path');
const { validatePositionsFile, validatePgnFixture } = require('../tools/chess-rules');

const REPO_ROOT = path.join(__dirname, '..');
const DEFAULT_POSITIONS_DIR = path.join(
  REPO_ROOT,
  'data',
  'fixtures',
  'chess',
  'good',
  'positions'
);
const DEFAULT_PGN_DIR = path.join(REPO_ROOT, 'data', 'fixtures', 'chess', 'good', 'pgn');
const CHAPTERS_ROOT = path.join(REPO_ROOT, 'content', 'chapters');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function relPath(p) {
  return path.relative(REPO_ROOT, p);
}

/**
 * Validate every *.json positions-registry file directly inside `dir`.
 * Returns [] if `dir` does not exist (nothing to check yet).
 */
function validatePositionsDir(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  for (const file of files) {
    const full = path.join(dir, file);
    let records;
    try {
      records = readJson(full);
    } catch (err) {
      results.push({ id: '(file)', ok: false, errors: [`invalid JSON: ${err.message}`], file: relPath(full) });
      continue;
    }
    for (const result of validatePositionsFile(records)) {
      results.push({ ...result, file: relPath(full) });
    }
  }
  return results;
}

/**
 * Validate every PGN fixture described by `dir`/manifest.json.
 * Returns [] if `dir` or its manifest does not exist yet.
 */
function validatePgnDir(dir) {
  const results = [];
  const manifestPath = path.join(dir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return results;

  let manifest;
  try {
    manifest = readJson(manifestPath);
  } catch (err) {
    return [
      { id: '(manifest)', ok: false, errors: [`invalid JSON: ${err.message}`], file: relPath(manifestPath) },
    ];
  }
  if (!Array.isArray(manifest)) {
    return [
      {
        id: '(manifest)',
        ok: false,
        errors: ['manifest.json must contain a top-level JSON array'],
        file: relPath(manifestPath),
      },
    ];
  }

  for (const fixture of manifest) {
    const pgnPath = path.join(dir, fixture && fixture.file ? fixture.file : '');
    let pgnText;
    try {
      pgnText = fs.readFileSync(pgnPath, 'utf8');
    } catch (err) {
      results.push({
        id: (fixture && fixture.id) || '(missing id)',
        ok: false,
        errors: [`cannot read pgn file "${fixture && fixture.file}": ${err.message}`],
        file: relPath(pgnPath),
      });
      continue;
    }
    const result = validatePgnFixture(fixture, pgnText);
    results.push({ ...result, file: relPath(pgnPath) });
  }
  return results;
}

/**
 * Validate one positions-registry file by path. This exists because a
 * chapter directory is not a positions directory: CONSTITUTION.md §2 reserves
 * `positions.json` at the chapter root, alongside `metadata.json`, so
 * --positions-dir cannot be aimed at it (it validates every *.json in the
 * directory and dies on metadata.json). That gap meant the pilot chapter's
 * five positions were machine-checked once, by hand, and re-checked by
 * nothing — a later edit to any FEN would have passed every gate silently.
 * See contract.md F-9 / REVIEW.md F-D6.
 *
 * Returns [] if the file does not exist, so a chapter without positions is
 * not an error.
 */
function validatePositionsFileAt(file) {
  if (!fs.existsSync(file)) return [];
  let records;
  try {
    records = readJson(file);
  } catch (err) {
    return [{ id: '(file)', ok: false, errors: [`invalid JSON: ${err.message}`], file: relPath(file) }];
  }
  return validatePositionsFile(records).map((result) => ({ ...result, file: relPath(file) }));
}

function parseArgs(argv) {
  const positionsDirs = [];
  const positionsFiles = [];
  const pgnDirs = [];
  let includePositions = true;
  let includePgn = true;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--positions-dir') {
      positionsDirs.push(argv[(i += 1)]);
    } else if (arg === '--positions-file') {
      positionsFiles.push(argv[(i += 1)]);
    } else if (arg === '--pgn-dir') {
      pgnDirs.push(argv[(i += 1)]);
    } else if (arg === '--no-positions') {
      includePositions = false;
    } else if (arg === '--no-pgn') {
      includePgn = false;
    } else {
      throw new Error(`unrecognised argument: ${arg}`);
    }
  }

  if (includePositions && positionsDirs.length === 0 && positionsFiles.length === 0) {
    positionsDirs.push(DEFAULT_POSITIONS_DIR);
    positionsFiles.push(...discoverChapterPositionsFiles());
  }
  if (includePgn && pgnDirs.length === 0) pgnDirs.push(DEFAULT_PGN_DIR);

  return {
    positionsDirs: includePositions ? positionsDirs : [],
    positionsFiles: includePositions ? positionsFiles : [],
    pgnDirs: includePgn ? pgnDirs : [],
  };
}

/**
 * Every content/chapters/<id>/positions.json, discovered by name. A chapter
 * appears in this gate by existing, never by editing this script (NFR-6).
 */
function discoverChapterPositionsFiles() {
  if (!fs.existsSync(CHAPTERS_ROOT)) return [];
  return fs
    .readdirSync(CHAPTERS_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(CHAPTERS_ROOT, entry.name, 'positions.json'))
    .filter((file) => fs.existsSync(file))
    .sort();
}

function run(argv) {
  const { positionsDirs, positionsFiles, pgnDirs } = parseArgs(argv);

  const results = [
    ...positionsDirs.flatMap(validatePositionsDir),
    ...positionsFiles.flatMap(validatePositionsFileAt),
    ...pgnDirs.flatMap(validatePgnDir),
  ];

  const failures = results.filter((r) => !r.ok);

  for (const result of results) {
    const status = result.ok ? 'PASS' : 'FAIL';
    const location = result.file ? `${result.file} ` : '';
    console.log(`[${status}] ${location}${result.id}`);
    if (!result.ok) {
      for (const error of result.errors) console.log(`    - ${error}`);
    }
  }

  console.log(`\n${results.length - failures.length}/${results.length} chess fixtures valid.`);

  return { results, failures };
}

function main(argv) {
  let outcome;
  try {
    outcome = run(argv);
  } catch (err) {
    console.error(`chess-legality: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  if (outcome.failures.length > 0) {
    console.error(`\nchess-legality: ${outcome.failures.length} fixture(s) failed validation.`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = {
  validatePositionsDir,
  validatePositionsFileAt,
  discoverChapterPositionsFiles,
  validatePgnDir,
  run,
  main,
};
