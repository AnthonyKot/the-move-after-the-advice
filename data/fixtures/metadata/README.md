# `data/fixtures/metadata/`

Negative-control fixtures for `checks/metadata.js` / `tools/html-metadata.js`
(Task #6, the "metadata checks" gate named by `EPIC-01-FOUNDATIONS.md`). Not
book content — see `content/README.md` for the real content root. The
positive control is the real, committed `site/` tree itself (this gate's
default root), the same convention `checks/chess-legality.js` uses for its
`good/` fixtures.

- `bad/missing-lang/` — `<html>` has no `lang` attribute.
- `bad/bad-charset/` — `<meta charset>` is not `utf-8`.
- `bad/missing-viewport/` — no `<meta name="viewport">`.
- `bad/duplicate-h1/` — two `<h1>` elements on one page.
- `bad/missing-title/` — no `<title>` element.

Each is proven, by `tools/html-metadata.test.js`, to make
`checks/metadata.js --root <fixture dir>` exit non-zero with an explicit
message naming the defect.
