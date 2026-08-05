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

## Local static preview

The `site/` directory is a portable static artifact: every stylesheet,
script, and internal link uses a relative path, there is no CDN dependency,
and no fixed hosting domain is assumed (see DECISIONS.md, "Board renderer").

From a clean clone:

```bash
npm install
npm run build   # generates site/positions/*.html from
                 # data/fixtures/chess/good/positions/sample-positions.json,
                 # validated by tools/chess-rules.js first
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
the registered position data.

## Verification

The Foundations Epic will establish one canonical command:

```bash
npm test
```

`npm test` currently runs the chess-rules validator's unit tests, the
chess-legality CLI's tests, and the site generator's tests (including a
drift guard against `site/positions/`). The remaining Foundations gates
(structural checker, provenance, HTML/link validity, corpus analysis) and
the single `./verify.sh` entry point are established by later Tasks in this
Epic.
