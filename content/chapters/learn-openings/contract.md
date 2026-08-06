# Chapter contract — `learn-openings`

**Stage:** amended by Task 2 ("Write") and Task 4 ("Revise and integrate").
`metadata.json` `status` is `revision`.
Task 1 ("Research and contract") wrote everything below; Task 2 changed six
things in it deliberately, because writing the prose proved parts of it wrong,
and Task 4 changed four more, because an independent review proved parts of it
wrong again. Every change is listed with its reason in **§15** (Task 2) and
**§17** (Task 4), and each amended passage is marked where it stands.

Task 4's disposition of every review finding is in
[REVISION.md](REVISION.md). Findings against the contract, the checkers or the
site scaffold — the Epic's second purpose — are in
[PILOT-FINDINGS.md](PILOT-FINDINGS.md).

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
| `status` | `revision` (Task 4). `contract` → `draft` → `adversarial-review` → `revision`, one step per Task. Never `accepted` by an agent. |
| `dependencies` | `[]` |
| `order` | omitted (the 21-chapter spine is non-binding) |
| `provenance` | the thirteen ids in §12 |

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

The chapter argues for **D**. It must concede that **B** is the strongest of
the three alternatives, and that D's whole contribution is the two steps that
come before B. *[Amended by Task 4 — see §17, A-7. This previously read "B is
right most of the time", which is an unlabelled frequency claim about chess
positions and is exactly what §9's N-1 forbids.]* The concession is made as
`[Inferred: it is the only one of the three that produces a legal, developing
move in every position; this book makes no claim about how often it produces a
good one]`, and B's rebuttal argues from what B omits — it never asks what the
opponent can do to you — rather than from the word *most*.

## 4. The procedure

*[Steps 2, 3 and 4 amended by Task 2 — see §15, A-1 and A-2. The framing
sentence amended by Task 4 — see §17, A-8.]*

Five steps. Each needs only the position and the rules — no engine, no notes,
no memory of the line. Whether five steps fit in the time a reader has is not
available from this evidence and may not be claimed: no game in the corpus
carries `%clk` data (§9, N-2). This sentence previously said "performable at
the board, in a 10+0 game", which N-2 forbids three paragraphs later.

> **Step 0 — Notice.** You are out of book the moment you cannot say *why*
> your next move is the move, from memory. That sentence is the trigger.
> Everything below applies from that ply on.
>
> **Step 1 — Say what their last move changed.** One sentence, out loud or
> in your head: which squares it now attacks, which piece it stopped
> defending, which line it opened or closed.
>
> **Step 2 — Find their one best forcing reply.** Suppose you did nothing.
> Forcing means a check, a capture, or an attack on one of your pieces by
> something worth less than it. Name exactly one.
>
> **Step 3 — Play that reply out until you can count the material, and
> answer it only if it wins material or mates.** This is the same test step
> 4 applies to your own moves, pointed the other way. A forcing move that
> you can answer is not a threat, and defending against it costs you the
> move for nothing.
>
> **Step 4 — Then look at your own forcing moves — and play one only if you
> can say the whole sequence to a point where you can count the material.**
> If you cannot finish the sentence, the move is not ready. If more than one
> move survives the sentence, this is where you choose between them.
>
> **Step 5 — Otherwise, play the least committal developing move.** It
> brings a new piece into the game, it does not stand where a pawn can
> attack it for free, and it keeps a route to castling. Before you release
> it, name what it leaves undefended.

**Why this ordering and not another.** Steps 2–3 come before step 5 because
of §6.3; step 4's "finish the sentence" gate exists because of §6.2; step 3
applies that same gate to the opponent's move because of §6.1, where the
forcing reply that looks like a threat is answered by recapture. All three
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
  `hidden`-attribute pattern already applied by `tools/build-site.js` — the
  revealed block carries `hidden` in the markup, so it is absent from the
  accessibility tree until `site/static/js/main.js` removes that attribute on
  an explicit form submission — and it precedes `worked-positions` and every
  later section, which `checks/chapter-structure.js` enforces as an ordering
  rule. *[Task 2 note: ordering is not concealment; see finding **F-7**. The
  hold and worked position 1 are the same position, so the hold is a
  commitment device, and only its own revealed block is actually withheld.]*
- **Why this position:** the reader is genuinely on their own here, and the
  one capture on the board loses. It is the chapter's argument in a single
  move.

## 6. Worked positions

Three, in this order. Positions 1 and 2 are Observed play; position 3 is
**constructed** and must be labelled as such wherever it appears (§8).

### 6.1 Worked position 1 — running the procedure (Observed)

*[Rewritten by Task 2 — see §15, A-3. Task 1's version had the procedure
answer a threat that machine replay shows is not one.]*

The hold position above, `durge-400-599-b` after 4.Ng5
[Observed: src-durge2025-allgames-10818].

- Step 1: the knight on g5 now attacks f7 and h7. It is defended by exactly
  one white piece, the bishop on c1
  [Observed: src-durge2025-allgames-10818].
- Step 2: *[Amended by Task 4 — see §17, A-9.]* White has no legal check at
  all, and White's only **captures** are `Nxf7`, `Nxh7` and `Qxd4`. That is not
  the whole forcing list under the definition A-1 widened: `Ne6` attacks the
  queen on d8 with a knight, and is answered by `dxe6` or `fxe6`. `Nxf7` is the
  strongest-looking: it attacks the queen on d8 and the rook on h8 at once,
  without giving check [Observed: src-durge2025-allgames-10818]. The chapter
  must state the list as captures-and-checks *plus* the third-clause case, and
  may not label a capture-and-check enumeration as a forcing-move enumeration.
- Step 3: played out, none of the three wins material. After 5.Nxf7 Kxf7
  White has no capture on f7 and is a knight down for a pawn; `Nxh7` is
  answered by `Rxh7`; `Qxd4` is answered by `Nxd4`
  [Observed: src-durge2025-allgames-10818]. **There is nothing to answer**,
  and this is the position's lesson: the fork is real geometry and still not
  a threat.
- Step 4: Black's own forcing moves. `Qxg5` is the only capture and loses
  the queen (§6.2); `Bb4+` is the only check and wins nothing. Under step
  2's definition of forcing, the pawn moves `h6` and `f6` also qualify —
  each attacks the knight with a pawn — and each can be counted to the end:
  the knight must move or be taken, and 5.Nxf7 is still answered by 5...Kxf7
  [Observed: src-durge2025-allgames-10818].
- The chapter states that the procedure produces `h6` and `f6` here and
  **does not choose between them**. What it may say is the one difference
  legal-move enumeration can prove: before Black's move White has no legal
  check at all; after the played 4...f6, `Qh5+` is legal; after 4...h6 White
  still has no legal check [Observed: src-durge2025-allgames-10818]. It does
  **not** claim either move is best, better, or an error — no engine is
  available (§9, N-5).
- The game then continued 5.Nf7 Kxf7, which the analyzer records as a
  ply-10 `immediate-capture` with `valueLost: 3` attributed to White; this
  is the sequence a named human reviewer audited and accepted
  [Observed: analysis/AUDIT.md §2 and §5]. Read with step 3, it is White
  playing the fork that step 3 had already counted as losing.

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

### 6.3 Worked position 3 — the same sortie, one bishop different (CONSTRUCTED)

*[Restated by Task 2 — see §15, A-4. Same conclusion, stronger and fully
machine-checked evidence, and an explicit contrast with §6.1.]*

**Constructed position — no player played this.**
1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5, Black to move.
FEN `r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4`
[Observed: src-constructed-learn-openings-threat-first — the position is
constructed; what is Observed is its machine-checked legality and the move
lists below].

This is §6.1's knight sortie with one piece changed: a white bishop on c4
instead of a pawn on d4. If Black reaches step 5 without doing steps 2–3 and
plays the developing move 4...Be7, then 5.Nxf7 lands, and this time step 3's
count comes out the other way. From the resulting position
FEN `r1bqk2r/ppppbNpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 0 5`,
Black is not in check, has 29 legal moves, and **none of them captures on
f7** — `Kxf7` is illegal because the bishop on c4 attacks f7 — and after
every one of those 29 replies White still has `Nxd8` or `Nxh8`
[Observed: src-constructed-learn-openings-threat-first].

So the chapter's contrast is exact: the same move, `Nxf7`, is answered by
recapture in §6.1 and cannot be answered here, and the only thing that tells
them apart is playing it out far enough to count. That is step 3.

The chapter does **not** claim what Black's best move is here, and it does
not present this position as evidence about how learners actually play
(POLICIES.md §4). Its two jobs are to show that step 5 must not be reached
first, and that "there is a fork" is not the same fact as "the fork wins".

## 7. Boundary and counterexample

### 7.1 Where the procedure does not apply

*[Boundary 1 and 2 amended, and boundary 3 added, by Task 4 — see §17, A-8
and the note at the end of §17.]*

1. **You are still in a line you actually know.** The procedure starts at
   step 0's trigger. Overriding memory you have with a five-step routine you
   are performing badly is not the trade this chapter is asking for. (The
   phrase "badly under time" is withdrawn: N-2.)
2. **The position is already lost or already won by force.** If a mate or a
   material-winning sequence is on the board, step **4** collapses into "play
   it", and step 5 never applies. (Task 1 wrote step 2, which is the
   *opponent's* forcing reply; playing your own winning sequence is step 4.)
3. **Your step-2 list is only as good as your enumeration.** The procedure
   tells the reader to name the opponent's strongest forcing reply; it does not
   teach them to find forcing moves, and step 2's wide definition is easy to
   under-enumerate. This chapter's own §6.1 under-enumerated it (§17, A-9),
   which is the evidence that the boundary is real.
4. **You cannot complete step 2 honestly.** If you cannot name a single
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

Both are machine-checked legal. *[Amended by Task 2 — see §15, A-5.]* Task 1
said they "will be validated by `checks/chess-legality.js` once Task 2
commits `positions.json`". They are not, and cannot be: that gate scans a
*directory* and chokes on the chapter's own `metadata.json` (finding **F-9**).
All five records in `content/chapters/learn-openings/positions.json` were
instead validated with `validatePositionsFile()` from `tools/chess-rules.js`
— the same function `checks/chess-legality.js` calls — and all five pass. No
gate in `verify.sh` currently re-checks them.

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
  `durge-600-799-b` ply 4 `dxc4` is recorded against White, who does **not**
  recapture on the next ply (5.Nc3) and regains that square only at ply 15,
  with `Qxc4` [Observed: src-durge2025-allgames-12062]. *[Amended by Task 2 —
  see §15, A-6. Task 1 wrote "who never recaptures on c4", which replay
  refutes.]* The chapter may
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
| C-4 | In the same position, if Black does nothing, 5.Nxf7 attacks the queen on d8 and the rook on h8 at once, without giving check — **and it still does not win material, because 5...Kxf7 recaptures and White has no capture on f7.** | Legal-move enumeration and replay from the same FEN. Restated by Task 2 (§15, A-3); Task 1's version stopped at the fork. | `[Observed: src-durge2025-allgames-10818]` |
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
| C-16 | In the hold position, White's only capture-or-check moves are `Nxf7`, `Nxh7` and `Qxd4`; they are answered by `Kxf7`, `Rxh7` and `Nxd4` respectively, and after 5.Nxf7 Kxf7 White has no capture on f7. | Exhaustive legal-move enumeration and replay from the hold FEN. Added by Task 2 (§15, A-3). | `[Observed: src-durge2025-allgames-10818]` |
| C-17 | In the hold position the knight on g5 is defended by exactly one white piece, the bishop on c1 — which is also why `Qxg5` loses (C-3). | Attacker enumeration for g5 from the hold FEN. Added by Task 2. | `[Observed: src-durge2025-allgames-10818]` |
| C-18 | In the hold position `Bb4+` is Black's only legal check, and White has no legal check at all. | Exhaustive legal-move enumeration from the hold FEN and from it with the side to move flipped. Added by Task 2. | `[Observed: src-durge2025-allgames-10818]` |
| C-19 | After the played 4...f6, `Qh5+` is legal for White; after 4...h6 it is not, and White still has no legal check. | Legal-move enumeration from both resulting positions. Added by Task 2. | `[Observed: src-durge2025-allgames-10818]` |
| C-20 | In the constructed position after 4...Be7 5.Nxf7, Black is not in check, has 29 legal moves, none of which captures on f7, and after every one of them White still has `Nxd8` or `Nxh8`. | Exhaustive enumeration of all 29 replies and of White's answers to each. Added by Task 2 (§15, A-4). | `[Observed: src-constructed-learn-openings-threat-first]`, marked constructed |
| C-21 | In the hold position, after 4...Nf6 the reply 5.e5 attacks the knight on f6 — **and e5 is defended by no white piece, is attacked by the knight on c6, and `Nxe5` is Black's only legal capture in that position.** | Replay and legal-move enumeration from the hold FEN. Added by Task 2; completed by Task 4 (§17, A-10), because the original licensed "the test failing, for free", which the position refutes. | `[Observed: src-durge2025-allgames-10818]` |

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

All thirteen records are registered in `content/sources/sources.json` — the
real registry, which Task 1 moved from `[]` to eleven records and Task 4 took
to thirteen (§17). This is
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
| `src-analysis-corpus-results` | `derived` | *[Added by Task 4 — REVIEW.md F-V1.]* `analysis/corpus-analysis-results.json`; carries C-11's 199 forcing options and C-12's material-event counts, which live in that artifact and not in any PGN |
| `src-audit-accepted-2026-08-06` | `derived` | *[Added by Task 4 — REVIEW.md F-V1.]* `analysis/AUDIT.md` and `analysis/audit-status.json`; carries C-6's clause that a named human reviewer checked and accepted the sequence, which no move list can evidence |

Every record satisfies POLICIES.md §8 (`id`, `kind`, `title`, `licence`,
`retrieved_date`, plus the conditional fields), checked mechanically by
`tools/source-registry.js`. Every Durge-derived record carries all six
POLICIES.md §9 attribution requirements plus the acquired file's SHA-256,
and states that no endorsement by the dataset's authors or by Chess.com is
implied.

`metadata.json`'s `provenance` lists all thirteen ids, so it is a superset of
anything the chapter cites inline (CONSTITUTION.md §5). It is in fact an exact
equality, verified independently by Task 3 and again after Task 4's edits.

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

**F-7 — the section order does not hold anything back; only the `hidden`
attribute does.** CONSTITUTION.md §4 states that "the hold precedes any
revealed analysis" and "the fixed section order holds" are *the same check*,
and that there is therefore "no separate, weaker path" to revealing analysis
early. Writing the chapter shows this is too strong. Ordering controls where
text sits in the document; it does not stop a reader scrolling, and it does
not stop assistive technology reading straight on. In this chapter the hold
position and worked position 1 are the *same position*, so everything the
hold withholds is printed in full two sections later. The only mechanism that
actually withholds anything is `tools/build-site.js`'s per-position `hidden`
attribute, which this chapter reuses inside `hold` — and its scope is one
element, not "every later section". *Proposed correction:* soften
CONSTITUTION.md §4's claim to what is true — the order check guarantees the
hold is *encountered* first, and the `hidden` attribute is what makes a
commitment enforceable — and say explicitly that a chapter whose worked
positions re-use the hold position is relying on the reader's honesty for
everything after the hold's own reveal.

**F-8 — a chapter cannot show a board, and `chapter.html` is never
published.** `tools/build-chapters.js` generates only `site/chapters/
index.html` and `status.html` from *metadata*; nothing renders `chapter.html`
into `site/`, so the pilot chapter's prose is not on the deployed site at all
and is not reached by the `site/`-rooted HTML-validity, page-metadata, or
accessibility gates (only `checks/rating-promise.js` walks
`content/chapters/`). Relatedly, the one function that can turn a FEN into an
accessible board, `renderBoardFigure()`, is private to `tools/build-site.js`
and is only ever called for records in
`data/fixtures/chess/good/positions/sample-positions.json`. A chapter
therefore has three options for showing a position: hand-type 64 squares
(which the Foundations scaffold exists to prevent), add site scaffolding
(out of scope for this Epic), or state positions as a move sequence plus a
FEN. This chapter takes the third, which is why it prints no board.
*Proposed correction:* a chapter-page generator that renders each
`content/chapters/<id>/chapter.html` into `site/chapters/<id>.html` inside
the existing page shell, reusing `renderBoardFigure()` against that chapter's
`positions.json` and covered by the same drift guard. That is one Task, and
without it PRD success criterion 1 ("the chapter exists, passes every
deterministic gate, **and deploys**") cannot be met.

**F-9 — `checks/chess-legality.js` cannot be pointed at a chapter
directory.** CONSTITUTION.md §2 reserves `positions.json` at the chapter
root, and §8 of this contract promised Task 2's positions would be validated
by that gate. They are not: the gate takes `--positions-dir` and validates
*every* `*.json` file directly inside it, so
`node checks/chess-legality.js --positions-dir content/chapters/learn-openings
--no-pgn` fails with `metadata.json (file) - positions file must contain a
top-level JSON array`. There is no `--positions-file` flag and no default
that includes `content/chapters/`. Task 2's five position records were
therefore validated by calling `validatePositionsFile()` from
`tools/chess-rules.js` — the same function the gate itself calls, so the
records are genuinely machine-checked — but nothing in `verify.sh` re-checks
them, and a later edit to `positions.json` would break silently.
*Proposed correction:* have `checks/chess-legality.js` accept
`--positions-file`, or discover `content/chapters/*/positions.json` by name
rather than by directory scan, and add that root to `verify.sh`. §8's claim
that these positions "will be validated by `checks/chess-legality.js`" is
corrected to "were validated by `tools/chess-rules.js`, the module that gate
calls" until this is fixed.

**F-10 — `decision` must argue before the `hold` it needs as evidence.**
CONSTITUTION.md §4 fixes `decision` at position 3 and `hold` at position 4,
and METAPLAN.md's chapter contract §3 requires the decision to be presented
with "at least two defensible alternatives". Making an alternative
*defensible* — or refuting it — takes evidence, and every evidence-bearing
section (`worked-positions`, `boundary-and-counterexample`) comes after the
hold. §3 of this contract walked straight into that: it refutes alternative C
with "the position's **only** legal capture is `Qxg5`, and it loses the queen"
— which is the hold position, and which tells the reader the answer to the
hold one section before they are asked to commit to it. Task 2 caught this
while writing and rewrote alternative C's rebuttal to carry no position, no
move and no outcome, at some cost to how convincing it is at that point in
the chapter. *Proposed correction:* none to the section order, which is right
— the reader should meet the decision before the position. But
CONSTITUTION.md §4 or METAPLAN.md should say explicitly that alternatives in
`decision` must be argued from general principle, and that their evidential
refutation belongs in `worked-positions`, or every chapter will leak its own
hold in section 3. A future checker cannot catch this; it is a review
responsibility, and Task 3 should verify the rewrite actually leaks nothing.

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

**Discharged.** Task 2 did all six, and used the escape clause six times.
Those six changes are §15.

## 15. Task 2's amendments to this contract

Task 2's instruction was explicit: *if the contract turns out to be wrong,
change it deliberately and say so — do not quietly amend it to suit
convenient prose.* Six things turned out to be wrong. Each is recorded here
with what it said, what replaced it, and the machine-checked reason. Every
chess statement below was re-derived with `chess.js` 1.4.0 from the committed
PGNs and FENs, the same way §"Verification" at the top of this document
describes.

**A-1 — §4, steps 2 and 4: "forcing" was defined too narrowly.**
*Was:* "their strongest check, capture, or attack on an undefended piece."
*Now:* "a check, a capture, or an attack on one of your pieces by something
worth less than it."
*Why:* in this chapter's own hold position the knight on g5 is defended — by
exactly one piece, the bishop on c1 (C-17). Under the old wording, the two
moves that actually address the sortie, `h6` and the played `f6`, are
invisible to the procedure, because both are pawns attacking a *defended*
knight. The procedure could not produce a move in the position the chapter is
built around. "Undefended" was the wrong test; "attacked by something cheaper"
is the right one, and it still admits the queen-fork case in §6.3.

**A-2 — §4, step 3: the counting gate was applied to the reader's moves but
not to the opponent's.**
*Was:* "If that reply wins material or mates, answer it."
*Now:* "Play that reply out until you can count the material, and answer it
only if it wins material or mates."
*Why:* step 4 already required finishing the sentence before playing your own
forcing move. Step 3 asked for no such thing about theirs, so a reader who
spotted `Nxf7` in the hold position would spend a move defending against a
fork that loses on the spot to `Kxf7` (C-16). The asymmetry was the defect;
the fix is to point the same test both ways. This is also the chapter's
central claim, so a contract that did not license it would have been the
contract, not the prose, that was wrong.

**A-3 — §6.1: worked position 1 answered a threat that is not a threat.**
*Was:* "Step 3: the move played, 4...f6, attacks the knight on g5 … The
chapter states that 4...f6 answers the threat found in step 2."
*Now:* the full run in §6.1 as it currently stands: step 3 finds nothing to
answer, and step 4 produces `h6` and `f6` without choosing between them.
*Why:* `Nxf7` does not win material. Replay: 5.Nxf7 Kxf7 and White has no
capture on f7 (C-16); the audit's own §2 records this game continuing
5.Nf7 Kxf7 with `valueLost: 3` **attributed to White**, which is the same
fact from the other side. Task 1's framing had the chapter teach a procedure
that gets this position wrong, and teach it using the position where the
mistake is on record. Note that the amended §6.1 is *less* flattering to the
played move: the chapter no longer says 4...f6 answered anything, only that
it is one of two moves the procedure produces, and it prints the one
checkable difference between them (C-19) while explicitly declining to say
which is better (N-5).

**A-4 — §6.3: "calm development walks into the fork" was true but weakly
evidenced, and missed the contrast that carries the lesson.**
*Was:* 4...Be7 5.Nxf7 "attacks the queen on d8 and the rook on h8; `Nxd8` and
`Nxh8` are both legal on the following move" — which, read literally, is not
quite right, since it depends on Black's reply.
*Now:* the exhaustive statement in §6.3 and C-20: Black has 29 legal moves,
none captures on f7 (`Kxf7` is illegal — the bishop on c4 attacks f7), and
after *every one* of the 29 White still has `Nxd8` or `Nxh8`.
*Why:* the stronger statement is machine-checkable and it makes §6.3 the
exact mirror of §6.1 — the same move `Nxf7`, refuted in one position and
unanswerable in the other, distinguished only by playing it out. The chapter
now turns on that pair rather than on "develop carelessly and bad things
happen".

**A-5 — §8: the claim that `checks/chess-legality.js` would validate
`positions.json` is false.** See finding **F-9**. The positions are validated
by `tools/chess-rules.js`'s `validatePositionsFile()`, which is the function
that gate calls; the gate itself cannot be aimed at a chapter directory
without failing on `metadata.json`. §8 now says what actually happened.

**A-6 — §9, N-6 contained a false statement of fact.**
*Was:* "`durge-600-799-b` ply 4 `dxc4` is recorded against White, who never
recaptures on c4."
*Now:* White does not recapture *on the next ply* — 5.Nc3 — and regains that
square at ply 15 with `Qxc4`.
*Why:* replaying the committed PGN shows four white moves to c4 in that game
(3.c4, 15.Qxc4, 41.Nc4, 75.Bc4). "Never recaptures" is simply wrong; the
distinction N-6 actually needs, and the one that makes its point about the
analyzer's two-ply window, is *not on the next ply*. This is the only claim
inherited from Task 1 that re-derivation found to be false rather than
merely too strong, and it is worth recording that it survived Task 1's own
verification pass — which is an argument for Task 3 re-deriving rather than
spot-checking (see §16, item 2).

**Not amended, deliberately.** §9's non-claims N-1 to N-7 are otherwise
unchanged and
none was relaxed; the chapter was written to them. §3's four alternatives,
§5's choice of hold position, §7's boundaries, §10's C-1, C-2, C-3, C-6 to
C-15, §11's exercise and its predeclared criterion, and §12's eleven source
records all survived contact with the prose unchanged, and every count in
them was recomputed rather than copied.

## 16. Handoff to Task 3

Task 3 is a **fresh, review-only execution**: it writes
`content/chapters/learn-openings/REVIEW.md`, sets `status` to
`adversarial-review`, and does not edit the chapter. Beyond the brief's list
(chess reasoning, pedagogy, provenance, overclaiming, boundary cases, voice,
contract compliance), Task 2 asks it to look hardest at:

1. **The amendments in §15.** They were made by the same execution that
   wrote the prose, which is exactly the conflict of interest Task 3 exists
   to check. A-1 and A-2 changed the procedure *after* the evidence was
   selected. Are they corrections, or are they the prose bending the
   contract?
2. **Claim labels**, which no checker validates (finding **F-5**). Every
   `[Observed: …]` in `chapter.html` should be re-derived, not spot-checked;
   the ones most likely to be wrong are the ones that state what is *not*
   available (no legal check, no capture on f7, none of 29 replies).
3. **Whether the chapter smuggles opening theory back in.** §2 forbids it.
   The constructed position in §6.3 is a well-known trap; naming no opening
   was the mitigation, and Task 3 should judge whether that is honest or
   merely coy.
4. **Findings F-7, F-8, F-9 and F-10**, which are Task 2's additions to the
   pilot's diagnostic output and are not otherwise reviewed by anything. F-10
   in particular asks Task 3 to confirm a negative — that the rewritten
   alternative C leaks nothing about the hold — which is the kind of check
   only a reader who has not seen the answer can really perform.

## 17. Task 4's amendments to this contract

Task 4 ("Revise and integrate") applied the corrections in
[REVIEW.md](REVIEW.md). Its disposition of every finding is in
[REVISION.md](REVISION.md); its contract, checker and scaffold findings are in
[PILOT-FINDINGS.md](PILOT-FINDINGS.md).

Four things in this contract turned out to be wrong or unsupportable once the
review was applied. Each is recorded here rather than absorbed silently into
the prose, on the same rule Task 2 followed in §15.

**A-7 — §3: "It must concede that B is right most of the time."**
*Was:* the contract required the chapter to concede that alternative B
(principles first) "is right most of the time".
*Now:* the chapter states that B is the strongest of the three alternatives,
labelled `[Inferred: it is the only one of the three that produces a legal,
developing move in every position; this book makes no claim about how often it
produces a good one]`.
*Why:* "right most of the time" is an unlabelled frequency claim about chess
positions, and N-1 forbids exactly that shape of claim (REVIEW.md F-O1). This
contract required prose that this contract's own non-claims prohibit. The
requirement, not the prose, was wrong.

This forced a second change the review did not ask for: B's rebuttal was
"*most* is doing a lot of work in that sentence", which rebutted the chapter's
own unlabelled claim. With the claim gone the rebuttal had nothing to attack,
so it was restated as the substantive objection — B answers the position without
asking what the opponent can do to you, which is the chapter's actual argument
against it and is stronger than the word-play it replaced.

**A-8 — §4: "Each is performable at the board, in a 10+0 game, with no engine,
no notes, and no memory of the line."**
*Was:* as above, in the contract's own statement of the procedure.
*Now:* "Each needs only the position and the rules — no engine, no notes, no
memory of the line. Whether five steps fit in the time a reader has is not
available from this evidence."
*Why:* this is a clock claim, and N-2 — three paragraphs further down this same
document — forbids it in terms ("The chapter may not say the procedure is 'fast
enough for blitz' — that is a clock claim"). The contract contradicted itself,
and the chapter inherited the contradiction verbatim (REVIEW.md F-O2). §7.1's
boundary 1 carried the same phrase ("a five-step routine you are performing
badly under time") and is corrected the same way.

Nothing about the procedure changes. What is withdrawn is a claim about how
long running it takes, which no game in this corpus can support because none
carries `%clk` data.

**A-9 — §6.1: step 2's enumeration was licensed as a forcing-move list.**
*Was:* "Step 2: White's only capture-or-check moves in this position are
`Nxf7`, `Nxh7` and `Qxd4`."
*Now:* the same three, still described as captures — plus `Ne6`, a knight
attacking the queen on d8, which is forcing under the definition A-1 widened,
and which `dxe6`/`fxe6` refute.
*Why:* A-1 widened "forcing" in §4 and nothing re-ran §6.1 against the wider
definition. The contract's own evidence packet (C-16) is correctly worded — it
says *capture-or-check* — and the chapter promoted it to a forcing-move
enumeration and stamped it `[Observed]` (REVIEW.md F-C2). The data record did
not support the sentence it was cited for.

Worth recording as the pilot's lesson about a single execution amending its own
contract mid-draft: **the risk that materialised was not self-serving edits, it
was partial propagation.** The review found all six of Task 2's amendments to be
genuine corrections, four of which made the chapter's job harder. What went
wrong was that one of them was applied to a definition and not to the two places
that used it.

**A-10 — §10, C-21: the pawn test's worked instance.**
*Was:* "In the hold position, after 4...Nf6 the reply 5.e5 attacks the knight on
f6", licensed as step 5's checkable instance of "does not stand where a pawn can
attack it for free".
*Now:* the same Observed fact, plus the rest of it: `e5` is defended by no white
piece, is attacked by the knight on c6, and `Nxe5` is Black's only legal capture
in that position.
*Why:* C-21 was true and incomplete, and the incompleteness inverted its
meaning. The chapter drew "that is the test failing, in one move, **for free**"
from it, which the position refutes (REVIEW.md F-C1). Re-derived with `chess.js`
1.4.0. The corrected instance is better evidence for the chapter than the
original: it shows step 5's test locating a candidate and step 3 disposing of
it, which is the chapter's whole thesis applied to itself.

**Also added, not an amendment.** §7.1 gains a fourth boundary — step 2 is only
as good as the reader's enumeration, and enumerating forcing moves is a skill
the procedure does not teach — proposed by REVIEW.md §5 outside its numbered
findings. Its evidence is A-9: this chapter's own step-2 enumeration was
incomplete.

**Not amended, deliberately.** §9's non-claims N-1 to N-7 are unchanged and none
was relaxed; A-7 and A-8 are cases of the contract's *other* sections being
brought into line with them, not the reverse. §3's four alternatives and §5's
choice of hold position survive (REVISION.md records why the hold position was
kept rather than replaced, under F-P1). §11's exercise and predeclared criterion
are unchanged. §12's eleven source records are unchanged; two were added
(REVIEW.md F-V1), taking the registry to thirteen.
