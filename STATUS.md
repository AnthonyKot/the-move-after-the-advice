# Project status

Last updated: 2026-08-06

## Current boundary

Foundations is implemented, verified, and **human-accepted** (2026-08-06).
The pilot Epic authorised by that acceptance —
[EPIC-02-PILOT-LEARN-OPENINGS.md](EPIC-02-PILOT-LEARN-OPENINGS.md), the
chapter "Learn openings" — has been produced through all four tasks of
`METAPLAN.md`'s chapter production flow and is at `status: revision`.

**It is not accepted.** `revision` is the last status an agent may set; only
human acceptance sets `accepted`. Nothing beyond this pilot may be
commissioned until that gate closes — no second chapter, no Epic 3-7.

## Implemented

- Locked platform, rating-band, time-control, privacy, licensing, and
  evidence-label decisions.
- Portable static site scaffold with generated, legality-checked chess
  positions and a pre-analysis hold interaction.
- Chapter metadata contract, book constitution, generated contents/status
  surfaces, and structural negative controls.
- Offline FEN, PGN, move-legality, provenance, HTML/link, metadata,
  accessibility-semantics, and rating-promise checks.
- A small real comparative corpus derived from the registered CC BY 4.0
  dataset, with anonymised PGNs, per-fixture provenance, deterministic
  selection keys, and engine-free analysis.
- One canonical command, `npm test` → `verify.sh`, plus a GitHub Pages
  workflow that refuses to deploy a failing revision.
- **One book chapter**, `content/chapters/learn-openings/`, with its
  contract, five machine-checked positions, thirteen registered sources, an
  independent adversarial review, and a recorded disposition for every
  review finding.
- **A per-chapter page generator.** `tools/build-chapters.js` now renders
  each chapter into `site/chapters/<id>.html`. Before this, nothing rendered
  `chapter.html` into `site/` at all, so the accessibility, link-validity and
  page-metadata gates — all rooted at `site/` — never saw a word of any
  chapter.
- **A legality gate that reaches chapter positions.**
  `checks/chess-legality.js` discovers `content/chapters/*/positions.json` by
  name. Before this, a chapter's positions were validated once by hand and
  re-checked by nothing.

## Verification evidence

On 2026-08-06, on a clean checkout of `epic/pilot-learn-openings`:

- `npm test` passed: **237 unit and integration tests** (225 at Foundations
  acceptance, plus 12 added by the pilot), all real-tree gates, all committed
  negative controls, and all generated-artifact drift guards. `verify.sh`'s
  final step confirmed the run left the git worktree unchanged.
- All eleven pages under `site/` passed HTML-document and internal-link
  validity, accessibility semantics, and page-metadata checks — including
  `site/chapters/learn-openings.html`, which is the chapter itself and which
  no gate but the rating-promise scanner had previously seen.
- All eleven pages, plus `content/chapters/learn-openings/chapter.html`,
  passed the mechanical no-unqualified-rating-improvement-promise scan
  (FR-10) — twelve files in total.
- All twelve chess fixtures passed legality validation, including the pilot
  chapter's five positions. Each position's FEN parses, its stated side to
  move matches the FEN, its presented move is legal, and every move in its
  move list is legal. The one record declaring `legalMovesAreComplete` was
  verified by re-enumerating all 30 legal moves from the position; the other
  four state the rule that selected their list.
- The chapter's structural properties passed `checks/chapter-structure.js`:
  ten sections, each exactly once, in the fixed order of `CONSTITUTION.md`
  §4, with `hold` preceding `worked-positions` and every later section.
- Provenance resolved exactly: 13 distinct `src-…` ids cited inline in
  `chapter.html`, 13 in `metadata.json`'s `provenance`, 13 records in
  `content/sources/sources.json`, with no id in any one of the three missing
  from the others. Every source record passed the POLICIES.md §8 schema and
  §9 attribution checks.
- Both drift guards passed: `site/positions/`, `site/chapters/` and
  `analysis/corpus-analysis-results.json` each match what their generator
  produces right now, and `site/chapters/` contains no page that no chapter
  produces.

Independently of the gates, during Task 4:

- Every chess statement the adversarial review asserted was re-derived with
  `chess.js` 1.4.0 from the committed FENs before any correction was applied.
  The two load-bearing ones confirmed exactly: after 4...Nf6 5.e5 the pawn on
  e5 is defended by no white piece and `Nxe5` is Black's only legal capture;
  and seven squares differ between the hold position and the constructed one,
  with the pawn on d4 belonging to Black.

