#!/usr/bin/env node
import { colord } from 'colord';

function renderTerminalSwatch(hex, name) {
  const c = colord(hex);
  if (!c.isValid()) return `${hex} (${name})`;
  const { r, g, b } = c.toRgb();
  return `\x1b[48;2;${r};${g};${b}m   \x1b[0m ${hex} (${name})`;
}

if (!process.env.PLAYWRIGHT_BROWSERS_PATH) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/ms-playwright';
}

import { Command } from 'commander';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import path from 'node:path';
import { runDesignDump } from '../src/browser/runner.js';

const program = new Command();

program
  .name('designdump')
  .description('Extract webpage visual design tokens into clean, human-readable reference files.')
  .version('1.0.0')
  .argument('[url]', 'Webpage URL to analyze (e.g. https://example.com)')
  .option('-o, --output <folder>', 'Custom directory to save design dump files')
  .option('--no-screenshots', 'Skip capturing page screenshots')
  .option('--debug', 'Print detailed technical stack traces on error')
  .action(async (urlArg, options) => {
    let targetUrl = urlArg;

    // Interactive prompt if URL argument was omitted
    if (!targetUrl) {
      const rl = readline.createInterface({ input, output });
      try {
        console.log('\n✨ Welcome to Design Dump!\n');
        targetUrl = await rl.question('Paste the link to the website you want to analyze: ');
        console.log('');
      } finally {
        rl.close();
      }
    }

    if (!targetUrl || targetUrl.trim() === '') {
      console.error('❌ Error: No URL provided. Please enter a valid website URL.');
      process.exit(1);
    }

    const startTime = Date.now();
    let currentStep = '';

    const onProgress = (msg) => {
      currentStep = msg;
      console.log(`⏳ ${msg}`);
    };

    try {
      const result = await runDesignDump(targetUrl, {
        outputDir: options.output ? path.resolve(options.output) : null,
        skipScreenshots: !options.screenshots,
        debug: options.debug,
        onProgress
      });

      const durationSec = ((Date.now() - startTime) / 1000).toFixed(1);

      console.log('\n--------------------------------------------------');
      console.log('🎉 Design Dump complete!\n');
      console.log(`📊 Summary of extracted design tokens:`);
      console.log(`   • Colors:      ${result.stats.colorCount} detected`);
      if (result.stats.topColors && result.stats.topColors.length > 0) {
        console.log(`     Palette preview:`);
        result.stats.topColors.forEach(c => {
          console.log(`       ${renderTerminalSwatch(c.hex, c.name)}`);
        });
      }

      console.log(`   • Typography:  ${result.stats.fontFamilyCount} font families detected`);
      if (result.stats.fontFamilies && result.stats.fontFamilies.length > 0) {
        console.log(`     Fonts in use:  ${result.stats.fontFamilies.map(f => `"${f}"`).join(', ')}`);
      }

      console.log(`   • Spacing:     ${result.stats.spacingSteps} spacing scale steps`);
      console.log(`   • Components:  ${result.stats.componentsFound} key component styles (buttons, inputs, cards)`);
      if (options.screenshots) {
        console.log(`   • Screenshots: Desktop (1440px), Tablet (768px), Mobile (375px), Full page`);
      }
      console.log(`\n📂 Files saved to:`);
      console.log(`   ${result.outputFolder}`);
      console.log(`\n💡 Open style-guide.md in that folder to view your new style guide!`);
      console.log('--------------------------------------------------\n');
    } catch (err) {
      console.log('');
      if (options.debug) {
        console.error('❌ Error details:', err);
      } else {
        console.error(`❌ Error: ${err.message}`);
        console.error(`👉 Tip: Make sure the website link is correct and publicly accessible in your web browser.`);
      }
      process.exit(1);
    }
  });

program.parse(process.argv);
