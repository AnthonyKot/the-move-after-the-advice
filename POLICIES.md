# Data, Provenance, and Claim Policies

Status: accepted for Epic 01 on 2026-08-05.

This document implements FR-2, FR-6, NFR-4, and NFR-7 from the PRD. It fixes
the rules for handling game/corpus data and for labelling every factual claim
in the book. [DECISIONS.md](DECISIONS.md) fixes *what* platform, rating band,
time control, corpus mixture, and engine policy Foundations uses; this
document fixes *how* that data and every claim built on it must be sourced,
licensed, anonymised, sampled, excluded, retained, and labelled.

These are policy statements. The mechanical checkers that enforce the
syntax defined here (provenance-reference resolution, claim-label
validation) are implementation work for later Foundations Tasks
(`EPIC-01-FOUNDATIONS.md`, Tasks 2–3), not this document.

## 1. Source policy

An eligible data source for this book is one of:

1. A single Chess.com game the owner explicitly supplied (the personal seed
   game), retrieved from its public game page.
2. A licensed, attributable third-party dataset of Chess.com games (the
   Durge et al. 2025 CC BY 4.0 dataset — see §9).
3. A position or game **constructed** by an author or agent specifically to
   exercise a checker or illustrate a procedure branch.

No other source (private message boards, screenshots, unlicensed scrapes,
paraphrased anecdote about "what 600-rated players do") may back an Observed
or Research-backed claim. Anecdote and folk claims about the target learner
population are Hypothesis at best (§7) until a source above supports them.

Every source, of any of the three kinds, must be **registered** — given a
stable source record before anything cites it (§8). A claim that cites an
unregistered source is a policy violation, not a stylistic gap.

## 2. Licence policy

- Only sources whose licence permits this book's intended reuse (quotation,
  derivation, redistribution of small anonymised fixtures) may be used.
- The personal seed game is used with the owner's explicit permission as the
  supplier; it is not separately relicensed.
- The Durge et al. 2025 dataset is CC BY 4.0. Every fixture derived from it
  must carry full attribution (§9) and must never imply endorsement by the
  dataset's authors or by Chess.com.
- Chess.com's own public game pages are read logged out, as a human reader
  would view them; no PubAPI or other authenticated/private endpoint may
  become a dependency of committed data or of `verify.sh` (see
  `research/README.md`). Verification must stay network-independent
  (NFR-3); any future *acquisition* step that touches a network is a
  separate, optional, checksum-verified step, never part of the gate.

## 3. Privacy and anonymisation policy

- No bulk collection of player profiles, ratings histories, or personally
  identifying information beyond what a single supplied or sampled game
  record already contains.
- **Learner-facing and derived fixtures must not display real usernames.**
  Replace both players' names with stable role labels (`White`/`Black`, or
  `Player A`/`Player B` where colour is not the relevant axis) before a
  position or example reaches a chapter, a worked example, or a derived
  summary.
- **Exception:** the raw provenance-only seed fixture
  (`research/seed-game-172020746012.pgn`) may retain the owner-supplied
  public usernames, because the owner supplied the public link themselves
  and traceability to that exact game matters more than anonymising a
  self-supplied example. This is a narrow, explicitly recorded exception,
  not a precedent — no other fixture may retain real usernames without an
  equivalent explicit decision.
- Comparative-corpus fixtures derived from the third-party dataset are
  anonymised at the point they are derived: usernames are replaced with a
  deterministic, non-reversible role label or opaque source key before
  commit. The dataset's original row identity is preserved only inside the
  source record (§8), not inside learner-facing content.
- No inference about a player's intent, skill, or psychology may be drawn
  from moves, clocks, or usernames beyond what is directly observable
  (a move was played, a clock value was recorded). Anything beyond that is
  Inferred or Hypothesis (§7), and must say so.

## 4. Sampling policy

- All corpus inclusion criteria are the ones fixed in DECISIONS.md
  ("Comparative corpus"): `Event = Live Chess`; both ratings integers in
  400–1200 inclusive; `TimeControl` exactly `600`; both players human per
  the available record; the full move sequence parses legally from the
  standard start position; result and termination fields present;
  duplicates removed; no username contributes more than two selected games.
