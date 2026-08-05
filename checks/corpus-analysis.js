#!/usr/bin/env node
'use strict';

/**
 * Corpus analysis gate (Task #5, FR-8).
 *
 * Runs the sampling and analysis pipeline (tools/corpus-sampling.js,
 * tools/corpus-analysis.js, tools/build-corpus-analysis.js) against the
 * committed fixture corpus and checks two things, printing a PASS/FAIL
 * line for each and exiting non-zero if either fails:
 *
 *   1. Every fixture in data/fixtures/corpus/manifest.json reaches the
 *      outcome it self-documents (`expectedOutcome: "included"` with the
 *      declared `expectedRatingBand`, or `expectedOutcome: "excluded"`
 *      with a reason containing `expectedExclusionReasonContains`) — the
 *      same self-documenting negative-control convention
 *      data/fixtures/chess/bad/ and data/fixtures/chapters/bad/ use.
 *   2. The committed analysis/corpus-analysis-results.json has not
 *      drifted from what the generator produces right now (the same
 *      drift-guard convention tools/build-site.js and
 *      tools/build-chapters.js use).
 *
 * Usage:
 *   node checks/corpus-analysis.js
 *   node checks/corpus-analysis.js --manifest <path>   (point at a
 *     different fixture manifest, e.g. to test this gate's own failure
 *     mode against a deliberately wrong manifest)
 */

const fs = require('fs');
const path = require('path');

const { sampleCorpus, validateCorpusProvenance } = require('../tools/corpus-sampling');
const { checkDrift } = require('../tools/build-corpus-analysis');

const REPO_ROOT = path.join(__dirname, '..');
const DEFAULT_MANIFEST = path.join(REPO_ROOT, 'data', 'fixtures', 'corpus', 'manifest.json');
const AUDIT_PATH = path.join(REPO_ROOT, 'analysis', 'AUDIT.md');
const AUDIT_STATUS_PATH = path.join(REPO_ROOT, 'analysis', 'audit-status.json');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function relPath(p) {
  return path.relative(REPO_ROOT, p);
}

function validateAuditStatus(status, auditText) {
  const errors = [];
  if (!['pending-human-signoff', 'accepted'].includes(status.status)) {
    errors.push(`unrecognised audit status: ${JSON.stringify(status.status)}`);
  }
  if (status.status === 'accepted') {
    if (!status.humanReviewer || !status.reviewedAt || status.decision !== 'ACCEPT') {
      errors.push('accepted audit needs humanReviewer, reviewedAt, and decision="ACCEPT"');
    }
  } else if (status.humanReviewer || status.reviewedAt || status.decision) {
    errors.push('pending audit must not carry partial human acceptance fields');
  }
  if (!/PENDING HUMAN SIGN-OFF/.test(auditText) && status.status === 'pending-human-signoff') {
    errors.push('pending audit must visibly disclose PENDING HUMAN SIGN-OFF');
  }
  if (/This is a human \(reviewer\) audit/.test(auditText)) {
    errors.push('audit artifact falsely claims an unspecified human reviewer');
  }
  for (const verdict of ['Supported', 'Contradicted', 'Unresolved']) {
    if (!new RegExp(`\\*\\*${verdict}(?: \\(sample only\\))?\\.`).test(auditText)) {
      errors.push(`audit artifact has no explicit ${verdict} verdict`);
    }
  }
  return errors;
}

/**
 * Check every manifest fixture reaches its self-documented expected
 * outcome. Returns one {id, ok, errors} result per manifest entry.
 */
