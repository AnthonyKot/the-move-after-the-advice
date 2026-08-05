# `data/fixtures/accessibility/`

Negative-control fixtures for `checks/accessibility.js` /
`tools/accessibility.js` (Task #6, the "accessibility semantics checks"
gate named by `EPIC-01-FOUNDATIONS.md`). Not book content — see
`content/README.md` for the real content root. The positive control is the
real, committed `site/` tree itself (this gate's default root).

- `bad/missing-nav-label/` — a `<nav>` with no `aria-label`/`aria-labelledby`.
- `bad/unlabeled-input/` — a text `<input>` with no `<label>`, `aria-label`,
  or `aria-labelledby`.
- `bad/img-missing-alt/` — an `<img>` with no `alt` attribute.
- `bad/heading-skip/` — `<h1>` followed directly by `<h3>`, skipping `<h2>`.
- `bad/hidden-focusable/` — a `<button>` inside an `aria-hidden="true"`
  region, hidden from assistive technology while still keyboard/mouse
  focusable.

Each is proven, by `tools/accessibility.test.js`, to make
`checks/accessibility.js --root <fixture dir>` exit non-zero with an
explicit message naming the defect.
