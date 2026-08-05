# The Move After the Advice — Metaplan

## Purpose

Create an evidence-backed chess book-site for an adult software developer who
has played online chess for roughly three years, has made little progress, and
is stuck around 600 rating on a defined platform and time control.

The book will take familiar advice such as "learn openings", "stop
blundering", and "have a plan" and convert it into concrete decisions the
reader can make during a game, practise across several games, and review
afterwards.

This repository is also intended to be a real production target for Kujira:

```text
Idea -> PRD -> Epics -> Tasks -> Claude Code runs -> Commits
     -> Review -> Verification -> Pull requests
```

The objective is not to ask one agent to write a whole book. The objective is
to create a repeatable, inspectable production system in which research,
chapter contracts, writing, adversarial review, revision, and deterministic
verification are separate stages.

## Working title

**The Move After the Advice**

*What chess advice means when you actually have to choose a move.*

The title is provisional. It describes the central transformation: a slogan
becomes useful only when it tells the learner what to inspect, choose, or do in
a specific position.

## Primary learner

The initial learner is defined behaviorally:

- An adult software developer.
- Has played online chess for approximately three years.
- Knows the rules, common terminology, basic opening principles, and common
  tactical motifs.
- Continues to lose games without being able to explain the earliest important
  mistake.
- Has consumed generic advice but cannot reliably turn it into a move at the
  board.
- Is around 600 rating on a platform and time control that must be pinned before
  corpus research begins.

"600 online" is not a sufficiently precise population. Chess platforms use
different rating pools, and time controls create different decision problems.
The Foundations Epic must choose and document the target, for example one
specific rapid pool.

The assumption that this learner's main problems are one-move material losses,
threat recognition, calculation discipline, and ineffective review is a
**hypothesis** until checked against representative games.

## Learner job

> When generic chess advice does not tell me what to play, I want a small
> decision procedure I can apply at the board, so I can diagnose and reduce one
> recurring class of mistakes.

Related jobs:

- Recognise when a familiar slogan applies and when it does not.
- Choose a move without relying on opening memory alone.
- Decide which positions deserve additional clock time.
- Review a game without letting the engine replace the learner's reasoning.
- Carry one correction into the next several games.
- Distinguish a bad decision from a bad outcome.

## Evidence of learner progress

Opening a chapter or solving one position is not mastery. Rating is a noisy,
lagging outcome and must not be promised as a chapter result.

Useful evidence includes:

- Fewer undefended pieces lost in one move over a defined sample of games.
- Earlier recognition of the opponent's immediate threats.
- More clock time spent on consequential positions and less on routine ones.
- Ability to identify the earliest important error before consulting an engine.
- Correct use of a chapter's procedure in unfamiliar positions.
- A written post-game diagnosis that distinguishes process, calculation, and
  knowledge errors.
- Evidence that one selected error class declined across a later sample.

These measures are candidates, not established product claims. The Foundations
Epic must determine which can be measured honestly from PGNs, clock data, and
manual review.

## Editorial thesis

Generic chess advice is often true but underspecified. "Develop your pieces"
does not identify which piece, what counts as development, what threat must be
answered first, or when moving an already-developed piece is correct.

Each chapter therefore performs the same conversion:

```text
Slogan -> Situation -> Decision -> Procedure -> Boundary
       -> Practice -> Post-game evidence
```

The book must not merely replace short slogans with longer slogans. A procedure
is useful only if the reader can perform it with information available during
their own game.

Software-development analogies may be used when they clarify a real
relationship. They must not become the book's evidence, voice, or organising
gimmick. "Debug your chess" is a useful framing only when it produces an actual
diagnostic method.

## Chapter contract

Every chapter should contain the following elements in a stable order.

### 1. The advice

State the familiar advice faithfully. Do not make it artificially foolish in
order to defeat it.

### 2. Where it stops helping

Identify the first real decision the slogan leaves unresolved.

### 3. The decision

Present a choice with at least two defensible alternatives. If no plausible
alternative exists, it is an instruction or fact, not the central decision for
a chapter.

### 4. The hold

Show a legal chess position and require the reader to commit before the
discussion continues. Ask for:

- Candidate move or plan.
- Opponent's most important reply or threat.
- Reason for the choice.
- Information the reader wishes they had.

The answer and subsequent moves must remain hidden until the learner chooses.

### 5. The procedure

