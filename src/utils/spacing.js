/**
 * Normalizes and processes raw spacing values into a structured spacing scale.
 * @param {number[]|string[]} rawValues - Array of px values or string values (e.g. "16px")
 * @returns {object}
 */
export function processSpacing(rawValues = []) {
  const counts = new Map();

  for (const raw of rawValues) {
    let num = typeof raw === 'number' ? raw : parseFloat(raw);
    if (isNaN(num) || num <= 0 || num > 300) continue;

    // Round to nearest integer
    num = Math.round(num);
    // Ignore odd single pixel numbers like 1px, 2px unless very common, but keep standard scale multiples
    counts.set(num, (counts.get(num) || 0) + 1);
  }

  // Sort values by numeric value
  const sortedScale = Array.from(counts.entries())
    .map(([px, count]) => ({ px, count }))
    .sort((a, b) => a.px - b.px);

  // Common baseline spacing steps (4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 128)
  const commonSteps = [4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 128];
  const detectedCommon = sortedScale.filter(item => commonSteps.includes(item.px));

  const scale = (detectedCommon.length >= 3 ? detectedCommon : sortedScale)
    .slice(0, 10)
    .map(item => `${item.px}px`);

  return {
    rawScale: sortedScale.map(item => `${item.px}px`),
    scale: scale.length > 0 ? scale : ['4px', '8px', '16px', '24px', '32px', '48px', '64px'],
    frequencies: sortedScale
  };
}
