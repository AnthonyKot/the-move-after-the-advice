# Chapter-structure fixtures

Committed, offline fixtures for the book constitution's structural checker
(`tools/chapter-structure.js`, run as a gate by
`checks/chapter-structure.js`). See [CONSTITUTION.md](../../../CONSTITUTION.md)
for the contract these fixtures exercise, and
`data/fixtures/chess/README.md` for the analogous chess-legality fixtures
this layout mirrors.

**These are test fixtures only — not commissioned book content.** No
chapter is commissioned during the Foundations Epic (see
`EPIC-01-FOUNDATIONS.md`, "Out of scope"); every fixture id here is
prefixed `fixture-` for exactly this reason, and each fixture's own files
say so in a comment.

## Layout

```text
good/
  chapters/<id>/metadata.json, chapter.html   — two valid, cross-referencing
                                                 fixture chapters
  sources.json                                — registers what they cite
bad/
  missing-section/
    chapters/<id>/...   — chapter.html omits one required section
    sources.json         — otherwise complete, so this isolates the
                            "missing section" failure from provenance
  broken-provenance/
    chapters/<id>/...   — structurally complete, but cites "src-does-not-exist"
    sources.json         — deliberately [] — does not register that id
```

Every fixture under `bad/` sets `"expectedInvalid": true` and an
`"expectedInvalidReason"` string in its `metadata.json`, self-documenting
*why* it must fail rather than leaving that to a comment a future edit
could drift away from — the same convention
`data/fixtures/chess/bad/` uses. `tools/chapter-structure.test.js` asserts
every `good/` chapter passes and every `bad/*` tree fails with an explicit,
matching error message.

## Running the checker directly

```bash
node checks/chapter-structure.js \
  --root data/fixtures/chapters/good/chapters \
  --sources data/fixtures/chapters/good/sources.json          # exits 0

node checks/chapter-structure.js \
  --root data/fixtures/chapters/bad/missing-section/chapters \
  --sources data/fixtures/chapters/bad/missing-section/sources.json   # exits 1

node checks/chapter-structure.js \
  --root data/fixtures/chapters/bad/broken-provenance/chapters \
  --sources data/fixtures/chapters/bad/broken-provenance/sources.json  # exits 1
```

`npm test` runs the full unit-test suite (`node --test`), which covers both
fixture sets, the CLI's exit-code behaviour, and
`tools/build-chapters.js`'s refusal to generate shared surfaces from an
invalid chapter.