Give a small sequence of observations or decisions that can be performed at the
board. It must specify where to start and when to stop.

### 6. Worked positions

Use several legal positions that exercise different branches of the procedure.
At least one should show the procedure's normal use, one should expose a common
misapplication, and one should demonstrate a meaningful exception.

### 7. Boundary and counterexample

State where the procedure stops being reliable. Advice without a boundary
becomes another slogan.

### 8. Next games

Assign a bounded exercise, usually five to ten games. It must be possible to
perform without cooperation from an opponent or access to unavailable data.

### 9. After the game

Provide a review method with observable questions and a predeclared success
criterion. The result of the game must not by itself determine whether the
decision was good.

### 10. Sources and provenance

Record the source of every game, position, quotation, statistical claim, and
instructional claim. Separate:

- **Observed:** present in a PGN, clock record, rule, or directly inspected
  source.
- **Research-backed:** supported by a named instructional or empirical source.
- **Inferred:** a reasoned interpretation of observed evidence.
- **Hypothesis:** plausible but not yet established; include how it could be
  tested.

## Example chapter: "Learn openings"

The operational question is:

> What should I do on move five when my opponent plays something I have never
> seen?

Possible procedure:

1. Identify the opponent's immediate threat.
2. Check whether any piece is attacked, undefended, or tactically overloaded.
3. Look for a developing move that also answers the threat.
4. Improve king safety without assuming castling is automatically best.
5. Compare the resulting position with the move remembered from opening study.

The chapter should include positions where:

- General development principles give a safe answer.
- Continuing a memorised plan loses material because the position changed.
- Concrete opening knowledge is genuinely necessary.

Suggested practice:

- For the next ten games, record the first unfamiliar move.
- Before replying, write or mentally state the opponent's threat and the reason
  for the chosen move.
- After the game, determine whether opening knowledge caused the loss or merely
  received the blame.

The chapter must not argue that opening study is useless. It must explain what
opening study is supposed to provide and how to act when memory ends.

## Provisional chapter spine

The final order must be informed by corpus research. This list is a working
hypothesis.

### Part I — Keeping the board intact

1. **Stop blundering** — What can the opponent do immediately after my move?
2. **Checks, captures, threats** — Which forcing moves deserve calculation?
3. **Slow down** — Which positions deserve clock time?
4. **Calculate deeper** — Where does a line begin, and when may it stop?

### Part II — Leaving the opening

5. **Learn openings** — What happens when memory ends?
6. **Control the centre** — What does controlling this square buy?
7. **Develop your pieces** — Which piece currently has no useful job?
8. **Castle early** — Is castling actually the safest king decision?
9. **Do not move the same piece twice** — When is another move worth the tempo?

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
18. **Analyse your games** — What should be done before the engine is enabled?
19. **Play slower games** — What additional decision quality does the extra time
    buy?
20. **Study master games** — Where should the learner pause and predict?
21. **Play more** — What feedback must be carried into the next game?

## Evidence and corpus strategy

The content order must not be justified by stereotypes about 600-rated players.
Build a small, auditable evidence base.

### Corpus requirements

- Pin one platform and time control.
- Use games whose publication and reuse are permitted.
- Prefer anonymised or public game identifiers over player profiles.
- Preserve original PGNs separately from derived summaries.
- Record sampling rules and exclusions.
- Do not infer a player's thoughts from moves or clock data.
- Distinguish engine evaluation changes from pedagogically meaningful errors.

### Candidate analysis

A corpus tool may measure or assist review of:

- One-move material losses.
- Missed immediate checks and captures.
- First significant material or evaluation swing.
- Opening exit state: material, development, king safety, and clock use.
- Time spent before consequential errors when clock data exists.
- Game termination and repeated tactical motifs.

Engine output is evidence about a position, not an explanation of why a learner
made a move. A sample of classifications must be manually reviewed before it is
used to determine the book's spine.

## Site architecture

The site should be static-first and progressively enhanced. A reader must be
able to read the main argument without an account or application backend.

Candidate structure:

```text
content/
  chapters/
    01-stop-blundering/
      metadata.json
      contract.md
      chapter.html
      positions.json
      review.md
  sources/
  claims/
data/
  corpus/
  derived/
site/
  index.html
  about.html
  static/
tools/
checks/
verify.sh
```

Each chapter should own an isolated directory. Shared surfaces such as the
contents page, navigation, status counts, feeds, and sitemaps should be generated
from chapter metadata. This reduces conflicts when separate Kujira Epics work in
parallel.

