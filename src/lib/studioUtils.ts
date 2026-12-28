import type { StudioFile, SupportedLanguage } from '../types';

export function inferLanguageFromFilename(filename: string): SupportedLanguage | string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.ts') || lower.endsWith('.tsx')) return 'typescript';
  if (lower.endsWith('.js') || lower.endsWith('.jsx') || lower.endsWith('.mjs')) return 'javascript';
  if (lower.endsWith('.py')) return 'python';
  if (lower.endsWith('.c') || lower.endsWith('.h')) return 'c';
  if (lower.endsWith('.cpp') || lower.endsWith('.cc') || lower.endsWith('.hpp')) return 'cpp';
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.md')) return 'markdown';
  return 'plaintext';
}

export function sanitizeUsername(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_-]{3,32}$/.test(username);
}

export function isValidDocId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

export function makeSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'id';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `${cleanPrefix}_${Date.now().toString(36)}_${rand}`;
}

export function sanitizeUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#[a-zA-Z0-9_]+/g) || [];
  const unique: string[] = [];
  for (const tag of matches) {
    const clean = tag.toLowerCase();
    if (!unique.includes(clean)) unique.push(clean);
    if (unique.length >= 10) break;
  }
  return unique;
}

export function calculateLevel(points: number, projectsCount: number): number {
  const score = Math.max(0, points) + Math.max(0, projectsCount) * 25;
  return Math.max(1, Math.floor(score / 100) + 1);
}

