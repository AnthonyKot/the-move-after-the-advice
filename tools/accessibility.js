'use strict';

/**
 * Accessibility semantics checker.
 *
 * Implements the "accessibility semantics checks" gate named by
 * EPIC-01-FOUNDATIONS.md Task #6 / FR-9, and mechanically checks part of
 * NFR-2 ("keyboard-operable, expose visible focus, provide a text
 * equivalent"). This proves only narrow, explicit structural properties —
 * see about.html's "What is verified mechanically, and what is not": it
 * cannot prove a page is actually usable with a screen reader, only that
 * these specific, checkable hazards are absent.
 *
 * For every *.html file under a root directory (default: site/), checks:
 *
 *   - every `<nav>` has a non-empty accessible-name attribute
 *     (`aria-label`, or `aria-labelledby` resolving to existing ids);
 *   - every form control (`<input>` other than hidden/submit/button/
 *     reset/image, `<textarea>`, `<select>`) has an accessible name: a
 *     `<label for="...">` referencing its id, an ancestor `<label>`
 *     (implicit labelling), a non-empty `aria-label`, or an
 *     `aria-labelledby` list resolving to existing ids;
 *   - every `<img>` has an `alt` attribute (`alt=""` is fine for decorative
 *     images — the point is that it must be an explicit decision, not an
 *     omission);
 *   - heading levels never skip (e.g. `<h1>` directly to `<h3>`);
 *   - no interactive/focusable element (`<a>` with an `href`, `<button>`,
 *     `<input>`, `<textarea>`, `<select>`, non-negative `tabindex`, or
 *     `contenteditable`) has `aria-hidden="true"` itself or sits inside such
 *     a subtree, which would hide it from assistive technology while leaving
 *     it reachable by keyboard/mouse.
 */

const fs = require('fs');
const path = require('path');
const { scanHtmlTags, VOID_ELEMENTS } = require('./html-parser');
const { findHtmlFiles } = require('./html-links');

const REPO_ROOT = path.join(__dirname, '..');

function relPath(p) {
  return path.relative(REPO_ROOT, p);
}

