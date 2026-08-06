# Adversarial review — `learn-openings`

Task 3 of [EPIC-02-PILOT-LEARN-OPENINGS.md](../../../EPIC-02-PILOT-LEARN-OPENINGS.md).
Produced by a fresh, review-only execution. This file and `metadata.json`'s
`status` field are the only things this task wrote; `chapter.html`,
`contract.md`, `positions.json` and `content/sources/sources.json` are
untouched (`git diff --stat` at the end of this file).

## 0. Method

Nothing below was accepted from the chapter, the contract, or the checkers on
trust. Specifically:

1. **Every chess statement in `chapter.html` was re-derived**, not
   spot-checked, with `chess.js` 1.4.0 from the committed FENs and from the
   committed PGNs under `data/fixtures/corpus/games/` — replaying each game
   from move one rather than reading `analysis/corpus-analysis-results.json`.
   Contract §16 item 2 asked for exactly this, and §15's A-6 is the reason:
   a false claim survived Task 1's own verification pass.
2. **Every count** ("eight games", "four plies", "199", "25", "15 of 25",
   "11 of 17", "24 legal moves", "29 legal moves") was recomputed from the
   PGNs and from `bandSummary`.
3. **Provenance was reconciled by hand** — every `data-source` attribute
   extracted from `chapter.html` with a regex over the raw file, then
   compared against `metadata.json`'s `provenance` and against
   `content/sources/sources.json` — rather than trusting
   `checks/chapter-structure.js` (§3 below).
4. **The checkers were probed, not assumed.** Where a gate is claimed to
   catch something, this review made it fail (F-D4).
5. `npm test` was run once at review start: **225/225 pass**, drift guards
   clean, worktree clean.

Findings are numbered `F-<area><n>`. Severity: **High** (a reader is told
something false, or a stated non-claim is violated), **Medium** (a claim
overreaches its evidence, or a mechanism does not do what the text says),
**Low** (precision, wording, forward risk). Contract/checker/scaffold defects
are in §8 and are diagnostic output, not chapter failures.

**Headline.** The chess in this chapter is unusually accurate: 21 of the 25
independently checkable factual claims re-derived exactly, including four
exhaustive negative claims that are the easiest kind to get wrong (§1.1).
The chapter fails hardest where it is *writing*, not where it is *counting* —
the clock language (F-O2) and the population language (F-O1) both violate
non-claims the chapter itself prints two sections later, and two chess
statements (F-C1, F-C2) contradict the chapter's own procedure.

---

## 1. Chess reasoning

### 1.1 What was verified and is correct

Recorded so the revision task knows what it must not "fix". Every item below
was re-derived and matches the chapter exactly.

| Claim | Location | Verdict |
|---|---|---|
| Hold FEN is reached by 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Ng5 | l.178-184 | exact, incl. halfmove clock `1` and fullmove `4` |
| Black is a pawn up, eight pawns to seven, extra pawn on d4 | l.188-189 | correct |
| Black has exactly one legal capture, `Qxg5` | l.231 | correct — 30 legal moves, one capture |
| Black has exactly one legal check, `Bb4+` | l.234 | correct |
| White has **no** legal check at all | l.237 | correct |
| White's only captures are `Nxf7`, `Nxh7`, `Qxd4` | l.238 | correct *as captures* — but see **F-C2** |
| `Ng5` is defended by exactly one piece, `Bc1` | l.241-242 | correct |
| 5.Nxf7 Kxf7: nothing recaptures on f7 | l.358-359 | correct |
| `Nxh7` answered by `Rxh7`; `Qxd4` by `Nxd4` | l.362-363 | correct |
| `positions.json` `learn-openings-hold.legalMoves` is the complete 30-move list | positions.json l.8-12 | exact set match |
| 4...Qxg5 5.Bxg5 wins Q for N; Black has no recapture on g5 | l.413-416 | correct; FEN exact |
| After 4...h6 White still has no legal check | l.389-390 | correct |
| After 4...f6 `Qh5+` is legal | l.390-391 | correct |
| Constructed pos. 3 FEN from 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 | l.455-457 | exact |
| After 4...Be7 5.Nxf7: Black not in check, **29** legal moves, **none** captures on f7, `Kxf7` illegal (Bc4) | l.467-470 | all four exact |
| After **every one** of those 29 replies White still has `Nxd8` or `Nxh8` | l.470-473 | exhaustively verified — 29/29 |
| `durge-400-599-a` is 1.e4 a5 2.Qh5 Ra6 3.Bc4 Rc6 4.Qxf7#, seven plies | l.512-513 | exact |
| After 3.Bc4 Black had **24** legal moves | l.526 | correct (f7 is pinned; f6/f5 illegal) |
| Exactly **eight** stop `Qxf7#`: `Nh6 Re6 Rf6 Rg6 d5 d6 e6 g6`; 3...Rc6 is not one | l.526-531 | exhaustively verified — set matches exactly |
| Longest shared opening is four plies, `durge-400-599-b` / `durge-800-999-a`, 1.e4 e5 2.Nf3 Nc6 | l.61-64 | correct |
| Four of the eight share only their first move | l.63-64 | correct (1000-1200-a, 400-599-a, 600-799-b, 800-999-b) |
| Both players castled in three; `durge-1000-1200-a` W ply 7, B ply 10; Black never castled in five | l.90-95 | all correct |
| `durge-800-999-a`: Black king to f8 ply 10, never castled, 120 plies | l.96-98 | correct |
| 199 `forcingOptionsUnplayed` entries; 9/60/66/64 by band | l.436-438 | correct (199 ply-entries; note: 446 individual alternatives) |
| 25 material events; 15 recaptured next ply; 17 typed `immediate-capture`, 11 of those recaptured | l.554-559 | all four correct |
| `durge-800-999-b` ply 10 `Bxg3` valueLost 3, 6.hxg3 recaptures at ply 11 | l.558-560 | correct |
| `durge-600-799-b` ply 4 `dxc4` against White, not recaptured next ply (5.Nc3), regained ply 15 `Qxc4` | l.562-565 | correct |
| No game carries `%clk`; all eight are TimeControl `600` (10+0) | l.550-552, l.177 | correct |
| `durge-400-599-b` continued 4...f6 5.Nf7 (empty square) Kxf7 | l.399-402 | correct |

The four **exhaustive negative** claims contract §16 flagged as most likely to
be wrong — "no legal check", "no capture on f7", "none of 29 replies", "not
one of the eight" — are all correct. That is the strongest single thing in
this chapter.

### 1.2 F-C1 — **High.** "That is the test failing, in one move, for free" is refuted by the chapter's own method

`chapter.html` l.310-314 (step 5, the pawn test):

> The pawn test is concrete, not a feeling. In the hold position, 4...Nf6
> develops a piece and is met by 5.e5, which attacks the knight
> `[Observed: src-durge2025-allgames-10818]`. That is the test failing, in one
> move, **for free**.

Re-derived from the hold FEN: after 4...Nf6 5.e5, **e5 is defended by no white
piece and is attacked by the knight on c6**, and Black's only legal capture in
that position is `Nxe5`. So 5.e5 does not attack the knight for free; it
attacks the knight and loses a pawn to the chapter's own step-4 sentence ("I
take, and then… I am a pawn up", finished in one ply).

This is not a nitpick. Step 5 is the chapter's fallback move and the pawn test
is the only concrete content in it. The one worked instance the chapter gives
is a case where step 3, applied to White's 5.e5, says *this attack is not a
threat* — the identical lesson steps 2-3 exist to teach. As written, the
chapter demonstrates its fallback rule by having it reject a move that its own
central rule would have kept.

**Proposed correction.** Either (a) drop "for free" and state what is checkable
— "5.e5 attacks the knight; whether that attack is worth anything is exactly
what step 3 makes you count, and here 5...Nxe5 is legal and e5 is undefended
`[Observed: …]`" — which turns the defect into a second illustration of the
chapter's thesis; or (b) replace the example with a position where the
attacking pawn is genuinely safe. (a) is stronger and cheaper.

### 1.3 F-C2 — **High.** Worked position 1's step-2 enumeration is incomplete under the chapter's own definition of "forcing", and is labelled `Observed`

