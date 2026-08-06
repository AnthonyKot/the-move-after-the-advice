# Pilot findings — contract, checkers, and scaffold

Task 4 of [EPIC-02-PILOT-LEARN-OPENINGS.md](../../../EPIC-02-PILOT-LEARN-OPENINGS.md).

The Epic gives the pilot two purposes. This file discharges the second:

> The pilot's second purpose is diagnostic: it must expose where the chapter
> contract, the checkers, or the site scaffold are wrong. Findings that
> contradict `CONSTITUTION.md` or the verifier are **expected output**, not
> failure.

**It found defects.** Twenty-two, across three tasks. Every one is listed
below with a disposition and a recommendation. Chapter-level findings — where
the *chapter* was wrong rather than the repository — are not here; they are in
[REVISION.md](REVISION.md).

Sources: `contract.md` §13 (F-1 … F-10, written by Tasks 1 and 2),
[REVIEW.md](REVIEW.md) §8 (F-D1 … F-D8, written by the independent review),
and four found by this task while applying the corrections (T4-1 … T4-4).

**Answer to the Epic's second question:** the pilot did not find none. The
single most valuable finding is F-D1 — a chapter could pass every gate in this
repository and still be readable by nobody, because the gates and the chapter
lived in different trees. No amount of work on the chapter could reach that,
and it is exactly what one cheap chapter was commissioned to find.

---

## Summary

| # | Severity | Area | Status after this task |
|---|---|---|---|
| F-D1 | High | Scaffold | **Fixed** — chapter page generator; chapter now under six more gates |
| F-D4 | High | Checker | **Partly fixed** — wording reconciled, chapter no longer relies on the exemption; checker unchanged |
| F-D2 | Medium | Scaffold | **Fixed** — footer sentence derived, single source of truth, test asserts agreement |
| F-D3 | Medium | Scaffold | **Fixed** — `advice` published behind a generator-supplied framing label |
| F-D6 | Medium | Contract/Checker | **Fixed** — move lists must declare themselves; chapter positions now gated |
| F-D5 | Medium | Contract | **Recorded, not fixed** — changing the label vocabulary is above one chapter's authority |
| F-7 | Medium | Contract | **Fixed** — CONSTITUTION §4's false claim corrected |
| F-D7 | Low | Checker | **Recorded with a mechanical rule** — rule stated in CONSTITUTION §4, not implemented |
| F-V4 | Low | Contract | **Fixed** — POLICIES §7 now requires whitespace normalisation |
| F-9 | Medium | Checker | **Fixed** — superseded by F-D6 |
| F-8 | High | Scaffold | **Partly fixed** — superseded by F-D1; the board-rendering half remains open |
| F-1 | Medium | Contract | **Recorded, not fixed** — recommendation below |
| F-2 | Medium | Contract | **Recorded, not fixed** — cross-referenced into POLICIES §7 |
| F-3 | Medium | Analyzer | **Recorded, not fixed** — recommendation below |
| F-4 | Low | Checker | **Recorded, not fixed** — recommendation below |
| F-5 | Medium | Checker | **Recorded, not fixed** — remains a review responsibility |
| F-6 | — | Tests | **Fixed by Task 1**; recommendation carried forward |
| F-10 | Medium | Contract | **Recorded, not fixed** — recommendation below |
| F-D8 | Low | Audit | **Out of scope** — the accepted audit may not be re-opened |
| T4-1 | Low | Review | **Recorded** — a factual error in `REVIEW.md` itself |
| T4-2 | Medium | Scaffold | **Recorded, not fixed** — two pages carry the shell by hand |
| T4-3 | Low | Tests | **Recorded, not fixed** — `selectionRule` cannot be made mandatory yet |
| T4-4 | Medium | Tests | **Fixed in passing** — a test that writes into the real tree is racy under `node --test` |

---

## Fixed by this task

### F-D1 — a chapter could pass every gate and be readable by nobody

**The defect.** `tools/build-chapters.js` generated only
`site/chapters/index.html` and `status.html`, both from *metadata*. Nothing
rendered `chapter.html` into `site/`. Six of the eight gates therefore never
saw a word of the chapter: `checks/accessibility.js`, `checks/html-links.js`
and `checks/metadata.js` are all rooted at `site/`, and a chapter fragment is
not a document any of them can validate; `checks/chess-legality.js` could not
reach its positions (F-D6); and the drift guard covered metadata only. The one
gate that did reach it, `checks/rating-promise.js`, scans for a single
rhetorical pattern.

