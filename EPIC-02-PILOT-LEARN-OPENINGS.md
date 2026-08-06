# Epic 02 — Pilot chapter: "Learn openings"

## Authorisation

Both Foundations human gates closed on 2026-08-06 (commit `8754e89`): the
corpus audit was accepted by a named human reviewer, and the completion
question in [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md) was answered
yes. Under [ROADMAP.md](ROADMAP.md) that authorises **this Epic and nothing
else**.

No further chapter, and no Epic 3-7, may be commissioned until this pilot
passes both its deterministic gate and human editorial/chess acceptance.

## Scope

Produce **exactly one** complete chapter through the full pipeline in
[METAPLAN.md](METAPLAN.md) ("Chapter production flow"). The pilot's second
purpose is diagnostic: it must expose where the chapter contract, the
checkers, or the site scaffold are wrong. Findings that contradict
CONSTITUTION.md or the verifier are **expected output**, not failure.

Out of scope: any second chapter, spine revision, navigation redesign, or
new site features not required by this chapter.

## The chapter under contract

| Field | Value |
|---|---|
| `id` | `learn-openings` |
| Directory | `content/chapters/learn-openings/` |
| `title` | "Learn openings" |
| `advice` | The familiar slogan: that improvement comes from studying openings. |
| `decision` | Which move to choose on the first move that memory does not cover. |
| `dependencies` | `[]` — this is the first chapter. |
| `order` | Omit. The 21-chapter spine is explicitly non-binding, and a lone chapter needs no ordering. |

`status` moves `contract` → `draft` → `adversarial-review` → `revision` →
`accepted`, one step per Task below. It must never be set to `accepted` by an
agent; only human acceptance sets that.

## Deliverables

- `content/chapters/learn-openings/metadata.json` — schema in
  CONSTITUTION.md §3.
- `content/chapters/learn-openings/chapter.html` — the ten sections of
  CONSTITUTION.md §4, each `<section data-section="...">`, each exactly once,
  in the specified order.
- Source records appended to `content/sources/sources.json`.
- A review artifact from Task 3 at
  `content/chapters/learn-openings/REVIEW.md`.

## Tasks

### Task 1 — Research and contract (`status: contract`)

Select the evidence, define the decision and its defensible alternatives,
register every source, and specify the procedure, exercise, boundary, and
explicit non-claims. Commit the contract and evidence packet before any
prose exists.

### Task 2 — Write (`status: draft`)

Produce `chapter.html` and any position data from the approved contract. Add
the practice exercise and the post-game review section. Do not quietly amend
the contract to suit convenient prose — if the contract is wrong, say so and
change it deliberately.

### Task 3 — Adversarial review (`status: adversarial-review`)

**A fresh agent execution. Review only — it must not edit the chapter.**
Write `REVIEW.md` covering chess reasoning, pedagogy, provenance,
overclaiming, boundary cases, voice, and contract compliance, with concrete
evidence and proposed corrections.

### Task 4 — Revise and integrate (`status: revision`)

Resolve every review finding explicitly. Apply accepted corrections. Record
each rejected finding **and the reason for rejection**. Re-run all gates and
prepare for human acceptance.

Deterministic verification is not its own Task. `npm test` runs after
implementation and after revision.

## Constraints the agents must respect

These are the failure modes Foundations was built to catch. Each is already
enforced or already documented; none is advisory.

1. **The real source registry is `content/sources/sources.json`, currently
   `[]`.** `data/fixtures/corpus/sources.json` is the corpus *fixture*
   registry and is not where chapter sources go. Every `src-...` id cited in
   `chapter.html` via `data-source` must resolve in the real registry.
2. **`metadata.json`'s `provenance` must be a superset** of every
   `data-source` id cited inline. It is checked, not hand-reconciled.
3. **The sample is eight games, quota-selected.** Nothing may be phrased as a
   claim about Chess.com's 400-1200 population. Scope every finding to the
   sample, as `analysis/AUDIT.md` does.
4. **No game in the corpus carries `%clk` data.** No claim about clock
   pressure, time trouble, or rushed moves is available from this evidence.
   Hypothesis H4 is Unresolved for exactly this reason.
5. **An unplayed legal capture is not evidence of oversight** (H2,
   Unresolved). The corpus contains a live trap: in `durge-400-599-b` the
   analyzer lists `Qxg5` as an available unplayed capture at ply 8, but
   `Bxg5` refutes it — `4...f6` was correct. Treating the
   `forcingOptionsUnplayed` counts as mistakes would be wrong.
6. **Constructed positions must be labelled as constructed** and may never be
   presented as Observed evidence about how learners actually play.
7. **No rating-improvement promise** (FR-10), scanned by
   `checks/rating-promise.js`. This constraint is not revisable by evidence.
8. **The `hold` section precedes `worked-positions`** and every later
   section. This is the same check as section order, so there is no weaker
   path to revealing analysis early. The `hold` should reuse the
   `hidden`-attribute pattern that `tools/build-site.js` already applies
   per position.
9. **Claim labels** — `Observed`, `Research-backed`, `Inferred`,
   `Hypothesis` — per POLICIES.md §7.

## Gate

`npm test` must pass — currently 225 tests plus real-tree gates, negative
controls, and generated-artifact drift guards. A chapter that fails any gate
is not a candidate for human acceptance, and the Pages workflow will refuse
to deploy the revision.

## Completion question

> Does this chapter turn "learn openings" into a decision the reader can
> actually make at the board, using only evidence the repository can trace —
> and does it stay honest about what the eight-game sample cannot show?

If yes, the pilot passes and the spine may be revised from what it exposed.
If no, revise the chapter, the contract, or the verifier before any further
chapter is commissioned.
