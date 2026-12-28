import type {
  AcademyCourse,
  AcademyDiagramKey,
  AcademyLesson,
  AcademyLevel,
  AcademyTrackCategory,
} from '../../types';

interface LessonSeed {
  title: string;
  level: AcademyLevel;
  durationMin: number;
  intro: string;
  explanation: string[];
  terms: [string, string][];
  realWorld: string[];
  codeTitle: string;
  code: string;
  output?: string;
  walkthrough: [string, string][];
  mistakes: string[];
  solutionCode?: string;
  quizQ: string;
  quizOpts: [string, string?][];
  correctIdx: number;
  quizExp: string;
  summary: string[];
  diagram?: AcademyDiagramKey;
}

interface TrackSeed {
  id: string;
  title: string;
  languageLabel: string;
  versionNote: string;
  category: AcademyTrackCategory;
  difficulty: AcademyLevel;
  description: string;
  instructorName: string;
  instructorRole: string;
  popularityRank: number;
  publishedAt: string;
  editorLanguage: AcademyLesson['editorLanguage'];
  runnableInBrowser: boolean;
  prerequisites: string[];
  outcomes: string[];
  modules: {
    title: string;
    level: AcademyLevel;
    description: string;
    lessons: LessonSeed[];
  }[];
}

export function buildCourse(seed: TrackSeed): AcademyCourse {
  return {
    id: seed.id,
    slug: seed.id,
    title: seed.title,
    languageLabel: seed.languageLabel,
    versionNote: seed.versionNote,
    category: seed.category,
    difficulty: seed.difficulty,
    format: seed.runnableInBrowser ? 'Interactive Lesson' : 'Guided Guide',
    description: seed.description,
    instructorName: seed.instructorName,
    instructorRole: seed.instructorRole,
    popularityRank: seed.popularityRank,
    publishedAt: seed.publishedAt,
    prerequisites: seed.prerequisites,
    outcomes: seed.outcomes,
    modules: seed.modules.map((m, mi) => ({
      id: `${seed.id}-m${mi + 1}`,
      number: mi + 1,
      title: m.title,
      level: m.level,
      description: m.description,
      lessons: m.lessons.map((l, li) => ({
        id: `${seed.id}-m${mi + 1}-l${li + 1}`,
        title: l.title,
        level: l.level,
        durationMin: l.durationMin,
        publishedAt: seed.publishedAt,
        environmentNote: `${seed.languageLabel} (${seed.versionNote})`,
        intro: l.intro,
        explanation: l.explanation,
        terminology: l.terms.map(([term, definition]) => ({ term, definition })),
        realWorldExamples: l.realWorld,
        codeExample: {
          title: l.codeTitle,
          language: seed.editorLanguage,
          code: l.code,
          output: l.output,
          walkthrough: l.walkthrough.map(([lineLabel, explanation]) => ({ lineLabel, explanation })),
        },
        commonMistakes: l.mistakes,
        diagram: l.diagram ?? 'none',
        editorLanguage: seed.editorLanguage,
        runnableInBrowser: seed.runnableInBrowser,
        starterCode: l.code,
        solutionCode: l.solutionCode ?? l.code,
        exercises: [
          {
            id: `${seed.id}-m${mi + 1}-l${li + 1}-ex1`,
            type: 'mcq',
            prompt: l.quizQ,
            options: l.quizOpts.map(([label, whyWrong]) => ({ label, whyWrong })),
            correctIndex: l.correctIdx,
            explanation: l.quizExp,
          },
          {
            id: `${seed.id}-m${mi + 1}-l${li + 1}-ex2`,
            type: 'match_terms',
            prompt: `Verify core terminology from "${l.title}".`,
            matchPairs: l.terms.slice(0, 3).map(([term, definition]) => ({ term, definition })),
            explanation: `Mastering precise terminology makes debugging and reading ${seed.languageLabel} documentation far faster.`,
          },
        ],
        knowledgeCheck: {
          question: l.quizQ,
          options: l.quizOpts.map(([label, whyWrong]) => ({ label, whyWrong })),
          correctIndex: l.correctIdx,
          explanation: l.quizExp,
        },
        summary: l.summary,
      })),
    })),
  };
}

