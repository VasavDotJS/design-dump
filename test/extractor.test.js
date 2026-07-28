import { describe, it, expect, beforeAll } from 'vitest';
import path from 'node:path';
import fs from 'node:fs/promises';

if (!process.env.PLAYWRIGHT_BROWSERS_PATH) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/ms-playwright';
}

import { runDesignDump } from '../src/browser/runner.js';

describe('Extractor Integration Test', () => {
  it('should extract design tokens from sample HTML fixture', async () => {
    const fixturePath = path.resolve('test/fixtures/sample.html');
    const fixtureUrl = `file://${fixturePath}`;
    const outputDir = path.resolve('test/output-sample');

    const result = await runDesignDump(fixtureUrl, {
      outputDir,
      skipScreenshots: true
    });

    expect(result.stats.colorCount).toBeGreaterThan(0);
    expect(result.stats.fontFamilyCount).toBeGreaterThan(0);

    // Verify generated files exist
    const jsonPath = path.join(outputDir, 'design-tokens.json');
    const mdPath = path.join(outputDir, 'style-guide.md');

    const jsonContent = JSON.parse(await fs.readFile(jsonPath, 'utf-8'));
    const mdContent = await fs.readFile(mdPath, 'utf-8');

    expect(jsonContent.meta.generator).toBe('designdump');
    expect(jsonContent.typography.families.some(f => f.includes('Inter'))).toBe(true);
    expect(mdContent).toContain('Style Guide');

    // Cleanup test output
    await fs.rm(outputDir, { recursive: true, force: true });
  });
});
