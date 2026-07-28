/**
 * Clean up font family string (e.g. '"Inter", system-ui, -apple-system, sans-serif' -> 'Inter, sans-serif')
 */
export function cleanFontFamily(fontFamilyStr) {
  if (!fontFamilyStr) return 'sans-serif';
  
  // Split by comma, remove quotes, remove generic system fallbacks if primary font exists
  const families = fontFamilyStr
    .split(',')
    .map(f => f.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);

  if (families.length === 0) return 'sans-serif';

  // Return primary font and fallback if present
  const primary = families[0];
  const genericFallback = families.find(f => ['sans-serif', 'serif', 'monospace', 'cursive', 'system-ui'].includes(f.toLowerCase())) || '';
  
  if (genericFallback && genericFallback.toLowerCase() !== primary.toLowerCase()) {
    return `${primary}, ${genericFallback}`;
  }
  return primary;
}

/**
 * Normalizes line height value (e.g., "24px" for a 16px font -> "1.5")
 */
export function normalizeLineHeight(lineHeight, fontSize) {
  if (!lineHeight || lineHeight === 'normal') return '1.4';

  const fontPx = parseFloat(fontSize) || 16;
  if (lineHeight.endsWith('px')) {
    const lhPx = parseFloat(lineHeight);
    return (lhPx / fontPx).toFixed(2);
  }
  
  const num = parseFloat(lineHeight);
  return isNaN(num) ? '1.4' : num.toFixed(2);
}

/**
 * Process typography entries collected from DOM into a clean scale.
 */
export function processTypography(typographyEntries = {}) {
  const fontFamiliesSet = new Set();
  
  const processEntry = (entry) => {
    if (!entry) return null;
    const font = cleanFontFamily(entry.fontFamily);
    fontFamiliesSet.add(entry.fontFamily ? entry.fontFamily.split(',')[0].replace(/['"]/g, '').trim() : 'sans-serif');
    
    return {
      fontFamily: font,
      fontWeight: entry.fontWeight || '400',
      fontSize: entry.fontSize || '16px',
      lineHeight: normalizeLineHeight(entry.lineHeight, entry.fontSize),
      letterSpacing: entry.letterSpacing !== 'normal' ? entry.letterSpacing : '0px'
    };
  };

  const headings = {};
  for (let i = 1; i <= 6; i++) {
    const key = `h${i}`;
    if (typographyEntries[key]) {
      headings[key] = processEntry(typographyEntries[key]);
    }
  }

  const body = processEntry(typographyEntries.body) || {
    fontFamily: 'system-ui, sans-serif',
    fontWeight: '400',
    fontSize: '16px',
    lineHeight: '1.5',
    letterSpacing: '0px'
  };

  const caption = processEntry(typographyEntries.caption) || {
    fontFamily: body.fontFamily,
    fontWeight: '400',
    fontSize: '12px',
    lineHeight: '1.4',
    letterSpacing: '0px'
  };

  return {
    families: Array.from(fontFamiliesSet),
    headings,
    body,
    caption
  };
}
