# `data/fixtures/html/`

Test fixtures for `checks/html-links.js` / `tools/html-links.js` (Task #6,
the "HTML/link validity" gate named by `EPIC-01-FOUNDATIONS.md`). None of
this is book content — see `content/README.md` for the real content root.

- `good/site/` — a deliberately minimal, deliberately valid two-page site
  (`index.html` + `about.html`, plus a stylesheet and script) that exercises
  same-document fragment resolution (`#main`), cross-document fragment
  resolution (`about.html#section-two`, `index.html#main`), and relative
  asset resolution (`static/style.css`, `static/main.js`). Proven to pass
  by `tools/html-links.test.js`.
- `bad/broken-link/` — a dangling relative `<a href>` to a file that does
  not exist.
- `bad/broken-fragment/` — a same-document `<a href="#...">` whose fragment
  has no matching `id`.
- `bad/unclosed-tag/` — an opened `<strong>` that is never closed, so tag
  nesting cannot balance.
- `bad/duplicate-id/` — two elements sharing the same `id`.

Each `bad/*` fixture is proven, by `tools/html-links.test.js`, to make
`checks/html-links.js --root <fixture dir>` exit non-zero with an explicit
message naming the defect — the same negative-control convention
`data/fixtures/chess/bad/` and `data/fixtures/chapters/bad/*` use.
