import type { AcademyProjectDef } from '../../types';

export const ACADEMY_PROJECTS: AcademyProjectDef[] = [
  // ==================== BEGINNER (5) ====================
  {
    id: 'proj-personal-portfolio',
    title: 'Personal Developer Portfolio',
    level: 'Beginner',
    primaryLanguage: 'HTML / CSS',
    estimatedHours: 3,
    description: 'Design and build a responsive single-page developer portfolio with a hero section, project showcase grid, skills summary, and accessible contact block.',
    requiredSkills: ['Semantic HTML5', 'CSS Grid & Flexbox', 'Typography Hierarchy', 'Responsive Media Queries'],
    steps: [
      'Create a semantic header with navigation links and a clear hero headline introducing your craft.',
      'Build a responsive 2- or 3-column project grid with titles, tech stacks, and concise summaries.',
      'Add an About & Skills section using clean spacing and unboxed text separators.',
      'Include a contact call-to-action footer with email link and social links.',
      'Test layout behavior at narrow mobile widths and refine font sizing.',
    ],
    starterCode: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Alex Rivera — Developer Portfolio</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, sans-serif; background: #0f1117; color: #f3f4f6; line-height: 1.6; }
    header { display: flex; justify-content: space-between; padding: 1.25rem 2rem; border-bottom: 1px solid #262936; }
    nav a { color: #9ca3af; text-decoration: none; margin-left: 1.25rem; font-size: 0.9rem; }
    main { max-width: 960px; margin: 0 auto; padding: 3rem 2rem; }
    h1 { font-size: 2.5rem; margin-bottom: 0.75rem; }
    .projects { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-top: 2rem; }
    .card { background: #181b25; border: 1px solid #2a2e3d; border-radius: 12px; padding: 1.25rem; }
    .meta { color: #a78bfa; font-size: 0.8rem; margin-bottom: 0.35rem; }
  </style>
</head>
<body>
  <header>
    <strong>Alex Rivera</strong>
    <nav>
      <a href="#work">Work</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <h1>Frontend Engineer building crisp web tools.</h1>
    <p style="color:#9ca3af; max-width: 58ch;">I focus on fast interfaces, clean architecture, and accessible design systems.</p>
    <section id="work" class="projects">
      <article class="card">
        <p class="meta">TypeScript · React</p>
        <h3>Focus Timer</h3>
        <p style="color:#9ca3af; font-size:0.9rem;">Minimal Pomodoro timer with keyboard shortcuts.</p>
      </article>
      <article class="card">
        <p class="meta">CSS · HTML</p>
        <h3>Grid Studio</h3>
        <p style="color:#9ca3af; font-size:0.9rem;">Interactive visual layout builder for learners.</p>
      </article>
    </section>
  </main>
</body>
</html>`,
    editorLanguage: 'html',
    runnableInBrowser: true,
    checklist: [
      'Uses semantic header, main, section, and article tags',
      'Includes at least 3 original project cards',
      'Responsive grid collapses gracefully on narrow screens',
      'Adds a contact section with clear call-to-action',
    ],
    finalChallenge: 'Add a working dark/light theme toggle button powered by CSS custom properties and JavaScript.',
  },
  {
    id: 'proj-calculator',
    title: 'Interactive Calculator',
    level: 'Beginner',
    primaryLanguage: 'JavaScript',
    estimatedHours: 3,
    description: 'Build a clean keyboard-friendly calculator supporting addition, subtraction, multiplication, division, clear, and decimal input without using eval().',
    requiredSkills: ['DOM Events', 'State Management', 'Arithmetic Functions', 'Input Validation'],
    steps: [
      'Create the display readout and a 4-column CSS Grid keypad.',
      'Store current input, previous operand, and pending operator in state variables.',
      'Write pure calculate(a, b, op) logic that safely handles division by zero.',
      'Wire button clicks and keyboard events to update state and render.',
      'Support chaining operations such as 12 + 8 * 2 smoothly.',
    ],
    starterCode: `<!doctype html>
<html>
<head>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0d1016; font-family: system-ui, sans-serif; }
    .calc { width: 260px; background: #161925; border: 1px solid #2b3044; border-radius: 14px; padding: 1rem; }
    .display { background: #0b0d13; color: #fff; text-align: right; font-size: 1.75rem; padding: 0.9rem; border-radius: 8px; margin-bottom: 0.75rem; font-variant-numeric: tabular-nums; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; }
    button { padding: 0.8rem; border: 0; border-radius: 8px; background: #23283a; color: #f3f4f6; font-size: 1rem; cursor: pointer; }
    button.op { background: #6d28d9; }
    button.eq { background: #2563eb; grid-column: span 2; }
  </style>
</head>
<body>
  <div class="calc">
    <div id="display" class="display">0</div>
    <div class="grid" id="keys">
      <button data-act="clear">C</button><button data-op="/">/</button><button data-op="*">*</button><button data-op="-">-</button>
      <button data-num="7">7</button><button data-num="8">8</button><button data-num="9">9</button><button class="op" data-op="+">+</button>
      <button data-num="4">4</button><button data-num="5">5</button><button data-num="6">6</button><button data-num=".">.</button>
      <button data-num="1">1</button><button data-num="2">2</button><button data-num="3">3</button><button data-num="0">0</button>
      <button class="eq" data-act="eq">=</button>
    </div>
  </div>
  <script>
    let current = '0', prev = null, op = null;
    const display = document.getElementById('display');
    const calc = (a, b, operator) => {
      if (operator === '+') return a + b;
      if (operator === '-') return a - b;
      if (operator === '*') return a * b;
      if (operator === '/') return b === 0 ? 'Err' : a / b;
      return b;
    };
    document.getElementById('keys').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.num) current = current === '0' ? btn.dataset.num : current + btn.dataset.num;
      if (btn.dataset.op) { prev = Number(current); op = btn.dataset.op; current = '0'; }
      if (btn.dataset.act === 'eq' && op && prev !== null) {
        current = String(calc(prev, Number(current), op)); prev = null; op = null;
      }
      if (btn.dataset.act === 'clear') { current = '0'; prev = null; op = null; }
      display.textContent = current;
    });
  </script>
</body>
</html>`,
    editorLanguage: 'html',
    runnableInBrowser: true,
    checklist: [
      'Performs +, -, *, / without eval()',
      'Handles division by zero gracefully',
      'Prevents duplicate decimal points in a single number',
      'Supports Clear and chaining consecutive operations',
    ],
    finalChallenge: 'Add keyboard support (0-9, +, -, *, /, Enter, Escape) and a calculation history drawer.',
  },
  {
    id: 'proj-digital-clock',
    title: 'Precision Digital Clock',
    level: 'Beginner',
    primaryLanguage: 'JavaScript',
    estimatedHours: 2,
    description: 'Create a live digital clock featuring 12h/24h toggling, formatted date display, and tabular numerals so digits never jitter.',
    requiredSkills: ['Date Object', 'setInterval', 'String padStart', 'CSS Tabular Numerals'],
    steps: [
      'Render a centered clock readout styled with monospace tabular-nums.',
      'Write a formatTime function using padStart(2, "0") for hours, minutes, and seconds.',
      'Update the DOM every second with setInterval and immediately on load.',
      'Add a 12-hour vs 24-hour toggle button.',
    ],
    starterCode: `<!doctype html>
<html>
<head>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0b0b10; color: #f4f4f6; font-family: ui-monospace, monospace; }
    .box { text-align: center; padding: 2rem 3rem; background: #15151d; border: 1px solid #2b2b38; border-radius: 16px; }
    #time { font-size: 3rem; font-variant-numeric: tabular-nums; letter-spacing: 0.05em; }
    #date { color: #9ca3af; font-family: system-ui, sans-serif; margin-top: 0.5rem; }
    button { margin-top: 1.25rem; padding: 0.5rem 1rem; border-radius: 8px; border: 1px solid #3f3f4e; background: #1e1e2a; color: #fff; cursor: pointer; }
  </style>
</head>
<body>
  <div class="box">
    <div id="time">00:00:00</div>
    <div id="date"></div>
    <button id="toggle">Switch to 12h</button>
  </div>
  <script>
    let use24 = true;
    function render() {
      const now = new Date();
      let h = now.getHours();
      const suffix = use24 ? '' : (h >= 12 ? ' PM' : ' AM');
      if (!use24) h = h % 12 || 12;
      const hh = String(h).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      document.getElementById('time').textContent = hh + ':' + mm + ':' + ss + suffix;
      document.getElementById('date').textContent = now.toDateString();
    }
    document.getElementById('toggle').addEventListener('click', (e) => {
      use24 = !use24;
      e.target.textContent = use24 ? 'Switch to 12h' : 'Switch to 24h';
      render();
    });
    render();
    setInterval(render, 1000);
  </script>
</body>
</html>`,
    editorLanguage: 'html',
    runnableInBrowser: true,
    checklist: [
      'Updates every second with zero initial flash',
      'Uses tabular-nums to avoid layout shifting',
      'Switches cleanly between 12h and 24h formats',
    ],
    finalChallenge: 'Add a world clock selector showing UTC, Tokyo, London, and New York via Intl.DateTimeFormat.',
  },
  {
    id: 'proj-landing-page',
    title: 'SaaS Product Landing Page',
    level: 'Beginner',
    primaryLanguage: 'HTML / CSS',
    estimatedHours: 4,
    description: 'Craft a modern dark-surface product landing page with hero CTA, feature grid, pricing comparison, and responsive navigation bar.',
    requiredSkills: ['Semantic Layout', 'Flexbox & Grid', 'Visual Hierarchy', 'Color Contrast'],
    steps: [
      'Plan the 60-30-10 color palette (canvas, elevated surface, single crisp accent).',
      'Build a sticky header with brand mark, section links, and one primary CTA.',
      'Compose a high-contrast hero section with clear subheading.',
      'Create a 3-column feature section and transparent pricing table.',
    ],
    starterCode: `<!doctype html>
<html>
<head>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #0b0b0f; color: #f4f4f6; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem; border-bottom: 1px solid #222; }
    .btn { background: #8b5cf6; color: #fff; padding: 0.6rem 1.2rem; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 0.9rem; }
    .hero { max-width: 820px; margin: 4rem auto; text-align: center; padding: 0 1.5rem; }
    .hero h1 { font-size: 2.75rem; line-height: 1.1; margin-bottom: 1rem; }
    .features { max-width: 960px; margin: 3rem auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; padding: 0 1.5rem; }
    .f { background: #15151d; border: 1px solid #272734; border-radius: 12px; padding: 1.25rem; }
  </style>
</head>
<body>
  <header><strong>PulseNote</strong><a class="btn" href="#start">Start Free</a></header>
  <section class="hero">
    <h1>Capture engineering notes without the clutter.</h1>
    <p style="color:#a1a1aa; margin-bottom:1.5rem;">Markdown docs, snippets, and task boards unified for small dev teams.</p>
    <a class="btn" href="#start">Create Workspace</a>
  </section>
  <section class="features">
    <div class="f"><h3>Instant Search</h3><p style="color:#9ca3af;font-size:0.9rem;">Find decisions across specs in milliseconds.</p></div>
    <div class="f"><h3>Code Blocks</h3><p style="color:#9ca3af;font-size:0.9rem;">Syntax-ready snippets linked to PRs.</p></div>
    <div class="f"><h3>Private First</h3><p style="color:#9ca3af;font-size:0.9rem;">Role-based access across every workspace.</p></div>
  </section>
</body>
</html>`,
    editorLanguage: 'html',
    runnableInBrowser: true,
    checklist: [
      'Clean responsive header with clear CTA',
      'Strong hero typography and readable line width',
      'At least 3 balanced feature cards',
      'Adds a pricing or FAQ section',
    ],
    finalChallenge: 'Implement an interactive monthly/annual billing toggle updating plan prices live.',
  },
  {
    id: 'proj-todo-list',
    title: 'Task Manager (To-Do List)',
    level: 'Beginner',
    primaryLanguage: 'JavaScript',
    estimatedHours: 3,
    description: 'Create a reactive to-do application with add, complete toggle, delete, active/completed filter buttons, and remaining task counter.',
    requiredSkills: ['Arrays & filter/map', 'Event Delegation', 'State-Driven Rendering'],
    steps: [
      'Represent tasks as an array of { id, title, done } objects.',
      'Build a single render() function derived from tasks + current filter.',
      'Use event delegation to handle complete toggles and deletions.',
      'Display remaining count dynamically.',
    ],
    starterCode: `<!doctype html>
<html>
<head>
  <style>
    body { margin: 0; padding: 2rem; background: #0c0c12; color: #f4f4f6; font-family: system-ui, sans-serif; }
    .app { max-width: 460px; margin: 0 auto; background: #15151f; border: 1px solid #282838; border-radius: 14px; padding: 1.5rem; }
    form { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
    input { flex: 1; padding: 0.6rem 0.8rem; border-radius: 8px; border: 1px solid #303044; background: #0c0c12; color: #fff; }
    button { padding: 0.6rem 0.9rem; border-radius: 8px; border: 0; background: #8b5cf6; color: #fff; cursor: pointer; }
    ul { list-style: none; padding: 0; margin: 0; }
    li { display: flex; align-items: center; justify-content: space-between; padding: 0.55rem 0; border-bottom: 1px solid #232330; }
    li.done span { text-decoration: line-through; color: #71717a; }
    .ghost { background: transparent; color: #9ca3af; font-size: 0.8rem; }
  </style>
</head>
<body>
  <div class="app">
    <h2>Tasks</h2>
    <form id="f"><input id="inp" placeholder="Add a task..." required /><button>Add</button></form>
    <ul id="list"></ul>
    <p id="count" style="color:#9ca3af; font-size:0.85rem; margin-top:0.75rem;"></p>
  </div>
  <script>
    let tasks = [{ id: 1, title: 'Read JS Loops lesson', done: false }];
    const list = document.getElementById('list');
    function render() {
      list.innerHTML = tasks.map(t =>
        '<li class="' + (t.done ? 'done' : '') + '"><span data-toggle="' + t.id + '" style="cursor:pointer">' +
        (t.done ? '✓ ' : '○ ') + t.title.replace(/</g, '&lt;') + '</span>' +
        '<button class="ghost" data-del="' + t.id + '">Delete</button></li>'
      ).join('');
      const left = tasks.filter(t => !t.done).length;
      document.getElementById('count').textContent = left + ' remaining';
    }
    document.getElementById('f').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('inp');
      tasks.push({ id: Date.now(), title: inp.value.trim(), done: false });
      inp.value = ''; render();
    });
    list.addEventListener('click', (e) => {
      if (e.target.dataset.toggle) {
        const id = Number(e.target.dataset.toggle);
        tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
        render();
      }
      if (e.target.dataset.del) {
        const id = Number(e.target.dataset.del);
        tasks = tasks.filter(t => t.id !== id);
        render();
      }
    });
    render();
  </script>
</body>
</html>`,
    editorLanguage: 'html',
    runnableInBrowser: true,
    checklist: [
      'Escapes task titles to prevent XSS',
      'Supports creating, toggling, and deleting items',
      'Updates remaining count live',
      'Uses pure array map/filter updates',
    ],
    finalChallenge: 'Add All / Active / Completed filter tabs and a Clear Completed action.',
  },

  // ==================== INTERMEDIATE (6) ====================
  {
    id: 'proj-weather-app',
    title: 'Weather Forecast Dashboard',
    level: 'Intermediate',
    primaryLanguage: 'JavaScript / REST API',
    estimatedHours: 5,
    description: 'Build an async weather dashboard fetching live forecast JSON (with graceful error/loading states) and rendering temperature unit conversion.',
    requiredSkills: ['fetch & async/await', 'Error Handling', 'Unit Conversion', 'Card Layout'],
    steps: [
      'Model UI states: idle, loading, error, and loaded forecast.',
      'Build a clean city search form triggering an async lookup function.',
      'Display temperature, humidity, wind, and 3-day outlook.',
      'Add a Celsius / Fahrenheit toggle without re-fetching data.',
    ],
    starterCode: `// Weather state & pure unit converter example
function toFahrenheit(celsius) {
  return Math.round((celsius * 9) / 5 + 32);
}

async function fetchCityWeather(city, apiUrl) {
  if (!city.trim()) throw new Error('City name is required');
  const res = await fetch(\`\${apiUrl}?city=\${encodeURIComponent(city)}\`);
  if (!res.ok) throw new Error('Weather service returned ' + res.status);
  return res.json();
}

console.log('22C in F:', toFahrenheit(22));`,
    editorLanguage: 'javascript',
    runnableInBrowser: false,
    checklist: [
      'Handles empty queries and network failures cleanly',
      'Encodes user city input with encodeURIComponent',
      'Converts C ↔ F purely in client state',
    ],
    finalChallenge: 'Add debounce to search suggestions and cache the last 3 cities queried during the session.',
  },
  {
    id: 'proj-movie-search',
    title: 'Movie Discovery & Search UI',
    level: 'Intermediate',
    primaryLanguage: 'React / TypeScript',
    estimatedHours: 6,
    description: 'Design a searchable media catalog supporting debounced filtering, genre facets, favorites state, and a detail modal drawer.',
    requiredSkills: ['React Hooks', 'Debouncing', 'TypeScript Interfaces', 'Accessibility'],
    steps: [
      'Define strict TypeScript interfaces for Film items and Filter state.',
      'Implement a useDebouncedValue hook (250ms delay).',
      'Render responsive poster cards with keyboard-accessible detail dialogs.',
      'Allow bookmarking favorites into a dedicated Saved tab.',
    ],
    starterCode: `interface Film {
  id: string;
  title: string;
  year: number;
  genre: string;
  rating: number;
}

export function filterFilms(films: Film[], query: string, genre: string): Film[] {
  const q = query.trim().toLowerCase();
  return films.filter((f) => {
    const matchGenre = genre === 'All' || f.genre === genre;
    const matchQuery = !q || f.title.toLowerCase().includes(q);
    return matchGenre && matchQuery;
  });
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Uses strict TypeScript models with zero any types',
      'Debounces search input smoothly',
      'Supports Escape key to close detail modal',
    ],
    finalChallenge: 'Add pagination controls and URL query parameter syncing for shareable searches.',
  },
  {
    id: 'proj-expense-tracker',
    title: 'Personal Expense Tracker',
    level: 'Intermediate',
    primaryLanguage: 'JavaScript',
    estimatedHours: 5,
    description: 'Track income and expenses, compute running balance, group spending by category using Array.reduce, and visualize category bars.',
    requiredSkills: ['Array reduce', 'Form Validation', 'Currency Formatting', 'SVG/CSS Charts'],
    steps: [
      'Store transactions as { id, label, amount, kind, category }.',
      'Compute total income, expenses, and net balance cleanly.',
      'Aggregate spending per category using reduce().',
      'Render proportional horizontal bars with accessible labels.',
    ],
    starterCode: `<!doctype html>
<html>
<head>
  <style>
    body { margin: 0; padding: 1.5rem; background: #0c0c12; color: #f4f4f6; font-family: system-ui, sans-serif; }
    .wrap { max-width: 520px; margin: 0 auto; background: #15151e; border: 1px solid #272736; border-radius: 14px; padding: 1.5rem; }
    .kpi { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; margin: 1rem 0; }
    .kpi div { background: #0c0c12; border-radius: 10px; padding: 0.75rem; font-variant-numeric: tabular-nums; }
    form { display: grid; grid-template-columns: 1fr 90px 80px; gap: 0.5rem; margin-bottom: 1rem; }
    input, select, button { padding: 0.55rem; border-radius: 8px; border: 1px solid #303042; background: #0c0c12; color: #fff; }
    button { background: #8b5cf6; border: 0; cursor: pointer; }
    .row { display: flex; justify-content: space-between; padding: 0.45rem 0; border-bottom: 1px solid #232332; font-size: 0.9rem; }
  </style>
</head>
<body>
  <div class="wrap">
    <h2>Expense Tracker</h2>
    <div class="kpi">
      <div><small style="color:#9ca3af">Income</small><div id="inc">$0</div></div>
      <div><small style="color:#9ca3af">Spent</small><div id="exp">$0</div></div>
      <div><small style="color:#9ca3af">Balance</small><div id="bal">$0</div></div>
    </div>
    <form id="f">
      <input id="label" placeholder="Description" required />
      <input id="amt" type="number" step="0.01" min="0.01" placeholder="Amount" required />
      <select id="kind"><option value="expense">Expense</option><option value="income">Income</option></select>
      <button style="grid-column:span 3">Add Entry</button>
    </form>
    <div id="rows"></div>
  </div>
  <script>
    const entries = [{ label: 'Freelance sprint', amount: 650, kind: 'income' }, { label: 'Hosting', amount: 24, kind: 'expense' }];
    function render() {
      const inc = entries.filter(e => e.kind === 'income').reduce((s, e) => s + e.amount, 0);
      const exp = entries.filter(e => e.kind === 'expense').reduce((s, e) => s + e.amount, 0);
      document.getElementById('inc').textContent = '$' + inc.toFixed(2);
      document.getElementById('exp').textContent = '$' + exp.toFixed(2);
      document.getElementById('bal').textContent = '$' + (inc - exp).toFixed(2);
      document.getElementById('rows').innerHTML = entries.map(e =>
        '<div class="row"><span>' + e.label.replace(/</g,'&lt;') + '</span><span>' + (e.kind === 'income' ? '+' : '-') + '$' + e.amount.toFixed(2) + '</span></div>'
      ).join('');
    }
    document.getElementById('f').addEventListener('submit', (e) => {
      e.preventDefault();
      entries.unshift({ label: label.value.trim(), amount: Number(amt.value), kind: kind.value });
      label.value = ''; amt.value = ''; render();
    });
    render();
  </script>
</body>
</html>`,
    editorLanguage: 'html',
    runnableInBrowser: true,
    checklist: [
      'Uses reduce() for income and expense totals',
      'Validates positive numeric amounts',
      'Escapes labels safely before rendering',
    ],
    finalChallenge: 'Add category tagging and a CSV export button generated via Blob download.',
  },
  {
    id: 'proj-quiz-platform',
    title: 'Interactive Quiz Engine',
    level: 'Intermediate',
    primaryLanguage: 'TypeScript',
    estimatedHours: 5,
    description: 'Build a multi-question quiz engine tracking score, progress bar, per-question feedback explanations, and final pass/fail breakdown.',
    requiredSkills: ['State Machines', 'TypeScript Unions', 'Conditional Rendering'],
    steps: [
      'Model states: intro, active, answered, and summary.',
      'Prevent answer revealing before selection is submitted.',
      'Provide immediate explanation for both correct and incorrect choices.',
      'Compute final percentage and offer retry.',
    ],
    starterCode: `export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function scoreQuiz(questions: QuizQuestion[], answers: number[]) {
  const correct = questions.reduce(
    (sum, q, i) => sum + (answers[i] === q.correctIndex ? 1 : 0),
    0
  );
  return { correct, total: questions.length, percent: Math.round((correct / questions.length) * 100) };
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Tracks index, selected option, and final score cleanly',
      'Never exposes correct answer before submission',
      'Shows detailed explanations on review screen',
    ],
    finalChallenge: 'Add a per-question countdown timer and shuffle questions with Fisher–Yates.',
  },
  {
    id: 'proj-blog-engine',
    title: 'Markdown Technical Blog',
    level: 'Intermediate',
    primaryLanguage: 'Next.js / TypeScript',
    estimatedHours: 6,
    description: 'Create a structured engineering blog with category filters, estimated reading time calculation, table of contents, and safe Markdown rendering.',
    requiredSkills: ['Routing', 'Reading-Time Math', 'Safe HTML Escaping', 'SEO Meta Tags'],
    steps: [
      'Create a strongly typed Post schema with slug, title, tags, and body.',
      'Write a readingTimeMinutes(text) helper assuming ~200 words/min.',
      'Build tag filtering and search over titles and summaries.',
      'Sanitize rendered HTML rigorously before mounting.',
    ],
    starterCode: `export function readingTimeMinutes(markdown: string): number {
  const words = markdown.trim().split(/\\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\\s-]/g, '')
    .trim()
    .replace(/\\s+/g, '-');
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Generates clean URL slugs without special characters',
      'Calculates realistic reading times',
      'Protects against raw script injection',
    ],
    finalChallenge: 'Persist drafts in Firestore with published/draft status toggles.',
  },
  {
    id: 'proj-auth-ui',
    title: 'Accessible Authentication Flow',
    level: 'Intermediate',
    primaryLanguage: 'React / Firebase',
    estimatedHours: 5,
    description: 'Build a complete sign-in, sign-up, password reset, and inline validation UI wired cleanly to Firebase Authentication.',
    requiredSkills: ['Firebase Auth', 'Form Accessibility', 'Error Mapping', 'Loading Guards'],
    steps: [
      'Create tabs switching cleanly between Sign In, Register, and Reset Password.',
      'Add explicit label associations, aria-invalid states, and password visibility toggle.',
      'Map raw auth error codes to clear human-readable messages.',
      'Disable submit buttons while requests are in flight.',
    ],
    starterCode: `export function mapAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
      return 'Email or password is incorrect.';
    case 'auth/email-already-in-use':
      return 'An account already exists for that email.';
    case 'auth/weak-password':
      return 'Use at least 8 characters with a mix of letters and numbers.';
    default:
      return 'Could not complete authentication. Please try again.';
  }
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Maps provider error codes to friendly messages',
      'Supports password reset and email verification flows',
      'Keyboard accessible with explicit focus rings',
    ],
    finalChallenge: 'Add username availability checking backed by a Firestore lookup document.',
  },

  // ==================== ADVANCED (6) ====================
  {
    id: 'proj-social-network',
    title: 'Full-Stack Social Network Architecture',
    level: 'Advanced',
    primaryLanguage: 'React / Firestore',
    estimatedHours: 14,
    description: 'Architect a multi-user creator feed with profiles, follow graphs, paginated posts, likes subcollections, and hardened security rules.',
    requiredSkills: ['Firestore Modeling', 'Security Rules', 'Pagination', 'Optimistic UI'],
    steps: [
      'Design normalized profiles, posts, likes, comments, and follows collections.',
      'Prevent fan-out write bombs by storing likes as deterministic {postId}_{uid} docs.',
      'Enforce owner-only edits and serverTimestamp() checks in firestore.rules.',
      'Implement cursor pagination with startAfter() and limit(20).',
    ],
    starterCode: `// Deterministic composite key prevents duplicate likes atomically
export function likeDocId(postId: string, userId: string): string {
  return \`\${postId}_\${userId}\`;
}

// Validate clean profile username format
export function isValidUsername(raw: string): boolean {
  return /^[a-z0-9_]{3,24}$/.test(raw);
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Zero client-trusted role flags or arbitrary counter overwrites',
      'Cursor pagination enforced on feed queries',
      'Moderation reporting workflow wired cleanly',
    ],
    finalChallenge: 'Write security rules unit tests blocking unauthorized edits and fake follower counts.',
  },
  {
    id: 'proj-ecommerce',
    title: 'E-Commerce Storefront & Cart Engine',
    level: 'Advanced',
    primaryLanguage: 'TypeScript / Node.js',
    estimatedHours: 12,
    description: 'Engineer a resilient shopping storefront with variant selection, pure cart subtotal/tax reducers, inventory validation, and server-verified checkout.',
    requiredSkills: ['Reducers', 'Server Price Authority', 'Idempotency Keys', 'Accessible Checkout'],
    steps: [
      'Model immutable cart items keyed by productId + variantId.',
      'Keep client totals purely for display; recompute authoritative prices on the server.',
      'Generate an idempotency key per checkout attempt to prevent double charges.',
      'Implement order status timeline (pending → paid → shipped).',
    ],
    starterCode: `export interface CartLine {
  productId: string;
  unitCents: number;
  qty: number;
}

export function computeCartSummary(lines: CartLine[], taxRate = 0.08) {
  const subtotalCents = lines.reduce((sum, l) => sum + l.unitCents * l.qty, 0);
  const taxCents = Math.round(subtotalCents * taxRate);
  return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Uses integer cents to avoid floating-point rounding drift',
      'Validates stock and price on backend before order creation',
      'Supports keyboard-friendly cart quantity updates',
    ],
    finalChallenge: 'Add coupon code validation with expiry windows and usage caps enforced server-side.',
  },
  {
    id: 'proj-realtime-chat',
    title: 'Real-Time Messaging Platform',
    level: 'Advanced',
    primaryLanguage: 'TypeScript / Firestore',
    estimatedHours: 10,
    description: 'Build a real-time multi-participant messaging workspace with scoped listeners, typing indicators, unread tracking, and strict participant rules.',
    requiredSkills: ['onSnapshot Listeners', 'Access Control', 'Message Ordering', 'Cleanup'],
    steps: [
      'Scope Firestore queries strictly to participantIds array-contains uid.',
      'Clean up snapshot listeners in useEffect returns to prevent memory leaks.',
      'Validate non-empty message lengths and strip unsafe URLs.',
      'Scroll intelligently only when the user is already near the bottom.',
    ],
    starterCode: `export function conversationIdForPair(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('__');
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Deterministic pair ID prevents duplicate DM threads',
      'Security rules restrict reads strictly to thread participants',
      'Listeners unsubscribe cleanly on unmount',
    ],
    finalChallenge: 'Add message search, soft-delete tombstones, and read-receipt timestamps.',
  },
  {
    id: 'proj-db-dashboard',
    title: 'Relational Analytics Dashboard',
    level: 'Advanced',
    primaryLanguage: 'SQL / TypeScript',
    estimatedHours: 10,
    description: 'Write parameterized SQL aggregations (window functions, CTEs, cohort retention) and visualize results in a clean KPI workspace.',
    requiredSkills: ['SQL CTEs', 'Window Functions', 'Indexing', 'Query Safety'],
    steps: [
      'Model orders, users, and events tables with proper foreign keys and indexes.',
      'Write a monthly revenue CTE with MoM growth via LAG().',
      'Parameterize every date-range filter to prevent SQL injection.',
      'Format all numeric KPI cards with tabular-nums.',
    ],
    starterCode: `WITH monthly_revenue AS (
  SELECT
    DATE_TRUNC('month', created_at) AS month,
    SUM(total_cents) AS revenue_cents
  FROM orders
  WHERE status = 'paid'
  GROUP BY 1
)
SELECT
  month,
  revenue_cents,
  LAG(revenue_cents) OVER (ORDER BY month) AS prev_month_cents
FROM monthly_revenue
ORDER BY month DESC;`,
    editorLanguage: 'sql',
    runnableInBrowser: false,
    checklist: [
      'Uses CTE and LAG() window function cleanly',
      'Zero string-concatenated SQL filters',
      'Indexes foreign key and timestamp filter columns',
    ],
    finalChallenge: 'Add a 7-day rolling active user retention query using COUNT(DISTINCT user_id).',
  },
  {
    id: 'proj-rest-api',
    title: 'Production REST API Service',
    level: 'Advanced',
    primaryLanguage: 'Node.js / Express',
    estimatedHours: 10,
    description: 'Build a hardened Express + TypeScript API with Zod schema validation, per-IP rate limiting, structured error envelopes, and health probes.',
    requiredSkills: ['Express Middleware', 'Zod Validation', 'HTTP Semantics', 'Rate Limiting'],
    steps: [
      'Create /api/health and /api/v1/resources endpoints.',
      'Validate request bodies, query params, and IDs with Zod.',
      'Add centralized error middleware returning consistent JSON errors without leaking stack traces.',
      'Write integration tests covering 200, 400, 401, 404, and 429 responses.',
    ],
    starterCode: `import { z } from 'zod';

export const CreateItemSchema = z.object({
  title: z.string().min(2).max(120),
  category: z.enum(['guide', 'tool', 'template']),
});

export function validateCreateItem(payload: unknown) {
  return CreateItemSchema.safeParse(payload);
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Strict input schema validation on all write endpoints',
      'Proper HTTP status codes and consistent error shape',
      'Rate limiter protects expensive endpoints',
    ],
    finalChallenge: 'Add cursor pagination, ETag caching headers, and OpenAPI JSON documentation.',
  },
  {
    id: 'proj-saas-workspace',
    title: 'Multi-Tenant SaaS Starter',
    level: 'Advanced',
    primaryLanguage: 'TypeScript / Architecture',
    estimatedHours: 16,
    description: 'Design a workspace-scoped SaaS architecture with RBAC (owner, admin, member, viewer), audit trails, quota guards, and billing webhook safety.',
    requiredSkills: ['RBAC Design', 'Multi-Tenancy', 'Audit Logging', 'Webhook Verification'],
    steps: [
      'Scope every record by tenantId and validate membership in backend middleware.',
      'Enforce explicit role capability matrices instead of ad-hoc boolean checks.',
      'Verify webhook HMAC signatures over raw request bodies.',
      'Log sensitive actions (role change, deletion) to an append-only audit collection.',
    ],
    starterCode: `export type Role = 'owner' | 'admin' | 'member' | 'viewer';

const PERMISSIONS: Record<Role, string[]> = {
  owner: ['read', 'write', 'invite', 'billing', 'delete_workspace'],
  admin: ['read', 'write', 'invite'],
  member: ['read', 'write'],
  viewer: ['read'],
};

export function can(role: Role, action: string): boolean {
  return PERMISSIONS[role]?.includes(action) ?? false;
}`,
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    checklist: [
      'Deny-by-default RBAC helper used uniformly across routes',
      'Append-only audit trail captures actor and timestamp',
      'Tenant isolation enforced in both query and security rules',
    ],
    finalChallenge: 'Add invitation tokens with cryptographic randomness and 72-hour expiration.',
  },
];
