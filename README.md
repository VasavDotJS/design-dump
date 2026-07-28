# 🎨 designdump

> Turn any webpage into clean, usable design tokens and style guides in seconds.

`designdump` is a zero-config command-line tool designed for UI designers, developers, and non-technical creators. It opens any website in a background browser, reads its live computed colors, typography, spacing, layout, and component styles, and saves them into clean reference files.

---

## 📦 Installation & How to Launch

### Option A: Run directly with `npx` (Zero setup required)
You don't need to install anything. Run it directly using `npx`:

```bash
npx designdump https://example.com
```

If you omit the URL, `designdump` will launch in interactive mode and prompt you for one:

```bash
npx designdump
```

---

### Option B: Install globally via `npm`
To install `designdump` as a global command on your system:

```bash
npm install -g designdump
```

Then launch it from any directory in your terminal:

```bash
designdump https://example.com
```

---

### Option C: Launch from source code (Local Clone)
If you downloaded or cloned this project folder:

```bash
# 1. Install dependencies
npm install

# 2. Link command globally
npm link

# 3. Launch from anywhere
designdump https://example.com

# Or launch directly with node:
node bin/designdump.js https://example.com
```

---

## 📁 What You Get

When `designdump` finishes, it creates a `prompts/` folder in your current directory named after the website (for example, `prompts/stripe-com/`):

```text
prompts/example-com/
├── style-guide.md               # 📖 Plain-English style guide for designers
├── ai-design-system.prompt.md   # 🤖 Copy-paste prompt for AI coding CLIs (Claude Code, Gemini, Cursor)
├── design-tokens.json           # 💻 Machine-readable JSON tokens & CSS/Tailwind snippets
└── screenshots/                 # 📸 Screenshots captured across device viewports
    ├── desktop.png              # 🖥 1440x900 desktop viewport
    ├── tablet.png               # 📱 768x1024 tablet viewport
    ├── mobile.png               # 📲 375x667 mobile viewport
    └── fullpage.png             # 📜 Complete page scroll screenshot
```

---

## 💡 Example Commands & Options

### 1. Basic usage
Extract style tokens and screenshots for any website:
```bash
designdump https://news.ycombinator.com
```

### 2. Interactive prompt mode
Type `designdump` and paste your link when prompted:
```bash
designdump
```

### 3. Save to a custom output directory (`--output`)
Specify your own output location:
```bash
designdump https://example.com --output ./my-brand-assets
```

### 4. Fast mode (`--no-screenshots`)
Skip screenshot capture if you only need design tokens:
```bash
designdump https://example.com --no-screenshots
```

---

## 🛠 Features

- 🎨 **Smart Color Palette:** Automatically identifies rendered text, background, border, and accent colors, deduplicates them, names them in plain English (e.g. *Vibrant Blue*, *Off-White*), and organizes them into Primary, Secondary, Neutral, and Semantic palettes.
- 🔤 **Typography Scale:** Extracts font families, font weights, line heights, and maps headings (`h1`–`h6`), body text, and small text into a complete type scale table.
- 📐 **Spacing Scale:** Identifies common margin/padding steps (e.g. 4px, 8px, 16px, 24px, 32px) and compiles them into a standard spacing scale.
- 🧩 **Component Styles:** Measures button, form input, and card styling parameters (border-radius, box-shadow, background color, padding).
- 🔗 **Brand Assets:** Captures logo URLs and favicon links.
- 🤝 **Friendly Error Handling:** Explains issues in simple plain language without raw technical logs or scary stack traces.

---

## 🧪 Running Automated Tests

To run the Vitest test suite locally:

```bash
npm test
```

---

## 📄 License

MIT License.
