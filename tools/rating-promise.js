'use strict';

/**
 * Mechanical no-unqualified-rating-improvement-promise scanner.
 *
 * Implements FR-10 / the "mechanical no-unqualified-rating-improvement-
 * promise scan across all pages/chapters" gate named by
 * EPIC-01-FOUNDATIONS.md Task #6. Scans the *visible text* (tags stripped,
 * entities decoded — see tools/html-parser.js's htmlToText) of every page
 * for sentence-level patterns that assert a specific, unqualified rating
 * improvement: a numeric point/Elo gain tied to a gain verb, a specific
 * numeric rating target, a "guarantee" tied to rating, or an unqualified
 * "your rating will ...".
 *
 * This is deliberately narrow and pattern-based, not a language model: it
 * proves the absence of a small set of concretely bad phrasings, not that a
 * page's prose is tasteful. A sentence that both matches a promise pattern
 * and explicitly negates a promise (e.g. about.html's "No chapter promises
 * a specific rating improvement.") is not flagged — see isNegated().
 */

const fs = require('fs');
const path = require('path');
const { htmlToText } = require('./html-parser');
const { findHtmlFiles } = require('./html-links');

const REPO_ROOT = path.join(__dirname, '..');

function relPath(p) {
  return path.relative(REPO_ROOT, p);
}

const PROMISE_PATTERNS = [
  {
    id: 'numeric-gain-verb',
    regex:
      /\b(gain|gains|gained|add|adds|added|earn|earns|earned|boost|boosts|boosted|raise|raises|raised|increase|increases|increased)\b[^.?!\n]{0,40}?\b\d{2,4}\+?\s*(elo|points?|rating points?)\b/i,
    describe: 'a numeric rating/point gain tied to a gain verb',
  },
  {
    id: 'reach-numeric-rating',
    regex: /\b(reach|reaches|reached|hit|hits|climb to|climbs to)\b[^.?!\n]{0,30}?\b\d{3,4}\s*(elo|rating)\b/i,
    describe: 'a specific numeric rating target',
  },
  {
    id: 'guarantee-rating',
    regex: /\bguarantee[sd]?\b[^.?!\n]{0,60}?\brating\b/i,
    describe: 'a "guarantee" tied to rating',
  },
  {
    id: 'will-raise-rating',
    regex: /\bwill\s+(raise|boost|increase|improve|skyrocket)\s+your\s+rating\b/i,
    describe: 'an unqualified "will [verb] your rating"',
  },
  {
    id: 'rating-will-rise',
    regex: /\brating\s+(will|is guaranteed to|is certain to)\s+(go up|rise|increase|improve|skyrocket)\b/i,
    describe: 'an unqualified claim that rating will rise',
  },
];

/**
 * True if `sentence` explicitly negates a promise (e.g. "No chapter
 * promises a specific rating improvement", "does not promise ..."), so a
 * disclaimer sentence that happens to contain promise-adjacent words is
 * never flagged as the violation it is warning against.
 */
function isNegated(sentence) {
  return /\bpromis/i.test(sentence) && /\b(no|not|never|n't|cannot|can't)\b/i.test(sentence);
}

function splitSentences(text) {
  return text
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * @param {string} text plain visible text (see tools/html-parser.js htmlToText)
 * @returns {Array<{sentence: string, patternId: string, describe: string}>}
 */
function scanText(text) {
  const findings = [];
  for (const sentence of splitSentences(text)) {
    if (isNegated(sentence)) continue;
    for (const pattern of PROMISE_PATTERNS) {
      if (pattern.regex.test(sentence)) {
        findings.push({ sentence, patternId: pattern.id, describe: pattern.describe });
      }
    }
  }
  return findings;
}

/**
 * @param {string} filePath
 * @returns {Array<{sentence: string, patternId: string, describe: string}>}
 */
function scanFile(filePath) {
  const html = fs.readFileSync(filePath, 'utf8');
  return scanText(htmlToText(html));
}

/**
 * @param {string[]} roots directories to walk for *.html files
 * @returns {Array<{file: string, ok: boolean, findings: Array}>}
 */
function scanRoots(roots) {
  const files = roots.flatMap((root) => findHtmlFiles(root));
  const seen = new Set();
  const results = [];
  for (const file of files) {
    if (seen.has(file)) continue;
    seen.add(file);
    const findings = scanFile(file);
    results.push({ file: relPath(file), ok: findings.length === 0, findings });
  }
  return results;
}

module.exports = { PROMISE_PATTERNS, isNegated, splitSentences, scanText, scanFile, scanRoots };
