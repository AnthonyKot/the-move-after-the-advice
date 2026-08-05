#!/usr/bin/env node
'use strict';

/**
 * Page metadata gate.
 *
 * Walks a site root (default: site/), validates every *.html file's page
 * metadata with tools/html-metadata.js, prints a PASS/FAIL line per file
 * with explicit error text, and exits non-zero if anything fails.
 *
 * By default this script only gates the committed site/ tree, so a normal
 * `npm test` / `verify.sh` run stays green. The deliberately invalid
 * fixtures under data/fixtures/metadata/bad/* are negative controls,
 * proven by tools/html-metadata.test.js, which points this CLI at them
 * explicitly via --root.
 *
 * Usage:
 *   node checks/metadata.js
 *   node checks/metadata.js --root <dir>   (may be repeated)
 */

const path = require('path');
const { validateMetadataDir } = require('../tools/html-metadata');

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
  const results = roots.flatMap((root) => validateMetadataDir(root));
  const failures = results.filter((r) => !r.ok);

  for (const result of results) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${result.file}`);
    if (!result.ok) {
      for (const error of result.errors) console.log(`    - ${error}`);
    }
  }

  console.log(`\n${results.length - failures.length}/${results.length} pages have valid metadata.`);
  return { results, failures };
}

function main(argv) {
  let outcome;
  try {
    outcome = run(argv);
  } catch (err) {
    console.error(`metadata: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  if (outcome.failures.length > 0) {
    console.error(`\nmetadata: ${outcome.failures.length} page(s) failed metadata checks.`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { run, main };
