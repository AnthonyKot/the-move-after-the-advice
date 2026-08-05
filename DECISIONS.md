# Foundations Decision Record

Status: accepted for Epic 01 on 2026-08-05.

These choices are inputs to Kujira decomposition. An implementation agent may
record a better-supported revision, but it must not silently substitute a
different learner population, corpus, engine, language, or renderer.

See also: [POLICIES.md](POLICIES.md) for the data/licence/privacy/claim rules
that implement these decisions, and [ROADMAP.md](ROADMAP.md) for the
non-binding pilot and chapter spine that this record does not commit to.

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
  *Rationale:* one language across tooling, checkers, and the browser-side
  reader interaction avoids a second toolchain and keeps `verify.sh`
  runnable from a clean clone without extra platform setup.
- **Chess rules dependency:** a locally installed and pinned `chess.js`
  release, subject to licence recording and tests during implementation.
  *Rationale:* legality checking (FEN/PGN parsing, legal-move validation) is
  a solved, security-sensitive problem; re-implementing it would spend
  Foundations effort on infrastructure instead of evidence and would be a
  second, unaudited place for chess rules to be wrong. Pinning the exact
  release makes verification reproducible; the version and licence must be
  recorded at the point it is first installed, not silently upgraded later.
  **Pinned:** `chess.js` **1.4.0** (BSD-2-Clause), installed as an exact
  (non-range) `dependencies` entry in `package.json` with `package-lock.json`
  committed for reproducible installs. It is required, wrapped, and exercised
  by `tools/chess-rules.js` and `checks/chess-legality.js`, with positive and
  negative-control fixtures under `data/fixtures/chess/`. Installing the
  package requires network access; the verification gate itself does not —
  once installed, all FEN/PGN/legal-move checks run offline against the
  committed fixtures. Upgrading this pin must be a deliberate, recorded
  change here, not an incidental `npm install`.
- **Site:** static HTML/CSS/JavaScript with no CDN dependency.
  *Rationale:* directly required by NFR-1 (portability) — no hosting
  provider or domain has been chosen, so the build must be relocatable and
  must keep working with no network access, which also keeps the
  deterministic verification gate (NFR-3) offline.
- **Board renderer:** repository-generated semantic HTML and/or SVG with a
  text equivalent, visible focus, and keyboard-operable controls.
  *Rationale:* the hold (FR-7) must be completable by keyboard and exposed
  to assistive technology; a renderer built from committed structured
  position data (rather than hand-authored per-chapter board markup) is
  what makes FR-3/FR-5's data-backed sample and legality checks possible in
  the first place.
- **Verification:** `npm test` delegates to the repository-root
  `./verify.sh`.
  *Rationale:* Kujira prefers `npm test` as the automatic verification
  entry point (FR-9); delegating to a plain shell script keeps the gate
  human-readable and runnable without Kujira.
- **Engine policy:** no chess engine anywhere in Foundations-era analysis
  (see Analysis policy above).
  *Rationale:* directly required by FR-12/NFR-5's evidence-gating intent —
  an engine evaluation is not, by itself, an explanation a learner could
  have produced during a game. Introducing an engine is reserved for a
  later, explicitly re-decided Epic with a pinned engine/version/depth
  policy, not something an implementation agent may add opportunistically
  because it is available.

## Known limitations

These are open weaknesses of the current decisions, not defects to silently
route around. A later Task or Epic may need to revisit them; until then they
must be stated rather than implied.

- **The comparative corpus is a convenience sample, not a random sample of
  Chess.com's 400–1200/10+0 population.** It comes from one third-party
  dataset collected on the dataset authors' schedule and methodology, which
  Foundations did not choose. Findings from it describe *this sample*, not
  the population, and the corpus analysis output must say so (see
  [POLICIES.md](POLICIES.md)).
- **The rating band spans a wide skill range (400–1200) in one pool.** This
  is deliberate (see "Learner boundary" above) but means an explanation that
  "works for the band" may still fail for the seed learner specifically;
  results must stay stratified rather than averaged.
- **The personal seed game is 5+0 blitz, not the 10+0 primary time control.**
  It is retained for qualitative relevance and as an exclusion-control
  fixture only. Any chapter-facing claim drawn from it must be labelled
  Observed-about-blitz, never silently generalised to the 10+0 population.
- **No chess engine means some questions Foundations cannot yet answer.**
  Material accounting, forcing-move generation, and human audit can miss
  errors that only an engine would flag (e.g. deep positional inaccuracies).
  This is an accepted cost of FR-12/NFR-5, not an oversight.
- **The seed game's mover-name provenance is retained even though
  learner-facing copies are anonymised.** The raw fixture keeps the
  owner-supplied public usernames for traceability; this is a narrow,
  documented exception to the anonymisation policy (see
  [POLICIES.md](POLICIES.md)), not a precedent for other fixtures.
- **`chess.js` is a single external dependency in the legality-checking
  path.** Foundations trusts its correctness rather than re-verifying it;
  a defect in that library is a defect in every legality gate built on it.
  It is now pinned at **1.4.0** (see "Implementation policy" above); this
  limitation is about trusting a third-party library's correctness, not
  about the pin being undecided.
- **The comparative workbook is checksum-pinned but deliberately absent from
  the repository.** Task #5 re-acquired it on 2026-08-06, verified its
  15,431,242-byte size and SHA-256
  `5ba5594427dc01ecb3a70d96698b24d0b8bd9540abd9a60dfdf813db0d503ab1`,
  derived eight minimal anonymised fixtures, and discarded the temporary raw
  copy. Reproduction therefore requires optional network acquisition before
  the committed offline gate can be compared with the source workbook.

## Revisit triggers

Reopen this record if legal validation rejects a material portion of the source
data, the dataset licence/provenance is inconsistent with the intended use, the
10+0 sample is too concentrated in a few players, or pilot testing shows that
the personal blitz game and the rapid population exercise materially different
decisions.
