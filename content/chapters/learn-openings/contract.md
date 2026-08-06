# Chapter contract — `learn-openings`

**Stage:** Task 1 of [EPIC-02-PILOT-LEARN-OPENINGS.md](../../../EPIC-02-PILOT-LEARN-OPENINGS.md)
("Research and contract"). `metadata.json` `status` is `contract`.

**Authority.** This file is the research/contract writeup reserved by
[CONSTITUTION.md](../../../CONSTITUTION.md) §2. It fixes what the chapter is
allowed to say before any prose exists. Task 2 writes `chapter.html` *from*
this document. If Task 2 finds this contract wrong, it must change this file
deliberately and say so — it may not quietly write prose that this contract
does not license.

**Verification.** Every chess statement below was replayed with `chess.js`
1.4.0 (the pinned dependency) against the committed PGNs under
`data/fixtures/corpus/games/`, and every count below was recomputed from
`analysis/corpus-analysis-results.json`. No chess engine was used anywhere:
[DECISIONS.md](../../../DECISIONS.md) forbids one in Foundations-era analysis,
so this chapter may never say a move is "best", "winning", or "a blunder" on
engine authority.

---

## 1. The chapter under contract

| Field | Value |
|---|---|
| `id` | `learn-openings` |
| `title` | Learn openings |
| `advice` | Improvement comes from studying openings: learn the right first moves and the rest of the game takes care of itself. |
| `decision` | On the first move your preparation does not cover, which move do you play? |
| `status` | `contract` (Task 1). Task 2 → `draft`, Task 3 → `adversarial-review`, Task 4 → `revision`. Never `accepted` by an agent. |
| `dependencies` | `[]` |
| `order` | omitted (the 21-chapter spine is non-binding) |
| `provenance` | the eleven ids in §10 |

## 2. The reader, and why the advice fails them

The reader is an adult developer, several years of online play, around 600
rating, who has already followed this advice. They know some theory. The
theory runs out, and the game they actually have to play starts there.

So the chapter is **not** about openings. It is about the first move after
the opening you know — and it must not smuggle opening theory back in as
the answer. A chapter that answers "learn more theory" reproduces the
failure it exists to fix.

This also constrains the sources. The chapter cites no opening manual and
no repertoire, and it names no opening by name as an authority, because
[POLICIES.md](../../../POLICIES.md) §1's list of eligible sources does not
currently admit one (see finding **F-2**). Everything the chapter asserts is
either Observed in the committed corpus, machine-derivable from it, or
explicitly labelled Inferred or Hypothesis.

## 3. The decision, and its defensible alternatives

> **The decision.** You are on move. You do not recognise the position.
> Which move do you play?

This is a real decision because competent players give different answers to
it, and each answer can be defended. The chapter must present all four
fairly before choosing.

| | Alternative | The case for it | Where it breaks in this repository's evidence |
|---|---|---|---|
| **A** | **Extend memory.** Play the move from the nearest line you do know, and hope the position transposes. | Costs nothing to try; openings do transpose. | It answers a position you are not in. Nothing in the corpus supports or refutes it, and the chapter says so rather than inventing a refutation. |
| **B** | **Principles first.** Develop a piece, castle, take the centre — ignore the specifics. | Cheap, fast, and usually not losing. It is what most advice reduces to. | Refuted as a *first* step by the constructed position in §6.3: a calm developing move walks into a fork that was already on the board. |
| **C** | **Forcing first.** Play the check or the capture; keep the initiative. | Forcing moves shorten the tree and are easy to find. | Refuted by `durge-400-599-b` ply 8: the position's **only** legal capture is `Qxg5`, and it loses the queen to `Bxg5` (§6.2). "Available" is not "good". |
| **D** | **The chapter's answer: threat first, then a forcing move only if you can finish the sentence, then the least committal developing move.** | It is the only one of the four that orders B and C instead of choosing between them, and every step uses information a player has at the board. | Its own boundary is stated in §7. It is a procedure, not a guarantee, and it would not have found the move that won `durge-400-599-a` (§7.3). |

The chapter argues for **D**. It must concede that **B** is right most of
the time, and that D's whole contribution is the two steps that come before
B.