**These checks establish narrow mechanical and evidentiary properties only.**
Concretely, they establish that every position shown is legal, that every
`src-…` id cited resolves to a registered source record, that the chapter's
section order holds, that no page makes an unqualified rating-improvement
promise, and that every generated surface matches its generator. They do not
establish that any source *supports the claim it is cited for*, that any
claim carries the right one of `POLICIES.md` §7's four labels, that the chess
reasoning is sound, or that the chapter is good pedagogy. No checker in this
repository looks at the label word in front of a citation — see
`content/chapters/learn-openings/PILOT-FINDINGS.md`, finding F-5.

## Human gates

1. **Closed 2026-08-06.** The corpus audit in
   [analysis/AUDIT.md](analysis/AUDIT.md) was reviewed and accepted by a
   named human reviewer; the decision is recorded in
   [analysis/audit-status.json](analysis/audit-status.json).
2. **Closed 2026-08-06.** The owner accepted Foundations against the
   completion question in
   [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md).
3. **OPEN — the pilot chapter.** No human has reviewed
   `content/chapters/learn-openings/`. It is at `status: revision` and stays
   there until someone does.

### What the open gate asks

The Epic's completion question:

> Does this chapter turn "learn openings" into a decision the reader can
> actually make at the board, using only evidence the repository can trace —
> and does it stay honest about what the eight-game sample cannot show?

The chapter's own answer, with the evidence for it, is the acceptance brief
at the end of
[content/chapters/learn-openings/REVISION.md](content/chapters/learn-openings/REVISION.md).
That brief is an argument, not a verification result; it is the thing the
human gate exists to accept or reject.

Three specific judgements are reserved to that reviewer, because no gate in
this repository can reach them:

1. **Whether each claim carries the right label.** Nothing checks the word in
   front of a citation. The adversarial review found three mislabels in this
   chapter (an `Observed` tag on a set the cited record did not contain, an
   `Observed` tag on a source that could not contain the fact, and a
   sample-level count cited to a single game); all three are corrected, and
   the correction is itself unchecked by any gate.
2. **Whether the chess reasoning is sound.** No engine is used anywhere in
   this project. The chapter's claims are material counts after stated
   sequences, machine-derived from legal-move enumeration — which is checkable
   and was checked — but whether the *procedure* those claims support is good
   chess advice is not.
3. **Whether the eight-game sample is honestly scoped throughout.** Every
   count states its denominator, and this was verified; whether the prose
   between the counts overreaches is a reading judgement. The review found
   eleven sentences that did, and all eleven were removed or relabelled.

Acceptance, if given, covers mechanical and evidentiary properties and the
reviewer's own editorial judgement. It does not assert that the chapter
improves anyone's chess, and no page in this book is permitted to promise a
rating improvement.

## The pilot's second purpose

The Epic requires the pilot to expose where the chapter contract, the
checkers, or the site scaffold are wrong, and treats findings that contradict
`CONSTITUTION.md` or the verifier as expected output rather than failure.

It found 22, recorded with a recommendation each in
[content/chapters/learn-openings/PILOT-FINDINGS.md](content/chapters/learn-openings/PILOT-FINDINGS.md):
nine fixed here, two partly fixed, ten recorded with a reason for not fixing
them in this Epic, and one out of scope. Four corrections to
`CONSTITUTION.md` and two to `POLICIES.md` were applied, each marked in place
with the finding that forced it.

The headline finding is that a chapter could pass every gate in this
repository and still be readable by nobody, because the gates and the chapter
lived in different trees. That is a Foundations defect no amount of work on
the chapter could reach, and it is exactly the kind of thing one cheap
chapter was commissioned to find.

## Publication

On 2026-08-06 the repository was published to
<https://github.com/AnthonyKot/the-move-after-the-advice> and the Pages
workflow deployed the committed `site/` artifact to
<https://anthonykot.github.io/the-move-after-the-advice/>.

Post-deploy verification of the Foundations artifact: the workflow's
`npm test` gate passed on a clean runner checkout, all published pages plus
the three static assets returned HTTP 200, a fetched position page was
byte-identical to its committed source, the sample analysis was still
`hidden` in the delivered markup, and no local filesystem or `localhost`
paths appeared in the delivered HTML.

This is a beta publication. Deployment establishes only that the
mechanically verified artifact is reachable. The pilot chapter is now part of
that artifact, at `site/chapters/learn-openings.html`, and it is published at
`status: revision` — visible, gated, and not accepted. The page says so
itself, above the chapter's first heading.
