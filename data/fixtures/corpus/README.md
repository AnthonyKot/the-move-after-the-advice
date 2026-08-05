# Corpus analysis fixtures

Committed, offline fixtures for the corpus sampling and analysis workflow
(`tools/corpus-sampling.js`, `tools/corpus-analysis.js`,
`tools/build-corpus-analysis.js`), gated by `checks/corpus-analysis.js`.
See [DECISIONS.md](../../../DECISIONS.md) ("Comparative corpus", "Analysis
policy") and [POLICIES.md](../../../POLICIES.md) (§4-§5, sampling and
exclusion) for the policy these fixtures exercise, and
[analysis/README.md](../../../analysis/README.md) for what the workflow
built on top of them proves and does not prove.

## Why every comparative fixture here is "constructed", not "derived"

DECISIONS.md's comparative-corpus mixture calls for a deterministic,
anonymised sample from the CC BY 4.0 Durge et al. 2025 dataset. That
dataset's 14.7 MB workbook must never be committed to this repository
(POLICIES.md §6) and was **not locally re-acquired within this Task's
environment** — no network acquisition/parsing pipeline for it exists yet.
Registering it as unused would misrepresent the fixtures below as real rows
of that dataset when they are not.

Every `comparative-*` fixture in `games/` is therefore **constructed**
(`data/fixtures/corpus/sources.json`, `"kind": "constructed"`), per
POLICIES.md §4's explicit allowance: *"Constructed positions/games used to
exercise a specific checker property are sampled by design ... and must be
labelled constructed, never Observed."* Each one is designed to exercise one
or more of the mechanical properties `tools/corpus-analysis.js` proves
(material accounting, forcing-move generation, opening-exit markers, clock
metadata) — see each fixture's entry in `sources.json` for which. None of
them should be read as describing the real Chess.com 400-1200/10+0
population; see analysis/README.md's "Limitations" for the honest scope of
what this Task's corpus analysis can and cannot claim as a result.

The **owner-supplied seed game** (`research/seed-game-172020746012.pgn`) is
the one real, Observed fixture this workflow uses — registered here as
`src-seed-172020746012` and referenced by the
`exclusion-wrong-time-control-seed` manifest entry, specifically to prove
that the sampling gate mechanically excludes it from the primary 10+0
sample (it is 5+0 blitz) rather than silently folding it in, exactly as
DECISIONS.md requires.

## Layout

```text
data/fixtures/corpus/
  manifest.json        one entry per raw game record: id, source, exampleType,
                        pgnFile, and a self-documented expectedOutcome
                        ("included" / "excluded") — the same self-documenting
                        negative-control convention data/fixtures/chess/bad/
                        and data/fixtures/chapters/bad/ use, applied here to
                        sampling outcomes rather than to validity.
  sources.json          the source registry every fixture's "source" field
                        resolves against (POLICIES.md §8 schema)
  games/*.pgn            the raw PGN fixtures, one per manifest entry
```

Eight `comparative-*` fixtures (two per DECISIONS.md rating-band stratum:
400-599, 600-799, 800-999, 1000-1200) are expected to be `included`. Seven
`exclusion-*` fixtures are expected to be `excluded`, each isolating exactly
one DECISIONS.md/POLICIES.md inclusion criterion:

| Fixture | Isolates |
|---|---|
| `exclusion-wrong-event` | `Event` must be `"Live Chess"` |
| `exclusion-rating-out-of-band` | both ratings must be integers in [400, 1200] |
| `exclusion-wrong-time-control-seed` | `TimeControl` must be exactly `"600"` (the real seed game, 5+0) |
| `exclusion-bot-flagged` | both players must be human |
| `exclusion-illegal-pgn` | the move sequence must parse and replay legally (reuses `tools/chess-rules.js`) |
| `exclusion-missing-termination` | `Result`/`Termination` must be present |
| `exclusion-duplicate-contributor-cap` | no username may contribute more than two selected games |

## Running the gate directly

```bash
node checks/corpus-analysis.js                        # exits 0
node checks/corpus-analysis.js --manifest <other.json>  # point at a different manifest
```

`npm test` runs the full unit-test suite (`node --test`), which covers
`tools/corpus-sampling.js` and `tools/corpus-analysis.js` directly, every
fixture's self-documented expected outcome, the analysis generator's
determinism (a drift guard against `analysis/corpus-analysis-results.json`),
and this CLI's exit-code behaviour.
