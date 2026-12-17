/**
 * Formats a numeric price in Nigerian Naira (₦).
 * Falls back to ₦0 when the input is missing or non-numeric.
 * @param {number|string|null|undefined} value
 * @returns {string}
 */
export function formatNaira(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return '₦0';
  }

  return `₦${numericValue.toLocaleString('en-NG', {
    maximumFractionDigits: 0,
  })}`;
}

/**
 * Extracts all non-empty image URLs from a property's images array.
 * @param {unknown} images
 * @returns {string[]}
 */
export function getValidImageUrls(images) {
  if (!Array.isArray(images)) {
    return [];
  }

  return images
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim());
}

/**
 * Extracts the first valid image URL from a property's images array.
 * @param {unknown} images
 * @returns {string|null}
 */
export function getPrimaryImageUrl(images) {
  return getValidImageUrls(images)[0] ?? null;
}
