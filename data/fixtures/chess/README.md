# Chess legality fixtures

Committed, offline fixtures for the chess-rules validation layer
(`tools/chess-rules.js`, run as a gate by `checks/chess-legality.js`). See
[DECISIONS.md](../../../DECISIONS.md) for the pinned `chess.js` release and
[METAPLAN.md](../../../METAPLAN.md) ("Gating checks") for the properties this
layer proves versus what it leaves to human review.

## Layout

```text
good/
  positions/*.json   — position-registry records that must all validate
  pgn/*.pgn           — PGN fixtures that must all parse and reach their claims
  pgn/manifest.json   — one entry per PGN fixture, listing its claimed positions
bad/
  positions/*.json   — deliberately invalid records (negative controls)
  pgn/*.pgn           — deliberately invalid or misdescribed PGNs
  pgn/manifest.json   — claims for the bad/ PGN fixtures
```

Every fixture in `bad/` sets `"expectedInvalid": true` and an
`expectedInvalidReason` string, self-documenting *why* it must fail rather
than leaving that to a comment a future edit could drift away from.
`tools/chess-rules.test.js` asserts every `bad/` fixture actually fails
validation (with a non-empty, explicit error list) and every `good/` fixture
actually passes — so a change that accidentally "fixes" a negative control,
or accidentally breaks a positive one, fails the test suite.

## Position-registry record shape

```json
{
  "id": "unique-within-file",
  "fen": "standard FEN string",
  "sideToMove": "white | black",
  "prompt": "optional reader-facing text, not validated here",
  "move": "the presented move, e.g. SAN \"Nf6\" or \"exd6\" or \"a8=Q\"",
  "legalMoves": ["optional array of additional candidate moves"],
  "source": "optional provenance id, not validated here",
  "exampleType": "observed | constructed | adapted, not validated here"
}
```

`sideToMove` must be stated explicitly (not inferred from the FEN alone) and
must agree with the FEN's active-colour field — this catches copy/paste
mistakes where the FEN and the stated side disagree. `move` and every entry
in `legalMoves` must be legal from the exact stated `fen`.

`source` and `exampleType` are accepted and carried through for forward
compatibility with the per-chapter `positions.json` schema described in
METAPLAN.md, but are not validated by this layer — provenance resolution is a
separate checker's job.

## PGN fixture shape

`pgn/manifest.json` is a JSON array; each entry names a sibling `.pgn` file
and the position(s) it claims to reach:

```json
{
  "id": "unique-within-file",
  "file": "some-game.pgn",
  "claims": [
    { "afterPly": 4, "fen": "FEN after the 4th half-move" },
    { "afterPly": "final", "fen": "FEN after the last move in the file" }
  ]
}
```

Validation independently replays the PGN's move list from the standard
starting position (rather than trusting `chess.js`'s own end-of-game state
alone), so it can check intermediate claims, not just the final position.

## Running the gate directly

```bash
node checks/chess-legality.js                      # good/ fixtures; exits 0
node checks/chess-legality.js \
  --positions-dir data/fixtures/chess/bad/positions --no-pgn   # exits 1
node checks/chess-legality.js \
  --no-positions --pgn-dir data/fixtures/chess/bad/pgn         # exits 1
```

`npm test` runs the full unit-test suite (`node --test`), which covers both
fixture sets plus the CLI's exit-code behaviour.