- Selection must use a **committed, deterministic sort/key** (e.g. a stable
  hash or sort over row identity) — never manual cherry-picking of "good"
  examples for the primary sample. An author or agent may not swap in a
  more convenient game after seeing the analysis.
- The audit sample must be stratified across the lower player's game-time
  rating in four bands (400–599, 600–799, 800–999, 1000–1200) and include
  both colours winning, draws where available, and different termination
  types (DECISIONS.md).
- Constructed positions/games used to exercise a specific checker property
  are sampled by design, not by the above criteria, and must be labelled
  **constructed**, never Observed, regardless of how realistic they look.
- Any sample statistic reported anywhere (counts, rates, distributions)
  must state the sample size and the exclusions applied to reach it in the
  same artifact — a bare percentage with no denominator is not acceptable
  output.

## 5. Exclusion policy

Excluded from the **primary 10+0 comparative sample**, unconditionally:

- Any game not matching every inclusion criterion in §4.
- Duplicate games (same source row / same game identity sampled twice).
- A third or later game from a username already contributing two selected
  games.
- Bot-flagged records (per the dataset's own record, or an obvious pattern
  such as the one record excluded during discovery — see
  `research/README.md`).
- **The owner-supplied personal seed game.** It is 5+0 blitz, not 10+0, and
  is retained as qualitative evidence and an exclusion-control fixture
  only (DECISIONS.md, "Personal seed game"). It must never be silently
  folded into a 10+0 statistic.

Every exclusion applied when producing a sample must be recorded in that
sample's generated output (counts in, counts out, reason), not only in this
policy document — see FR-8 and the Epic's "Corpus analysis" acceptance
criteria.

## 6. Retention policy

- **The 14.7 MB third-party workbook (`chess_games_data-set.xlsx`,
  15,431,242 bytes, SHA-256
  `5ba5594427dc01ecb3a70d96698b24d0b8bd9540abd9a60dfdf813db0d503ab1`) must
  never be committed to this repository.** Acquiring it locally (for
  building fixtures) is optional and, when done, must be checksum-verified
  against the recorded SHA-256 before use.
- Only **minimal, anonymised, derived fixtures** needed for deterministic
  offline verification may be committed — small enough to review by hand,
  and never a bulk re-export of the source workbook.
- Any locally acquired raw or private data must live under a gitignored
  path (`data/private/`, `data/raw-private/`, per `.gitignore`) and must
  never be pushed.
- If a source is later found to be non-reusable (licence problem, retracted
  data, a discovered privacy issue), every fixture and claim derived from
  it must be identifiable via its source record (§8) so it can be located
  and removed or re-labelled; this traceability is the reason unregistered
  sources are disallowed (§1).
- Derived analysis outputs (machine-readable results, audit artifacts) are
  retained in the repository as evidence of what Foundations actually
  checked; they are not deleted after review.

## 7. Claim labelling scheme

Every factual or interpretive statement backed by data — in a chapter, a
research note, or a generated report — must carry exactly one of four
labels. This directly implements FR-2 and NFR-4: raw evidence, derived
analysis, manual audit, and hypothesis must stay distinguishable and must
never be silently merged.

| Label | Meaning | Must be accompanied by |
|---|---|---|
| **Observed** | Directly present in a PGN, clock record, chess rule, or a source that was directly inspected. | A source id (§8) that resolves to a registered source record. |
| **Research-backed** | Supported by a named instructional or empirical source, not directly re-derived here. | A source id for that named source. |
| **Inferred** | A reasoned interpretation built on Observed evidence, not itself directly observed. | A one-clause statement of the Observed basis it is inferred from. |
| **Hypothesis** | Plausible but not yet established. | A one-clause statement of how it could be tested/falsified. |

### Mechanical syntax

Two forms are defined so a checker can find and validate every label
without natural-language parsing. A later Task implements the checker; this
section fixes the syntax it must enforce.

