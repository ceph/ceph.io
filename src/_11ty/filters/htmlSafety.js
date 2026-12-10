const DEFAULT_SITE_ORIGIN = 'https://ceph.io';

/**
 * @returns {string}
 */
function getSiteOrigin() {
  if (typeof globalThis !== 'undefined' && globalThis.location?.origin) {
    return globalThis.location.origin;
  }

  return DEFAULT_SITE_ORIGIN;
}

/**
 * Decode common HTML character references so values can be escaped once.
 *
 * @param {unknown} text
 * @returns {string}
 */
function decodeHtmlEntities(text) {
  const named = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: '\u00a0',
  };

  return String(text ?? '').replace(
    /&(#(?:x[0-9a-f]+|\d+)|[a-z]+);/gi,
    (match, entity) => {
      if (entity[0] === '#') {
        const isHex = entity[1].toLowerCase() === 'x';
        const code = parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }

      const key = entity.toLowerCase();
      return Object.prototype.hasOwnProperty.call(named, key)
        ? named[key]
        : match;
    }
  );
}

/**
 * Escape text inserted into HTML text nodes.
 *
 * @param {unknown} value
 * @returns {string}
 */
function escapeText(value) {
  return decodeHtmlEntities(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Escape a value for display without decoding HTML entities first.
 *
 * @param {unknown} value
 * @returns {string}
 */
function escapeTextLiteral(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Escape values inserted into double-quoted HTML attributes.
 *
 * @param {unknown} value
 * @returns {string}
 */
function escapeAttr(value) {
  return escapeText(value).replace(/"/g, '&quot;');
}

/**
 * @param {unknown} url
 * @returns {string | null}
 */
function normalizeUrlInput(url) {
  const decoded = decodeHtmlEntities(String(url ?? ''));
  if (/[\u0000-\u001F\u007F-\u009F]/.test(decoded)) {
    return null;
  }

  const value = decoded.trim();
  if (!value || value === '#') {
    return value === '#' ? '#' : null;
  }

  return value;
}

/**
 * @param {URL} parsed
 * @returns {string}
 */
function formatSameOriginUrl(parsed) {
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

/**
 * Allow same-origin paths or absolute same-origin http(s) URLs.
 *
 * @param {unknown} url
 * @param {string} [siteOrigin]
 * @returns {string}
 */
function sanitizeUrl(url, siteOrigin = getSiteOrigin()) {
  const value = normalizeUrlInput(url);
  if (value === null) {
    return '#';
  }

  if (value === '#') {
    return '#';
  }

  try {
    const resolved = new URL(value, siteOrigin);
    const allowedOrigin = new URL(siteOrigin).origin;

    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return '#';
    }

    if (resolved.origin !== allowedOrigin) {
      return '#';
    }

    return formatSameOriginUrl(resolved);
  } catch (error) {
    return '#';
  }
}

/**
 * Reject image path segments that could break out of attributes.
 *
 * @param {unknown} image
 * @returns {boolean}
 */
function isSafeImagePath(image) {
  const value = String(image ?? '').trim();
  if (!value) return false;

  return !/[\s"'<>]/.test(value) && !/^javascript:/i.test(value);
}

/**
 * @param {string} baseUrl
 * @param {string} image
 * @returns {string}
 */
function buildImageSrc(baseUrl, image) {
  if (!isSafeImagePath(image)) {
    return '';
  }

  const path = String(image).trim();
  const siteOrigin = getSiteOrigin();

  if (/^https?:\/\//i.test(path)) {
    const absolute = sanitizeUrl(path, siteOrigin);
    return absolute === '#' ? '' : absolute;
  }

  const safeBase = sanitizeUrl(baseUrl, siteOrigin);
  if (safeBase === '#') {
    return '';
  }

  try {
    const resolved = new URL(path, new URL(safeBase, siteOrigin));
    const sanitized = sanitizeUrl(resolved.href, siteOrigin);
    return sanitized === '#' ? '' : sanitized;
  } catch (error) {
    return '';
  }
}

module.exports = {
  buildImageSrc,
  decodeHtmlEntities,
  escapeAttr,
  escapeText,
  escapeTextLiteral,
  getSiteOrigin,
  isSafeImagePath,
  sanitizeUrl,
};