Interactive positions should be data-backed. Each should carry at least:

- FEN.
- Side to move.
- Prompt.
- Legal candidate moves.
- Expected continuation or discussion branches.
- Source/provenance identifier.
- Whether the example is observed, constructed, or adapted.

## Verification strategy

Automated verification should prove narrow, explicit properties. It cannot prove
that chess advice is correct or that a chapter teaches well.

### Gating checks

- Every FEN parses and describes a legal-enough position for the intended use.
- Every presented move is legal from the stated position.
- Every PGN and variation parses and reaches the claimed position.
- Position source identifiers resolve to registered provenance.
- Required chapter sections exist and occur in the required order.
- The hold precedes the revealed analysis.
- Interactive controls work with keyboard input.
- Internal links and previous/next navigation resolve.
- Generated contents and status match chapter metadata.
- HTML is structurally valid and language metadata is present.
- Claims marked observed or research-backed have registered sources.
- No page makes an unqualified rating-improvement promise.

### Human review

Human acceptance must still judge:

- Chess correctness beyond move legality.
- Whether the decision is genuine.
- Whether the procedure can be performed during a game.
- Whether the examples actually support the lesson.
- Whether an exception invalidates the central claim.
- Whether the prose is clear without becoming patronising.
- Whether software analogies clarify rather than decorate.

## Kujira operating model

Use one large PRD for the book and medium-sized Epics for coherent delivery
outcomes.

Kujira gives one Epic one Git worktree and permits only one active agent in that
worktree. Tasks inside one Epic therefore execute sequentially. Concurrent Claude
Code instances require separate Epics with separate worktrees.

Do not create concurrent Epics that all edit hand-maintained navigation, global
status, or a shared chapter register. Generate those artifacts from per-chapter
metadata first.

### Chapter production flow

```text
Evidence packet
    -> Chapter contract
    -> Draft
    -> Independent adversarial review
    -> Revision
    -> Deterministic verification
    -> Human acceptance
    -> Pull request
```

### Recommended Tasks inside a chapter-producing Epic

#### Task 1 — Research and contract

- Select representative games or construct clearly labelled legal positions.
- Define the exact decision and defensible alternatives.
- Register sources and claims.
- Specify the chapter's procedure, exercise, boundary, and non-claims.
- Commit the contract and evidence packet.

#### Task 2 — Write

- Produce the chapter and position data from the approved contract.
- Add the practice exercise and post-game review.
- Do not silently change the contract to accommodate convenient prose.
- Run all deterministic checks.

#### Task 3 — Adversarial review

- Use a fresh Claude Code execution.
- Write a review artifact; do not edit the chapter.
- Check chess reasoning, pedagogy, provenance, overclaiming, boundary cases,
  voice, and compliance with the contract.
- Provide concrete evidence and proposed corrections.

#### Task 4 — Revise and integrate

- Resolve every review finding explicitly.
- Apply accepted corrections.
- Record rejected findings and the reason for rejection.
- Re-run all gates and prepare the chapter for human acceptance.

Deterministic verification should run automatically after implementation and
revision. It should not normally be a separate agent Task whose only action is
running a command.

## Proposed Epics

### Epic 0 — Foundations and evidence

- Pin platform and time control.
- Define source, privacy, quotation, and adaptation policies.
- Obtain an initial game corpus.
- Build the first analysis and manual-audit workflow.
- Establish the error taxonomy.
- Write the book constitution and chapter contract.
- Scaffold the static site and per-chapter metadata format.
- Implement initial chess-data, structure, link, and accessibility checks.

### Epic 1 — Pilot: "Learn openings"

- Produce one complete chapter through the full pipeline.
- Test the hold interaction and practice/review loop.
- Conduct independent chess and pedagogical review.
- Revise the constitution and verifier based on what the pilot exposes.

No large chapter commission should begin until the pilot passes human review.

### Epic 2 — Board safety

- Threat recognition.
- Loose and undefended pieces.
- Forcing-move candidate generation.
- Calculation boundaries and clock allocation.

### Epic 3 — Leaving the opening

- Opening memory and deviation.
- Centre, development, king safety, and tempo.
- Interactions and exceptions among the principles.

### Epic 4 — Finding plans

- Worst-placed piece.
- Pawn breaks.
- Exchanges and conversion.
- Conditions for a king attack.

