#!/usr/bin/env node
'use strict';

/**
 * Static site generator for the sample interactive chess position(s).
 *
 * Reads the registered position records from
 * data/fixtures/chess/good/positions/sample-positions.json, validates every
 * record with the SAME chess-rules validation module the legality gate uses
 * (tools/chess-rules.js, which wraps the pinned chess.js — see
 * DECISIONS.md), and generates one static, accessible HTML page per
 * position plus an index page linking to all of them.
 *
 * This is the "not duplicated board markup" mechanism required by
 * EPIC-01-FOUNDATIONS.md / Task #3: no page hand-types 64 squares. Every
 * board is produced by renderBoardFigure() from the position's FEN, using
 * chess.js's own board()/squareColor() so the rendered board can never
 * silently diverge from what the legality gate already proved legal.
 *
 * Output is committed static HTML (no server, no build-time-only artifact),
 * so `site/` can be opened directly from disk (file://) or served by any
 * static file server — see README.md's "Local static preview" section.
 * Nothing here performs a network request or depends on a CDN.
 *
 * Usage:
 *   node tools/build-site.js                # write site/positions/*.html
 *   node tools/build-site.js --check         # generate in-memory only and
 *                                             # fail (exit 1) if committed
 *                                             # output would change (drift
 *                                             # guard used by the test)
 */

const fs = require('fs');
const path = require('path');
const { loadFen, validatePositionRecord } = require('./chess-rules');
const { commissionSentence, commissionedChapters } = require('./chapter-structure');

const REPO_ROOT = path.join(__dirname, '..');
const POSITIONS_FILE = path.join(
  REPO_ROOT,
  'data',
  'fixtures',
  'chess',
  'good',
  'positions',
  'sample-positions.json'
);
const OUT_DIR = path.join(REPO_ROOT, 'site', 'positions');
const CHAPTERS_ROOT = path.join(REPO_ROOT, 'content', 'chapters');

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

const PIECE_NAMES = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

const GLYPHS = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' },
};

