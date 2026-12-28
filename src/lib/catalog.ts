import type { ChallengeDef, CourseDef } from '../types';

export const VISUAL_ASSETS = {
  hero: '/src/assets/images/hero_creatorspace_1798493579470.jpg',
  studio: '/src/assets/images/studio_preview_workspace_1798493579850.jpg',
  academy: '/src/assets/images/academy_visual_1798493580146.jpg',
  communityArt: '/src/assets/images/community_art_showcase_1798493580701.jpg',
  musicStudio: '/src/assets/images/marketplace_music_studio_1798493581186.jpg',
};

export const ACADEMY_COURSES: CourseDef[] = [
  {
    id: 'html-css-foundations',
    title: 'HTML & CSS Architecture',
    category: 'HTML & CSS',
    level: 'Beginner',
    description: 'Build semantic layouts, fluid responsive grids, and accessible dark/light design systems.',
    lessons: [
      {
        id: 'semantic-structure',
        title: '01. Semantic Document Landmarks',
        durationMin: 14,
        summary: 'Structure pages with header, nav, main, article, and footer so browsers and assistive tech parse hierarchy cleanly.',
        body: [
          'Semantic HTML replaces nested generic divs with elements that communicate meaning. Screen readers, search engines, and automated tests all rely on landmark roles like <main>, <nav>, and <section>.',
          'Start every document with a clear heading sequence (one <h1> followed by logical <h2> and <h3> levels) and always pair inputs with explicit <label> elements.',
        ],
        language: 'html',
        starterCode: `<main style="font-family:system-ui;color:#f4f4f6;background:#0b0b0f;padding:24px;">\n  <article>\n    <h1>Design Systems at Scale</h1>\n    <p>Semantic HTML makes interfaces legible everywhere.</p>\n  </article>\n</main>`,
        exercisePrompt: 'Add a <nav> element containing three anchor links above the <article>.',
        quiz: {
          question: 'Which element best represents the primary unique content of a document?',
          options: ['<div>', '<main>', '<span>', '<aside>'],
          correctIndex: 1,
        },
      },
      {
        id: 'css-grid-rhythms',
        title: '02. Responsive CSS Grid Layouts',
        durationMin: 18,
        summary: 'Compose fluid card tracks with repeat(auto-fit, minmax()) without rigid breakpoint hacks.',
        body: [
          'CSS Grid lets you declare two-dimensional layout relationships in a few concise rules. Using minmax() gives cards a comfortable minimum width while absorbing leftover horizontal space gracefully.',
          'Always pair outer container padding with slightly smaller inner gaps so spatial hierarchy reads effortlessly across laptop and tablet screens.',
        ],
        language: 'html',
        starterCode: `<style>\n  body { background:#0b0b0f; color:#f4f4f6; font-family:system-ui; padding:24px; }\n  .grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:16px; }\n  .card { background:#15151d; border:1px solid rgba(255,255,255,0.08); padding:16px; border-radius:10px; }\n</style>\n<div class="grid">\n  <div class="card">Track A</div>\n  <div class="card">Track B</div>\n  <div class="card">Track C</div>\n</div>`,
        exercisePrompt: 'Add a fourth card and experiment with minmax(200px, 1fr).',
        quiz: {
          question: 'What does repeat(auto-fit, minmax(200px, 1fr)) accomplish?',
          options: [
            'Fixes every column to exactly 200px',
            'Automatically wraps columns while keeping them at least 200px wide',
            'Hides columns that overflow the viewport',
            'Converts the grid into flexbox',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'javascript-modern',
    title: 'Modern JavaScript Engineering',
    category: 'JavaScript',
    level: 'Beginner',
    description: 'Master closures, asynchronous workflows, immutable transforms, and DOM event handling.',
    lessons: [
      {
        id: 'array-transforms',
        title: '01. Pure Data Transforms',
        durationMin: 16,
        summary: 'Use map, filter, and reduce to write predictable state pipelines with zero accidental mutations.',
        body: [
          'Pure functions return identical outputs for identical inputs and leave original arrays untouched. This makes UI updates easy to reason about and test.',
          'Chain filter() before map() when deriving view lists so you only transform the records that matter.',
        ],
        language: 'javascript',
        starterCode: `const tracks = [\n  { title: 'Midnight Synth', bpm: 118, published: true },\n  { title: 'Draft Loop', bpm: 96, published: false },\n  { title: 'Glass Pulse', bpm: 124, published: true }\n];\n\nconst liveTitles = tracks\n  .filter(t => t.published)\n  .map(t => t.title);\n\nconsole.log(liveTitles);`,
        exercisePrompt: 'Compute the average BPM of all published tracks using reduce().',
        quiz: {
          question: 'Which array method returns a brand-new array containing only elements that pass a predicate?',
          options: ['forEach', 'filter', 'push', 'sort'],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'typescript-systems',
    title: 'TypeScript Type Systems',
    category: 'TypeScript',
    level: 'Intermediate',
    description: 'Design discriminated unions, strict API boundaries, and reusable generic utilities.',
    lessons: [
      {
        id: 'discriminated-unions',
        title: '01. Discriminated Unions for Safe States',
        durationMin: 20,
        summary: 'Model loading, success, and error states so impossible combinations cannot compile.',
        body: [
          'Instead of juggling separate booleans like isLoading, hasError, and data, define a single union keyed on a literal status field.',
          'TypeScript narrows every branch automatically inside switch or if statements.',
        ],
        language: 'typescript',
        starterCode: `type ExecState =\n  | { status: 'idle' }\n  | { status: 'running' }\n  | { status: 'ok'; stdout: string }\n  | { status: 'error'; message: string };\n\nfunction describe(state: ExecState): string {\n  switch (state.status) {\n    case 'idle': return 'Ready';\n    case 'running': return 'Executing...';\n    case 'ok': return state.stdout;\n    case 'error': return state.message;\n  }\n}\n\nconsole.log(describe({ status: 'ok', stdout: 'Done' }));`,
        exercisePrompt: 'Add a timeout variant to ExecState and handle it in describe().',
        quiz: {
          question: 'What is the main advantage of a discriminated union?',
          options: [
            'Faster JSON serialization at runtime',
            'Prevents impossible state combinations at compile time',
            'Removes the need for TypeScript checks',
            'Automatically creates database indexes',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'python-algorithms',
    title: 'Python & Algorithms',
    category: 'Python',
    level: 'Intermediate',
    description: 'Solve real problem sets with dictionaries, recursion, graph traversal, and complexity analysis.',
    lessons: [
      {
        id: 'hash-maps',
        title: '01. O(n) Lookups with Hash Maps',
        durationMin: 22,
        summary: 'Replace nested quadratic loops with constant-time dictionary lookups.',
        body: [
          'Many beginner solutions compare every pair of elements in O(n^2) time. By storing seen values in a dict as you iterate once, you cut lookup cost down to O(1) average time.',
          'Note: executing Python requires an isolated backend runner (CODE_EXECUTION_URL).',
        ],
        language: 'python',
        starterCode: `def two_sum(nums, target):\n    seen = {}\n    for i, value in enumerate(nums):\n        need = target - value\n        if need in seen:\n            return [seen[need], i]\n        seen[value] = i\n    return []\n\nprint(two_sum([2, 7, 11, 15], 9))`,
        exercisePrompt: 'Return all unique pairs that sum to the target value.',
        quiz: {
          question: 'What is the average time complexity of a Python dictionary key lookup?',
          options: ['O(n^2)', 'O(n)', 'O(log n)', 'O(1)'],
          correctIndex: 3,
        },
      },
    ],
  },
  {
    id: 'c-cpp-memory',
    title: 'C & C++ Systems Foundations',
    category: 'C++',
    level: 'Advanced',
    description: 'Understand memory layout, references, RAII resource safety, and deterministic performance.',
    lessons: [
      {
        id: 'raii-vectors',
        title: '01. Safe Ownership with RAII & std::vector',
        durationMin: 25,
        summary: 'Prefer automatic lifetime management over raw manual allocations.',
        body: [
          'RAII binds resource acquisition to object construction and cleanup to destruction, guaranteeing no memory leaks even when early returns or exceptions occur.',
          'Note: compiling C/C++ requires an isolated backend container runner (CODE_EXECUTION_URL).',
        ],
        language: 'cpp',
        starterCode: `#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> values = {3, 1, 4, 1, 5};\n    int sum = 0;\n    for (int v : values) sum += v;\n    std::cout << "Sum = " << sum << std::endl;\n    return 0;\n}`,
        exercisePrompt: 'Modify the loop to compute both the minimum and maximum value.',
        quiz: {
          question: 'What does RAII ensure in modern C++?',
          options: [
            'Garbage collection runs every second',
            'Resources are automatically released when owning objects leave scope',
            'All functions become recursive',
            'Memory is always allocated on the disk',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
];

export const ACADEMY_CATEGORIES = [
  'All',
  'HTML & CSS',
  'JavaScript',
  'TypeScript',
  'Python',
  'C',
  'C++',
  'Java',
  'Algorithms',
  'Data Structures',
  'Object-Oriented Programming',
  'Web Development',
  'Backend Development',
];

export const CODING_CHALLENGES: ChallengeDef[] = [
  {
    id: 'sum-two-numbers',
    title: 'Sum Two Integers',
    difficulty: 'Beginner',
    language: 'python',
    points: 10,
    description: 'Read two space-separated integers from standard input and print their sum.',
    exampleInput: '4 9',
    expectedOutput: '13',
    starterCode: `a, b = map(int, input().split())\nprint(a + b)\n`,
    testCases: [
      { input: '4 9', expectedOutput: '13' },
      { input: '-5 12', expectedOutput: '7' },
      { input: '100 250', expectedOutput: '350' },
    ],
  },
  {
    id: 'palindrome-check',
    title: 'Case-Insensitive Palindrome',
    difficulty: 'Intermediate',
    language: 'javascript',
    points: 25,
    description: 'Read a string from stdin. Print true if alphanumeric characters read the same forward and backward (ignoring case), otherwise false.',
    exampleInput: 'Race Car',
    expectedOutput: 'true',
    starterCode: `const fs = require('fs');\nconst raw = fs.readFileSync(0, 'utf8').trim();\nconst clean = raw.toLowerCase().replace(/[^a-z0-9]/g, '');\nconsole.log(clean === clean.split('').reverse().join(''));\n`,
    testCases: [
      { input: 'Race Car', expectedOutput: 'true' },
      { input: 'CreatorSpace', expectedOutput: 'false' },
      { input: 'A man, a plan, a canal: Panama', expectedOutput: 'true' },
    ],
  },
  {
    id: 'count-set-bits',
    title: 'Count Set Bits',
    difficulty: 'Advanced',
    language: 'cpp',
    points: 50,
    description: 'Given a non-negative integer n, output the number of 1-bits in its binary representation.',
    exampleInput: '13',
    expectedOutput: '3',
    starterCode: `#include <iostream>\n\nint main() {\n    unsigned long long n;\n    if (!(std::cin >> n)) return 0;\n    int count = 0;\n    while (n > 0) {\n        count += (n & 1ULL);\n        n >>= 1;\n    }\n    std::cout << count << std::endl;\n    return 0;\n}\n`,
    testCases: [
      { input: '13', expectedOutput: '3' },
      { input: '0', expectedOutput: '0' },
      { input: '255', expectedOutput: '8' },
    ],
  },
  {
    id: 'longest-unique-substring',
    title: 'Longest Unique Substring Length',
    difficulty: 'Expert',
    language: 'python',
    points: 100,
    description: 'Given a single line string s, output the length of the longest substring without repeating characters.',
    exampleInput: 'abcabcbb',
    expectedOutput: '3',
    starterCode: `import sys\ns = sys.stdin.read().strip()\nseen = {}\nleft = best = 0\nfor right, ch in enumerate(s):\n    if ch in seen and seen[ch] >= left:\n        left = seen[ch] + 1\n    seen[ch] = right\n    best = max(best, right - left + 1)\nprint(best)\n`,
    testCases: [
      { input: 'abcabcbb', expectedOutput: '3' },
      { input: 'bbbbb', expectedOutput: '1' },
      { input: 'pwwkew', expectedOutput: '3' },
    ],
  },
];

export const REPO_CATEGORIES = [
  'All',
  'Websites',
  'Games',
  'Applications',
  'AI Projects',
  'Programming Tools',
  'Open Source',
  'Educational Projects',
] as const;

export const POST_CATEGORIES = [
  'All',
  'Programming',
  'Music',
  'Artwork',
  'Photography',
  'Video',
  'Tutorial',
  'Ideas',
] as const;

export const MARKETPLACE_CATEGORIES = [
  'All',
  'Web Development',
  'Graphic Design',
  'Music Production',
  'Video Editing',
  'Photography',
  'Digital Art',
  'Animation',
] as const;

export const ACHIEVEMENT_DEFINITIONS = [
  { key: 'first_project', title: 'First Project', description: 'Created your first workspace in Developer Studio.' },
  { key: 'first_published', title: 'First Published Work', description: 'Published a public project for the community.' },
  { key: 'first_post', title: 'First Community Post', description: 'Shared an update, tutorial, or artwork.' },
  { key: 'first_repo', title: 'Repository Maintainer', description: 'Created your first software repository.' },
  { key: 'course_lesson', title: 'Active Learner', description: 'Completed a lesson inside CreatorSpace Academy.' },
];
