import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import { normalizeUrl, urlToSlug } from '../utils/url.js';
import { getDomExtractionScript } from '../extractor/dom-extractor.js';
import { processColors } from '../utils/color.js';
import { processTypography } from '../utils/typography.js';
import { processSpacing } from '../utils/spacing.js';
import { buildDesignTokensJson } from '../generator/tokens.js';
import { buildStyleGuideMarkdown } from '../generator/styleguide.js';
import { buildAiPromptContext } from '../generator/ai-prompt.js';

if (!process.env.PLAYWRIGHT_BROWSERS_PATH) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/ms-playwright';
}

/**
 * Runs headless browser extraction workflow for a single URL.
 */
export async function runDesignDump(targetUrlInput, options = {}) {
  const {
    outputDir: customOutputDir = null,
    skipScreenshots = false,
    onProgress = () => {},
    timeout = 30000,
    debug = false
  } = options;

  // 1. Normalize URL
  const targetUrl = normalizeUrl(targetUrlInput);
  const slug = urlToSlug(targetUrl);
  const outputFolder = customOutputDir || path.join(process.cwd(), 'prompts', slug);
  const screenshotsFolder = path.join(outputFolder, 'screenshots');

  onProgress('Launching headless browser…');

  let browser;
  try {
    const tmpExecutable = '/tmp/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell';
    const launchOptions = {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    };
    if (fsSync.existsSync(tmpExecutable)) {
      launchOptions.executablePath = tmpExecutable;
    }

    browser = await chromium.launch(launchOptions);

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, Gecko) Chrome/120.0.0.0 Safari/537.36'
    });

    const page = await context.newPage();

    onProgress(`Loading ${targetUrl.href}…`);

    // Navigate to page
    try {
      await page.goto(targetUrl.href, {
        waitUntil: 'domcontentloaded',
        timeout
      });
      // Brief wait for dynamic styles/fonts to settle
      await page.waitForTimeout(2000);
    } catch (navError) {
      const msg = navError.message.toLowerCase();
      if (msg.includes('timeout')) {
        throw new Error('That page took too long to load — check the link or try again.');
      } else if (msg.includes('net::err_name_not_resolved') || msg.includes('dns')) {
        throw new Error(`Could not find the website "${targetUrl.hostname}". Please double-check the URL address.`);
      } else if (msg.includes('net::err_connection_refused')) {
        throw new Error('Connection refused by the target server. The website might be offline.');
      } else if (msg.includes('net::err_ssl')) {
        throw new Error('Could not establish a secure SSL connection to that website.');
      }
      throw new Error(`Unable to load page: ${navError.message}`);
    }

    onProgress('Reading colors, typography, spacing, and component styles…');

    // Execute DOM extraction script
    const rawData = await page.evaluate(getDomExtractionScript());

    // Process raw tokens
    const colors = processColors(rawData.colorsList);
    const typography = processTypography(rawData.typography);
    const spacing = processSpacing(rawData.spacingValues);
    const layout = rawData.layout || { maxContentWidth: '1200px' };
    const components = rawData.components || {};
    const assets = rawData.assets || {};

    // Take Screenshots
    if (!skipScreenshots) {
      onProgress('Capturing page screenshots (desktop, tablet, mobile)…');
      await fs.mkdir(screenshotsFolder, { recursive: true });

      // Desktop full page
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.screenshot({ path: path.join(screenshotsFolder, 'desktop.png') });
      await page.screenshot({ path: path.join(screenshotsFolder, 'fullpage.png'), fullPage: true });

      // Tablet
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.screenshot({ path: path.join(screenshotsFolder, 'tablet.png') });

      // Mobile
      await page.setViewportSize({ width: 375, height: 667 });
      await page.screenshot({ path: path.join(screenshotsFolder, 'mobile.png') });
    }

    onProgress('Saving your style guide, AI prompt context, and design tokens…');

    await fs.mkdir(outputFolder, { recursive: true });

    // Build AI Context
    const aiContext = buildAiPromptContext({
      url: targetUrl.href,
      colors,
      typography,
      spacing,
      layout,
      components,
      assets
    });
    await fs.writeFile(
      path.join(outputFolder, 'ai-design-system.prompt.md'),
      aiContext.promptDoc,
      'utf-8'
    );

    // Build JSON tokens
    const tokensJson = buildDesignTokensJson({
      url: targetUrl.href,
      colors,
      typography,
      spacing,
      layout,
      components,
      assets,
      aiContext
    });
    await fs.writeFile(
      path.join(outputFolder, 'design-tokens.json'),
      JSON.stringify(tokensJson, null, 2),
      'utf-8'
    );

    // Build Markdown style guide
    const markdownStyleGuide = buildStyleGuideMarkdown({
      url: targetUrl.href,
      colors,
      typography,
      spacing,
      layout,
      components,
      assets,
      hasScreenshots: !skipScreenshots
    });
    await fs.writeFile(
      path.join(outputFolder, 'style-guide.md'),
      markdownStyleGuide,
      'utf-8'
    );

    await browser.close();

    return {
      outputFolder,
      slug,
      stats: {
        colorCount: colors.all.length,
        fontFamilyCount: typography.families.length,
        spacingSteps: spacing.scale.length,
        componentsFound: Object.values(components).filter(Boolean).length,
        topColors: colors.palette.primary.concat(colors.palette.secondary).slice(0, 5),
        fontFamilies: typography.families
      }
    };
  } catch (err) {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (debug) throw err;
    throw err;
  }
}
