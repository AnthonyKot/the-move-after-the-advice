#!/usr/bin/env node
'use strict';

/**
 * Generates the shared chapter contents and status surfaces from
 * per-chapter metadata (CONSTITUTION.md §6), so that adding a chapter never
 * requires hand-editing a shared navigation, contents, or status file
 * (NFR-6, FR-4). This is the same "generate, don't hand-maintain" mechanism
 * tools/build-site.js already applies to the sample position index.
 *
 * Reads every content/chapters/<id>/metadata.json, refusing to generate
 * anything if any chapter fails checks/chapter-structure.js's validation
 * (mirroring tools/build-site.js's "never render an unvalidated record"
 * rule), and writes:
 *
 *   site/chapters/index.html   — table of contents, ordered by metadata's
 *                                 optional `order` field (falling back to
 *                                 `id`).
 *   site/chapters/status.html  — every chapter grouped by lifecycle status.
 *
 * content/chapters/ is empty during Foundations (no chapter is
 * commissioned — see CONSTITUTION.md §2), so in this repository right now
 * both pages render a "no chapters yet" placeholder. The mechanism itself
 * is proven against data/fixtures/chapters/good/ by
 * tools/build-chapters.test.js.
 *
 * Usage:
 *   node tools/build-chapters.js                # write site/chapters/*.html
 *   node tools/build-chapters.js --check         # generate in-memory only
 *                                                 # and fail (exit 1) if
 *                                                 # committed output would
 *                                                 # change (drift guard)
 */

const fs = require('fs');
const path = require('path');
const { loadChaptersRoot, validateChaptersRoot, LIFECYCLE_STATUSES } = require('./chapter-structure');

const REPO_ROOT = path.join(__dirname, '..');
const CHAPTERS_ROOT = path.join(REPO_ROOT, 'content', 'chapters');
const SOURCES_FILE = path.join(REPO_ROOT, 'content', 'sources', 'sources.json');
const OUT_DIR = path.join(REPO_ROOT, 'site', 'chapters');

// ---------------------------------------------------------------------------
// Small, dependency-free helpers (intentionally not shared with
// tools/build-site.js, which keeps each generator independently readable —
// see CONSTITUTION.md §6).
// ---------------------------------------------------------------------------

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Load every chapter's metadata from `rootDir`, refusing to proceed if any
 * chapter fails the book constitution's structural checks. Returns [] (not
 * an error) when there are no chapters yet. Defaults to the real content
 * root; accepts overrides so tests can exercise this against
 * data/fixtures/chapters/ without touching content/chapters/.
 *
 * @param {string} [rootDir]
 * @param {string} [sourcesFile]
 * @returns {object[]} validated metadata records
 */
function loadValidatedChapters(rootDir = CHAPTERS_ROOT, sourcesFile = SOURCES_FILE) {
  const results = validateChaptersRoot(rootDir, sourcesFile);
  const failing = results.filter((r) => !r.ok);
  if (failing.length > 0) {
    const lines = failing.map((r) => `  - ${r.id}: ${r.errors.join('; ')}`);
    throw new Error(
      `refusing to generate chapter surfaces: ${failing.length} chapter(s) failed the book constitution's structural checks:\n${lines.join('\n')}`
    );
  }
  return loadChaptersRoot(rootDir).map((entry) => entry.metadata);
}

/**
 * Sort chapters for the contents page: by explicit `order` first (chapters
 * without one sort after every ordered chapter), then by `id`.
 *
 * @param {object[]} chapters
 * @returns {object[]}
 */
function sortForContents(chapters) {
  return [...chapters].sort((a, b) => {
    const orderA = Number.isInteger(a.order) ? a.order : Infinity;
    const orderB = Number.isInteger(b.order) ? b.order : Infinity;
    if (orderA !== orderB) return orderA - orderB;
    return a.id.localeCompare(b.id);
  });
}

// ---------------------------------------------------------------------------
// Page rendering
// ---------------------------------------------------------------------------

function pageShell({ title, bodyHtml }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} — The Move After the Advice</title>
<link rel="icon" href="../static/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../static/style.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <p class="site-name"><a href="../index.html">The Move After the Advice</a></p>
  <nav aria-label="Primary">
    <ul>
      <li><a href="../index.html">Home</a></li>
      <li><a href="../about.html">About &amp; method</a></li>
      <li><a href="../positions/index.html">Sample positions</a></li>
      <li><a href="index.html">Chapters</a></li>
    </ul>
  </nav>
</header>
<main id="main">
${bodyHtml}
</main>
<footer class="site-footer">
  <p>Foundations stage. No chapter has been commissioned. See
  <a href="../about.html">About &amp; method</a> for what is and is not
  verified here.</p>
</footer>
<script src="../static/js/main.js" defer></script>
</body>
</html>
`;
}

/**
 * Render the table of contents, generated entirely from chapter metadata
 * (CONSTITUTION.md §6.1). No chapter requires touching this function or any
 * shared file to appear here — only its own content/chapters/<id>/
 * directory (NFR-6).
 */
function renderContentsPage(orderedChapters) {
  let listOrNote;
  if (orderedChapters.length === 0) {
    listOrNote = `<p>No chapters are commissioned yet. Foundations builds the contract
    and the checker that this page is generated by; see
    <code>ROADMAP.md</code> in the repository for the non-binding
    provisional spine, and <code>CONSTITUTION.md</code> for the
    per-chapter contract a future chapter must satisfy before it can appear
    here. (Like the rest of this site, planning documents are referenced by
    name, not linked — they live in the repository, not on this portable
    static site; see <a href="../about.html">About &amp; method</a>.)</p>`;
  } else {
    const items = orderedChapters
      .map((chapter) => {
        return `      <li data-chapter-id="${escapeHtml(chapter.id)}">
        <h2>${escapeHtml(chapter.title)}</h2>
        <p class="chapter-advice">${escapeHtml(chapter.advice)}</p>
        <p class="chapter-status">Status: <code>${escapeHtml(chapter.status)}</code></p>
      </li>`;
      })
      .join('\n');
    listOrNote = `<ol class="chapter-contents">
