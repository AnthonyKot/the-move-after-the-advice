'use strict';

/**
 * Book-constitution structural validator.
 *
 * Implements CONSTITUTION.md §3–§5: the per-chapter metadata.json schema,
 * the fixed ten-section chapter.html order (including "the hold must
 * precede any revealed analysis"), and provenance-reference resolution
 * against a sources registry.
 *
 * This module proves only narrow, explicit structural properties — see
 * CONSTITUTION.md §7 ("What this checker proves, and what remains
 * reserved"). It says nothing about whether a chapter's advice, decision,
 * procedure, or examples are actually good; that is reserved for
 * adversarial and human review.
 *
 * The module has no network dependency and is deterministic. It is
 * designed to be required both by a standalone CLI gate
 * (checks/chapter-structure.js) and by the shared-surface generator
 * (tools/build-chapters.js), so the checker and the generator can never
 * silently disagree about what counts as a valid chapter.
 */

const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------------------------
// The fixed contract (CONSTITUTION.md §3, §4)
// ---------------------------------------------------------------------------

const SECTION_ORDER = [
  'advice',
  'where-it-stops-helping',
  'decision',
  'hold',
  'procedure',
  'worked-positions',
  'boundary-and-counterexample',
  'next-games',
  'after-game-review',
  'sources-and-provenance',
];

const LIFECYCLE_STATUSES = ['contract', 'draft', 'adversarial-review', 'revision', 'accepted'];

