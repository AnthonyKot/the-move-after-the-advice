# Project status

Last updated: 2026-08-06

## Current boundary

Foundations is implemented, passes its deterministic verification gate, and
is **human-accepted** as of 2026-08-06. No book chapter has been written.
The pilot Epic — the “Learn openings” chapter described in
[ROADMAP.md](ROADMAP.md) — is now authorised to be created, and is the only
work authorised. Nothing beyond it may be commissioned until the pilot
passes its own deterministic and human gates.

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

## Human gates — both closed

1. **Closed 2026-08-06.** AnthonyKot reviewed the real-game walkthrough in
   [analysis/AUDIT.md](analysis/AUDIT.md), confirmed that `5.Nf7` is a genuine
   blunder and that “immediate material-loss sequence” describes it honestly,
   and the decision is recorded in
   [analysis/audit-status.json](analysis/audit-status.json). No classification
   or hypothesis verdict was rejected.
2. **Closed 2026-08-06.** The owner accepted Foundations against the completion
   question in [EPIC-01-FOUNDATIONS.md](EPIC-01-FOUNDATIONS.md).
3. The pilot may now be commissioned. Nothing beyond the pilot may be.

Acceptance covers mechanical and evidentiary properties only. It does not
assert chess pedagogy or editorial quality, and no page may promise a rating
improvement.

## Publication

On 2026-08-06 the repository was published to
<https://github.com/AnthonyKot/the-move-after-the-advice> and the Pages
workflow deployed the committed `site/` artifact to
<https://anthonykot.github.io/the-move-after-the-advice/>.

Post-deploy verification: the workflow's `npm test` gate passed on a clean
runner checkout, all ten published pages plus the three static assets
returned HTTP 200, a fetched position page was byte-identical to its
committed source, the sample analysis was still `hidden` in the delivered
markup, and no local filesystem or `localhost` paths appeared in the
delivered HTML.

This is a beta publication. Deployment establishes only that the mechanically
verified artifact is reachable; the human acceptance recorded above is a
separate fact and covers Foundations' evidentiary machinery, not chapter
content. The live site contains no book chapter, because none has been
written.
