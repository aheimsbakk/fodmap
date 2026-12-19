// escape.js — shared HTML escaping for the build renderers (RULES §17:
// one owner for logic that would otherwise be copy-pasted across the
// render modules).

/**
 * Escapes a string for safe inclusion as HTML text content.
 * @param {unknown} s
 * @returns {string}
 */
export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Escapes a string for safe inclusion as an HTML attribute value; esc()
 * alone is only safe for text content, so double quotes are escaped too.
 * @param {unknown} s
 * @returns {string}
 */
export function escAttr(s) {
  return esc(s).replace(/"/g, "&quot;");
}
