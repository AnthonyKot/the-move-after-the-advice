# Corpus analysis: human audit

Status: initial audit for Task #5, EPIC-01-FOUNDATIONS.md "Initial analysis
and manual audit". This is a human (reviewer) audit of the machine-readable
result in [`corpus-analysis-results.json`](corpus-analysis-results.json),
produced by `tools/build-corpus-analysis.js` from the committed fixtures in
[`data/fixtures/corpus/`](../data/fixtures/corpus/). See
[`README.md`](README.md) for what the workflow proves and does not prove,
and read that "Limitations" section before this one — every finding below
inherits it.

Every claim below carries exactly one of the four POLICIES.md §7 labels
(`Observed`, `Research-backed`, `Inferred`, `Hypothesis`), so raw evidence,
derived analysis, manual audit, and hypothesis stay distinguishable
(NFR-4) rather than silently merged.

## 1. Sample and exclusions

Of 15 raw fixture records considered, 8 were included in the primary
sample (2 per DECISIONS.md rating-band stratum: 400-599, 600-799, 800-999,
1000-1200) and 7 were excluded, each for exactly one isolated,
self-documented reason
[Observed: data/fixtures/corpus/manifest.json cross-checked against
`corpus-analysis-results.json`'s `sampling` object]:

| Excluded fixture | Reason |
|---|---|
| `exclusion-wrong-event` | `Event` was not `"Live Chess"` |
| `exclusion-rating-out-of-band` | a rating was outside [400, 1200] |
| `exclusion-wrong-time-control-seed` | `TimeControl` was `"300"`, not `"600"` — **this is the real owner-supplied seed game**, correctly excluded from the primary sample per DECISIONS.md |
| `exclusion-bot-flagged` | the record was bot-flagged |
| `exclusion-illegal-pgn` | the move sequence did not parse/replay legally |
| `exclusion-missing-termination` | the `Termination` header was missing |
| `exclusion-duplicate-contributor-cap` | a third game from a username already at the 2-game cap |

This is the fixture corpus described in `data/fixtures/corpus/README.md` —
**constructed**, not a real sample of `src-durge2025-dataset` (see
`analysis/README.md` "Limitations"). Every count and rate below states its
denominator here and nowhere else needs to be trusted separately
(POLICIES.md §4).

## 2. One classification, audited end to end

**Fixture:** `comparative-600-799-a`
(`src-fixture-corpus-comparative-600-799-a`), White 610 / Black 780.
**Classification under audit:** the `hung-piece` material event at ply 8.

**PGN:** `1. e4 e5 2. Nf3 Nc6 3. Bc4 h6 4. Ng5 hxg5 0-1`

Walking through it by hand, ply by ply, against the position after each
move:

1. `1. e4 e5 2. Nf3 Nc6 3. Bc4` — an ordinary Italian-style opening. No
   piece is attacked.
2. `3... h6` — Black plays a flank pawn move. It does not capture and does
   not itself put anything en prise.
3. `4. Ng5` — White's knight jumps from f3 to g5 (ply 7). This is **not** a
   capture (g5 was empty). Critically, g5 is attacked by Black's h6 pawn,
   played on the *previous* ply, and nothing White controls defends g5:
   White's bishop is on c4 (does not reach g5), and no other White piece is
   in range. The knight is therefore already hanging the moment it lands.
4. `4... hxg5` (ply 8) — Black's h-pawn captures the knight. This is a
   capture whose target square (g5) is exactly the square White's own
   previous move (ply 7, `Ng5`) moved *to*, and that previous move was
   **not itself a capture**. By `classifyMaterialEvents`'s definition
   (`tools/corpus-analysis.js`), this is exactly the `hung-piece` case: a
   piece was placed on a square and taken, uncontested, on the very next
   ply.

Checked against the machine output
(`corpus-analysis-results.json → primarySampleGames[id="comparative-600-799-a"] → materialEvents`):

```json
{
  "ply": 8,
  "san": "hxg5",
  "capturedBy": "black",
  "attributedTo": "white",
  "valueLost": 3,
  "type": "hung-piece",
  "square": "g5"
}
```

This matches the hand walkthrough exactly: a knight (value 3) was captured
on g5, attributed to White (the side that moved there without capturing),
classified `hung-piece`
[Observed: src-fixture-corpus-comparative-600-799-a — a manually re-derived,
independent verification of `tools/corpus-analysis.js`'s output for this
one fixture, not merely a re-print of it].

**What this audit does *not* claim:** it does not claim White's 4.Ng5 was
played *because* White missed the h6-pawn's attack, only that the capture
is mechanically consistent with an uncontested hang. The reason for the
move is unknown and unknowable from move-list data alone — the same
boundary `analysis/README.md` states for this whole workflow
[Inferred: from the Observed capture sequence above; no claim is made about
White's reasoning, per FR-12].

## 3. Per-band findings

| Band | Games | Material events | Missed forcing-move instances | Both sides castled | Games with clock data |
|---|---|---|---|---|---|
| 400-599 | 2 | 3 (both games) | 1 | 0 | 1 |
| 600-799 | 2 | 1 (1 game) | 12 (both games) | 1 | 0 |
| 800-999 | 2 | 0 | 0 | 0 | 0 |
| 1000-1200 | 2 | 0 | 19 (both games) | 1 | 1 |

[Observed: corpus-analysis-results.json → bandSummary, cross-checked
against primarySampleGames for each band above]

Two things stand out enough to note explicitly, each labelled for what it
actually is:

- Both 400-599 games show a material event (the `comparative-400-599-a`
  Scholar's-mate-pattern capture, and the `comparative-400-599-b`
  queen-for-pawn `value-losing-recapture`, worth 8) — a queen-for-pawn
  swing is the largest single-event material loss anywhere in this corpus
  [Observed: corpus-analysis-results.json → primarySampleGames].
- The seed game (see §4) shows the *same* white player offering the
  identical repeated forcing move (`Qxd6`) as an unplayed alternative ten
  separate times across the game, and eventually loses the queen to a
  same-square recapture in the final position
  [Observed: exclusion-wrong-time-control-seed's analysis in
  corpus-analysis-results.json → qualitativeSeedGame]. This is the single
  strongest *qualitative* signal in this whole corpus for a "missed
  forcing move" pattern, but it is one blitz game from one player, not
  primary-sample evidence — see §4.

## 4. The qualitative seed game (excluded from the primary sample)

`corpus-analysis-results.json → qualitativeSeedGame` analyses the real,
owner-supplied seed game (`src-seed-172020746012`) purely for qualitative,
boundary-testing interest. It is **excluded from every count in §3 and §5**
per DECISIONS.md — it is 5+0 blitz, not 10+0.

For that one game only: White (636) had a legal forcing alternative
available and unplayed at 11 of the 19 plies White moved — 10 of those 11
specifically offering the same move, `Qxd6` — castled only on move 15
(ply 29, queenside), and the game ends with White's queen captured by a
same-square recapture after a long tactical sequence, finishing material
19-28 in Black's favour
[Observed: src-seed-172020746012, corpus-analysis-results.json →
qualitativeSeedGame]. This is consistent with — but does not, on one game,
establish — the "missed forcing move" and "delayed castling" hypotheses
below
[Inferred: from the Observed sequence in src-seed-172020746012; a single
blitz game cannot establish a general pattern for the 10+0 seed learner].

## 5. Learner-diagnosis hypotheses

Per FR-8 and the Epic's "Corpus analysis" acceptance criteria, each
candidate hypothesis below (drawn from ROADMAP.md's Part I/II slogans) is
marked exactly one of **Supported**, **Contradicted**, or **Unresolved**
against this workflow's small, constructed corpus plus the one qualitative
seed game.

### H1 — "Learners in this band lose material in one uncontested move"
(maps to ROADMAP.md Part I, "Stop blundering")

**Unresolved.** Material events did occur in half the primary-sample games
(3 of 8), concentrated in the lower two bands (400-599, 600-799) and absent
in the upper two (800-999, 1000-1200)
[Observed: corpus-analysis-results.json → bandSummary]. That pattern is
suggestive but the corpus is constructed, not sampled from real play, and
each band has only two games — far too small to support or refute a rate
claim about real players
[Hypothesis: testable by re-running this exact workflow once
src-durge2025-dataset is actually acquired and sampled per DECISIONS.md's
inclusion criteria, comparing material-event rate across the same four
bands with a real denominator].

### H2 — "Learners decline available forcing moves (checks/captures)"
(maps to ROADMAP.md Part I, "Checks, captures, threats")

**Supported**, narrowly, by the one classification this Task can support
with an end-to-end audit: `comparative-1000-1200-a`'s ply 12 (`6...Bb6`)
mechanically declines a legal, free capture (`Bxb4`) that was available
[Observed: corpus-analysis-results.json →
primarySampleGames[id="comparative-1000-1200-a"] → forcingMissed, ply 12]
— manually confirmed by replaying the position after `6. b4`: Black's
bishop on c5 could play `Bxb4` (nothing prevents it; the move is in
`tools/corpus-analysis.js`'s own legal-forcing-move list for that ply), and
Black played `Bb6` instead. The same pattern recurs, far more dramatically,
in the qualitative seed game (§4, ten declined `Qxd6` opportunities)
[Observed: src-seed-172020746012]. This is real, Observed evidence that the
*option* is being declined in both the constructed fixture and the one real
game available; it is **not** evidence about *why*, nor about how often
real 10+0 players in this band do the same
[Inferred: from the two Observed instances above; generalising beyond them
requires the real dataset, per H1's Hypothesis note].

### H3 — "Learners exit the opening late (delayed castling/development)"
(maps to ROADMAP.md Part II, "Control the centre" / "Castle early")

**Unresolved**, and partially contradicted by this corpus's own contrast
fixtures. Two primary-sample games do castle both sides at a conventional
point (ply 9/13-14)
[Observed: corpus-analysis-results.json → primarySampleGames,
comparative-600-799-b and comparative-1000-1200-a], and one
(`comparative-800-999-b`) reaches full minor-piece development on both
sides (ply 11/12) without castling at all — a case this workflow can
observe but not judge, since "fully developed" and "castled" are two
different, independently tracked markers, not a single verdict
[Observed: corpus-analysis-results.json →
primarySampleGames[id="comparative-800-999-b"] → openingExit]. The
qualitative seed game castles very late (ply 29 of 38) after most of its
material swings had already happened, which is *consistent with* a "late
exit" story for that one game
[Inferred: from the Observed castledPly in src-seed-172020746012], but
eight small constructed games plus one blitz game cannot establish a
band-wide pattern
[Hypothesis: testable with a real 10+0 sample, comparing castledPly/
fullyDevelopedPly distributions across bands].

### H4 — "Learners blunder more under time pressure"
(maps to ROADMAP.md Part I, "Slow down")

**Unresolved — insufficient data**, honestly. Clock metadata (`%clk`) is
present for only 2 of the 8 primary-sample games and for neither game with
a `value-losing-recapture`/`hung-piece` event at low remaining time
[Observed: corpus-analysis-results.json → primarySampleGames, `clock`
fields]. The seed game (blitz, out of the primary sample) carries no clock
comments at all
[Observed: research/seed-game-172020746012.pgn has no `%clk` annotations].
This workflow's clock-metadata code path is exercised and correct (see
`tools/corpus-analysis.test.js`), but there is currently not enough
clock-bearing data, real or constructed, to support or contradict this
hypothesis at all
[Hypothesis: testable once real 10+0 games with `%clk` comments are
sampled — Chess.com's own PGN export for rated games typically includes
them, unlike this Task's owner-supplied seed export].

## 6. What this audit does not establish

None of §5's verdicts should be read past what they say. This is a
workflow-validation exercise over a tiny, constructed corpus plus one real
blitz game, exactly as DECISIONS.md's "Known limitations" and this
directory's `README.md` describe. In particular, this audit does **not**
claim to know the seed learner's dominant error class (explicitly out of
scope per EPIC-01-FOUNDATIONS.md and the PRD's Out of Scope section), and
no rating-improvement claim is made or implied anywhere above.
