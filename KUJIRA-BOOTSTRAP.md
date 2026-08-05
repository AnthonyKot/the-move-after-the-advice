# Kujira Bootstrap

This runbook turns `METAPLAN.md` into persisted Kujira planning state.

## Project registration

- Repository: `/home/diablo/codebook/chess-book`
- Base branch: `main`
- Persistent Kujira database: `/home/diablo/codebook/.kujira/chess.db`
- Initial mode: real agents, Auto-Fix disabled

## PRD

Create a PRD named:

```text
the-move-after-the-advice
```

Use this initial context:

```text
Read METAPLAN.md, DECISIONS.md, EPIC-01-FOUNDATIONS.md, and research/README.md
in the project root completely. Treat METAPLAN.md as the authoritative product
and editorial strategy, DECISIONS.md as the accepted Foundations choices, and
the Epic document as the first delivery boundary.

Draft a PRD for the complete evidence-backed chess book-site. Preserve the
whole roadmap, but make Foundations and evidence the first mandatory outcome.
The learner diagnosis and chapter spine remain hypotheses until corpus research
supports them.

Requirements must preserve:
- explicit observed, research-backed, inferred, and hypothesis labels;
- source, privacy, sampling, and provenance policies;
- per-chapter ownership and generated shared navigation;
- legal FEN, PGN, position, and move verification;
- adversarial review artifacts and human editorial acceptance;
- no rating-improvement promise;
- Foundations followed by one pilot before chapter production.

Do not convert all planned chapters directly into implementation Tasks. Do not
write chapters during Foundations.
```

Review the generated PRD before saving. In particular, reject any requirement
that contradicts DECISIONS.md or silently changes the platform, corpus, engine,
library, or diagnosis.

## Epic proposal

After saving the PRD, use **Propose Epics** with:

```text
Propose the delivery roadmap described by METAPLAN.md. Foundations must be the
first and only currently committed Epic. Represent the pilot as a separate,
planned gated Epic that may be commissioned only after Foundations acceptance.
Preserve later Parts as non-binding, outcome-oriented roadmap Epics rather than
technical layers.

Nothing after Foundations may start until its acceptance criteria pass. Nothing
after the pilot may start until the pilot passes deterministic verification and
human editorial review.
```

Approve the roadmap, but activate only **Foundations and evidence**.

## Foundations Epic brief

If the Epic is created manually, use:

```text
Implement EPIC-01-FOUNDATIONS.md. Establish the evidence boundary, corpus and
claim schemas, static-site skeleton, structured sample position, deterministic
chess-data checks, chapter constitution, initial analysis/manual-audit workflow,
and one canonical npm test gate. Do not write a full chapter or promise rating
improvement. Apply DECISIONS.md and preserve the seed game's primary-corpus
exclusion. Record any new unresolved product choices rather than allowing agents
to choose them accidentally.
```

## Decomposition instruction

In the Epic’s **Decompose** flow, use:

```text
Read METAPLAN.md, DECISIONS.md, EPIC-01-FOUNDATIONS.md, research/README.md, and
research/seed-game-172020746012.pgn. Decompose only Foundations into 5–7
meaningful delivery Tasks, each no larger than two days.

The first Task must establish package.json, npm test, verify.sh, the static-site
scaffold, baseline structure/link checks, and one data-backed sample position so
Kujira auto-verification is meaningful after that run.

Testing belongs in each implementation Task, not a standalone testing Task.
Later Tasks must extend the same npm test gate. Use committed fixtures and make
normal verification network-independent. Do not write a full book chapter.
Treat the personal 5+0 game as qualitative/out-of-band evidence; do not include
it in the primary 10+0 measurements. Make comparative-corpus acquisition
optional, checksum-verified, and attributable; never commit the full workbook.

Preserve dependencies among the site/verification scaffold, evidence schemas,
chess legality checks, corpus analysis/manual audit, chapter constitution, and
final integration. Acceptance criteria must be observable and must distinguish
automated checks from human judgment.
```

Review the proposed graph before saving. The decomposer accepts at most eight
Tasks; reject micro-tasks and technical-layer-only splits.

## Execution

For each ready Task:

1. Inspect Task Overview and acceptance criteria.
2. Run the read-only preflight analysis.
3. Start the agent only when the preflight says GO.
4. Inspect attributed commits and changed files.
5. Require a fresh passing `npm test` verification.
6. Run post-execution review and resolve material findings.
7. Mark complete only when traceability and review gates pass.

Every Task starts a fresh Claude Code process. Kujira does not currently expose
Claude’s internal subagent Task tool to execution agents. Separate Kujira Tasks
are the agent boundaries; separate Epics are the concurrency boundaries.

## Recovery

Keep Auto-Fix disabled during Foundations. Once `npm test` has demonstrated that
it catches real failures, restart with at most one recovery attempt and a small
budget. Automatic recovery must not compensate for a weak verifier.
