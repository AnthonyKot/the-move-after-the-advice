# Project status

Last updated: 2026-08-06

## Current boundary

Foundations is implemented and passes its deterministic verification gate.
It is **not yet human-accepted**. No pilot or book chapter has been
commissioned. The next milestone remains the separately gated “Learn
openings” pilot described in [ROADMAP.md](ROADMAP.md).

## Implemented

- Locked platform, rating-band, time-control, privacy, licensing, and
  evidence-label decisions.
- Portable static site scaffold with generated, legality-checked chess
  positions and a pre-analysis hold interaction.
- Chapter metadata contract, book constitution, generated contents/status
  surfaces, and structural negative controls.
- Offline FEN, PGN, move-legality, provenance, HTML/link, metadata,
  accessibility-semantics, and rating-promise checks.
- A small real comparative corpus derived from the registered CC BY 4.0
  dataset, with anonymised PGNs, per-fixture provenance, deterministic
  selection keys, and engine-free analysis.
- One canonical command, `npm test` → `verify.sh`, plus a GitHub Pages
  workflow that refuses to deploy a failing revision.

## Verification evidence

On 2026-08-06:

- `npm test` passed all 225 unit and integration tests, all real-tree gates,
  all committed negative controls, and all generated-artifact drift guards.
- A headless Chromium journey verified that the sample analysis starts
  hidden, invalid submission does not reveal it, the full hold can be
  completed with keyboard input, successful submission moves focus to the
  revealed analysis heading, and the submit control becomes disabled.
- Keyboard focus showed a visible 3 px outline and made the skip link visible.
- At a 360 × 740 viewport, document width remained 360 px (no horizontal page
  overflow) and the chessboard fit at 320 px.
- The browser reported no JavaScript console errors and no failed requests.

These checks establish narrow mechanical and runtime properties. They do not
establish chess pedagogy, editorial quality, or rating improvement.

## Remaining gates

1. A named human must review the real-game walkthrough in
   [analysis/AUDIT.md](analysis/AUDIT.md), record the decision in
   [analysis/audit-status.json](analysis/audit-status.json), and correct any
   rejected classification or hypothesis verdict.
2. The owner must explicitly accept or reject Foundations using the completion
   question in [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md).
3. Only after both human gates pass may the pilot be commissioned.

GitHub publication is prepared but depends on valid local `gh`
authentication and creation of the public repository.
