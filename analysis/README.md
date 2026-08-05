# Corpus analysis workflow

This directory holds the output of Task #5's initial, engine-free corpus
analysis workflow (FR-8, EPIC-01-FOUNDATIONS.md "Initial analysis and
manual audit"): a **machine-readable result**
(`corpus-analysis-results.json`) and a **human-audited artifact**
(`AUDIT.md`) built on top of the small, committed, offline fixture corpus
in `data/fixtures/corpus/`.

## What this workflow is

- `tools/corpus-sampling.js` applies DECISIONS.md's inclusion criteria and
  POLICIES.md §4-§5's sampling/exclusion policy to the raw fixture corpus,
  in a committed deterministic order (sorted by id — never manual
  cherry-picking), recording every inclusion and exclusion with an explicit
  reason.
- `tools/corpus-analysis.js` runs four, and only four, engine-free
  mechanical measurements over every included game, exactly matching
  DECISIONS.md's "Analysis policy":
  1. **Legal move reconstruction** — reuses `tools/chess-rules.js`'s
     `replayPgnPlies`, the same function `checks/chess-legality.js` gates
     fixtures with. A game that does not replay legally from the standard
     starting position is never analysed further.
  2. **Material accounting** — every capture is classified into one of
     three narrow categories (`hung-piece`, `captured-standing-piece`,
     `value-losing-recapture`) by comparing it to the immediately preceding
     ply, plus a final material-balance count.
  3. **Forcing-move generation** — every legal capture or check available
     to the mover, at every ply, before their actual move.
  4. **Clock metadata, when present** — `%clk` PGN comments, parsed into
     seconds remaining per ply; its absence is reported honestly, never
     silently treated as zero.
- `tools/build-corpus-analysis.js` runs both of the above over the
  committed corpus and writes `corpus-analysis-results.json`,
  deterministically (no timestamps, no randomness — the same fixtures
  always produce byte-identical output). `node tools/build-corpus-analysis.js
  --check` (or `checks/corpus-analysis.js`, which also checks that every
  fixture reached its self-documented expected outcome) fails without
  writing anything if the committed file has drifted, the same convention
  `tools/build-site.js` and `tools/build-chapters.js` use.
- **No chess engine is used anywhere in this module or its output.**
  `corpus-analysis-results.json`'s `"engineUsed"` field is always `false`.

## What this workflow does not prove

Per FR-12 and NFR-5, none of the above may be presented as *the reason* a
learner played a move, and this workflow never does:

- A material event says a capture happened and how it compares to the
  immediately preceding ply — never that a player "blundered" or "should
  have seen it". Whether a flagged event reflects a genuine mistake is left
  to human judgement (see `AUDIT.md`).
- Forcing-move counts include every legal capture/check, however unsound —
  "available" is not "recommended". This workflow does not evaluate
  whether taking a forcing move would actually have helped.
- Opening-exit markers (castling ply, full minor-piece development ply) are
  narrow positional facts, not a verdict that a game's opening was "good"
  or "bad".
- Clock samples describe recorded time, not a claim about *why* a player's
  clock behaved as it did.

`corpus-analysis-results.json` is therefore descriptive only. It never
labels a learner-diagnosis hypothesis Supported, Contradicted, or
Unresolved — that judgement is recorded in `AUDIT.md`, by a human audit,
per NFR-4 ("derived analysis" and "manual audit" must stay distinguishable
and must never be silently merged).

## Limitations (stated, not silently routed around)

- **The comparative-corpus fixtures are constructed, not derived from
  `src-durge2025-dataset`.** That CC BY 4.0 dataset's 14.7 MB workbook must
  never be committed to this repository (POLICIES.md §6) and was not
  locally acquired within this Task's environment — no acquisition/parsing
  pipeline for it exists yet. The eight `comparative-*` fixtures this
  workflow analyses are therefore small, hand-constructed games, each
  designed to exercise one or more of the mechanical measurements above
  (see `data/fixtures/corpus/README.md` and `sources.json` for which).
  **No count or rate in `corpus-analysis-results.json` should be read as
  describing the real Chess.com 400-1200/10+0 population** — acquiring and
  sampling the real dataset remains future work, exactly as DECISIONS.md's
  "Known limitations" already anticipates ("This record does not yet pin a
  SHA-256 for the comparative dataset acquisition"... "deferred to the Task
  that first acquires the dataset").
- **Sample size is tiny (8 primary games, 2 per rating-band stratum).**
  This validates the workflow and lets one classification be audited end
  to end; it is not statistically powered to support any population claim,
  and every count this workflow reports states its denominator alongside
  it (POLICIES.md §4).
- **Material-event classification is a narrow two-ply lookback**, not a
  full static-exchange evaluation. It compares a capture only to the ply
  immediately before it, so a combination spanning three or more plies (a
  deflection followed by a delayed recapture, for instance) is not
  correctly attributed. This is an accepted narrowing, not an oversight —
  broader lookahead would begin to resemble positional evaluation, which
  DECISIONS.md's "no chess engine" policy places out of scope for
  Foundations.
- **The owner-supplied seed game is qualitative evidence only.** It is
  correctly, mechanically excluded from the primary 10+0 sample (5+0
  blitz — see `data/fixtures/corpus/manifest.json`'s
  `exclusion-wrong-time-control-seed` entry) and is analysed separately, in
  `corpus-analysis-results.json`'s `qualitativeSeedGame`, labelled
  `"claimType": "observed"` about that one blitz game only.
- **Clock metadata exists for only two of the eight primary-sample
  fixtures.** Any observation about time pressure in this workflow's output
  is Unresolved for the other six games, honestly, rather than assumed.

## Files

- `corpus-analysis-results.json` — the machine-readable result (FR-8).
  Regenerate with `node tools/build-corpus-analysis.js`; check for drift
  with `node tools/build-corpus-analysis.js --check` or
  `node checks/corpus-analysis.js`.
- `AUDIT.md` — the human-audited artifact (FR-8): one classification
  audited end to end, and the learner-diagnosis hypotheses this small
  corpus supports, contradicts, or leaves unresolved.
