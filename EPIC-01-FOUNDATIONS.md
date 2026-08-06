# Epic 01 — Foundations and Evidence

## Outcome

Establish a trustworthy production foundation for *The Move After the Advice*:
a static-site skeleton, a defined learner/corpus boundary, structured and
provenance-backed chess examples, an enforceable chapter contract, and one
canonical deterministic verification command.

At the end of this Epic, the repository can render and verify one sample chess
position from committed data. It is ready to produce the pilot chapter, but it
does not yet contain that chapter.

## Why this Epic comes first

The book’s current learner diagnosis is a hypothesis. Producing chapters before
pinning the rating pool, sampling real games, defining the evidence boundary,
and validating chess data would turn generic advice into confident but
unverifiable prose.

The Epic therefore builds the measurement and editorial system before it
commissions content.

## In scope

### Repository and site foundation

- Static-first site scaffold with an index, About/method page, shared styles,
  and progressive-enhancement entry point.
- Per-chapter directory and metadata contract that allows shared navigation and
  status pages to be generated later.
- One committed sample position rendered from structured data.
- Mobile-readable, keyboard-operable, semantic HTML baseline.

### Canonical verification

- A minimal `package.json` whose `test` script invokes `./verify.sh`.
- One `verify.sh` entry point suitable for Kujira automatic verification.
- Gating checks for repository structure, HTML, internal links, metadata, FEN,
  PGN, legal moves, provenance references, and basic accessibility semantics.
- Negative controls proving each important checker can fail.
- Verification leaves the worktree clean.

### Evidence and corpus contract

- Pin the target chess platform, rating pool, and time control.
- Define corpus licensing, privacy, anonymisation, sampling, exclusion, and
  retention rules.
- Preserve the distinction between raw games, derived measurements, manual
  audit, instructional inference, and hypothesis.
- Commit a small legal fixture corpus that permits deterministic tests without
  a network connection.
- Define—but do not overclaim—candidate measurements such as one-move material
  losses, missed forcing moves, opening-exit state, and clock use.

### Book constitution

- Convert the chapter contract in `METAPLAN.md` into a concise enforceable
  authoring document.
- Define the required hold, procedure, boundary, practice, review, and
  provenance sections.
- Add a structural checker for requirements that can be verified mechanically.
- Record explicitly what requires adversarial and human review.

### Initial analysis and manual audit

- Implement a small corpus importer/analyser against committed fixtures.
- Produce a machine-readable result and a human-readable audit artifact.
- Manually inspect a sample of classifications.
- Record which proposed learner diagnoses are supported, contradicted, or still
  unknown.
- Treat the provisional chapter spine as revisable evidence, not an output the
  analysis is required to confirm.

## Out of scope

- Writing a full book chapter.
- Claiming that the target learner’s dominant problem is already known.
- Promising Elo improvement.
- Building an opening explorer, chess engine, tactics platform, account system,
  or online game importer.
- Depending on a live API for the verification gate.
- Bulk collection of player profiles or personally identifying information.
- Parallel chapter production.
- Automatic publication.

## Acceptance criteria

### Learner and evidence boundary

- [ ] The target platform, rating band, and time control are named in a durable
      decision record.
- [ ] The choice records its rationale and limitations.
- [ ] Source, licence, privacy, anonymisation, sampling, and retention policies
      are documented.
- [ ] Observed, research-backed, inferred, and hypothesis claims have distinct
      representations or mandatory labels.
- [ ] Raw evidence and derived analysis cannot be silently confused.

### Site and content model

- [ ] A local static preview renders an index, method page, and one sample
      position.
- [ ] The sample is produced from registered structured chess data rather than
      duplicated board markup.
- [ ] The per-chapter metadata schema supports title, advice, decision,
      lifecycle status, dependencies, and provenance.
- [ ] Shared navigation/status can be generated from metadata without every
      chapter editing the same hand-maintained register.
- [ ] The sample interaction can be completed with a keyboard and does not hide
      its prompt from assistive technology.

### Chess correctness gates

- [ ] Every registered FEN parses.
- [ ] Side to move is explicit.
- [ ] Every presented move is legal from the stated position.
- [ ] Every PGN fixture parses and reaches any position it claims to reach.
- [ ] Constructed, adapted, and observed examples are distinguishable.
- [ ] Deliberately invalid FEN, PGN, and move fixtures make their checker fail.

### Editorial and provenance gates

- [ ] A committed book constitution defines the stable chapter contract.
- [ ] A structural checker requires advice, unresolved decision, hold,
      procedure, boundary, practice, after-game review, and provenance.
- [ ] The hold appears before revealed analysis.
- [ ] Registered observed/research-backed claims resolve to a source record.
- [ ] The constitution separates automated proof from adversarial and human
      judgment.
