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
 * Escape values inserted into double-quoted HTML attributes.
 *
 * @param {unknown} value
 * @returns {string}
 */
function escapeAttr(value) {
  return escapeText(value).replace(/"/g, '&quot;');
}

/**
 * Allow same-site paths or absolute http(s) URLs; block exotic schemes.
 *
 * @param {unknown} url
 * @returns {string}
 */
function sanitizeUrl(url) {
  const value = String(url ?? '').trim();
  if (!value) return '#';

  if (value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return value;
    }
  } catch (error) {
    return '#';
  }

  return '#';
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
  if (/^https?:\/\//i.test(path)) {
    const absolute = sanitizeUrl(path);
    return absolute === '#' ? '' : absolute;
  }

  const safeBase = sanitizeUrl(baseUrl);
  if (safeBase === '#') {
    return '';
  }

  return sanitizeUrl(`${safeBase}${path}`);
}

module.exports = {
  buildImageSrc,
  decodeHtmlEntities,
  escapeAttr,
  escapeText,
  isSafeImagePath,
  sanitizeUrl,
};
