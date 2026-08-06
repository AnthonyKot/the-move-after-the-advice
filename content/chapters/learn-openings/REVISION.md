# Revision — disposition of every review finding

Task 4 of [EPIC-02-PILOT-LEARN-OPENINGS.md](../../../EPIC-02-PILOT-LEARN-OPENINGS.md).
`metadata.json` `status` is now `revision`. It is not `accepted` and no agent
may set it: only human acceptance does that.

This file records what happened to each of the 24 findings in
[REVIEW.md](REVIEW.md). Every one has a disposition. Repository-level findings
(F-D1 … F-D8) are dispositioned here and written up in full, with a
recommendation each, in [PILOT-FINDINGS.md](PILOT-FINDINGS.md) — the Epic's
second purpose.

**Nothing was rejected outright.** Two findings (F-P1, F-D5) offered the
revision a choice between two corrections; both choices are recorded below with
the reason. One finding's *recommendation* was declined as unnecessary because
it rests on a factual error about the repository (T4-1 in `PILOT-FINDINGS.md`);
the finding itself was accepted and fixed.

**Method.** Every chess statement the review asserted was re-derived here with
`chess.js` 1.4.0 before being acted on, rather than accepted because a reviewer
said it. Two of the review's own claims were checked hardest, because a wrong
correction is worse than the defect: F-C1's claim that `e5` is undefended after
4...Nf6 5.e5 (confirmed — no white attacker, `Nxe5` is Black's only legal
capture), and F-C4's claim that seven squares differ between the hold position
and the constructed one (confirmed exactly: c4, d2, d4, e5, f1, f6, g8, and the
pawn on d4 is Black's).

---

## Chapter findings

| # | Sev | Disposition |
|---|---|---|
| F-O2 | High | **Accepted and applied** |
| F-O1 | High | **Accepted and applied** |
| F-C1 | High | **Accepted and applied**, re-derived first |
| F-C2 | High | **Accepted and applied**, re-derived first |
| F-C3 | Med | **Accepted and applied** |
| F-C4 | Med | **Accepted and applied**, re-derived first |
| F-P1 | Med | **Accepted; option (a) chosen deliberately** |
| F-P2 | Med | **Accepted and applied** |
| F-P4 | Med | **Accepted and applied** |
| F-V1 | Med | **Accepted and applied**; two sources registered |
| F-V2 | Med | **Accepted and applied** |
| F-C5 | Low | **Accepted and applied** |
| F-P3 | Low-Med | **Accepted and applied** |
| F-P5 | Low | **Accepted and applied** |
| F-V3 | Low | **Accepted and applied** via a structured field |
| F-V4 | Low | **Accepted**; recorded in `POLICIES.md` §7 |
| §5's fourth boundary | — | **Accepted and added** |

### F-O2 — five clock claims, one contradicting the chapter's own non-claim

**Accepted and applied.** This was the clearest contract violation in the
chapter: it told the reader the procedure is "performable at the board in a
10+0 game" 440 lines before printing the non-claim that forbids exactly that
sentence. All five removed:

| Was | Now |
|---|---|
| "Each one is performable at the board in a 10+0 game" | "Each one needs only the position and the rules … Whether five steps fit in the time you have is not something this book's evidence can answer: no game in the sample carries per-move clock data `[Observed: src-durge2025-dataset]`" |
| "Naming three is how you run out of clock." | "Naming three is how you stop deciding and start listing." |
| "which takes about ten seconds once you know it is a step" | deleted; the sentence works without it |
| "a five-step routine you are running badly under time" | "…running badly" |
| "cheap enough that you actually do it while a clock is running" | "…during the game" |

The review's instruction about what *not* to fix was followed: "a 10+0 game in
this book's sample" survives, because that is a PGN header and directly
Observed. The line is between *the games were played at 10+0* and *the
procedure fits in 10+0*.

The procedure's replacement sentence now carries the clock non-claim inline,
at the point of use rather than only in the closing list — which is stronger
than the review asked for, and cost nothing.

### F-O1 — six unlabelled population claims

**Accepted and applied.** The review's diagnosis is the useful part and is
worth keeping on the record: *the chapter's discipline was attached to its
numbers, not to its sentences.* Every claim that arrived with a count was
scoped; every claim that arrived as rhetoric was not.

| Was | Now |
|---|---|
| "most players ship the table with no miss path at all" | "a lookup table with no miss path is a design most of us never finish… Nothing in this book's evidence measures how many players have a fallback, and this chapter makes no claim that they do not." |
| "This is the step people skip" | "This is the step it is easiest to skip" |
| "it is the half people skip" | "it is the half that is easiest to leave out" |
| "the counting is exactly what gets skipped when you are out of book" | "the counting is the part that is easiest to leave undone when you are out of book" |
| "it is right most of the time" | dropped; replaced with `[Inferred: it is the only one of the three that produces a legal, developing move in every position; this book makes no claim about how often it produces a good one]` |
| "the first advice almost everyone gets" | "usually the first advice you get" |

Note the last one changed alternative B's rebuttal, not just its praise. "Most
is doing a lot of work in that sentence" was a rebuttal *of the chapter's own
unlabelled claim*; with the claim gone the rebuttal had nothing to attack, so
it was restated as the substantive objection — B answers the position without
ever asking what the opponent can do to you, which is the chapter's actual
argument. **This is a change to the contract**, whose §3 required the chapter
to "concede that B is right most of the time"; recorded in `contract.md` §17,
A-7.

### F-C1 — "that is the test failing, in one move, for free"

**Accepted and applied**, after re-deriving. Confirmed: after 4...Nf6 5.e5, the
pawn on e5 is defended by no white piece, is attacked by the knight on c6, and
`Nxe5` is Black's only legal capture in that position. The chapter's fallback
rule was rejecting a move that the chapter's own central rule would have kept.

The review offered two corrections and recommended (a); (a) is taken. The
example now runs step 3 over its own step-5 test:

> That is the test firing — and it is also step 3 all over again, because the
> attack still has to be counted before it means anything. […] So the attack is
> not free, and by the chapter's own rule it is not a threat. Step 5's pawn test
> tells you where to look; it does not tell you what you found.

This is the review's point that a correction here makes the chapter's argument
stronger, and it does: the one worked instance of step 5's test is now a second
demonstration of the chapter's thesis rather than a counterexample to it.

### F-C2 — step 2's enumeration was incomplete, and labelled `Observed`

**Accepted and applied**, after re-deriving. Confirmed: `Ne6` attacks the black
queen on d8 with a knight — the chapter's own second example of the definition's
third clause — and is answered by `dxe6` or `fxe6`.

Both halves of the correction taken. The qualifier is restored ("White has no
legal check at all, and White's only **captures** are…", which is what the cited
record supports and what `positions.json` already said correctly), and `Ne6` is
named with its refutation. The `[Observed]` tag no longer sits on a set the
source does not contain.

The review is right that this is the un-propagated half of `contract.md` §15's
amendment A-1: the definition was widened in §4 and the enumeration that used it
was never re-run. That failure mode — an amendment applied to a definition and
not to its uses — is recorded in `contract.md` §17 as the pilot's lesson about a
single execution rewriting its own contract mid-draft.

It also produced the chapter's new fourth boundary; see below.

### F-C3 — `5.Nxf7` is not legal in the `4...f6` branch

**Accepted and applied.** The sentence covered both branches, but after 4...f6
the f7 pawn is gone. The chapter says so correctly twenty lines later and
`analysis/AUDIT.md` §2 turns on the distinction. Now: "if White sends it to f7
anyway — 5.Nxf7 after 4...h6, 5.Nf7 to the empty square after 4...f6 — 5...Kxf7
still just wins a piece."

### F-C4 — "one bishop different" was false twice

**Accepted and applied**, after re-deriving. Confirmed: seven squares differ
(c4, d2, d4, e5, f1, f6, g8), and the pawn on d4 in the hold position is
**Black's** — it got there by 3...exd4 — so "a white pawn on d4" was wrong about
the position the whole chapter is built on.

The heading, the prose, and the `positions.json` prompt and notes were all
corrected. The prose now names the four differences the chapter had not
mentioned and says why only one of them matters. The review is right that the
*argument* survived untouched: `Kxf7`'s legality really does turn on the c4
bishop alone, and that was independently verified.

This matters more than a description usually would, because the chapter
explicitly invites the reader to "put the two positions side by side" — a reader
who accepted the invitation would have found four unmentioned differences.

### F-C5 — boundary 2 named the wrong step

**Accepted and applied.** "step 2" → "step 4". As written the boundary told the
reader to play their opponent's move.

### F-P1 — the `hidden` attribute protects nothing

**Accepted. Option (a) chosen, deliberately, and recorded here as the Epic
requires.**

The finding is correct: all four facts in the hidden block are restated in
visible prose in `worked-positions`, because the hold position and worked
position 1 are the same position. The mechanism EPIC constraint 8 requires is
present in markup and inert in effect.

The review offered (a) admit the hold is an honour system, or (b) choose a
different position for the hold so the hidden block has something to hold, and
noted "(b) costs a position and buys a real mechanism; the pilot should record
which it chose and why."

**Chosen: (a).** Three reasons, in order of weight:

1. **(b) would weaken the chapter's strongest section to strengthen a
   mechanism.** The hold position is the chapter's argument in one move — the
   only capture on the board loses the queen, and the fork that looks like the
   whole point is answered by recapture. `contract.md` §5 selected it for
   exactly that. Holding the reader on a *different* position would ask them to
   commit to something the chapter then does not use.
2. **(a) is true and (b) would still not be enough.** Even with a distinct hold
   position, ordering does not stop scrolling, and the reader could still read
   ahead. (b) buys concealment of four facts, not a commitment device. The honest
   description of what this mechanism is — a commitment device, not a lock — is
   correct under either option, so the prose fix is required regardless.
3. **The chapter already had the right instinct** and only the `<noscript>`
   block contradicted it.

The `<noscript>` block now says what is true: the block below the form stays
hidden and cannot be opened without JavaScript; that is the only thing withheld;
everything further down, including a full analysis of the same position, is
readable whether you commit or not. `CONSTITUTION.md` §4's claim that ordering
leaves "no separate, weaker path" is corrected in the same pass
(`PILOT-FINDINGS.md`, F-7).

### F-P2 — the `decision` section hyperlinked past the hold

**Accepted and applied.** `<a href="#constructed-contrast">the third worked
position</a>` in alternative B is now plain text. The review is right that no
checker can see this and that `checks/html-links.js` asks exactly the wrong
question — a link that jumps the hold is one that resolves. The mechanical rule
that would catch it is stated in `CONSTITUTION.md` §4 and recorded as F-D7; it
is not implemented, and this chapter no longer needs it.

### F-P3 — the hold form required an answer the position does not have

**Accepted and applied.** The chapter's own conclusion about this position is
that there is no threat, so a reader who ran the procedure correctly had to
either invent one or type a non-answer into a field whose label presupposed one.
The field is now labelled: "Your opponent's strongest forcing reply — and
whether it is actually a threat. *Nothing here is a threat* is a complete
answer." That is steps 2 and 3 in one prompt, and it makes "it isn't one" a
first-class answer at the exact moment the reader commits.

### F-P4 — the ordering was justified by a position authored to justify it

**Accepted and applied.** The circularity is real: the third worked position was
built to make step 5's subordination look necessary and was then cited as the
reason for it. The chapter labelled it constructed at its point of use but not
in the paragraph where a reader decides whether to adopt the procedure. The
review's proposed clause is taken almost verbatim, with the `[Inferred: …]` tag
extended to name what a constructed position can and cannot show: that the
ordering matters somewhere, not how often it matters.

### F-P5 — "no player played this" is true of the corpus, not of chess

**Accepted and applied**, in both places. `chapter.html` now says "No game in
this book's sample reaches it", and the sources list says "Not derived from any
row of the dataset or any game in this book's corpus… Positions like it occur in
ordinary play; the claim here is only that no sampled game reaches this one."
The opening is still not named — the review found that choice honest at the
point of use, and `contract.md` §2 requires it.

The review's framing is worth keeping: this is the *inverse* of F-O1's error —
the same discipline about what a sample can carry, applied in the other
direction.

### F-V1 — the human-review claim was cited to a source that cannot support it

**Accepted and applied.** A PGN cannot evidence that a human reviewer read it,
and the analyzer's `valueLost: 3` lives in the generated analysis artifact, not
in the PGN either. Both halves were cited to `src-durge2025-allgames-10818`
because there was no registered id for either fact.

Two `derived` records registered in `content/sources/sources.json`, both with
the POLICIES §8 conditional fields:

- `src-analysis-corpus-results` — `analysis/corpus-analysis-results.json`. Also
  now carries the 199-unplayed-forcing-options figure and the 15-of-25 material
  events counts, which were cited to the dataset for the same reason.
- `src-audit-accepted-2026-08-06` — `analysis/AUDIT.md` and
  `analysis/audit-status.json`. This is the only source in the registry that can
  evidence a statement about a human having read something.

`metadata.json`'s `provenance` grows to thirteen and remains an exact match for
what is cited inline.

### F-V2 — a claim about all eight games was cited to one game

**Accepted and applied.** The sentence is now split: the two sample-level counts
("both players castled in three", "Black never castled in five of the eight")
cite `src-durge2025-dataset`, and `src-durge2025-allgames-27373` stays on the
`durge-1000-1200-a` clause it actually supports. This matches the pattern the
chapter already used correctly thirty lines earlier.

### F-V3 — every position record was `claimType: observed`, including constructed ones

**Accepted and applied**, structurally. Each record now carries `claimBasis`,
either `enumerated-from-observed-position` or
`enumerated-from-constructed-position`. `claimType` stays `observed` because
POLICIES §7 defines exactly four values and inventing a fifth is above this
chapter's authority — that is F-D5, recorded in `POLICIES.md` §7 with the
recommended fix.

### F-V4 — 37 of 38 label tags wrap across a newline

**Accepted.** No change to the chapter: all 38 tags are correct, and the defect
is in a checker that does not exist yet. `POLICIES.md` §7 now requires the
future checker to normalise runs of whitespace inside the brackets before
matching. The chapter's convention — one element carrying both the visible label
and the machine-readable id — is also recorded there as the recommended pattern,
since the review found all 38 agreed with zero drift.

### Not a finding — the fourth boundary the review said would be the most honest thing to add

**Accepted and added.** The review recorded, outside its numbered findings, that
a fourth boundary is implied by F-C1 and F-C2 together: *step 2 is only as good
as your forcing-move enumeration, and enumerating forcing moves is a skill the
procedure does not teach.* It noted the chapter's own step-2 enumeration was
incomplete, which is evidence the boundary is real.

It is now boundary 3, and it names its own evidence:

> This chapter's own first worked position under-enumerated it, listing only the
> checks and captures and leaving out `Ne6`, until an independent review caught
> it.

A chapter that prints its own defect as a boundary condition is doing what the
`boundary-and-counterexample` section is for.

### What the review said must not be "fixed"

Recorded so a later pass does not undo it. §1.1's twenty-five re-derived
correct claims were left alone. §2.6's list — the un-refuted alternative A,
step 0's self-checkable trigger, the predeclared procedural success criterion,
the counterexample against the chapter, and worked position 2's methodological
aside — was left alone, and the revision was checked against it: none of the
edits above touches any of those paragraphs except to remove a clock phrase from
the exercise's justification.

---

## Repository findings

Dispositioned here; written up with a recommendation each in
[PILOT-FINDINGS.md](PILOT-FINDINGS.md).

| # | Sev | Disposition |
|---|---|---|
| F-D1 | High | **Accepted and fixed** — chapter page generator |
| F-D4 | High | **Accepted**; wording reconciled, chapter no longer relies on the exemption; checker change recommended, not made |
| F-D2 | Med | **Accepted and fixed** — footer derived from metadata, one source of truth |
| F-D3 | Med | **Accepted and fixed** — `advice` framed by the generator |
| F-D5 | Med | **Accepted; recorded not fixed** — changing POLICIES §7's label vocabulary is above one chapter's authority. Structured half applied (F-V3) |
| F-D6 | Med | **Accepted and fixed** — both halves |
| F-D7 | Low | **Accepted; rule stated, not implemented** — nothing in the tree violates it now |
| F-D8 | Low | **Out of scope** — the PRD forbids re-opening the accepted audit. Recorded so it is not lost |

---

## Acceptance brief

> **The Epic's completion question.** Does this chapter turn "learn openings"
> into a decision the reader can actually make at the board, using only evidence
> the repository can trace — and does it stay honest about what the eight-game
> sample cannot show?

**On the first clause: yes**, and the review reached the same verdict before the
revision. The decision is stated as a decision, met at a real position the
reader must commit to, and answered by a five-step procedure whose every step
needs only the position and the rules — no engine, no notes, no memory of the
line. The reader who finishes has something to do on the move after memory ends
and can tell whether they did it. The chapter's contribution is a single
distinction — a forcing move that exists is not thereby a threat — and it is
demonstrated four times, twice from a real game, once from a constructed
position labelled as constructed, and once by the chapter catching its own
procedure out.

**On the second clause: yes now; it was "yes for evidence, no for prose"
before.** The review's verdict was that the chapter was scrupulous where it was
counting and undisciplined where it was asserting: it said "most players ship
the table with no miss path" and "this is the step people skip" — population
claims with no label and no evidence — and told the reader the procedure fits in
a 10+0 game, 440 lines before printing the non-claim forbidding that exact
sentence. Eleven sentences. All eleven are gone, and none of them was carrying
anything the chapter needed.

What remains is traceable. Every count states its denominator and its
eight-game scope. Every `Observed` tag now points at a source that can contain
the fact it is cited for — which took registering two new sources, because the
repository had no registered way to cite its own generated analysis or its own
accepted audit. Both constructed positions are labelled constructed at the point
of use, and the one place the chapter used a constructed position as
*motivation* rather than *illustration* now says so.

**The chapter is honest about the sample in the places where honesty costs it.**
It prints a counterexample against its own procedure (a seven-ply game its
procedure would not have played and White won anyway). It refuses to say which
of the two moves its procedure produces is better, because it has no engine. It
says the exercise cannot show the procedure helps. It states four boundaries,
one of which is its own reviewed defect. And the exercise's success criterion is
procedural and predeclared — "a game you lost with three lines written is a
pass; a game you won without them is not" — which is the correct answer to
FR-10, arrived at by design rather than by avoidance.

**What the pilot cannot claim.** `npm test` passing establishes mechanical and
evidentiary properties only: legal positions, resolving citations, structural
order, no rating promise, no drift. It does not establish that the chapter is
good chess pedagogy or that the procedure helps anyone. The chapter says so
itself, and `STATUS.md` says so. That judgement is the open human gate, and it
is the one thing no agent in this pipeline may close.
