# `data/fixtures/rating-promise/`

Fixtures for `checks/rating-promise.js` / `tools/rating-promise.js` (Task
#6, FR-10's "mechanical no-unqualified-rating-improvement-promise scan").
Not book content — see `content/README.md` for the real content root.

- `good/index.html` — reuses the real disclaimer sentences from
  `site/about.html`/`site/index.html` ("No chapter promises a specific
  rating improvement...") plus incidental, non-promising mentions of
  "rating", proving the scanner does not flag a compliant page just for
  discussing rating.
- `bad/numeric-gain/` — "gain 200 rating points" (a numeric gain tied to a
  gain verb).
- `bad/reach-target/` — "reach 1000 elo" (a specific numeric rating
  target).
- `bad/guarantee/` — "we guarantee your rating" (a guarantee tied to
  rating).
- `bad/will-raise/` — "will raise your rating" (an unqualified will-verb
  promise).
- `bad/rating-will-rise/` — "your rating will rise" (an unqualified claim
  that rating will rise).

Each `bad/*` fixture is proven, by `tools/rating-promise.test.js`, to make
`checks/rating-promise.js --root <fixture dir>` exit non-zero, naming the
offending sentence; `good/` is proven to pass.
