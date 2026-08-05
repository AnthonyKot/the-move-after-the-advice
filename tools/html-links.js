'use strict';

/**
 * Whole-document HTML validity and internal link/fragment resolution.
 *
 * Implements the "HTML/link validity" gate named by
 * EPIC-01-FOUNDATIONS.md Task #6 / FR-9. For every *.html file under a root
 * directory (default: site/), checks:
 *
 *   - a leading `<!doctype html>`;
 *   - exactly one each of `<html>`, `<head>`, `<body>`, `<title>`;
 *   - balanced tag nesting (tools/html-parser.js's checkTagBalance);
 *   - no duplicate `id` attributes (invalid HTML, and a hazard for
 *     `for=`/`aria-labelledby`/fragment links);
 *   - every internal `href`/`src` is relocatable (not root-absolute), stays
 *     inside the published artifact root, and resolves to a file that exists;
 *   - every `#fragment` (same-document or cross-document) resolves to a
 *     real `id` in its target document;
 *   - `<script src>`, `<link rel="stylesheet" href>`, and `<img src>` never
 *     load from an absolute/external URL — DECISIONS.md's "no CDN
 *     dependency" portability rule (NFR-1), enforced mechanically.
 *
 * This module does not fetch anything over the network: "external" links
 * (`http:`, `https:`, `mailto:`, etc., in an `<a href>`) are recognised and
 * skipped, never dereferenced (NFR-3, determinism/offline).
 */

const fs = require('fs');
const path = require('path');
const { stripHtmlComments, scanHtmlTags, checkTagBalance, collectIds } = require('./html-parser');

const REPO_ROOT = path.join(__dirname, '..');

// Tag -> attribute that names a resource/link target this checker resolves.
const LINK_ATTR_BY_TAG = {
  a: 'href',
  link: 'href',
  script: 'src',
  img: 'src',
};

// Tags whose resource must always be a relative/internal path (asset-loading
// tags governed by DECISIONS.md's no-CDN-dependency rule). `<a>` is
// deliberately excluded: prose may legitimately link out (e.g. a licence
// URL), and this checker never dereferences external URLs anyway.
const ASSET_TAGS = new Set(['link', 'script', 'img']);

function relPath(p) {
  return path.relative(REPO_ROOT, p);
}

function isExternalOrSpecialScheme(value) {
  return /^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//');
}

function splitFragment(value) {
  const idx = value.indexOf('#');
  if (idx === -1) return [value, null];
  return [value.slice(0, idx), value.slice(idx + 1)];
}

function stripQuery(value) {
  const idx = value.indexOf('?');
  return idx === -1 ? value : value.slice(0, idx);
}

function isWithinRoot(rootDir, targetPath) {
  const relative = path.relative(path.resolve(rootDir), path.resolve(targetPath));
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

/**
 * Recursively find every *.html file under `rootDir`. Returns [] if
 * `rootDir` does not exist (nothing to check yet).
 */
function findHtmlFiles(rootDir) {
  const results = [];
  if (!fs.existsSync(rootDir)) return results;
  const stack = [rootDir];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) results.push(full);
    }
  }
  return results.sort();
}

/**
 * Parse one document and check the whole-document structural properties
 * that do not require knowledge of any other file.
 *
 * @param {string} html
 * @returns {{errors: string[], tokens: Array, ids: Map<string, number>}}
 */
function validateHtmlDocument(html) {
  const errors = [];
  const stripped = stripHtmlComments(html);
  if (!/^\s*<!doctype html>/i.test(stripped)) {
    errors.push('missing a leading "<!doctype html>"');
  }

  const { tokens, errors: scanErrors } = scanHtmlTags(html);
  errors.push(...scanErrors);
  errors.push(...checkTagBalance(tokens));

  for (const tagName of ['html', 'head', 'body', 'title']) {
    const opens = tokens.filter((t) => !t.closing && t.name === tagName);
    if (opens.length === 0) errors.push(`missing required <${tagName}> element`);
    else if (opens.length > 1) errors.push(`more than one <${tagName}> element (found ${opens.length})`);
  }

  const ids = collectIds(tokens);
  for (const [id, count] of ids) {
    if (count > 1) errors.push(`duplicate id "${id}" (${count} elements share it)`);
  }

  return { errors, tokens, ids };
}