### Epic 5 — Useful endgames

- Minimal high-transfer endgame set.
- King activity.
- Passed-pawn decisions.
- Links from endgame knowledge back to earlier exchanges.

### Epic 6 — The improvement loop

- Tactics practice diagnosis.
- Two-pass game review before and after engine use.
- Time-control experiments.
- Prediction-based use of master games.
- Measuring transfer across later games.

### Epic 7 — Publication and collection integration

- Final accessibility and responsive review.
- Complete navigation and About/method pages.
- Published-artifact verification.
- Deployment documentation.
- Integration with the wider book collection, if desired.

Epics should initially be delivered sequentially. Parallel chapter Epics become
safe only after shared artifacts are generated and chapter directory ownership
is stable.

## Review checklist

Every chapter review should answer:

1. Is the central choice a real decision with a defensible alternative?
2. Are all displayed positions and continuations legal?
3. Does the example establish what the chapter says it establishes?
4. Are observed facts separated from interpretation and hypothesis?
5. Can the procedure be executed with information available during a game?
6. Does it specify both a starting trigger and a stopping condition?
7. Does the chapter contain a serious boundary or counterexample?
8. Does the exercise produce observable evidence rather than mere repetition?
9. Does the post-game review grade decision quality separately from game result?
10. Are engine evaluations used as evidence rather than as explanations?
11. Are claims and examples traceable to registered sources?
12. Is the prose appropriate for an experienced adult who happens to be weak at
    chess?
13. Do software analogies perform explanatory work?
14. Does the chapter avoid promising Elo improvement?

## Non-goals

- An opening encyclopaedia.
- A full interactive tactics platform.
- A substitute for playing games.
- A universal curriculum for every rating and time control.
- A promise that following the book produces a particular rating.
- An engine wrapper that presents best moves without teaching decisions.
- Autonomous publication without human chess and editorial review.
- Generating all chapters before the pilot establishes the method.

## Principal risks

### Invented learner diagnosis

Risk: the book assumes what 600-rated players do wrong without examining games.

Response: corpus research, manual auditing, explicit hypothesis labels, and a
spine that may change after evidence collection.

### Legal but misleading chess

Risk: automated checks validate moves that do not support the lesson.

Response: adversarial chess review and human acceptance remain mandatory.

### Engine authority

Risk: evaluation changes replace causal or pedagogical reasoning.

Response: require an explanation of what changed on the board and what the
learner could have known.

### Agent agreement masquerading as review

Risk: a reviewer repeats the author's framing instead of testing it.

Response: separate agent executions, review-only artifacts, explicit
counterexample requirements, and human adjudication.

### Merge conflicts across Epics

Risk: parallel agents edit the same index, navigation, status, and style files.

Response: per-chapter ownership and generated shared artifacts.

### Overproduction

Risk: twenty polished chapters are produced before discovering that the core
format does not teach.

Response: Foundations, one pilot, human review, then commission the remaining
parts.

## PRD seed for Kujira

```text
Build "The Move After the Advice," a static, evidence-backed chess book-site
for an adult software developer who has played online for approximately three
years and remains around 600 rating on a defined platform and time control.

Each chapter must take one familiar chess slogan and translate it into a
decision procedure usable during a game, followed by a bounded practice
exercise and an after-game review method. Chapters must use legal,
provenance-backed positions; distinguish observed game facts from instructional
interpretation; include counterexamples and limits; and make the reader choose
before revealing the analysis.

Create automated validation for FENs, PGNs, legal moves, chapter structure,
provenance, navigation, and accessibility. Do not promise rating improvement,
build an opening encyclopaedia, or substitute engine evaluations for
pedagogical arguments.

Begin with a corpus-informed Foundations Epic and one fully reviewed pilot
chapter about "learn openings." Do not commission the remaining book until the
pilot has passed deterministic verification and human editorial review.
```

## First execution decision

The first Kujira delivery should be **Epic 0 — Foundations and evidence**, not
chapter production.

Its completion evidence should include:

- Target platform and time control documented.
- Source and privacy policy approved.
- Initial corpus and sampling method recorded.
- A manually audited error taxonomy.
- Book constitution and chapter contract committed.
- Static-site scaffold working.
- One sample legal position rendered from data.
- FEN, PGN, move-legality, structure, link, and accessibility checks executable
  through one documented verification command.
- Repository clean after verification.

Only then should Kujira create the pilot Epic.