## 4. The procedure

Five steps. Each is performable at the board, in a 10+0 game, with no
engine, no notes, and no memory of the line.

> **Step 0 — Notice.** You are out of book the moment you cannot say *why*
> your next move is the move, from memory. That sentence is the trigger.
> Everything below applies from that ply on.
>
> **Step 1 — Say what their last move changed.** One sentence, out loud or
> in your head: which squares it now attacks, which piece it stopped
> defending, which line it opened or closed.
>
> **Step 2 — Find their one best forcing reply.** Suppose you did nothing.
> What is their strongest check, capture, or attack on an undefended piece?
> Name exactly one.
>
> **Step 3 — If that reply wins material or mates, answer it.** Answering
> can mean defending, moving away, blocking, or making a bigger threat. Do
> not develop until this is dealt with.
>
> **Step 4 — Only then look at your own forcing moves — and play one only
> if you can say the whole sequence to a point where you can count the
> material.** If you cannot finish the sentence, the move is not ready.
>
> **Step 5 — Otherwise, play the least committal developing move.** It
> brings a new piece into the game, it does not stand where a pawn can
> attack it for free, and it keeps a route to castling. Before you release
> it, name what it leaves undefended.

**Why this ordering and not another.** Steps 2–3 come before step 5 because
of §6.3; step 4's "finish the sentence" gate exists because of §6.2. Both
are stated as design reasons, not as evidence that the procedure works
[Hypothesis: testable by having readers apply the procedure to held-out
positions and recording whether steps 2–4 change the move they choose].

## 5. The hold

One position, shown before any analysis. The reader must commit to (a) a
move and (b) a one-sentence reason before anything is revealed.

- **Position:** `durge-400-599-b` after 4.Ng5, Black to move.
  FEN `r1bqkbnr/pppp1ppp/2n5/6N1/3pP3/8/PPP2PPP/RNBQKB1R b KQkq - 1 4`
  [Observed: src-durge2025-allgames-10818].
- **Mechanism:** the `hold` section reuses the per-position
  `hidden`-attribute pattern already applied by `tools/build-site.js`, and
  it precedes `worked-positions` and every later section, which
  `checks/chapter-structure.js` enforces as an ordering rule.
- **Why this position:** the reader is genuinely on their own here, and the
  one capture on the board loses. It is the chapter's argument in a single
  move.

## 6. Worked positions

Three, in this order. Positions 1 and 2 are Observed play; position 3 is
**constructed** and must be labelled as such wherever it appears (§8).

### 6.1 Worked position 1 — running the procedure (Observed)

The hold position above, `durge-400-599-b` after 4.Ng5
[Observed: src-durge2025-allgames-10818].

- Step 1: the knight on g5 now attacks f7, and f7 is defended only by the
  king [Observed: src-durge2025-allgames-10818].
- Step 2: if Black does nothing, 5.Nxf7 attacks the queen on d8 and the
  rook on h8 at the same time, without giving check — machine-checked by
  legal-move enumeration from the FEN above
  [Observed: src-durge2025-allgames-10818].
- Step 3: the move played, 4...f6, attacks the knight on g5; after it, Black
  threatens `fxg5` [Observed: src-durge2025-allgames-10818].
- The chapter states that 4...f6 answers the threat found in step 2. It
  does **not** claim 4...f6 is the best move, and it does not evaluate the
  position — no engine is available (§9, N-5).
- The game then continued 5.Nf7 Kxf7, which the analyzer records as a
  ply-10 `immediate-capture` with `valueLost: 3` attributed to White; this
  is the sequence a named human reviewer audited and accepted
  [Observed: analysis/AUDIT.md §2 and §5].

### 6.2 Worked position 2 — the only capture on the board loses (Observed)

Same position, the alternative move. `Qxg5` is Black's **only** legal
capture; after 4...Qxg5 5.Bxg5 White has won the queen for a knight
[Observed: src-durge2025-allgames-10818 for the position;
src-constructed-learn-openings-refuted-capture for the variation, which is
constructed and was not played].

