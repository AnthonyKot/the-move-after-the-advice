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
  positions.json      OPTIONAL — per-chapter position data. Validated by
                      checks/chess-legality.js (see below), not by this
                      checker.
  REVIEW.md          RESERVED — the adversarial-review artifact called for
                      by METAPLAN.md's "Chapter production flow". Not
                      required or checked by this checker.
```

*[§2 updated by Epic 02's pilot chapter; see its `PILOT-FINDINGS.md`.]*
`positions.json` was listed as RESERVED with the note that a chapter's
positions "are validated by `checks/chess-legality.js`". They were not, and
could not be: that gate took a positions *directory* and validated every
`*.json` inside it, so aiming it at a chapter directory failed on
`metadata.json`. The pilot's five positions were machine-checked once, by
hand, and re-checked by nothing — an edit to any FEN would have passed
`npm test` silently. The gate now takes `--positions-file` and discovers
`content/chapters/*/positions.json` by name, so a chapter joins it by
existing (finding F-D6b).

Each record carries a FEN, the side to move, the presented move, and
optionally a move list. A move list must say what it is: either
`legalMovesAreComplete: true`, which asserts it is every legal move from the
FEN and is verified by re-enumeration, or a non-empty `selectionRule` saying
what curated it. The pilot shipped five records whose `legalMoves` field
meant four different things, disambiguated only by prose in each record's
`notes` (finding F-D6a).

`<chapter-id>` (the directory name) must be lowercase kebab-case and must
equal `metadata.json`'s `id` field exactly — checked.

### Status of `content/chapters/`

*[Updated by Epic 02.]* No chapter was commissioned during Foundations, so
`content/chapters/` was absent and `checks/chapter-structure.js` passed
trivially ("0/0 chapters valid.") against it — the same pattern
`checks/chess-legality.js` uses for a fixture tree that does not exist yet.
That path is still covered by the does-not-exist tests. As of Epic 02 the
root holds exactly one chapter, `learn-openings`, the pilot commissioned by
`EPIC-02-PILOT-LEARN-OPENINGS.md`. Nothing further may be commissioned
until it passes human acceptance.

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
the sections above to appear in this exact order, "the hold is *encountered*
before any later section" and "the fixed section order holds" are the same
check: moving `hold` after `procedure`, `worked-positions`, or any later
section fails the identical order violation as any other reordering.

*[Corrected by Epic 02's pilot chapter — see that chapter's
`PILOT-FINDINGS.md`, findings F-7 and F-D7. This paragraph previously
claimed there was "no separate, weaker path" to revealing a later section
early. Writing and reviewing one real chapter falsified that twice.]*

Ordering controls where text sits in the document. It does not conceal
anything, and two weaker paths exist that it cannot see:

1. **Scrolling.** Ordering does not stop a reader reading on, and it does
   not stop assistive technology doing so. A chapter whose
   `worked-positions` re-analyse the same position the `hold` presents is
   relying on the reader's honesty for everything after the hold's own
   reveal, and should say so rather than imply a lock it does not have.
2. **Navigation.** An `<a href="#...">` inside `decision` whose target lives
   in `worked-positions` jumps the hold, and `checks/html-links.js` asks
   exactly the wrong question about it — it verifies that a fragment
   *resolves*, and a link that jumps the hold is one that resolves. A
   mechanical rule is available and is not yet implemented: within
   `chapter.html`, a link whose target `id` lives in a section at or after
   `worked-positions` may not appear in a section before `hold`. That is
   checkable from the same section tokenisation this checker already
   performs.

The only mechanism that actually withholds anything is
`tools/build-site.js`'s per-position `hidden`-attribute pattern, which a
chapter's `hold` section is expected to reuse — and its scope is one
element, not "every later section". This checker proves structural order
only; it does not check that markup.

## 5. Provenance references

Every `src-...` id used by a chapter — in `metadata.json`'s `provenance`
array, and in any `data-source="src-..."` attribute inside `chapter.html`
— must resolve to a record in the sources registry at
`content/sources/sources.json` (schema: POLICIES.md §8). `metadata.json`'s
`provenance` array must be a **superset** of every `data-source` id
actually cited in the body, so that a "what does this chapter cite"
surface can be generated from metadata alone (FR-4), never
hand-reconciled against the prose.

All **live** `data-source` attributes are inspected regardless of whether their
HTML value is single-quoted, double-quoted, or unquoted. A value that does not
match the `src-...` id grammar fails explicitly; malformed citation syntax
cannot disappear from the provenance check.

**"Live" means outside comments, `<script>`, `<style>` and `<template>`.**
Those are the same exemptions §4's tokenizer applies to `data-section`, and
the exemption is deliberate: a chapter documenting its own citation
convention in a comment should not have to register its example. But the
exemption is silent, and it was left undefined here while Epic-scoped
constraints were phrased as "every `src-...` id cited in `chapter.html`",
with no exemption at all. The pilot chapter proved the gap is reachable: an
unregistered id sat in a `data-source` attribute in a committed chapter and
no gate objected. See that chapter's `PILOT-FINDINGS.md`, finding F-D4,
which also recommends the checker *report* — not fail — comment-borne
`src-...` ids that do not resolve, so the exemption stops being invisible.
A chapter that wants no ambiguity should keep the attribute out of its
illustration entirely, which is what the pilot chapter now does.

This is the "broken provenance reference" gate
`EPIC-01-FOUNDATIONS.md`'s "Editorial and provenance gates" requires. It
enforces only that every id a chapter actually cites is registered; it does
not implement POLICIES.md §7's full prose `[Observed: src-...]` inline
label-syntax checker, which POLICIES.md §10 explicitly reserves as
separate future work.

`content/sources/sources.json` is the real (production) source registry
named by METAPLAN.md's candidate site architecture (`content/sources/`).
It was committed as an empty array (`[]`) throughout Foundations because no
chapter was commissioned; Epic 02's pilot chapter registered the first
records in it. See §2's "Status of `content/chapters/`". It remains distinct
from `data/fixtures/corpus/sources.json`, which is the corpus *fixture*
registry and is not where chapter sources go.

## 6. Generated surfaces (contents, status, navigation)

`tools/build-chapters.js` reads every `content/chapters/*/metadata.json`
— after first confirming every chapter passes
`checks/chapter-structure.js` — and writes:

### 6.1 `site/chapters/index.html` — table of contents

Every chapter, ordered by `order` (falling back to `id`), with its title
linked to its chapter page and its advice line, sourced entirely from
metadata.

**`advice` is published behind a fixed framing label the generator supplies**
— "The advice this chapter examines: <q>…</q>" — and never bare.
*[Added by Epic 02's pilot chapter; see its `PILOT-FINDINGS.md`, finding
F-D3.]* The `advice` field holds the familiar slogan the chapter goes on to
disagree with. Rendered without framing it reads as the book's own claim
about the chapter, and for the pilot that published "the rest of the game
takes care of itself" as the chapter's description — an outcome promise
`checks/rating-promise.js` correctly passes, because it names no number.
The framing is the generator's job, not each chapter's, so no chapter can
have its slogan published as its own description.

### 6.2 `site/chapters/status.html` — lifecycle status

Every chapter grouped by its `status` field.

The generated contents and status views link to each other so neither shared
surface is orphaned from navigation.

### 6.2a `site/chapters/<id>.html` — the chapter itself

One page per chapter, wrapping that chapter's committed `chapter.html` body
in the shared page shell. The body is inserted **verbatim**: the committed
fragment is the reviewed artifact, and anything the generator rewrote would
be prose no human had read.

*[Added by Epic 02's pilot chapter; see its `PILOT-FINDINGS.md`, finding
F-D1.]* Without it a chapter passed every gate in the repository and was
readable by nobody. `checks/accessibility.js`, `checks/html-links.js` and
`checks/metadata.js` are all rooted at `site/`, and a chapter fragment is
not a document any of them can validate — so a chapter's prose, forms,
links and headings were checked by nothing but `checks/rating-promise.js`,
which scans for a single rhetorical pattern. Rendering the chapter into
`site/` is what brings it under the other gates, for free.

**Every page's footer sentence about how far the book has got is derived
from the chapters that exist**, by `commissionSentence()` in
`tools/chapter-structure.js`, and is never written into a page shell.
*[Added by the same finding — F-D2.]* `tools/build-site.js` and
`tools/build-chapters.js` each carry their own copy of the shell, and each
carried its own hardcoded copy of "No chapter has been commissioned",
which the contents page printed directly below the chapter it listed. No
drift guard could see it, because the generated and committed copies of the
same false sentence agreed with each other. Two shells are acceptable; two
answers to the same question are not.

Note that `site/index.html` and `site/about.html` are hand-maintained and
carry the shell with no generator and no drift guard behind them. That is a
known, recorded gap, not a design.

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
