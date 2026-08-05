'use strict';

/**
 * Shared, dependency-free HTML tokenizer and small utilities.
 *
 * tools/chapter-structure.js originally defined a narrow tag scanner for its
 * own purposes and documented that "Task #6 owns whole-document HTML
 * validity" (see EPIC-01-FOUNDATIONS.md, Task 6: "Canonical verification
 * entry point"). This module is that shared foundation: `stripHtmlComments`
 * and `scanHtmlTags` are extracted here, unchanged in behaviour, so both the
 * book-constitution checker and the new whole-document checks
 * (checks/html-links.js, checks/metadata.js, checks/accessibility.js) parse
 * HTML exactly the same way and can never disagree about what a tag is.
 *
 * This remains a narrow tokenizer, not a spec-compliant HTML parser: it does
 * not do implicit tag closing (e.g. `<p>` auto-closing on a following
 * `<p>`), does not build a DOM, and has no network dependency. It is
 * sufficient for the generated, hand-authored-by-tooling HTML this
 * repository produces, and for proving the negative controls in
 * data/fixtures/html/bad/ fail deterministically.
 */

// ---------------------------------------------------------------------------
// Comment stripping
// ---------------------------------------------------------------------------

/**
 * Strip HTML comments before scanning for tags/markers, so a documentation
 * comment that happens to mention markup cannot be mistaken for live
 * structure in either direction.
 *
 * @param {string} html
 * @returns {string}
 */
function stripHtmlComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

// ---------------------------------------------------------------------------
// Tag scanning
// ---------------------------------------------------------------------------

/**
 * Read actual HTML start/end tags without treating tag-shaped text inside
 * comments, script/style raw text, or template content as live structure.
 *
 * Attribute names and tag names are case-insensitive per HTML, and quoted
 * (single or double) and unquoted attribute values are supported.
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
      errors.push('unterminated closing tag');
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
      // Emit the opening tag itself (its attributes, e.g. <script src="...">,
      // are meaningful to callers like tools/html-links.js) but treat it as
      // self-closing for balance-checking purposes: its raw text content is
      // deliberately not tokenized, so there is no real closing </script>/
      // </style> token for checkTagBalance to match against.
      if (templateDepth === 0) tokens.push({ ...token, selfClosing: true });
      cursor = skipRawElement(name, cursor);
      continue;
    }

    if (templateDepth === 0) tokens.push(token);
  }

  if (templateDepth > 0) errors.push('<template> is missing its closing </template> tag');
  return { tokens, errors };
}

// ---------------------------------------------------------------------------
// Whole-document helpers built on top of scanHtmlTags
// ---------------------------------------------------------------------------

/**
 * HTML elements that never require (and, for void elements, cannot have) a
 * closing tag. Used by checkTagBalance so `<meta>`/`<link>`/`<input>`/etc.
 * written without a trailing `/>` are not treated as unclosed.
 */
const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

/**
 * Verify that every non-void opening tag has a matching closing tag in the
 * right order (a real stack-based balance check, not just "same count").
 *
 * @param {Array<{name: string, closing: boolean, selfClosing: boolean}>} tokens
 * @returns {string[]} human-readable errors; empty if balanced
 */
function checkTagBalance(tokens) {
  const errors = [];
  const stack = [];

  for (const token of tokens) {
    if (VOID_ELEMENTS.has(token.name) || token.selfClosing) continue;

    if (!token.closing) {
      stack.push(token.name);
      continue;
    }

    if (stack.length === 0) {
      errors.push(`unexpected closing tag </${token.name}> with no matching open tag`);
      continue;
    }

    if (stack[stack.length - 1] === token.name) {
      stack.pop();
      continue;
    }

    // Allow closing an ancestor even if intervening tags were left open by
    // a permissive-but-sloppy document, but always report it.
    const ancestorIndex = stack.lastIndexOf(token.name);
    if (ancestorIndex === -1) {
      errors.push(`unexpected closing tag </${token.name}> with no matching open tag`);
      continue;
    }
    const unclosed = stack.slice(ancestorIndex + 1);
    errors.push(
      `</${token.name}> closed while ${unclosed.map((n) => `<${n}>`).join(', ')} still open`
    );
    stack.length = ancestorIndex;
  }

  if (stack.length > 0) {
    errors.push(`unclosed tag(s): ${stack.map((n) => `<${n}>`).join(', ')}`);
  }

  return errors;
}

/**
 * Collect every `id` attribute value on opening/self-closing tags, mapped to
 * how many times it occurs — so callers can flag duplicate ids (invalid HTML
 * and an accessibility hazard for `for=`/`aria-labelledby`/fragment links).
 *
 * @param {Array<{closing: boolean, attributes: Map<string,string>}>} tokens
 * @returns {Map<string, number>}
 */
function collectIds(tokens) {
  const ids = new Map();
  for (const token of tokens) {
    if (token.closing) continue;
    const id = token.attributes.get('id');
    if (id) ids.set(id, (ids.get(id) || 0) + 1);
  }
  return ids;
}

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'",
  nbsp: ' ', mdash: '—', ndash: '–', rsquo: '’',
  lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…',
  rarr: '→',
};

/**
 * Reduce an HTML document to plain visible text: drop `<script>`/`<style>`
 * contents entirely, drop all tags, and decode the small set of named
 * entities this repository actually emits (see PIECE_NAMES/GLYPHS callers
 * and pageShell() in tools/build-site.js / tools/build-chapters.js).
 *
 * Used by checks/rating-promise.js, which must scan what a reader actually
 * sees, not raw markup.
 *
 * @param {string} html
 * @returns {string}
 */
function htmlToText(html) {
  const withoutRaw = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const withoutComments = stripHtmlComments(withoutRaw);
  const withoutTags = withoutComments.replace(/<[^>]*>/g, ' ');
  const decoded = withoutTags.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (match, code) => {
    if (code[0] === '#') {
      const codePoint = code[1] === 'x' || code[1] === 'X'
        ? parseInt(code.slice(2), 16)
        : parseInt(code.slice(1), 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match;
    }
    const key = code.toLowerCase();
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, key) ? NAMED_ENTITIES[key] : match;
  });
  return decoded.replace(/[ \t\f\v]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}

module.exports = {
  VOID_ELEMENTS,
  stripHtmlComments,
  scanHtmlTags,
  checkTagBalance,
  collectIds,
  htmlToText,
};