This is the concrete instance of the H2 limitation the accepted audit
singles out: the analyzer lists `Qxg5` in `forcingOptionsUnplayed` at ply 8,
and `Bxg5` refutes it, so the played 4...f6 was correct in preferring it
[Observed: analysis/AUDIT.md §5]. The chapter uses this as its argument for
step 4's "finish the sentence" gate, and must say plainly that a listed
forcing option is a candidate, never a verdict.

### 6.3 Worked position 3 — calm development walks into the fork (CONSTRUCTED)

**Constructed position — no player played this.**
1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5, Black to move.
FEN `r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4`
[Observed: src-constructed-learn-openings-threat-first — the position is
constructed; what is Observed is its machine-checked legality and the move
list below].

If Black reaches step 5 without doing steps 2–3 and plays the calm
developing move 4...Be7, then 5.Nxf7 attacks the queen on d8 and the rook
on h8; `Nxd8` and `Nxh8` are both legal on the following move
[Observed: src-constructed-learn-openings-threat-first].

The chapter does **not** claim what Black's best move is here, and it does
not present this position as evidence about how learners actually play
(POLICIES.md §4). Its only job is to show that step 5 must not be reached
first.

## 7. Boundary and counterexample

### 7.1 Where the procedure does not apply

1. **You are still in a line you actually know.** The procedure starts at
   step 0's trigger. Overriding memory you have with a five-step routine you
   are performing badly under time is not the trade this chapter is asking
   for.
2. **The position is already lost or already won by force.** If a mate or a
   material-winning sequence is on the board, step 2 collapses into "play
   it", and step 5 never applies.
3. **You cannot complete step 2 honestly.** If you cannot name a single
   forcing reply, the procedure has told you nothing, and you are back on
   principles (alternative B). The chapter must say so rather than pretend
   the procedure always produces a move.

### 7.2 Counterexample to alternative C — see §6.2

The only capture in the hold position loses the queen. This is the
counterexample the chapter is built around.

### 7.3 Counterexample against the chapter itself

In `durge-400-599-a` the game ran 1.e4 a5 2.Qh5 Ra6 3.Bc4 Rc6 4.Qxf7#, a
seven-ply mate [Observed: src-durge2025-allgames-6905]. The procedure would
not have chosen 2.Qh5 — it is neither an answer to a threat nor a forcing
sequence White could have counted to the end. White won anyway, in four
moves.

The chapter must print this and not explain it away. What it may say is
narrower and checkable: after 3.Bc4, exactly eight of Black's legal moves
stop `Qxf7` from being mate (`Nh6`, `d6`, `d5`, `e6`, `g6`, `Re6`, `Rf6`,
`Rg6`), and 3...Rc6 was not one of them
[Observed: src-durge2025-allgames-6905]. Step 2 asks precisely the question
whose answer was on that list [Inferred: from the Observed move list above
and the procedure's own wording; no claim is made about what either player
saw or considered].

One game cannot show that the procedure would have done better
[Hypothesis: testable by applying the procedure to a held-out sample and
comparing decisions, not results].

## 8. Constructed positions (designated)

Per POLICIES.md §4 and the Epic's constraint 6, every constructed position
is designated here and must carry the word *constructed* wherever it appears
in the chapter. Neither may ever be presented as Observed evidence about how
learners play.

| Source id | What it is | Why it is constructed |
|---|---|---|
| `src-constructed-learn-openings-refuted-capture` | The variation 4...Qxg5 5.Bxg5 from the Observed position in `src-durge2025-allgames-10818`. Resulting FEN `r1b1kbnr/pppp1ppp/2n5/6B1/3pP3/8/PPP2PPP/RN1QKB1R b KQkq - 0 5`. | Generated by legal move enumeration. Neither player played it. |
| `src-constructed-learn-openings-threat-first` | §6.3's position and the continuation 4...Be7 5.Nxf7. | Authored by the agent to exercise the procedure's threat-first branch. Drawn from no game and from no dataset row. |

Both are machine-checked legal; both will be validated by
`checks/chess-legality.js` once Task 2 commits `positions.json`.

## 9. Explicit non-claims

The four classes the Epic and the PRD require, plus three this evidence
forces on top of them. Task 2 may not write around any of these; Task 3
should treat a violation as a finding.

