#!/usr/bin/env bash
#
# Canonical verification entry point (Task #6, FR-9).
#
# `npm test` delegates to this script (see package.json). This is the one
# command a human or Kujira runs to gate any chapter work, including the
# pilot: EPIC-01-FOUNDATIONS.md's "Verification command" and completion
# question both point here.
#
# Every step below is offline and deterministic (NFR-3): nothing in this
# script performs a network or API call. `set -euo pipefail` means the
# first failing step aborts the whole run with a non-zero exit code.
#
# Order follows EPIC-01-FOUNDATIONS.md Task #6's acceptance criterion
# ("npm test runs ./verify.sh, which sequentially runs: structural checker,
# HTML/link validity, metadata checks, FEN/PGN/legal-move checks,
# provenance reference checks, accessibility semantics checks, and a
# mechanical no-unqualified-rating-improvement-promise scan"):
#
#   1. structural checker            checks/chapter-structure.js
#   2. HTML / link validity          checks/html-links.js
#   3. metadata checks               checks/metadata.js
#   4. FEN / PGN / legal-move checks checks/chess-legality.js
#   5. provenance reference checks   checks/provenance.js
#   6. accessibility semantics       checks/accessibility.js
#   7. rating-improvement-promise    checks/rating-promise.js
#
# After that fixed sequence, this script also runs everything else
# Foundations requires to call itself verified:
#
#   - the unit-test suite (`node --test`), which is where every
#     negative-control fixture from earlier Tasks is actually exercised as
#     a CLI-level exit-code assertion (invalid FEN/PGN/move, broken section
#     order, broken provenance reference, and this Task's own new negative
#     controls under data/fixtures/{html,metadata,accessibility,
#     rating-promise,sources}/bad/*);
#   - the corpus analysis gate (FR-8, checks/corpus-analysis.js);
#   - drift guards proving every generated surface (site/positions/,
#     site/chapters/, analysis/corpus-analysis-results.json) matches what
#     its generator produces right now, without writing anything;
#   - a final check that running this script did not itself change the
#     working tree's git status at all (FR-9, "leaves the Git worktree
#     clean"). This compares a before/after snapshot rather than requiring
#     an already-clean tree at start, because verification must be
#     answerable on its own terms — whether *this run* left a mess —
#     independent of whatever else may be staged or in progress.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

step() {
  echo
  echo "=== $1 ==="
}

before_status="$(git status --porcelain)"

step "1/7 Structural checker (book constitution)"
node checks/chapter-structure.js

step "2/7 HTML / link validity"
node checks/html-links.js

step "3/7 Metadata checks"
node checks/metadata.js

step "4/7 FEN / PGN / legal-move checks"
node checks/chess-legality.js

step "5/7 Provenance reference checks"
node checks/provenance.js

step "6/7 Accessibility semantics checks"
node checks/accessibility.js

step "7/7 No-unqualified-rating-improvement-promise scan"
node checks/rating-promise.js

step "Corpus analysis gate (FR-8)"
node checks/corpus-analysis.js

step "Unit tests (node --test) — exercises every negative-control fixture"
node --test

step "Generated-surface drift guards (site/, analysis/) — read-only"
node tools/build-site.js --check
node tools/build-chapters.js --check
node tools/build-corpus-analysis.js --check

step "Git worktree cleanliness"
after_status="$(git status --porcelain)"
if [ "$before_status" != "$after_status" ]; then
  echo "verify.sh: running verification changed the working tree's git status:" >&2
  diff <(echo "$before_status") <(echo "$after_status") >&2 || true
  echo "verify.sh: a normal run must not create, modify, or leave any file behind." >&2
  exit 1
fi

echo
echo "verify.sh: all Foundations verification gates passed."