**Prose form (chapters, research notes, audit write-ups):** an inline tag
immediately after the claim, before the sentence's closing punctuation,
using square brackets and one of the four exact label strings, followed by
the required accompaniment:

```text
Both rooks were still on their home squares after move ten
[Observed: src-durge2025-000412].

Players in this band tend to under-defend the f7/f2 square after an early
queen sortie [Research-backed: src-seirawan-1994-winning-chess-tactics].

The queen sortie likely provoked the weakening ...g6 [Inferred: from the
Observed move sequence in src-durge2025-000412].

Slower time controls may reduce this error rate [Hypothesis: testable by
comparing one-move material losses across 10+0 vs. 30+0 samples of the same
rating band].
```

The label string must be exactly one of `Observed`, `Research-backed`,
`Inferred`, `Hypothesis` (case-sensitive, no synonyms) so a checker can
match it literally. `Observed` and `Research-backed` tags must include a
`src-...` id that resolves to a registered source record (§8); `Inferred`
and `Hypothesis` tags must include their required accompaniment text rather
than a source id, since they are not themselves a direct citation.

**The checker must normalise runs of whitespace inside the brackets before
matching.** *[Added by Epic 02's pilot chapter; see its `PILOT-FINDINGS.md`,
finding F-V4.]* In real HTML the tag wraps: 37 of the pilot chapter's 38
tags render as `[Observed:\n    src-...]` purely because of source line
wrapping, and every one of them is correct. A checker that matched the tag
literally, as this section previously implied, would reject all 37 and force
a reflow of every chapter. Costs one sentence here; costs a reflow later.