function checkNavLabels(tokens) {
  const errors = [];
  const ids = new Set(
    tokens
      .filter((t) => !t.closing && t.attributes.has('id'))
      .map((t) => t.attributes.get('id'))
      .filter(Boolean)
  );
  for (const t of tokens) {
    if (t.closing || t.name !== 'nav') continue;
    const ariaLabel = (t.attributes.get('aria-label') || '').trim();
    const labelledBy = (t.attributes.get('aria-labelledby') || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const labelledByResolves = labelledBy.length > 0 && labelledBy.every((id) => ids.has(id));
    if (!ariaLabel && !labelledByResolves) {
      errors.push('<nav> is missing an "aria-label" or "aria-labelledby"');
    }
  }
  return errors;
}

const CONTROL_TAGS = new Set(['input', 'textarea', 'select']);
const NON_LABELLABLE_INPUT_TYPES = new Set(['hidden', 'submit', 'button', 'reset', 'image']);

function checkFormLabels(tokens) {
  const errors = [];
  const ids = new Set(
    tokens
      .filter((t) => !t.closing && t.attributes.has('id'))
      .map((t) => t.attributes.get('id'))
      .filter(Boolean)
  );
  const labelForIds = new Set();
  for (const t of tokens) {
    if (!t.closing && t.name === 'label' && t.attributes.has('for')) {
      labelForIds.add(t.attributes.get('for'));
    }
  }

  const openStack = [];
  for (const t of tokens) {
    if (t.closing) {
      const idx = openStack.lastIndexOf(t.name);
      if (idx !== -1) openStack.length = idx;
      continue;
    }

    if (CONTROL_TAGS.has(t.name)) {
      const type = (t.attributes.get('type') || 'text').toLowerCase();
      const exempt = t.name === 'input' && NON_LABELLABLE_INPUT_TYPES.has(type);
      if (!exempt) {
        const id = t.attributes.get('id');
        const ariaLabel = (t.attributes.get('aria-label') || '').trim();
        const labelledBy = (t.attributes.get('aria-labelledby') || '')
          .trim()
          .split(/\s+/)
          .filter(Boolean);
        const hasAria = Boolean(ariaLabel) || (
          labelledBy.length > 0 && labelledBy.every((labelId) => ids.has(labelId))
        );
        const labelledByFor = Boolean(id) && labelForIds.has(id);
        const insideLabel = openStack.includes('label');
        if (!hasAria && !labelledByFor && !insideLabel) {
          errors.push(
            `<${t.name}${id ? ` id="${id}"` : ''}> has no associated <label for>, ancestor <label>, aria-label, or aria-labelledby`
          );
        }
      }
    }

    if (!t.selfClosing && !VOID_ELEMENTS.has(t.name)) openStack.push(t.name);
  }
  return errors;
}

function checkImageAlt(tokens) {
  const errors = [];
  for (const t of tokens) {
    if (t.closing || t.name !== 'img') continue;
    if (!t.attributes.has('alt')) {
      errors.push('<img> is missing an "alt" attribute (use alt="" for a purely decorative image)');
    }
  }
  return errors;
}

function checkHeadingOrder(tokens) {
  const errors = [];
  let lastLevel = 0;
  for (const t of tokens) {
    if (t.closing) continue;
    const match = /^h([1-6])$/.exec(t.name);
    if (!match) continue;
    const level = Number(match[1]);
    if (lastLevel > 0 && level > lastLevel + 1) {
      errors.push(`heading level skips from <h${lastLevel}> to <h${level}> (add the intermediate level(s))`);
    }
    lastLevel = level;
  }
  return errors;
}

const INTERACTIVE_TAGS = new Set(['button', 'input', 'textarea', 'select']);

function checkAriaHiddenFocusable(tokens) {
  const errors = [];
  const stack = []; // {name, hiddenTrue}
  let hiddenDepth = 0;

  for (const t of tokens) {
    if (t.closing) {
      const idx = stack.map((s) => s.name).lastIndexOf(t.name);
      if (idx !== -1) {
        for (let i = stack.length - 1; i >= idx; i -= 1) {
          if (stack[i].hiddenTrue) hiddenDepth -= 1;
        }
        stack.length = idx;
      }
      continue;
    }

    const tabIndex = t.attributes.get('tabindex');
    const hasFocusableTabIndex = tabIndex !== undefined && tabIndex.trim() !== '-1';
    const isContentEditable = t.attributes.has('contenteditable') &&
      (t.attributes.get('contenteditable') || '').toLowerCase() !== 'false';
    const isInteractive =
      (t.name === 'a' ? t.attributes.has('href') : INTERACTIVE_TAGS.has(t.name)) ||
      hasFocusableTabIndex ||
      isContentEditable;
    const isHiddenTrue = (t.attributes.get('aria-hidden') || '').toLowerCase() === 'true';
    if (isInteractive && (hiddenDepth > 0 || isHiddenTrue)) {
      errors.push(`<${t.name}> is focusable but sits inside an aria-hidden="true" region`);
    }

    if (!t.selfClosing && !VOID_ELEMENTS.has(t.name)) {
      stack.push({ name: t.name, hiddenTrue: isHiddenTrue });
      if (isHiddenTrue) hiddenDepth += 1;
    }
  }
  return errors;
}

/**
 * @param {string} html
 * @returns {string[]} errors; empty if the document has no detected hazard
 */
function validateAccessibility(html) {
  const { tokens } = scanHtmlTags(html);
  return [
    ...checkNavLabels(tokens),
    ...checkFormLabels(tokens),
    ...checkImageAlt(tokens),
    ...checkHeadingOrder(tokens),
    ...checkAriaHiddenFocusable(tokens),
  ];
}

/**
 * @param {string} rootDir
 * @returns {Array<{file: string, ok: boolean, errors: string[]}>}
 */
function validateAccessibilityDir(rootDir) {
  return findHtmlFiles(rootDir).map((file) => {
    const html = fs.readFileSync(file, 'utf8');
    const errors = validateAccessibility(html);
    return { file: relPath(file), ok: errors.length === 0, errors };
  });
}

module.exports = {
  checkNavLabels,
  checkFormLabels,
  checkImageAlt,
  checkHeadingOrder,
  checkAriaHiddenFocusable,
  validateAccessibility,
  validateAccessibilityDir,
};