- **N-1 — No population claim.** The sample is eight quota-selected games.
  Nothing may be phrased as a claim about Chess.com's 400–1200 population,
  about "600-rated players", or about learners in general. Every count is
  scoped "in these eight games", with its denominator in the same sentence
  (POLICIES.md §4).
- **N-2 — No clock or time-pressure claim.** No game in the corpus carries
  `%clk` data, so nothing about time trouble, rushing, or clock-driven
  errors is available from this evidence, and H4 is Unresolved for exactly
  that reason [Observed: analysis/AUDIT.md §4]. The chapter may not say the
  procedure is "fast enough for blitz" — that is a clock claim.
- **N-3 — No unplayed-capture-as-oversight claim.** An available, unplayed
  legal check or capture is not evidence that a player failed to consider
  it (H2, Unresolved). The live trap is `durge-400-599-b` ply 8, where
  `Qxg5` is listed and `Bxg5` refutes it [Observed: analysis/AUDIT.md §5].
  The 199 `forcingOptionsUnplayed` entries across the sample are candidates,
  not mistakes, and the chapter may not aggregate them into an error rate.
- **N-4 — No rating-improvement promise (FR-10).** No page may promise a
  rating gain, a rating target, or a rating guarantee. This is scanned by
  `checks/rating-promise.js` and, per the Epic, is not revisable by
  evidence. The chapter's success criterion is a decision the reader can
  make, never a number.
- **N-5 — No move-quality claim on engine authority.** DECISIONS.md forbids
  an engine in Foundations-era analysis. The chapter may say a move loses a
  named piece to a named reply (that is legal-move enumeration and material
  counting); it may not say a move is best, winning, or an inaccuracy.
- **N-6 — No material-loss claim from a two-ply candidate alone.** The
  analyzer's `materialEvents` use a two-ply lookback and do not search
  recaptures. Across the eight games, 15 of the 25 recorded events are
  recaptured on the same square on the very next ply — 11 of the 17 events
  typed `immediate-capture` among them. Concrete instance:
  `durge-800-999-b` ply 10 `Bxg3` is recorded with `valueLost: 3` against
  White, and 6.hxg3 recaptures on g3 at ply 11
  [Observed: src-durge2025-allgames-17273 and
  analysis/corpus-analysis-results.json → primarySampleGames]. A second:
  `durge-600-799-b` ply 4 `dxc4` is recorded against White, who never
  recaptures on c4 [Observed: src-durge2025-allgames-12062]. The chapter may
  cite an individual event only after replaying the following plies, as §6.1
  does.
- **N-7 — No claim about what a player saw, intended, or knew.** Only the
  move is observable (POLICIES.md §3). "They missed it", "they panicked",
  "they were out of book here" are all unavailable; the chapter defines
  leaving book as something the *reader* notices about themselves (step 0),
  never something it attributes to a sampled player.

## 10. Evidence packet

Every claim the chapter is licensed to make about real games, the games
backing it, and its POLICIES.md §7 label. Task 2 may use these and nothing
else. Counts were recomputed from `analysis/corpus-analysis-results.json`
and the committed PGNs; positions were replayed with `chess.js` 1.4.0.

