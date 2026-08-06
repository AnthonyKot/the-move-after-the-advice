# The Move After the Advice

An evidence-backed chess book-site for an adult software developer who has
played online for several years, remains around 600 rating in a defined pool,
and cannot turn familiar chess advice into decisions at the board.

The book translates slogans such as “learn openings”, “stop blundering”, and
“have a plan” into observable decision procedures, bounded practice, and
post-game review.

The published site is at
<https://anthonykot.github.io/the-move-after-the-advice/>.

## Current status

Foundations is complete and human-accepted. One chapter has been commissioned
since — `content/chapters/learn-openings/`, the pilot — and it is at
`status: revision`: it passes every deterministic gate and awaits human
acceptance. Nothing further may be commissioned until that gate closes. See
[STATUS.md](STATUS.md) for the verification evidence and what it does and does
not establish.

- [METAPLAN.md](METAPLAN.md) is the durable product and editorial strategy.
- [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md) is the first delivery slice.
- [EPIC-02-PILOT-LEARN-OPENINGS.md](EPIC-02-PILOT-LEARN-OPENINGS.md) is the
  pilot chapter, and its diagnostic output is in
  [content/chapters/learn-openings/PILOT-FINDINGS.md](content/chapters/learn-openings/PILOT-FINDINGS.md).
- [KUJIRA-BOOTSTRAP.md](KUJIRA-BOOTSTRAP.md) contains the exact planning and
  decomposition prompts for Kujira.
- [DECISIONS.md](DECISIONS.md) fixes the accepted learner, corpus, and
  implementation choices, their rationale, and known limitations.
- [POLICIES.md](POLICIES.md) fixes source, licence, privacy, anonymisation,
  sampling, exclusion, and retention rules, plus the mechanically checkable
  Observed/Research-backed/Inferred/Hypothesis claim-labelling scheme.
- [CONSTITUTION.md](CONSTITUTION.md) codifies METAPLAN.md's chapter contract
  into an enforceable per-chapter directory/metadata contract, the fixed
  ten-section order (including the pre-analysis hold), and the
  provenance-reference rule its checker enforces.
- [ROADMAP.md](ROADMAP.md) records the gated pilot chapter and the
  provisional 21-chapter spine as non-binding references, separate from
  Foundations' committed scope.
- [STATUS.md](STATUS.md) records completed Foundations work, verification
  evidence, and the remaining human/publication gates.
- [research/](research/) records source inspection and the owner-supplied seed
  PGN.
- [analysis/](analysis/) holds the initial, engine-free corpus analysis
  workflow's machine-readable result and explicitly unsigned audit candidate (see
  "Corpus analysis" below).

## Delivery rule

Foundations must pass deterministic verification and human review before the
pilot chapter, “Learn openings”, begins. The remainder of the book stays a
roadmap until that pilot proves the method.

## Local static preview

The `site/` directory is a portable static artifact: every stylesheet,
script, and internal link uses a relative path, there is no CDN dependency,
and no fixed hosting domain is assumed (see DECISIONS.md, "Board renderer").

From a clean clone:

```bash
npm install
npm run build   # generates site/positions/*.html from
                 # data/fixtures/chess/good/positions/sample-positions.json,
                 # validated by tools/chess-rules.js first, and
                 # site/chapters/{index,status}.html from every
                 # content/chapters/*/metadata.json (currently none — see
                 # "Current status" — validated by
                 # checks/chapter-structure.js first)
```

Then either open `site/index.html` directly in a browser (no server
required — all data is embedded, nothing is fetched), or serve the
directory locally:

```bash
python3 -m http.server 8000 --directory site
# visit http://localhost:8000/
```

