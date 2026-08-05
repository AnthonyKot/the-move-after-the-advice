#!/usr/bin/env node
'use strict';

/**
 * Provenance reference checks gate.
 *
 * Implements the "provenance reference checks" gate named by
 * EPIC-01-FOUNDATIONS.md Task #6 / FR-9. Combines two checks that together
 * cover POLICIES.md §8/§9 and CONSTITUTION.md §5:
 *
 *   1. Every record in the sources registry (default:
 *      content/sources/sources.json) is itself a well-formed source
 *      (tools/source-registry.js — schema, conditional required fields,
 *      third-party dataset attribution, and no duplicate ids).
 *   2. Every chapter's provenance reference (metadata.json "provenance"
 *      array and chapter.html `data-source="src-..."` attributes) resolves
 *      to a record in that registry (tools/chapter-structure.js's
 *      validateChaptersRoot — the same check checks/chapter-structure.js
 *      runs, re-affirmed here under its own gate name so "provenance" is
 *      never silently skipped even when read as a standalone check).
 *
 * By default this script gates the real content/sources/sources.json and
 * content/chapters/ (both empty/trivial during Foundations — see
 * content/README.md), so a normal `npm test` / `verify.sh` run stays
 * green. The deliberately invalid fixtures under data/fixtures/sources/bad/
 * are negative controls, proven by tools/source-registry.test.js.
 * data/fixtures/chapters/bad/broken-provenance/ (Task #4) already proves
 * check 2's failure mode via checks/chapter-structure.js's own tests; this
 * script's default arguments point check 2 at the same real files
 * checks/chapter-structure.js does, so the two never disagree.
 *
 * Usage:
 *   node checks/provenance.js
 *   node checks/provenance.js --sources <file> --chapters-root <dir>
 */

const path = require('path');
const { validateSourcesRegistry } = require('../tools/source-registry');
const { validateChaptersRoot } = require('../tools/chapter-structure');

const REPO_ROOT = path.join(__dirname, '..');
const DEFAULT_SOURCES_FILE = path.join(REPO_ROOT, 'content', 'sources', 'sources.json');
const DEFAULT_CHAPTERS_ROOT = path.join(REPO_ROOT, 'content', 'chapters');

function relPath(p) {
  return path.relative(REPO_ROOT, p);
}

function parseArgs(argv) {
  let sourcesFile = DEFAULT_SOURCES_FILE;
  let chaptersRoot = DEFAULT_CHAPTERS_ROOT;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--sources') sourcesFile = argv[(i += 1)];
    else if (argv[i] === '--chapters-root') chaptersRoot = argv[(i += 1)];
    else throw new Error(`unrecognised argument: ${argv[i]}`);
  }
  return { sourcesFile, chaptersRoot };
}

function run(argv) {
  const { sourcesFile, chaptersRoot } = parseArgs(argv);

  console.log(`-- source registry schema: ${relPath(sourcesFile)} --`);
  const registryResults = validateSourcesRegistry(sourcesFile);
  for (const result of registryResults) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${result.id}`);
    if (!result.ok) {
      for (const error of result.errors) console.log(`    - ${error}`);
    }
  }
  const registryFailures = registryResults.filter((r) => !r.ok);
  console.log(`${registryResults.length - registryFailures.length}/${registryResults.length} source records valid.`);

  console.log(`\n-- chapter provenance resolution: ${relPath(chaptersRoot)} --`);
  const chapterResults = validateChaptersRoot(chaptersRoot, sourcesFile);
  for (const result of chapterResults) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${relPath(result.dir)} (${result.id})`);
    if (!result.ok) {
      for (const error of result.errors) console.log(`    - ${error}`);
    }
  }
  const chapterFailures = chapterResults.filter((r) => !r.ok);
  console.log(`${chapterResults.length - chapterFailures.length}/${chapterResults.length} chapters' provenance references resolve.`);

  return { registryResults, registryFailures, chapterResults, chapterFailures };
}

function main(argv) {
  let outcome;
  try {
    outcome = run(argv);
  } catch (err) {
    console.error(`provenance: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  const totalFailures = outcome.registryFailures.length + outcome.chapterFailures.length;
  if (totalFailures > 0) {
    console.error(
      `\nprovenance: ${outcome.registryFailures.length} source record(s) invalid, ${outcome.chapterFailures.length} chapter(s) with unresolved provenance references.`
    );
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { run, main };