| # | Claim (as the chapter may state it) | Backing | Label |
|---|---|---|---|
| C-1 | In these eight games, the longest opening sequence any two of them share is four plies — two moves each — and four of the eight share only their first move with any other game in the sample. | All eight `src-durge2025-allgames-*` PGNs; pairwise longest-common-prefix over SAN move lists. | `[Observed: src-durge2025-dataset]` with all eight game ids cited alongside |
| C-2 | Memorised lines assume both sides develop and castle. In these eight games both sides castled in three, and both castled within the first ten moves in one (`durge-1000-1200-a`, plies 7 and 10). Black never castled in five of the eight. | `openingExit` for all eight games; `durge-1000-1200-a` is the audit's H3 counterexample. | `[Observed: src-durge2025-allgames-27373]` plus the other seven ids |
| C-3 | In `durge-400-599-b` after 4.Ng5, Black's only legal capture is `Qxg5`, and after 4...Qxg5 5.Bxg5 White has won the queen for a knight. | Replay from FEN `r1bqkbnr/pppp1ppp/2n5/6N1/3pP3/8/PPP2PPP/RNBQKB1R b KQkq - 1 4`. | `[Observed: src-durge2025-allgames-10818]`; the variation itself `[Observed: src-constructed-learn-openings-refuted-capture]`, marked constructed |
| C-4 | In the same position, if Black does nothing, 5.Nxf7 attacks the queen on d8 and the rook on h8 at once, without giving check. | Legal-move enumeration from the same FEN. | `[Observed: src-durge2025-allgames-10818]` |
| C-5 | The move played, 4...f6, attacks the knight on g5; Black then threatens `fxg5`. | Replay of the committed PGN. | `[Observed: src-durge2025-allgames-10818]` |
| C-6 | The game continued 5.Nf7 Kxf7; the analyzer records a ply-10 `immediate-capture`, `valueLost: 3`, attributed to White, and a named human reviewer audited and accepted that description. | `analysis/AUDIT.md` §2, §5; `corpus-analysis-results.json`. | `[Observed: src-durge2025-allgames-10818]` |
| C-7 | `durge-400-599-a` lasted seven plies: 1.e4 a5 2.Qh5 Ra6 3.Bc4 Rc6 4.Qxf7#. | Committed PGN; `plyCount: 7`. | `[Observed: src-durge2025-allgames-6905]` |
| C-8 | After 3.Bc4 in that game, exactly eight of Black's legal moves stop `Qxf7` from being mate (`Nh6`, `d6`, `d5`, `e6`, `g6`, `Re6`, `Rf6`, `Rg6`); 3...Rc6 is not among them. | Exhaustive legal-move enumeration from FEN `1nbqkbnr/1ppppppp/r7/p6Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQk - 3 3`. | `[Observed: src-durge2025-allgames-6905]` |
| C-9 | The move that won that game is a move this chapter's procedure would not have chosen. | C-7 plus §4's wording. | `[Inferred: from the Observed move list in src-durge2025-allgames-6905 and the procedure as written in this contract]` |
| C-10 | In `durge-800-999-a`, Black played 5...Kf8 at ply 10 and never castled; the game ran 120 plies. | Committed PGN; `openingExit.black.castledPly: null`. | `[Observed: src-durge2025-allgames-10632]` |
| C-11 | The analyzer's forcing-option counts total 199 across the eight games and are candidates, not mistakes. | `bandSummary` (9 + 60 + 66 + 64); `analysis/AUDIT.md` §3–§4 (H2 Unresolved). | `[Observed: src-durge2025-dataset]`, stated with N-3 attached |
| C-12 | 15 of the 25 recorded material events in the sample are recaptured on the same square on the next ply, including `durge-800-999-b` ply 10 `Bxg3` (6.hxg3 recaptures). | Replay of all eight PGNs against `materialEvents`. | `[Observed: src-durge2025-allgames-17273]` plus the other seven ids |
| C-13 | No game in the corpus carries `%clk` data. | `corpus-analysis-results.json` → `clock` for all eight; `analysis/AUDIT.md` §4. | `[Observed: src-durge2025-dataset]` |
| C-14 | A player who is out of book cannot look the position up, so any usable answer has to be a procedure they can run at the board. | — | `[Inferred: from the Observed fact that the corpus games diverge within a few plies (C-1) and that no in-game reference is available to a player during a 10+0 game]` |
| C-15 | Running steps 2–4 changes which move a reader chooses on the first unfamiliar move. | — | `[Hypothesis: testable by giving readers the §5 hold position and a matched control position and recording their committed moves and reasons before and after the procedure]` |

**Sufficiency.** The corpus does contain enough opening-phase evidence for
this chapter, but only because the chapter's subject is the *decision*, not
the opening. Two of the eight games (`durge-400-599-a`, `durge-400-599-b`)
are decided inside ten plies and carry the whole argument; the other six
supply the sample-level statements C-1, C-2, C-11, C-12 and C-13. Where the
evidence runs out — showing a branch of the procedure that no sampled game
illustrates — the chapter uses the constructed position in §6.3 and labels
it constructed (Epic constraint 6, PRD constraint 5).

## 11. Practice exercise and after-game review

