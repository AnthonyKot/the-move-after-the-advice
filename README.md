# The Move After the Advice

An evidence-backed chess book-site for an adult software developer who has
played online for several years, remains around 600 rating in a defined pool,
and cannot turn familiar chess advice into decisions at the board.

The book translates slogans such as “learn openings”, “stop blundering”, and
“have a plan” into observable decision procedures, bounded practice, and
post-game review.

## Current status

The repository is at the Foundations stage. No chapter has been commissioned.

- [METAPLAN.md](METAPLAN.md) is the durable product and editorial strategy.
- [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md) is the first delivery slice.
- [KUJIRA-BOOTSTRAP.md](KUJIRA-BOOTSTRAP.md) contains the exact planning and
  decomposition prompts for Kujira.
- [DECISIONS.md](DECISIONS.md) fixes the accepted learner, corpus, and
  implementation choices, their rationale, and known limitations.
- [POLICIES.md](POLICIES.md) fixes source, licence, privacy, anonymisation,
  sampling, exclusion, and retention rules, plus the mechanically checkable
  Observed/Research-backed/Inferred/Hypothesis claim-labelling scheme.
- [ROADMAP.md](ROADMAP.md) records the gated pilot chapter and the
  provisional 21-chapter spine as non-binding references, separate from
  Foundations' committed scope.
- [research/](research/) records source inspection and the owner-supplied seed
  PGN.

## Delivery rule

Foundations must pass deterministic verification and human review before the
pilot chapter, “Learn openings”, begins. The remainder of the book stays a
roadmap until that pilot proves the method.

## Verification

The Foundations Epic will establish one canonical command:

```bash
npm test
```

Until that Epic lands, this repository contains planning documents only.
