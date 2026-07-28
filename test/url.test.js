import { describe, it, expect } from 'vitest';
import { normalizeUrl, urlToSlug } from '../src/utils/url.js';

describe('URL Utils', () => {
  it('should normalize URLs missing protocol', () => {
    const norm = normalizeUrl('example.com');
    expect(norm.href).toBe('https://example.com/');
  });

  it('should preserve existing https protocol', () => {
    const norm = normalizeUrl('https://stripe.com/pricing');
    expect(norm.href).toBe('https://stripe.com/pricing');
  });

  it('should throw friendly error for invalid domain', () => {
    expect(() => normalizeUrl('invalid-url-string')).toThrow(/does not look like a valid website URL/);
  });

  it('should convert URL to clean directory slug', () => {
    expect(urlToSlug('https://www.github.com')).toBe('github-com');
    expect(urlToSlug('https://stripe.com/docs/api')).toBe('stripe-com-docs-api');
  });
});
