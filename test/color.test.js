import { describe, it, expect } from 'vitest';
import { normalizeColor, getFriendlyColorName, processColors } from '../src/utils/color.js';

describe('Color Utils', () => {
  it('should normalize RGB strings to Hex and RGB objects', () => {
    const res = normalizeColor('rgb(37, 99, 235)');
    expect(res.hex).toBe('#2563eb');
    expect(res.rgb).toBe('rgb(37, 99, 235)');
  });

  it('should ignore transparent colors', () => {
    expect(normalizeColor('transparent')).toBeNull();
    expect(normalizeColor('rgba(0, 0, 0, 0)')).toBeNull();
  });

  it('should generate friendly names for color codes', () => {
    expect(getFriendlyColorName('#ffffff')).toBe('Pure White / Off-White');
    expect(getFriendlyColorName('#000000')).toBe('Deep Black / Dark Gray');
    expect(getFriendlyColorName('#2563eb')).toBe('Vibrant Blue');
    expect(getFriendlyColorName('#16a34a')).toBe('Dark Green');
  });

  it('should group colors into primary, neutral, and semantic palettes', () => {
    const rawList = [
      { color: 'rgb(255, 255, 255)', role: 'background', count: 10 },
      { color: 'rgb(15, 23, 42)', role: 'text', count: 8 },
      { color: 'rgb(37, 99, 235)', role: 'accent', count: 5 },
      { color: 'rgb(220, 38, 38)', role: 'accent', count: 3 }
    ];

    const result = processColors(rawList);
    expect(result.all.length).toBeGreaterThan(0);
    expect(result.palette.primary.length).toBeGreaterThan(0);
    expect(result.palette.neutral.length).toBeGreaterThan(0);
  });
});