**Next games (the exercise).** Over your next five games, at the first move
you do not recognise, write down three things before you move: (1) what
their last move changed, (2) the one forcing reply you checked for, (3) the
move you played. Three lines. Nothing else.

**Predeclared success criterion**, fixed here so it cannot be adjusted after
seeing the outcome: in at least four of the five games, all three lines were
written *before* the move was played. The criterion is about whether the
procedure was run, **not** about results, ratings, or whether the games were
won (N-4).

**After the game (the review).** Open the game and find the first ply where
you wrote something down. Then check only two things: was there a check,
capture, or attack on an undefended piece available to your opponent on the
next move, and did your move deal with it? Both are answerable from the move
list alone, without an engine (N-5).

## 12. Source registration

All eleven records are registered in `content/sources/sources.json` — the
real registry, which this task moves from `[]` to eleven records. This is
**not** `data/fixtures/corpus/sources.json`, which is the corpus fixture
registry and stays untouched.

| Source id | kind | Role in the chapter |
|---|---|---|
| `src-durge2025-dataset` | `dataset` | Parent of all eight game records; carries the POLICIES.md §9 attribution (title, authors, version, DOI, licence URL, transformation, SHA-256). |
| `src-durge2025-allgames-6905` | `derived` | `durge-400-599-a` — C-7, C-8, C-9 |
| `src-durge2025-allgames-10818` | `derived` | `durge-400-599-b` — the hold, C-3 to C-6 |
| `src-durge2025-allgames-18684` | `derived` | `durge-600-799-a` — C-1, C-2, C-11, C-12, C-13 |
| `src-durge2025-allgames-12062` | `derived` | `durge-600-799-b` — C-1, C-2, C-11, C-12, C-13; the unrecaptured ply-4 candidate in N-6 |
| `src-durge2025-allgames-10632` | `derived` | `durge-800-999-a` — C-10 and the sample-level claims |
| `src-durge2025-allgames-17273` | `derived` | `durge-800-999-b` — C-12 and the N-6 instance |
| `src-durge2025-allgames-27373` | `derived` | `durge-1000-1200-a` — C-2 (the H3 counterexample) |
| `src-durge2025-allgames-16208` | `derived` | `durge-1000-1200-b` — C-1, C-2 and the sample-level claims |
| `src-constructed-learn-openings-refuted-capture` | `constructed` | §6.2's variation |
| `src-constructed-learn-openings-threat-first` | `constructed` | §6.3's position |

Every record satisfies POLICIES.md §8 (`id`, `kind`, `title`, `licence`,
`retrieved_date`, plus the conditional fields), checked mechanically by
`tools/source-registry.js`. Every Durge-derived record carries all six
POLICIES.md §9 attribution requirements plus the acquired file's SHA-256,
and states that no endorsement by the dataset's authors or by Chess.com is
implied.

`metadata.json`'s `provenance` lists all eleven ids, so it is a superset of
anything Task 2 cites inline (CONSTITUTION.md §5).

## 13. Pilot findings so far (contract, checker, scaffold)

The Epic makes this diagnostic output, not failure. Task 4 carries these
forward; each is stated as a defect with a proposed correction, and none is
fixed here.

**F-1 — `status: contract` is not reachable without prose.**
CONSTITUTION.md §2 makes `chapter.html` REQUIRED for every directory under
`content/chapters/`, and `checks/chapter-structure.js` fails a directory
that has only `metadata.json`. But METAPLAN.md's flow and this Epic's Task 1
exist precisely to lock a contract *before any prose exists*. The result is
that this task had to commit a ten-section skeleton `chapter.html` whose
only content is a restatement of each section's contracted purpose, in order
to declare `status: contract` at all. *Proposed correction:* CONSTITUTION.md
§2 should make `chapter.html` required only from `status: draft` onward, and
`contract.md` required at `status: contract` — inverting which of the two
files the checker demands at the earliest stage. `contract.md` is currently
RESERVED and unchecked, which is exactly backwards for this stage.