**Where a label is carried by an HTML element, the element itself should
carry both forms.** The pilot chapter's convention — one `<cite class="claim"
data-source="src-...">` whose visible text is `[Observed: src-...]` — makes
the human-readable label and the machine-readable id the same element, so
they cannot drift apart. All 38 of its tags agreed on re-inspection. This is
a recommendation, not yet a rule.

**Structured-data form (position/game/report JSON, chapter metadata):** a
`claimType` field with one of the same four values in kebab-case, alongside
a `source` field (required when `claimType` is `observed` or
`research-backed`):

```json
{
  "claimType": "observed",
  "source": "src-durge2025-000412",
  "statement": "White's queenside castling rights were lost on move 6."
}
```

```json
{
  "claimType": "hypothesis",
  "statement": "Learners in this band miss the f7/f2 weakness more often after 1.e4 than after 1.d4.",
  "testMethod": "Stratify one-move material losses by opening's first move across the audited sample."
}
```

Every displayed chess position, PGN excerpt, statistic, and instructional
claim in a chapter or report must carry one of these two forms. A checker
that finds a factual claim with neither is expected to fail (see Epic 01,
"Editorial and provenance gates").

### Known gap: `Observed` cannot say what it observed

*[Recorded by Epic 02's pilot chapter; see its `PILOT-FINDINGS.md`, findings
F-D5 and F-V3. Not fixed — fixing it changes the label vocabulary, which is
more than one chapter should decide.]*

`Observed` covers "directly present in a … chess rule", and §1 makes a
constructed position an eligible source, so a fact derived by legal-move
enumeration from a position somebody authored is labelled `Observed` — the
same word as a fact about a game two people actually played. Nothing in the
scheme distinguishes them, and the Epic constraint that constructed
positions "may never be presented as Observed evidence" is in literal
tension with a scheme under which `Observed` is the only available label for
them. The pilot compensated in prose, thoroughly, but the compensation is
entirely editorial.

Two candidate fixes are recorded there. The cheaper and mechanically
checkable one: require any `Observed` tag whose source record has
`kind: constructed` to render `[Observed (constructed): src-...]`, which a
checker can enforce from the registry alone. Until then, structured-data
records should carry a `claimBasis` field distinguishing enumeration from an
observed position from enumeration from an authored one, as the pilot
chapter's `positions.json` now does.

The same section has a second unreconciled edge: §1's list of eligible
sources admits no instructional work, while §8's `kind` enumeration includes
`instructional` and §7's own example above cites one. Read literally, **no
`Research-backed` claim is currently possible.** Both should be fixed in one
pass.

## 8. Source record schema

A source record is the thing a `src-...` id or a structured `source` field
must resolve to. Minimum fields:

| Field | Required | Notes |
|---|---|---|
| `id` | yes | Stable key, e.g. `src-durge2025-000412` or `src-seed-172020746012`. |
| `kind` | yes | One of `game`, `dataset`, `instructional`, `constructed`, `derived`. |
| `title` | yes | Human-readable title of the source or dataset. |
| `authors` | conditional | Required for `dataset`/`instructional`. |
| `url` | conditional | Public page, if one exists. |
| `doi` | conditional | Required when the source has one (e.g. the Durge dataset). |
| `licence` | yes | e.g. `CC BY 4.0`, `owner-supplied`, `constructed-no-licence-needed`. |
| `licence_url` | conditional | Required whenever `licence` is a named public licence. |
| `retrieved_date` | yes | ISO date the source was retrieved/constructed. |
| `sha256` | conditional | Required for any locally acquired file not committed to the repo (e.g. the workbook). |
| `transformation` | conditional | Required for any `derived` record: what was done to reach it from its parent source. |
| `anonymised` | yes for `game`/`dataset` derived fixtures | `true`/`false` — whether usernames were replaced (§3). |
| `notes` | optional | Anything a reviewer needs that doesn't fit another field. |

Where this record is committed (e.g. under a future `content/sources/`
directory, per METAPLAN.md's candidate site architecture) is a scaffolding
decision for the site-scaffold Task, not this document; this table fixes
the fields a checker must be able to find regardless of file layout.

## 9. Third-party dataset attribution requirements

Any third-party dataset used anywhere in this book (currently: the Durge et
al. 2025 dataset) must be attributed, in every fixture and source record
derived from it, with all of:

1. **Title** — *The Art of Thinking in 64 Squares: Chess Dataset*.
2. **Authors** — Durge, Shreyas; Pawar, Niranjan; Karale, Harshad; Bhosale,
   Jagjit; Kadam, Rutuja.
3. **Version** — Version 1 (Mendeley Data).
4. **DOI** — `10.17632/m2wxzmhv6s.1`.
5. **Licence URL** — the CC BY 4.0 licence deed/URL as published by
   Mendeley Data for this dataset.
6. **Transformation description** — what was done to reach the committed
   fixture from the source row(s) (filtering, anonymisation, format
   conversion).
7. **SHA-256** of the original acquired file — recorded so the un-committed
   14.7 MB workbook can be verified if re-acquired
   (`5ba5594427dc01ecb3a70d96698b24d0b8bd9540abd9a60dfdf813db0d503ab1` for
   the file inspected on 2026-08-05, per `research/README.md`).

Attribution must never state or imply that the dataset's authors or
Chess.com endorse this book, its methods, or its conclusions. The dataset
supplies raw material; any interpretation is this book's alone and must be
labelled Inferred or Hypothesis as appropriate (§7).

## 10. Enforcement note

This document defines policy and the exact syntax a checker must
recognise. It does not itself implement `verify.sh` checks. Per
`EPIC-01-FOUNDATIONS.md`'s task decomposition, mechanical enforcement
(provenance-reference resolution, claim-label syntax validation, source
record existence checks) is delivered in later Foundations Tasks, with
negative-control fixtures proving each checker can fail. Until that
enforcement lands, compliance with this document is a human-review
requirement, not yet a gated one.

## See also

- [DECISIONS.md](DECISIONS.md) — the platform, rating band, time control,
  corpus mixture, and engine-policy decisions this document implements.
- [ROADMAP.md](ROADMAP.md) — the non-binding pilot and chapter spine; none
  of it changes the policies above.
- [METAPLAN.md](METAPLAN.md) — the chapter contract's "Sources and
  provenance" section (§10 there) that this document's labelling scheme
  makes mechanically checkable.
- [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md) — where the checkers
  implementing §7's syntax and §8's schema are scoped as delivery Tasks.
- [research/README.md](research/README.md) — the concrete provenance notes
  for the two sources currently in scope.
