# Book Constitution

Status: accepted for Epic 01 on 2026-08-05.

This document implements FR-4 and FR-6 from the PRD and the "Book
constitution" section of `EPIC-01-FOUNDATIONS.md`. It converts
[METAPLAN.md](METAPLAN.md)'s "Chapter contract" (the ten required elements,
in a stable order) into an enforceable per-chapter directory/metadata
contract, and defines the structural checker
(`checks/chapter-structure.js`) that mechanically enforces it.

## 1. Authority and scope

This document is the single enforceable statement of chapter *structure*
and *metadata*. It does not restate or override
[POLICIES.md](POLICIES.md)'s claim-labelling scheme, or
[DECISIONS.md](DECISIONS.md)'s platform/corpus/engine choices — see "See
also" below. Where this document narrows a detail left open by
`METAPLAN.md`'s prose (for example, the exact `data-section` vocabulary),
this document and its checker govern, because `METAPLAN.md` is the
editorial rationale and this document is its mechanically enforced
contract.

Like [POLICIES.md](POLICIES.md) (§10), this document distinguishes what a
checker can prove from what remains reserved for adversarial and human
review — see §7.

## 2. Per-chapter directory contract

Every chapter lives at:

```text
content/chapters/<chapter-id>/
  metadata.json      REQUIRED — the chapter metadata record (§3).
  chapter.html       REQUIRED — the chapter body, carrying the ten required
                      sections in the fixed order (§4).
  contract.md        RESERVED — METAPLAN.md's candidate site architecture
                      names this file for the chapter's research/contract
                      writeup. Not required or checked by this checker.
  positions.json      RESERVED — per-chapter position data. Once a chapter
                      embeds real positions, they are validated by
                      checks/chess-legality.js (Task #2/#3's gate), not by
                      this checker.
  review.md          RESERVED — the adversarial-review artifact called for
                      by METAPLAN.md's "Chapter production flow". Not
                      required or checked by this checker.
```

`<chapter-id>` (the directory name) must be lowercase kebab-case and must
equal `metadata.json`'s `id` field exactly — checked.

### Status of `content/chapters/` during Foundations

No chapter is commissioned in this Epic (PRD "Out of Scope";
`EPIC-01-FOUNDATIONS.md` "Out of scope"). `content/chapters/` is therefore
absent from this repository right now, and `checks/chapter-structure.js`
passes trivially ("0/0 chapters valid.") against it — the same pattern
`checks/chess-legality.js` already uses for a fixture tree that does not
exist yet.

The contract, the checker, and the generated surfaces (§6) are proven
instead against committed test fixtures under `data/fixtures/chapters/`
(§6.3) — mirroring how `data/fixtures/chess/good/` and
`data/fixtures/chess/bad/` prove the chess-legality gate without depending
on a real chapter existing. **These fixtures are test data only. They are
not, and must not be read as, commissioned book content.**

## 3. `metadata.json` schema

| Field | Required | Type | Notes |
|---|---|---|---|
| `id` | yes | string | Lowercase kebab-case; must equal the directory name. |
| `title` | yes | non-empty string | |
| `advice` | yes | non-empty string | The familiar slogan (METAPLAN.md, chapter contract §1, "The advice"). |
| `decision` | yes | non-empty string | The central decision statement (METAPLAN.md, chapter contract §3, "The decision"). |
| `status` | yes | one of `contract`, `draft`, `adversarial-review`, `revision`, `accepted` | Lifecycle stage; matches METAPLAN.md's "Chapter production flow" (Research and contract → Write → Adversarial review → Revise and integrate → human acceptance). |
| `dependencies` | yes | array of chapter ids (`[]` if none) | Every id must resolve to another chapter directory in the same checked root — checked. |
| `provenance` | yes | array of `src-...` ids (`[]` only if the chapter truly cites nothing yet) | Every id must resolve to a record in the sources registry (§5), and must include every id also cited inline in `chapter.html` — checked. |
| `order` | no | integer | Optional explicit position for the generated contents page (§6.1). Chapters without it sort after ordered ones, by `id`. |

