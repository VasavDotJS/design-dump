import { describe, it, expect } from 'vitest';
import { buildAiPromptContext } from '../src/generator/ai-prompt.js';

describe('AI Prompt Generator', () => {
  it('should generate design characteristics and AI prompt documents', () => {
    const mockData = {
      url: 'https://example.com',
      colors: {
        palette: {
          primary: [{ hex: '#2563eb', name: 'Vibrant Blue' }],
          secondary: [{ hex: '#1d4ed8', name: 'Dark Blue' }],
          neutral: [{ hex: '#ffffff', name: 'White' }, { hex: '#0f172a', name: 'Dark Slate' }],
          semantic: []
        }
      },
      typography: {
        families: ['Inter'],
        headings: { h1: { fontSize: '32px', fontWeight: '700', fontFamily: 'Inter' } },
        body: { fontSize: '16px', lineHeight: '1.5', fontFamily: 'Inter' },
        caption: { fontSize: '12px', lineHeight: '1.4', fontFamily: 'Inter' }
      },
      spacing: { scale: ['4px', '8px', '16px', '24px'] },
      layout: { maxContentWidth: '1200px' },
      components: {
        button: { backgroundColor: '#2563eb', color: '#ffffff', borderRadius: '8px', padding: '12px 24px' }
      },
      assets: {}
    };

    const res = buildAiPromptContext(mockData);

    expect(res.characteristics.primaryAccent).toBe('#2563eb');
    expect(res.characteristics.primaryFont).toBe('Inter');
    expect(res.cssVariables).toContain('--color-primary: #2563eb;');
    expect(res.tailwindSnippet).toContain("primary: '#2563eb'");
    expect(res.promptDoc).toContain('AI Coding Assistant Design Prompt');
  });
});
