#!/usr/bin/env node
'use strict';

/**
 * No-unqualified-rating-improvement-promise gate (FR-10).
 *
 * Walks every *.html page under the given roots (default: site/ and
 * content/chapters/, so a future commissioned chapter is covered
 * automatically without editing this script), scans each page's visible
 * text with tools/rating-promise.js, prints a PASS/FAIL line per file with
 * the offending sentence(s), and exits non-zero if anything fails.
 *
 * By default this script only gates the committed site/ and
 * content/chapters/ trees (the latter empty during Foundations), so a
 * normal `npm test` / `verify.sh` run stays green. The deliberately
 * violating fixtures under data/fixtures/rating-promise/bad/* are negative
 * controls, proven by tools/rating-promise.test.js, which points this CLI
 * at them explicitly via --root.
 *
 * Usage:
 *   node checks/rating-promise.js
 *   node checks/rating-promise.js --root <dir>   (may be repeated)
 */

const path = require('path');
const { scanRoots } = require('../tools/rating-promise');

const REPO_ROOT = path.join(__dirname, '..');
const DEFAULT_ROOTS = [path.join(REPO_ROOT, 'site'), path.join(REPO_ROOT, 'content', 'chapters')];

function parseArgs(argv) {
  const roots = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root') roots.push(argv[(i += 1)]);
    else throw new Error(`unrecognised argument: ${argv[i]}`);
  }
  return { roots: roots.length > 0 ? roots : DEFAULT_ROOTS };
}

function run(argv) {
  const { roots } = parseArgs(argv);
  const results = scanRoots(roots);
  const failures = results.filter((r) => !r.ok);

  for (const result of results) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${result.file}`);
    if (!result.ok) {
      for (const finding of result.findings) {
        console.log(`    - ${finding.describe}: "${finding.sentence}"`);
      }
    }
  }

  console.log(`\n${results.length - failures.length}/${results.length} pages made no unqualified rating-improvement promise.`);
  return { results, failures };
}

function main(argv) {
  let outcome;
  try {
    outcome = run(argv);
  } catch (err) {
    console.error(`rating-promise: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  if (outcome.failures.length > 0) {
    console.error(`\nrating-promise: ${outcome.failures.length} page(s) made an unqualified rating-improvement promise.`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { run, main };
