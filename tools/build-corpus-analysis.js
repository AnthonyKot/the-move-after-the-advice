#!/usr/bin/env node
'use strict';

/**
 * Corpus analysis generator (Task #5, FR-8).
 *
 * Reads the committed fixture corpus (data/fixtures/corpus/manifest.json),
 * applies the DECISIONS.md/POLICIES.md sampling and exclusion policy
 * (tools/corpus-sampling.js), runs the engine-free mechanical analysis
 * (tools/corpus-analysis.js) over every included game and, qualitatively,
 * over the excluded owner-supplied seed game, and writes one deterministic,
 * machine-readable JSON report to analysis/corpus-analysis-results.json.
 *
 * This script has no network dependency and is deterministic: the same
 * committed fixtures always produce byte-identical output (no timestamps,
 * no random ids). `npm run build` runs it alongside the site/chapter
 * generators; `node tools/build-corpus-analysis.js --check` regenerates in
 * memory and fails without writing anything if the committed output has
 * drifted — the same convention tools/build-site.js and
 * tools/build-chapters.js use, and the one
 * tools/corpus-analysis.test.js's drift-guard test exercises.
 *
 * This report is descriptive only: it records mechanically Observed counts
 * and events, stratified by rating band with sample size and exclusions
 * stated alongside every count (POLICIES.md §4). It does not itself label
 * any learner-diagnosis hypothesis Supported/Contradicted/Unresolved —
 * that judgement requires review. analysis/AUDIT.md is an AI-prepared audit
 * candidate and analysis/audit-status.json records whether a named human has
 * signed it off (NFR-4: derived analysis and manual audit stay distinct).
 */

const fs = require('fs');
const path = require('path');

const { sampleCorpus, readPgnHeaders, RATING_BANDS } = require('./corpus-sampling');
const { analyzeGame } = require('./corpus-analysis');

const REPO_ROOT = path.join(__dirname, '..');
const MANIFEST_PATH = path.join(REPO_ROOT, 'data', 'fixtures', 'corpus', 'manifest.json');
const OUTPUT_PATH = path.join(REPO_ROOT, 'analysis', 'corpus-analysis-results.json');

const SEED_GAME_ENTRY_ID = 'exclusion-wrong-time-control-seed';

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function loadRawRecords(manifest) {
  return manifest.map((entry) => ({
    id: entry.id,
    source: entry.source,
    exampleType: entry.exampleType,
    contributorKeys: entry.contributorKeys,
    pgnText: fs.readFileSync(path.join(REPO_ROOT, entry.pgnFile), 'utf8'),
  }));
}

/**
 * Summarise one game's analysis into the compact per-game shape the report
 * carries (full per-ply forcing-move data is kept, since it is already
 * small and directly traceable; material events are already a short,
 * flagged subset rather than a full ply dump).
 */
function summariseGame(manifestEntry, headers, analysisResult) {
  const base = {
    id: manifestEntry.id,
    source: manifestEntry.source,
    exampleType: manifestEntry.exampleType,
    whiteElo: Number.parseInt(headers.WhiteElo, 10) || null,
    blackElo: Number.parseInt(headers.BlackElo, 10) || null,
    timeControl: headers.TimeControl || null,
    result: headers.Result || null,
    termination: headers.Termination || null,
  };
  if (!analysisResult.ok) {
    return { ...base, ok: false, errors: analysisResult.errors };
  }
  const forcingOptionsUnplayed = analysisResult.analysis.forcingMoves.filter(
    (row) => !row.playedWasForcing && row.forcingAlternatives.length > 0
  );
  return {
    ...base,
    ok: true,
    plyCount: analysisResult.analysis.plyCount,
    finalMaterialBalance: analysisResult.analysis.finalMaterialBalance,
    captureSummary: analysisResult.analysis.captureSummary,
    materialEvents: analysisResult.analysis.materialEvents,
    forcingOptionsUnplayed,
    forcingOptionsUnplayedCount: forcingOptionsUnplayed.length,
    openingExit: analysisResult.analysis.openingExit,
    clock: analysisResult.analysis.clock,
  };
}

function buildBandSummary(games) {
  const summary = {};
  for (const band of RATING_BANDS) {
    const bandGames = games.filter((g) => g.ratingBand === band.key);
    summary[band.key] = {
      gameCount: bandGames.length,
      gamesWithAnyMaterialEvent: bandGames.filter((g) => g.materialEvents.length > 0).length,
      materialEventCount: bandGames.reduce((sum, g) => sum + g.materialEvents.length, 0),
      gamesWithUnplayedForcingOptions: bandGames.filter((g) => g.forcingOptionsUnplayedCount > 0).length,
      unplayedForcingOptionCount: bandGames.reduce((sum, g) => sum + g.forcingOptionsUnplayedCount, 0),
      gamesWithClockData: bandGames.filter((g) => g.clock.hasClockData).length,
      gamesWithBothSidesCastled: bandGames.filter(
        (g) => g.openingExit.white.castledPly !== null && g.openingExit.black.castledPly !== null
      ).length,
    };
  }
  return summary;
}

