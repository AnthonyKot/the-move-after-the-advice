# `data/fixtures/sources/`

Fixtures for `checks/provenance.js` / `tools/source-registry.js` (Task #6,
the "provenance reference checks" gate named by `EPIC-01-FOUNDATIONS.md`),
which implements POLICIES.md §8's source record schema and §9's
third-party dataset attribution requirements. Not the real registry — see
`content/sources/sources.json` for that (currently `[]`; nothing cites it
yet, per `content/README.md`).

- `good/sources.json` — one record per `kind` (`game`, `dataset`,
  `derived`, `constructed`), each satisfying every conditional requirement
  POLICIES.md §8/§9 states, proving the schema check passes clean records.
- `bad/missing-title.json` — a record with no `title`.
- `bad/bad-id.json` — an `id` that does not match `src-...`.
- `bad/dataset-missing-authors.json` — `kind: "dataset"` with no `authors`.
- `bad/missing-licence-url.json` — a named public `licence` (`CC BY 4.0`)
  with no `licence_url`.
- `bad/derived-missing-transformation.json` — `kind: "derived"` with no
  `transformation`.
- `bad/dataset-missing-attribution.json` — a third-party dataset (`kind:
  "dataset"` with a `doi`) missing the `version`/`sha256` POLICIES.md §9
  requires on top of the general dataset rules.
- `bad/duplicate-id.json` — two records sharing one `id`.

Each `bad/*.json` fixture is proven, by `tools/source-registry.test.js`, to
make `validateSourcesRegistry()`/`checks/provenance.js --sources <file>`
fail with an explicit message naming the defect.
