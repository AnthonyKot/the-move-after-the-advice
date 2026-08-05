# Corpus analysis fixtures

Committed, offline fixtures for the corpus sampling and analysis workflow.
See [DECISIONS.md](../../../DECISIONS.md),
[POLICIES.md](../../../POLICIES.md), and
[analysis/README.md](../../../analysis/README.md) for the governing boundary.

## Primary comparative sample

The eight `durge-*` games are real, anonymised rows derived from Durge et al.
(2025), *The Art of Thinking in 64 Squares: Chess Dataset*, Version 1,
DOI `10.17632/m2wxzmhv6s.1`, CC BY 4.0.

The source workbook was re-acquired on 2026-08-06 through Mendeley Data's
public file endpoint into `/tmp`, verified as 15,431,242 bytes with SHA-256
`5ba5594427dc01ecb3a70d96698b24d0b8bd9540abd9a60dfdf813db0d503ab1`,
and was not committed. Each derived source record in `sources.json` repeats
the required title, authors, version, DOI, licence URL, workbook checksum,
source row, selection key, and transformation description.

Selection was fixed before analysis:

1. Read `AllGames` in source-row order and require `Event = Live Chess`, both
   ratings in 400-1200, `TimeControl = 600`, a human-looking record, complete
   result/termination, and a move list.
2. Remove duplicate `(White, Black, Moves, Result)` records.
3. Assign the lower-rated player to one of four bands.
4. Fill the following predeclared quota slots. Within each slot, sort by
   `SHA-256("AllGames:<row-number>")`, then take the first legally replayable
   game that keeps every source player at no more than two selected games.

| Band | Slot A | Slot B |
|---|---|---|
| 400-599 | White win, checkmate | Black win, resignation |
| 600-799 | White win, resignation | Black win, timeout |
| 800-999 | Draw, repetition | White win, checkmate |
| 1000-1200 | Draw, insufficient material | Black win, resignation |

The quota deliberately exercises both colours winning, draws, and different
termination types as required by DECISIONS.md. It is a deterministic
convenience sample, not a random or population-representative sample.

Before commit, usernames were replaced by `White`/`Black`, dates were removed,
source-player identities were replaced by opaque contributor keys for the
two-game cap. Those keys are derivation-local tokens rather than username
hashes, and the temporary username-to-token lookup was discarded after the
cap was checked. The workbook's UCI move strings were legally replayed and
converted to SAN PGN. The dataset authors and Chess.com do not endorse this
book or its interpretation.

## Controls and excluded evidence

The older `comparative-*` PGNs remain only as constructed unit-test controls
for exact analyzer branches. They are not in `manifest.json`, not in the
primary sample, and must never support an Observed learner claim.

Seven manifest records are exclusion controls for wrong event, out-of-band
rating, wrong time control, bot flag, illegal PGN, missing termination, and a
third contribution from the same opaque player key. The owner-supplied seed
game is the real wrong-time-control control: it remains qualitative 5+0 blitz
evidence and is never folded into the primary 10+0 statistics.

## Layout and verification

```text
data/fixtures/corpus/
  manifest.json        primary derived games plus exclusion controls
  sources.json         dataset, derived-row, seed, and constructed records
  games/*.pgn          anonymised derived PGNs and constructed controls
```

Run `node checks/corpus-analysis.js`. The gate checks every expected
inclusion/exclusion, all derived-source provenance fields and selection keys,
and deterministic drift of `analysis/corpus-analysis-results.json`.