These are exactly the fields `EPIC-01-FOUNDATIONS.md` requires ("title,
advice, decision, lifecycle status, dependencies, and provenance"), plus
one optional field needed to generate a stable contents order without
hand-maintaining it elsewhere.

## 4. Fixed chapter section order

`chapter.html` must contain the following ten sections, each wrapped in
`<section data-section="...">` using exactly the value below, occurring
**exactly once**, **in this order**. An unrecognised `data-section` value
fails the checker — a typo cannot silently create a new, unchecked section
name.

The checker tokenizes live HTML tags rather than searching raw text. It
ignores tag-shaped examples inside comments, scripts, styles, and template
content; accepts normal HTML quoting forms; and requires every contract
`section` to have a matching closing tag. This prevents documentation or
script text from masquerading as chapter structure.

| # | `data-section` value | METAPLAN.md chapter-contract element |
|---|---|---|
| 1 | `advice` | 1. The advice |
| 2 | `where-it-stops-helping` | 2. Where it stops helping |
| 3 | `decision` | 3. The decision |
| 4 | `hold` | 4. The hold |
| 5 | `procedure` | 5. The procedure |
| 6 | `worked-positions` | 6. Worked positions |
| 7 | `boundary-and-counterexample` | 7. Boundary and counterexample |
| 8 | `next-games` | 8. Next games |
| 9 | `after-game-review` | 9. After the game |
| 10 | `sources-and-provenance` | 10. Sources and provenance |

**The hold before revealed analysis (FR-7).** Because the checker requires
the sections above to appear in this exact order, "the hold precedes any
revealed analysis" and "the fixed section order holds" are the same check:
moving `hold` after `procedure`, `worked-positions`, or any later section
fails the identical order violation as any other reordering. There is no
separate, weaker path that lets a chapter reveal `worked-positions` (or any
later section) before the reader has committed at the `hold`.

This checker proves structural order only. It does not check that the
`hold` section's own markup keeps its answer/analysis hidden from assistive
technology until submission — that accessibility mechanism is
`tools/build-site.js`'s per-position `hidden`-attribute pattern (see
Task #3), which a full chapter's `hold` section is expected to reuse once a
chapter embeds real interactive positions.

## 5. Provenance references

Every `src-...` id used by a chapter — in `metadata.json`'s `provenance`
array, and in any `data-source="src-..."` attribute inside `chapter.html`
— must resolve to a record in the sources registry at
`content/sources/sources.json` (schema: POLICIES.md §8). `metadata.json`'s
`provenance` array must be a **superset** of every `data-source` id
actually cited in the body, so that a "what does this chapter cite"
surface can be generated from metadata alone (FR-4), never
hand-reconciled against the prose.

All live `data-source` attributes are inspected regardless of whether their
HTML value is single-quoted, double-quoted, or unquoted. A value that does not
match the `src-...` id grammar fails explicitly; malformed citation syntax
cannot disappear from the provenance check.

This is the "broken provenance reference" gate
`EPIC-01-FOUNDATIONS.md`'s "Editorial and provenance gates" requires. It
enforces only that every id a chapter actually cites is registered; it does
not implement POLICIES.md §7's full prose `[Observed: src-...]` inline
label-syntax checker, which POLICIES.md §10 explicitly reserves as
separate future work.

`content/sources/sources.json` is the real (production) source registry
named by METAPLAN.md's candidate site architecture (`content/sources/`).
It is committed as an empty array (`[]`) in this Epic because no chapter is
commissioned yet — see §2's "Status of `content/chapters/` during
Foundations".

## 6. Generated surfaces (contents, status, navigation)

`tools/build-chapters.js` reads every `content/chapters/*/metadata.json`
— after first confirming every chapter passes
`checks/chapter-structure.js` — and writes:

### 6.1 `site/chapters/index.html` — table of contents

Every chapter, ordered by `order` (falling back to `id`), with its title
and advice line, sourced entirely from metadata.

### 6.2 `site/chapters/status.html` — lifecycle status

Every chapter grouped by its `status` field.

The generated contents and status views link to each other so neither shared
surface is orphaned from navigation.

No chapter directory ever requires editing a shared file to appear in
either page (NFR-6): adding `content/chapters/<id>/metadata.json` and
`chapter.html`, then running `npm run build`, is sufficient. This is the
mechanism that lets parallel Epics each own one chapter directory without
conflicting on a hand-maintained navigation, contents, or status file (see
METAPLAN.md, "Kujira operating model").

`node tools/build-chapters.js --check` regenerates both pages in memory and
fails (without writing anything) if the committed `site/chapters/*.html`
has drifted from what the current metadata would generate — the same drift
guard `tools/build-site.js` already uses for `site/positions/`.

### 6.3 Fixtures proving the mechanism

Because `content/chapters/` is empty during Foundations (§2), the
generator's and checker's behaviour against a *populated* root is proven by
`data/fixtures/chapters/`:

```text
data/fixtures/chapters/
  good/
    chapters/<id>/metadata.json, chapter.html   # two valid fixture chapters
    sources.json                                # registers what they cite
  bad/
    missing-section/
      chapters/<id>/...                         # one required section removed
      sources.json
    broken-provenance/
      chapters/<id>/...                         # cites an unregistered src- id
      sources.json                              # deliberately does not
                                                  # register that id
```

`checks/chapter-structure.js --root <dir> --sources <file>` can be pointed
at any of these trees explicitly (mirroring `checks/chess-legality.js`'s
`--positions-dir`/`--pgn-dir` flags). `tools/chapter-structure.test.js`
asserts the good tree passes and each bad tree fails with an explicit,
matching error message — see FR-6's negative-control requirement.

## 7. What this checker proves, and what remains reserved

Mechanically proven by `checks/chapter-structure.js` (becomes part of
`npm test` / `verify.sh`):

- Every required section is present, exactly once, in the fixed order
  (which, per §4, forces the hold to precede every later section).
- No unrecognised section name is silently accepted.
- `metadata.json` carries the six contract fields (§3) with the required
  shapes.
- Every `dependencies` id resolves to a chapter directory in the same root.
- Every provenance id — from metadata and from inline citations — resolves
  to a registered source, and every inline id is also listed in metadata.

Reserved for adversarial and human review (never claimed by this checker,
per METAPLAN.md's "Human review" and PRD US-6):

- Whether the advice is stated faithfully, and whether the decision is a
  real decision with a defensible alternative.
- Whether the procedure can actually be performed with information
  available during a game.
- Whether the worked positions, boundary, and counterexample genuinely
  support the lesson. (Their chess *legality*, once real `positions.json`
  data exists, is `checks/chess-legality.js`'s job — a separate gate from
  this one.)
- Prose quality, voice, and whether software-development analogies perform
  real explanatory work.
- Whether a claim's label (Observed/Research-backed/Inferred/Hypothesis) is
  the *correct* label for its evidence, as opposed to whether its cited id
  merely resolves (POLICIES.md §7, §10).
- Whether the chapter avoids an unqualified rating-improvement promise
  (a separate, future mechanical check per FR-10; not implemented here).

## 8. Running the checker

```bash
node checks/chapter-structure.js
node checks/chapter-structure.js --root <chaptersDir> --sources <sourcesFile>
```

`--root` may be repeated to check multiple chapter roots in one run. Exits
0 and prints `N/N chapters valid.` when every discovered chapter passes (or
when the root has no chapters yet — "0/0 chapters valid."); exits non-zero
with an explicit `[FAIL] ... - <reason>` line per problem otherwise. The
script is offline and deterministic: no network access, no timestamps, no
randomness, no dependency on a chapter existing. It becomes one of
`verify.sh`'s gates once that canonical entry point is assembled (a later
Foundations Task).

## See also

- [METAPLAN.md](METAPLAN.md) — "Chapter contract" (the ten elements this
  document codifies) and "Site architecture" (the candidate directory
  layout §2 narrows to what is required and checked now).
- [POLICIES.md](POLICIES.md) — §7 (claim-labelling scheme) and §8 (source
  record schema), which every `content/sources/sources.json` record must
  satisfy.
- [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md) — "Book constitution"
  and "Editorial and provenance gates" acceptance criteria this document
  and its checker satisfy.
- `checks/chapter-structure.js` / `tools/chapter-structure.js` — the
  checker implementing §3–§5.
- `tools/build-chapters.js` — the generator implementing §6.
- `data/fixtures/chapters/` — the good/bad fixtures proving the checker can
  both pass and fail (§6.3).
