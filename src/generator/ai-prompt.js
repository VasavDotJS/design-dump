import { colord } from 'colord';

/**
 * Generates AI-optimized design characteristics & prompt context
 * that can be directly read by coding CLI models (Claude Code, Gemini, Cursor, Copilot, etc.).
 */
export function buildAiPromptContext({
  url,
  colors,
  typography,
  spacing,
  layout,
  components,
  assets
}) {
  const domain = new URL(url).hostname || 'Website';

  // 1. Infer Aesthetics & Characteristics
  const primaryBg = colors.palette.neutral[0]?.hex || '#ffffff';
  const isDarkMode = colord(primaryBg).isDark();
  const themeMode = isDarkMode ? 'Dark Mode' : 'Light Mode';

  const primaryAccent = colors.palette.primary[0] || colors.palette.secondary[0] || { hex: '#3b82f6', name: 'Blue' };
  
  let borderRadiusStyle = 'Standard Rounded (8px)';
  if (components.button?.borderRadius) {
    const r = parseFloat(components.button.borderRadius);
    if (r >= 20 || components.button.borderRadius.includes('9999px') || components.button.borderRadius.includes('50%')) {
      borderRadiusStyle = 'Pill / Full Rounded';
    } else if (r === 0) {
      borderRadiusStyle = 'Sharp / Rectangular (0px)';
    } else {
      borderRadiusStyle = `Rounded (${components.button.borderRadius})`;
    }
  }

  const primaryFont = typography.families[0] || 'system-ui, sans-serif';

  // 2. Generate CSS Custom Properties (:root)
  let cssVariables = `:root {\n`;
  cssVariables += `  /* Colors */\n`;
  if (colors.palette.primary[0]) cssVariables += `  --color-primary: ${colors.palette.primary[0].hex};\n`;
  if (colors.palette.primary[1]) cssVariables += `  --color-primary-hover: ${colors.palette.primary[1].hex};\n`;
  if (colors.palette.secondary[0]) cssVariables += `  --color-accent: ${colors.palette.secondary[0].hex};\n`;
  
  const bgCol = colors.palette.neutral.find(c => colord(c.hex).isLight() !== isDarkMode) || colors.palette.neutral[0];
  const textCol = colors.palette.neutral.find(c => colord(c.hex).isDark() !== isDarkMode) || colors.palette.neutral[colors.palette.neutral.length - 1];
  
  if (bgCol) cssVariables += `  --color-bg: ${bgCol.hex};\n`;
  if (textCol) cssVariables += `  --color-text: ${textCol.hex};\n`;

  cssVariables += `\n  /* Typography */\n`;
  cssVariables += `  --font-main: '${primaryFont}', sans-serif;\n`;
  if (typography.headings.h1) cssVariables += `  --font-size-h1: ${typography.headings.h1.fontSize};\n`;
  if (typography.body) cssVariables += `  --font-size-body: ${typography.body.fontSize};\n`;

  cssVariables += `\n  /* Layout & Spacing */\n`;
  cssVariables += `  --container-max-width: ${layout.maxContentWidth};\n`;
  if (components.button?.borderRadius) cssVariables += `  --radius-button: ${components.button.borderRadius};\n`;
  if (components.card?.borderRadius) cssVariables += `  --radius-card: ${components.card.borderRadius};\n`;
  cssVariables += `}`;

  // 3. Generate Tailwind Config Extension Snippet
  let tailwindSnippet = `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n`;
  if (colors.palette.primary[0]) tailwindSnippet += `        primary: '${colors.palette.primary[0].hex}',\n`;
  if (colors.palette.secondary[0]) tailwindSnippet += `        accent: '${colors.palette.secondary[0].hex}',\n`;
  if (bgCol) tailwindSnippet += `        surface: '${bgCol.hex}',\n`;
  tailwindSnippet += `      },\n      fontFamily: {\n        sans: ['${primaryFont}', 'sans-serif'],\n      },\n      maxWidth: {\n        content: '${layout.maxContentWidth}',\n      }\n    }\n  }\n};`;

  // 4. Generate AI Prompt Document for CLI Models
  let promptDoc = `# 🤖 AI Coding Assistant Design Prompt — ${domain}\n\n`;
  promptDoc += `> Copy and paste this prompt into any AI coding CLI (Claude Code, Gemini, Cursor, Copilot, Antigravity) when asking it to build pages or components matching ${domain}.\n\n`;
  promptDoc += `---\n\n`;
  promptDoc += `## 📋 System Design Rules & Characteristics\n\n`;
  promptDoc += `- **Theme Mode:** ${themeMode}\n`;
  promptDoc += `- **Primary Brand Color:** \`${primaryAccent.hex}\` (${primaryAccent.name})\n`;
  promptDoc += `- **Primary Typography:** \`${primaryFont}\`\n`;
  promptDoc += `- **Corner Radius Style:** ${borderRadiusStyle}\n`;
  promptDoc += `- **Max Content Container Width:** \`${layout.maxContentWidth}\`\n\n`;

  promptDoc += `### 🎯 Instructions for AI Assistant\n`;
  promptDoc += `You are implementing web UI components matching the design system of **${domain}** (${url}).\n`;
  promptDoc += `When writing HTML, CSS, React, Vue, or Tailwind code for this application, strictly enforce these guidelines:\n\n`;
  promptDoc += `1. **Color Palette:**\n`;
  colors.palette.primary.forEach(c => { promptDoc += `   - Primary: \`${c.hex}\` (${c.name})\n`; });
  colors.palette.secondary.forEach(c => { promptDoc += `   - Accent: \`${c.hex}\` (${c.name})\n`; });
  colors.palette.neutral.slice(0, 4).forEach(c => { promptDoc += `   - Neutral: \`${c.hex}\` (${c.name})\n`; });
  promptDoc += `\n2. **Typography Hierarchy:**\n`;
  if (typography.headings.h1) promptDoc += `   - Headings (\`h1\`): \`${typography.headings.h1.fontSize}\` / weight \`${typography.headings.h1.fontWeight}\` / font \`${typography.headings.h1.fontFamily}\`\n`;
  if (typography.body) promptDoc += `   - Body (\`p\`): \`${typography.body.fontSize}\` / line-height \`${typography.body.lineHeight}\` / font \`${typography.body.fontFamily}\`\n`;
  promptDoc += `\n3. **Spacing Scale (Margins & Padding):**\n`;
  promptDoc += `   - Preferred spacing steps: ${spacing.scale.map(s => `\`${s}\``).join(', ')}\n`;
  promptDoc += `\n4. **Component Styling Specs:**\n`;
  if (components.button) {
    promptDoc += `   - Buttons: \`bg: ${components.button.backgroundColor}\`, \`text: ${components.button.color}\`, \`radius: ${components.button.borderRadius}\`, \`padding: ${components.button.padding}\`\n`;
  }
  if (components.card) {
    promptDoc += `   - Cards: \`bg: ${components.card.backgroundColor}\`, \`radius: ${components.card.borderRadius}\`, \`shadow: ${components.card.boxShadow}\`\n`;
  }

  promptDoc += `\n---\n\n`;
  promptDoc += `## 💻 CSS Variables Snippet\n\n`;
  promptDoc += `\`\`\`css\n${cssVariables}\n\`\`\`\n\n`;

  promptDoc += `## 🎨 Tailwind CSS Configuration Snippet\n\n`;
  promptDoc += `\`\`\`javascript\n${tailwindSnippet}\n\`\`\`\n`;

  return {
    promptDoc,
    characteristics: {
      themeMode,
      primaryAccent: primaryAccent.hex,
      primaryFont,
      borderRadiusStyle,
      maxContentWidth: layout.maxContentWidth
    },
    cssVariables,
    tailwindSnippet
  };
}
