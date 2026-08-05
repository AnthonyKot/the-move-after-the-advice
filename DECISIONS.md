# Foundations Decision Record

Status: accepted for Epic 01 on 2026-08-05.

These choices are inputs to Kujira decomposition. An implementation agent may
record a better-supported revision, but it must not silently substitute a
different learner population, corpus, engine, language, or renderer.

## Learner boundary

- **Platform:** Chess.com.
- **Primary rating band:** both players have a recorded game-time rating from
  400 through 1200, inclusive.
- **Primary time control:** rated standard chess at exactly 10+0
  (`TimeControl "600"`).
- **Seed learner:** a software developer who has played online for about three
  years and is currently stuck near 600.

The 400–1200 range is deliberately broad enough to test whether an explanation
still works just below and above the seed learner. Results must be stratified;
the range must not be collapsed into a fictional "average 600 player."

## Personal seed game

The owner supplied Chess.com game 172020746012 as a typical personal example.
It is preserved in `research/seed-game-172020746012.pgn`.

The public game record identifies it as rated 5+0 blitz, played on 2026-07-24:
636 versus 829, with Black winning by resignation after 19...Qxf7. Because it
does not match the primary 10+0 boundary, it is qualitative personal evidence
and an exclusion-control fixture, not a row in primary corpus measurements.

Names may remain in the provenance-only raw seed because the owner supplied the
public link. Learner-facing examples and derived fixtures must replace both
names with stable role labels unless a later explicit decision says otherwise.

## Comparative corpus

Use a documented mixture:

1. the owner-supplied seed game for qualitative relevance and boundary tests;
2. a deterministic, anonymised sample derived from the CC BY 4.0 dataset *The
   Art of Thinking in 64 Squares: Chess Dataset* (Durge et al., 2025,
   DOI `10.17632/m2wxzmhv6s.1`);
3. constructed positive and negative controls where a checker needs a precise
   property not safely inferred from observed games.

The initial comparative selection must require:

- `Event` is `Live Chess`;
- both ratings are integers in the inclusive 400–1200 band;
- `TimeControl` is exactly `600`;
- both players are human according to the available record;
- the complete move sequence parses legally from the standard start position;
- required result and termination fields are present;
- duplicates are removed before sampling;
- no username contributes more than two selected games;
- selection uses a committed deterministic sort/key rather than manual
  cherry-picking.

Stratify the small Foundations audit across the lower player's game-time rating
(400–599, 600–799, 800–999, and 1000–1200) and include wins by both colours,
draws where available, and different termination types. This sample validates
the workflow and challenges hypotheses; it is not population-representative.

Do not commit the 14.7 MB workbook. Record its source, CC BY attribution,
version, and SHA-256; make acquisition optional; and commit only the minimal
anonymised fixtures needed for deterministic offline verification.

## Analysis policy

- **Foundations engine policy:** no chess engine.
- Use legal move reconstruction, material accounting, forcing-move generation,
  clock metadata when present, and human audit.
- Engine-supported measurements may be proposed in a later Epic only with a
  pinned engine/version/depth policy. Engine output may locate candidates but
  must never be presented as the learner's reason for a move.

## Implementation policy

- **Language/runtime:** Node.js and browser JavaScript.
- **Chess rules dependency:** a locally installed and pinned `chess.js` release,
  subject to licence recording and tests during implementation.
- **Site:** static HTML/CSS/JavaScript with no CDN dependency.
- **Board renderer:** repository-generated semantic HTML and/or SVG with a text
  equivalent, visible focus, and keyboard-operable controls.
- **Verification:** `npm test` delegates to the repository-root `./verify.sh`.

## Revisit triggers

Reopen this record if legal validation rejects a material portion of the source
data, the dataset licence/provenance is inconsistent with the intended use, the
10+0 sample is too concentrated in a few players, or pilot testing shows that
the personal blitz game and the rapid population exercise materially different
decisions.