// ---------------------------------------------------------------------------
// Small, dependency-free helpers
// ---------------------------------------------------------------------------

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function titleCaseFromId(id) {
  return String(id)
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Load and validate every record in the registered positions file, reusing
 * the exact validator the chess-legality gate (checks/chess-legality.js)
 * runs. Throws on any invalid record so the site can never be generated
 * from a position that has not been proven legal — this is the module
 * required by Task #3's "using the validation module from the legality
 * task" acceptance criterion.
 *
 * @returns {Array<object>} the validated records, in file order.
 */
function loadValidatedPositions() {
  const raw = fs.readFileSync(POSITIONS_FILE, 'utf8');
  const records = JSON.parse(raw);
  if (!Array.isArray(records)) {
    throw new Error(`${path.relative(REPO_ROOT, POSITIONS_FILE)} must contain a top-level array`);
  }

  const problems = [];
  for (const record of records) {
    const result = validatePositionRecord(record);
    if (!result.ok) {
      problems.push(`  - ${result.id}: ${result.errors.join('; ')}`);
    }
  }
  if (problems.length > 0) {
    throw new Error(
      `refusing to render site: ${problems.length} position record(s) failed chess-rules validation:\n${problems.join('\n')}`
    );
  }

  return records;
}

// ---------------------------------------------------------------------------
// Board rendering
// ---------------------------------------------------------------------------

/**
 * Render one FEN as an accessible HTML board: a semantic <table> whose cells
 * carry both a decorative glyph (aria-hidden) and a screen-reader-only text
 * label ("e4: white pawn" / "e4: empty"), plus a plain-text equivalent list
 * of every occupied square in a <details> element that works with or
 * without CSS/JS. Uses chess.js's own board()/squareColor() (via the
 * already-validated `chess` instance) so square shading and piece placement
 * can never drift from the FEN that was actually validated.
 *
 * @param {import('chess.js').Chess} chess
 * @param {string} idAttr unique DOM id prefix for this board instance
 * @returns {string} HTML
 */
function renderBoardFigure(chess, idAttr) {
  const rows = chess.board(); // rank 8 first, rank 1 last; each row a-file first
  const occupied = [];

  let headRow = '<tr><th scope="col" class="corner"><span class="sr-only">files</span></th>';
  for (const file of FILES) {
    headRow += `<th scope="col">${file}</th>`;
  }
  headRow += '</tr>';

  let bodyRows = '';
  rows.forEach((row, rankIndex) => {
    const rank = 8 - rankIndex;
    bodyRows += `<tr><th scope="row">${rank}</th>`;
    row.forEach((piece, fileIndex) => {
      const square = `${FILES[fileIndex]}${rank}`;
      const shade = chess.squareColor(square); // 'light' | 'dark'
      if (piece) {
        const colorWord = piece.color === 'w' ? 'white' : 'black';
        const pieceName = PIECE_NAMES[piece.type] || piece.type;
        const glyph = GLYPHS[piece.color][piece.type];
        occupied.push(`${square}: ${colorWord} ${pieceName}`);
        bodyRows += `<td class="sq sq-${shade} sq-occupied"><span class="glyph" aria-hidden="true">${glyph}</span><span class="sr-only">${square}: ${colorWord} ${pieceName}</span></td>`;
      } else {
        bodyRows += `<td class="sq sq-${shade}"><span class="sr-only">${square}: empty</span></td>`;
      }
    });
    bodyRows += '</tr>';
  });

  const textEquivalentId = `${idAttr}-text-equivalent`;

  return `<figure class="board-figure">
        <table class="chessboard" aria-describedby="${textEquivalentId}">
          <caption class="sr-only">Chess position, ${chess.turn() === 'w' ? 'White' : 'Black'} to move</caption>
          <thead>${headRow}</thead>
          <tbody>${bodyRows}</tbody>
        </table>
        <details class="board-text-summary" id="${textEquivalentId}">
          <summary>Board position as text</summary>
          <p>${chess.turn() === 'w' ? 'White' : 'Black'} to move. FEN: <code>${escapeHtml(chess.fen())}</code></p>
          <ul>
            ${occupied.map((line) => `<li>${escapeHtml(line)}</li>`).join('\n            ')}
          </ul>
        </details>
      </figure>`;
}

// ---------------------------------------------------------------------------
// Page rendering
// ---------------------------------------------------------------------------

function pageShell({ title, bodyHtml, depth }) {
  const rootPrefix = depth === 0 ? '' : '../'.repeat(depth);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} — The Move After the Advice</title>
<link rel="icon" href="${rootPrefix}static/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${rootPrefix}static/style.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <p class="site-name"><a href="${rootPrefix}index.html">The Move After the Advice</a></p>
  <nav aria-label="Primary">
    <ul>
      <li><a href="${rootPrefix}index.html">Home</a></li>
      <li><a href="${rootPrefix}about.html">About &amp; method</a></li>
      <li><a href="${rootPrefix}positions/index.html">Sample positions</a></li>
      <li><a href="${rootPrefix}chapters/index.html">Chapters</a></li>
    </ul>
  </nav>
</header>
<main id="main">
${bodyHtml}
</main>
<footer class="site-footer">
  <p>${escapeHtml(commissionSentence(commissionedChapters(CHAPTERS_ROOT)))} See
  <a href="${rootPrefix}about.html">About &amp; method</a> for what is and is
  not verified here.</p>
</footer>
<script src="${rootPrefix}static/js/main.js" defer></script>
</body>
</html>
`;
}

/**
 * Render one standalone, fully completable interactive position page.
 * Structure follows METAPLAN.md's hold contract: the position and hold
 * (candidate move + threat + reason + missing information) are required
 * before the analysis section becomes visible. The analysis section carries
 * the `hidden` attribute in the markup itself (not just a CSS class), so it
 * is absent from the accessibility tree until site/static/js/main.js removes
 * that attribute in response to an explicit form submission.
 */
function renderPositionPage(record) {
  const loaded = loadFen(record.fen);
  if (loaded.error) {
    // loadValidatedPositions() should have already caught this; this is a
    // defence-in-depth guard so renderPositionPage() is never safe to call
    // on an unvalidated record even if called directly (e.g. from a test).
    throw new Error(`cannot render "${record.id}": fen does not parse: ${loaded.error}`);
  }
  const chess = loaded.chess;
  const title = titleCaseFromId(record.id);
  const sideToMoveWord = record.sideToMove === 'white' ? 'White' : 'Black';
  const legalMoves = Array.isArray(record.legalMoves) && record.legalMoves.length > 0
    ? record.legalMoves
    : [record.move];

  const moveChoices = legalMoves
    .map((candidate, index) => {
      const inputId = `move-${index}`;
      return `            <li>
              <input type="radio" name="candidate-move" id="${inputId}" value="${escapeHtml(candidate)}" required>
              <label for="${inputId}">${escapeHtml(candidate)}</label>
            </li>`;
    })
    .join('\n');

  const board = renderBoardFigure(chess, `position-${escapeHtml(record.id)}`);

  const body = `
  <article class="position-page" data-position-id="${escapeHtml(record.id)}">
    <h1>${escapeHtml(title)}</h1>
    <p class="position-meta">${sideToMoveWord} to move &middot; source:
      <code>${escapeHtml(record.source || 'unrecorded')}</code> &middot;
      example type: <code>${escapeHtml(record.exampleType || 'unrecorded')}</code>
    </p>

    ${board}

    <section class="hold" aria-labelledby="hold-heading">
      <h2 id="hold-heading">Make your decision (the hold)</h2>
      <p id="prompt">${escapeHtml(record.prompt || 'What is the best move in this position?')}</p>
      <p class="hold-instructions">Answer all four questions and commit before the
      analysis is revealed. There is no engine judging you here — this sample
      only demonstrates the hold mechanism used throughout the book (see
      <a href="../about.html">About &amp; method</a>).</p>
      <form id="hold-form" novalidate>
        <fieldset>
          <legend>Candidate move</legend>
          <ul class="move-choices">
${moveChoices}
          </ul>
        </fieldset>
        <div class="field">
          <label for="threat">What is your opponent's most important reply or threat?</label>
          <textarea id="threat" name="threat" required></textarea>
        </div>
        <div class="field">
          <label for="reason">Why did you choose this move?</label>
          <textarea id="reason" name="reason" required></textarea>
        </div>
        <div class="field">
          <label for="missing-info">What information do you wish you had?</label>
          <textarea id="missing-info" name="missing-info"></textarea>
        </div>
        <button type="submit">Commit to this move</button>
      </form>
      <noscript>
        <p class="noscript-note">JavaScript is off in this browser, so the
        analysis below stays hidden — the hold cannot be bypassed without
        it. Enable JavaScript and reload this page to complete the
        exercise.</p>
      </noscript>
    </section>

    <section class="analysis" id="analysis" aria-labelledby="analysis-heading" hidden>
      <h2 id="analysis-heading" tabindex="-1">Analysis</h2>
      <p>The registered move for this position is
      <strong><code>${escapeHtml(record.move)}</code></strong>. This scaffold
      sample does not grade your candidate move against an engine or claim
      your reasoning was right or wrong — Foundations records only that a
      hold happened and that this position and move are legal
      (see <code>data/fixtures/chess/good/positions/sample-positions.json</code>
      and <code>checks/chess-legality.js</code>). A full chapter's analysis
      section explains the decision itself; that is out of scope for this
      Epic (see METAPLAN.md, "Chapter contract").</p>
    </section>
  </article>`;

  return pageShell({ title, bodyHtml: body, depth: 1 });
}

/**
 * Render the generated index of every sample position, so the list of links
 * is produced from the same registered data instead of being hand-maintained
 * (see METAPLAN.md, "Shared surfaces ... should be generated from chapter
 * metadata" — the same principle applied here to position records).
 */
function renderPositionsIndexPage(records) {
  const items = records
    .map((record) => {
      const title = titleCaseFromId(record.id);
      return `      <li>
        <a href="${escapeHtml(record.id)}.html">${escapeHtml(title)}</a>
        <p>${escapeHtml(record.prompt || '')}</p>
      </li>`;
    })
    .join('\n');

  const body = `
  <article>
    <h1>Sample interactive positions</h1>
    <p>Each position below is rendered from
    <code>data/fixtures/chess/good/positions/sample-positions.json</code> and
    validated by <code>tools/chess-rules.js</code> before this page is
    generated (see <code>tools/build-site.js</code>). Every position requires
    a hold — a committed candidate move, opponent threat, and reason — before
    its analysis is revealed.</p>
    <ul class="position-list">
${items}
    </ul>
  </article>`;

  return pageShell({ title: 'Sample interactive positions', bodyHtml: body, depth: 1 });
}

// ---------------------------------------------------------------------------
// Orchestration
// ---------------------------------------------------------------------------

/**
 * Compute every generated file's target path and content without touching
 * disk. Shared by the writer and by the test's drift guard, so "what the
 * generator would produce" and "what the generator did produce" can never
 * silently diverge.
 */
function renderAll() {
  const records = loadValidatedPositions();
  const files = new Map();
  for (const record of records) {
    files.set(`${record.id}.html`, renderPositionPage(record));
  }
  files.set('index.html', renderPositionsIndexPage(records));
  return files;
}

function writeSite() {
  const files = renderAll();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const [name, contents] of files) {
    fs.writeFileSync(path.join(OUT_DIR, name), contents, 'utf8');
  }
  return files;
}

/**
 * Regenerate in-memory and report any file that differs from (or is missing
 * from) the committed site/positions/ directory, without writing anything.
 * Used as a drift guard so committed HTML cannot silently go stale.
 */
function checkSite() {
  const files = renderAll();
  const drift = [];
  for (const [name, contents] of files) {
    const onDisk = path.join(OUT_DIR, name);
    if (!fs.existsSync(onDisk)) {
      drift.push(`missing: site/positions/${name}`);
      continue;
    }
    const existing = fs.readFileSync(onDisk, 'utf8');
    if (existing !== contents) {
      drift.push(`stale: site/positions/${name} does not match generated output`);
    }
  }
  return drift;
}

function main(argv) {
  if (argv.includes('--check')) {
    const drift = checkSite();
    if (drift.length > 0) {
      console.error('build-site: committed site/positions/ is out of date. Run `npm run build`.');
      drift.forEach((line) => console.error(`  - ${line}`));
      process.exitCode = 1;
      return;
    }
    console.log('build-site: site/positions/ is up to date.');
    return;
  }

  const files = writeSite();
  console.log(`build-site: wrote ${files.size} file(s) to ${path.relative(REPO_ROOT, OUT_DIR)}/`);
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = {
  loadValidatedPositions,
  renderBoardFigure,
  renderPositionPage,
  renderPositionsIndexPage,
  renderAll,
  writeSite,
  checkSite,
};
