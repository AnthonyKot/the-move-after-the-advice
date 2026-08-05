'use strict';

/**
 * Source record schema validator.
 *
 * Implements the "provenance reference checks" gate named by
 * EPIC-01-FOUNDATIONS.md Task #6 / FR-9, at the level of the sources
 * registry itself: POLICIES.md §8's source record schema, and §9's
 * third-party dataset attribution requirements. This is distinct from
 * tools/chapter-structure.js's provenance-*reference* resolution (does a
 * chapter's `src-...` id resolve to *some* record in the registry?) — this
 * module checks that every record a chapter could point to is itself a
 * complete, well-formed source, so a dangling reference can never be
 * "fixed" by adding a registry entry that itself violates POLICIES.md.
 *
 * Kept intentionally mechanical: it checks field presence, format, and the
 * conditional-requirement rules POLICIES.md §8 states in prose ("required
 * for dataset/instructional", "required whenever licence is a named public
 * licence", etc.) — never the truth of a source's content.
 */

const fs = require('fs');

const SOURCE_ID_PATTERN = /^src-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SHA256_PATTERN = /^[0-9a-f]{64}$/i;

const VALID_KINDS = ['game', 'dataset', 'instructional', 'constructed', 'derived'];

// Licence values POLICIES.md §8 implies need no separate licence_url (they
// are not a named public licence a reader could look up).
const LICENCES_WITHOUT_URL = new Set(['owner-supplied', 'constructed-no-licence-needed']);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * Validate one source record against POLICIES.md §8 (schema) and §9
 * (third-party dataset attribution).
 *
 * @param {unknown} record
 * @returns {{id: string, ok: boolean, errors: string[]}}
 */
function validateSourceRecord(record) {
  const errors = [];
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return { id: '(not an object)', ok: false, errors: ['source record must be a JSON object'] };
  }

  const id = isNonEmptyString(record.id) ? record.id : '(missing id)';

  if (!isNonEmptyString(record.id)) {
    errors.push('"id" is required and must be a non-empty string');
  } else if (!SOURCE_ID_PATTERN.test(record.id)) {
    errors.push(`"id" ${JSON.stringify(record.id)} must match ${SOURCE_ID_PATTERN} (e.g. "src-durge2025-000412")`);
  }

  if (!isNonEmptyString(record.kind)) {
    errors.push('"kind" is required and must be a non-empty string');
  } else if (!VALID_KINDS.includes(record.kind)) {
    errors.push(`"kind" ${JSON.stringify(record.kind)} must be one of ${VALID_KINDS.join(', ')}`);
  }

  if (!isNonEmptyString(record.title)) {
    errors.push('"title" is required and must be a non-empty string');
  }

  if (['dataset', 'instructional'].includes(record.kind) && !isNonEmptyString(record.authors)) {
    errors.push(`"authors" is required when "kind" is ${JSON.stringify(record.kind)}`);
  }

  if (!isNonEmptyString(record.licence)) {
    errors.push('"licence" is required and must be a non-empty string');
  } else if (!LICENCES_WITHOUT_URL.has(record.licence) && !isNonEmptyString(record.licence_url)) {
    errors.push(`"licence_url" is required because "licence" (${JSON.stringify(record.licence)}) is a named public licence`);
  }

  if (!isNonEmptyString(record.retrieved_date)) {
    errors.push('"retrieved_date" is required and must be a non-empty string');
  } else if (!ISO_DATE_PATTERN.test(record.retrieved_date)) {
    errors.push(`"retrieved_date" ${JSON.stringify(record.retrieved_date)} must be an ISO date (YYYY-MM-DD)`);
  }

  if (record.sha256 !== undefined && !SHA256_PATTERN.test(String(record.sha256))) {
    errors.push(`"sha256" ${JSON.stringify(record.sha256)} must be a 64-character hex digest`);
  }

  if (record.kind === 'derived' && !isNonEmptyString(record.transformation)) {
    errors.push('"transformation" is required when "kind" is "derived"');
  }

  if (['game', 'dataset'].includes(record.kind) && typeof record.anonymised !== 'boolean') {
    errors.push(`"anonymised" (true/false) is required when "kind" is ${JSON.stringify(record.kind)}`);
  }

  // POLICIES.md §9: a third-party dataset (recognised here as any "dataset"
  // record that names a DOI) must additionally carry a version and the
  // acquired file's sha256, on top of the general dataset rules above.
  if (record.kind === 'dataset' && isNonEmptyString(record.doi)) {
    if (!isNonEmptyString(record.version)) {
      errors.push('"version" is required for a third-party dataset with a "doi" (POLICIES.md §9)');
    }
    if (!isNonEmptyString(record.sha256)) {
      errors.push('"sha256" is required for a third-party dataset with a "doi" (POLICIES.md §9)');
    }
  }

  return { id, ok: errors.length === 0, errors };
}

/**
 * Validate every record in a sources.json registry file: each record's own
 * schema (validateSourceRecord), plus no two records sharing an "id".
 *
 * @param {string} sourcesFile
 * @returns {Array<{id: string, ok: boolean, errors: string[]}>}
 */
function validateSourcesRegistry(sourcesFile) {
  if (!fs.existsSync(sourcesFile)) return [];
  const raw = JSON.parse(fs.readFileSync(sourcesFile, 'utf8'));
  if (!Array.isArray(raw)) {
    throw new Error(`${sourcesFile} must contain a top-level JSON array`);
  }

  const seenIds = new Map(); // id -> count
  for (const record of raw) {
    const id = record && typeof record === 'object' ? record.id : undefined;
    if (typeof id === 'string') seenIds.set(id, (seenIds.get(id) || 0) + 1);
  }

  return raw.map((record) => {
    const result = validateSourceRecord(record);
    if (typeof record.id === 'string' && seenIds.get(record.id) > 1) {
      result.ok = false;
      result.errors.push(`"id" ${JSON.stringify(record.id)} is used by more than one record in this registry`);
    }
    return result;
  });
}

module.exports = { SOURCE_ID_PATTERN, VALID_KINDS, validateSourceRecord, validateSourcesRegistry };
