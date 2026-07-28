import { URL } from 'node:url';

/**
 * Normalizes input string to a valid URL object.
 * Adds 'https://' if protocol is missing.
 * @param {string} input 
 * @returns {URL}
 */
export function normalizeUrl(input) {
  if (!input || typeof input !== 'string') {
    throw new Error('Please provide a valid website URL.');
  }

  let trimmed = input.trim();
  if (!/^(https?|file):\/\//i.test(trimmed)) {
    trimmed = 'https://' + trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'file:' && (!parsed.hostname || !parsed.hostname.includes('.'))) {
      throw new Error(`"${input}" does not look like a valid website URL (missing domain name).`);
    }
    return parsed;
  } catch (err) {
    if (err.message.includes('does not look like')) {
      throw err;
    }
    throw new Error(`"${input}" is not a valid URL. Example of a valid URL: https://example.com`);
  }
}

/**
 * Generates a clean directory slug from a URL.
 * e.g., "https://www.stripe.com/pricing" -> "stripe-com-pricing"
 * @param {URL|string} urlObj 
 * @returns {string}
 */
export function urlToSlug(urlInput) {
  const urlObj = typeof urlInput === 'string' ? normalizeUrl(urlInput) : urlInput;
  let host = urlObj.hostname.replace(/^www\./i, '');
  let path = urlObj.pathname.replace(/\/+$/, '');
  
  if (urlObj.protocol === 'file:') {
    host = 'local-file';
  }

  let combined = host + path;
  let slug = combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'website';
}