733 lines of reviewed prose, one form, one anchor link, ten sections of
headings and five positions had been through no accessibility check, no link
check and no page-metadata check. PRD success criterion 1 — "the chapter
exists, passes every deterministic gate, **and deploys**" — was unmeetable by
any amount of work on the chapter.

**Fixed.** The generator now writes `site/chapters/<id>.html` per chapter,
inserting the committed fragment verbatim into the shared page shell. Verbatim
is deliberate: the committed fragment is the reviewed artifact, and anything
the generator rewrote would be prose no human had read. The chapter now passes
`html-links`, `accessibility` and `metadata` alongside every other page, the
existing drift guard covers it, and the hold works unchanged because
`site/static/js/main.js` already binds `#hold-form` / `#analysis`. The drift
guard also now reports orphans, since with one page per chapter "up to date"
no longer implies "nothing stale".

**Remaining.** The board-rendering half of `contract.md` F-8 is still open —
see below. `REVIEW.md`'s proposed `--root` flags were unnecessary: all three
site-rooted checkers already accept `--root` (T4-1).

### F-D2 — every generated page said no chapter had been commissioned

**The defect.** The string was hardcoded in *both* page shells
(`tools/build-chapters.js`, `tools/build-site.js`), so all ten generated pages
plus the two hand-written ones carried it — including
`site/chapters/index.html`, which printed it directly below the chapter it
listed. Nothing caught it: the drift guard compares generated output against
committed output, and both contained the same false sentence, so they agreed.

**Fixed.** `commissionSentence()` derives it from the chapters that exist and
lives in `tools/chapter-structure.js`, which both generators already depend on,
so the two shells cannot answer the same question differently. A test asserts
all five shell-bearing pages agree with it. The general lesson is worth keeping:
**a drift guard proves a generator is deterministic, not that its output is
true.** Anything hardcoded identically in generator and artifact is invisible to
it.

### F-D3 — the contents page published the un-refuted slogan as the chapter's description

**The defect.** `CONSTITUTION.md` §6.1 rendered `advice` bare. That field holds
the familiar slogan the chapter exists to disagree with, so on the contents page
it read as the book's own claim: "Learn openings — Improvement comes from
studying openings: learn the right first moves and the rest of the game takes
care of itself." `checks/rating-promise.js` passes it, correctly, because it
names no number — and that is the gap. The scanner catches *rating* promises;
the generated surface produced an *outcome* promise the book exists to refute.

**Fixed.** `advice` now renders behind a fixed framing label the generator
supplies. No chapter can have its slogan published as its own description, and
this required no change to any chapter.

### F-D6 / F-9 — `positions.json` had no schema, no gate, and a field meaning four things

**(a) The overloaded field.** Across the pilot's five records, `legalMoves`
meant the complete legal move list, the captures of one piece, an illustrative
sample, and the mate-preventing replies plus the played move — disambiguated
only by prose in each record's `notes`. Every number in those notes is correct,
so this is a schema defect and not a data error. But a gate written against the
natural reading would have failed four of five records, and a future author
copying the hold record's shape would have produced something meaning the
opposite.

**Fixed.** Two optional fields make the difference machine-readable.
`legalMovesAreComplete: true` asserts the list is every legal move and is
verified by re-enumerating from the FEN — so "these are all the moves" stops
being a prose promise. `selectionRule` states what curated a curated list, and
is mutually exclusive with it.

**(b) Nothing re-checked the positions.** `checks/chess-legality.js` took a
positions *directory* and validated every `*.json` in it, so it choked on the
chapter's `metadata.json` and could not be aimed at a chapter at all. The five
FENs were validated once, by hand, by calling `validatePositionsFile()`
directly, and by no gate afterwards: an edit to any FEN would have passed all
of `npm test` silently, in direct violation of PRD NFR-5.

**Fixed.** The gate takes `--positions-file` and discovers
`content/chapters/*/positions.json` by name, so a chapter joins it by existing
rather than by editing the script. A test asserts every commissioned chapter's
`positions.json` appears in a default run.

### F-7 — the section order does not hold anything back

`CONSTITUTION.md` §4 claimed ordering and "the hold precedes any revealed
analysis" are the same check, so there is "no separate, weaker path". Writing
one chapter falsified it, and reviewing it falsified it a second way (F-D7).
§4 now says what is true: the order check guarantees the hold is *encountered*
first, the `hidden` attribute is the only thing that withholds anything, and
its scope is one element.