export function buildSandboxedHtmlDocument(files: StudioFile[]): string {
  const htmlFile =
    files.find((f) => f.kind === 'file' && f.name.toLowerCase() === 'index.html') ||
    files.find((f) => f.kind === 'file' && f.name.toLowerCase().endsWith('.html'));

  const cssFiles = files.filter((f) => f.kind === 'file' && f.name.toLowerCase().endsWith('.css'));
  const jsFiles = files.filter((f) => f.kind === 'file' && f.name.toLowerCase().endsWith('.js'));

  const combinedCss = cssFiles.map((f) => `/* ${f.path} */\n${f.content}`).join('\n');
  const combinedJs = jsFiles
    .map((f) => `// ${f.path}\n${f.content.replace(/<\/script/gi, '<\\/script')}`)
    .join('\n\n');

  const consoleBridge = `
<script>
(function() {
  function send(level, args) {
    try {
      const text = Array.prototype.slice.call(args).map(function(a) {
        if (typeof a === 'object' && a !== null) {
          try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); }
        }
        return String(a);
      }).join(' ');
      parent.postMessage({ source: 'creatorspace-preview', level: level, text: text }, '*');
    } catch (e) {}
  }
  ['log', 'info', 'warn', 'error'].forEach(function(level) {
    const orig = console[level];
    console[level] = function() {
      send(level, arguments);
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', function(e) {
    send('error', [e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')]);
  });
})();
</script>`;

  if (htmlFile) {
    let doc = htmlFile.content;
    // Strip external stylesheet/script links that match in-project files to avoid 404 console spam
    for (const css of cssFiles) {
      const escaped = css.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      doc = doc.replace(new RegExp(`<link[^>]*href=["']\\.?/?${escaped}["'][^>]*>`, 'gi'), '');
    }
    for (const js of jsFiles) {
      const escaped = js.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      doc = doc.replace(new RegExp(`<script[^>]*src=["']\\.?/?${escaped}["'][^>]*>\\s*</script>`, 'gi'), '');
    }
    const headInject = `${consoleBridge}\n<style>\n${combinedCss}\n</style>`;
    if (/<\/head>/i.test(doc)) {
      doc = doc.replace(/<\/head>/i, `${headInject}\n</head>`);
    } else {
      doc = `<!doctype html><html><head><meta charset="utf-8" />${headInject}</head><body>${doc}</body></html>`;
    }
    const bodyInject = combinedJs ? `\n<script>\n${combinedJs}\n</script>\n` : '';
    if (/<\/body>/i.test(doc)) {
      doc = doc.replace(/<\/body>/i, `${bodyInject}</body>`);
    } else {
      doc = `${doc}${bodyInject}`;
    }
    return doc;
  }

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
${consoleBridge}
<style>
body { background: #0B0B0F; color: #F4F4F6; font-family: system-ui, sans-serif; padding: 24px; }
${combinedCss}
</style>
</head>
<body>
<div id="app"></div>
<script>
${combinedJs}
</script>
</body>
</html>`;
}

export function getStarterFilesForLanguage(language: SupportedLanguage): StudioFile[] {
  if (language === 'python') {
    return [
      {
        id: 'main_py',
        path: 'main.py',
        name: 'main.py',
        kind: 'file',
        language: 'python',
        content: `# CreatorSpace Python Workspace\ndef fibonacci(n: int) -> list[int]:\n    seq = [0, 1]\n    for _ in range(2, n):\n        seq.append(seq[-1] + seq[-2])\n    return seq[:n]\n\nif __name__ == "__main__":\n    print("Fibonacci(10):", fibonacci(10))\n`,
      },
    ];
  }
  if (language === 'c') {
    return [
      {
        id: 'main_c',
        path: 'main.c',
        name: 'main.c',
        kind: 'file',
        language: 'c',
        content: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello from CreatorSpace C workspace!\\n");\n    return 0;\n}\n`,
      },
    ];
  }
  if (language === 'cpp') {
    return [
      {
        id: 'main_cpp',
        path: 'main.cpp',
        name: 'main.cpp',
        kind: 'file',
        language: 'cpp',
        content: `#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> nums = {1, 2, 3, 5, 8, 13};\n    std::cout << "Sequence size: " << nums.size() << std::endl;\n    return 0;\n}\n`,
      },
    ];
  }
  if (language === 'typescript') {
    return [
      {
        id: 'index_ts',
        path: 'index.ts',
        name: 'index.ts',
        kind: 'file',
        language: 'typescript',
        content: `interface Creator {\n  name: string;\n  discipline: string;\n}\n\nconst member: Creator = {\n  name: "Your Studio",\n  discipline: "Engineering & Design",\n};\n\nconsole.log(\`\${member.name} — \${member.discipline}\`);\n`,
      },
    ];
  }
  return [
    {
      id: 'index_html',
      path: 'index.html',
      name: 'index.html',
      kind: 'file',
      language: 'html',
      content: `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>CreatorSpace Sandbox</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="canvas">
    <p class="kicker">CreatorSpace Studio</p>
    <h1>Interactive Web Canvas</h1>
    <p class="lead">Edit HTML, CSS, or JavaScript and click Run to update this isolated preview.</p>
    <div class="controls">
      <button id="waveBtn" type="button">Add Ripple</button>
      <span id="counter" class="metric">0 ripples</span>
    </div>
    <div id="stage" class="stage" aria-label="Interactive ripple stage"></div>
  </main>
  <script src="script.js"></script>
</body>
</html>`,
    },
    {
      id: 'style_css',
      path: 'style.css',
      name: 'style.css',
      kind: 'file',
      language: 'css',
      content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #0b0b0f;
  color: #f4f4f6;
  font-family: system-ui, -apple-system, sans-serif;
  padding: 24px;
}
.canvas {
  width: 100%;
  max-width: 560px;
  background: #15151d;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 28px;
}
.kicker { font-size: 12px; color: #a1a1aa; letter-spacing: 0.06em; margin-bottom: 8px; }
h1 { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 8px; }
.lead { font-size: 14px; color: #a1a1aa; line-height: 1.5; margin-bottom: 20px; }
.controls { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
button {
  background: #8b5cf6;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 18px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}
button:hover { background: #7c3aed; }
.metric { font-family: ui-monospace, monospace; font-size: 13px; color: #93c5fd; }
.stage {
  height: 120px;
  border-radius: 10px;
  background: #0b0b0f;
  border: 1px solid rgba(255, 255, 255, 0.06);
  position: relative;
  overflow: hidden;
}
.ring {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  border: 2px solid #8b5cf6;
  transform: translate(-50%, -50%) scale(1);
  opacity: 0.9;
  transition: transform 900ms cubic-bezier(0.16, 1, 0.3, 1), opacity 900ms ease;
}`,
    },
    {
      id: 'script_js',
      path: 'script.js',
      name: 'script.js',
      kind: 'file',
      language: 'javascript',
      content: `const btn = document.getElementById('waveBtn');
const counter = document.getElementById('counter');
const stage = document.getElementById('stage');
let count = 0;

function spawnRipple(x, y) {
  const ring = document.createElement('span');
  ring.className = 'ring';
  ring.style.left = x + 'px';
  ring.style.top = y + 'px';
  ring.style.borderColor = count % 2 === 0 ? '#8b5cf6' : '#3b82f6';
  stage.appendChild(ring);
  count += 1;
  counter.textContent = count + (count === 1 ? ' ripple' : ' ripples');
  requestAnimationFrame(() => {
    ring.style.transform = 'translate(-50%, -50%) scale(9)';
    ring.style.opacity = '0';
  });
  setTimeout(() => ring.remove(), 950);
  console.log('Spawned ripple #' + count);
}

btn.addEventListener('click', () => {
  const rect = stage.getBoundingClientRect();
  spawnRipple(rect.width * (0.2 + Math.random() * 0.6), rect.height * (0.25 + Math.random() * 0.5));
});

console.log('Sandbox ready.');`,
    },
  ];
}
