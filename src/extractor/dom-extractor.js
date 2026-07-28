/**
 * Browser-side script evaluated via page.evaluate() to extract computed styles and design tokens.
 */
export function getDomExtractionScript() {
  return function extractDesignTokensFromDom() {
    const isVisible = (el) => {
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        style.visibility !== 'hidden' &&
        style.display !== 'none' &&
        style.opacity !== '0'
      );
    };

    // 1. COLLECT COLORS
    const colorCounts = {};
    const addColor = (colorStr, role) => {
      if (!colorStr || colorStr === 'rgba(0, 0, 0, 0)' || colorStr === 'transparent') return;
      const key = `${colorStr}|${role}`;
      colorCounts[key] = (colorCounts[key] || 0) + 1;
    };

    // Sample visible elements across DOM
    const allElements = Array.from(document.querySelectorAll('*')).slice(0, 800);

    allElements.forEach((el) => {
      if (!isVisible(el)) return;
      const style = window.getComputedStyle(el);

      addColor(style.color, 'text');
      addColor(style.backgroundColor, 'background');

      if (style.borderColor && style.borderStyle !== 'none' && parseFloat(style.borderWidth) > 0) {
        addColor(style.borderColor, 'border');
      }

      if (style.fill && style.fill !== 'none') {
        addColor(style.fill, 'accent');
      }
    });

    const colorsList = Object.entries(colorCounts).map(([key, count]) => {
      const [color, role] = key.split('|');
      return { color, role, count };
    });

    // 2. COLLECT TYPOGRAPHY
    const typography = {};

    const extractTypeStyle = (selector) => {
      const el = document.querySelector(selector);
      if (!el || !isVisible(el)) return null;
      const style = window.getComputedStyle(el);
      return {
        fontFamily: style.fontFamily,
        fontWeight: style.fontWeight,
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        textTransform: style.textTransform
      };
    };

    for (let i = 1; i <= 6; i++) {
      typography[`h${i}`] = extractTypeStyle(`h${i}`);
    }
    typography.body = extractTypeStyle('p') || extractTypeStyle('main p') || extractTypeStyle('body') || extractTypeStyle('div');
    typography.caption = extractTypeStyle('small') || extractTypeStyle('figcaption') || extractTypeStyle('caption') || extractTypeStyle('footer span');

    // 3. COLLECT SPACING
    const spacingValues = [];
    allElements.forEach((el) => {
      if (!isVisible(el)) return;
      const style = window.getComputedStyle(el);
      const props = ['marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'];
      props.forEach((prop) => {
        const val = style[prop];
        if (val && val.endsWith('px')) {
          const px = parseFloat(val);
          if (px > 0 && px <= 256) spacingValues.push(px);
        }
      });
    });

    // 4. COLLECT LAYOUT
    let maxContentWidth = 0;
    const containers = Array.from(document.querySelectorAll('main, header, section, article, div[class*="container"], div[class*="wrapper"], div[class*="main"], .container, .wrapper'));
    containers.forEach((el) => {
      if (!isVisible(el)) return;
      const style = window.getComputedStyle(el);
      const width = parseFloat(style.width);
      const maxW = parseFloat(style.maxWidth);
      const effectiveW = (!isNaN(maxW) && maxW > 0) ? maxW : width;
      if (effectiveW > maxContentWidth && effectiveW < 2500) {
        maxContentWidth = effectiveW;
      }
    });

    // 5. COLLECT COMPONENTS
    const extractComponentStyle = (selectors) => {
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el && isVisible(el)) {
          const style = window.getComputedStyle(el);
          return {
            selector: sel,
            tagName: el.tagName.toLowerCase(),
            borderRadius: style.borderRadius,
            boxShadow: style.boxShadow !== 'none' ? style.boxShadow : 'none',
            borderWidth: style.borderWidth,
            borderColor: style.borderColor,
            backgroundColor: style.backgroundColor,
            color: style.color,
            padding: `${style.paddingTop} ${style.paddingRight} ${style.paddingBottom} ${style.paddingLeft}`,
            fontSize: style.fontSize,
            fontWeight: style.fontWeight
          };
        }
      }
      return null;
    };

    const button = extractComponentStyle(['button', 'a.btn', 'a[class*="btn"]', 'a[class*="button"]', '[role="button"]', 'input[type="submit"]']);
    const input = extractComponentStyle(['input[type="text"]', 'input[type="email"]', 'input[type="search"]', 'input:not([type="hidden"])', 'textarea', 'select']);
    const card = extractComponentStyle(['.card', '[class*="card"]', 'article', 'section[class*="card"]', '.box', '.panel']);

    // 6. ASSETS
    let logoUrl = null;
    const logoImg = document.querySelector('img[alt*="logo" i], img[src*="logo" i], .logo img, header img, nav img, a[class*="logo"] img');
    if (logoImg) {
      logoUrl = logoImg.src;
    } else {
      const ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg) logoUrl = ogImg.content;
    }

    let faviconUrl = null;
    const faviconLink = document.querySelector('link[rel~="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]');
    if (faviconLink) {
      faviconUrl = faviconLink.href;
    } else {
      faviconUrl = `${window.location.origin}/favicon.ico`;
    }

    return {
      colorsList,
      typography,
      spacingValues,
      layout: {
        maxContentWidth: maxContentWidth > 0 ? `${Math.round(maxContentWidth)}px` : '1200px'
      },
      components: {
        button,
        input,
        card
      },
      assets: {
        logoUrl,
        faviconUrl
      }
    };
  };
}
