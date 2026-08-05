'use strict';

/**
 * Page metadata checker.
 *
 * Implements the "metadata checks" gate named by EPIC-01-FOUNDATIONS.md
 * Task #6 / FR-9. This is deliberately distinct from
 * tools/chapter-structure.js's metadata.json schema check (CONSTITUTION.md
 * §3, the "structural checker" gate): this module checks the rendered HTML
 * page's own document metadata, which every page needs regardless of
 * whether it is chapter content, a generated index, or the hand-authored
 * about/home pages.
 *
 * For every *.html file under a root directory (default: site/), checks:
 *
 *   - `<html lang="...">` is present and non-empty (WCAG 3.1.1 "Language of
 *     Page", required for assistive technology to select a voice/ruleset);
 *   - `<meta charset="utf-8">` is present;
 *   - `<meta name="viewport" content="...width=device-width...">` is
 *     present (mobile-readable baseline, EPIC-01-FOUNDATIONS.md "Mobile-
 *     readable, keyboard-operable, semantic HTML baseline");
 *   - exactly one non-empty `<title>`, of a sane length;
 *   - exactly one non-empty `<h1>`.
 */

const fs = require('fs');
const path = require('path');
const { scanHtmlTags, htmlToText } = require('./html-parser');
const { findHtmlFiles } = require('./html-links');

const REPO_ROOT = path.join(__dirname, '..');
const MAX_TITLE_LENGTH = 120;

function relPath(p) {
  return path.relative(REPO_ROOT, p);
}

/**
 * @param {string} html
 * @returns {string[]} errors; empty if the document's metadata is valid
 */
function validateHtmlMetadata(html) {
  const errors = [];
  const { tokens } = scanHtmlTags(html);

  const htmlTag = tokens.find((t) => !t.closing && t.name === 'html');
  if (!htmlTag) {
    errors.push('missing <html> element');
  } else {
    const lang = htmlTag.attributes.get('lang');
    if (!lang || !lang.trim()) {
      errors.push('<html> is missing a non-empty "lang" attribute');
    }
  }

  const charsetMetas = tokens.filter((t) => !t.closing && t.name === 'meta' && t.attributes.has('charset'));
  if (charsetMetas.length === 0) {
    errors.push('missing <meta charset="utf-8">');
  } else {
    const charset = (charsetMetas[0].attributes.get('charset') || '').toLowerCase();
    if (charset !== 'utf-8' && charset !== 'utf8') {
      errors.push(`<meta charset> must be "utf-8", got ${JSON.stringify(charsetMetas[0].attributes.get('charset'))}`);
    }
  }

  const viewportMetas = tokens.filter(
    (t) => !t.closing && t.name === 'meta' && (t.attributes.get('name') || '').toLowerCase() === 'viewport'
  );
  if (viewportMetas.length === 0) {
    errors.push('missing <meta name="viewport" content="...">');
  } else if (!/width\s*=\s*device-width/i.test(viewportMetas[0].attributes.get('content') || '')) {
    errors.push('<meta name="viewport"> content must include "width=device-width"');
  }

  const titleOpens = tokens.filter((t) => !t.closing && t.name === 'title').length;
  if (titleOpens === 0) {
    errors.push('missing <title>');
  } else {
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const titleText = titleMatch ? htmlToText(titleMatch[1]) : '';
    if (!titleText) errors.push('<title> must not be empty');
    else if (titleText.length > MAX_TITLE_LENGTH) {
      errors.push(`<title> is unreasonably long (${titleText.length} characters, max ${MAX_TITLE_LENGTH})`);
    }
  }

  const h1Opens = tokens.filter((t) => !t.closing && t.name === 'h1').length;
  if (h1Opens === 0) {
    errors.push('missing an <h1>');
  } else if (h1Opens > 1) {
    errors.push(`more than one <h1> (found ${h1Opens}); each page needs exactly one top-level heading`);
  } else {
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const h1Text = h1Match ? htmlToText(h1Match[1]) : '';
    if (!h1Text) errors.push('<h1> must not be empty');
  }

  return errors;
}

/**
 * @param {string} rootDir
 * @returns {Array<{file: string, ok: boolean, errors: string[]}>}
 */
function validateMetadataDir(rootDir) {
  return findHtmlFiles(rootDir).map((file) => {
    const html = fs.readFileSync(file, 'utf8');
    const errors = validateHtmlMetadata(html);
    return { file: relPath(file), ok: errors.length === 0, errors };
  });
}

module.exports = { validateHtmlMetadata, validateMetadataDir };
