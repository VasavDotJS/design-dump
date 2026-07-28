/**
 * Formats extracted design data into a machine-readable JSON structure.
 */
export function buildDesignTokensJson({
  url,
  colors,
  typography,
  spacing,
  layout,
  components,
  assets,
  aiContext,
  extractedAt = new Date().toISOString()
}) {
  return {
    meta: {
      sourceUrl: url,
      extractedAt,
      generator: 'designdump'
    },
    aiDesignCharacteristics: aiContext ? aiContext.characteristics : null,
    cssVariables: aiContext ? aiContext.cssVariables : null,
    tailwindConfigSnippet: aiContext ? aiContext.tailwindSnippet : null,
    colors: {
      palette: {
        primary: colors.palette.primary.map(c => ({ hex: c.hex, rgb: c.rgb, name: c.name })),
        secondary: colors.palette.secondary.map(c => ({ hex: c.hex, rgb: c.rgb, name: c.name })),
        neutral: colors.palette.neutral.slice(0, 8).map(c => ({ hex: c.hex, rgb: c.rgb, name: c.name })),
        semantic: colors.palette.semantic.map(c => ({ hex: c.hex, rgb: c.rgb, name: c.name }))
      },
      allObserved: colors.all.slice(0, 20).map(c => ({ hex: c.hex, rgb: c.rgb, name: c.name, roles: c.roles }))
    },
    typography: {
      families: typography.families,
      scale: {
        headings: typography.headings,
        body: typography.body,
        caption: typography.caption
      }
    },
    spacing: {
      scale: spacing.scale,
      detectedRaw: spacing.rawScale.slice(0, 12)
    },
    layout: {
      maxContentWidth: layout.maxContentWidth,
      breakpoints: ['375px', '768px', '1440px']
    },
    components: {
      button: components.button || null,
      input: components.input || null,
      card: components.card || null
    },
    assets: {
      logo: assets.logoUrl || null,
      favicon: assets.faviconUrl || null
    }
  };
}