### F-V4 — a literal-matching label checker would reject 37 correct tags

`POLICIES.md` §7 fixed the prose label as a literal bracketed tag a checker must
"match it literally". In real HTML the tag wraps: 37 of this chapter's 38 render
as `[Observed:\n    src-...]` purely from source line wrapping, and every one is
correct. §7 now requires the checker to normalise whitespace inside the
brackets first. One sentence now; a reflow of every chapter later.

---

## Recorded, not fixed — with a recommendation for each

### F-D5 — no label can say "enumerated from a position somebody authored"

`POLICIES.md` §7's `Observed` covers "directly present in a … chess rule", and
§1 makes a constructed position an eligible source, so
`[Observed: src-constructed-...]` is *compliant* — and indistinguishable, to a
reader skimming labels and to any future checker, from an `Observed` fact about
a game two people played. Epic constraint 6 ("constructed positions may never be
presented as Observed evidence") is in literal tension with a scheme in which
`Observed` is the only available label for them.

**Not fixed here** because changing the label vocabulary affects every chapter
and every future checker, which is more than one pilot chapter should decide.
**Recommendation:** require any `Observed` tag whose source record has
`kind: constructed` to render `[Observed (constructed): src-...]` — a checker
can enforce that from the registry alone, with no natural-language parsing.
Recorded in `POLICIES.md` §7 under "Known gap". In the meantime this chapter's
`positions.json` records carry a `claimBasis` field distinguishing enumeration
from an observed position from enumeration from an authored one, which is the
structured half of the same fix (this also resolves `REVIEW.md` F-V3).

### F-D7 — no checker can see a link that jumps the hold

`checks/html-links.js` verifies that a fragment *resolves*, which is exactly
backwards here: a link that jumps the hold is one that resolves.

**Recommendation, stated in `CONSTITUTION.md` §4 and not implemented:** within
`chapter.html`, an `<a href="#...">` whose target `id` lives in a section at or
after `worked-positions` may not appear in a section before `hold`. That is
checkable from the same section tokenisation `checks/chapter-structure.js`
already performs and belongs in that checker. The pilot chapter's own instance
was removed by hand (`REVISION.md`, F-P2), so nothing currently violates it —
which is precisely why it should be added before a second chapter, while the
rule costs nothing to satisfy.

### F-D4 — an unregistered `data-source` id passes if it sits in a comment

The review probed this rather than assuming it: substituting an unregistered id
into the convention comment in `chapter.html` still yielded `1/1 chapters
valid.` This is by design — §4's tokenizer ignores comments — but §5 said only
that "all live `data-source` attributes are inspected", leaving *live*
undefined, while the Epic's constraint 1 said "every `src-...` id cited in
`chapter.html`" with no exemption at all.

**Partly fixed:** §5 now defines "live" explicitly, and the chapter's convention
comment no longer contains a `data-source` attribute at all, so nothing in the
committed tree relies on the exemption. **Recommendation, not implemented:**
have the checker *report* (not fail) comment-borne `src-...` ids that do not
resolve, so the exemption is visible rather than silent.

### F-1 — `status: contract` is not reachable without prose

`CONSTITUTION.md` §2 makes `chapter.html` REQUIRED for every chapter directory,
but `METAPLAN.md`'s flow and this Epic's Task 1 exist to lock a contract *before
any prose exists*. Task 1 had to commit a ten-section skeleton whose only
content restated each section's purpose, purely to declare `status: contract`.

**Recommendation:** make `chapter.html` required from `status: draft` onward and
`contract.md` required at `status: contract` — inverting which file the checker
demands at the earliest stage. `contract.md` is currently RESERVED and unchecked,
which is exactly backwards for the stage that produces it. Not taken here because
it changes the checker's behaviour for every chapter and the pilot has no second
chapter to test the change against.

### F-2 — no `Research-backed` claim is currently possible

`POLICIES.md` §8's `kind` enumeration includes `instructional` and §7's own
worked example cites one, but §1's exhaustive list of eligible sources admits
only the personal seed game, the Durge dataset, and constructed positions. Read
literally, the `Research-backed` label cannot be used, and this chapter makes no
Research-backed claim for that reason.

**Recommendation:** either add a fourth eligible source kind to §1 with its
licence and quotation rules, or delete `instructional` from §8 and the
`Research-backed` example from §7. The present text cannot be satisfied both
ways. Cross-referenced from `POLICIES.md` §7's "Known gap", because it and F-D5
are the same failure — §7's scheme has never been reconciled with §1's
eligible-source list — and both should be fixed in one pass.

### F-3 — the symmetric analyzer trap is undocumented at the hypothesis level

`analysis/AUDIT.md` documents the H2 trap (an unplayed capture is not an
oversight) prominently and in the human sign-off. The mirror-image trap on the
other column — `materialEvents` typed `immediate-capture` that are simply
recaptured on the next ply — appears only as general prose, yet it affects 15 of
the 25 events in the sample and 11 of the 17 `immediate-capture` events. It is
materially easier to misuse than H2, because the field is named as a loss and
carries a numeric `valueLost`.

**Recommendation:** have `tools/corpus-analysis.js` record, per event, whether
the next ply recaptures on the same square — a small change to
`classifyMaterialEvents` using data it already has — so a consumer cannot read
`valueLost` without also seeing that it was recovered. Not taken here: it
regenerates `analysis/corpus-analysis-results.json`, which the accepted audit is
written against, and re-opening that audit is out of scope.

### F-4 — the rating-promise scan does not reach `contract.md` or `REVIEW.md`

`checks/rating-promise.js` walks `site/` and `content/chapters/` for `*.html`
only. A chapter's contract and its review artifact are committed under
`content/chapters/<id>/` and are unscanned; either could contain an unqualified
rating promise and pass every gate. This file could too.

**Recommendation:** extend the scan to `*.md` under `content/chapters/`, or
state explicitly in FR-10 that the constraint binds rendered pages only. The
first is two lines and strictly safer.

### F-5 — no checker enforces the label syntax at all

The provenance checker resolves ids in `data-source` attributes; it never looks
at the label word in front of them. A claim labelled `Observed` on the basis of
an `Inferred` reading passes silently — and the review found three such
mislabels in this one chapter (F-C2, F-V1, F-V2), none of which any gate could
have caught.

**Recommendation:** none for this pilot, and this is the finding that most
argues for the next one. Label correctness is currently 100% a human/review
responsibility, and the pilot's evidence is that a careful single execution gets
it wrong roughly three times per chapter. `POLICIES.md` §10 reserves this
checker; F-V4 above records the whitespace rule it will need on day one.

### F-6 — Epic-scoped tests asserted a census, not an invariant

Three Foundations unit tests asserted the *absence* of commissioned content
(`loadValidatedChapters()` returns `[]`; the CLI prints `0/0 chapters valid.`;
the real registry validates to `[]`). Each was correct for Foundations and each
failed the moment any chapter existed — including the one the next Epic was
authorised to commission. Task 1 restated all three as the property they were
protecting.

**Recommendation, carried forward:** future Epic-scoped tests should assert
invariants, not census counts, or the same breakage recurs on chapter two. This
task added tests in the same spirit — "every commissioned chapter's
`positions.json` is gated", not "there is one chapter".

### F-8 — a chapter still cannot show a board

Half of this is fixed by F-D1: the chapter is now rendered and published. The
other half is not. `renderBoardFigure()` — the one function that turns a FEN
into an accessible board — is private to `tools/build-site.js` and is only ever
called for `data/fixtures/chess/good/positions/sample-positions.json`. A chapter
therefore has three options for showing a position: hand-type 64 squares (which
the Foundations scaffold exists to prevent), add site scaffolding (out of scope
for this Epic), or state positions as a move sequence plus a FEN. This chapter
takes the third, which is why it prints no board.

**Recommendation:** the chapter page generator should render each record in the
chapter's own `positions.json` with `renderBoardFigure()`, which now that
`checks/chess-legality.js` gates those records (F-D6b) can never diverge from
what the legality gate proved legal. That is one Task, and it is the obvious
next one.

### F-10 — `decision` must argue before the `hold` it needs as evidence

`CONSTITUTION.md` §4 fixes `decision` at position 3 and `hold` at position 4,
and `METAPLAN.md` requires the decision to carry at least two defensible
alternatives. Making an alternative defensible — or refuting it — takes evidence,
and every evidence-bearing section comes after the hold. Task 1's contract walked
straight into it, refuting alternative C with the hold position's answer, one
section before the reader is asked to commit. Task 2 caught it and rewrote the
rebuttal to carry no position, no move and no outcome; the independent review
confirmed the rewrite leaks nothing (`REVIEW.md` §7.2).

**Recommendation:** no change to the section order, which is right — the reader
should meet the decision before the position. But `CONSTITUTION.md` §4 or
`METAPLAN.md` should say explicitly that alternatives in `decision` are argued
from general principle and that their evidential refutation belongs in
`worked-positions`, or every chapter will leak its own hold in section 3. No
checker can catch this; it is a review responsibility, and it should be named as
one.

### F-D8 — two inconsistencies in the accepted audit

Recorded by the review so this task would not have to rediscover them, and
**out of scope to fix**: the PRD's "Out of Scope" forbids re-opening the
accepted Foundations audit.

1. `analysis/AUDIT.md` §2 asks the reviewer to confirm a description "without
   calling it an engine-verified blunder"; §5's sign-off then records that the
   reviewer confirmed the move "is a genuine blunder". The audit asks for one
   thing and records the other. This chapter declines to use the word anywhere,
   so it is clean; a future chapter citing §5 could inherit it.
2. §4's H4 verdict cites `corpus-analysis-results.json → clock`, a key that does
   not exist in the committed artifact. The substance is correct — no game
   carries `%clk`, independently re-verified — but the pointer is dangling, and
   it is the pointer for the constraint this chapter violated most before
   revision.

**Recommendation:** both are corrections to an accepted document and need the
human reviewer who accepted it. Neither changes a verdict.

---

## Found by this task

### T4-1 — `REVIEW.md` F-D1 is wrong about the checkers' flags

**Low.** F-D1 recommends that `checks/accessibility.js`,
`checks/html-links.js` and `checks/metadata.js` "grow a `--root` flag (three of
them already have `DEFAULT_ROOT` and no override)". All three already accept
`--root`, and it is repeatable; their own negative-control tests use it. The
recommendation was unnecessary and no flag was added.