**F-2 — POLICIES.md §1 does not admit the instructional sources §7 and §8
assume.** §8's `kind` enumeration includes `instructional`, and §7's own
worked example of a Research-backed claim cites
`src-seirawan-1994-winning-chess-tactics`. But §1's exhaustive list of
eligible sources contains only the personal seed game, the Durge dataset,
and constructed positions — no instructional work. Read literally, **no
Research-backed claim is currently possible**, and this chapter therefore
makes none. *Proposed correction:* either add a fourth eligible source kind
to §1 with its licence and quotation rules, or delete `instructional` from
§8 and the Research-backed example from §7. The present text cannot be
satisfied both ways.

**F-3 — a second live analyzer trap, undocumented at the hypothesis level.**
`analysis/AUDIT.md` documents the H2 trap (unplayed captures) prominently
and in the human sign-off. The symmetric trap on the *other* column —
`materialEvents` typed `immediate-capture` that are simply recaptured on the
next ply — appears only as a general prose limitation, yet it affects 15 of
the 25 events in the sample and 11 of the 17 `immediate-capture` events
(§9, N-6). It is materially easier to misuse than H2, because the field is
named as a loss with a numeric `valueLost`. *Proposed correction:* have
`tools/corpus-analysis.js` record, per event, whether the next ply
recaptures on the same square (a two-line change to `classifyMaterialEvents`
using data it already has), so a consumer cannot read `valueLost` without
also seeing that it was recovered.

**F-4 — `checks/rating-promise.js` does not scan `contract.md` or
`REVIEW.md`.** It walks `site/` and `content/chapters/` for `*.html` only.
The FR-10 constraint is written as a property of the book, but a chapter's
contract and its review artifact — both committed under
`content/chapters/<id>/` — are unscanned. This document, and Task 3's
`REVIEW.md`, could each contain an unqualified rating promise and pass every
gate. *Proposed correction:* extend the scan to `*.md` under
`content/chapters/`, or state explicitly in FR-10 that the constraint binds
rendered pages only.

**F-5 — no checker enforces POLICIES.md §7's prose label syntax.**
CONSTITUTION.md §5 and §7 both note this is reserved work, so it is a known
gap rather than a surprise — but it means every `[Observed: src-...]` tag in
this contract and in Task 2's prose is currently checked by nothing except
review. The provenance checker resolves ids in `data-source` attributes; it
never looks at the label word in front of them, so a claim labelled
`Observed` on the basis of an `Inferred` reading passes silently. *Proposed
correction:* none for this pilot; Task 3 must treat label correctness as a
review responsibility and say so in `REVIEW.md`.

**F-6 — three Foundations unit tests asserted the *absence* of commissioned
content, so the first chapter could not pass `npm test` without editing
them.** `tools/build-chapters.test.js` asserted `loadValidatedChapters()`
returns `[]`; `tools/chapter-structure.test.js` asserted the real CLI prints
`0/0 chapters valid.`; `tools/source-registry.test.js` asserted the real
registry validates to `[]`. Each was correct for Foundations and each fails
the moment any chapter or source is commissioned — including the one the
next Epic was authorised to commission. This is the only defect on this list
that had to be fixed here rather than merely recorded, because
`npm test` passing is this task's acceptance criterion. All three were
restated as the property they were actually protecting — the real tree is
gated and everything in it is valid — so they still fail on a broken chapter
or a malformed source record, and the "trivial pass on an absent root" path
is still covered by the existing does-not-exist tests. *Proposed
correction (carried forward):* no further change; but future Epic-scoped
tests should assert invariants, not census counts, or the same breakage
recurs on chapter two.

No other finding above is a reason to change this contract's content. Each
is recorded so the pilot's second purpose is discharged in writing.

## 14. Handoff to Task 2

Task 2 writes `chapter.html` and `positions.json` from §3–§11, sets
`status` to `draft`, and:

1. cites only the ids in §12, inline as `data-source="src-..."`;
2. labels every claim with one of POLICIES.md §7's four words;
3. marks both constructed positions as constructed at the point of use;
4. keeps `hold` before `worked-positions`, reusing the `hidden`-attribute
   pattern;
5. states every count with its denominator and the phrase scoping it to the
   eight sampled games;
6. writes nothing that N-1 to N-7 forbid.

If any of that proves impossible, Task 2 changes this file and records why,
rather than writing prose this contract does not license.
