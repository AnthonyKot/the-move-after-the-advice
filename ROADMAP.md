# Roadmap Reference (Non-binding)

Status: recorded for Epic 01 on 2026-08-05. **Everything in this document is
a non-binding reference, not committed scope.** It implements FR-11 and the
PRD's "Next gated milestone" and "Out of Scope" sections, and exists so the
pilot and later Parts have one visible, revisable home instead of being
scattered across planning documents.

## Scope status at a glance

| Item | Status | Gate to begin |
|---|---|---|
| **Epic 1 — Foundations** | Committed, current scope (this repository) | — |
| **Pilot — "Learn openings"** | Gated, not committed | Foundations passes deterministic verification (`npm test`) *and* explicit human acceptance of the completion question in `EPIC-01-FOUNDATIONS.md` |
| **Provisional 21-chapter spine (Parts I–V)** | Non-binding roadmap | May only be revised/committed after corpus evidence *and* the pilot passes its own deterministic and human gates |
| **Epics 2–7** | Non-binding roadmap | Same as the spine — none may be commissioned before the pilot passes |

No item below this line is authorized work. Recording an item here does not
commission it. See NFR-5 (evidence-gating over scheduling): elapsed time or
task estimates never substitute for a passed gate.

## The pilot: "Learn openings" (gated, not committed)

The owner may separately commission one pilot Epic — the chapter **"Learn
openings"** (Part II, chapter 5 in the spine below) — but only after
Foundations passes every deterministic check in `./verify.sh` *and* receives
explicit human acceptance against the completion question in
`EPIC-01-FOUNDATIONS.md`:

> Does this repository now make it difficult to publish illegal chess,
> untraceable evidence, or a structurally incomplete chapter — and does it
> remain honest about everything it cannot verify?

If commissioned, the pilot must run the full pipeline defined in
`METAPLAN.md` ("Chapter production flow"): research/contract → draft →
independent adversarial review (a fresh agent execution, review-only) →
revision/integration → deterministic verification → human editorial and
chess acceptance. No additional chapter may be commissioned until the pilot
passes that pipeline. Recording this gate here does not commit the current
Foundations phase to writing the pilot, and this repository's current phase
does not include drafting pilot content (see PRD "Out of Scope").

## Provisional 21-chapter spine (Parts I–V)

This is a working hypothesis from corpus research and the pilot's eventual
learnings, copied here from `METAPLAN.md` for visibility — not re-derived,
and not authorized. Order, count, and grouping may all change once corpus
evidence (Epic 01's audit) and the pilot's review land.

### Part I — Keeping the board intact

1. **Stop blundering** — What can the opponent do immediately after my move?
2. **Checks, captures, threats** — Which forcing moves deserve calculation?
3. **Slow down** — Which positions deserve clock time?
4. **Calculate deeper** — Where does a line begin, and when may it stop?

### Part II — Leaving the opening

5. **Learn openings** *(pilot — see above)* — What happens when memory ends?
6. **Control the centre** — What does controlling this square buy?
7. **Develop your pieces** — Which piece currently has no useful job?
8. **Castle early** — Is castling actually the safest king decision?
9. **Do not move the same piece twice** — When is another move worth the
   tempo?

### Part III — Finding a plan

10. **Have a plan** — What is the worst-placed piece?
11. **Look for pawn breaks** — What position will the pawn move create?
12. **Trade when ahead** — Which advantage survives the exchange?
13. **Attack the king** — What must be true before an attack is justified?

### Part IV — Endings worth knowing

14. **Learn endgames** — Which small set changes earlier decisions?
15. **Activate the king** — When does the king become a working piece?
16. **Create a passed pawn** — When is its creation more important than its
    advance?

### Part V — Building an improvement loop

17. **Do tactics puzzles** — Is the failure recognition, candidates, or
    calculation?
18. **Analyse your games** — What should be done before the engine is
    enabled?
19. **Play slower games** — What additional decision quality does the extra
    time buy?
20. **Study master games** — Where should the learner pause and predict?
21. **Play more** — What feedback must be carried into the next game?

## Roadmap Epics beyond the PRD's committed scope

None of Epics 2–7 may be commissioned until the pilot passes deterministic
verification and human editorial review.

- **Epic 2 — Board safety.** Threat recognition; loose and undefended
  pieces; forcing-move candidate generation; calculation boundaries and
  clock allocation. (Corresponds to spine Part I.)
- **Epic 3 — Leaving the opening.** Opening memory and deviation; centre,
  development, king safety, and tempo; interactions and exceptions among
  the principles. (Corresponds to spine Part II, beyond the pilot chapter.)
- **Epic 4 — Finding plans.** Worst-placed piece; pawn breaks; exchanges
  and conversion; conditions for a king attack. (Part III.)
- **Epic 5 — Useful endgames.** Minimal high-transfer endgame set; king
  activity; passed-pawn decisions; links back to earlier exchange
  decisions. (Part IV.)
- **Epic 6 — The improvement loop.** Tactics-practice diagnosis; two-pass
  game review before and after engine use; time-control experiments;
  prediction-based use of master games; measuring transfer across later
  games. (Part V.)
- **Epic 7 — Publication and collection integration.** Final accessibility
  and responsive review; complete navigation and About/method pages;
  published-artifact verification; deployment documentation; integration
  with the wider book collection, if desired.

Epics are intended to be delivered sequentially. Per `METAPLAN.md`, parallel
chapter Epics become safe only after shared artifacts (navigation, contents,
status) are generated from per-chapter metadata rather than hand-maintained,
and chapter directory ownership is stable — both are Foundations-era work,
not roadmap work.

## Revision policy

- This spine is evidence, not a promise. Epic 01's corpus audit (FR-8) may
  contradict the assumed error-class ordering; where it does, this document
  is expected to change, not the audit.
- The pilot's own review may change the chapter contract, the verifier, or
  the spine order for Part II and beyond (`METAPLAN.md`, "Epic 1 — Pilot").
- No page produced under this roadmap, if and when it is commissioned, may
  promise a specific rating improvement (FR-10); that constraint is not
  itself revisable by corpus evidence.
- Any change to this document should say what evidence justified the
  change, so the roadmap stays auditable rather than becoming an
  unexplained moving target.

## See also

- [DECISIONS.md](DECISIONS.md) — the binding Foundations decisions this
  roadmap does not alter.
- [POLICIES.md](POLICIES.md) — the data/claim rules any future corpus
  evidence used to revise this roadmap must follow.
- [METAPLAN.md](METAPLAN.md) — the source of the spine and Epic
  descriptions above, plus the full chapter contract the pilot must follow.
- [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md) — Foundations' own
  acceptance criteria and completion question, which gate the pilot above.