${items}
    </ol>`;
  }

  const body = `
  <article>
    <h1>Chapters</h1>
    <p>Generated from every <code>content/chapters/*/metadata.json</code>
    record (see <code>CONSTITUTION.md</code> §6) — this list is never
    hand-maintained, so separate chapter-producing Epics cannot conflict on
    this file.</p>
    <nav aria-label="Chapter views">
      <a href="status.html">View chapter lifecycle status</a>
    </nav>
    ${listOrNote}
  </article>`;

  return pageShell({ title: 'Chapters', bodyHtml: body });
}

/**
 * Render the status surface, generated entirely from chapter metadata
 * (CONSTITUTION.md §6.2), grouped by every documented lifecycle status so a
 * reviewer can see, at a glance, what stage every chapter is in.
 */
function renderStatusPage(orderedChapters) {
  const byStatus = new Map(LIFECYCLE_STATUSES.map((status) => [status, []]));
  for (const chapter of orderedChapters) {
    if (byStatus.has(chapter.status)) byStatus.get(chapter.status).push(chapter);
  }

  const groups = LIFECYCLE_STATUSES.map((status) => {
    const chapters = byStatus.get(status);
    const items =
      chapters.length === 0
        ? '<p class="empty">None.</p>'
        : `<ul>
${chapters
  .map((chapter) => `        <li>${escapeHtml(chapter.title)} (<code>${escapeHtml(chapter.id)}</code>)</li>`)
  .join('\n')}
      </ul>`;
    return `    <section aria-labelledby="status-${escapeHtml(status)}-heading">
      <h2 id="status-${escapeHtml(status)}-heading"><code>${escapeHtml(status)}</code></h2>
      ${items}
    </section>`;
  }).join('\n');

  const body = `
  <article>
    <h1>Chapter status</h1>
    <p>Every chapter grouped by lifecycle status, generated from
    <code>content/chapters/*/metadata.json</code> (see
    <code>CONSTITUTION.md</code> §3 for the status enum and §6.2 for this
    page's generation rule). ${orderedChapters.length === 0 ? 'No chapters are commissioned yet.' : ''}</p>
    <nav aria-label="Chapter views">
      <a href="index.html">Return to chapter contents</a>
    </nav>
${groups}
  </article>`;

  return pageShell({ title: 'Chapter status', bodyHtml: body });
}

// ---------------------------------------------------------------------------
// Orchestration
// ---------------------------------------------------------------------------

/**
 * Compute every generated file's content without touching disk. Shared by
 * the writer and by the test's drift guard, so "what the generator would
 * produce" and "what the generator did produce" can never silently diverge.
 *
 * @param {string} [rootDir]
 * @param {string} [sourcesFile]
 */
function renderAll(rootDir = CHAPTERS_ROOT, sourcesFile = SOURCES_FILE) {
  const chapters = loadValidatedChapters(rootDir, sourcesFile);
  const ordered = sortForContents(chapters);
  const files = new Map();
  files.set('index.html', renderContentsPage(ordered));
  files.set('status.html', renderStatusPage(ordered));
  return files;
}

function writeChapterSurfaces() {
  const files = renderAll();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const [name, contents] of files) {
    fs.writeFileSync(path.join(OUT_DIR, name), contents, 'utf8');
  }
  return files;
}

/**
 * Regenerate in-memory and report any file that differs from (or is missing
 * from) the committed site/chapters/ directory, without writing anything.
 */
function checkChapterSurfaces() {
  const files = renderAll();
  const drift = [];
  for (const [name, contents] of files) {
    const onDisk = path.join(OUT_DIR, name);
    if (!fs.existsSync(onDisk)) {
      drift.push(`missing: site/chapters/${name}`);
      continue;
    }
    const existing = fs.readFileSync(onDisk, 'utf8');
    if (existing !== contents) {
      drift.push(`stale: site/chapters/${name} does not match generated output`);
    }
  }
  return drift;
}

function main(argv) {
  if (argv.includes('--check')) {
    const drift = checkChapterSurfaces();
    if (drift.length > 0) {
      console.error('build-chapters: committed site/chapters/ is out of date. Run `npm run build`.');
      drift.forEach((line) => console.error(`  - ${line}`));
      process.exitCode = 1;
      return;
    }
    console.log('build-chapters: site/chapters/ is up to date.');
    return;
  }

  const files = writeChapterSurfaces();
  console.log(`build-chapters: wrote ${files.size} file(s) to ${path.relative(REPO_ROOT, OUT_DIR)}/`);
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = {
  loadValidatedChapters,
  sortForContents,
  renderContentsPage,
  renderStatusPage,
  renderAll,
  writeChapterSurfaces,
  checkChapterSurfaces,
};
