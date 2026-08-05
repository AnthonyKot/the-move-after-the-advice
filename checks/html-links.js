#!/usr/bin/env node
'use strict';

/**
 * HTML document validity and internal link/fragment resolution gate.
 *
 * Walks a site root (default: site/), validates every *.html file with
 * tools/html-links.js, prints a PASS/FAIL line per file with explicit error
 * text, and exits non-zero if anything fails.
 *
 * This is the standalone, reusable entry point required by Task #6: it can
 * be run directly (`node checks/html-links.js`), or wired into verify.sh
 * (see EPIC-01-FOUNDATIONS.md).
 *
 * By default this script only gates the committed site/ tree, so a normal
 * `npm test` / `verify.sh` run stays green. The deliberately invalid
 * fixtures under data/fixtures/html/bad/*, and the deliberately valid
 * fixture under data/fixtures/html/good/, are negative/positive controls
 * proven by tools/html-links.test.js, which points this CLI at them
 * explicitly via --root (mirroring checks/chess-legality.js's
 * --positions-dir pattern).
 *
 * Usage:
 *   node checks/html-links.js
 *   node checks/html-links.js --root <dir>   (may be repeated)
 */

const path = require('path');
const { validateSiteDir } = require('../tools/html-links');

const REPO_ROOT = path.join(__dirname, '..');
const DEFAULT_ROOT = path.join(REPO_ROOT, 'site');

function parseArgs(argv) {
  const roots = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root') roots.push(argv[(i += 1)]);
    else throw new Error(`unrecognised argument: ${argv[i]}`);
  }
  if (roots.length === 0) roots.push(DEFAULT_ROOT);
  return { roots };
}

function run(argv) {
  const { roots } = parseArgs(argv);
  const results = roots.flatMap((root) => validateSiteDir(root));
  const failures = results.filter((r) => !r.ok);

  for (const result of results) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${result.file}`);
    if (!result.ok) {
      for (const error of result.errors) console.log(`    - ${error}`);
    }
  }

  console.log(`\n${results.length - failures.length}/${results.length} HTML files valid.`);
  return { results, failures };
}

function main(argv) {
  let outcome;
  try {
    outcome = run(argv);
  } catch (err) {
    console.error(`html-links: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  if (outcome.failures.length > 0) {
    console.error(`\nhtml-links: ${outcome.failures.length} file(s) failed HTML/link validity.`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { run, main };