function checkManifestExpectations(manifestPath) {
  const manifestDir = path.dirname(manifestPath);
  const manifest = readJson(manifestPath);

  const rawRecords = manifest.map((entry) => ({
    id: entry.id,
    source: entry.source,
    exampleType: entry.exampleType,
    contributorKeys: entry.contributorKeys,
    pgnText: fs.readFileSync(path.join(REPO_ROOT, entry.pgnFile), 'utf8'),
  }));
  const sampling = sampleCorpus(rawRecords);

  return manifest.map((entry) => {
    const errors = [];
    if (entry.expectedOutcome === 'included') {
      const inc = sampling.included.find((i) => i.id === entry.id);
      if (!inc) {
        const exc = sampling.excluded.find((e) => e.id === entry.id);
        errors.push(
          `expected "included" but was excluded: ${exc ? exc.reasons.join('; ') : '(not found in sampling output)'}`
        );
      } else if (entry.expectedRatingBand && inc.ratingBand !== entry.expectedRatingBand) {
        errors.push(`expected ratingBand "${entry.expectedRatingBand}" but got "${inc.ratingBand}"`);
      }
    } else if (entry.expectedOutcome === 'excluded') {
      const exc = sampling.excluded.find((e) => e.id === entry.id);
      if (!exc) {
        errors.push('expected "excluded" but was included');
      } else if (
        entry.expectedExclusionReasonContains &&
        !exc.reasons.some((r) => r.includes(entry.expectedExclusionReasonContains))
      ) {
        errors.push(
          `expected an exclusion reason containing ${JSON.stringify(entry.expectedExclusionReasonContains)}, got: ${exc.reasons.join('; ')}`
        );
      }
    } else {
      errors.push(`manifest entry has no recognised "expectedOutcome" ("included"/"excluded")`);
    }
    return { id: entry.id, file: relPath(manifestDir), ok: errors.length === 0, errors };
  });
}

function parseArgs(argv) {
  let manifestPath = DEFAULT_MANIFEST;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--manifest') manifestPath = argv[(i += 1)];
    else throw new Error(`unrecognised argument: ${argv[i]}`);
  }
  return { manifestPath };
}

function run(argv) {
  const { manifestPath } = parseArgs(argv);
  const results = checkManifestExpectations(manifestPath);
  const manifest = readJson(manifestPath);
  const sourcesPath = path.join(path.dirname(manifestPath), 'sources.json');
  const provenanceErrors = fs.existsSync(sourcesPath)
    ? validateCorpusProvenance(manifest, readJson(sourcesPath))
    : [`sources registry is missing: ${relPath(sourcesPath)}`];
  const auditErrors = fs.existsSync(AUDIT_STATUS_PATH) && fs.existsSync(AUDIT_PATH)
    ? validateAuditStatus(readJson(AUDIT_STATUS_PATH), fs.readFileSync(AUDIT_PATH, 'utf8'))
    : ['audit artifact or audit-status.json is missing'];

  for (const result of results) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${result.file} ${result.id}`);
    if (!result.ok) {
      for (const error of result.errors) console.log(`    - ${error}`);
    }
  }

  if (provenanceErrors.length === 0) {
    console.log('[PASS] every corpus fixture satisfies its provenance contract');
  } else {
    console.log('[FAIL] corpus provenance contract');
    for (const error of provenanceErrors) console.log(`    - ${error}`);
  }
  if (auditErrors.length === 0) {
    console.log('[PASS] audit status is explicit and includes Supported/Contradicted/Unresolved verdicts');
  } else {
    console.log('[FAIL] corpus audit contract');
    for (const error of auditErrors) console.log(`    - ${error}`);
  }

  const isDefaultManifest = path.resolve(manifestPath) === path.resolve(DEFAULT_MANIFEST);
  let driftErrors = [];
  if (isDefaultManifest) {
    driftErrors = checkDrift();
    if (driftErrors.length === 0) {
      console.log('[PASS] analysis/corpus-analysis-results.json matches the fixture corpus');
    } else {
      console.log('[FAIL] analysis/corpus-analysis-results.json has drifted from the fixture corpus');
      console.log('    - run `node tools/build-corpus-analysis.js` to regenerate');
    }
  }

  const failures = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failures.length}/${results.length} corpus fixtures reached their expected outcome.`);

  return { results, failures, driftErrors, provenanceErrors, auditErrors };
}

function main(argv) {
  let outcome;
  try {
    outcome = run(argv);
  } catch (err) {
    console.error(`corpus-analysis: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  if (
    outcome.failures.length > 0 ||
    outcome.driftErrors.length > 0 ||
    outcome.provenanceErrors.length > 0 ||
    outcome.auditErrors.length > 0
  ) {
    console.error(
      `\ncorpus-analysis: ${outcome.failures.length} fixture outcome failure(s); ${outcome.provenanceErrors.length} provenance failure(s); ${outcome.auditErrors.length} audit failure(s); ${outcome.driftErrors.length} generated file(s) drifted.`
    );
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { checkManifestExpectations, validateAuditStatus, run, main };