`site/index.html` links to `site/about.html` (the method page) and to
`site/positions/index.html`, which lists every generated sample position.
Each position page renders an accessible chessboard from committed,
validated data and requires completing the "hold" (a candidate move, the
opponent's threat, and a reason) before its analysis section is revealed —
the hold works with mouse or keyboard alone, and the analysis stays out of
the accessibility tree (`hidden`) until the hold form is submitted validly.

`npm run build -- --check` regenerates the site in memory and fails without
writing anything if the committed `site/positions/` output has drifted from
the registered position data (`node tools/build-chapters.js --check` does
the same for `site/chapters/`).

## Book constitution and the chapter-structure checker

[CONSTITUTION.md](CONSTITUTION.md) defines where a chapter lives
(`content/chapters/<id>/metadata.json` + `chapter.html`), its metadata
schema (title, advice, decision, lifecycle status, dependencies,
provenance), and the fixed ten-section order every `chapter.html` must
follow — including that the "hold" structurally precedes every later,
analysis-revealing section.

```bash
node checks/chapter-structure.js
```

validates every chapter under `content/chapters/` (empty during
Foundations — no chapter is commissioned yet) against that contract and
against the source registry at `content/sources/sources.json`, exiting
non-zero with an explicit per-chapter error list on any structural or
provenance-reference failure. `data/fixtures/chapters/{good,bad/*}/` are
committed test fixtures (not book content) proving the checker passes a
valid chapter and fails on a deliberately missing section and on a
deliberately dangling provenance reference — see
`data/fixtures/chapters/README.md`.

## Corpus analysis

[`analysis/README.md`](analysis/README.md) documents the initial,
engine-free corpus analysis workflow required by FR-8: no chess engine is
used anywhere in it (DECISIONS.md "Analysis policy"). It relies only on
legal move reconstruction (reusing `tools/chess-rules.js`), material
accounting, forcing-move generation, clock metadata when present, and
a separately recorded human audit gate.

```bash
node tools/build-corpus-analysis.js          # (re)generates analysis/corpus-analysis-results.json
node tools/build-corpus-analysis.js --check  # fails without writing if it has drifted
node checks/corpus-analysis.js               # gate: fixture expectations + drift, exits non-zero on failure
```

runs the sampling policy (DECISIONS.md/POLICIES.md §4-§5) and the analysis
over the small, committed fixture corpus at
[`data/fixtures/corpus/`](data/fixtures/corpus/README.md) — 8 anonymised,
legally replayed 10+0 games derived from the registered CC BY 4.0 dataset
(2 per rating-band stratum) plus 7 self-documented exclusion controls. The
owner-supplied 5+0 seed is proven to be excluded rather than silently folded
into the primary sample. [`analysis/AUDIT.md`](analysis/AUDIT.md) is an
AI-prepared audit candidate with one real-game classification walked through
end to end and explicit sample-scoped Supported/Contradicted/Unresolved
verdicts. It remains pending until a named human completes the sign-off block;
`analysis/audit-status.json` records that state mechanically.

## Verification

Foundations' one canonical, deterministic verification command is:

```bash
npm test
```

which delegates to `./verify.sh` (FR-9). From a clean clone:

```bash
git clone <this repository> && cd the-move-after-the-advice   # or: cd into an existing worktree
npm install   # installs the single pinned dependency, chess.js (DECISIONS.md)
npm test      # runs ./verify.sh
```

Nothing in `npm test` / `verify.sh` performs a network or API call
(NFR-3) — `npm install` is the only step that needs connectivity, and only
to fetch the one pinned dependency. `verify.sh` can also be run directly
(`./verify.sh`) once dependencies are installed.

`verify.sh` sequentially runs the seven gates required by FR-9 and
EPIC-01-FOUNDATIONS.md's "Canonical verification" scope, each a standalone
script under `checks/` that can also be run and pointed at other
directories on its own (see each script's own `--root`/`--sources`
flags):

1. **Structural checker** (`checks/chapter-structure.js`) — the book
   constitution's chapter contract; see "Book constitution and the
   chapter-structure checker" above.
2. **HTML / link validity** (`checks/html-links.js`) — every `site/**/*.html`
   file has a valid doctype, balanced tags, no duplicate ids, every
   internal `href`/`src` stays inside the relocatable `site/` artifact and
   resolves to a real file, every `#fragment` resolves to a real `id`, and
   no asset tag (`<script>`/`<link
   rel=stylesheet>`/`<img>`) loads from an absolute/external URL (the
   no-CDN-dependency rule, NFR-1).
3. **Metadata checks** (`checks/metadata.js`) — every page has a non-empty
   `<html lang>`, a `utf-8` charset, a `width=device-width` viewport, one
   non-empty `<title>`, and one non-empty `<h1>`.
4. **FEN / PGN / legal-move checks** (`checks/chess-legality.js`) — see
   `data/fixtures/chess/README.md`.
5. **Provenance reference checks** (`checks/provenance.js`) — every record
   in `content/sources/sources.json` is itself a well-formed source
   (POLICIES.md §8/§9), and every chapter's provenance reference resolves
   to one (re-running `checks/chapter-structure.js`'s resolution under this
   gate's own name).
6. **Accessibility semantics checks** (`checks/accessibility.js`) — every
   `<nav>` has a non-empty, resolvable accessible name, every form control
   has an associated label, every `<img>` has an `alt`, heading levels never
   skip, and no focusable element is itself hidden by or placed inside an
   `aria-hidden="true"` region.
7. **No-unqualified-rating-improvement-promise scan**
   (`checks/rating-promise.js`, FR-10) — scans every page's visible text
   for a small set of concretely bad phrasings (a numeric rating-point/Elo gain
   tied to a gain verb, a specific numeric rating target, a "guarantee"
   tied to rating, an unqualified "your rating will …"), across `site/`
   and `content/chapters/`.

After that fixed sequence, `verify.sh` also runs the corpus analysis gate
(`checks/corpus-analysis.js`, FR-8; see "Corpus analysis" above), the full
`node --test` unit-test suite — which is where every negative-control
fixture from every Task in this Epic is actually exercised as a CLI-level
exit-code assertion (invalid FEN/PGN/move, broken chapter section order, a
broken provenance reference, and this Task's own new negative controls
under `data/fixtures/{html,metadata,accessibility,rating-promise,
sources}/bad/*`) — and the generated-surface drift guards (`site/positions/`,
`site/chapters/`, `analysis/corpus-analysis-results.json`), all read-only.
It finishes by comparing a `git status --porcelain` snapshot taken before
and after the whole run, and fails if verification itself changed anything
— the mechanical form of "verification leaves the Git worktree clean".

`npm run unit` (`node --test` alone, no `verify.sh` wrapper) is a faster
inner loop while developing a single checker; it does not run the
`checks/*.js` CLIs' default (real-tree) invocations that `verify.sh`
itself adds on top of the unit-test suite, so a clean `npm test` run is
still required before treating a change as verified.

## Publication

The committed `site/` directory is the complete portable publication
artifact. On every relevant push to `main`,
`.github/workflows/pages.yml` installs the pinned dependencies, runs the
canonical verification gate, and deploys `site/` to GitHub Pages. The
workflow will not publish a revision whose verification fails.

The live site is <https://anthonykot.github.io/the-move-after-the-advice/>.
Publication is a deployment fact only: it says the committed artifact
passed its mechanical gate and is reachable. It does not signal that the
human review gates in [STATUS.md](STATUS.md) have been met.