export const BEGINNER_AND_CORE_COURSES: AcademyCourse[] = [
  // 1. HTML (Beginner)
  buildCourse({
    id: 'html',
    title: 'HTML5 Foundations to Accessibility',
    languageLabel: 'HTML',
    versionNote: 'HTML5 Living Standard',
    category: 'Beginner',
    difficulty: 'Beginner',
    description: 'Author semantic documents, accessible forms, media embeds, tables, and SEO-friendly structure across all 5 mastery levels.',
    instructorName: 'Marcus Reid',
    instructorRole: 'Accessibility Specialist',
    popularityRank: 2,
    publishedAt: '2026-11-28',
    editorLanguage: 'html',
    runnableInBrowser: true,
    prerequisites: ['None'],
    outcomes: ['Write semantic HTML5 landmarks', 'Build accessible forms with labels & ARIA', 'Structure SEO-ready metadata'],
    modules: [
      {
        title: 'Document Structure & Semantic Elements',
        level: 'Beginner',
        description: 'Build clear, machine-readable web pages using landmarks instead of endless divs.',
        lessons: [
          {
            title: 'HTML Skeleton & Semantic Landmarks',
            level: 'Beginner',
            durationMin: 12,
            intro: 'HTML defines the meaning and structure of web content so browsers, search engines, and screen readers understand every section.',
            explanation: [
              'Every document opens with <!doctype html>, <html lang="en">, <head> metadata, and a <body> containing visible landmarks like <header>, <nav>, <main>, <article>, and <footer>.',
              'Replacing generic <div> wrappers with semantic elements gives keyboard and screen-reader users effortless navigation.',
            ],
            terms: [
              ['Semantic HTML', 'Using tags that describe meaning rather than purely visual layout.'],
              ['Landmark', 'A top-level region (<main>, <nav>, <footer>) assistive tech can jump to directly.'],
            ],
            realWorld: ['News articles using <article> and <time>.', 'App shells exposing one unique <main> landmark.'],
            codeTitle: 'Semantic page skeleton',
            code: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><title>Semantic Page</title></head>
<body style="font-family:system-ui;background:#0f1117;color:#f4f4f6;padding:1.5rem">
  <header><h1>Creator Journal</h1></header>
  <main>
    <article>
      <h2>Why Semantics Matter</h2>
      <p>Screen readers navigate landmarks instantly.</p>
    </article>
  </main>
  <footer style="color:#9ca3af;margin-top:1rem">© 2026 CreatorSpace</footer>
</body>
</html>`,
            walkthrough: [['header/main/footer', 'Declares clear document regions.'], ['article', 'Wraps self-contained content.']],
            mistakes: ['Using multiple <h1> tags haphazardly instead of a logical heading outline.', 'Using clickable <div> elements instead of <button>.'],
            quizQ: 'Which element marks the primary unique content of a page?',
            quizOpts: [['<main>'], ['<div>', 'div carries no semantic meaning.'], ['<span>', 'span is an inline wrapper.']],
            correctIdx: 0,
            quizExp: 'Each page should expose a single primary <main> landmark for accessibility.',
            summary: ['Always start with <!doctype html> and lang.', 'Prefer semantic landmarks over generic divs.'],
            diagram: 'dom-tree',
          },
        ],
      },
      {
        title: 'Links, Images & Lists',
        level: 'Elementary',
        description: 'Connect pages, serve descriptive media, and organize structured lists.',
        lessons: [
          {
            title: 'Accessible Media, Alt Text & Navigation Links',
            level: 'Elementary',
            durationMin: 11,
            intro: 'Thoughtful alt text and clear anchor labels make pages usable when images fail to load or when browsed via audio.',
            explanation: ['Informative images need concise alt descriptions; purely decorative images use alt="".', 'External links opening new tabs should include rel="noopener noreferrer".'],
            terms: [['alt Attribute', 'Text fallback read aloud by screen readers and shown if an image fails.'], ['Lazy Loading', 'Deferring offscreen image downloads via loading="lazy".']],
            realWorld: ['Product photos describing color and model.', 'Navigation menus using <ul> inside <nav>.'],
            codeTitle: 'Accessible link and list markup',
            code: `<nav aria-label="Primary" style="font-family:system-ui;background:#0f1117;color:#f4f4f6;padding:1.25rem">
  <ul style="display:flex;gap:1rem;list-style:none;padding:0;margin:0">
    <li><a href="#docs" style="color:#a78bfa">Documentation</a></li>
    <li><a href="#guides" style="color:#a78bfa">Guides</a></li>
  </ul>
</nav>`,
            walkthrough: [['aria-label="Primary"', 'Names the navigation landmark cleanly.']],
            mistakes: ['Writing generic link text like "click here".', 'Omitting alt attributes completely.'],
            quizQ: 'What alt attribute should a purely decorative border image have?',
            quizOpts: [['alt="" (empty string)'], ['alt="image123.png"', 'Filenames add noisy clutter for screen readers.']],
            correctIdx: 0,
            quizExp: 'Empty alt="" tells assistive tech to safely skip decorative graphics.',
            summary: ['Name links after their destination.', 'Use empty alt="" for decorative images.'],
          },
        ],
      },
      {
        title: 'Forms & Native Validation',
        level: 'Intermediate',
        description: 'Collect structured user input with explicit labels and HTML5 constraints.',
        lessons: [
          {
            title: 'Accessible Forms, Labels & Input Types',
            level: 'Intermediate',
            durationMin: 14,
            intro: 'Native HTML form attributes deliver instant mobile keyboards, autofill hints, and validation without extra JavaScript.',
            explanation: ['Connect every <label for="id"> to its control id so clicking the label focuses the input and screen readers announce its purpose.', 'Use semantic types (email, number, url, date) and autocomplete attributes.'],
            terms: [['Label Association', 'Linking <label for="..."> directly to an input id.'], ['Constraint Validation', 'Built-in browser checks such as required, minlength, and pattern.']],
            realWorld: ['Sign-up forms prompting email keyboards on mobile.'],
            codeTitle: 'Labeled accessible form',
            code: `<form style="font-family:system-ui;background:#0f1117;color:#f4f4f6;padding:1.25rem;display:grid;gap:.6rem;max-width:300px">
  <label for="email">Work Email</label>
  <input id="email" type="email" required placeholder="you@domain.com" style="padding:.5rem;border-radius:6px;border:1px solid #333;background:#181822;color:#fff" />
  <button type="submit" style="padding:.55rem;background:#8b5cf6;color:#fff;border:0;border-radius:6px">Subscribe</button>
</form>`,
            walkthrough: [['for="email" / id="email"', 'Creates programmatic label binding.']],
            mistakes: ['Replacing <label> with placeholder text, which vanishes as soon as users type.'],
            quizQ: 'Why should placeholders never replace <label> elements?',
            quizOpts: [['Placeholders disappear when typing and weaken screen-reader accessibility'], ['Placeholders cannot accept English characters', 'Placeholders accept any text.']],
            correctIdx: 0,
            quizExp: 'Always keep persistent visible <label> tags bound to each input.',
            summary: ['Pair every input with a visible label.', 'Always validate again on the server.'],
          },
        ],
      },
      {
        title: 'Accessibility (ARIA) & Keyboard UX',
        level: 'Advanced',
        description: 'Apply ARIA roles, live regions, and focus order thoughtfully.',
        lessons: [
          {
            title: 'ARIA Rules & Live Status Regions',
            level: 'Advanced',
            durationMin: 15,
            intro: 'The first rule of ARIA: use native HTML elements whenever one already exists before reaching for ARIA attributes.',
            explanation: ['Use aria-live="polite" on toast/status messages so screen readers announce updates without stealing focus.', 'Use aria-expanded on accordion buttons and aria-current="page" on active nav links.'],
            terms: [['aria-live', 'Notifies assistive technology when dynamic text changes on screen.']],
            realWorld: ['Checkout confirmation messages announced via role="status".'],
            codeTitle: 'Live announcement region',
            code: `<div role="status" aria-live="polite" style="font-family:system-ui;background:#15151d;color:#6ee7b7;padding:1rem;border-radius:8px">
  Saved draft successfully.
</div>`,
            walkthrough: [['role="status"', 'Announces changes politely without interrupting.']],
            mistakes: ['Adding tabindex="1" positive values that break natural keyboard flow.'],
            quizQ: 'What is the first rule of using ARIA?',
            quizOpts: [['Use native semantic HTML first whenever possible'], ['Add role attributes to every div', 'Over-applying ARIA degrades screen reader output.']],
            correctIdx: 0,
            quizExp: 'Native buttons, links, and inputs include keyboard and role semantics automatically.',
            summary: ['Native HTML beats custom ARIA widgets.', 'Use aria-live="polite" for non-urgent status updates.'],
          },
        ],
      },
      {
        title: 'Performance, SEO Metadata & Structured Data',
        level: 'Expert',
        description: 'Optimize OpenGraph cards, resource hints, and Core Web Vitals markup.',
        lessons: [
          {
            title: 'OpenGraph Meta Tags & Resource Hints',
            level: 'Expert',
            durationMin: 13,
            intro: 'Well-crafted head metadata drives crisp link previews and faster initial page loads.',
            explanation: ['Include <meta name="description">, og:title, og:description, og:image, and canonical links.', 'Use width/height on images to eliminate Cumulative Layout Shift (CLS).'],
            terms: [['CLS', 'Cumulative Layout Shift—unexpected visual jumping while media loads.'], ['OpenGraph', 'Meta protocol powering social link preview cards.']],
            realWorld: ['Rich cards when sharing GitHub repos or Academy certificates.'],
            codeTitle: 'SEO & OpenGraph block',
            code: `<!-- Place inside <head> -->
<title>CreatorSpace Academy</title>
<meta name="description" content="Learn 34 programming tracks interactively." />
<meta property="og:title" content="CreatorSpace Academy" />
<meta property="og:type" content="website" />`,
            walkthrough: [['og:title', 'Controls card headline when shared on social feeds.']],
            mistakes: ['Omitting image dimensions, causing text jumps as hero photos download.'],
            quizQ: 'How do width and height attributes on <img> help performance?',
            quizOpts: [['They reserve space before download, preventing layout shifts (CLS)'], ['They compress PNGs automatically', 'Compression happens at build/CDN time.']],
            correctIdx: 0,
            quizExp: 'Reserved aspect ratio prevents jarring visual jumps during page load.',
            summary: ['Reserve image space with width/height.', 'Include OpenGraph metadata for clean sharing.'],
          },
        ],
      },
    ],
  }),

  // 2. CSS (Beginner)
  buildCourse({
    id: 'css',
    title: 'CSS3 Layout, Design Systems & Motion',
    languageLabel: 'CSS',
    versionNote: 'CSS3 / Grid Level 2 / Container Queries',
    category: 'Beginner',
    difficulty: 'Beginner',
    description: 'Master the box model, Flexbox, CSS Grid, custom properties, responsive design, animations, and modern fluid typography.',
    instructorName: 'Sora Takahashi',
    instructorRole: 'Design Engineer',
    popularityRank: 3,
    publishedAt: '2026-11-27',
    editorLanguage: 'css',
    runnableInBrowser: false,
    prerequisites: ['Basic HTML5'],
    outcomes: ['Control spacing with border-box', 'Build complex layouts with Flexbox & Grid', 'Maintain dual-theme tokens via custom properties'],
    modules: [
      {
        title: 'Selectors, Cascade & Box Model',
        level: 'Beginner',
        description: 'Understand sizing, margin collapsing, specificity, and box-sizing.',
        lessons: [
          {
            title: 'The Box Model & box-sizing: border-box',
            level: 'Beginner',
            durationMin: 12,
            intro: 'Every HTML element is a rectangular box made of content, padding, border, and margin.',
            explanation: ['Setting box-sizing: border-box globally ensures padding and borders are included inside declared width—eliminating overflow headaches.', 'Specificity resolves conflicts in order: inline > ID > class/attribute > element.'],
            terms: [['border-box', 'Includes padding and border inside an element’s declared width/height.'], ['Specificity', 'Weight score determining which CSS rule wins when multiple match.']],
            realWorld: ['Resetting *, *::before, *::after { box-sizing: border-box; } in every stylesheet.'],
            codeTitle: 'Global box-sizing reset',
            code: `*, *::before, *::after {
  box-sizing: border-box;
}
.card {
  width: 320px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
}`,
            walkthrough: [['border-box', 'Total rendered width stays exactly 320px.']],
            mistakes: ['Overusing !important to fight overly specific ID selectors.'],
            quizQ: 'With box-sizing: border-box, what is the rendered width of a 300px box with 20px padding?',
            quizOpts: [['300px'], ['340px', '340px happens under content-box, not border-box.']],
            correctIdx: 0,
            quizExp: 'border-box absorbs padding and border inside the declared 300px width.',
            summary: ['Always enable border-box.', 'Prefer flat class selectors to keep specificity predictable.'],
          },
        ],
      },
      {
        title: 'Flexbox One-Dimensional Layout',
        level: 'Elementary',
        description: 'Align headers, toolbars, and cards gracefully along a single axis.',
        lessons: [
          {
            title: 'Main Axis, Cross Axis & gap',
            level: 'Elementary',
            durationMin: 14,
            intro: 'Flexbox excels at aligning rows or columns of items with clean spacing via gap.',
            explanation: ['justify-content aligns along the main axis; align-items aligns along the cross axis.', 'Use flex-wrap: wrap so toolbars adapt gracefully on small phones.'],
            terms: [['Main Axis', 'Direction defined by flex-direction (row by default).'], ['gap', 'Clean gutter spacing applied strictly between flex/grid siblings.']],
            realWorld: ['Navigation headers with brand left and actions right.'],
            codeTitle: 'Responsive navbar layout',
            code: `.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}`,
            walkthrough: [['justify-content', 'Distributes brand and CTA neatly.']],
            mistakes: ['Forgetting min-width: 0 on flex children containing truncated text.'],
            quizQ: 'Which property aligns flex items along the cross axis?',
            quizOpts: [['align-items'], ['justify-content', 'justify-content controls the main axis.']],
            correctIdx: 0,
            quizExp: 'In a row flex container, align-items centers vertically.',
            summary: ['Use gap instead of fragile child margins.', 'Set min-width: 0 on truncating flex children.'],
          },
        ],
      },
      {
        title: 'CSS Grid Two-Dimensional Layout',
        level: 'Intermediate',
        description: 'Construct dashboards, galleries, and fluid auto-fit card grids.',
        lessons: [
          {
            title: 'repeat(auto-fit, minmax()) Fluid Grids',
            level: 'Intermediate',
            durationMin: 15,
            intro: 'CSS Grid creates responsive multi-column layouts often without a single media query.',
            explanation: ['grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)) automatically wraps columns whenever space gets tight.'],
            terms: [['fr Unit', 'Fractional share of remaining free space inside a grid container.']],
            realWorld: ['Academy course grids and portfolio galleries.'],
            codeTitle: 'Fluid card grid',
            code: `.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}`,
            walkthrough: [['minmax(260px, 1fr)', 'Cards never shrink below 260px and stretch evenly to fill space.']],
            mistakes: ['Hardcoding fixed pixel column counts that overflow mobile screens.'],
            quizQ: 'What does the 1fr unit represent in CSS Grid?',
            quizOpts: [['One equal fraction of available remaining grid space'], ['One font root pixel', 'That is 1rem, not 1fr.']],
            correctIdx: 0,
            quizExp: 'fr units distribute leftover space proportionally.',
            summary: ['Use Grid for 2D page structures and Flexbox for 1D toolbars.'],
          },
        ],
      },
      {
        title: 'Custom Properties & Theming',
        level: 'Advanced',
        description: 'Build dark/light design tokens with CSS variables.',
        lessons: [
          {
            title: 'Semantic Tokens with var()',
            level: 'Advanced',
            durationMin: 13,
            intro: 'Custom properties let an entire app switch palettes instantaneously without duplicating selectors.',
            explanation: ['Store semantic roles (--bg-canvas, --text-primary) rather than raw color names (--purple-500) so themes swap cleanly.'],
            terms: [['Design Token', 'Named CSS variable representing a reusable color, radius, or spacing decision.']],
            realWorld: ['Dark/light workspace switching on root .dark class.'],
            codeTitle: 'Dual-theme CSS tokens',
            code: `:root {
  --bg-canvas: #f8fafc;
  --text-primary: #0f172a;
}
.dark {
  --bg-canvas: #0b0b0f;
  --text-primary: #f4f4f6;
}`,
            walkthrough: [['.dark override', 'Redefines tokens dynamically when toggled.']],
            mistakes: ['Inverting themes with filter: invert(1), which breaks photos and shadows.'],
            quizQ: 'Why name variables --bg-surface instead of --dark-gray?',
            quizOpts: [['Semantic names stay accurate across both light and dark themes'], ['Browsers disallow color words in variable names', 'Any identifier is valid syntax.']],
            correctIdx: 0,
            quizExp: 'Semantic tokens decouple UI purpose from concrete hex values.',
            summary: ['Define semantic tokens for themes.', 'Never invert pages with CSS filter hacks.'],
          },
        ],
      },
      {
        title: 'Animations, Container Queries & Reduced Motion',
        level: 'Expert',
        description: 'Ship GPU-smooth transitions that respect user comfort settings.',
        lessons: [
          {
            title: 'Performant Animations & prefers-reduced-motion',
            level: 'Expert',
            durationMin: 14,
            intro: 'Animate transform and opacity for 60fps compositing, and honor reduced-motion accessibility preferences.',
            explanation: ['Animating width/top/left triggers expensive browser layout reflows. Stick to transform and opacity.', 'Wrap decorative motion inside @media (prefers-reduced-motion: no-preference).'],
            terms: [['Compositor Layer', 'GPU-accelerated layer allowing transform/opacity animations without reflow.']],
            realWorld: ['Smooth drawer slides and subtle card hover lifts.'],
            codeTitle: 'Accessible motion rule',
            code: `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`,
            walkthrough: [['prefers-reduced-motion', 'Prevents vestibular discomfort for sensitive users.']],
            mistakes: ['Animating box-shadow or height inside long continuous keyframes.'],
            quizQ: 'Which two CSS properties animate smoothly on the GPU without layout reflow?',
            quizOpts: [['transform and opacity'], ['top and width', 'Both trigger costly layout recalculations.']],
            correctIdx: 0,
            quizExp: 'Compositor-only properties maintain buttery frame rates.',
            summary: ['Animate transform & opacity only.', 'Respect prefers-reduced-motion.'],
          },
        ],
      },
    ],
  }),

  // 3. Python (Beginner)
  buildCourse({
    id: 'python',
    title: 'Python 3.12 Complete Track',
    languageLabel: 'Python',
    versionNote: 'Python 3.12',
    category: 'Beginner',
    difficulty: 'Beginner',
    description: 'Readable, versatile Python covering syntax, collections, functions, OOP, comprehensions, async I/O, typing, and testing.',
    instructorName: 'Dr. Priya Nair',
    instructorRole: 'Staff Python Engineer',
    popularityRank: 4,
    publishedAt: '2026-12-02',
    editorLanguage: 'python',
    runnableInBrowser: false,
    prerequisites: ['None'],
    outcomes: ['Write idiomatic PEP 8 Python', 'Manipulate lists, dicts, and comprehensions', 'Build typed, tested Python modules'],
    modules: [
      {
        title: 'Foundations, Variables & f-strings',
        level: 'Beginner',
        description: 'Learn indentation-based syntax, dynamic types, and clean string formatting.',
        lessons: [
          {
            title: 'Python Syntax, Indentation & Types',
            level: 'Beginner',
            durationMin: 12,
            intro: 'Python uses clean indentation (4 spaces) instead of braces to define code blocks, prioritizing human readability.',
            explanation: ['Core types include int, float, str, bool, and None. Use f-strings (f"Hello {name}") for readable formatting.'],
            terms: [['PEP 8', 'Python’s official style guide recommending 4-space indentation and snake_case.'], ['f-string', 'Formatted string literal interpolating expressions inside {}.']],
            realWorld: ['Automation scripts, backend APIs, and ML pipelines.'],
            codeTitle: 'Variables and f-strings',
            code: `name = "Ada"
completed = 4
progress = 0.8
print(f"{name} completed {completed} lessons ({progress:.0%})")`,
            output: 'Ada completed 4 lessons (80%)',
            walkthrough: [['progress:.0%', 'Formats a float directly as a clean percentage.']],
            mistakes: ['Mixing tabs and spaces inside the same file, raising IndentationError.'],
            quizQ: 'How does Python delimit code blocks like if bodies and functions?',
            quizOpts: [['Consistent indentation (4 spaces recommended)'], ['Curly braces { }', 'Curly braces create dicts or sets in Python.']],
            correctIdx: 0,
            quizExp: 'Whitespace indentation defines block structure in Python.',
            summary: ['Use 4 spaces consistently.', 'Use f-strings for formatted text.'],
          },
        ],
      },
      {
        title: 'Lists, Tuples, Dicts & Sets',
        level: 'Elementary',
        description: 'Select the right built-in collection for ordering, immutability, and fast lookup.',
        lessons: [
          {
            title: 'Collections & List Comprehensions',
            level: 'Elementary',
            durationMin: 15,
            intro: 'Python’s list and dict comprehensions express transformations concisely without boilerplate loops.',
            explanation: ['Use list for ordered mutable sequences, tuple for fixed records, dict for O(1) key-value lookup, and set for unique membership tests.'],
            terms: [['Comprehension', 'Compact expression building a new list, set, or dict from an iterable.']],
            realWorld: ['Deduplicating emails with set(emails).'],
            codeTitle: 'Filtering with comprehensions',
            code: `scores = [52, 88, 95, 67, 74]
passing = [s for s in scores if s >= 70]
print("Passing:", passing, "Count:", len(passing))`,
            output: 'Passing: [88, 95, 74] Count: 3',
            walkthrough: [['[s for s in scores if s >= 70]', 'Builds a new list keeping only scores >= 70.']],
            mistakes: ['Using a mutable list as a default function argument (def f(items=[]):).'],
            quizQ: 'Which Python collection guarantees unique elements with fast membership checks?',
            quizOpts: [['set'], ['list', 'Lists allow duplicates and scan in O(n).']],
            correctIdx: 0,
            quizExp: 'Sets use hashing to store unique elements with O(1) average lookup.',
            summary: ['Pick set for membership, dict for mapping, tuple for fixed data.'],
          },
        ],
      },
      {
        title: 'Functions, Modules & Exceptions',
        level: 'Intermediate',
        description: 'Write reusable functions with default None guards and clean error handling.',
        lessons: [
          {
            title: 'Functions, Default Args & try/except',
            level: 'Intermediate',
            durationMin: 16,
            intro: 'Clean Python catches specific exception types (ValueError, KeyError) instead of bare except blocks.',
            explanation: ['Never use [] or {} as a default parameter value; default to None and initialize inside the function body.'],
            terms: [['Context Manager (with)', 'Automatically closes files, locks, and DB connections even on errors.']],
            realWorld: ['Safely reading JSON configs with with open(...) as f:.'],
            codeTitle: 'Safe division helper',
            code: `def safe_divide(a: float, b: float) -> float | None:
    try:
        return a / b
    except ZeroDivisionError:
        return None

print(safe_divide(10, 2), safe_divide(10, 0))`,
            output: '5.0 None',
            walkthrough: [['except ZeroDivisionError', 'Catches only the expected failure path.']],
            mistakes: ['Writing bare except: which silently swallows KeyboardInterrupt and real bugs.'],
            quizQ: 'Why should you avoid def add(item, bucket=[]): in Python?',
            quizOpts: [['The default list is created once and shared across every call'], ['Lists cannot be passed to functions', 'Lists are valid arguments.']],
            correctIdx: 0,
            quizExp: 'Default mutable objects persist across invocations; use bucket=None instead.',
            summary: ['Catch specific exception types.', 'Default mutable arguments to None.'],
          },
        ],
      },
      {
        title: 'Object-Oriented Python & Dataclasses',
        level: 'Advanced',
        description: 'Model structured records cleanly using @dataclass and protocols.',
        lessons: [
          {
            title: 'Dataclasses & Type Hints',
            level: 'Advanced',
            durationMin: 15,
            intro: 'Python’s @dataclass decorator eliminates repetitive __init__, __repr__, and __eq__ boilerplate.',
            explanation: ['Combine @dataclass(frozen=True) with typing annotations to build immutable, self-documenting value objects.'],
            terms: [['Dataclass', 'Decorator generating boilerplate methods automatically from type-annotated fields.']],
            realWorld: ['API DTOs, config objects, and ML hyperparameter configs.'],
            codeTitle: 'Immutable course dataclass',
            code: `from dataclasses import dataclass

@dataclass(frozen=True)
class CourseMeta:
    slug: str
    lessons: int

c = CourseMeta(slug="python", lessons=24)
print(c)`,
            output: "CourseMeta(slug='python', lessons=24)",
            walkthrough: [['frozen=True', 'Prevents accidental field mutation after creation.']],
            mistakes: ['Assuming Python type hints are enforced at runtime without mypy/pyright or Pydantic.'],
            quizQ: 'What does @dataclass(frozen=True) guarantee?',
            quizOpts: [['Instances become read-only after creation'], ['Code compiles to C automatically', 'Dataclasses remain interpreted Python.']],
            correctIdx: 0,
            quizExp: 'frozen=True raises FrozenInstanceError if code tries to overwrite attributes.',
            summary: ['Use dataclasses for clean data models.', 'Pair type hints with mypy/pyright in CI.'],
          },
        ],
      },
      {
        title: 'Generators, Asyncio & pytest',
        level: 'Expert',
        description: 'Process large streams lazily with yield and test reliably with pytest.',
        lessons: [
          {
            title: 'Generators & Memory-Efficient Pipelines',
            level: 'Expert',
            durationMin: 16,
            intro: 'Generators produce items one at a time using yield—handling multi-gigabyte log files in constant memory.',
            explanation: ['Unlike returning a full list, a generator pauses execution between next() calls without allocating the whole dataset.'],
            terms: [['yield', 'Pauses a generator function and emits one value lazily to the caller.']],
            realWorld: ['Streaming CSV rows or database cursors cleanly.'],
            codeTitle: 'Lazy line filter',
            code: `def even_squares(limit: int):
    for n in range(limit):
        if n % 2 == 0:
            yield n * n

print(list(even_squares(10)))`,
            output: '[0, 4, 16, 36, 64]',
            walkthrough: [['yield n * n', 'Computes each squared value only on demand.']],
            mistakes: ['Iterating over the same generator object twice and finding it empty the second time.'],
            quizQ: 'What is the main advantage of yield over building and returning a list?',
            quizOpts: [['Constant memory usage because values are computed lazily one by one'], ['Faster random indexing like gen[50]', 'Generators cannot be indexed directly.']],
            correctIdx: 0,
            quizExp: 'Generators avoid holding every element in RAM simultaneously.',
            summary: ['Use generators for large streams.', 'Remember generators are single-pass iterators.'],
          },
        ],
      },
    ],
  }),

  // 4. Scratch (Beginner)
  buildCourse({
    id: 'scratch',
    title: 'Scratch Visual Logic & Game Design',
    languageLabel: 'Scratch',
    versionNote: 'Scratch 3.0 Concepts',
    category: 'Beginner',
    difficulty: 'Beginner',
    description: 'Build strong computational thinking—events, loops, conditionals, variables, cloning, and game loops—using visual block logic.',
    instructorName: 'Lina Morales',
    instructorRole: 'CS Education Lead',
    popularityRank: 12,
    publishedAt: '2026-10-20',
    editorLanguage: 'markdown',
    runnableInBrowser: false,
    prerequisites: ['None'],
    outcomes: ['Master event-driven sprites', 'Understand loops, broadcasts, and cloning', 'Transition smoothly from blocks to Python/JS'],
    modules: [
      {
        title: 'Events, Motion & Sprites', level: 'Beginner', description: 'Coordinate sprites on a 480×360 stage using Hat blocks.',
        lessons: [{ title: 'Stage Coordinates & Event Hat Blocks', level: 'Beginner', durationMin: 10, intro: 'Scratch teaches core programming structures visually before introducing syntax.', explanation: ['The stage center is (0, 0), x spans -240..240, y spans -180..180. Every script begins with an Event block like "when green flag clicked".'], terms: [['Sprite', 'Interactive character or object holding scripts, costumes, and sounds.'], ['Broadcast', 'Named message allowing one sprite to trigger logic in another.']], realWorld: ['Building interactive quizzes, stories, and arcade games.'], codeTitle: 'Pseudocode equivalent of a Scratch block stack', code: `WHEN green_flag_clicked:
  go_to_xy(0, 0)
  FOREVER:
    IF key_pressed("right arrow"):
      change_x_by(5)
    IF key_pressed("left arrow"):
      change_x_by(-5)`, walkthrough: [['FOREVER', 'Acts as the game loop polling inputs smoothly.']], mistakes: ['Putting initialization outside the green flag block so restarts begin in the wrong place.'], quizQ: 'What coordinates sit at the exact center of the Scratch stage?', quizOpts: [['(0, 0)'], ['(240, 180)', 'That is the top-right corner.']], correctIdx: 0, quizExp: 'Scratch uses a centered Cartesian grid.', summary: ['Reset sprite position/score on green flag.', 'Map block stacks directly to text code equivalents.'] }],
      },
      {
        title: 'Loops, Conditionals & Variables', level: 'Elementary', description: 'Track score, lives, and collision checks cleanly.',
        lessons: [{ title: 'Score Variables & Collision Detection', level: 'Elementary', durationMin: 11, intro: 'Variables remember game state such as score, timer, and remaining hearts.', explanation: ['Always initialize score to 0 at startup, and check "if touching [coin]" inside the loop.'], terms: [['Clone', 'Dynamic duplicate of a sprite useful for coins, enemies, or projectiles.']], realWorld: ['Platformer collectibles and dodge games.'], codeTitle: 'Coin pickup logic', code: `WHEN green_flag_clicked:
  set_variable(score, 0)
  FOREVER:
    IF touching("Coin"):
      change_variable(score, 1)
      hide_and_respawn("Coin")`, walkthrough: [['set_variable(score, 0)', 'Guarantees clean replays.']], mistakes: ['Forgetting a short wait or move-away after touch, causing score to spike +60 in 1 second.'], quizQ: 'Why reset score to 0 right after "when green flag clicked"?', quizOpts: [['So replaying the game always starts fresh'], ['To erase costumes', 'Costumes are unaffected by variables.']], correctIdx: 0, quizExp: 'Resetting state prevents leftover scores from previous runs.', summary: ['Initialize state before game loops.', 'Use broadcasts to decouple sprites.'] }],
      },
      {
        title: 'Custom Blocks & Cloning', level: 'Intermediate', description: 'Reuse parameterized actions with "My Blocks".',
        lessons: [{ title: 'My Blocks (Functions) & Clone Cleanup', level: 'Intermediate', durationMin: 12, intro: 'Scratch’s "My Blocks" introduce functions and parameters cleanly.', explanation: ['Always pair "create clone of myself" with "delete this clone" so you never exceed Scratch’s 300-clone limit.'], terms: [['Custom Block', 'Reusable named block sequence analogous to a function.']], realWorld: ['Spawning waves of asteroids or raindrops cleanly.'], codeTitle: 'Safe clone lifecycle', code: `WHEN I_start_as_a_clone:
  REPEAT UNTIL y_position < -170:
    change_y_by(-4)
  delete_this_clone()`, walkthrough: [['delete_this_clone()', 'Prevents hitting the 300-clone cap.']], mistakes: ['Leaving off-screen clones alive forever until spawning stops completely.'], quizQ: 'Why call "delete this clone" when a projectile leaves the screen?', quizOpts: [['To free memory and stay below the clone limit'], ['To save the file to disk', 'Clones exist only during runtime.']], correctIdx: 0, quizExp: 'Deleting expired clones keeps frame rate smooth.', summary: ['Use My Blocks to avoid duplicated stacks.', 'Always delete finished clones.'] }],
      },
      {
        title: 'Broadcasting & State Machines', level: 'Advanced', description: 'Coordinate menu, playing, paused, and game-over screens.',
        lessons: [{ title: 'Clean Game States with Broadcasts', level: 'Advanced', durationMin: 12, intro: 'A single state variable ("menu", "play", "over") prevents overlapping music and inputs.', explanation: ['Broadcast transitions ("start_game", "game_over") so every sprite responds cleanly.'], terms: [['State Machine', 'Design ensuring the program is in exactly one well-defined mode at a time.']], realWorld: ['Menu-to-level transitions in multi-stage games.'], codeTitle: 'State transitions', code: `broadcast("show_menu")
WHEN I_receive("start_game"):
  set_variable(game_state, "playing")
  show()`, walkthrough: [['game_state', 'Keeps controls inactive while on the menu.']], mistakes: ['Allowing player movement during the title screen.'], quizQ: 'What problem does a game_state variable solve?', quizOpts: [['Prevents actions from firing in the wrong screen mode'], ['Makes graphics 3D', 'Scratch stage is 2D.']], correctIdx: 0, quizExp: 'Explicit modes prevent chaotic overlapping behaviors.', summary: ['Broadcast named events for transitions.'] }],
      },
      {
        title: 'Bridging from Scratch to Python & JS', level: 'Expert', description: 'Translate visual blocks confidently into real text-based syntax.',
        lessons: [{ title: 'Mapping Blocks to Code', level: 'Expert', durationMin: 11, intro: 'Every programming idea you learn in Scratch maps 1-to-1 to JavaScript and Python.', explanation: ['"repeat 10" becomes a for loop, "if/else" stays if/else, and "My Blocks" become functions with parameters.'], terms: [['Abstraction', 'Hiding lower-level details behind a clear named concept.']], realWorld: ['Migrating an arcade prototype to HTML Canvas + JS.'], codeTitle: 'Side-by-side mental map', code: `Scratch "repeat (5)"  ->  for (let i = 0; i < 5; i++)
Scratch "if/else"     ->  if (cond) { } else { }
Scratch "broadcast"   ->  dispatchEvent("name")`, walkthrough: [['1-to-1 mapping', 'Core logic transfers directly.']], mistakes: ['Thinking you must relearn logic when switching languages.'], quizQ: 'Which Scratch concept maps directly to a function with parameters?', quizOpts: [['My Blocks'], ['Costumes', 'Costumes store visual frames, not logic.']], correctIdx: 0, quizExp: 'Custom blocks encapsulate reusable logic exactly like functions.', summary: ['Logic transfers across every programming language.'] }],
      },
    ],
  }),

  // 5. SQL (Beginner)
  buildCourse({
    id: 'sql',
    title: 'SQL & Relational Query Mastery',
    languageLabel: 'SQL',
    versionNote: 'ANSI SQL / PostgreSQL 16',
    category: 'Beginner',
    difficulty: 'Beginner',
    description: 'Query, join, aggregate, index, and optimize relational databases safely using parameterized queries, CTEs, and window functions.',
    instructorName: 'David Okafor',
    instructorRole: 'Staff Database Engineer',
    popularityRank: 5,
    publishedAt: '2026-11-30',
    editorLanguage: 'sql',
    runnableInBrowser: false,
    prerequisites: ['None'],
    outcomes: ['Write SELECT, JOIN, GROUP BY, and HAVING queries', 'Prevent SQL injection with bound parameters', 'Use CTEs and window functions for analytics'],
    modules: [
      {
        title: 'SELECT, WHERE & ORDER BY', level: 'Beginner', description: 'Retrieve exact rows and columns efficiently.',
        lessons: [{ title: 'Filtering Rows & Selecting Explicit Columns', level: 'Beginner', durationMin: 13, intro: 'SQL describes WHAT data you want; the database query planner decides HOW to fetch it fastest.', explanation: ['Specify explicit column names instead of SELECT * in production queries to minimize network bandwidth and stay resilient to schema changes.'], terms: [['Row / Tuple', 'A single record in a table.'], ['Primary Key', 'Unique identifier guaranteeing every row can be referenced unambiguously.']], realWorld: ['Loading a user’s recent orders sorted by created_at DESC.'], codeTitle: 'Clean filtered SELECT', code: `SELECT id, title, published_at
FROM courses
WHERE difficulty = 'Beginner'
ORDER BY published_at DESC
LIMIT 10;`, walkthrough: [['LIMIT 10', 'Bounds payload size safely.']], mistakes: ['Comparing NULL using = NULL instead of IS NULL.'], quizQ: 'How do you check for a missing NULL value in SQL?', quizOpts: [['WHERE deleted_at IS NULL'], ['WHERE deleted_at = NULL', 'In SQL three-valued logic, = NULL always evaluates to UNKNOWN.']], correctIdx: 0, quizExp: 'Always use IS NULL / IS NOT NULL.', summary: ['Avoid SELECT * in production.', 'Use IS NULL for missing values.'], diagram: 'relational-schema' }],
      },
      {
        title: 'JOINs & Foreign Keys', level: 'Elementary', description: 'Combine normalized tables cleanly.',
        lessons: [{ title: 'INNER JOIN vs LEFT JOIN', level: 'Elementary', durationMin: 15, intro: 'Normalized tables avoid duplicating data; JOINs reassemble related rows at query time.', explanation: ['INNER JOIN keeps only rows matching in both tables. LEFT JOIN keeps all rows from the left table and fills unmatched right columns with NULL.'], terms: [['Foreign Key', 'Column referencing the primary key of another table.']], realWorld: ['Listing every user along with their order count (including 0 orders via LEFT JOIN).'], codeTitle: 'LEFT JOIN aggregation', code: `SELECT u.username, COUNT(o.id) AS order_count
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.username;`, walkthrough: [['LEFT JOIN', 'Preserves users with zero orders.']], mistakes: ['Forgetting the ON clause, creating a massive Cartesian product.'], quizQ: 'Which JOIN keeps unmatched rows from the left table?', quizOpts: [['LEFT JOIN'], ['INNER JOIN', 'INNER JOIN drops unmatched rows.']], correctIdx: 0, quizExp: 'LEFT JOIN retains all left-table rows with NULLs for missing matches.', summary: ['Always specify explicit ON predicates.', 'Use LEFT JOIN when unmatched rows matter.'] }],
      },
      {
        title: 'Aggregations, GROUP BY & HAVING', level: 'Intermediate', description: 'Summarize datasets safely with aggregate filters.',
        lessons: [{ title: 'WHERE vs HAVING', level: 'Intermediate', durationMin: 13, intro: 'WHERE filters individual rows BEFORE grouping; HAVING filters aggregated groups AFTER grouping.', explanation: ['Use COUNT, SUM, AVG, MIN, and MAX with GROUP BY to compute metrics directly inside the database.'], terms: [['HAVING', 'Post-aggregation filter applied to GROUP BY buckets.']], realWorld: ['Finding instructors with at least 5 published courses.'], codeTitle: 'Filtering grouped counts', code: `SELECT category, COUNT(*) AS total
FROM courses
WHERE is_published = TRUE
GROUP BY category
HAVING COUNT(*) >= 3;`, walkthrough: [['HAVING COUNT(*) >= 3', 'Filters categories after counting.']], mistakes: ['Putting aggregate functions like COUNT(*) inside WHERE.'], quizQ: 'Which clause filters groups after GROUP BY?', quizOpts: [['HAVING'], ['WHERE', 'WHERE runs before aggregation.']], correctIdx: 0, quizExp: 'Use WHERE for row filters and HAVING for aggregate filters.', summary: ['WHERE runs first; HAVING filters groups.'] }],
      },
      {
        title: 'CTEs, Subqueries & Window Functions', level: 'Advanced', description: 'Write readable multi-step analytical queries.',
        lessons: [{ title: 'Window Functions: ROW_NUMBER & LAG', level: 'Advanced', durationMin: 16, intro: 'Window functions compute rankings and running totals across related rows without collapsing them into a single summary row.', explanation: ['Combine WITH CTEs for readability and OVER (PARTITION BY ... ORDER BY ...) for per-group analytics.'], terms: [['CTE', 'Common Table Expression introduced with WITH to name intermediate query steps.']], realWorld: ['Computing month-over-month revenue growth and per-category leaderboards.'], codeTitle: 'Top lesson rank per track', code: `SELECT course_id, title, duration_min,
  ROW_NUMBER() OVER (PARTITION BY course_id ORDER BY duration_min DESC) AS rn
FROM lessons;`, walkthrough: [['PARTITION BY course_id', 'Resets ranking independently for each course.']], mistakes: ['Trying to filter window results directly in WHERE—wrap inside a CTE first.'], quizQ: 'How do window functions differ from GROUP BY?', quizOpts: [['Window functions preserve every individual row alongside the computed metric'], ['Window functions delete duplicate rows', 'They never collapse rows.']], correctIdx: 0, quizExp: 'Use OVER() when you need both row detail and group context.', summary: ['CTEs make complex SQL self-documenting.', 'Window functions keep row granularity.'] }],
      },
      {
        title: 'Indexes, Transactions & Injection Defense', level: 'Expert', description: 'Run fast, atomic, SQL-injection-proof queries.',
        lessons: [{ title: 'Parameterized Queries & ACID Transactions', level: 'Expert', durationMin: 16, intro: 'Never concatenate user input directly into SQL strings—always bind parameters separately.', explanation: ['Wrap multi-step updates (like transferring balances) in BEGIN ... COMMIT transactions so either every step succeeds or all roll back cleanly.', 'Inspect EXPLAIN ANALYZE to confirm B-Tree indexes prevent full sequential scans on hot queries.'], terms: [['SQL Injection', 'Critical vulnerability where attacker input alters SQL command structure.'], ['ACID', 'Atomicity, Consistency, Isolation, Durability guarantees of relational transactions.']], realWorld: ['Preventing double-spending during checkout with transactions.'], codeTitle: 'Parameterized query pattern', code: `-- Always pass values via placeholders ($1, $2), never string concat
SELECT id, email FROM users WHERE email = $1;`, walkthrough: [['$1 placeholder', 'DB driver escapes data strictly as a value, never SQL syntax.']], mistakes: ['Building WHERE email = "${req.body.email}" with template strings.'], quizQ: 'What is the gold-standard defense against SQL injection?', quizOpts: [['Parameterized queries (prepared statements)'], ['Removing spaces from input', 'Attackers bypass naive string stripping easily.']], correctIdx: 0, quizExp: 'Bound parameters keep code and user data strictly separated.', summary: ['Always parameterize SQL inputs.', 'Wrap coupled writes inside transactions.'] }],
      },
    ],
  }),

  // 6. TypeScript (Intermediate)
  buildCourse({
    id: 'typescript',
    title: 'TypeScript 5 Type-Safe Engineering',
    languageLabel: 'TypeScript',
    versionNote: 'TypeScript 5.x (strict mode)',
    category: 'Intermediate',
    difficulty: 'Intermediate',
    description: 'Eliminate whole classes of runtime bugs with strict typing, discriminated unions, generics, narrowing, and utility types.',
    instructorName: 'Elena Vance',
    instructorRole: 'Principal Frontend Engineer',
    popularityRank: 6,
    publishedAt: '2026-12-03',
    editorLanguage: 'typescript',
    runnableInBrowser: false,
    prerequisites: ['JavaScript ES2024'],
    outcomes: ['Model domain states with discriminated unions', 'Write reusable generic functions', 'Eliminate unsafe any usage'],
    modules: [
      {
        title: 'Strict Types & Inference', level: 'Beginner', description: 'Annotate boundaries while letting TypeScript infer obvious locals.',
        lessons: [{ title: 'Interfaces, Type Aliases & unknown vs any', level: 'Beginner', durationMin: 13, intro: 'TypeScript checks types at compile time and erases them cleanly to standard JavaScript at runtime.', explanation: ['Enable strict: true in tsconfig.json. Never silence errors with any; prefer unknown and narrow explicitly with typeof or Zod.'], terms: [['unknown', 'Type-safe top type requiring narrowing before accessing properties.'], ['Structural Typing', 'Compatibility based on shape rather than nominal class name.']], realWorld: ['Typing REST API JSON responses safely.'], codeTitle: 'Safe narrowing over unknown', code: `function parseName(input: unknown): string {
  if (typeof input === "string" && input.trim().length > 0) {
    return input.trim();
  }
  return "Anonymous";
}
console.log(parseName("  Ada  "));`, walkthrough: [['typeof input === "string"', 'Narrows unknown safely to string.']], mistakes: ['Using as MyType assertions to lie to the compiler without validating runtime data.'], quizQ: 'Which type forces you to validate a value before calling methods on it?', quizOpts: [['unknown'], ['any', 'any turns off type checking completely.']], correctIdx: 0, quizExp: 'unknown preserves safety while handling untrusted inputs.', summary: ['Enable strict mode.', 'Prefer unknown + narrowing over any.'] }],
      },
      {
        title: 'Unions, Literals & Narrowing', level: 'Elementary', description: 'Make illegal UI states unrepresentable.',
        lessons: [{ title: 'Discriminated Unions & Exhaustiveness', level: 'Elementary', durationMin: 15, intro: 'Replace loose boolean flags (isLoading, isError, data) with a single discriminated union state.', explanation: ['A shared literal tag (status: "loading" | "ok" | "error") guarantees TypeScript knows exactly which fields exist in each branch.'], terms: [['Discriminated Union', 'Union of object types sharing a literal tag property for safe narrowing.']], realWorld: ['Modeling async API request states cleanly in React.'], codeTitle: 'Async state union', code: `type LoadState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string };`, walkthrough: [['status tag', 'Narrows data/message accurately in switch/if checks.']], mistakes: ['Combining independent booleans that allow impossible combos like loading + error.'], quizQ: 'What makes a union a "discriminated" union?', quizOpts: [['A shared literal property (like kind or status) narrowing each variant'], ['Using only numbers', 'Tags are usually string literals.']], correctIdx: 0, quizExp: 'Tag literals let TypeScript narrow variants exhaustively.', summary: ['Model mutually exclusive states with discriminated unions.'] }],
      },
      {
        title: 'Generics & Constraints', level: 'Intermediate', description: 'Write reusable helpers preserving precise input/output types.',
        lessons: [{ title: 'Generic Functions & keyof Constraints', level: 'Intermediate', durationMin: 16, intro: 'Generics act as type parameters so one utility works safely across any shape without losing inference.', explanation: ['Constrain generic keys with K extends keyof T to catch misspelled property names at compile time.'], terms: [['Generic (<T>)', 'Placeholder type supplied or inferred at each call site.']], realWorld: ['Typed API fetchers and collection pluck helpers.'], codeTitle: 'Safe property getter', code: `function pickKey<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { id: 1, name: "Ada" };
const name: string = pickKey(user, "name");`, walkthrough: [['K extends keyof T', 'Prevents passing non-existent keys.']], mistakes: ['Using generics needlessly when a concrete type is simpler.'], quizQ: 'What does K extends keyof T guarantee?', quizOpts: [['K must be a valid property key of T'], ['T must be a number', 'T can be any object type.']], correctIdx: 0, quizExp: 'keyof derives the exact union of valid property keys.', summary: ['Use generics when return types depend on input types.'] }],
      },
      {
        title: 'Utility Types & Mapped Types', level: 'Advanced', description: 'Derive DTOs directly from single-source domain models.',
        lessons: [{ title: 'Partial, Pick, Omit & Record', level: 'Advanced', durationMin: 14, intro: 'Built-in utility types keep create/update payloads synced automatically whenever domain types evolve.', explanation: ['Use Omit<User, "id"> for creation forms, Partial<Settings> for PATCH updates, and Record<string, number> for dictionaries.'], terms: [['Utility Type', 'Compile-time type transformer built into TypeScript.']], realWorld: ['Generating PATCH update types without duplicating interfaces.'], codeTitle: 'Derived PATCH type', code: `interface Profile { id: string; bio: string; country: string; }
type ProfilePatch = Partial<Omit<Profile, "id">>;
const update: ProfilePatch = { bio: "Building tools" };`, walkthrough: [['Omit + Partial', 'Disallows changing id while making remaining fields optional.']], mistakes: ['Copy-pasting interfaces manually so fields drift out of sync.'], quizQ: 'Which utility removes specific keys from an object type?', quizOpts: [['Omit<T, Keys>'], ['Partial<T>', 'Partial makes keys optional instead of removing them.']], correctIdx: 0, quizExp: 'Omit drops the specified keys cleanly.', summary: ['Derive payloads with Pick/Omit/Partial from one source of truth.'] }],
      },
      {
        title: 'Runtime Validation & Branded Types', level: 'Expert', description: 'Bridge compile-time types with untrusted runtime inputs.',
        lessons: [{ title: 'Schema Parsing with Zod', level: 'Expert', durationMin: 15, intro: 'TypeScript disappears at runtime—validate network payloads and user forms with schema parsers like Zod.', explanation: ['Derive TypeScript types directly from runtime schemas via z.infer<typeof Schema> so validation and types never drift.'], terms: [['Type Erasure', 'Removal of TypeScript annotations during compilation to JS.']], realWorld: ['Express request validation and Firestore boundary parsing.'], codeTitle: 'Single-source Zod schema', code: `import { z } from "zod";
const UserSchema = z.object({ id: z.string().min(1), age: z.number().int().min(0) });
type User = z.infer<typeof UserSchema>;`, walkthrough: [['z.infer', 'Guarantees runtime checks and static types match exactly.']], mistakes: ['Trusting res.json() as User directly without validating shape.'], quizQ: 'Why combine TypeScript with a runtime validator like Zod at API boundaries?', quizOpts: [['Because TypeScript types are erased at runtime and cannot catch malformed JSON'], ['Because browsers refuse to parse JSON otherwise', 'Browsers parse JSON fine.']], correctIdx: 0, quizExp: 'Runtime validation protects against unexpected API payloads.', summary: ['Validate external boundaries at runtime.'] }],
      },
    ],
  }),

  // 7–15: Concise, authentic, technically rigorous 5-level tracks for C, C++, Java, C#, PHP, Kotlin, Swift, Go, Rust
  buildCourse({
    id: 'c', title: 'C Programming & Systems Memory', languageLabel: 'C', versionNote: 'ISO C17', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Master pointers, stack vs heap allocation, structs, file I/O, and safe systems programming in ISO C17.',
    instructorName: 'Henrik Lind', instructorRole: 'Systems Architect', popularityRank: 9, publishedAt: '2026-10-18',
    editorLanguage: 'c', runnableInBrowser: false, prerequisites: ['Basic programming logic'],
    outcomes: ['Reason about pointers and addresses', 'Manage malloc/free safely', 'Build modular C programs with headers'],
    modules: [
      { title: 'Syntax, Types & Compilation', level: 'Beginner', description: 'Compile C source with gcc/clang and warnings enabled.', lessons: [{ title: 'Hello C, Types & printf', level: 'Beginner', durationMin: 12, intro: 'C compiles directly to lean native machine code with zero garbage collector overhead.', explanation: ['Compile with -Wall -Wextra -Werror so the compiler catches subtle bugs early.'], terms: [['Compiler', 'Translates C source directly into CPU instructions.'], ['Format Specifier', 'Token like %d or %s telling printf how to format memory bytes.']], realWorld: ['Linux kernel, embedded firmware, and Python interpreter internals.'], codeTitle: 'Minimal C17 program', code: `#include <stdio.h>\nint main(void) {\n    int lessons = 5;\n    printf("CreatorSpace C track: %d levels\\n", lessons);\n    return 0;\n}`, output: 'CreatorSpace C track: 5 levels', walkthrough: [['return 0', 'Signals successful exit to the operating system.']], mistakes: ['Omitting -Wall compiler warnings or forgetting return 0.'], quizQ: 'Which compiler flags enable strict diagnostic warnings in GCC/Clang?', quizOpts: [['-Wall -Wextra'], ['-O0', '-O0 simply disables optimizations.']], correctIdx: 0, quizExp: 'Warnings catch format mismatches and uninitialized reads early.', summary: ['Compile with -Wall -Wextra.'] }] },
      { title: 'Pointers & Arrays', level: 'Elementary', description: 'Work with memory addresses safely.', lessons: [{ title: 'Addresses (&) and Dereferencing (*)', level: 'Elementary', durationMin: 16, intro: 'A pointer stores the exact RAM address of another value.', explanation: ['Always initialize pointers to NULL and check before dereferencing to avoid segmentation faults.'], terms: [['Pointer', 'Variable storing a memory address.'], ['Segfault', 'OS crash caused by reading/writing invalid memory.']], realWorld: ['Passing large structs by pointer without copying bytes.'], codeTitle: 'Pointer swap helper', code: `#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int tmp = *a; *a = *b; *b = tmp;\n}\nint main(void) {\n    int x = 3, y = 7;\n    swap(&x, &y);\n    printf("%d %d\\n", x, y);\n    return 0;\n}`, output: '7 3', walkthrough: [['swap(&x, &y)', 'Passes addresses so caller variables update in place.']], mistakes: ['Dereferencing an uninitialized or NULL pointer.'], quizQ: 'Which operator retrieves the memory address of a variable?', quizOpts: [['& (address-of)'], ['* (dereference)', '* reads the value stored at an address.']], correctIdx: 0, quizExp: '&x yields a pointer to x.', summary: ['Check pointers for NULL before dereferencing.'] }] },
      { title: 'Dynamic Memory (malloc/free)', level: 'Intermediate', description: 'Allocate and release heap buffers cleanly.', lessons: [{ title: 'Avoiding Memory Leaks & Buffer Overflows', level: 'Intermediate', durationMin: 16, intro: 'Every malloc/calloc must have a matching free exactly once.', explanation: ['Always verify malloc did not return NULL and track buffer lengths explicitly when copying strings (use snprintf, never gets).'], terms: [['Memory Leak', 'Allocated heap memory never released before exit.']], realWorld: ['Dynamic arrays and network packet buffers.'], codeTitle: 'Safe allocation & free', code: `#include <stdlib.h>\n#include <stdio.h>\nint main(void) {\n    int *buf = malloc(4 * sizeof(int));\n    if (!buf) return 1;\n    buf[0] = 42;\n    printf("%d\\n", buf[0]);\n    free(buf);\n    return 0;\n}`, output: '42', walkthrough: [['if (!buf) return 1;', 'Guards against out-of-memory NULL return.']], mistakes: ['Using memory after free() (use-after-free vulnerability).'], quizQ: 'Why must you check the return value of malloc()?', quizOpts: [['malloc returns NULL if allocation fails'], ['malloc returns -1 on success', 'It returns a valid pointer on success.']], correctIdx: 0, quizExp: 'Checking for NULL prevents immediate crashes under low memory.', summary: ['Match every malloc with free.', 'Use bounded snprintf/strncpy.'], diagram: 'memory-stack-heap' }] },
      { title: 'Structs, Headers & Makefiles', level: 'Advanced', description: 'Organize multi-file C projects cleanly.', lessons: [{ title: 'Header Guards & Encapsulated Structs', level: 'Advanced', durationMin: 14, intro: 'Split declarations (.h) from implementations (.c) using include guards.', explanation: ['Use #ifndef guards so headers are never included twice in one translation unit.'], terms: [['Header Guard', 'Preprocessor directive preventing duplicate declarations.']], realWorld: ['Reusable libraries like SQLite and zlib.'], codeTitle: 'Header guard pattern', code: `#ifndef VEC_H\n#define VEC_H\ntypedef struct { float x; float y; } Vec2;\nfloat vec_len(Vec2 v);\n#endif`, walkthrough: [['#ifndef VEC_H', 'Prevents double-definition compile errors.']], mistakes: ['Defining non-inline functions directly inside .h headers.'], quizQ: 'What problem do header guards prevent?', quizOpts: [['Duplicate symbol/type definitions when headers are included multiple times'], ['Runtime memory leaks', 'Guards run at compile preprocessing time.']], correctIdx: 0, quizExp: 'Include guards ensure single inclusion per translation unit.', summary: ['Declare in .h, implement in .c.'] }] },
      { title: 'Undefined Behavior & Sanitizers', level: 'Expert', description: 'Catch subtle bugs using ASan and UBSan.', lessons: [{ title: 'Compiling with AddressSanitizer', level: 'Expert', durationMin: 15, intro: 'Modern compilers ship sanitizers that catch out-of-bounds reads, leaks, and signed overflows during testing.', explanation: ['Run tests with -fsanitize=address,undefined to surface memory errors instantly with exact line numbers.'], terms: [['Undefined Behavior', 'Operations with no guaranteed behavior in the C standard.']], realWorld: ['Hardening security-critical parsers and network services.'], codeTitle: 'Sanitizer compile command', code: `// gcc -std=c17 -Wall -Wextra -fsanitize=address,undefined app.c -o app\n#include <stdio.h>\nint main(void) { puts("Run tests under ASan!"); return 0; }`, walkthrough: [['-fsanitize=address', 'Instruments memory accesses to catch overflows immediately.']], mistakes: ['Testing only with release builds and ignoring sanitizer warnings.'], quizQ: 'What does AddressSanitizer (ASan) detect at runtime?', quizOpts: [['Buffer overflows, use-after-free, and memory leaks'], ['Spelling errors in comments', 'ASan instruments memory accesses.']], correctIdx: 0, quizExp: 'ASan is essential for verifying memory safety in C.', summary: ['Always test C code with ASan + UBSan.'] }] },
    ],
  }),

  buildCourse({
    id: 'cpp', title: 'Modern C++20 & RAII', languageLabel: 'C++', versionNote: 'ISO C++20', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Write fast, safe modern C++ using STL containers, smart pointers, RAII, templates, move semantics, and ranges.',
    instructorName: 'Henrik Lind', instructorRole: 'Systems Architect', popularityRank: 10, publishedAt: '2026-10-22',
    editorLanguage: 'cpp', runnableInBrowser: false, prerequisites: ['Basic programming logic'],
    outcomes: ['Prefer std::vector & smart pointers over raw new/delete', 'Apply RAII consistently', 'Use STL algorithms cleanly'],
    modules: [
      { title: 'Modern C++ Foundations', level: 'Beginner', description: 'Streams, auto, const references, and std::string.', lessons: [{ title: 'Modern Hello & std::string', level: 'Beginner', durationMin: 12, intro: 'Modern C++ favors safe standard-library abstractions over raw C strings and manual memory.', explanation: ['Prefer std::string and const std::string& parameters to avoid unnecessary copies.'], terms: [['STL', 'Standard Template Library providing vector, map, string, and algorithms.']], realWorld: ['Game engines (Unreal), browsers, and high-frequency systems.'], codeTitle: 'Modern C++ greeting', code: `#include <iostream>\n#include <string>\nint main() {\n    std::string lang = "C++20";\n    std::cout << "Hello " << lang << "\\n";\n}`, output: 'Hello C++20', walkthrough: [['std::string', 'Manages memory automatically without buffer overflows.']], mistakes: ['Using namespace std; in header files.'], quizQ: 'Why pass large std::string parameters as const std::string&?', quizOpts: [['To avoid copying the string buffer while preventing modification'], ['To enable pointer arithmetic', 'References avoid raw pointer arithmetic.']], correctIdx: 0, quizExp: 'Const references give zero-copy read access.', summary: ['Prefer std::string and const references.'] }] },
      { title: 'STL Containers & Loops', level: 'Elementary', description: 'Use vector, unordered_map, and range-based for.', lessons: [{ title: 'std::vector & Range-Based Loops', level: 'Elementary', durationMin: 13, intro: 'std::vector is the default dynamic array in C++ with contiguous cache-friendly storage.', explanation: ['Use push_back / emplace_back and iterate with for (const auto& item : vec).'], terms: [['Contiguous Memory', 'Elements placed side-by-side in RAM for high CPU cache efficiency.']], realWorld: ['Physics particle buffers and audio samples.'], codeTitle: 'Summing a vector', code: `#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> nums{10, 20, 30};\n    int sum = 0;\n    for (int n : nums) sum += n;\n    std::cout << sum << "\\n";\n}`, output: '60', walkthrough: [['for (int n : nums)', 'Safe range-based loop with zero off-by-one risk.']], mistakes: ['Holding iterators after push_back reallocates the vector buffer.'], quizQ: 'What is the default go-to sequence container in C++?', quizOpts: [['std::vector'], ['raw new[] array', 'Manual arrays leak easily and lack bounds helpers.']], correctIdx: 0, quizExp: 'std::vector balances speed, cache locality, and automatic cleanup.', summary: ['Default to std::vector.'] }] },
      { title: 'RAII & Smart Pointers', level: 'Intermediate', description: 'Eliminate leaks using unique_ptr and shared_ptr.', lessons: [{ title: 'Ownership with std::unique_ptr', level: 'Intermediate', durationMin: 16, intro: 'RAII (Resource Acquisition Is Initialization) ties resource cleanup directly to object scope exit.', explanation: ['Avoid raw new and delete. Express exclusive ownership with std::make_unique<T>() and shared ownership with std::make_shared<T>().'], terms: [['RAII', 'Releasing memory, files, and mutexes automatically in destructors.']], realWorld: ['Exception-safe lock guards (std::lock_guard) and heap objects.'], codeTitle: 'Smart pointer usage', code: `#include <iostream>\n#include <memory>\nint main() {\n    auto ptr = std::make_unique<int>(99);\n    std::cout << *ptr << "\\n";\n} // Automatically freed here`, output: '99', walkthrough: [['make_unique', 'Frees memory deterministically at closing brace.']], mistakes: ['Calling new without wrapping in a smart pointer.'], quizQ: 'Which smart pointer expresses single exclusive ownership with zero ref-count overhead?', quizOpts: [['std::unique_ptr'], ['std::shared_ptr', 'shared_ptr adds atomic reference counting overhead.']], correctIdx: 0, quizExp: 'Prefer unique_ptr by default.', summary: ['Default to stack values and unique_ptr.'] }] },
      { title: 'Classes, Move Semantics & Templates', level: 'Advanced', description: 'Write zero-cost generic abstractions.', lessons: [{ title: 'Generic Functions with Templates', level: 'Advanced', durationMin: 15, intro: 'Templates generate specialized native machine code per type with zero runtime dispatch cost.', explanation: ['C++20 concepts constrain templates cleanly so compiler errors stay readable.'], terms: [['Concept (C++20)', 'Named constraint verifying template type capabilities.']], realWorld: ['Math libraries and high-speed serializers.'], codeTitle: 'Constrained template', code: `#include <iostream>\ntemplate <typename T>\nT max_val(T a, T b) { return (a > b) ? a : b; }\nint main() { std::cout << max_val(3, 8) << "\\n"; }`, output: '8', walkthrough: [['typename T', 'Works across int, double, or comparable types.']], mistakes: ['Splitting template definitions across .cpp files without explicit instantiation.'], quizQ: 'When are C++ template errors caught?', quizOpts: [['At compile time'], ['Only in production at runtime', 'Templates instantiate during compilation.']], correctIdx: 0, quizExp: 'Templates deliver compile-time type safety and speed.', summary: ['Use C++20 concepts to constrain templates.'] }] },
      { title: 'Concurrency & Modern Ranges', level: 'Expert', description: 'Compose lazy range pipelines cleanly.', lessons: [{ title: 'C++20 Views & Thread Safety', level: 'Expert', durationMin: 15, intro: 'std::views lets you chain filter/transform pipelines lazily without allocating temporary vectors.', explanation: ['Protect shared mutable state across std::thread instances using std::scoped_lock and std::atomic.'], terms: [['std::atomic', 'Lock-free indivisible variable operations across CPU threads.']], realWorld: ['Multi-core simulation engines and media encoders.'], codeTitle: 'Atomic counter sketch', code: `#include <atomic>\n#include <iostream>\nint main() {\n    std::atomic<int> count{0};\n    count.fetch_add(1);\n    std::cout << count.load() << "\\n";\n}`, output: '1', walkthrough: [['fetch_add(1)', 'Thread-safe increment without data races.']], mistakes: ['Sharing non-atomic integers across threads, causing undefined data races.'], quizQ: 'What prevents data races on a shared counter updated by multiple threads?', quizOpts: [['std::atomic or a mutex lock'], ['A regular global int', 'Concurrent unsynchronized writes cause UB.']], correctIdx: 0, quizExp: 'Always synchronize shared mutable data.', summary: ['Use scoped_lock and atomic for concurrency.'] }] },
    ],
  }),

  buildCourse({
    id: 'java', title: 'Java 21 Modern Backend Track', languageLabel: 'Java', versionNote: 'OpenJDK 21 LTS', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Learn strongly typed JVM development covering OOP, collections, records, streams, exceptions, and virtual threads.',
    instructorName: 'Tariq Hassan', instructorRole: 'Principal JVM Engineer', popularityRank: 8, publishedAt: '2026-10-25',
    editorLanguage: 'java', runnableInBrowser: false, prerequisites: ['Basic programming logic'],
    outcomes: ['Use records, interfaces, and collections', 'Transform data with Java Streams', 'Write clean exception handling'],
    modules: [
      { title: 'JVM Basics & Types', level: 'Beginner', description: 'Compile and execute strongly typed Java classes.', lessons: [{ title: 'Classes, main() & Records', level: 'Beginner', durationMin: 12, intro: 'Java runs bytecode on the JVM with mature tooling, static typing, and rock-solid enterprise ecosystems.', explanation: ['Modern Java records replace verbose DTO boilerplate with compact immutable data carriers.'], terms: [['JVM', 'Java Virtual Machine executing platform-independent bytecode.'], ['record', 'Concise immutable data class introduced in Java 16+.']], realWorld: ['Spring Boot microservices and Android apps.'], codeTitle: 'Java 21 record', code: `public record User(String name, int level) {}\npublic class Main {\n    public static void main(String[] args) {\n        User u = new User("Maya", 3);\n        System.out.println(u.name() + " · L" + u.level());\n    }\n}`, output: 'Maya · L3', walkthrough: [['record User', 'Auto-generates constructor, accessors, equals, hashCode, and toString.']], mistakes: ['Comparing Java String objects with == instead of .equals().'], quizQ: 'How should you compare two Java String values for equal content?', quizOpts: [['strA.equals(strB)'], ['strA == strB', '== checks object reference identity in Java.']], correctIdx: 0, quizExp: 'Always use .equals() for String content comparison.', summary: ['Use records for data carriers.', 'Compare Strings with .equals().'] }] },
      { title: 'Collections & Generics', level: 'Elementary', description: 'Use List, Set, and Map interfaces cleanly.', lessons: [{ title: 'ArrayList & HashMap Essentials', level: 'Elementary', durationMin: 13, intro: 'Program to interfaces (List, Map) instead of concrete classes so implementations stay swappable.', explanation: ['Use List.of(...) and Map.of(...) for concise immutable collections.'], terms: [['Interface', 'Contract defining methods a class agrees to implement.']], realWorld: ['Caching user lookups by ID inside a HashMap.'], codeTitle: 'Immutable List & Map', code: `import java.util.*;\nList<String> langs = List.of("Java", "Kotlin", "Scala");\nSystem.out.println(langs.size());`, output: '3', walkthrough: [['List.of', 'Creates an unmodifiable list safely.']], mistakes: ['Modifying a List inside a standard for-each loop, throwing ConcurrentModificationException.'], quizQ: 'Which interface represents unique elements with no duplicates?', quizOpts: [['Set'], ['List', 'Lists preserve duplicates.']], correctIdx: 0, quizExp: 'HashSet / Set enforces uniqueness.', summary: ['Code against List/Map/Set interfaces.'] }] },
      { title: 'Streams & Optional', level: 'Intermediate', description: 'Process collections declaratively and avoid NullPointerExceptions.', lessons: [{ title: 'Streams API & Optional', level: 'Intermediate', durationMin: 15, intro: 'Streams chain filter, map, and collect operations cleanly without mutable temporary lists.', explanation: ['Return Optional<T> when a lookup might find nothing so callers handle absence explicitly.'], terms: [['Optional', 'Wrapper container signaling a possibly absent return value.']], realWorld: ['Filtering active records returned by a repository query.'], codeTitle: 'Stream pipeline', code: `import java.util.*;\nvar nums = List.of(1, 2, 3, 4, 5);\nvar evens = nums.stream().filter(n -> n % 2 == 0).toList();\nSystem.out.println(evens);`, output: '[2, 4]', walkthrough: [['.toList()', 'Collects stream results cleanly into an immutable List.']], mistakes: ['Calling Optional.get() blindly without checking or using .orElse().'], quizQ: 'What does Optional help prevent in Java?', quizOpts: [['Unexpected NullPointerExceptions'], ['Syntax errors', 'Syntax is checked by javac.']], correctIdx: 0, quizExp: 'Optional forces explicit handling of missing values.', summary: ['Use Streams for readable pipelines and Optional for absent results.'] }] },
      { title: 'OOP Principles & Exceptions', level: 'Advanced', description: 'Apply composition, sealed types, and try-with-resources.', lessons: [{ title: 'try-with-resources Cleanup', level: 'Advanced', durationMin: 13, intro: 'Always open streams and DB connections inside try-with-resources so they close automatically.', explanation: ['Checked exceptions force callers to acknowledge I/O errors; wrap domain failures clearly.'], terms: [['AutoCloseable', 'Interface enabling deterministic resource cleanup in try(...).']], realWorld: ['Closing JDBC connections safely even when SQL throws.'], codeTitle: 'Auto-closing block', code: `// try (var stream = Files.lines(path)) { ... }\nSystem.out.println("Always close I/O in try-with-resources.");`, walkthrough: [['try (...)', 'Closes resources automatically on exit or exception.']], mistakes: ['Swallowing exceptions inside empty catch blocks.'], quizQ: 'What guarantees close() is called on a stream even if an exception occurs?', quizOpts: [['try-with-resources'], ['Empty catch block', 'Catch handles errors; try-with-resources closes resources.']], correctIdx: 0, quizExp: 'Use try-with-resources for all AutoCloseable resources.', summary: ['Never leave catch blocks empty.'] }] },
      { title: 'Virtual Threads (Project Loom)', level: 'Expert', description: 'Scale high-concurrency I/O cleanly on Java 21.', lessons: [{ title: 'Lightweight Virtual Threads', level: 'Expert', durationMin: 14, intro: 'Java 21 virtual threads allow running millions of lightweight concurrent I/O tasks with simple blocking code.', explanation: ['Use Executors.newVirtualThreadPerTaskExecutor() for I/O-bound web services instead of huge OS thread pools.'], terms: [['Virtual Thread', 'JVM-managed lightweight thread multiplexed onto fewer OS carrier threads.']], realWorld: ['High-throughput microservice HTTP handlers.'], codeTitle: 'Creating a virtual thread', code: `Thread.startVirtualThread(() -> System.out.println("Fast I/O task"));`, walkthrough: [['startVirtualThread', 'Spawns a cheap JVM-scheduled fiber.']], mistakes: ['Using virtual threads for heavy CPU-bound matrix math expecting extra CPU cores.'], quizQ: 'What workload benefits most from Java 21 virtual threads?', quizOpts: [['High-concurrency I/O-bound workloads (HTTP, DB calls)'], ['Single-threaded CPU crypto hashing', 'Virtual threads do not create extra CPU cores.']], correctIdx: 0, quizExp: 'Virtual threads shine when tasks spend time waiting on I/O.', summary: ['Use virtual threads for scalable I/O.'] }] },
    ],
  }),

  buildCourse({
    id: 'csharp', title: 'C# 12 & .NET Fundamentals', languageLabel: 'C#', versionNote: '.NET 8 / C# 12', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Build cloud APIs, desktop apps, and Unity games using C# 12 records, LINQ, pattern matching, and async/await.',
    instructorName: 'Tariq Hassan', instructorRole: 'Principal Engineer', popularityRank: 11, publishedAt: '2026-10-26',
    editorLanguage: 'csharp', runnableInBrowser: false, prerequisites: ['Basic OOP concepts'],
    outcomes: ['Write expressive LINQ queries', 'Use nullable reference types safely', 'Author async/await .NET services'],
    modules: [
      { title: 'C# Syntax & Types', level: 'Beginner', description: 'Top-level statements, interpolation, and nullable types.', lessons: [{ title: 'Clean C# 12 Entrypoints', level: 'Beginner', durationMin: 12, intro: 'C# 12 combines static safety, expressive syntax, and massive cross-platform tooling via .NET 8.', explanation: ['Enable Nullable reference types so the compiler flags potential null dereferences early.'], terms: [['LINQ', 'Language Integrated Query for composable filtering and projection.']], realWorld: ['ASP.NET Core APIs and Unity 3D games.'], codeTitle: 'Top-level C# snippet', code: `string track = "C# 12";\nint modules = 5;\nConsole.WriteLine($"{track} has {modules} modules");`, output: 'C# 12 has 5 modules', walkthrough: [['$""', 'Interpolated string evaluated safely at compile time.']], mistakes: ['Ignoring CS8602 nullable warnings with the ! null-forgiving operator everywhere.'], quizQ: 'Which C# feature enables SQL-like filtering over lists and databases?', quizOpts: [['LINQ'], ['goto', 'goto is discouraged control flow.']], correctIdx: 0, quizExp: 'LINQ provides unified query operators across collections.', summary: ['Enable nullable checks and learn LINQ.'] }] },
      { title: 'Collections & LINQ', level: 'Elementary', description: 'Transform sequences with Where, Select, and OrderBy.', lessons: [{ title: 'Declarative LINQ Pipelines', level: 'Elementary', durationMin: 13, intro: 'LINQ uses deferred execution—queries run only when enumerated via ToList() or foreach.', explanation: ['Chain .Where(), .Select(), and .OrderBy() cleanly.'], terms: [['Deferred Execution', 'Query waits to execute until results are actually iterated.']], realWorld: ['Querying Entity Framework Core tables cleanly.'], codeTitle: 'Filtering with LINQ', code: `var scores = new[] { 55, 84, 92, 68 };\nvar passed = scores.Where(s => s >= 70).OrderByDescending(s => s).ToList();\nConsole.WriteLine(string.Join(", ", passed));`, output: '92, 84', walkthrough: [['ToList()', 'Materializes the deferred LINQ pipeline once.']], mistakes: ['Iterating an unmaterialized IEnumerable multiple times accidentally re-running DB queries.'], quizQ: 'What does deferred execution mean in LINQ?', quizOpts: [['Queries execute when iterated rather than when defined'], ['Queries run on a background thread automatically', 'Execution stays on the caller thread.']], correctIdx: 0, quizExp: 'Call ToList() when you want to cache results once.', summary: ['Understand deferred vs materialized LINQ.'] }] },
      { title: 'Records & Pattern Matching', level: 'Intermediate', description: 'Express value semantics and switch expressions cleanly.', lessons: [{ title: 'Switch Expressions', level: 'Intermediate', durationMin: 13, intro: 'C# switch expressions enforce concise, exhaustive mapping.', explanation: ['Pair records with relational patterns (>= 90 => "A") for readable business logic.'], terms: [['Record', 'Immutable reference type with value-based equality.']], realWorld: ['Pricing tiers and state reducers.'], codeTitle: 'Concise switch expression', code: `int score = 88;\nstring grade = score switch {\n    >= 90 => "A",\n    >= 80 => "B",\n    _ => "Review"\n};\nConsole.WriteLine(grade);`, output: 'B', walkthrough: [['_ arm', 'Discard wildcard guarantees exhaustiveness.']], mistakes: ['Forgetting the _ default arm, triggering compiler warnings.'], quizQ: 'What does the underscore (_) signify in a C# switch expression?', quizOpts: [['The catch-all fallback pattern'], ['A syntax comment', 'Comments use //.']], correctIdx: 0, quizExp: '_ matches any remaining input.', summary: ['Prefer switch expressions over long if-else chains.'] }] },
      { title: 'Async/Await & Task Safety', level: 'Advanced', description: 'Build responsive non-blocking I/O flows.', lessons: [{ title: 'Avoiding async void', level: 'Advanced', durationMin: 14, intro: 'Always return Task or Task<T> from async methods so callers can await and catch errors.', explanation: ['Never block async calls with .Result or .Wait()—that risks thread-pool deadlocks.'], terms: [['CancellationToken', 'Cooperative signal letting callers abort long-running async work cleanly.']], realWorld: ['Propagating HTTP abort signals down to database queries.'], codeTitle: 'Async Task pattern', code: `async Task<int> ComputeAsync() {\n    await Task.Delay(10);\n    return 42;\n}`, walkthrough: [['Task<int>', 'Allows proper awaiting and exception propagation.']], mistakes: ['Using async void outside UI event handlers.'], quizQ: 'Why avoid async void for general helper methods?', quizOpts: [['Exceptions cannot be awaited or caught reliably by callers'], ['It compiles slower', 'Speed is unrelated.']], correctIdx: 0, quizExp: 'Always return Task / Task<T>.', summary: ['Pass CancellationToken through async layers.'] }] },
      { title: 'Dependency Injection & ASP.NET Core', level: 'Expert', description: 'Compose testable services with built-in DI lifetimes.', lessons: [{ title: 'Transient, Scoped & Singleton Lifetimes', level: 'Expert', durationMin: 14, intro: 'Choosing the right DI lifetime prevents subtle cross-request state leaks.', explanation: ['Singleton lives for the app lifetime; Scoped lives per HTTP request (ideal for DB contexts); Transient creates a fresh instance every resolution.'], terms: [['Captive Dependency', 'Bug where a Singleton holds onto a shorter-lived Scoped service.']], realWorld: ['Registering DbContext as Scoped inside ASP.NET Core.'], codeTitle: 'Lifetime note', code: `// builder.Services.AddScoped<ICourseService, CourseService>();\n// builder.Services.AddSingleton<IClock, SystemClock>();`, walkthrough: [['AddScoped', 'One isolated instance per HTTP request.']], mistakes: ['Injecting a Scoped DbContext into a Singleton worker.'], quizQ: 'Which DI lifetime creates one instance per HTTP request?', quizOpts: [['Scoped'], ['Singleton', 'Singleton shares one instance across all users.']], correctIdx: 0, quizExp: 'Use Scoped for per-request database contexts.', summary: ['Match DI lifetime to thread/request scope.'] }] },
    ],
  }),

  buildCourse({
    id: 'php', title: 'Modern PHP 8.3 Web Backend', languageLabel: 'PHP', versionNote: 'PHP 8.3', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Write clean, typed modern PHP with match expressions, PDO prepared statements, Composer, OOP, and REST endpoints.',
    instructorName: 'Camille Laurent', instructorRole: 'Backend Architect', popularityRank: 16, publishedAt: '2026-09-29',
    editorLanguage: 'php', runnableInBrowser: false, prerequisites: ['HTML & HTTP basics'],
    outcomes: ['Enable strict_types=1', 'Use PDO safely against SQL injection', 'Structure clean MVC services'],
    modules: [
      { title: 'Strict Types & Syntax', level: 'Beginner', description: 'Modern typed PHP 8.3 basics.', lessons: [{ title: 'strict_types & match Expressions', level: 'Beginner', durationMin: 11, intro: 'Modern PHP 8.3 has strict parameter types, constructor property promotion, and clean match expressions.', explanation: ['Start files with declare(strict_types=1); so accidental string-to-int coercion fails loudly.'], terms: [['match', 'Strict-comparison expression returning a value with no fall-through.']], realWorld: ['Laravel and Symfony production web apps.'], codeTitle: 'Typed PHP 8.3 match', code: `<?php\ndeclare(strict_types=1);\n$status = 200;\n$label = match($status) {\n    200 => 'OK',\n    404 => 'Not Found',\n    default => 'Error',\n};\necho $label;`, output: 'OK', walkthrough: [['strict_types=1', 'Enforces exact scalar parameter types.']], mistakes: ['Leaving loose == comparisons that match 0 == "abc" in legacy PHP.'], quizQ: 'How does match differ from switch in PHP 8?', quizOpts: [['match uses strict === comparison and returns a value without break'], ['match runs only in browsers', 'PHP executes on the server.']], correctIdx: 0, quizExp: 'match is safer and more concise than switch.', summary: ['Always enable declare(strict_types=1);.'] }] },
      { title: 'Arrays & Functions', level: 'Elementary', description: 'Work with associative arrays and arrow functions.', lessons: [{ title: 'array_map & Arrow Functions', level: 'Elementary', durationMin: 12, intro: 'PHP arrays serve as both ordered lists and hash maps.', explanation: ['Use short fn($x) => $x * 2 arrow functions with array_map and array_filter.'], terms: [['Associative Array', 'Key-value dictionary mapping strings or ints to values.']], realWorld: ['Formatting API response payloads cleanly.'], codeTitle: 'Arrow mapping', code: `<?php\n$nums = [1, 2, 3];\n$doubled = array_map(fn($n) => $n * 2, $nums);\nprint_r($doubled);`, walkthrough: [['fn($n) => ...', 'Automatically captures outer variables by value.']], mistakes: ['Forgetting htmlspecialchars() when outputting user data in templates.'], quizQ: 'Which function prevents XSS when echoing user strings into HTML?', quizOpts: [['htmlspecialchars()'], ['echo_raw()', 'No such safe function exists.']], correctIdx: 0, quizExp: 'Always escape untrusted output.', summary: ['Escape output with htmlspecialchars().'] }] },
      { title: 'PDO & Database Security', level: 'Intermediate', description: 'Query MySQL/PostgreSQL safely with prepared statements.', lessons: [{ title: 'Prepared Statements in PDO', level: 'Intermediate', durationMin: 14, intro: 'Never embed $_GET or $_POST variables inside SQL strings.', explanation: ['Always pass user values inside $stmt->execute([$email]).'], terms: [['PDO', 'PHP Data Objects—unified database access layer supporting prepared statements.']], realWorld: ['Secure user authentication lookups.'], codeTitle: 'Safe PDO lookup', code: `<?php\n$stmt = $pdo->prepare('SELECT id, name FROM users WHERE email = :email');\n$stmt->execute(['email' => $email]);\n$user = $stmt->fetch(PDO::FETCH_ASSOC);`, walkthrough: [[':email placeholder', 'Eliminates SQL injection completely.']], mistakes: ['Concatenating variables directly into $pdo->query().'], quizQ: 'Why use PDO prepared statements?', quizOpts: [['They neutralize SQL injection attacks'], ['They style HTML tables', 'PDO handles DB queries only.']], correctIdx: 0, quizExp: 'Prepared statements separate SQL structure from user data.', summary: ['Use PDO prepared statements everywhere.'] }] },
      { title: 'OOP & Constructor Promotion', level: 'Advanced', description: 'Write crisp readonly classes.', lessons: [{ title: 'Readonly Value Objects', level: 'Advanced', durationMin: 12, intro: 'PHP 8.2+ readonly classes eliminate boilerplate getters/setters.', explanation: ['Declare constructor arguments directly with visibility modifiers to promote them to properties.'], terms: [['Composer', 'PHP dependency manager and PSR-4 autoloader.']], realWorld: ['Domain DTOs in Symfony and Laravel.'], codeTitle: 'Promoted readonly class', code: `<?php\nreadonly class CourseDto {\n    public function __construct(\n        public string $title,\n        public int $lessons,\n    ) {}\n}`, walkthrough: [['readonly', 'Prevents mutation after instantiation.']], mistakes: ['Using manual require chains instead of Composer PSR-4 autoloading.'], quizQ: 'What manages PHP packages and PSR-4 autoloading?', quizOpts: [['Composer'], ['npm', 'npm manages JS packages.']], correctIdx: 0, quizExp: 'Composer is the standard PHP dependency tool.', summary: ['Use Composer and readonly DTOs.'] }] },
      { title: 'Passwords, Sessions & Security', level: 'Expert', description: 'Hash passwords securely and configure cookies properly.', lessons: [{ title: 'password_hash & Session Safety', level: 'Expert', durationMin: 14, intro: 'Never hash passwords with MD5 or SHA-1—use password_hash() with bcrypt/Argon2.', explanation: ['Verify passwords strictly with password_verify() and regenerate session IDs on login.'], terms: [['Argon2', 'Modern memory-hard password hashing algorithm.']], realWorld: ['Secure sign-in handlers in PHP APIs.'], codeTitle: 'Password hashing', code: `<?php\n$hash = password_hash($plainPassword, PASSWORD_DEFAULT);\n$valid = password_verify($attempt, $hash);`, walkthrough: [['PASSWORD_DEFAULT', 'Uses strong salted hashing automatically.']], mistakes: ['Storing plaintext passwords or using md5($password).'], quizQ: 'Which PHP function safely hashes user passwords?', quizOpts: [['password_hash()'], ['md5()', 'MD5 is fast and cryptographically broken for passwords.']], correctIdx: 0, quizExp: 'Use password_hash() and password_verify().', summary: ['Always use HttpOnly + Secure + SameSite cookies.'] }] },
    ],
  }),

  buildCourse({
    id: 'kotlin', title: 'Kotlin 2.0 & Android Core', languageLabel: 'Kotlin', versionNote: 'Kotlin 2.0', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Write concise, null-safe Kotlin for Android Compose, Ktor backends, and multiplatform apps using data classes and coroutines.',
    instructorName: 'Kenji Sato', instructorRole: 'Staff Android Engineer', popularityRank: 13, publishedAt: '2026-10-29',
    editorLanguage: 'kotlin', runnableInBrowser: false, prerequisites: ['Basic OOP'],
    outcomes: ['Master null safety (?, ?:, ?.)', 'Use data classes and sealed interfaces', 'Orchestrate async coroutines'],
    modules: [
      { title: 'Null Safety & val/var', level: 'Beginner', description: 'Eliminate null crashes at compile time.', lessons: [{ title: 'Nullable Types & Elvis Operator', level: 'Beginner', durationMin: 12, intro: 'Kotlin distinguishes String (never null) from String? (nullable) directly inside the type system.', explanation: ['Default to immutable val. Unwrap nullable values cleanly with safe call ?. and Elvis fallback ?:.'], terms: [['Elvis Operator (?:)', 'Provides a default value when the left expression evaluates to null.']], realWorld: ['Safe Android state handling across screens.'], codeTitle: 'Safe null fallback', code: `val nickname: String? = null\nval display = nickname ?: "Creator"\nprintln("Hello, $display")`, output: 'Hello, Creator', walkthrough: [['?:', 'Replaces null with "Creator" cleanly.']], mistakes: ['Overusing !! non-null assertion, which throws NullPointerException.'], quizQ: 'Which operator supplies a fallback value when an expression is null?', quizOpts: [['?: (Elvis operator)'], ['!!', '!! crashes if the value is null.']], correctIdx: 0, quizExp: '?: keeps null handling concise and safe.', summary: ['Prefer val and avoid !!.'] }] },
      { title: 'Collections & Extensions', level: 'Elementary', description: 'Transform lists idiomatically.', lessons: [{ title: 'Extension Functions & Lambdas', level: 'Elementary', durationMin: 12, intro: 'Extension functions add readable helpers onto existing types without inheritance.', explanation: ['Combine filter, map, and firstOrNull cleanly on immutable List.'], terms: [['Extension Function', 'Method defined externally that reads like a member of a target class.']], realWorld: ['Formatting currency or validating strings cleanly.'], codeTitle: 'String extension', code: `fun String.isValidSlug(): Boolean = Regex("^[a-z0-9-]+$").matches(this)\nprintln("kotlin-path".isValidSlug())`, output: 'true', walkthrough: [['this', 'Refers to the receiver string instance.']], mistakes: ['Hiding expensive I/O inside innocent-looking extension getters.'], quizQ: 'What is the main benefit of Kotlin data classes?', quizOpts: [['Auto-generated equals, hashCode, toString, and copy()'], ['Automatic database backups', 'Data classes handle value methods only.']], correctIdx: 0, quizExp: 'data class removes repetitive value-object boilerplate.', summary: ['Use immutable lists and clean extensions.'] }] },
      { title: 'Sealed Classes & When', level: 'Intermediate', description: 'Model exhaustive UI states safely.', lessons: [{ title: 'Sealed Interfaces for UI State', level: 'Intermediate', durationMin: 13, intro: 'Pair sealed interfaces with when expressions so the compiler catches unhandled states automatically.', explanation: ['Great for Loading / Success / Error states inside Jetpack Compose ViewModels.'], terms: [['Sealed Interface', 'Closed hierarchy whose subtypes are all known at compile time.']], realWorld: ['StateFlow UI states in Android apps.'], codeTitle: 'Exhaustive UiState', code: `sealed interface UiState {\n    data object Loading : UiState\n    data class Ready(val count: Int) : UiState\n}`, walkthrough: [['when', 'Compiler verifies every branch is handled.']], mistakes: ['Adding an else branch that hides newly added sealed subtypes.'], quizQ: 'Why omit else when matching a sealed interface?', quizOpts: [['So the compiler flags missing branches when new subtypes are added'], ['Because else is invalid syntax in Kotlin', 'else is allowed, just less safe.']], correctIdx: 0, quizExp: 'Exhaustive matching catches bugs at compile time.', summary: ['Model screen states with sealed hierarchies.'] }] },
      { title: 'Coroutines & Structured Concurrency', level: 'Advanced', description: 'Run clean non-blocking async work.', lessons: [{ title: 'suspend Functions & Dispatchers', level: 'Advanced', durationMin: 15, intro: 'Coroutines let you write sequential-looking async code without blocking the UI thread.', explanation: ['Use viewModelScope or coroutineScope so child jobs cancel automatically when a screen closes.'], terms: [['Structured Concurrency', 'Tying coroutine lifetimes strictly to an enclosing scope.']], realWorld: ['Fetching network JSON on Dispatchers.IO while keeping 60fps UI.'], codeTitle: 'Suspend helper', code: `suspend fun fetchCount(): Int {\n    return 12 // Imagine awaited network call\n}`, walkthrough: [['suspend', 'Marks a function able to pause without blocking a thread.']], mistakes: ['Launching work in GlobalScope, leaking tasks past screen teardown.'], quizQ: 'Why avoid GlobalScope.launch inside Android screens?', quizOpts: [['It leaks background work even after the screen is destroyed'], ['It disables Kotlin typing', 'Typing still applies.']], correctIdx: 0, quizExp: 'Always bind coroutines to structured lifecycle scopes.', summary: ['Use viewModelScope / coroutineScope.'] }] },
      { title: 'Flow & Compose Architecture', level: 'Expert', description: 'Stream reactive state changes cleanly.', lessons: [{ title: 'StateFlow & Unidirectional Data Flow', level: 'Expert', durationMin: 14, intro: 'Expose read-only StateFlow from ViewModels so UI observes immutable snapshots predictably.', explanation: ['Keep _state private MutableStateFlow and expose state.asStateFlow() publicly.'], terms: [['UDF', 'Unidirectional Data Flow: events go up, immutable state flows down.']], realWorld: ['Modern Jetpack Compose apps.'], codeTitle: 'Encapsulated StateFlow', code: `// private val _ui = MutableStateFlow(UiState.Loading)\n// val ui: StateFlow<UiState> = _ui.asStateFlow()`, walkthrough: [['asStateFlow()', 'Prevents UI widgets from mutating state directly.']], mistakes: ['Exposing MutableStateFlow directly to views.'], quizQ: 'Why expose StateFlow instead of MutableStateFlow publicly?', quizOpts: [['To enforce single-source-of-truth state updates inside the ViewModel'], ['MutableStateFlow cannot hold integers', 'It holds any type.']], correctIdx: 0, quizExp: 'Read-only exposure preserves predictable UDF.', summary: ['Keep mutations inside ViewModels.'] }] },
    ],
  }),

  buildCourse({
    id: 'swift', title: 'Swift 5.10 & SwiftUI Core', languageLabel: 'Swift', versionNote: 'Swift 5.10', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Build crisp Apple-platform apps with optionals, value structs, protocols, async/await, actors, and SwiftUI patterns.',
    instructorName: 'Kenji Sato', instructorRole: 'Apple Platforms Lead', popularityRank: 14, publishedAt: '2026-10-30',
    editorLanguage: 'swift', runnableInBrowser: false, prerequisites: ['Basic programming logic'],
    outcomes: ['Safely unwrap Optionals with guard/if let', 'Favor structs (value types) over classes', 'Use async/await and actors safely'],
    modules: [
      { title: 'Optionals & let/var', level: 'Beginner', description: 'Write safe Swift without unexpected nil crashes.', lessons: [{ title: 'guard let & Value Types', level: 'Beginner', durationMin: 12, intro: 'Swift defaults to immutable let bindings and explicit Optionals (Int?) so missing values are handled visibly.', explanation: ['Prefer struct (value type) by default; reach for class only when shared identity is required.'], terms: [['guard let', 'Early-exit optional unwrapping keeping happy-path code unindented.']], realWorld: ['iOS, macOS, and visionOS apps built with SwiftUI.'], codeTitle: 'Early exit with guard let', code: `func greet(_ name: String?) {\n    guard let valid = name, !valid.isEmpty else { return }\n    print("Hello, \\(valid)!")\n}\ngreet("Sora")`, output: 'Hello, Sora!', walkthrough: [['guard let', 'Keeps valid unwrapped for the rest of the function.']], mistakes: ['Force-unwrapping with ! on untrusted API values.'], quizQ: 'Which keyword provides early-exit optional unwrapping in Swift?', quizOpts: [['guard let'], ['force!', 'Force-unwrapping crashes on nil.']], correctIdx: 0, quizExp: 'guard let keeps code flat and crash-free.', summary: ['Default to let and struct.'] }] },
      { title: 'Collections & Closures', level: 'Elementary', description: 'Use map, filter, and trailing closures.', lessons: [{ title: 'Higher-Order Methods & $0', level: 'Elementary', durationMin: 12, intro: 'Swift trailing closure syntax makes transformations read like English.', explanation: ['Use compactMap to transform and drop nil values in one step.'], terms: [['compactMap', 'Transforms elements while automatically filtering out nil results.']], realWorld: ['Parsing valid URLs from string arrays.'], codeTitle: 'compactMap example', code: `let raw = ["10", "bad", "25"]\nlet nums = raw.compactMap { Int($0) }\nprint(nums)`, output: '[10, 25]', walkthrough: [['compactMap', 'Skips "bad" where Int("bad") is nil.']], mistakes: ['Capturing self strongly inside escaping closures, creating retain cycles.'], quizQ: 'What prevents retain cycles inside escaping closures?', quizOpts: [['[weak self] capture list'], ['Adding var everywhere', 'Capture lists break strong reference cycles.']], correctIdx: 0, quizExp: 'Use [weak self] when closures outlive the owner.', summary: ['Use compactMap and [weak self].'] }] },
      { title: 'Protocols & Extensions', level: 'Intermediate', description: 'Compose behavior via Protocol-Oriented Programming.', lessons: [{ title: 'Protocol Conformance & Codable', level: 'Intermediate', durationMin: 13, intro: 'Conforming a struct to Codable unlocks automatic JSON encoding and decoding.', explanation: ['Prefer small focused protocols over deep class inheritance hierarchies.'], terms: [['Codable', 'Type alias combining Encodable and Decodable for JSON serialization.']], realWorld: ['Decoding REST JSON payloads cleanly into structs.'], codeTitle: 'Codable model', code: `struct Lesson: Codable {\n    let id: String\n    let minutes: Int\n}`, walkthrough: [['Codable', 'Synthesizes JSON encoder/decoder automatically.']], mistakes: ['Ignoring CodingKeys when API JSON uses snake_case.'], quizQ: 'Which protocol enables automatic JSON decoding into Swift structs?', quizOpts: [['Codable (Decodable)'], ['Equatable', 'Equatable only adds == comparison.']], correctIdx: 0, quizExp: 'Codable handles serialization cleanly.', summary: ['Favor protocols and Codable structs.'] }] },
      { title: 'Concurrency: async/await & Actors', level: 'Advanced', description: 'Eliminate data races with compiler-checked isolation.', lessons: [{ title: 'Protecting State with actor', level: 'Advanced', durationMin: 14, intro: 'Swift actors serialize access to mutable state automatically, preventing data races at compile time.', explanation: ['Annotate UI state updates with @MainActor so views never mutate off the main thread.'], terms: [['@MainActor', 'Guarantees code runs safely on the UI main thread.']], realWorld: ['Updating SwiftUI views after an async URLSession fetch.'], codeTitle: 'Thread-safe actor counter', code: `actor Counter {\n    private var value = 0\n    func next() -> Int { value += 1; return value }\n}`, walkthrough: [['actor', 'Serializes concurrent calls automatically.']], mistakes: ['Updating SwiftUI @Published properties from background threads.'], quizQ: 'Which attribute ensures UI updates execute on the main thread?', quizOpts: [['@MainActor'], ['@discardableResult', 'That only silences unused return warnings.']], correctIdx: 0, quizExp: '@MainActor enforces main-thread safety.', summary: ['Use actors and @MainActor for safe concurrency.'] }] },
      { title: 'SwiftUI State & Performance', level: 'Expert', description: 'Keep view bodies fast and predictable.', lessons: [{ title: 'Declarative Diffing & Identities', level: 'Expert', durationMin: 13, intro: 'Provide stable Identifiable IDs in Lists and ForEach loops so SwiftUI animates updates smoothly.', explanation: ['Keep view bodies pure—trigger async fetches inside .task modifiers so work cancels automatically on disappear.'], terms: [['.task', 'SwiftUI modifier launching lifecycle-scoped async work.']], realWorld: ['Responsive scrolling feeds with smooth updates.'], codeTitle: 'Identifiable model', code: `struct Item: Identifiable {\n    let id: String\n    let title: String\n}`, walkthrough: [['Identifiable', 'Gives SwiftUI stable row diffing keys.']], mistakes: ['Using UUID() inside computed properties as List IDs, forcing full row redraws.'], quizQ: 'Which SwiftUI modifier automatically cancels async work when a view disappears?', quizOpts: [['.task'], ['.onAppear', 'Unstructured Tasks started in onAppear are not auto-canceled.']], correctIdx: 0, quizExp: '.task ties async lifetimes directly to the view.', summary: ['Use stable IDs and .task modifiers.'] }] },
    ],
  }),

  buildCourse({
    id: 'go', title: 'Go 1.22 Cloud Services & Concurrency', languageLabel: 'Go', versionNote: 'Go 1.22', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Build fast, readable cloud backends using Go’s simplicity, explicit error handling, interfaces, goroutines, and channels.',
    instructorName: 'David Okafor', instructorRole: 'Distributed Systems Engineer', popularityRank: 15, publishedAt: '2026-11-10',
    editorLanguage: 'go', runnableInBrowser: false, prerequisites: ['Basic programming logic'],
    outcomes: ['Handle errors explicitly without panics', 'Write small implicit interfaces', 'Coordinate goroutines cleanly with context.Context'],
    modules: [
      { title: 'Go Basics & Explicit Errors', level: 'Beginner', description: 'Fast compiles, gofmt formatting, and zero magic.', lessons: [{ title: 'Multiple Returns & error Values', level: 'Beginner', durationMin: 12, intro: 'Go avoids exceptions for normal control flow—functions return (value, error) explicitly.', explanation: ['Handle errors immediately with if err != nil and wrap context using fmt.Errorf("...: %w", err).'], terms: [['gofmt', 'Official formatter enforcing one consistent Go style globally.']], realWorld: ['Docker, Kubernetes, Terraform, and high-QPS API gateways.'], codeTitle: 'Idiomatic error handling', code: `package main\nimport (\n    "errors"\n    "fmt"\n)\nfunc divide(a, b float64) (float64, error) {\n    if b == 0 { return 0, errors.New("division by zero") }\n    return a / b, nil\n}\nfunc main() {\n    if v, err := divide(10, 2); err == nil { fmt.Println(v) }\n}`, output: '5', walkthrough: [['return 0, errors.New(...)', 'Treats failure paths as ordinary values.']], mistakes: ['Ignoring returned errors with _ on critical I/O calls.'], quizQ: 'How does idiomatic Go report expected runtime errors?', quizOpts: [['Returning an explicit error value alongside the result'], ['Throwing try/catch exceptions', 'Go reserves panic for unrecoverable bugs.']], correctIdx: 0, quizExp: 'Explicit error returns keep control flow crystal clear.', summary: ['Always inspect returned errors.'] }] },
      { title: 'Slices, Maps & Structs', level: 'Elementary', description: 'Understand slice headers, capacity, and composition.', lessons: [{ title: 'Slices & Struct Methods', level: 'Elementary', durationMin: 13, intro: 'Slices are lightweight views over backing arrays—use append and copy safely.', explanation: ['Go favors struct embedding and small methods over class inheritance.'], terms: [['Slice', 'Descriptor holding pointer, length, and capacity over a backing array.']], realWorld: ['Buffering HTTP payloads and batching database inserts.'], codeTitle: 'Slice append', code: `nums := []int{1, 2, 3}\nnums = append(nums, 4)\nfmt.Println(len(nums), cap(nums))`, walkthrough: [['append', 'Grows backing capacity automatically when needed.']], mistakes: ['Forgetting to check key existence via v, ok := m[key] on maps.'], quizQ: 'How do you test whether a key exists in a Go map?', quizOpts: [['val, ok := m[key]'], ['m.hasKey(key)', 'Maps do not have a hasKey method.']], correctIdx: 0, quizExp: 'The comma-ok idiom distinguishes missing keys from zero values.', summary: ['Use comma-ok on maps and reassign append results.'] }] },
      { title: 'Implicit Interfaces', level: 'Intermediate', description: 'Design tiny, testable interfaces at the consumer side.', lessons: [{ title: 'Accept Interfaces, Return Structs', level: 'Intermediate', durationMin: 13, intro: 'Types satisfy Go interfaces implicitly simply by implementing the required methods.', explanation: ['Keep interfaces tiny (1–2 methods like io.Reader) so fakes and mocks stay trivial in unit tests.'], terms: [['Implicit Satisfaction', 'No "implements" keyword required—matching method signatures suffice.']], realWorld: ['io.Reader / io.Writer powering streaming compression and HTTP.'], codeTitle: 'Minimal interface', code: `type Greeter interface { Greet() string }\nfunc Say(g Greeter) { fmt.Println(g.Greet()) }`, walkthrough: [['Greeter', 'Any type with Greet() string satisfies it automatically.']], mistakes: ['Defining giant 15-method Java-style interfaces up front.'], quizQ: 'How does a Go struct implement an interface?', quizOpts: [['Implicitly by defining the interface’s methods'], ['Using the implements keyword', 'Go has no implements keyword.']], correctIdx: 0, quizExp: 'Implicit interfaces decouple packages cleanly.', summary: ['Keep Go interfaces small and consumer-owned.'] }] },
      { title: 'Goroutines, Channels & Context', level: 'Advanced', description: 'Write race-free concurrent services.', lessons: [{ title: 'Preventing Goroutine Leaks with Context', level: 'Advanced', durationMin: 15, intro: 'Always pass context.Context as the first parameter to network and DB helpers so canceled requests stop background work cleanly.', explanation: ['Use sync.WaitGroup to wait for worker goroutines and run tests with go test -race.'], terms: [['Goroutine', 'Lightweight multiplexed execution unit scheduled by the Go runtime.']], realWorld: ['Fan-out API aggregation with strict 2-second timeouts.'], codeTitle: 'Context timeout pattern', code: `ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)\ndefer cancel()\n// Pass ctx down to HTTP / SQL calls`, walkthrough: [['defer cancel()', 'Always release timer resources even on early return.']], mistakes: ['Spawning goroutines with no exit condition or ignoring -race tests.'], quizQ: 'Which command detects concurrent data races in Go tests?', quizOpts: [['go test -race'], ['go fmt -race', 'gofmt only formats code.']], correctIdx: 0, quizExp: 'Run -race in CI for every concurrent Go service.', summary: ['Propagate context.Context and always defer cancel().'] }] },
      { title: 'Production net/http & Testing', level: 'Expert', description: 'Ship hardened single-binary HTTP servers.', lessons: [{ title: 'Table-Driven Tests & Graceful Shutdown', level: 'Expert', durationMin: 14, intro: 'Go ships a complete standard library HTTP server, router (enhanced in 1.22), and testing toolchain out of the box.', explanation: ['Set ReadHeaderTimeout / WriteTimeout on http.Server and listen for SIGTERM to drain in-flight requests cleanly.'], terms: [['Table-Driven Test', 'Go idiom iterating over a slice of test-case structs with t.Run().']], realWorld: ['Zero-dependency Kubernetes microservices.'], codeTitle: 'Go 1.22 route pattern', code: `mux := http.NewServeMux()\nmux.HandleFunc("GET /courses/{id}", func(w http.ResponseWriter, r *http.Request) {\n    fmt.Fprintln(w, r.PathValue("id"))\n})`, walkthrough: [['r.PathValue("id")', 'Built-in path parameters added in Go 1.22.']], mistakes: ['Using http.ListenAndServe with default infinite timeouts in production.'], quizQ: 'Why set timeouts on http.Server in production Go services?', quizOpts: [['To prevent slow-client connections from exhausting memory and file descriptors'], ['To disable TLS', 'Timeouts protect availability independently of TLS.']], correctIdx: 0, quizExp: 'Always configure explicit read/write/idle timeouts.', summary: ['Configure HTTP timeouts and table-driven tests.'] }] },
    ],
  }),

  buildCourse({
    id: 'rust', title: 'Rust Systems Safety & Ownership', languageLabel: 'Rust', versionNote: 'Rust 2021 Edition', category: 'Intermediate', difficulty: 'Intermediate',
    description: 'Achieve C-level performance with compile-time memory safety using ownership, borrowing, lifetimes, enums, Result, and traits.',
    instructorName: 'Henrik Lind', instructorRole: 'Systems Architect', popularityRank: 7, publishedAt: '2026-12-01',
    editorLanguage: 'rust', runnableInBrowser: false, prerequisites: ['Basic programming logic'],
    outcomes: ['Master ownership and borrowing rules', 'Handle errors exhaustively with Option & Result', 'Write zero-cost traits and iterators'],
    modules: [
      { title: 'Ownership & Borrowing', level: 'Beginner', description: 'Understand the borrow checker without fighting it.', lessons: [{ title: 'Ownership, Moves & References', level: 'Beginner', durationMin: 16, intro: 'Rust guarantees memory safety at compile time with zero garbage collector through three simple ownership rules.', explanation: ['Each value has one owner; when the owner goes out of scope, it drops. You may have EITHER any number of immutable (&T) references OR exactly one mutable (&mut T) reference at a time.'], terms: [['Borrow Checker', 'Compile-time analyzer enforcing safe aliasing and lifetimes.'], ['Move Semantics', 'Transferring ownership of heap data without copying bytes.']], realWorld: ['WebAssembly modules, CLI tools (ripgrep), and cloud infrastructure.'], codeTitle: 'Immutable borrowing', code: `fn print_len(s: &String) {\n    println!("len = {}", s.len());\n}\nfn main() {\n    let name = String::from("CreatorSpace");\n    print_len(&name);\n    println!("Still owns: {}", name);\n}`, output: 'len = 12\nStill owns: CreatorSpace', walkthrough: [['&name', 'Borrows name without moving ownership.']], mistakes: ['Trying to hold &mut x and &x active across overlapping lines.'], quizQ: 'How many mutable (&mut T) references to a value may exist simultaneously in Rust?', quizOpts: [['Exactly one'], ['Unlimited', 'Aliased mutability causes data races, which Rust forbids.']], correctIdx: 0, quizExp: 'Exclusive mutability prevents aliasing bugs and data races.', summary: ['Share read access (&T) or grant exclusive write access (&mut T).'], diagram: 'memory-stack-heap' }] },
      { title: 'Enums, Pattern Matching & Option', level: 'Elementary', description: 'Eliminate null completely from your codebase.', lessons: [{ title: 'Option<T> & Exhaustive match', level: 'Elementary', durationMin: 14, intro: 'Rust has no null value. Optional presence is modeled explicitly as Some(T) or None.', explanation: ['Use match to handle every variant; the compiler rejects incomplete matches.'], terms: [['Exhaustive Match', 'Compiler check ensuring every enum variant is covered.']], realWorld: ['Safe parsing and state machines.'], codeTitle: 'Matching Option', code: `fn show(x: Option<i32>) {\n    match x {\n        Some(v) => println!("Value: {}", v),\n        None => println!("Missing"),\n    }\n}\nfn main() { show(Some(7)); }`, output: 'Value: 7', walkthrough: [['Some(v) / None', 'Prevents accidental null dereferences.']], mistakes: ['Calling .unwrap() in production code instead of handling None/Err gracefully.'], quizQ: 'Why should library and production code avoid blind .unwrap() calls?', quizOpts: [['.unwrap() panics and crashes the thread on None or Err'], ['It turns off borrowing', 'Unwrap only affects error handling.']], correctIdx: 0, quizExp: 'Handle absence cleanly via match, if let, or ?.', summary: ['Avoid .unwrap() in production paths.'] }] },
      { title: 'Result<T, E> & the ? Operator', level: 'Intermediate', description: 'Propagate errors cleanly with minimal boilerplate.', lessons: [{ title: 'Recoverable Errors with ?', level: 'Intermediate', durationMin: 14, intro: 'The ? operator returns an Err early or unwraps Ok cleanly on the happy path.', explanation: ['Pair thiserror for libraries and anyhow for applications to preserve rich error chains.'], terms: [['? Operator', 'Syntactic sugar returning Err early from functions returning Result.']], realWorld: ['File parsers and HTTP clients.'], codeTitle: 'Error propagation', code: `fn parse_port(raw: &str) -> Result<u16, std::num::ParseIntError> {\n    let port = raw.parse::<u16>()?;\n    Ok(port)\n}`, walkthrough: [['?', 'Forwards ParseIntError directly if parsing fails.']], mistakes: ['Ignoring #[must_use] warnings on unused Results.'], quizQ: 'What does the ? operator do when applied to an Err value?', quizOpts: [['Immediately returns that Err from the enclosing function'], ['Silently replaces it with 0', 'It propagates the error explicitly.']], correctIdx: 0, quizExp: '? keeps happy paths flat while propagating failures safely.', summary: ['Propagate errors cleanly with ?.'] }] },
      { title: 'Traits, Generics & Iterators', level: 'Advanced', description: 'Zero-cost abstractions compiled to tight loops.', lessons: [{ title: 'Zero-Cost Iterator Chains', level: 'Advanced', durationMin: 14, intro: 'Rust iterator chains (.iter().filter().map().sum()) compile down to machine code just as fast as hand-written C loops.', explanation: ['Traits define shared behavior cleanly without class inheritance.'], terms: [['Trait', 'Shared behavior contract similar to interfaces/typeclasses.']], realWorld: ['High-throughput log analyzers and data pipelines.'], codeTitle: 'Iterator sum', code: `let total: i32 = [1, 2, 3, 4, 5].iter().filter(|&&n| n % 2 == 1).sum();\nprintln!("{}", total);`, output: '9', walkthrough: [['.sum()', 'Consumes the lazy iterator in one zero-allocation pass.']], mistakes: ['Calling .collect::<Vec<_>>() unnecessarily between every iterator step.'], quizQ: 'Why are Rust iterators described as "zero-cost"?', quizOpts: [['They optimize down to the same machine code as manual loops'], ['They cost zero bytes of source code', 'Zero-cost refers to runtime overhead.']], correctIdx: 0, quizExp: 'LLVM optimizes lazy iterators cleanly with zero extra allocations.', summary: ['Chain iterators lazily without intermediate collects.'] }] },
      { title: 'Async Tokio & Fearless Concurrency', level: 'Expert', description: 'Share state safely across threads using Send and Sync.', lessons: [{ title: 'Send, Sync & Thread Safety', level: 'Expert', durationMin: 15, intro: 'Rust’s type system enforces thread safety at compile time: data races literally fail to compile.', explanation: ['Wrap shared cross-thread data in Arc<Mutex<T>> when mutation is required, or prefer message passing over channels.'], terms: [['Arc<Mutex<T>>', 'Atomic reference-counted pointer paired with mutually exclusive lock.']], realWorld: ['Blazingly fast Axum/Tokio web servers.'], codeTitle: 'Concurrency sketch', code: `use std::sync::{Arc, Mutex};\nlet shared = Arc::new(Mutex::new(0));\n*shared.lock().unwrap() += 1;`, walkthrough: [['Arc + Mutex', 'Safe shared ownership + synchronized mutation across threads.']], mistakes: ['Holding a MutexGuard across an .await point inside async Tokio code.'], quizQ: 'What makes Rust concurrency "fearless"?', quizOpts: [['Data races are rejected at compile time by ownership, Send, and Sync'], ['Threads run without memory', 'Safety is verified statically before execution.']], correctIdx: 0, quizExp: 'The compiler eliminates whole classes of concurrency bugs.', summary: ['Never hold blocking Mutex locks across .await points.'] }] },
    ],
  }),
];
