import { describe, it, expect } from 'vitest';
import { cleanFontFamily, normalizeLineHeight, processTypography } from '../src/utils/typography.js';

describe('Typography Utils', () => {
  it('should clean font family strings', () => {
    expect(cleanFontFamily('"Inter", system-ui, sans-serif')).toBe('Inter, system-ui');
    expect(cleanFontFamily('Roboto, Arial')).toBe('Roboto');
  });

  it('should normalize pixel line heights relative to font size', () => {
    expect(normalizeLineHeight('24px', '16px')).toBe('1.50');
    expect(normalizeLineHeight('1.4', '16px')).toBe('1.40');
  });

  it('should process typography headings and body text into scale', () => {
    const raw = {
      h1: { fontFamily: 'Inter', fontWeight: '700', fontSize: '32px', lineHeight: '38.4px' },
      body: { fontFamily: 'Inter', fontWeight: '400', fontSize: '16px', lineHeight: '24px' }
    };

    const res = processTypography(raw);
    expect(res.families).toContain('Inter');
    expect(res.headings.h1.fontSize).toBe('32px');
    expect(res.body.fontSize).toBe('16px');
  });
});