Worth recording rather than quietly dropping, because it is the review's one
verified factual error about the repository, in a document whose method section
says nothing was accepted on trust. It does not affect the finding: the reason
the chapter was unreachable by those gates is that a fragment is not a document,
not that the roots were unreachable.

### T4-2 — two of the twelve pages carry the page shell by hand

**Medium.** `site/index.html` and `site/about.html` are committed, hand-written
pages. No generator produces them and no drift guard covers them, so both
carried F-D2's stale footer and `site/index.html` carried a second stale
statement in body copy ("This repository is at the Foundations stage. No chapter
has been commissioned yet"). Both were corrected by hand in this task, which is
the problem: they will go stale again.

**Recommendation:** bring both under `tools/build-site.js` so all twelve pages
share one generated shell and one drift guard, or extract the shell into a module
both generators and both pages are built from. Not taken here — regenerating the
two top-level pages is site scaffolding beyond what this chapter requires, and
the Epic puts that out of scope.

### T4-3 — `selectionRule` cannot be made mandatory yet

**Low.** F-D6's fix would ideally *require* every `legalMoves` list to declare
itself. It cannot: the Foundations fixtures under
`data/fixtures/chess/good/positions/` predate the field and use `legalMoves` in
its original documented sense ("optional additional candidate moves"), so
requiring it would fail the good fixture tree. The field is therefore checked for
shape but not required, and the pilot chapter's own records are held to the
stricter rule by a test rather than by the validator.

**Recommendation:** backfill `selectionRule` (or `legalMovesAreComplete`) across
`data/fixtures/chess/good/positions/sample-positions.json`, then make it
mandatory in `validatePositionRecord`. Small, mechanical, and it should happen
before a second chapter writes positions.

### T4-4 — a test that writes into the real tree is racy under `node --test`

**Medium, fixed in passing.** `node --test` runs test *files* in parallel
processes. A first draft of the orphan-detection test above wrote a scratch file
into the real `site/chapters/` directory; it passed alone and failed
intermittently in a full run, because another test file read the same directory
while the file existed. `verify.sh`'s git-cleanliness step would have caught the
leak, but only after a confusing failure elsewhere.

`checkChapterSurfaces()` now takes optional directory arguments so the test runs
against a temp directory, and the real gate still calls it with none.

**Recommendation:** no test may write into `site/`, `content/`, or `analysis/`.
This is currently a convention held up by review; it is worth stating in
`README.md`'s testing notes, because the failure mode is intermittent and points
at the wrong file.