Step 2 defines forcing (l.283-285, and contract §15 A-1 which deliberately
widened it):

> Forcing means a check, a capture, **or an attack on one of your pieces by
> something worth less than it** — a pawn hitting a knight, a knight hitting a
> queen.

Worked position 1 then asserts (l.348-350):

> **Step 2.** White's forcing moves are `Nxf7`, `Nxh7` and `Qxd4`; there are no
> checks `[Observed: src-durge2025-allgames-10818]`.

Re-derived: in the hold position **`Ne6` attacks the black queen on d8 with a
knight** — a knight hitting a queen, the chapter's own second example of the
third clause. It is not a check and not a capture, so it is absent from the
list, but it *is* forcing by the definition three sections earlier. (`Ne6`
loses a piece to `dxe6`/`fxe6`, which is precisely what step 3 is for — so
including it strengthens the section rather than weakening it.)

The mislabel is the sharper problem. `positions.json`'s own note for this
record is correctly qualified — "White's only **capture-or-check** replies are
`Nxf7`, `Nxh7` and `Qxd4`" — and the hold's hidden analysis is also correctly
qualified ("White has no legal check at all, and White's only **captures**
are…", l.237-238). Only the worked-positions prose drops the qualifier,
promotes a capture-and-check enumeration to a *forcing-move* enumeration, and
stamps it `[Observed]`. The data record does not support the sentence it is
cited for.

This is also the un-propagated half of contract §15's amendment A-1: A-1
widened the definition in §4 but nobody re-ran §6.1's enumeration against the
wider definition.

**Proposed correction.** Either restore the qualifier — "White's checks and
captures are: none, and `Nxf7`, `Nxh7`, `Qxd4`" — and add one sentence naming
`Ne6` as the third-clause case with its refutation; or state the full forcing
list. Do not leave an `[Observed]` tag on a set that the cited record does not
contain.

### 1.4 F-C3 — **Medium.** `5.Nxf7` is not a legal capture in the `4...f6` branch

l.376-379:

> Under step 2's definition, `h6` and `f6` are forcing too … and if White
> answers **5.Nxf7** anyway, 5...Kxf7 still just wins a piece.

The sentence covers both branches, but after 4...f6 the f7 pawn is gone, so
`Nxf7` is not legal — the move is `Nf7`, to an empty square. The chapter knows
this and says so 20 lines later (l.400-401: "White played 5.Nf7 anyway — to the
empty square, capturing nothing"), and `analysis/AUDIT.md` §2 turns on exactly
this distinction. Writing `Nxf7` here contradicts both.

**Proposed correction.** "…and if White plays the knight to f7 anyway — 5.Nxf7
after 4...h6, 5.Nf7 after 4...f6 — 5...Kxf7 still just wins a piece."

### 1.5 F-C4 — **Medium.** "One bishop different" / "one piece changed" is false, and misdescribes a black pawn as white

Three places say the constructed position differs from the hold position by one
piece:

- l.446 heading: "The same sortie, **one bishop different** (constructed)"
- l.458-459: "This is the hold position's knight sortie with **one piece
  changed: a white bishop on c4 instead of a white pawn on d4**."
- `positions.json` l.36 prompt: "The same knight sortie as the hold position,
  one bishop different."

Comparing the two committed FENs square by square, **seven squares differ**:

| Square | Hold | Constructed |
|---|---|---|
| c4 | empty | white bishop |
| f1 | white bishop | empty |
| d2 | empty | white pawn |
| d4 | **black** pawn | empty |
| e5 | empty | black pawn |
| g8 | black knight | empty |
| f6 | empty | black knight |

Two separate errors. (i) The pawn on d4 in the hold position is **Black's** —
it got there by 3...exd4 — so "a white pawn on d4" is wrong about the position
the whole chapter is built on. (ii) Black's kingside knight is developed to f6
in the constructed position and on g8 in the hold, and Black is a pawn up in
one and level in the other; a reader who does the comparison the chapter
explicitly invites ("Put the two positions side by side", l.475) will find four
differences it did not mention and may reasonably stop trusting the pairing.

The *argument* survives — `Kxf7`'s legality really does turn on the c4 bishop
alone, and that is verified (§1.1). Only the description is wrong.

**Proposed correction.** "This is the same knight sortie with a white bishop
added on c4. Black's pieces stand differently too — the knight is developed to
f6 and Black is not a pawn up — but only one of those differences matters here,
and it is the bishop: it is the second attacker on f7."

### 1.6 F-C5 — **Low.** Boundary 2 names the wrong step

l.499-501:

> **The position is already decided by force.** If a mate or a
> material-winning sequence is on the board, **step 2** collapses into "play
> it" and step 5 never happens.

Step 2 is about the *opponent's* forcing reply; playing your own winning
sequence is **step 4**. As written the boundary tells the reader to play their
opponent's move.

**Proposed correction.** Replace "step 2" with "step 4".

---

## 2. Pedagogy

### 2.1 F-P1 — **Medium.** The `hidden` attribute on the hold's analysis protects nothing: every fact it hides is printed in full, unhidden, two sections later

Contract finding F-7 says the section order does not hold anything back and
only the `hidden` attribute does. Re-checked, that is too generous. The hidden
block at l.224-256 contains exactly four facts, and **all four are restated in
visible prose** in `worked-positions`:

| Hidden fact (l.231-244) | Printed unhidden at |
|---|---|
| Black's only legal capture is `Qxg5` | l.413 ("`Qxg5` is Black's only legal capture") |
| Black's only legal check is `Bb4+` | l.373-374 ("`Bb4+` is the only check") |
| White has no check; only captures `Nxf7`, `Nxh7`, `Qxd4` | l.348-350 |
| `Ng5` is defended by exactly one piece, `Bc1` | l.427-429 |

So the mechanism EPIC constraint 8 requires — reuse of `tools/build-site.js`'s
`hidden` pattern — is present in markup and inert in effect. The chapter is
honest about this at l.252-255 ("The section order guarantees you meet the hold
first; it cannot stop you scrolling"), which is the right instinct, but the
`<noscript>` block at l.217-222 is not: it tells the reader "the hold cannot be
bypassed without it", which is false in the strong sense the sentence implies.
(It is also false in a second way — see F-D1: on the only rendering that exists
today the hold cannot be *completed* at all.)

**Proposed correction.** Two options, and the revision task should pick one
deliberately rather than adjusting the prose. (a) Accept that the hold is an
honour system and say so in the `<noscript>` block — "the hold is a commitment
device, not a lock; everything below is readable". (b) Choose a *different*
position for the hold from the one worked position 1 analyses, so the hidden
block has something to hold. (b) costs a position and buys a real mechanism;
the pilot should record which it chose and why.

### 2.2 F-P2 — **Medium.** The `decision` section links the reader directly into `worked-positions`, past the hold

l.144-145, inside alternative B, two sections *before* the hold:

> `<a href="#constructed-contrast">the third worked position</a> below is one
> where a perfectly sensible developing move loses material…`

`#constructed-contrast` is the `id` of the h3 at l.446, inside
`worked-positions`. CONSTITUTION.md §4 argues at length that ordering and
"the hold precedes revealed analysis" are the same check and that "there is no
separate, weaker path". A live in-document jump from section 3 to section 6 is
that weaker path, added by hand, in the section the checker is least able to
police. No checker can see it: `checks/html-links.js` only walks `site/`, and
even if it walked `content/chapters/` it would find the anchor *resolves*,
which is the wrong question.

**Proposed correction.** Make the reference textual, not navigable — "the third
worked position below" with no `href` — and record in §8 that anchor links
across the hold boundary are a structural defect no current checker can catch.

### 2.3 F-P3 — **Low-Medium.** The hold form requires an answer to a question the position does not have

l.202-205 makes "Your opponent's most important reply or threat" a `required`
field. The chapter's own conclusion about this position (l.367-368) is that
**there is no threat**: "So there is nothing to answer." A reader who runs the
procedure correctly and concludes "nothing — `Nxf7` loses to `Kxf7`" must
either type that into a field whose label presupposes a threat, or invent one
to get past the form.

The form is inherited verbatim from `tools/build-site.js`'s generic
per-position hold, where the wording is neutral. In a chapter whose entire
thesis is "a forcing move that exists is not a threat", the wording works
against the lesson at the exact moment the reader is committing.

**Proposed correction.** Relabel the field "Your opponent's strongest forcing
reply — and whether it is actually a threat", which is step 2 and step 3 in one
prompt and makes "it isn't one" a first-class answer. Also record in §8 that
the chapter cannot vary the generated hold form's wording without hand-writing
it, because nothing generates a chapter page (F-D1).

### 2.4 F-P4 — **Medium.** The procedure's step ordering is justified by a position authored to justify it, and the justification does not say so

l.318-322:

> **Where the ordering comes from.** Steps 2 and 3 come before step 5 because
> of the third worked position, where a sensible developing move loses material
> to something already on the board.

The third worked position is **constructed**. The chapter says so clearly at
its point of use (l.448-453) and admits the honest reason — "It was authored to
exercise a branch of the procedure that no game in the eight-game sample
illustrates". But the design-justification paragraph, which is where a reader
decides whether to adopt the procedure, silently uses it as if it were
evidence, and the paragraph's `[Hypothesis: …]` tag (l.327-329) covers only
*whether running the procedure helps*, not *whether the ordering is motivated*.

The circularity is real: the position was built to make step 5's subordination
look necessary, and is then cited as the reason for it. That is legitimate as
*illustration* and not as *motivation*, and the chapter does not mark which it
is doing.

**Proposed correction.** One clause: "…because of the third worked position —
which is constructed, and which was authored for this purpose precisely because
no game in the eight-game sample shows a calm developing move refuted this way
`[Inferred: from the Observed absence of such a position in the eight sampled
games]`." That is a stronger chapter, not a weaker one: it tells the reader
exactly how much weight the ordering carries.

### 2.5 F-P5 — **Low.** "Drawn from no game and no dataset row" is true of this repository and false about chess

Contract §16 item 3 asks whether declining to name the opening is honest or
coy. Verdict: **honest at the point of use, overreaching in the source record.**

`chapter.html` l.483-486 says the chapter "does not name the opening it comes
from. The point is not the trap." That is a defensible editorial choice and it
is consistent with the chapter's brief — this is a chapter about the move after
memory ends, and naming a line would hand the reader exactly the theory the
chapter says will not save them.

But `content/sources/sources.json`'s record for
`src-constructed-learn-openings-threat-first` says the position is "Drawn from
no game and no dataset row", and `chapter.html` l.448-449 says "**No player
played this.**" The position after 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 is one of
the most-played positions in beginner chess, and 4...Be7 is a known move in it.
Both statements are true of *this repository's corpus* and read as claims about
the world.

**Proposed correction.** Scope both to the corpus: "No game in this book's
sample reaches it" (chapter) and "Not derived from any row of the Durge dataset
or any game in this book's corpus; authored to exercise a procedure branch"
(source record `notes`). Do not name the opening. Note this is the *inverse*
of the sample-scoping error in F-O1 — the same discipline, applied in the other
direction.

### 2.6 What works, pedagogically

Recorded because a revision could easily destroy it:

- **The decision is a real decision.** Four alternatives, three of them
  argued before being disagreed with, one (A) explicitly left un-refuted
  because the evidence does not refute it (l.134-136). That last move is rare
  and it is the single most credible paragraph in the chapter.
- **The procedure is performable from the board alone.** Every step needs only
  the position and the rules. Step 0's trigger ("you cannot say *why* your next
  move is the move") is the right trigger and is checkable by the reader
  against themselves, not attributed to anyone else.
- **The exercise pre-commits its own success criterion** (l.589-595) and
  measures *performance of the procedure*, not results: "A game you lost with
  three lines written is a pass; a game you won without them is not." This is
  the correct answer to the rating-promise constraint, arrived at by design
  rather than by avoidance.
- **The counterexample is against the chapter** (l.510-523) and is not
  explained away.
- **Worked position 2's methodological aside** (l.433-444) is the chapter
  disarming its own strongest available statistic. It is the best single
  paragraph in the file.

---

## 3. Provenance — inspected by hand, not trusted to the checker

### 3.1 The superset property holds (verified independently)

Required by CONSTITUTION.md §5, EPIC constraint 2, PRD FR-4. Verified by
extracting every `data-source` attribute from the raw file with a regex over
all quoting forms and set-comparing against `metadata.json` and
`content/sources/sources.json`:

- **11 distinct live `src-…` ids** cited inline in `chapter.html`.
- **11 ids** in `metadata.json`'s `provenance`.
- Ids in `provenance` but not cited inline: **none**.
- Ids cited inline but missing from `provenance`: **none**.
- Ids in `provenance` not resolving in `content/sources/sources.json`:
  **none**.
- Registry ids not used by this chapter: **none** (the registry is exactly
  this chapter's eleven).

So `provenance` is a superset, and in fact an exact equality. This was
confirmed without reference to `checks/chapter-structure.js`'s verdict.

A twelfth id, `src-x`, does appear in a `data-source` attribute in the file and
does **not** resolve. It is inside the HTML comment at l.1-21, and the checker
cannot see it — see **F-D4**, where this review made the checker fail to catch
an unregistered id.

Cross-check of the *visible* POLICIES §7 label against the *machine-readable*
`data-source` on the same element — the convention the file documents at
l.7-15 — across all **38** `<cite class="claim">` tags: **38/38 agree**, zero
drift. The convention works and should be lifted into CONSTITUTION.md as the
recommended pattern.

### 3.2 F-V1 — **Medium.** The human-review claim is cited to a source that cannot support it

l.402-405:

> The corpus analyzer records that ply as an immediate capture worth three,
> attributed to White, and **a named human reviewer checked that sequence move
> by move and accepted the description**
> `[Observed: src-durge2025-allgames-10818]`.

`src-durge2025-allgames-10818` is a `derived` record of an anonymised PGN. A
PGN cannot evidence that a human reviewer read it. The claim is *true* — it is
`analysis/AUDIT.md` §2 and §5, and `analysis/audit-status.json` — but neither
file is a registered source, so the chapter had no id to cite and reached for
the nearest one.

The first half of the same sentence ("the analyzer records that ply as an
immediate capture worth three, attributed to White") has the same problem: that
fact lives in `analysis/corpus-analysis-results.json`
(`primarySampleGames[id="durge-400-599-b"].materialEvents[ply=10]`,
`valueLost: 3`, `attributedTo: "white"` — re-derived, correct), not in the PGN.

**Proposed correction.** Register two `derived` source records —
`src-analysis-corpus-results` and `src-audit-accepted-2026-08-06` (with
`transformation` and `retrieved_date` per POLICIES §8) — and cite them here.
This is the one place where the chapter's citation is not merely imprecise but
points at a document that cannot contain the fact. See also **F-D5**: the
chapter is one of several places that needs to cite the repository's own
generated analysis and has no registered way to.

### 3.3 F-V2 — **Medium.** A claim about all eight games is cited to one game

l.90-96:

> In these same eight games, both players castled in three; in one of those,
> `durge-1000-1200-a`, both castled inside the first ten plies, White on ply 7
> and Black on ply 10; and Black never castled at all in five of the eight
> `[Observed: src-durge2025-allgames-27373]`.

All three counts are correct (§1.1). But `src-durge2025-allgames-27373` is
`durge-1000-1200-a` alone. It supports the middle clause and neither of the
outer two. The chapter gets this right 30 lines earlier, where the divergence
claim cites the dataset record *plus* all eight game records (l.64-82) — so the
correct pattern exists in the same file.

**Proposed correction.** Cite `src-durge2025-dataset` for the two sample-level
counts and keep `src-durge2025-allgames-27373` on the `durge-1000-1200-a`
clause, matching l.64-82.

### 3.4 F-V3 — **Low.** All five position records name a source; none names its label's basis

Every record in `positions.json` carries `"claimType": "observed"`, including
the two constructed ones. Under POLICIES §7's structured-data form that is
syntactically valid (`source` is present and resolves). But
`learn-openings-refuted-capture` and both constructed records are `observed`
against a `constructed` source — i.e. "observed by legal-move enumeration in a
position somebody authored". The records' `notes` fields say exactly this, at
length and well. The `claimType` field does not, and a machine reading only the
structured fields cannot tell a real-game observation from an authored one.
See **F-D5**.

### 3.5 F-V4 — **Low, forward risk.** 37 of 38 label tags wrap across a newline

POLICIES §7 fixes the prose syntax as a literal bracketed tag and says a
checker must "match it literally". In `chapter.html`, 37 of the 38 `<cite>`
tags render as `[Observed:\n    src-…]` because of HTML source wrapping. Every
one is correct; a literal-matching checker (the one F-5 says is missing) will
reject all 37 unless it normalises whitespace inside the brackets first.

**Proposed correction.** Record in POLICIES §7 that the checker must normalise
runs of whitespace inside the tag before matching. Costs one sentence now;
costs a reflow of every chapter later.

---

## 4. Overclaiming — the five substantive traps, tested explicitly

The Epic names five traps. Each was tested against the whole file, not sampled.

### 4.1 Trap 1 — population-level overreach past the eight-game sample

**Result: FAILS on unlabelled prose claims; PASSES on every counted claim.**

Every *number* in the chapter is scoped and carries its denominator — "in the
eight games of this book's sample", "three of the eight", "five of the eight",
"15 of the 25", "199 … across the eight sampled games". l.84-87 and the entire
first bullet of "What this chapter does not claim" (l.697-701) are exemplary,
and l.84 ("Eight games is eight games") is the right sentence in the right
place. Contract N-1 is satisfied wherever the chapter is counting.

It is violated wherever the chapter is *asserting*:

#### F-O1 — **High.** Six unlabelled claims about players in general

| Line | Text | Problem |
|---|---|---|
| 54-56 | "most players **ship the table with no miss path at all**" | A frequency claim about the whole player population. No label, no source, no evidence in the corpus or anywhere else in the repository. This is N-1's exact prohibition. |
| 291-292 | "This is **the step people skip**" | Claim about what players in general do. Also brushes N-7 (nothing about what a player saw, knew, or intended). |
| 621-622 | "This is step 3, and it is **the half people skip**" | Same claim, restated. |
| 152-153 | "the counting is exactly **what gets skipped** when you are out of book and short of ideas" | Same claim inside alternative C's rebuttal, so a *rebuttal* rests on it. |
| 141-142 | "This is the strongest of the three alternatives, and **it is right most of the time**" | A frequency claim about chess positions, unlabelled and unsupported; also close to N-5 (no move-quality verdict) since "right" is an evaluation. |
| 28 | "It is the first advice **almost everyone gets**" | Mildest of the six; still a population claim with no label. |

The pattern is worth naming for the pilot: **the chapter's discipline is
attached to its numbers, not to its sentences.** Every claim that arrived with
a count got scoped; every claim that arrived as rhetoric did not. Both
"most players ship the table with no miss path" and "the step people skip" are
load-bearing — they are why the reader should believe steps 2-3 are worth two
extra questions — and neither has any evidential status at all.

Note also that these claims are the *inverse* of the H2 trap the chapter
handles so well: "people skip the counting" is the same shape of inference as
"an unplayed capture means they missed it", made about readers instead of about
the corpus. The chapter refutes the second in one paragraph (l.433-444) and
commits the first in five places.

**Proposed correction.** Each has an honest form that costs nothing:
- l.54: "…and a lookup table with no miss path is a design most of us never
  finish `[Inferred: from the structure of preparation itself — nothing in
  this book's evidence measures how often players have a fallback]`" — or
  simply address the reader: "and if you have no miss path, you improvise."
- l.291 / l.621: "This is the step **it is easiest to skip**, and skipping it
  is expensive in both directions" — a claim about the step, which the chapter
  can support, not about people, which it cannot.
- l.152: "and counting is what there is no time for when you are out of book
  and short of ideas."
- l.141: "This is the strongest of the three alternatives `[Inferred: it is
  the only one of the three that produces a legal, developing move in every
  position; this book makes no claim about how often it produces a good one]`."
- l.28: "It is usually the first advice you get."

### 4.2 Trap 2 — any clock or time-pressure claim

**Result: FAILS. Five violations, one of them a direct contradiction of the
chapter's own printed non-claim.**

#### F-O2 — **High.** The chapter makes exactly the claim it forbids itself

l.702-706, in "What this chapter does not claim":

> **Nothing about clocks.** No game in the sample carries per-move clock data,
> so no claim about time trouble, rushing, or clock-driven mistakes is
> available from this evidence — **including the claim that this procedure is
> fast enough for any particular time control.**

l.262-264, in the procedure:

> Five steps, plus a trigger. **Each one is performable at the board in a 10+0
> game** with no engine, no notes, and no memory of the line.

That is the forbidden claim, verbatim, 440 lines earlier, unlabelled and
uncited. Contract N-2 states it a third time ("The chapter may not say the
procedure is 'fast enough for blitz' — that is a clock claim") and the Epic
states it a fourth (constraint 4). It is the clearest single contract violation
in the chapter.

Four more, smaller:

| Line | Text | Problem |
|---|---|---|
| 286 | "Naming three is **how you run out of clock**." | Asserts a clock consequence. No clock data exists in the corpus. |
| 480-481 | "which is step 3, and **which takes about ten seconds** once you know it is a step" | A quantified time cost. Nothing in the repository measures how long any step takes. This is the most concrete unsupported number in the chapter. |
| 497-498 | "a five-step routine you are **running badly under time**" | Time-pressure framing inside a boundary condition, so the boundary itself is stated in unavailable terms. |
| 586-587 | "cheap enough that you actually do it **while a clock is running**" | Justifies the exercise's design by a claim about clock feasibility. |

Note what is **not** a violation and must not be "fixed": l.177 ("a 10+0 game in
this book's sample") and the observation that all eight games are TimeControl
`600`. That is a PGN header, directly Observed, and saying so is correct.
The line is between *the games were played at 10+0* (available) and
*the procedure fits in 10+0* (not available).

**Proposed correction.**
- l.262-264: "Five steps, plus a trigger. Each one needs only the position and
  the rules — no engine, no notes, no memory of the line. Whether five steps
  fit in the time you have is not something this book's evidence can tell you:
  no game in the sample carries clock data `[Observed:
  src-durge2025-dataset]`."
- l.286: "Naming three is how you stop deciding and start listing."
- l.480-481: delete "and which takes about ten seconds once you know it is a
  step" outright — there is no honest replacement, and the sentence works
  without it.
- l.497-498: "…a five-step routine you are running badly."
- l.586-587: "cheap enough that you actually do it during the game."

### 4.3 Trap 3 — unplayed-capture-as-oversight reasoning

**Result: PASSES, and does more than pass.**

The chapter does not aggregate `forcingOptionsUnplayed` into an error rate, does
not describe any unplayed move as missed, and confronts the trap head-on. Three
independent checks:

1. **The 199 figure is used to refute the reading, not to support one**
   (l.433-444). The chapter names the number, then supplies a member of the set
   that loses a queen, then states the general rule: "An unplayed capture is a
   candidate, never a verdict." The `[Inferred: …]` tag on that sentence names
   its Observed basis correctly.
2. **The one place the chapter comes closest is fenced.** l.526-538 lists the
   eight moves that would have stopped `Qxf7#` and notes 3...Rc6 is not among
   them — then attaches `[Inferred: from the Observed move list and the wording
   of step 2; **no claim is made about what either player noticed, considered,
   or intended**]`. That fence is correctly placed and correctly worded.
   l.540-545 then withdraws even the weak reading: "It cannot show that the
   procedure would have done better, only that the question the procedure asks
   had a findable answer."
3. **The one arguable case** is l.406-407: "Read alongside step 3, that is a
   player playing the fork the counting had already refuted." This describes
   the move, not the mind, and the next sentence says so explicitly ("The
   chapter says nothing about why, because nothing in a move list can tell you
   why"). Within N-7. No change needed.

`analysis/AUDIT.md`'s own H2 trap (`durge-400-599-b` ply 8, `Qxg5` refuted by
`Bxg5`) is not merely avoided — it is the chapter's second worked position, and
the refutation was independently re-derived here as correct.

### 4.4 Trap 4 — unlabelled constructed positions

**Result: PASSES on labelling. See F-C4 and F-P5 for accuracy problems in the
labelled text, and F-D5 for the scheme's gap.**

Both constructed positions are labelled as constructed **at the point of use**,
not only in the sources section:
- l.418-421: "The variation itself is a **constructed** continuation: nobody
  played it, and it was produced by enumerating legal moves from the position."
- l.448-453: a dedicated `class="constructed-notice"` paragraph, in bold,
  before any analysis: "**Constructed position. No player played this.** … it
  is not evidence about how anybody plays."
- Both carry distinct `src-constructed-…` ids, both registered with
  `kind: constructed`.
- Both `positions.json` records set `"constructed": true` and
  `"exampleType": "constructed"`.
- The sources section flags both again in bold (l.677-684).

Neither is presented as evidence about how learners play. EPIC constraint 6 is
satisfied. The residual problems are that one of the labelled descriptions is
factually wrong (F-C4), one overreaches beyond the corpus (F-P5), and the
label vocabulary cannot express what these records actually are (F-D5).

### 4.5 Trap 5 — implied rating improvement

**Result: PASSES in the chapter; one problem in the generated surface.**

`node checks/rating-promise.js` passes all 11 pages including
`content/chapters/learn-openings/chapter.html`. Read manually for what a
scanner cannot catch — implied promises, second-person outcome claims,
before/after framings — the chapter is clean and in places actively defends the
constraint:

- l.711-715 states the non-claim explicitly and grounds the alternative: "Its
  success criterion is a decision you can make at the board."
- The exercise's criterion (l.589-595) is *procedural* and predeclared, and
  explicitly excludes results and "any number attached to your account".
- l.325-329 refuses the obvious overclaim about the procedure's own value:
  "Those are design reasons — they explain why the steps are in this order,
  **not evidence that running them makes you play better**", with a
  `[Hypothesis: …]` tag naming a falsification method.
- l.596-603 refuses it again for the exercise: "Five games is not a sample, and
  this exercise cannot show that the procedure helps."

The one problem is not in `chapter.html` — see **F-D3**.

---

## 5. Boundary cases

The `boundary-and-counterexample` section is the second-best part of the
chapter. Assessed against CONSTITUTION.md §7's reserved question ("whether the
procedure can actually be performed with information available during a game")
and METAPLAN.md's requirement that the boundary be real:

- **Boundary 1** (still in a known line) is a genuine restriction and correctly
  ties back to step 0's trigger. One clock phrase to remove (F-O2).
- **Boundary 2** (position decided by force) is real but names the wrong step
  (F-C5).
- **Boundary 3** (cannot complete step 2 honestly) is the important one and is
  stated at cost to the chapter: "The procedure does not always produce a move,
  and a chapter that pretended otherwise would be selling you the same kind of
  slogan it started by complaining about." Correct, and it is the boundary a
  weaker chapter would have omitted.
- **The counterexample** (`durge-400-599-a`) is against the chapter's own
  procedure, not a straw alternative, and the chapter states plainly that 2.Qh5
  "is not a move this procedure would produce" and that White won in four
  moves. Re-derived: 4.Qxf7 is mate, and the procedure would indeed not produce
  2.Qh5 under either the old or the amended step definitions. The inference tag
  is correct.

**Not a finding, but the revision task should consider it:** a fourth boundary
is missing and is implied by F-C1 and F-C2 together — *the procedure's step 2
is only as good as your forcing-move enumeration, and enumerating forcing moves
is itself a skill the procedure does not teach.* The chapter's own step-2
enumeration is incomplete (F-C2), which is evidence that this boundary is real.
Adding it would be the most honest thing the revision could do.

---

## 6. Voice and prose

Assessed against CONSTITUTION.md §7's reserved question, "whether
software-development analogies perform real explanatory work".

**They do.** The lookup-table analogy (l.50-57) is the chapter's spine and it
earns its place: it converts "openings are memorised" into "openings are a
cache", which makes "what happens on a miss?" the obvious next question and
makes "learn more theory" visibly the wrong answer ("makes the table bigger…
does not add a miss path", l.111-114). "You are reading a diff" (l.279) does
real work in one clause. Neither analogy is decorative and neither is extended
past its usefulness.

Two notes:

1. **The analogy is where the overreach entered.** The single worst sentence in
   the chapter — "most players ship the table with no miss path at all"
   (F-O1) — is the analogy's own idiom carrying a population claim in on its
   back. "Ship" is engineering vocabulary; "most players" is an evidential
   claim. Worth flagging to the revision task that the fix is not to weaken the
   analogy but to stop it from smuggling.
2. **The chapter is honest in the places where honesty costs it.** l.382-397
   ("two moves, not one … This book has no engine and will not tell you which
   is better"), l.156-162 (alternative D admits it "would not have found the
   move that won one of the eight sampled games"), l.252-255 ("If you have not
   written a move down, the exercise is already spent"). These are the
   paragraphs that make the chapter trustworthy and the revision should protect
   them.

Register is consistent throughout — second person, short sentences, no
exhortation, no motivational close. The chapter ends on a diagnostic
distinction (l.632-635) rather than encouragement, which is the correct ending
for this book.

---

## 7. Contract compliance (CONSTITUTION.md, POLICIES.md, EPIC constraints)

| Requirement | Source | Status |
|---|---|---|
| Ten sections, each once, in order | CONSTITUTION §4 | **Pass** — verified by reading, and `checks/chapter-structure.js` agrees |
| `hold` precedes `worked-positions` and all later sections | EPIC c.8 | **Pass** structurally; see F-P1, F-P2 for what that does and does not buy |
| `hold` reuses the `hidden`-attribute pattern | EPIC c.8, NFR-2 | **Pass** in markup; inert in effect (F-P1) and unreachable as deployed (F-D1) |
| `metadata.json` six required fields, correct shapes | CONSTITUTION §3 | **Pass** |
| `order` omitted | EPIC table | **Pass** |
| `dependencies: []` | EPIC table | **Pass** |
| `id` equals directory name | CONSTITUTION §2 | **Pass** |
| `advice` states the slogan faithfully | EPIC table | **Pass** in `metadata.json`; see F-D3 for how it renders |
| `decision` is a real decision with defensible alternatives | CONSTITUTION §7 | **Pass** — four alternatives, one left un-refuted on the evidence |
| `provenance` ⊇ inline `data-source` ids | CONSTITUTION §5, FR-4 | **Pass** — verified by hand (§3.1) |
| Every `src-…` resolves in the **real** registry | EPIC c.1 | **Pass** for all 11 live ids; one comment-borne id does not (F-D4) |
| Every claim carries a POLICIES §7 label | NFR-3 | **Pass** on form (38 cite tags + 7 Inferred + 3 Hypothesis, all four label strings exact); **fails on coverage** — the F-O1 and F-O2 claims are factual claims carrying no label at all |
| Correct label for the evidence | CONSTITUTION §7 (reserved to review) | **Fails** at F-C2 (`Observed` on a set the source does not contain), F-V1 (`Observed` on a source that cannot contain the fact), F-V2 (sample claim on a single-game id) |
| No rating-improvement promise | FR-10, EPIC c.7 | **Pass** in the chapter (§4.5); see F-D3 |
| Sample scoped, no population claim | EPIC c.3, N-1 | **Fails** — F-O1 |
| No clock claim | EPIC c.4, N-2 | **Fails** — F-O2 |
| No unplayed-capture-as-oversight | EPIC c.5, N-3 | **Pass** (§4.3) |
| Constructed positions labelled | EPIC c.6, N-4 | **Pass** (§4.4) |
| No move-quality verdict / no engine | N-5 | **Pass** — checked every "loses", "wins", "best": each is a material count after a stated sequence. l.141 ("right most of the time") is the one borderline case, folded into F-O1 |
| No two-ply material claim without replay | N-6 | **Pass** — both cited events were replayed, and the replays are correct (§1.1) |
| Nothing about what a player saw or intended | N-7 | **Pass** for sampled players; F-O1's "people skip" claims are the same error aimed at readers |
| Every position legal and machine-checked | NFR-5 | **Pass** — all five FENs re-derived here; but see F-D6, nothing in `verify.sh` re-checks them |
| `npm test` passes | NFR-1, EPIC gate | **Pass** — 225/225, drift guards clean |

### 7.1 Verdict on contract §15's six amendments

Contract §16 item 1 asks whether A-1 and A-2 are corrections or "the prose
bending the contract". Each was re-derived independently.

- **A-1** (forcing redefined from "attack on an undefended piece" to "attack by
  something worth less") — **a correction.** Verified: the g5 knight *is*
  defended, by exactly one piece, so under the old wording the two moves that
  actually address the sortie (`h6`, and the played `f6`) were invisible to the
  procedure in the chapter's own central position. The amendment also makes the
  procedure *harder* — it widens the set the reader must enumerate — which is
  the opposite of prose bending a contract for convenience. **But it was not
  propagated:** F-C2 is the un-updated enumeration it left behind.
- **A-2** (the counting gate pointed at the opponent's move as well as your
  own) — **a correction**, and the right one: the asymmetry it fixes would have
  had the reader spend a move defending against `Nxf7`, which loses on the spot
  to `Kxf7` (re-derived, correct). The caveat is F-P4: this is the chapter's
  central novelty and it now rests on one observed position plus one authored
  one, with no independent evidence that the ordering is right — which the
  chapter's `[Hypothesis: …]` tag covers for *effectiveness* but not for
  *motivation*.
- **A-3** (worked position 1 no longer claims 4...f6 answered a threat) —
  **a correction**, and notably one that makes the chapter *less* flattering to
  the move on record. Verified: `Nxf7` does not win material.
- **A-4** (the exhaustive 29-move statement) — **a correction and a
  strengthening.** Re-verified exhaustively: 29 legal replies, none captures on
  f7, and all 29 leave `Nxd8` or `Nxh8`. Task 1's weaker claim was indeed
  "not quite right".
- **A-5** (positions validated by `tools/chess-rules.js`, not by the gate) —
  **an honest correction of a false claim.** Confirmed independently: pointing
  `checks/chess-legality.js` at the chapter directory fails on `metadata.json`.
  See F-D6.
- **A-6** (`durge-600-799-b`: "never recaptures" → "not on the next ply") —
  **an honest correction of a false claim**, re-derived here: 5.Nc3 does not
  recapture, `Qxc4` lands at ply 15.

**Overall: six corrections, none of them convenient.** Four of the six made the
chapter's job harder or its claims weaker. The conflict of interest contract
§16 flagged did not materialise. The failure mode that *did* materialise is
different and worth recording for the pilot: **an amendment was applied to the
definition and not to the places that used it** (A-1 → F-C2). A single
execution rewriting its own contract mid-draft is at risk of partial
propagation, not of self-serving edits.

### 7.2 Verdict on contract F-10 (the negative the reviewer was asked to confirm)

Contract §16 item 4 asks Task 3 to confirm that the rewritten alternative C
leaks nothing about the hold. **Confirmed, with one qualification.**

Read as a reader who has not seen the hold position, the `decision` section
(l.117-168) reveals about the hold: nothing. Alternative C's rebuttal
(l.148-154) names no position, no move, no piece and no outcome — "'available'
is not 'good'. A forcing move you have not counted through to a material
verdict is just a fast mistake… One of the worked positions below turns on
this." Alternative D says the procedure "would not have found the move that won
one of the eight sampled games", which points at the counterexample game, not
at the hold. Alternative B points at the *third* worked position, which is
constructed and is not the hold position.

The qualification is F-P2: alternative B does not leak the hold's *content*,
but it hands the reader a live hyperlink past the hold, which is a different
way of losing the same thing.

Separately, the hold section itself primes lightly: "a white knight has just
appeared on g5, **pointing at f7**" (l.189-190). That is orientation, not a
leak — the reader still has to find `Nxf7`, decide whether it is a threat, and
commit — but it is the one sentence in the hold that does part of step 1 for
the reader.

---

## 8. Findings about the contract, the checkers, and the scaffold

The pilot's second purpose. These are defects in the repository, not in the
chapter. `contract.md` §13 already records F-1 to F-10; this section confirms
the four that concern Task 3 (F-7, F-8, F-9, F-10 — see §7.2, §2.1, and F-D6),
and adds six the contract does not have.

### F-D1 — **High.** The chapter does not deploy, and six of the eight gates never see it

Confirms and extends `contract.md` F-8. `tools/build-chapters.js` writes only
`site/chapters/index.html` and `site/chapters/status.html`, both generated from
*metadata*. Nothing renders `chapter.html` into `site/`, and neither generated
page links to the chapter body — because there is no page to link to. Verified:
`site/chapters/` contains exactly two files.

Consequences beyond "it is not published", each verified:

| Gate | Default root | Sees `chapter.html`? |
|---|---|---|
| `checks/rating-promise.js` | `site/` **and** `content/chapters/` | **yes** |
| `checks/chapter-structure.js` | `content/chapters/` | **yes** (structure/provenance only) |
| `checks/accessibility.js` | `site/` only | **no** |
| `checks/html-links.js` | `site/` only | **no** |
| `checks/metadata.js` | `site/` only | **no** |
| `checks/chess-legality.js` | fixture dirs | **no** (F-D6) |
| `tools/build-chapters.js --check` drift guard | `site/chapters/` | **no** (metadata only) |

So the pilot chapter's prose — 733 lines, one form, one anchor link, ten
sections of headings — has been through no accessibility check, no link check
and no page-metadata check, and its five positions are outside the legality
gate. The one gate that does reach it scans for a single rhetorical pattern.

PRD success criterion 1 ("The chapter exists, passes every deterministic gate,
and **deploys**") is not met, and cannot be met by any amount of work on the
chapter.

**Proposed correction** (extends contract F-8's): a chapter-page generator
writing `site/chapters/<id>.html` from `content/chapters/<id>/chapter.html`
inside the existing page shell, covered by the existing drift guard, and
`site/` re-run through the accessibility/link/metadata gates so the chapter is
covered by them for free. Additionally — and this is the part contract F-8
misses — `checks/accessibility.js`, `checks/html-links.js` and
`checks/metadata.js` should grow a `--root` flag (three of them already have
`DEFAULT_ROOT` and no override) so a chapter fragment can be checked *before*
a generator exists.

### F-D2 — **Medium.** Every generated page says no chapter has been commissioned, including the page that lists one

`site/chapters/index.html` lists "Learn openings" and then closes with a footer
reading:

> Foundations stage. No chapter has been commissioned.

The string is hardcoded at `tools/build-chapters.js:129` and
`tools/build-site.js:215`, and therefore appears on all ten generated pages
plus `site/about.html`. `site/index.html` l.41-44 says it a second time in body
copy ("This repository is at the Foundations stage. No chapter has been
commissioned"). Every one of these is now false, and they are the first thing a
reader of the deployed site sees.

Nothing catches it: the drift guard compares generated output against committed
output, and both contain the same stale sentence, so they agree.

**Proposed correction.** Derive the footer from the same metadata the page body
already reads — e.g. "N chapters commissioned; none yet accepted" — so the
shared shell cannot contradict the page it wraps. This is a small instance of a
general defect: `tools/build-site.js` and `tools/build-chapters.js` each carry
their own copy of the page shell, so a shared surface has two sources of truth
and no check that they agree.

### F-D3 — **Medium.** The contents page publishes the un-refuted slogan as the chapter's description

CONSTITUTION.md §6.1 renders each chapter's `advice` field as its contents-page
description, with no framing. For this chapter that produces, on
`site/chapters/index.html`:

> **Learn openings**
> Improvement comes from studying openings: learn the right first moves and
> **the rest of the game takes care of itself**.

The `advice` field is correct and faithful (EPIC's table asks for the familiar
slogan). But §6.1's rendering strips the one thing that makes it safe — that
the book is about to disagree with it. On the contents page it reads as the
book's own claim, and "the rest of the game takes care of itself" is an
improvement promise in everything but the word *rating*.

`checks/rating-promise.js` passes the page, correctly — the sentence names no
number. That is the gap: the scanner catches rating promises, and the generated
surface produces an *outcome* promise the book exists to refute.

**Proposed correction.** CONSTITUTION.md §6.1 should render `advice` with a
fixed framing label the generator supplies — `<p class="chapter-advice">The
advice this chapter examines: <q>…</q></p>` — so no chapter can have its
slogan published as its own description. This is a one-line generator change
and it affects every future chapter.

### F-D4 — **High.** `checks/chapter-structure.js` does not see `data-source` ids inside HTML comments, and this chapter contains one

EPIC constraint 1: "Every `src-…` id cited in `chapter.html` via `data-source`
must resolve in the real registry."

`chapter.html` l.12, inside the file's opening comment, documents the citation
convention with a worked example:

```html
<cite class="claim" data-source="src-x">[Observed: src-x]</cite>
```

`src-x` is not in `content/sources/sources.json`. `checks/chapter-structure.js`
passes. That is by design — CONSTITUTION.md §4 says the checker "ignores
tag-shaped examples inside comments" — but §5's rule about `data-source` says
only that "All live `data-source` attributes are inspected", leaving *live*
undefined, while the EPIC's constraint says "every `src-…` id cited in
`chapter.html`" with no exemption.

**Probed, not assumed.** Substituting `src-y` for `src-x` in that comment and
re-running the checker still yields `1/1 chapters valid.` — an unregistered
source id can sit in a `data-source` attribute in a committed chapter and no
gate objects. (The file was restored immediately; `git diff --stat` at the end
of this review confirms it.)

This is not currently harming anything — the example is documentation and is
correct documentation. The risk is that the comment-stripper is now the only
thing standing between a chapter and an unregistered citation, and a future
edit that un-comments an example, or a chapter that puts a real citation inside
a conditional comment or a `<template>`, inherits a silent pass.

**Proposed correction.** Two changes, both cheap: (a) reconcile the wording —
CONSTITUTION.md §5 should say explicitly that citations inside comments,
`<script>`, `<style>` and `<template>` are out of scope, and EPIC-style
constraints should be phrased to match; (b) have the checker *report* (not
fail) comment-borne `src-…` ids that do not resolve, so the exemption is
visible rather than silent. And separately: this chapter's convention comment
should use a placeholder that cannot be mistaken for an id, e.g.
`data-source="src-EXAMPLE"` with a matching registered-example note, or drop
the attribute from the illustration entirely.

### F-D5 — **Medium.** POLICIES §7's four labels cannot express "machine-derived from an authored position", so authored evidence and observed evidence render identically

POLICIES §7 defines `Observed` as "Directly present in a PGN, clock record,
chess rule, or a source that was directly inspected". Legal-move enumeration is
covered ("chess rule"), and POLICIES §1(3) makes a constructed position an
eligible source, so `[Observed: src-constructed-learn-openings-threat-first]`
(l.452, l.472) is *compliant*. It is also indistinguishable, to a reader
skimming labels and to any future checker, from
`[Observed: src-durge2025-allgames-10818]` — a fact about a game two people
actually played.

The chapter compensates in prose, thoroughly and well (§4.4). But the
compensation is entirely editorial, and EPIC constraint 6 — constructed
positions "may never be presented as Observed evidence" — is in literal tension
with a scheme under which the only available label for a legally-enumerated fact
about a constructed position *is* `Observed`. The same gap appears in the
structured form: all five `positions.json` records carry
`"claimType": "observed"`, including the two constructed ones (F-V3).

There is a second, related gap. The chapter needs to cite the repository's own
generated analysis (`analysis/corpus-analysis-results.json`) and its accepted
audit (`analysis/AUDIT.md`, `analysis/audit-status.json`) and has no registered
source for either, which is the direct cause of F-V1. POLICIES §8's `kind`
enumeration has a `derived` value that would fit both.

**Proposed correction.** Either (a) add a fifth label, `Enumerated` — "derived
by exhaustive legal-move enumeration from a stated position; carries the
position's own source id, which may be `constructed`" — or (b) keep four labels
and require that any `Observed` tag whose source record has
`kind: constructed` be rendered `[Observed (constructed): src-…]`, which a
checker can enforce from the registry alone with no natural-language parsing.
(b) is cheaper and mechanically checkable. Separately, register
`analysis/corpus-analysis-results.json` and the accepted audit as `derived`
source records so F-V1's claims have somewhere to point.

This joins `contract.md` F-2 (POLICIES §1 admits no instructional source, so no
`Research-backed` claim is currently possible) as evidence that POLICIES §7's
scheme has not been reconciled with §1's eligible-source list. Both should be
fixed in one pass.

### F-D6 — **Medium.** `positions.json` has no schema, no gate, and a field that means four different things

Confirms `contract.md` F-9 (`checks/chess-legality.js` cannot be aimed at a
chapter directory — re-verified: it scans every `*.json` in
`--positions-dir` and dies on `metadata.json`). Two things F-9 does not say:

**(a) `legalMoves` is used with four incompatible meanings across five
records**, disambiguated only by prose in each record's `notes`:

| Record | What `legalMoves` contains | Entries |
|---|---|---|
| `learn-openings-hold` | the **complete** legal move list | 30 (verified complete) |
| `learn-openings-refuted-capture` | only White's captures **of the queen on g5** | 1 (White has other legal captures, e.g. `Qxd4`) |
| `learn-openings-constructed-same-sortie` | an unexplained **subset** | 6 (Black has 28) |
| `learn-openings-constructed-fork-landed` | an unexplained **subset** | 6 (Black has 29, as the chapter itself says) |
| `learn-openings-mate-was-preventable` | the 8 mate-preventing moves **plus** the played move | 9 (Black has 24) |

Every record's `notes` explains its own convention correctly and every number
in them re-derived as correct — so this is a schema defect, not a data error.
But a gate written against the natural reading ("`legalMoves` is the legal
moves") would fail four of the five records, and a future author copying the
hold record's shape would produce something meaning the opposite.

**(b) Nothing re-checks these positions.** They were validated once, by hand,
by calling `validatePositionsFile()` directly (contract A-5). `verify.sh` does
not re-run it against `content/chapters/*/positions.json`, so an edit to any
FEN would pass all 225 tests silently.

**Proposed correction.** (i) `checks/chess-legality.js` gains a
`--positions-file` flag *or* discovers `content/chapters/*/positions.json` by
name, and `verify.sh` adds that root — this is contract F-9's correction and it
should be taken. (ii) Split the field: `legalMoves` means the complete list and
nothing else; add `subsetOf`/`selectedMoves` with a required `selectionRule`
string for curated lists, so the four meanings become four declared ones.
(iii) Document the record schema in CONSTITUTION.md §2, which currently
reserves the filename and says nothing about its contents.

### F-D7 — **Low.** No checker can see a link that jumps the hold

F-P2's anchor from `decision` into `worked-positions` is invisible to every
gate, and would remain invisible even after F-D1 is fixed:
`checks/html-links.js` verifies that a fragment *resolves*, which is exactly
backwards for this case — a link that jumps the hold is one that resolves.
CONSTITUTION.md §4's claim that there is "no separate, weaker path" to
revealing later sections early is false in a second way beyond contract F-7's:
ordering does not constrain *navigation*.

**Proposed correction.** A cheap, mechanical rule: inside `chapter.html`, an
`<a href="#…">` whose target `id` lives in a section at or after
`worked-positions` may not appear in a section before `hold`. That is
checkable from the same section tokenisation `checks/chapter-structure.js`
already performs, and it belongs in that checker.

### F-D8 — **Low, out of scope to fix.** Two inconsistencies in the accepted Foundations audit, noted because the chapter cites it

Re-opening the accepted audit is explicitly out of scope (PRD, "Out of Scope"),
so these are recorded only so the pilot's diagnostic output is complete and
Task 4 does not have to rediscover them.

1. `analysis/AUDIT.md` §2 asks the reviewer to confirm that "immediate material
   -loss sequence" is "an honest description **without calling it an
   engine-verified blunder**". The §5 sign-off then records: "The reviewer read
   §2, confirmed that `5.Nf7` **is a genuine blunder**". The audit asks for one
   thing and records the other. `chapter.html` correctly declines to repeat
   "blunder" anywhere (N-5), so the chapter is clean; the audit is not
   self-consistent, and a future chapter citing §5 could inherit the word.
2. `analysis/AUDIT.md` §4's H4 verdict cites
   `corpus-analysis-results.json → clock`. That key does not exist in the
   committed artifact (top-level keys are `generatedBy`, `engineUsed`,
   `methods`, `corpusManifest`, `sourcesRegistry`, `sampling`,
   `primarySampleGames`, `bandSummary`, `qualitativeSeedGame`, `limitations`).
   The *substance* is correct — no game carries `%clk`, independently verified
   here against all eight PGNs — but the pointer is dangling, and it is the
   pointer for the constraint the chapter violates most (F-O2).

---

## 9. Summary of findings

Ordered by severity. Each names the file and line and proposes a specific
correction in the section indicated.

| # | Sev | Area | Finding | Where |
|---|---|---|---|---|
| F-O2 | High | Overclaim | Five clock/time claims, one a verbatim contradiction of the chapter's own printed non-claim | l.262-264, 286, 480-481, 497-498, 586-587 vs l.702-706 → §4.2 |
| F-O1 | High | Overclaim | Six unlabelled population claims ("most players", "the step people skip", "right most of the time") | l.28, 54-56, 141-142, 152-153, 291-292, 621-622 → §4.1 |
| F-C1 | High | Chess | "for free" is refuted by the chapter's own method: 5.e5 is undefended and hangs to `Nxe5` | l.310-314 → §1.2 |
| F-C2 | High | Chess | Step 2's forcing enumeration is incomplete under the chapter's own definition (`Ne6`), and is labelled `Observed` | l.348-350 → §1.3 |
| F-D1 | High | Scaffold | Chapter does not deploy; six of eight gates never see it | `tools/build-chapters.js` → §8 |
| F-D4 | High | Checker | Unregistered `data-source` id passes because it sits in a comment; probed and confirmed | l.12 → §8 |
| F-C3 | Med | Chess | `5.Nxf7` is not legal in the `4...f6` branch | l.376-379 → §1.4 |
| F-C4 | Med | Chess | "one piece changed: a white pawn on d4" — seven squares differ, and that pawn is Black's | l.446, 458-459 → §1.5 |
| F-P1 | Med | Pedagogy | All four hidden facts are printed unhidden two sections later; `<noscript>` claims otherwise | l.217-256 → §2.1 |
| F-P2 | Med | Pedagogy | `decision` hyperlinks past the hold into `worked-positions` | l.144-145 → §2.2 |
| F-P4 | Med | Pedagogy | Step ordering justified by a position authored to justify it, without saying so | l.318-322 → §2.4 |
| F-V1 | Med | Provenance | Human-review and analyzer claims cited to a PGN that cannot contain them | l.402-405 → §3.2 |
| F-V2 | Med | Provenance | Two eight-game counts cited to one game's record | l.90-96 → §3.3 |
| F-D2 | Med | Scaffold | "No chapter has been commissioned" printed on the page listing the chapter | `tools/build-chapters.js:129` → §8 |
| F-D3 | Med | Scaffold | Contents page publishes the un-refuted slogan as the chapter's description | CONSTITUTION §6.1 → §8 |
| F-D5 | Med | Contract | No label distinguishes enumerated-from-constructed from observed-in-a-game; no registered source for the repo's own analysis | POLICIES §7 → §8 |
| F-D6 | Med | Contract | `positions.json` has no schema, no gate, and `legalMoves` means four things | positions.json → §8 |
| F-C5 | Low | Chess | Boundary 2 names step 2 where it means step 4 | l.499-501 → §1.6 |
| F-P3 | Low-Med | Pedagogy | Required "threat" field presupposes a threat this position does not have | l.202-205 → §2.3 |
| F-P5 | Low | Pedagogy | "No player played this" / "drawn from no game" is true of the corpus, not of chess | l.448-449, sources.json → §2.5 |
| F-V3 | Low | Provenance | All five position records are `claimType: observed`, including both constructed | positions.json → §3.4 |
| F-V4 | Low | Provenance | 37 of 38 label tags wrap across a newline; a literal-matching checker will reject them | → §3.5 |
| F-D7 | Low | Checker | No gate can see a link that jumps the hold; a link-resolution check is backwards here | → §8 |
| F-D8 | Low | Audit | Two inconsistencies in the accepted audit (out of scope to fix) | `analysis/AUDIT.md` → §8 |

**Four High findings are contract violations rather than errors of fact**
(F-O1, F-O2 against N-1/N-2; F-D1 against PRD success criterion 1; F-D4 against
EPIC constraint 1), and **two are chess statements the chapter's own procedure
refutes** (F-C1, F-C2). None requires new evidence to fix. F-C1, F-C2, F-C3 and
F-C5 are corrections *within* the chapter's method; F-O1 and F-O2 are deletions
or relabellings; F-D1 to F-D8 are repository work for a later Task.

## 10. Answer to the Epic's completion question

> Does this chapter turn "learn openings" into a decision the reader can
> actually make at the board, using only evidence the repository can trace —
> and does it stay honest about what the eight-game sample cannot show?

**On the first clause: yes.** The decision is stated as a decision, met at a
real position the reader must commit to, and answered by a procedure whose every
step needs only the position and the rules. The reader who finishes the chapter
has something to do on the move after memory ends, and can tell whether they did
it. The gap between "a forcing move exists" and "the forcing move works" is
correctly identified as the chapter's contribution and is demonstrated three
times, twice from a real game.

**On the second clause: yes for evidence, no for prose.** Every count is
traceable and all 25 independently checkable ones re-derived exactly, including
four exhaustive negatives. But the chapter is scrupulous only where it is
counting. Where it is asserting, it says "most players ship the table with no
miss path" and "this is the step people skip" — population claims with no label
and no evidence — and it tells the reader the procedure fits in a 10+0 game, 440
lines before printing the non-claim that forbids exactly that sentence. These
are not close calls; the chapter has already written down why they are not
allowed.

**Verdict: the pilot passes on evidence discipline and fails on claim
discipline, and the two failures are separable.** F-O1 and F-O2 are eleven
sentences. Removing or relabelling them costs the chapter nothing it needs, and
F-C1 through F-C5 are corrections that make the chapter's own argument stronger
in every case. Recommend Task 4 proceed to revision rather than rewrite.

**On the pilot's second purpose:** it found defects. Eight are recorded in §8,
six of them new; `contract.md` §13's ten stand, and F-7, F-8 and F-9 are
confirmed and extended here. The most valuable is F-D1 — the pilot proved that a
chapter can pass every gate in the repository and still not be readable by
anyone, because the gates and the chapter live in different trees. That is a
Foundations defect that no amount of chapter work can reach, and it is exactly
the kind of thing one cheap chapter was commissioned to find.

---

## 11. Files modified by this task

```
$ git diff --stat
 content/chapters/learn-openings/metadata.json | 2 +-
 site/chapters/index.html                      | 2 +-
 site/chapters/status.html                     | 8 ++++----
 3 files changed, 6 insertions(+), 6 deletions(-)

$ git status --short
 M content/chapters/learn-openings/metadata.json
 M site/chapters/index.html
 M site/chapters/status.html
?? content/chapters/learn-openings/REVIEW.md
```

The only hand edit is `status: "draft"` → `status: "adversarial-review"`.
`site/chapters/index.html` and `site/chapters/status.html` are **generated**
from that field by `tools/build-chapters.js` and were regenerated with
`npm run build`, because `verify.sh`'s drift guard fails otherwise; the diff is
the status string moving from the `draft` group to the `adversarial-review`
group. No hand edit was made to either.

`chapter.html`, `contract.md`, `positions.json` and
`content/sources/sources.json` are byte-identical to their state at the start of
this task. The temporary `src-x` → `src-y` substitution used to probe the
checker in F-D4 was reverted with `git checkout --` and verified clean before
any of the above was written.
