import { colord, extend } from 'colord';
import namesPlugin from 'colord/plugins/names';
import a11yPlugin from 'colord/plugins/a11y';

extend([namesPlugin, a11yPlugin]);

/**
 * Normalizes raw color string (rgb, rgba, hex) into a standard color object.
 * Returns null if transparent or invalid.
 */
export function normalizeColor(rawColor) {
  if (!rawColor || rawColor === 'transparent' || rawColor === 'inherit' || rawColor === 'initial') {
    return null;
  }

  const c = colord(rawColor);
  if (!c.isValid()) return null;

  // Ignore fully transparent colors
  if (c.alpha() === 0) return null;

  const hex = c.toHex().toLowerCase();
  const rgb = c.toRgbString();
  const hsl = c.toHsl();

  return {
    hex,
    rgb,
    hsl,
    alpha: c.alpha(),
    isDark: c.isDark(),
    isLight: c.isLight()
  };
}

/**
 * Generates a human-friendly color description.
 */
export function getFriendlyColorName(hex) {
  const c = colord(hex);
  if (!c.isValid()) return hex;

  const { h, s, l } = c.toHsl();

  // Grays/Neutrals
  if (s < 12) {
    if (l > 95) return 'Pure White / Off-White';
    if (l > 80) return 'Very Light Gray';
    if (l > 60) return 'Light Gray';
    if (l > 40) return 'Medium Gray';
    if (l > 20) return 'Dark Slate / Charcoal';
    return 'Deep Black / Dark Gray';
  }

  // Color hues
  let hueName = '';
  if (h >= 345 || h < 15) hueName = 'Red';
  else if (h >= 15 && h < 45) hueName = 'Orange';
  else if (h >= 45 && h < 70) hueName = 'Yellow';
  else if (h >= 70 && h < 165) hueName = 'Green';
  else if (h >= 165 && h < 200) hueName = 'Teal / Cyan';
  else if (h >= 200 && h < 260) hueName = 'Blue';
  else if (h >= 260 && h < 310) hueName = 'Purple / Violet';
  else if (h >= 310 && h < 345) hueName = 'Pink / Magenta';

  let tone = '';
  if (l > 85) tone = 'Very Light ';
  else if (l > 70) tone = 'Light ';
  else if (l < 25) tone = 'Very Dark ';
  else if (l < 40) tone = 'Dark ';
  else if (s > 75) tone = 'Vibrant ';

  return `${tone}${hueName}`.trim();
}

/**
 * Process a set of collected raw colors and group them into a structured palette.
 */
export function processColors(rawColorsList = []) {
  const frequencyMap = new Map();

  for (const item of rawColorsList) {
    const norm = normalizeColor(item.color || item);
    if (!norm) continue;

    const existing = frequencyMap.get(norm.hex) || {
      hex: norm.hex,
      rgb: norm.rgb,
      hsl: norm.hsl,
      count: 0,
      roles: new Set()
    };

    existing.count += item.count || 1;
    if (item.role) existing.roles.add(item.role);
    frequencyMap.set(norm.hex, existing);
  }

  const allColors = Array.from(frequencyMap.values())
    .map(c => ({
      hex: c.hex,
      rgb: c.rgb,
      name: getFriendlyColorName(c.hex),
      count: c.count,
      roles: Array.from(c.roles),
      hsl: c.hsl
    }))
    .sort((a, b) => b.count - a.count);

  const neutrals = [];
  const vibrant = [];
  const semantic = [];

  for (const col of allColors) {
    const { h, s, l } = col.hsl;

    // Check semantic greens, reds, yellows/oranges, blues
    if (s > 40) {
      if ((h >= 345 || h < 15) && col.roles.includes('text') === false) {
        // Red (Error / Alert)
      }
    }

    if (s < 15 || l > 92 || l < 10) {
      neutrals.push(col);
    } else {
      vibrant.push(col);
    }
  }

  // Detect semantic candidates
  const isRed = (c) => (c.hsl.h >= 345 || c.hsl.h < 20) && c.hsl.s > 40;
  const isGreen = (c) => c.hsl.h >= 80 && c.hsl.h < 160 && c.hsl.s > 35;
  const isYellow = (c) => c.hsl.h >= 20 && c.hsl.h < 75 && c.hsl.s > 50;
  const isBlue = (c) => c.hsl.h >= 190 && c.hsl.h < 250 && c.hsl.s > 40;

  const detectedSemantic = {};
  for (const col of vibrant) {
    if (!detectedSemantic.error && isRed(col)) detectedSemantic.error = col;
    if (!detectedSemantic.success && isGreen(col)) detectedSemantic.success = col;
    if (!detectedSemantic.warning && isYellow(col)) detectedSemantic.warning = col;
    if (!detectedSemantic.info && isBlue(col)) detectedSemantic.info = col;
  }

  const primary = vibrant.slice(0, 2);
  const secondary = vibrant.slice(2, 6);

  return {
    all: allColors,
    palette: {
      primary,
      secondary,
      neutral: neutrals,
      semantic: Object.values(detectedSemantic)
    }
  };
}
