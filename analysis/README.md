# Corpus analysis workflow

This directory contains Task #5's machine-readable corpus result and its
reviewable audit candidate. The primary sample is eight anonymised, legally
replayed 10+0 games derived from the registered Durge et al. dataset; see
`data/fixtures/corpus/README.md` for acquisition, deterministic selection,
licence, and transformation details.

## Mechanical workflow

- `tools/corpus-sampling.js` applies the recorded inclusion/exclusion policy,
  rating-band stratification, duplicate handling, and opaque contributor cap.
- `tools/corpus-analysis.js` reuses `tools/chess-rules.js` for legal replay and
  performs only engine-free measurements:
  - final material balance and neutral captured-material totals;
  - immediate capture/unequal-recapture sequences selected as **review
    candidates**, not automatically called blunders;
  - legal captures/checks available before each played move, recorded as
    **available but unplayed**, never automatically called missed or good;
  - castling and minor-piece-development markers;
  - `%clk` metadata when present. The workbook has no per-move `%clk`, so the
    absence is explicit rather than treated as zero.
- `tools/build-corpus-analysis.js` writes deterministic JSON with no timestamps
  or randomness. `--check` and `checks/corpus-analysis.js` fail on drift.
- No chess engine or live API is used by build or verification.

## Evidence boundary

`corpus-analysis-results.json` is descriptive machine output. A candidate
event is not a learner mistake until a reviewer inspects its actual move
sequence. An available capture/check is not necessarily sound and an unplayed
option does not prove the player failed to consider it. Opening markers and
termination text likewise do not explain player intent.

The eight-game source is a deterministic convenience sample selected to cover
four rating bands, wins by both colours, draws, and multiple termination
types. It challenges the workflow and permits bounded sample-level statements;
it cannot establish rates or tendencies for Chess.com's population.

## Audit status

`AUDIT.md` is an **audit candidate prepared by an AI implementation agent**.
It contains an end-to-end walkthrough and proposed Supported/Contradicted/
Unresolved verdicts scoped to this eight-game sample. It is not called a human
audit until a named human reviewer completes its sign-off block. This explicit
pending state prevents an execution agent from manufacturing human acceptance.

## Files

- `corpus-analysis-results.json` — deterministic machine-readable output.
- `AUDIT.md` — bounded audit candidate plus human sign-off block.
