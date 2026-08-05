# Corpus Research Notes

This directory holds pre-implementation evidence for Epic 01. It records what
was actually retrieved and what remains a hypothesis; it is not the final
corpus schema.

See [`../POLICIES.md`](../POLICIES.md) for the source, licence, privacy,
sampling, exclusion, retention, and attribution rules that govern everything
recorded here, and [`../DECISIONS.md`](../DECISIONS.md) for the accepted
corpus mixture these notes support.

## Owner-supplied seed

- Public page: <https://www.chess.com/game/live/172020746012>
- Retrieved logged out: 2026-08-05
- Public record date: 2026-07-24
- White: `m_kittty` (636)
- Black: `WashableCashew` (829)
- Time control: 300 seconds, no increment (5+0 blitz)
- Result: 0-1, White resigned after 19...Qxf7
- Opening label/ECO supplied by the page: Vienna Game, C25

The Chess.com player PubAPI returned 404 for both usernames at retrieval time,
while the public game page remained available. The moves were therefore read
from the public logged-out game view and its public game-state response. The
callback used by the page is undocumented and must not become a verification
dependency.

The exact reconstructed PGN is `seed-game-172020746012.pgn`. Its purpose is to
anchor the work in a real learner game and prove that out-of-bound evidence is
labelled rather than silently mixed into the 10+0 sample.

## Candidate comparative source

Durge, Shreyas; Pawar, Niranjan; Karale, Harshad; Bhosale, Jagjit; Kadam,
Rutuja (2025), *The Art of Thinking in 64 Squares: Chess Dataset*, Mendeley
Data, Version 1, DOI `10.17632/m2wxzmhv6s.1`.

- Landing page: <https://data.mendeley.com/datasets/m2wxzmhv6s/1>
- Licence stated by publisher: CC BY 4.0
- File: `chess_games_data-set.xlsx`
- File size: 15,431,242 bytes
- SHA-256: `5ba5594427dc01ecb3a70d96698b24d0b8bd9540abd9a60dfdf813db0d503ab1`
- Workbook rows inspected: 31,498 games in `AllGames`

A read-only local inspection on 2026-08-05 found:

- 16,289 rows with both recorded ratings in 400–1200;
- 6,029 of those with exact `TimeControl` value `600`;
- 6,028 remaining after requiring `Event = Live Chess` and excluding the one
  obvious bot record;
- results among those 6,028 rows: 2,933 White wins, 2,786 Black wins, and 309
  draws.

These are discovery counts, not accepted research findings. They precede move
legality validation, deduplication, missing-field checks, player-concentration
analysis, and manual audit. The dataset's `GameType` is often `Unknown` even
when `TimeControl` is `600`, so the exact PGN-style time-control field—not that
derived label—is the inclusion criterion.

The workbook was re-acquired on 2026-08-06 from Mendeley Data's public file
endpoint into `/tmp`; its byte size and SHA-256 matched the values above. Task
#5 then applied the predeclared filter/quota/hash procedure documented in
`data/fixtures/corpus/README.md`, legally replayed the selected UCI move lists,
and committed eight anonymised SAN PGNs plus row-level source records. The raw
workbook was not copied into the repository and is not needed by verification.

## Required attribution for derived fixtures

Every derived fixture/source record must retain the dataset title, authors,
version, DOI, CC BY 4.0 licence URL, source row identity or deterministic source
key, transformation description, and an indication that usernames were
replaced. Do not imply that the dataset authors or Chess.com endorse this book.