const CHAPTER_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SOURCE_ID_PATTERN = /^src-[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * Strip HTML comments before scanning for data-section/data-source
 * markers, so a documentation comment that happens to mention
 * `data-section="..."` or `data-source="..."` (as CONSTITUTION.md-style
 * chapter fixtures do, to explain what is deliberately absent) can never be
 * mistaken for a live tag in either direction — neither hiding a real
 * duplicate/misordering nor manufacturing a phantom section or citation.
 *
 * @param {string} html
 * @returns {string}
 */
function stripHtmlComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

/**
 * Read actual HTML start/end tags without treating tag-shaped text inside
 * comments, script/style raw text, or template content as live chapter
 * structure. This is deliberately a narrow tokenizer rather than a general
 * HTML validator: Task #6 owns whole-document HTML validity, while this
 * scanner gives the constitution checker trustworthy tag and attribute
 * boundaries without a network/runtime dependency.
 *
 * Attribute names and tag names are case-insensitive per HTML, and quoted
 * (single or double) and unquoted attribute values are supported. Scanner
 * errors are surfaced by validateChapterSections rather than silently
 * accepting malformed contract markup.
 *
 * @param {string} html
 * @returns {{tokens: Array<{name: string, closing: boolean, selfClosing: boolean, attributes: Map<string,string>}>, errors: string[]}}
 */
function scanHtmlTags(html) {
  const tokens = [];
  const errors = [];
  const lower = html.toLowerCase();
  let templateDepth = 0;
  let cursor = 0;

  function findTagEnd(start) {
    let quote = null;
    for (let index = start + 1; index < html.length; index += 1) {
      const char = html[index];
      if (quote !== null) {
        if (char === quote) quote = null;
      } else if (char === '"' || char === "'") {
        quote = char;
      } else if (char === '>') {
        return index;
      }
    }
    return -1;
  }

  function parseAttributes(source, tagName) {
    const attributes = new Map();
    let index = 0;
    while (index < source.length) {
      while (/\s/.test(source[index] || '')) index += 1;
      if (index >= source.length || source[index] === '/') break;

      const nameStart = index;
      while (index < source.length && !/[\s=/>]/.test(source[index])) index += 1;
      if (index === nameStart) {
        index += 1;
        continue;
      }
      const name = source.slice(nameStart, index).toLowerCase();
      while (/\s/.test(source[index] || '')) index += 1;

      let value = '';
      if (source[index] === '=') {
        index += 1;
        while (/\s/.test(source[index] || '')) index += 1;
        const quote = source[index];
        if (quote === '"' || quote === "'") {
          index += 1;
          const valueStart = index;
          while (index < source.length && source[index] !== quote) index += 1;
          if (index >= source.length) {
            errors.push(`<${tagName}> has an unterminated quoted value for attribute "${name}"`);
            value = source.slice(valueStart);
          } else {
            value = source.slice(valueStart, index);
            index += 1;
          }
        } else {
          const valueStart = index;
          while (index < source.length && !/[\s>]/.test(source[index])) index += 1;
          value = source.slice(valueStart, index).replace(/\/$/, '');
        }
      }

      if (attributes.has(name)) {
        errors.push(`<${tagName}> repeats attribute "${name}"`);
      } else {
        attributes.set(name, value);
      }
    }
    return attributes;
  }

  function skipRawElement(name, from) {
    const closeStart = lower.indexOf(`</${name}`, from);
    if (closeStart === -1) {
      errors.push(`<${name}> is missing its closing </${name}> tag`);
      return html.length;
    }
    const closeEnd = findTagEnd(closeStart);
    if (closeEnd === -1) {
      errors.push(`unterminated closing </${name}> tag`);
      return html.length;
    }
    return closeEnd + 1;
  }

  while (cursor < html.length) {
    const start = html.indexOf('<', cursor);
    if (start === -1) break;

    if (html.startsWith('<!--', start)) {
      const commentEnd = html.indexOf('-->', start + 4);
      if (commentEnd === -1) {
        errors.push('unterminated HTML comment');
        break;
      }
      cursor = commentEnd + 3;
      continue;
    }

    const end = findTagEnd(start);
    if (end === -1) {
      errors.push(`unterminated HTML tag at character ${start}`);
      break;
    }

    let source = html.slice(start + 1, end).trim();
    cursor = end + 1;
    if (source === '' || source[0] === '!' || source[0] === '?') continue;

    const closing = source[0] === '/';
    if (closing) source = source.slice(1).trimStart();
    const nameMatch = source.match(/^([A-Za-z][A-Za-z0-9:-]*)/);
    if (!nameMatch) continue;

    const name = nameMatch[1].toLowerCase();
    const remainder = source.slice(nameMatch[0].length);
    const selfClosing = !closing && /\/\s*$/.test(remainder);
    const attributes = closing ? new Map() : parseAttributes(remainder, name);
    const token = { name, closing, selfClosing, attributes };

    if (name === 'template') {
      if (closing) {
        if (templateDepth > 0) templateDepth -= 1;
      } else if (!selfClosing) {
        templateDepth += 1;
      }
      continue;
    }

    if (!closing && !selfClosing && (name === 'script' || name === 'style')) {
      cursor = skipRawElement(name, cursor);
      continue;
    }

    if (templateDepth === 0) tokens.push(token);
  }

  if (templateDepth > 0) errors.push('<template> is missing its closing </template> tag');
  return { tokens, errors };
}

// ---------------------------------------------------------------------------
// metadata.json validation
// ---------------------------------------------------------------------------

/**
 * Validate one chapter's metadata.json against CONSTITUTION.md §3.
 *
 * @param {unknown} metadata parsed metadata.json contents
 * @param {object} [options]
 * @param {Set<string>} [options.knownChapterIds] every chapter id known in
 *   the same root, used to resolve `dependencies` (dangling-dependency
 *   check). Defaults to an empty set (every non-empty dependency fails).
 * @param {string} [options.dirId] the chapter's directory name, checked
 *   against metadata.id.
 * @returns {{id: string, ok: boolean, errors: string[]}}
 */
function validateChapterMetadata(metadata, options = {}) {
  const { knownChapterIds = new Set(), dirId } = options;
  const errors = [];

  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    return { id: dirId || '(missing id)', ok: false, errors: ['metadata.json must contain a JSON object'] };
  }

  const id = isNonEmptyString(metadata.id) ? metadata.id : '(missing id)';
  if (id === '(missing id)') {
    errors.push('id is missing or not a non-empty string');
  } else if (!CHAPTER_ID_PATTERN.test(id)) {
    errors.push(`id "${id}" must be lowercase kebab-case (letters, digits, hyphens only)`);
  } else if (dirId && id !== dirId) {
    errors.push(`id "${id}" does not match its directory name "${dirId}" (CONSTITUTION.md §2)`);
  }

  if (!isNonEmptyString(metadata.title)) {
    errors.push('title is missing or not a non-empty string');
  }
  if (!isNonEmptyString(metadata.advice)) {
    errors.push('advice is missing or not a non-empty string');
  }
  if (!isNonEmptyString(metadata.decision)) {
    errors.push('decision is missing or not a non-empty string');
  }

  if (!isNonEmptyString(metadata.status) || !LIFECYCLE_STATUSES.includes(metadata.status)) {
    errors.push(`status is missing or must be exactly one of ${JSON.stringify(LIFECYCLE_STATUSES)}`);
  }

  if (metadata.dependencies === undefined) {
    errors.push('dependencies is required (use [] when a chapter depends on nothing)');
  } else if (!Array.isArray(metadata.dependencies)) {
    errors.push('dependencies must be an array of chapter ids');
  } else {
    metadata.dependencies.forEach((dep, index) => {
      if (!isNonEmptyString(dep)) {
        errors.push(`dependencies[${index}] must be a non-empty string`);
      } else if (dep === id) {
        errors.push(`dependencies[${index}] "${dep}" makes the chapter depend on itself`);
      } else if (!knownChapterIds.has(dep)) {
        errors.push(
          `dependencies[${index}] "${dep}" does not match any chapter in this root (dangling dependency)`
        );
      }
    });
  }

  if (metadata.provenance === undefined) {
    errors.push('provenance is required (use [] only if the chapter truly cites nothing yet)');
  } else if (!Array.isArray(metadata.provenance)) {
    errors.push('provenance must be an array of "src-..." ids');
  } else {
    metadata.provenance.forEach((src, index) => {
      if (!isNonEmptyString(src) || !SOURCE_ID_PATTERN.test(src)) {
        errors.push(`provenance[${index}] ${JSON.stringify(src)} must be a "src-..." id`);
      }
    });
  }

  if (metadata.order !== undefined && !Number.isInteger(metadata.order)) {
    errors.push('order, when present, must be an integer');
  }

  return { id, ok: errors.length === 0, errors };
}