/**
 * Collect every link/resource target this checker is responsible for
 * resolving, from an already-scanned token list.
 */
function collectLinkTargets(tokens) {
  const targets = [];
  for (const token of tokens) {
    if (token.closing) continue;
    const attrName = LINK_ATTR_BY_TAG[token.name];
    if (!attrName) continue;
    if (token.name === 'link') {
      const rel = (token.attributes.get('rel') || '').toLowerCase();
      if (rel && rel !== 'stylesheet' && rel !== 'icon') continue;
    }
    const value = token.attributes.get(attrName);
    if (!value) continue;
    targets.push({ tag: token.name, attr: attrName, value });
  }
  return targets;
}

/**
 * Validate every *.html file under `rootDir`: whole-document structure plus
 * cross-file internal link and fragment resolution.
 *
 * @param {string} rootDir
 * @returns {Array<{file: string, ok: boolean, errors: string[]}>}
 */
function validateSiteDir(rootDir) {
  const absoluteRoot = path.resolve(rootDir);
  const files = findHtmlFiles(rootDir);
  const docs = new Map(); // absolute path -> {tokens, ids, errors}

  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    docs.set(file, validateHtmlDocument(html));
  }

  function idsFor(absPath) {
    if (docs.has(absPath)) return docs.get(absPath).ids;
    if (!absPath.toLowerCase().endsWith('.html') || !fs.existsSync(absPath)) return null;
    // Target html file exists but was outside the scanned tree; parse it
    // ad hoc purely to resolve the fragment (does not attach its own errors
    // to the results — that file is not part of this scan).
    return validateHtmlDocument(fs.readFileSync(absPath, 'utf8')).ids;
  }

  for (const file of files) {
    const doc = docs.get(file);
    for (const target of collectLinkTargets(doc.tokens)) {
      const { tag, attr, value } = target;
      const label = `<${tag} ${attr}="${value}">`;

      if (value.startsWith('#')) {
        const fragment = value.slice(1);
        if (fragment && !doc.ids.has(fragment)) {
          doc.errors.push(`${label} fragment "#${fragment}" does not match any id in this document`);
        }
        continue;
      }

      if (isExternalOrSpecialScheme(value)) {
        if (ASSET_TAGS.has(tag)) {
          doc.errors.push(
            `${label} loads an external/absolute resource; ${tag} must reference a relative, internal path (no CDN dependency — see DECISIONS.md)`
          );
        }
        continue;
      }

      if (value.startsWith('/') || value.startsWith('\\')) {
        doc.errors.push(
          `${label} uses a root-absolute path; published artifact links must be relative and relocatable`
        );
        continue;
      }

      const [rawPath, fragment] = splitFragment(value);
      const pathPart = stripQuery(rawPath);
      const resolvedPath = pathPart === '' ? file : path.resolve(path.dirname(file), pathPart);
      if (!isWithinRoot(absoluteRoot, resolvedPath)) {
        doc.errors.push(
          `${label} escapes the published artifact root (${relPath(absoluteRoot)}); links must remain inside it`
        );
        continue;
      }
      if (!fs.existsSync(resolvedPath)) {
        doc.errors.push(`${label} does not resolve to an existing file (looked for ${relPath(resolvedPath)})`);
        continue;
      }
      if (fragment) {
        const targetIds = idsFor(resolvedPath);
        if (targetIds && !targetIds.has(fragment)) {
          doc.errors.push(`${label} fragment "#${fragment}" does not match any id in ${relPath(resolvedPath)}`);
        }
      }
    }
  }

  return files.map((file) => {
    const doc = docs.get(file);
    return { file: relPath(file), ok: doc.errors.length === 0, errors: doc.errors };
  });
}

module.exports = {
  findHtmlFiles,
  isWithinRoot,
  validateHtmlDocument,
  collectLinkTargets,
  validateSiteDir,
};