function buildReport() {
  const manifest = readJson(MANIFEST_PATH);
  const rawRecords = loadRawRecords(manifest);
  const sampling = sampleCorpus(rawRecords);

  const byId = new Map(manifest.map((entry) => [entry.id, entry]));
  const rawById = new Map(rawRecords.map((entry) => [entry.id, entry]));

  const primarySampleGames = sampling.included
    .map((inc) => {
      const manifestEntry = byId.get(inc.id);
      const raw = rawById.get(inc.id);
      const headers = readPgnHeaders(raw.pgnText);
      const analysisResult = analyzeGame({ id: inc.id, pgnText: raw.pgnText });
      return { ratingBand: inc.ratingBand, ...summariseGame(manifestEntry, headers, analysisResult) };
    })
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const bandSummary = buildBandSummary(primarySampleGames);

  const seedManifestEntry = byId.get(SEED_GAME_ENTRY_ID);
  const seedRaw = rawById.get(SEED_GAME_ENTRY_ID);
  const seedHeaders = readPgnHeaders(seedRaw.pgnText);
  const seedExclusion = sampling.excluded.find((e) => e.id === SEED_GAME_ENTRY_ID);
  const seedAnalysis = analyzeGame({ id: SEED_GAME_ENTRY_ID, pgnText: seedRaw.pgnText });
  const qualitativeSeedGame = {
    ...summariseGame(seedManifestEntry, seedHeaders, seedAnalysis),
    excludedFromPrimarySample: true,
    exclusionReasons: seedExclusion ? seedExclusion.reasons : [],
    claimType: 'observed',
    statement:
      'Retained only as qualitative, boundary-testing evidence about one blitz (5+0) game, per DECISIONS.md "Personal seed game" — never folded into the 10+0 primary sample statistics above.',
  };

  return {
    generatedBy: 'tools/build-corpus-analysis.js',
    engineUsed: false,
    methods: [
      'legal-move-reconstruction (tools/chess-rules.js replayPgnPlies)',
      'material-accounting',
      'forcing-move-generation',
      'clock-metadata-when-present',
      'audit-candidate (see analysis/AUDIT.md; human sign-off is recorded separately)',
    ],
    corpusManifest: 'data/fixtures/corpus/manifest.json',
    sourcesRegistry: 'data/fixtures/corpus/sources.json',
    sampling: {
      consideredCount: sampling.consideredCount,
      includedCount: sampling.included.length,
      excludedCount: sampling.excluded.length,
      countsByBand: sampling.countsByBand,
      excluded: sampling.excluded,
    },
    primarySampleGames,
    bandSummary,
    qualitativeSeedGame,
    limitations: [
      'The comparative corpus is a deterministic convenience sample of eight anonymised rows derived from src-durge2025-dataset, not a random or population-representative sample. Findings describe these eight games only.',
      'Material-event classification is a narrow two-ply lookback over capture squares and values, not a full static-exchange evaluation; it can misjudge multi-move combinations and never claims to explain why a move was played (FR-12).',
      'Forcing-option counts include every legal capture or check, regardless of whether taking it would actually have been good — "available and unplayed" is not "missed" or "recommended".',
      'The source workbook does not carry per-move %clk comments, so clock-based learner hypotheses remain unresolved rather than being inferred from termination text.',
      'Sample size is tiny (8 primary games), selected by predeclared strata/outcome/termination quotas and a deterministic row hash. It validates the workflow and challenges hypotheses; it is not population-representative.',
    ],
  };
}

function serialise(report) {
  return `${JSON.stringify(report, null, 2)}\n`;
}

function checkDrift() {
  const fresh = serialise(buildReport());
  if (!fs.existsSync(OUTPUT_PATH)) return ['analysis/corpus-analysis-results.json is missing'];
  const committed = fs.readFileSync(OUTPUT_PATH, 'utf8');
  return committed === fresh ? [] : ['analysis/corpus-analysis-results.json'];
}

function main(argv) {
  const check = argv.includes('--check');
  if (check) {
    const drift = checkDrift();
    if (drift.length > 0) {
      console.error(`corpus analysis output has drifted: ${drift.join(', ')}`);
      console.error('run `node tools/build-corpus-analysis.js` to regenerate.');
      process.exitCode = 1;
    } else {
      console.log('analysis/corpus-analysis-results.json is up to date.');
    }
    return;
  }

  const report = buildReport();
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, serialise(report));
  console.log(`wrote ${path.relative(REPO_ROOT, OUTPUT_PATH)}`);
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { buildReport, serialise, checkDrift };
