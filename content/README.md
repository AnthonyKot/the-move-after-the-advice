# `content/`

This is the real (production) content root named by
[METAPLAN.md](../METAPLAN.md)'s candidate site architecture, governed by
[CONSTITUTION.md](../CONSTITUTION.md).

- `content/chapters/` — one directory per commissioned chapter
  (`content/chapters/<id>/metadata.json` + `chapter.html`; see
  CONSTITUTION.md §2–§4). It does not exist yet: **no chapter is
  commissioned during the Foundations Epic** (see
  `EPIC-01-FOUNDATIONS.md`, "Out of scope"). `checks/chapter-structure.js`
  and `tools/build-chapters.js` both tolerate this directory being absent
  and treat it as "zero chapters," not an error.
- `content/sources/sources.json` — the real source registry every
  chapter's provenance references must resolve against (CONSTITUTION.md
  §5, POLICIES.md §8). It is committed as an empty array now, for the same
  reason: nothing cites it yet.

Test fixtures that exercise the chapter contract and its checker — both a
valid chapter and deliberately broken ones — live under
`data/fixtures/chapters/`, not here, so they can never be mistaken for
commissioned content (see CONSTITUTION.md §6.3).
