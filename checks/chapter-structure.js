#!/usr/bin/env node
'use strict';

/**
 * Book-constitution structural checker.
 *
 * Walks a chapter root (default: content/chapters/) and validates every
 * chapter directory against CONSTITUTION.md §3–§5: the metadata.json
 * schema, the fixed ten-section chapter.html order (including "the hold
 * precedes any revealed analysis"), and provenance-reference resolution
 * against a sources registry (default: content/sources/sources.json).
 * Prints a PASS/FAIL line per chapter with explicit error text, and exits
 * non-zero if anything fails.
 *
 * This is the standalone, reusable entry point required by Task #4's
 * acceptance criteria: it can be run directly
 * (`node checks/chapter-structure.js`), required as a module by
 * tools/build-chapters.js (which refuses to generate shared surfaces from
 * an invalid chapter), or wired into verify.sh once that canonical gate
 * exists (see EPIC-01-FOUNDATIONS.md).
 *
 * By default this script only gates the real, committed content/chapters/
 * tree, which is empty (or absent) during Foundations — no chapter is
 * commissioned in this Epic (see CONSTITUTION.md §2). It therefore exits 0
 * with "0/0 chapters valid." against a clean clone. The book constitution
 * is proven capable of *failing* by data/fixtures/chapters/bad/*, which
 * tools/chapter-structure.test.js points this CLI at explicitly via
 * --root/--sources (mirroring checks/chess-legality.js's
 * --positions-dir/--pgn-dir pattern).
 *
 * Usage:
 *   node checks/chapter-structure.js
 *   node checks/chapter-structure.js --root <chaptersDir> --sources <sourcesFile>
 *
 * --root may be repeated to check multiple chapter roots in one run.
 */

const path = require('path');
const { validateChaptersRoot } = require('../tools/chapter-structure');

const REPO_ROOT = path.join(__dirname, '..');
const DEFAULT_CHAPTERS_ROOT = path.join(REPO_ROOT, 'content', 'chapters');
const DEFAULT_SOURCES_FILE = path.join(REPO_ROOT, 'content', 'sources', 'sources.json');

function relPath(p) {
  return path.relative(REPO_ROOT, p);
}

function parseArgs(argv) {
  const roots = [];
  let sourcesFile = DEFAULT_SOURCES_FILE;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root') {
      roots.push(argv[(i += 1)]);
    } else if (arg === '--sources') {
      sourcesFile = argv[(i += 1)];
    } else {
      throw new Error(`unrecognised argument: ${arg}`);
    }
  }

  if (roots.length === 0) roots.push(DEFAULT_CHAPTERS_ROOT);
  return { roots, sourcesFile };
}

function run(argv) {
  const { roots, sourcesFile } = parseArgs(argv);

  const results = roots.flatMap((root) => validateChaptersRoot(root, sourcesFile));
  const failures = results.filter((r) => !r.ok);

  for (const result of results) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${relPath(result.dir)} (${result.id})`);
    if (!result.ok) {
      for (const error of result.errors) console.log(`    - ${error}`);
    }
  }

  console.log(`\n${results.length - failures.length}/${results.length} chapters valid.`);

  return { results, failures };
}

function main(argv) {
  let outcome;
  try {
    outcome = run(argv);
  } catch (err) {
    console.error(`chapter-structure: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  if (outcome.failures.length > 0) {
    console.error(
      `\nchapter-structure: ${outcome.failures.length} chapter(s) failed the book constitution's structural checks.`
    );
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { run, main };