// ---------------------------------------------------------------------------
// chapter.html section-order validation
// ---------------------------------------------------------------------------

/**
 * Extract every `data-section` value from `<section data-section="...">`
 * tags, in document order (duplicates and unrecognised values included, so
 * callers can report on them explicitly).
 *
 * @param {string} html
 * @returns {string[]}
 */
function extractSections(html) {
  if (typeof html !== 'string') return [];
  return scanHtmlTags(html).tokens
    .filter((token) => !token.closing && token.name === 'section' && token.attributes.has('data-section'))
    .map((token) => token.attributes.get('data-section'));
}

/**
 * Validate that chapter.html carries exactly the ten required sections,
 * each exactly once, in the fixed order (CONSTITUTION.md §4). Because the
 * order check below is exact, "the hold precedes every revealed-analysis
 * section" (FR-7) is enforced by the same check as any other reordering —
 * there is no separate weaker rule that would let, say, worked-positions
 * appear before hold while still passing.
 *
 * @param {string} html
 * @returns {{ok: boolean, errors: string[]}}
 */
function validateChapterSections(html) {
  if (typeof html !== 'string' || html.trim() === '') {
    return { ok: false, errors: ['chapter.html is missing or empty'] };
  }

  const scan = scanHtmlTags(html);
  const errors = [...scan.errors];
  const found = scan.tokens
    .filter((token) => !token.closing && token.name === 'section' && token.attributes.has('data-section'))
    .map((token) => token.attributes.get('data-section'));

  const sectionStack = [];
  for (const token of scan.tokens) {
    if (token.name !== 'section') continue;
    if (token.closing) {
      if (sectionStack.length === 0) {
        errors.push('chapter.html contains a closing </section> without a matching opening <section>');
      } else {
        sectionStack.pop();
      }
      continue;
    }

    const contractName = token.attributes.get('data-section') || null;
    if (token.selfClosing) {
      errors.push(
        contractName
          ? `section "${contractName}" must have a closing </section> tag`
          : 'a <section> element must have a closing </section> tag'
      );
      continue;
    }
    if (contractName && sectionStack.some((entry) => entry.contractName)) {
      errors.push(`contract section "${contractName}" must not be nested inside another contract section`);
    }
    sectionStack.push({ contractName });
  }
  for (const entry of sectionStack) {
    errors.push(
      entry.contractName
        ? `section "${entry.contractName}" is missing its closing </section> tag`
        : 'a <section> element is missing its closing </section> tag'
    );
  }

  const counts = new Map();
  for (const name of found) counts.set(name, (counts.get(name) || 0) + 1);

  for (const required of SECTION_ORDER) {
    const count = counts.get(required) || 0;
    if (count === 0) {
      errors.push(`missing required section: data-section="${required}"`);
    } else if (count > 1) {
      errors.push(`section "${required}" appears ${count} times; it must appear exactly once`);
    }
  }

  const unknown = [...new Set(found.filter((name) => !SECTION_ORDER.includes(name)))];
  for (const name of unknown) {
    errors.push(`unrecognised section: data-section="${name}" is not part of the fixed chapter contract (CONSTITUTION.md §4)`);
  }

  // Only check ordering once presence/duplication/unknown-name issues are
  // already clean, so a single missing section does not also produce a
  // redundant, confusing "out of order" message about everything after it.
  if (errors.length === 0) {
    for (let i = 0; i < SECTION_ORDER.length; i += 1) {
      if (found[i] !== SECTION_ORDER[i]) {
        errors.push(
          `sections are out of order: expected "${SECTION_ORDER[i]}" at position ${i + 1}, found "${found[i]}" ` +
            `(required order: ${SECTION_ORDER.join(' -> ')})`
        );
        break;
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

// ---------------------------------------------------------------------------
// Provenance-reference resolution (CONSTITUTION.md §5)
// ---------------------------------------------------------------------------

/**
 * Extract every distinct `data-source="src-..."` id cited inside
 * chapter.html, in first-seen order.
 *
 * @param {string} html
 * @returns {string[]}
 */
function extractInlineSourceIds(html) {
  if (typeof html !== 'string') return [];
  const ids = [];
  const seen = new Set();
  const { tokens } = scanHtmlTags(html);
  for (const token of tokens) {
    if (!token.closing && token.attributes.has('data-source')) {
      const id = token.attributes.get('data-source');
      if (!seen.has(id)) {
        seen.add(id);
        ids.push(id);
      }
    }
  }
  return ids;
}

/**
 * Check every provenance reference a chapter makes — metadata.provenance
 * and every inline data-source citation — resolves to a registered source,
 * and that metadata.provenance is a superset of what is cited inline.
 *
 * @param {object} metadata parsed metadata.json (must already have passed
 *   validateChapterMetadata's provenance shape checks for this to be
 *   meaningful; malformed provenance entries are simply skipped here).
 * @param {string} html chapter.html contents
 * @param {Set<string>} registeredSourceIds ids present in the sources registry
 * @returns {string[]} errors (empty when every reference resolves)
 */
function validateProvenanceReferences(metadata, html, registeredSourceIds) {
  const errors = [];
  const provenance = Array.isArray(metadata && metadata.provenance)
    ? metadata.provenance.filter((s) => isNonEmptyString(s))
    : [];
  const inline = extractInlineSourceIds(typeof html === 'string' ? html : '');

  for (const src of provenance) {
    if (!registeredSourceIds.has(src)) {
      errors.push(
        `provenance reference "${src}" (metadata.json "provenance") does not resolve to any record in the sources registry`
      );
    }
  }

  for (const src of inline) {
    if (!SOURCE_ID_PATTERN.test(src)) {
      errors.push(`chapter.html data-source ${JSON.stringify(src)} must be a "src-..." id`);
      continue;
    }
    if (!registeredSourceIds.has(src)) {
      errors.push(
        `provenance reference "${src}" (chapter.html data-source) does not resolve to any record in the sources registry`
      );
    }
    if (!provenance.includes(src)) {
      errors.push(
        `chapter.html cites "${src}" but it is not listed in metadata.json's "provenance" array (CONSTITUTION.md §5)`
      );
    }
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Sources registry and chapter-root loading
// ---------------------------------------------------------------------------

/**
 * Load the set of registered source ids from a sources.json registry file.
 * Returns an empty set (not an error) if the file does not exist yet, the
 * same "nothing to check yet" convention checks/chess-legality.js uses.
 *
 * @param {string} sourcesFile
 * @returns {Set<string>}
 */
function loadSourcesRegistry(sourcesFile) {
  if (!fs.existsSync(sourcesFile)) return new Set();
  const raw = JSON.parse(fs.readFileSync(sourcesFile, 'utf8'));
  if (!Array.isArray(raw)) {
    throw new Error(`${sourcesFile} must contain a top-level JSON array`);
  }
  return new Set(raw.filter((record) => record && isNonEmptyString(record.id)).map((record) => record.id));
}

/**
 * Load every chapter directory directly inside `rootDir`: its metadata.json
 * (parsed, or an error) and its chapter.html (read, or an error). Returns
 * [] if `rootDir` does not exist (nothing to check yet).
 *
 * @param {string} rootDir
 * @returns {Array<{dirId: string, dir: string, metadata: object|null, metadataError: string|null, html: string|null, htmlError: string|null}>}
 */
function loadChaptersRoot(rootDir) {
  if (!fs.existsSync(rootDir)) return [];

  return fs
    .readdirSync(rootDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((dirId) => {
      const dir = path.join(rootDir, dirId);

      let metadata = null;
      let metadataError = null;
      try {
        metadata = JSON.parse(fs.readFileSync(path.join(dir, 'metadata.json'), 'utf8'));
      } catch (err) {
        metadataError = err.message;
      }

      let html = null;
      let htmlError = null;
      try {
        html = fs.readFileSync(path.join(dir, 'chapter.html'), 'utf8');
      } catch (err) {
        htmlError = err.message;
      }

      return { dirId, dir, metadata, metadataError, html, htmlError };
    });
}

/**
 * Run every CONSTITUTION.md §3–§5 check against every chapter directly
 * inside `rootDir`, resolving provenance and dependency references against
 * the other chapters in the same root and against `sourcesFile`.
 *
 * @param {string} rootDir
 * @param {string} sourcesFile
 * @returns {Array<{id: string, dir: string, ok: boolean, errors: string[]}>}
 */
function validateChaptersRoot(rootDir, sourcesFile) {
  const entries = loadChaptersRoot(rootDir);

  const knownChapterIds = new Set(
    entries.map((entry) =>
      entry.metadata && isNonEmptyString(entry.metadata.id) ? entry.metadata.id : entry.dirId
    )
  );

  let registeredSourceIds = new Set();
  let registryError = null;
  try {
    registeredSourceIds = loadSourcesRegistry(sourcesFile);
  } catch (err) {
    registryError = err.message;
  }

  return entries.map((entry) => {
    const errors = [];
    const id = entry.metadata && isNonEmptyString(entry.metadata.id) ? entry.metadata.id : entry.dirId;

    if (entry.metadataError) errors.push(`metadata.json: ${entry.metadataError}`);
    if (entry.htmlError) errors.push(`chapter.html: ${entry.htmlError}`);
    if (registryError) errors.push(`sources registry (${sourcesFile}): ${registryError}`);

    if (!entry.metadataError) {
      const metadataResult = validateChapterMetadata(entry.metadata, { knownChapterIds, dirId: entry.dirId });
      errors.push(...metadataResult.errors);
    }

    if (!entry.htmlError) {
      const sectionResult = validateChapterSections(entry.html);
      errors.push(...sectionResult.errors);
    }

    if (!entry.metadataError && !entry.htmlError && !registryError) {
      errors.push(...validateProvenanceReferences(entry.metadata, entry.html, registeredSourceIds));
    }

    return { id, dir: entry.dir, ok: errors.length === 0, errors };
  });
}

module.exports = {
  SECTION_ORDER,
  LIFECYCLE_STATUSES,
  isNonEmptyString,
  stripHtmlComments,
  scanHtmlTags,
  validateChapterMetadata,
  extractSections,
  validateChapterSections,
  extractInlineSourceIds,
  validateProvenanceReferences,
  loadSourcesRegistry,
  loadChaptersRoot,
  validateChaptersRoot,
};