- [ ] A deliberate missing section and broken provenance reference fail.

### Corpus analysis

- [ ] A small committed fixture corpus can be analysed offline.
- [ ] Sampling and exclusion decisions are included in generated output.
- [ ] At least one classification is manually audited end to end.
- [ ] The audit reports supported, contradicted, and unresolved hypotheses.
- [ ] Engine evaluation, if used, is not presented as the learner’s reason.

### Delivery and operations

- [ ] `npm test` runs the complete deterministic gate from the repository root.
- [ ] The command exits non-zero for every negative control exercised by its
      focused test.
- [ ] Normal verification passes and leaves the Git worktree clean.
- [ ] Setup and verification work from a clean clone without undocumented
      local files.
- [ ] The Epic is ready for human review and the pilot has not begun.

## Suggested task decomposition

Kujira should generate the final Tasks from the approved PRD and Epic. This is
the intended delivery shape, not a list to copy blindly.

1. **Scaffold the site and canonical verification contract**
   - Establish site structure, chapter metadata, `package.json`, `verify.sh`,
     baseline HTML/link/structure checks, and one data-backed sample position.
   - This Task must make later automatic verification meaningful.

2. **Define source, privacy, corpus, and claim schemas**
   - Pin the learner pool through a decision record and implement durable
     provenance/corpus formats with fixture tests.

3. **Validate chess data and legal continuations**
   - Add FEN, PGN, side-to-move, legal-move, and position-reconstruction gates,
     including negative controls.

4. **Build the initial corpus analysis and manual-audit workflow**
   - Analyse committed fixtures, emit reproducible results, and record a manual
     audit without turning engine output into a causal explanation.

5. **Codify and enforce the chapter constitution**
   - Write the authoring contract and add mechanical checks for its enforceable
     portions, with explicit human-review boundaries.

6. **Integrate Foundations and prove clean-clone operation**
   - Reconcile documentation and generated surfaces, run all gates from a clean
     state, and prepare the evidence bundle for human acceptance.

## Dependency intent

```text
Site and verification scaffold
    ├──> Evidence/corpus schemas ──> Corpus analysis and audit ──┐
    └──> Chess legality gates ───────────────────────────────────┤
                                                                ├──> Integration
Evidence/corpus schemas ──> Chapter constitution and checker ───┘
```

Kujira serialises Tasks inside one Epic worktree even when the dependency graph
identifies conceptual parallelism. The graph still records what evidence each
Task may rely on and prepares the plan for later delivery models.

## Verification command

The first implementation Task must establish:

```bash
npm test
```

Kujira prefers `npm test` when it discovers a repository verification command.
The script should delegate to `./verify.sh`, which remains the human-readable
single entry point.

## Human decisions approved for decomposition

`DECISIONS.md` is the binding Foundations decision record. In summary:

1. **Rating pool:** Chess.com, with both game-time ratings in 400–1200.
2. **Time control:** rated standard 10+0 (`TimeControl "600"`).
3. **Corpus source:** a documented mixture of the owner-supplied 5+0 seed game,
   a deterministic anonymised sample from a CC BY 4.0 Chess.com-game dataset,
   and constructed checker controls. The blitz seed is deliberately excluded
   from primary 10+0 measurements.
4. **Engine policy:** no engine in Foundations.
5. **Implementation language:** Node.js and browser JavaScript, using a pinned
   local chess-rules dependency.
6. **Board renderer:** generated semantic HTML and/or SVG with keyboard controls
   and a text equivalent; no CDN dependency.

An implementation agent must not replace these choices silently because a
different library or data source happens to be familiar.

## Completion decision

Human acceptance asks one question:

> Does this repository now make it difficult to publish illegal chess,
> untraceable evidence, or a structurally incomplete chapter—and does it remain
> honest about everything it cannot verify?

If yes, create the Pilot Epic. If not, repair Foundations before producing
prose.

### Decision

**ACCEPTED by AnthonyKot on 2026-08-06.**

Both gates are now closed: the corpus audit was reviewed and accepted by a
named human (`analysis/audit-status.json`, `analysis/AUDIT.md` §5), and the
completion question above is answered yes. The deterministic gate passed at
225/225 with all negative controls and drift guards, and the published
artifact was verified live.

Acceptance is scoped to what the question asks — that the repository makes
illegal chess, untraceable evidence, and structurally incomplete chapters
hard to publish, and stays honest about its limits. It does not assert
editorial or pedagogical quality; no chapter prose exists yet to judge.

This authorises exactly one next unit of work: the "Learn openings" pilot
Epic defined in [ROADMAP.md](ROADMAP.md). It does not authorise the
21-chapter spine or Epics 2-7, none of which may be commissioned until the
pilot passes its own deterministic and human gates.
