# Corpus analysis audit candidate

**Review status: ACCEPTED.** Prepared by Codex (AI) on 2026-08-06 from the
deterministic output, and reviewed and accepted by the named human reviewer
in the sign-off block at the end on 2026-08-06. See `audit-status.json` for
the machine-readable state.

## 1. Evidence inspected

The primary sample contains eight anonymised, legally replayed 10+0 games,
two in each lower-player rating band. It includes White wins, Black wins,
draws, checkmate, resignation, timeout, repetition, and insufficient-material
terminations [Observed: src-durge2025-dataset and the eight
src-durge2025-allgames-* records in data/fixtures/corpus/sources.json].

Seven additional records were excluded for one declared boundary each,
including the owner-supplied 5+0 seed game
[Observed: data/fixtures/corpus/manifest.json and
analysis/corpus-analysis-results.json → sampling].

The sample is deterministic but tiny and quota-selected. Findings below
describe these eight games only, not Chess.com's 400-1200 population
[Inferred: from the Observed sample size and selection process documented in
data/fixtures/corpus/README.md].

## 2. End-to-end classification proposed for human confirmation

**Game:** `durge-400-599-b`, source `src-durge2025-allgames-10818`.
**Candidate:** immediate capture at ply 10, `5...Kxf7`, attributed to White.

Relevant sequence:

```text
1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Ng5 f6 5. Nf7 Kxf7
```

Manual replay:

1. White's knight begins on g1, reaches f3 and then g5.
2. Black plays `4...f6`, moving the f7 pawn to f6 and leaving f7 empty.
3. White plays `5.Nf7`, moving the knight from g5 to the now-empty f7 square;
   this move captures nothing.
4. Black immediately plays the legal `5...Kxf7`, capturing that knight.
5. The machine output records a value-three `immediate-capture` candidate at
   ply 10, matching the move sequence exactly
   [Observed: src-durge2025-allgames-10818 and
   corpus-analysis-results.json → primarySampleGames[id="durge-400-599-b"]].

This proves only that a knight moved to an empty square and was captured on
the next ply. It does not prove that the move was irrational, that White failed
to calculate, or that no compensation existed
[Inferred: the sequence is Observed; intent and full positional value are not].

**Human-review question:** does the source PGN and reconstructed position agree
with all five statements above, and is “immediate material-loss sequence” an
honest description without calling it an engine-verified blunder?

## 3. Mechanical sample summary

| Band | Games | Immediate material candidates | Available-but-unplayed forcing options | Both sides castled | Games with `%clk` |
|---|---:|---:|---:|---:|---:|
| 400-599 | 2 | 2 | 9 | 0 | 0 |
| 600-799 | 2 | 8 | 60 | 1 | 0 |
| 800-999 | 2 | 7 | 66 | 0 | 0 |
| 1000-1200 | 2 | 8 | 64 | 2 | 0 |

[Observed: corpus-analysis-results.json → bandSummary].

These are candidate counts, not error rates. In particular, the forcing-option
column counts legal captures/checks that existed but were not played; it does
not say those moves were good or that the player overlooked them
[Inferred: from the Observed legal-move enumeration and the analyzer's stated
non-evaluative method].

## 4. Proposed hypothesis verdicts

These verdicts are deliberately scoped so Supported and Contradicted mean
“supported/contradicted by this eight-game sample,” never a population claim.
They remain proposed until human sign-off.

### H1 — At least one sampled game contains an immediate material-loss sequence

**Supported (sample only).** `durge-400-599-b` contains the knight sequence
audited in §2 [Observed: src-durge2025-allgames-10818]. Generalising its
frequency to learners in the rating band remains a separate hypothesis
[Hypothesis: testable with a larger deterministic sample and the same manual
confirmation protocol].

### H2 — An unplayed legal check or capture means the player failed to consider it

**Unresolved.** The analyzer can prove only that an option existed and was not
played. It cannot observe consideration or judge the option's quality
[Hypothesis: testable only with think-aloud/annotation evidence or a separately
approved move-quality method, not move-list legality alone].

### H3 — Every game in this sample shows both players delaying castling beyond move ten

**Contradicted (sample only).** In `durge-1000-1200-a`, White castles on ply 7
and Black on ply 10; `durge-1000-1200-b` also has White castling on ply 7
[Observed: corpus-analysis-results.json → openingExit]. This counterexample
contradicts the universal sample claim, but does not establish a population
distribution.

### H4 — Material-loss candidates occur more often under low-clock conditions

**Unresolved.** None of the eight derived PGNs contains per-move `%clk`
metadata. Timeout termination alone does not reveal the clock at earlier moves
[Observed: corpus-analysis-results.json → clock; Hypothesis: testable with a
clock-bearing 10+0 source sampled under the same policy].

## 5. Human sign-off

Complete only after directly checking the source record, PGN, generated JSON,
and §2 board sequence.

- Human reviewer: **AnthonyKot**
- Review date: **2026-08-06**
- Decision (`ACCEPT` or `REJECT`): **ACCEPT**
- Notes: The reviewer read §2, confirmed that `5.Nf7` is a genuine blunder,
  and accepted "immediate material-loss sequence" as an honest description of
  it. Supporting confirmations recorded at review time: the stored PGN in
  `data/fixtures/corpus/games/durge-400-599-b.pgn` matches the §2 sequence
  character for character; all eighteen plies replay legally; the generated
  `corpus-analysis-results.json` records the ply-10 `Kxf7` event with
  `valueLost: 3` and `attributedTo: "white"`, matching §2 statement 5; all
  eight primary-sample games resolve to CC BY 4.0 `src-durge2025-allgames-*`
  rows with no constructed fixture among them; and `bandSummary` matches the
  §3 table. One point examined and deliberately left as written: at ply 8 the
  analyzer lists `Qxg5` as an available unplayed capture, but `Bxg5` refutes
  it, so `4...f6` was correct. That case is a concrete instance of the H2
  limitation below — an unplayed legal capture is not evidence of oversight —
  and it is why H2 remains Unresolved rather than Supported.
