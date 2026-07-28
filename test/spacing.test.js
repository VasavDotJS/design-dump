import { describe, it, expect } from 'vitest';
import { processSpacing } from '../src/utils/spacing.js';

describe('Spacing Utils', () => {
  it('should process observed px values into clean spacing scale', () => {
    const raw = [4, 8, 8, 12, 16, 16, 16, 24, 32, 48, 64];
    const res = processSpacing(raw);

    expect(res.scale).toContain('8px');
    expect(res.scale).toContain('16px');
    expect(res.scale).toContain('24px');
  });
});
