import type { AcademyCourse, AcademyLesson, AcademyLevel } from '../../types';

function makeJsLesson(
  id: string,
  title: string,
  level: AcademyLevel,
  durationMin: number,
  intro: string,
  explanation: string[],
  terminology: { term: string; definition: string }[],
  realWorldExamples: string[],
  codeTitle: string,
  code: string,
  output: string,
  walkthrough: { lineLabel: string; explanation: string }[],
  commonMistakes: string[],
  starterCode: string,
  solutionCode: string,
  exercises: AcademyLesson['exercises'],
  knowledgeCheck: AcademyLesson['knowledgeCheck'],
  summary: string[],
  diagram: AcademyLesson['diagram'] = 'none',
  publishedAt = '2026-11-15'
): AcademyLesson {
  return {
    id,
    title,
    level,
    durationMin,
    publishedAt,
    environmentNote: 'JavaScript ES2024 · Runs in modern browsers and Node.js 22',
    intro,
    explanation,
    terminology,
    realWorldExamples,
    codeExample: { title: codeTitle, language: 'javascript', code, output, walkthrough },
    commonMistakes,
    diagram,
    editorLanguage: 'javascript',
    runnableInBrowser: true,
    starterCode,
    solutionCode,
    exercises,
    knowledgeCheck,
    summary,
  };
}

export const JAVASCRIPT_COURSE: AcademyCourse = {
  id: 'javascript',
  slug: 'javascript',
  title: 'JavaScript Complete Path',
  languageLabel: 'JavaScript',
  versionNote: 'ECMAScript 2024 (Browser + Node.js 22)',
  category: 'Beginner',
  difficulty: 'Beginner',
  format: 'Interactive Lesson',
  description:
    'Master modern JavaScript from first principles to asynchronous architecture, closures, the DOM, and real browser applications across 11 structured modules.',
  instructorName: 'Elena Vance',
  instructorRole: 'Principal Frontend Engineer',
  popularityRank: 1,
  publishedAt: '2026-12-01',
  prerequisites: ['Basic familiarity with reading and writing text files'],
  outcomes: [
    'Write clean, predictable ES2024 code with let, const, functions, arrays, and objects',
    'Reason about execution context, closures, hoisting, promises, and the event loop',
    'Manipulate the DOM safely and handle browser events without memory leaks',
    'Ship complete interactive browser mini-projects without external frameworks',
  ],
  isFlagship: true,
  modules: [
    // ==================== MODULE 1 ====================
    {
      id: 'js-m1',
      number: 1,
      title: 'Introduction to JavaScript',
      level: 'Beginner',
      description: 'Understand what programming is, how JS engines run code, and where JavaScript executes.',
      lessons: [
        makeJsLesson(
          'js-m1-l1',
          'What is Programming & What is JavaScript?',
          'Beginner',
          12,
          'Programming is giving a computer exact, unambiguous instructions to solve a problem. JavaScript is the high-level language that powers interactive logic on virtually every web page and increasingly on servers.',
          [
            'Every program breaks a task into three steps: receiving input, transforming data using rules and state, and producing output. Computers never guess your intent—they follow instructions literally, line by line.',
            'JavaScript (formally ECMAScript) was built for browsers to make static HTML documents respond to clicks, form submissions, animations, and network requests. Today the exact same language also runs on servers via Node.js, desktop apps, and mobile apps.',
            'JavaScript is dynamically typed (values carry types rather than variable declarations) and multi-paradigm (you can write procedural, object-oriented, or functional code).',
          ],
          [
            { term: 'Algorithm', definition: 'A finite sequence of clear steps that solves a problem.' },
            { term: 'ECMAScript', definition: 'The official standard specification that defines JavaScript.' },
            { term: 'Runtime', definition: 'The environment (such as Chrome or Node.js) that executes your code and provides APIs.' },
          ],
          [
            'Validating an email address before a form submits to a server.',
            'Calculating shopping cart totals and tax immediately as items are added.',
            'Updating a live sports scoreboard or chat feed without reloading the page.',
          ],
          'Your first JavaScript program',
          `const platform = "CreatorSpace";
const year = 2026;
console.log("Welcome to " + platform + " (" + year + ")");`,
          'Welcome to CreatorSpace (2026)',
          [
            { lineLabel: 'Line 1', explanation: 'Declares a constant string named platform.' },
            { lineLabel: 'Line 2', explanation: 'Stores the numeric value 2026.' },
            { lineLabel: 'Line 3', explanation: 'Joins text and values with + and prints to the console.' },
          ],
          [
            'Confusing Java with JavaScript—they are completely separate languages with different designs and runtimes.',
            'Forgetting quotation marks around text strings, causing a ReferenceError.',
          ],
          `// Change the name and print a personalized greeting\nconst name = "Learner";\nconsole.log("Hello, " + name + "!");`,
          `const name = "Ada";\nconsole.log("Hello, " + name + "! Welcome to JavaScript.");`,
          [
            {
              id: 'js-m1-l1-e1',
              type: 'mcq',
              prompt: 'What is the official specification that standardizes JavaScript?',
              options: [
                { label: 'ECMAScript' },
                { label: 'Java SE', whyWrong: 'Java is a distinct language governed separately from JavaScript.' },
                { label: 'HTML5', whyWrong: 'HTML5 defines document structure, not scripting syntax.' },
              ],
              correctIndex: 0,
              explanation: 'TC39 maintains the ECMAScript specification implemented by V8, SpiderMonkey, and JavaScriptCore.',
            },
            {
              id: 'js-m1-l1-e2',
              type: 'write_code',
              prompt: 'Print a greeting message using console.log and a const variable.',
              acceptablePatterns: ['const\\s+\\w+', 'console\\.log\\('],
              expectedText: 'const greeting = "..."; console.log(greeting);',
              explanation: 'Storing text in const and passing it to console.log verifies your first working script.',
            },
          ],
          {
            question: 'Which statement accurately describes JavaScript?',
            options: [
              { label: 'A compiled-only language that runs strictly inside databases', whyWrong: 'JavaScript runs in browsers and server runtimes like Node.js.' },
              { label: 'A dynamically typed, multi-paradigm language standardized as ECMAScript' },
              { label: 'A lightweight subset of Java designed only for styling pages', whyWrong: 'CSS styles pages, and JS is unrelated to Java.' },
            ],
            correctIndex: 1,
            explanation: 'JavaScript supports functional, imperative, and object-oriented patterns under ECMAScript.',
          },
          [
            'Programming translates human intent into precise step-by-step instructions.',
            'JavaScript powers interactive web interfaces, servers, and tooling.',
            'Always wrap text values in quotes and output diagnostics with console.log().',
          ]
        ),
        makeJsLesson(
          'js-m1-l2',
          'How JavaScript Works: Engines, Browser & Node.js',
          'Beginner',
          14,
          'Before writing complex logic, you need a mental model of how a JavaScript engine turns source text into executed machine instructions.',
          [
            'Engines like V8 (Chrome, Node.js), SpiderMonkey (Firefox), and JavaScriptCore (Safari) parse your text into an Abstract Syntax Tree (AST), compile hot paths Just-In-Time (JIT) to machine code, and manage memory automatically via garbage collection.',
            'Inside a browser, the engine sits alongside Web APIs such as the DOM (document), fetch, and timers. Inside Node.js, the engine sits alongside system APIs such as fs (filesystem), http, and process—there is no window or document in Node.js.',
          ],
          [
            { term: 'V8 Engine', definition: 'Google’s open-source JavaScript and WebAssembly engine used by Chrome and Node.js.' },
            { term: 'JIT Compilation', definition: 'Compiling frequently executed code to fast native machine code at runtime.' },
            { term: 'Garbage Collector', definition: 'Automatic process that frees memory no longer reachable by your program.' },
          ],
          [
            'Running UI validation using document.querySelector in Chrome.',
            'Running an Express API server using Node.js with zero DOM dependencies.',
          ],
          'Detecting runtime capabilities safely',
          `const hasDOM = typeof document !== "undefined";
const hasProcess = typeof process !== "undefined";
console.log("Browser DOM available:", hasDOM);
console.log("Node.js process available:", hasProcess);`,
          'Browser DOM available: true\nNode.js process available: false',
          [
            { lineLabel: 'Line 1', explanation: 'Safely checks if the browser document global exists without throwing.' },
            { lineLabel: 'Line 2', explanation: 'Checks if the Node.js process global exists.' },
          ],
          [
            'Calling document.getElementById inside a Node.js script where no browser DOM exists.',
            'Using fs.readFile inside browser JavaScript where OS filesystem access is sandboxed.',
          ],
          `// Print true if window is defined in this environment\nconsole.log(typeof window !== "undefined");`,
          `const env = typeof window !== "undefined" ? "Browser" : "Server";\nconsole.log("Running in:", env);`,
          [
            {
              id: 'js-m1-l2-e1',
              type: 'match_terms',
              prompt: 'Match each JavaScript concept to its role.',
              matchPairs: [
                { term: 'V8', definition: 'Parses and JIT-compiles JS code' },
                { term: 'DOM', definition: 'Browser API representing HTML elements' },
                { term: 'Node.js', definition: 'Server runtime with filesystem & HTTP APIs' },
              ],
              explanation: 'Separating the core language engine from host APIs explains where code can run.',
            },
          ],
          {
            question: 'Why does calling document.body throw in standard Node.js?',
            options: [
              { label: 'Node.js does not support const variables', whyWrong: 'Node.js fully supports modern ES syntax.' },
              { label: 'The DOM is a browser host API, not part of the Node.js runtime' },
              { label: 'You must import document from Math', whyWrong: 'Math only provides numeric helpers.' },
            ],
            correctIndex: 1,
            explanation: 'document belongs to Web APIs provided by browsers, whereas Node.js exposes OS and networking APIs.',
          },
          [
            'Engines parse source code, build an AST, and JIT-compile hot code paths.',
            'Browsers expose DOM/window; Node.js exposes filesystem/HTTP APIs.',
            'Use typeof checks when writing code shared across browser and server.',
          ],
          'event-loop'
        ),
        makeJsLesson(
          'js-m1-l3',
          'Setting Up Your Development Environment & Debugging Tools',
          'Beginner',
          10,
          'Professional JavaScript engineers rely on strict syntax checking, browser DevTools, and fast editor feedback loops.',
          [
            'Use console.log for quick checks, console.table for arrays of objects, and console.error for failure paths. Open DevTools (F12 or Cmd+Opt+I) to inspect variables with breakpoints rather than guessing.',
            'In CreatorSpace Developer Studio, HTML/CSS/JS runs inside an isolated browser sandbox so you can test ideas safely right next to your lessons.',
          ],
          [
            { term: 'Breakpoint', definition: 'A pause point in code allowing you to inspect live variables step by step.' },
            { term: 'Strict Mode', definition: 'Opt-in mode ("use strict") that turns silent mistakes into clear errors.' },
          ],
          ['Inspecting an API JSON payload via console.table(users).', 'Stepping through a failing loop line-by-line in Sources/Debugger.'],
          'Structured console logging',
          `"use strict";
const lessons = [
  { topic: "Intro", min: 12 },
  { topic: "Variables", min: 15 },
];
console.table(lessons);
console.log("Total minutes:", 12 + 15);`,
          'Total minutes: 27',
          [
            { lineLabel: 'Line 1', explanation: 'Enables strict mode so accidental globals throw immediately.' },
            { lineLabel: 'Line 6', explanation: 'Prints structured array records clearly.' },
          ],
          ['Relying only on alert() popups instead of console logging or breakpoints.'],
          `"use strict";\nconst count = 3;\nconsole.log("Ready with", count, "tabs");`,
          `"use strict";\nconst tools = ["Editor", "Console", "Debugger"];\nconsole.log("Tools ready:", tools.length);`,
          [
            {
              id: 'js-m1-l3-e1',
              type: 'mcq',
              prompt: 'What does "use strict"; accomplish at the top of a script?',
              options: [
                { label: 'It converts JavaScript into Python', whyWrong: 'It changes error semantics within JS only.' },
                { label: 'It catches silent bugs such as assigning to undeclared variables' },
                { label: 'It disables console.log', whyWrong: 'Console methods continue working normally.' },
              ],
              correctIndex: 1,
              explanation: 'Strict mode throws ReferenceError on undeclared assignments and prevents several unsafe patterns.',
            },
          ],
          {
            question: 'Which console method displays an array of objects in a neat grid?',
            options: [
              { label: 'console.grid()', whyWrong: 'No console.grid method exists in standard runtimes.' },
              { label: 'console.table()' },
              { label: 'console.alert()', whyWrong: 'alert is a blocking window function, not on console.' },
            ],
            correctIndex: 1,
            explanation: 'console.table() renders tabular data cleanly inside browser DevTools and Node.js.',
          },
          [
            'Enable "use strict" (or ES modules, which are strict automatically).',
            'Prefer console.log/table and breakpoints over blocking alerts.',
          ]
        ),
      ],
    },

    // ==================== MODULE 2 ====================
    {
      id: 'js-m2',
      number: 2,
      title: 'Variables and Data Types',
      level: 'Beginner',
      description: 'Store data cleanly with let/const, understand primitives vs references, typeof, and type conversion.',
      lessons: [
        makeJsLesson(
          'js-m2-l1',
          'let, const, and var — Declaring Bindings Safely',
          'Beginner',
          14,
          'Choosing the right variable declaration prevents accidental overwrites and scoping bugs before they happen.',
          [
            'Default to const for any variable that will not be reassigned. Use let only when the binding genuinely needs to point to a new value (like a loop counter or score).',
            'Avoid var in modern code: var is function-scoped and hoisted to undefined, which routinely leaks variables out of if-blocks and loops.',
            'Important nuance: const prevents reassigning the variable reference itself, NOT mutating properties inside an object or pushing items into an array.',
          ],
          [
            { term: 'Block Scope', definition: 'Visibility limited strictly to the enclosing { } braces.' },
            { term: 'Reassignment', definition: 'Pointing an existing variable name to a new value using =.' },
          ],
          ['Storing API base URLs with const.', 'Tracking a live countdown timer with let.'],
          'const vs let in practice',
          `const siteName = "CreatorSpace";
let score = 0;
score = score + 10;
const tags = ["js"];
tags.push("es2024"); // Allowed! Reference didn't change
console.log(siteName, score, tags);`,
          'CreatorSpace 10 ["js", "es2024"]',
          [
            { lineLabel: 'Line 1', explanation: 'siteName cannot be reassigned later.' },
            { lineLabel: 'Line 2–3', explanation: 'let permits updating score to 10.' },
            { lineLabel: 'Line 4–5', explanation: 'Mutating a const array is allowed; replacing tags = [] would throw.' },
          ],
          [
            'Using let everywhere out of habit instead of defaulting to const.',
            'Assuming const deeply freezes arrays or objects.',
          ],
          `// Fix the bug where a constant is reassigned\nconst points = 5;\npoints = 10;\nconsole.log(points);`,
          `let points = 5;\npoints = 10;\nconsole.log(points);`,
          [
            {
              id: 'js-m2-l1-e1',
              type: 'find_error',
              prompt: 'Which line throws a TypeError at runtime?',
              codeSnippet: `1: const user = { name: "Sam" };\n2: user.name = "Maya";\n3: user = { name: "Leo" };`,
              options: [
                { label: 'Line 1', whyWrong: 'Valid object declaration.' },
                { label: 'Line 2', whyWrong: 'Mutating a property on a const object is legal.' },
                { label: 'Line 3' },
              ],
              correctIndex: 2,
              explanation: 'Reassigning a const binding throws TypeError: Assignment to constant variable.',
            },
          ],
          {
            question: 'Which declaration keyword should be your default choice in modern JS?',
            options: [
              { label: 'var', whyWrong: 'var leaks out of blocks and invites subtle hoisting bugs.' },
              { label: 'const' },
              { label: 'global', whyWrong: 'global is not a variable declaration keyword.' },
            ],
            correctIndex: 1,
            explanation: 'Use const by default and switch to let only when reassignment is required.',
          },
          [
            'const prevents reassignment; let allows reassignment; avoid var.',
            'const objects/arrays can still have their contents modified unless frozen.',
          ]
        ),
        makeJsLesson(
          'js-m2-l2',
          'Strings, Numbers, Booleans, undefined, null & typeof',
          'Beginner',
          16,
          'Every value in JavaScript belongs to either a primitive type or an object reference. Knowing the difference keeps comparisons and math bug-free.',
          [
            'The core primitives are string (text), number (64-bit IEEE-754 float), boolean (true/false), undefined (declared but unassigned), null (intentional absence of value), bigint, and symbol.',
            'Use template literals (`Hello ${name}`) with backticks to embed expressions cleanly without messy string concatenation.',
            'Use typeof to inspect a value’s runtime type—remember the famous historical quirk that typeof null returns "object".',
          ],
          [
            { term: 'Primitive', definition: 'An immutable single value copied directly by value.' },
            { term: 'Template Literal', definition: 'Backtick-delimited string supporting ${expression} interpolation.' },
            { term: 'NaN', definition: 'Special numeric value representing Not-a-Number from invalid math.' },
          ],
          ['Formatting currency and user greetings with template literals.', 'Checking whether an optional API field is null vs undefined.'],
          'Inspecting types with typeof',
          `const lang = "JavaScript";
const version = 2024;
const isReady = true;
let unassigned;
const empty = null;
console.log(\`\${lang} \${version} ready=\${isReady}\`);
console.log(typeof lang, typeof version, typeof unassigned, typeof empty);`,
          'JavaScript 2024 ready=true\nstring number undefined object',
          [
            { lineLabel: 'Line 6', explanation: 'Backticks allow inline variable interpolation.' },
            { lineLabel: 'Line 7', explanation: 'typeof null historically evaluates to "object".' },
          ],
          [
            'Using typeof x === "null" (never true; check x === null directly).',
            'Ignoring floating-point precision like 0.1 + 0.2 === 0.30000000000000004.',
          ],
          `const first = "Ada";\nconst count = 4;\nconsole.log(\`\${first} finished \${count} lessons\`);`,
          `const first = "Ada";\nconst count = 4;\nconsole.log(\`\${first} finished \${count} lessons\`);`,
          [
            {
              id: 'js-m2-l2-e1',
              type: 'predict_output',
              prompt: 'What does typeof null evaluate to in JavaScript?',
              options: [
                { label: '"null"', whyWrong: 'This is a famous historical quirk in JS.' },
                { label: '"object"' },
                { label: '"undefined"', whyWrong: 'Only uninitialized/missing bindings have typeof "undefined".' },
              ],
              correctIndex: 1,
              explanation: 'For backward compatibility with early JS engines, typeof null returns "object". Always check value === null.',
            },
            {
              id: 'js-m2-l2-e2',
              type: 'fill_blank',
              prompt: 'Complete the statement to check strict equality against null:',
              codeSnippet: 'const isMissing = data ___ null;',
              expectedText: '===',
              acceptablePatterns: ['^===$'],
              explanation: 'Strict equality (===) checks null without matching undefined.',
            },
          ],
          {
            question: 'What is the difference between undefined and null?',
            options: [
              { label: 'undefined means not yet assigned; null represents an intentional empty value' },
              { label: 'null is a string and undefined is a number', whyWrong: 'Both are separate primitive values.' },
              { label: 'They throw identical errors when logged', whyWrong: 'Both log cleanly without errors.' },
            ],
            correctIndex: 0,
            explanation: 'Use null intentionally to clear a value; JS assigns undefined automatically to uninitialized variables.',
          },
          [
            'JavaScript has 7 primitive types including string, number, boolean, null, and undefined.',
            'Prefer template literals over string + concatenation.',
            'Check value === null directly because typeof null === "object".',
          ]
        ),
        makeJsLesson(
          'js-m2-l3',
          'Type Conversion & Primitive vs Reference Values',
          'Elementary',
          15,
          'Bugs often happen when text "10" gets concatenated instead of added, or when two variables accidentally share the same object in memory.',
          [
            'Prefer explicit conversion with Number("42"), String(42), and Boolean(val) over implicit coercion. Avoid parseInt without a radix when parsing decimals.',
            'Primitives copy their actual value on assignment. Objects and arrays copy a reference (pointer) to the same heap memory—mutating one alias mutates the other unless you clone it ({ ...obj } or [...arr]).',
          ],
          [
            { term: 'Stack', definition: 'Fast memory region storing primitives and references.' },
            { term: 'Heap', definition: 'Dynamic memory storing objects, arrays, and functions.' },
            { term: 'Shallow Copy', definition: 'Creating a new top-level object/array with spread syntax.' },
          ],
          ['Converting HTML input.value (always a string) using Number() before adding.', 'Cloning React state arrays before sorting so originals are preserved.'],
          'Reference aliasing vs cloning',
          `const original = [1, 2];
const alias = original;       // Same reference!
const copy = [...original];   // Separate array
copy.push(3);
alias.push(99);
console.log("original:", original, "copy:", copy);
console.log("explicit sum:", Number("12") + 8);`,
          'original: [1, 2, 99] copy: [1, 2, 3]\nexplicit sum: 20',
          [
            { lineLabel: 'Line 2', explanation: 'alias points to the exact same array as original.' },
            { lineLabel: 'Line 3', explanation: 'Spread [...] creates a distinct shallow copy.' },
          ],
          ['Adding "5" + 3 expecting 8—JS produces "53" because + favors string concatenation.'],
          `const input = "25";\nconst total = input + 5; // Fix so total is 30\nconsole.log(total);`,
          `const input = "25";\nconst total = Number(input) + 5;\nconsole.log(total);`,
          [
            {
              id: 'js-m2-l3-e1',
              type: 'predict_output',
              prompt: 'What does console.log("10" + 5, "10" - 5) print?',
              options: [
                { label: '15 5', whyWrong: 'The + operator concatenates when either side is a string.' },
                { label: '"105" 5' },
                { label: '"105" "105"', whyWrong: 'The - operator coerces both operands to numbers.' },
              ],
              correctIndex: 1,
              explanation: '+ concatenates with strings ("105"), while - forces numeric subtraction (5). Convert explicitly with Number().',
            },
          ],
          {
            question: 'How do you make a safe top-level copy of an array named items?',
            options: [
              { label: 'const copy = items;', whyWrong: 'That copies the reference, not the array elements.' },
              { label: 'const copy = [...items];' },
              { label: 'const copy = Number(items);', whyWrong: 'Number() cannot copy an array.' },
            ],
            correctIndex: 1,
            explanation: 'Spread syntax [...items] allocates a fresh array containing the elements.',
          },
          [
            'Convert strings to numbers explicitly with Number().',
            'Objects and arrays are passed and copied by reference.',
          ],
          'memory-stack-heap'
        ),
      ],
    },

    // ==================== MODULE 3 ====================
    {
      id: 'js-m3',
      number: 3,
      title: 'Operators & Precedence',
      level: 'Beginner',
      description: 'Master arithmetic, assignment, strict comparison, logical short-circuiting, and operator precedence.',
      lessons: [
        makeJsLesson(
          'js-m3-l1',
          'Arithmetic, Assignment & Comparison Operators',
          'Beginner',
          12,
          'Operators combine and compare values. Always prefer strict equality (=== and !==) to avoid unpredictable coercion.',
          [
            'Arithmetic operators include +, -, *, /, % (remainder/modulo), and ** (exponentiation). Compound assignments like += and *= update a variable cleanly.',
            'Loose equality (==) coerces types before comparing (so 0 == "" is true!). Strict equality (===) checks both type and value with zero surprises.',
          ],
          [
            { term: 'Modulo (%)', definition: 'Returns the remainder after division, useful for even/odd checks.' },
            { term: 'Strict Equality (===)', definition: 'True only when both value and data type match.' },
          ],
          ['Checking if a row index is even with index % 2 === 0.', 'Computing compound interest with principal * (1 + rate) ** years.'],
          'Strict comparison & modulo',
          `const n = 14;
console.log("Is even:", n % 2 === 0);
console.log("5 == '5':", 5 == "5");
console.log("5 === '5':", 5 === "5");
console.log("2 ** 4:", 2 ** 4);`,
          'Is even: true\n5 == \'5\': true\n5 === \'5\': false\n2 ** 4: 16',
          [
            { lineLabel: 'Line 2', explanation: '14 divided by 2 leaves remainder 0, so it is even.' },
            { lineLabel: 'Line 3–4', explanation: 'Shows why === is far safer than ==.' },
          ],
          ['Writing single = (assignment) inside an if condition instead of ===.'],
          `const num = 9;\nconsole.log("Is odd:", num % 2 === 1);`,
          `const num = 9;\nconsole.log("Is odd:", num % 2 !== 0);`,
          [
            {
              id: 'js-m3-l1-e1',
              type: 'predict_output',
              prompt: 'What does 17 % 5 evaluate to?',
              options: [
                { label: '3', whyWrong: '3 is the quotient (integer part), not the remainder.' },
                { label: '2' },
                { label: '3.4', whyWrong: 'Modulo returns the remainder, not decimal division.' },
              ],
              correctIndex: 1,
              explanation: '5 fits into 17 three times (15), leaving a remainder of 2.',
            },
          ],
          {
            question: 'Which comparison checks both value and type equality?',
            options: [
              { label: '==', whyWrong: 'Loose equality performs type coercion.' },
              { label: '===' },
              { label: '=', whyWrong: '= is assignment, not comparison.' },
            ],
            correctIndex: 1,
            explanation: 'Always prefer === and !== in JavaScript.',
          },
          ['Use === / !== everywhere.', 'Modulo (%) checks divisibility and cycles indices cleanly.']
        ),
        makeJsLesson(
          'js-m3-l2',
          'Logical Operators, Nullish Coalescing & Precedence',
          'Elementary',
          13,
          'Logical operators (&&, ||, !, ??) control decisions and default values efficiently using short-circuit evaluation.',
          [
            '&& returns the first falsy value (or last value if all truthy). || returns the first truthy value. Because 0 and "" are falsy, prefer ?? (nullish coalescing) when falling back only from null or undefined.',
            'Multiplication and division run before addition and subtraction; parentheses always win. Use parentheses whenever readability improves.',
          ],
          [
            { term: 'Short-Circuiting', definition: 'Stopping evaluation early once the logical outcome is determined.' },
            { term: 'Nullish Coalescing (??)', definition: 'Falls back to the right operand only for null or undefined.' },
          ],
          ['Defaulting a volume slider: const vol = savedVol ?? 50; (keeps 0!).', 'Guarding property access with user && user.name (or user?.name).'],
          '?? vs || with zero',
          `const count = 0;
console.log("With ||:", count || 10);
console.log("With ??:", count ?? 10);
console.log("Precedence:", 2 + 3 * 4, (2 + 3) * 4);`,
          'With ||: 10\nWith ??: 0\nPrecedence: 14 20',
          [
            { lineLabel: 'Line 2', explanation: '0 is falsy, so || incorrectly swaps in 10.' },
            { lineLabel: 'Line 3', explanation: '0 is not null/undefined, so ?? keeps 0 accurately.' },
          ],
          ['Using || for numeric defaults when 0 is a valid value.'],
          `const timeout = 0;\nconst effective = timeout || 3000; // Fix using ??\nconsole.log(effective);`,
          `const timeout = 0;\nconst effective = timeout ?? 3000;\nconsole.log(effective);`,
          [
            {
              id: 'js-m3-l2-e1',
              type: 'predict_output',
              prompt: 'What does 2 + 4 * 3 evaluate to?',
              options: [
                { label: '18', whyWrong: 'Addition does not run before multiplication.' },
                { label: '14' },
                { label: '24', whyWrong: 'Check multiplication order: 4 * 3 = 12, then + 2.' },
              ],
              correctIndex: 1,
              explanation: 'Multiplication has higher precedence than addition: 12 + 2 = 14.',
            },
          ],
          {
            question: 'When should you prefer ?? over || for default values?',
            options: [
              { label: 'When 0, false, or "" are valid values that must not be replaced' },
              { label: 'When you want to concatenate strings', whyWrong: 'Use + or template literals.' },
              { label: 'Never; they behave identically', whyWrong: '|| treats all falsy values as missing.' },
            ],
            correctIndex: 0,
            explanation: 'Nullish coalescing only triggers on null or undefined.',
          },
          ['Use ?? to preserve legitimate falsy values like 0 or "".', 'Use parentheses to make complex math precedence explicit.']
        ),
      ],
    },

    // ==================== MODULE 4 ====================
    {
      id: 'js-m4',
      number: 4,
      title: 'Conditions & Control Flow',
      level: 'Beginner',
      description: 'Branch execution cleanly using if/else, else if, switch, ternary expressions, and guard clauses.',
      lessons: [
        makeJsLesson(
          'js-m4-l1',
          'if, else if, else & Nested Conditions',
          'Beginner',
          12,
          'Conditional statements let your program choose different paths based on runtime data.',
          [
            'Order else if branches from most specific to most general. Once one branch matches, JS skips the rest of the chain.',
            'Deeply nested if statements quickly become hard to read. Combine conditions with && or return early using guard clauses to keep logic flat.',
          ],
          [{ term: 'Guard Clause', definition: 'An early return handling invalid cases so main logic stays flat.' }],
          ['Assigning letter grades from numeric test scores.', 'Blocking checkout when a shopping cart is empty.'],
          'Clean grading branches',
          `const score = 84;
let grade;
if (score >= 90) grade = "A";
else if (score >= 80) grade = "B";
else if (score >= 70) grade = "C";
else grade = "Review";
console.log("Grade:", grade);`,
          'Grade: B',
          [{ lineLabel: 'Line 3–6', explanation: 'Checks highest threshold first; stops at score >= 80.' }],
          ['Checking >= 70 before >= 90, which causes a score of 95 to wrongly receive "C".'],
          `const temp = 28;\n// Print "Warm" if >= 25 else "Cool"\nconsole.log("Check temp");`,
          `const temp = 28;\nif (temp >= 25) console.log("Warm");\nelse console.log("Cool");`,
          [
            {
              id: 'js-m4-l1-e1',
              type: 'mcq',
              prompt: 'Why should conditions inside an else-if chain be ordered from highest to lowest for grading?',
              options: [
                { label: 'Because JavaScript stops at the first branch that evaluates to true' },
                { label: 'Because JS throws a syntax error otherwise', whyWrong: 'JS executes it, just with wrong results.' },
              ],
              correctIndex: 0,
              explanation: 'Once a condition matches, subsequent else-if blocks are skipped.',
            },
          ],
          {
            question: 'What keeps conditional logic easier to read than 4 levels of nested ifs?',
            options: [{ label: 'Early returns (guard clauses) and logical operators' }, { label: 'Replacing all ifs with var', whyWrong: 'var is unrelated to branching.' }],
            correctIndex: 0,
            explanation: 'Guard clauses flatten indentation and make preconditions explicit.',
          },
          ['Order else-if chains carefully.', 'Use guard clauses instead of deep nesting.']
        ),
        makeJsLesson(
          'js-m4-l2',
          'switch Statements & the Ternary Operator',
          'Elementary',
          11,
          'Use switch when matching one expression against many discrete values, and ternary (cond ? a : b) for concise value selection.',
          [
            'Every switch case needs a break (or return) unless you intentionally want fall-through to the next case. Always include a default branch.',
            'Keep ternary expressions simple and never nest three ternaries together.',
          ],
          [
            { term: 'Fall-Through', definition: 'When execution continues into the next switch case because break was omitted.' },
            { term: 'Ternary Operator', definition: 'Inline conditional expression: condition ? valueIfTrue : valueIfFalse.' },
          ],
          ['Handling HTTP status codes in switch.', 'Choosing singular vs plural labels with ternary.'],
          'switch & ternary together',
          `const role = "editor";
switch (role) {
  case "admin": console.log("Full access"); break;
  case "editor": console.log("Can publish"); break;
  default: console.log("Read only");
}
const count = 1;
console.log(\`\${count} \${count === 1 ? "item" : "items"}\`);`,
          'Can publish\n1 item',
          [
            { lineLabel: 'Line 2–6', explanation: 'Matches "editor" with strict equality and breaks.' },
            { lineLabel: 'Line 8', explanation: 'Selects singular or plural cleanly inline.' },
          ],
          ['Forgetting break inside switch, causing multiple cases to run unexpectedly.'],
          `const isOnline = true;\nconst label = isOnline ? "Online" : "Offline";\nconsole.log(label);`,
          `const isOnline = true;\nconst label = isOnline ? "Online" : "Offline";\nconsole.log(label);`,
          [
            {
              id: 'js-m4-l2-e1',
              type: 'fill_blank',
              prompt: 'Complete the ternary expression returning "Yes" when ok is true:',
              codeSnippet: 'const msg = ok ___ "Yes" : "No";',
              expectedText: '?',
              acceptablePatterns: ['^\\?$'],
              explanation: 'The ternary syntax is condition ? trueValue : falseValue.',
            },
          ],
          {
            question: 'What happens if you omit break after a matching switch case?',
            options: [
              { label: 'Execution falls through and runs the next case block too' },
              { label: 'JavaScript throws a ReferenceError', whyWrong: 'It is valid syntax, which is why bugs sneak in.' },
            ],
            correctIndex: 0,
            explanation: 'Always add break or return at the end of each switch case.',
          },
          ['Include break and default in switch statements.', 'Reserve ternaries for concise two-branch expressions.']
        ),
      ],
    },

    // ==================== MODULE 5 ====================
    {
      id: 'js-m5',
      number: 5,
      title: 'Loops & Iteration',
      level: 'Elementary',
      description: 'Automate repetitive tasks using for, while, do...while, break, continue, and nested loops.',
      lessons: [
        makeJsLesson(
          'js-m5-l1',
          'for, while & do...while Loops',
          'Elementary',
          14,
          'Loops repeat a block while a condition holds—eliminating copy-pasted code and processing collections of any size.',
          [
            'Use a classic for loop (or for...of) when iterating over a known count or array. Use while when the stopping condition depends on dynamic state.',
            'A do...while loop guarantees its body executes at least once before evaluating the condition.',
          ],
          [{ term: 'Infinite Loop', definition: 'A loop whose exit condition never becomes false, freezing the tab.' }],
          ['Summing invoice line items.', 'Retrying a task while attempts < 3.'],
          'Three loop styles',
          `let sum = 0;
for (let i = 1; i <= 5; i++) {
  sum += i;
}
console.log("for sum:", sum);

let n = 3;
while (n > 0) {
  console.log("countdown:", n);
  n--;
}`,
          'for sum: 15\ncountdown: 3\ncountdown: 2\ncountdown: 1',
          [
            { lineLabel: 'Line 2–4', explanation: 'Adds 1 + 2 + 3 + 4 + 5.' },
            { lineLabel: 'Line 8–11', explanation: 'Decrements n each pass so the loop terminates safely.' },
          ],
          ['Forgetting to increment or decrement the counter in a while loop, causing an infinite hang.'],
          `let total = 0;\nfor (let i = 1; i <= 4; i++) {\n  total += i;\n}\nconsole.log(total);`,
          `let total = 0;\nfor (let i = 1; i <= 10; i++) {\n  total += i;\n}\nconsole.log("1..10:", total);`,
          [
            {
              id: 'js-m5-l1-e1',
              type: 'predict_output',
              prompt: 'How many times does the loop body execute? for (let i = 0; i < 4; i++) { ... }',
              options: [
                { label: '3', whyWrong: 'Counts 0, 1, 2, 3 — four iterations total.' },
                { label: '4' },
                { label: '5', whyWrong: 'Stops once i reaches 4 because 4 < 4 is false.' },
              ],
              correctIndex: 1,
              explanation: 'Starting at 0 with < 4 runs for indices 0, 1, 2, and 3.',
            },
          ],
          {
            question: 'Which loop always runs its body at least once?',
            options: [{ label: 'while', whyWrong: 'Checks condition before the first run.' }, { label: 'do...while' }],
            correctIndex: 1,
            explanation: 'do...while evaluates its condition after executing the body.',
          },
          ['Use for / for...of for counted or list traversal.', 'Always verify the loop progresses toward termination.']
        ),
        makeJsLesson(
          'js-m5-l2',
          'break, continue & Nested Loops',
          'Elementary',
          13,
          'Fine-tune loop flow with break (exit early) and continue (skip to next turn), and model 2D grids with nested loops.',
          [
            'break immediately exits the innermost enclosing loop—great once a target item is found. continue skips the remaining lines of the current iteration and jumps to the next step.',
            'Nested loops multiply iteration counts (O(n * m)), so keep inner work lean on large datasets.',
          ],
          [{ term: 'Time Complexity', definition: 'How runtime grows as input size increases (nested loops are often quadratic O(n²)).' }],
          ['Stopping search the moment a user ID is matched.', 'Rendering a chessboard or multiplication table.'],
          'Skipping and breaking cleanly',
          `for (let i = 1; i <= 6; i++) {
  if (i === 2) continue;
  if (i === 5) break;
  console.log("value:", i);
}`,
          'value: 1\nvalue: 3\nvalue: 4',
          [
            { lineLabel: 'Line 2', explanation: 'Skips printing 2.' },
            { lineLabel: 'Line 3', explanation: 'Terminates loop completely when i hits 5.' },
          ],
          ['Putting break inside an inner loop expecting it to exit the outer loop.'],
          `for (let i = 1; i <= 6; i++) {\n  if (i % 2 === 0) continue;\n  console.log(i);\n}`,
          `for (let i = 1; i <= 10; i++) {\n  if (i % 2 === 0) continue;\n  console.log(i);\n}`,
          [
            {
              id: 'js-m5-l2-e1',
              type: 'mcq',
              prompt: 'What does continue do inside a loop?',
              options: [
                { label: 'Stops the entire loop permanently', whyWrong: 'That is break.' },
                { label: 'Skips the rest of the current iteration and starts the next one' },
              ],
              correctIndex: 1,
              explanation: 'continue jumps immediately to the loop update/condition check.',
            },
          ],
          {
            question: 'What is the output count of two nested loops each running 5 times?',
            options: [{ label: '10', whyWrong: 'Nested loops multiply, not add.' }, { label: '25' }],
            correctIndex: 1,
            explanation: '5 outer iterations × 5 inner iterations = 25 total inner steps.',
          },
          ['break exits the loop; continue skips one iteration.', 'Be mindful of O(n²) performance in nested loops.']
        ),
      ],
    },

    // ==================== MODULE 6 ====================
    {
      id: 'js-m6',
      number: 6,
      title: 'Functions, Scope & Closures',
      level: 'Elementary',
      description: 'Encapsulate reusable logic with declarations, arrow functions, callbacks, lexical scope, and closures.',
      lessons: [
        makeJsLesson(
          'js-m6-l1',
          'Declarations, Expressions, Arrow Functions & Return Values',
          'Elementary',
          15,
          'Functions are the building blocks of clean software—they accept parameters, perform focused work, and return results.',
          [
            'Function declarations (`function add(a, b) {}`) are hoisted so you can call them before their line. Function expressions and arrow functions (`const add = (a, b) => a + b`) are stored in variables and are not hoisted.',
            'Default parameters (`name = "Guest"`) prevent undefined bugs cleanly. Functions without an explicit return statement return undefined.',
          ],
          [
            { term: 'Parameter', definition: 'Placeholder name inside a function definition.' },
            { term: 'Argument', definition: 'Actual value passed when calling a function.' },
          ],
          ['Writing pure tax/pricing helpers.', 'Passing short arrow callbacks to array methods.'],
          'Three ways to write add',
          `function add(a, b = 0) {
  return a + b;
}
const multiply = function (a, b) {
  return a * b;
};
const square = (n) => n * n;
console.log(add(4, 5), multiply(3, 4), square(6));`,
          '9 12 36',
          [
            { lineLabel: 'Line 1', explanation: 'Includes default parameter b = 0.' },
            { lineLabel: 'Line 7', explanation: 'Concise arrow body returns n * n implicitly.' },
          ],
          ['Wrapping an arrow body in { } braces and forgetting the return keyword, yielding undefined.'],
          `const double = (n) => { n * 2 }; // Fix missing return!\nconsole.log(double(7));`,
          `const double = (n) => n * 2;\nconsole.log(double(7));`,
          [
            {
              id: 'js-m6-l1-e1',
              type: 'debug_program',
              prompt: 'Fix the arrow function so double(7) returns 14 instead of undefined.',
              codeSnippet: 'const double = (n) => { n * 2 };',
              acceptablePatterns: ['(=>\\s*n\\s*\\*\\s*2|return\\s+n\\s*\\*\\s*2)'],
              expectedText: 'const double = (n) => n * 2;',
              explanation: 'Curly braces start a block body that requires an explicit return statement.',
            },
          ],
          {
            question: 'What does a function return if it has no return statement?',
            options: [{ label: 'null', whyWrong: 'JS never implicitly returns null.' }, { label: 'undefined' }],
            correctIndex: 1,
            explanation: 'Functions without an executed return evaluate to undefined.',
          },
          ['Prefer arrow functions for short callbacks and pure helpers.', 'Always return explicitly when using curly braces.']
        ),
        makeJsLesson(
          'js-m6-l2',
          'Lexical Scope, Closures & Callbacks',
          'Intermediate',
          18,
          'Closures allow inner functions to remember variables from their outer scope even after the outer function has finished returning.',
          [
            'JavaScript uses lexical scoping: where a function is written in source code determines which outer variables it can access.',
            'Because functions are first-class values, you can pass them as callbacks into timers, event listeners, and array helpers, or return them to create private encapsulated state (closures).',
          ],
          [
            { term: 'Closure', definition: 'A function bundled together with references to its surrounding lexical environment.' },
            { term: 'Callback', definition: 'A function passed as an argument to another function to be invoked later.' },
          ],
          ['Private counter factories and memoization caches.', 'React hooks and event handler wrappers.'],
          'Private state via closure',
          `function makeCounter(start = 0) {
  let count = start;
  return () => {
    count += 1;
    return count;
  };
}
const next = makeCounter(10);
console.log(next(), next());`,
          '11 12',
          [
            { lineLabel: 'Line 2–6', explanation: 'count stays private inside makeCounter’s lexical scope.' },
            { lineLabel: 'Line 9', explanation: 'Each call increments the remembered count value.' },
          ],
          ['Expecting external code to read closure variables directly without a returned getter.'],
          `function makeGreeter(prefix) {\n  return (name) => \`\${prefix}, \${name}!\`;\n}\nconst hi = makeGreeter("Hi");\nconsole.log(hi("Sam"));`,
          `function makeGreeter(prefix) {\n  return (name) => \`\${prefix}, \${name}!\`;\n}\nconst hi = makeGreeter("Welcome");\nconsole.log(hi("Ada"));`,
          [
            {
              id: 'js-m6-l2-e1',
              type: 'predict_output',
              prompt: 'What does calling next() twice print when const next = makeCounter(5)?',
              options: [
                { label: '6 then 6', whyWrong: 'The closure preserves updated count across calls.' },
                { label: '6 then 7' },
              ],
              correctIndex: 1,
              explanation: 'Both calls share the same closed-over count variable.',
            },
          ],
          {
            question: 'What defines a closure in JavaScript?',
            options: [
              { label: 'A function retaining access to variables from its enclosing lexical scope' },
              { label: 'A loop that executes backwards', whyWrong: 'That is reverse iteration.' },
            ],
            correctIndex: 0,
            explanation: 'Closures enable private state, partial application, and callbacks.',
          },
          ['Lexical scope depends on where code is written, not called.', 'Closures retain live references to outer variables.'],
          'scope-chain'
        ),
      ],
    },

    // ==================== MODULE 7 ====================
    {
      id: 'js-m7',
      number: 7,
      title: 'Arrays & Functional Methods',
      level: 'Intermediate',
      description: 'Store ordered collections and transform them cleanly with map, filter, reduce, find, forEach, and sort.',
      lessons: [
        makeJsLesson(
          'js-m7-l1',
          'Creating Arrays, Indexing & map / filter / reduce',
          'Intermediate',
          18,
          'Modern JavaScript transforms data declaratively with map, filter, and reduce instead of verbose mutating index loops.',
          [
            'map returns a new array of the same length with each item transformed. filter returns a new array keeping only items passing a predicate. reduce folds an array into a single value (sum, total, grouped object).',
            'None of map, filter, or reduce mutate the original array—making UI state predictable and easier to debug.',
          ],
          [
            { term: 'Immutable Transform', definition: 'Producing a new array rather than modifying the existing one in place.' },
            { term: 'Accumulator', definition: 'The running result carried across steps inside Array.reduce.' },
          ],
          ['Filtering active courses in CreatorSpace Academy.', 'Calculating cart subtotals using reduce().'],
          'Declarative data pipeline',
          `const scores = [55, 82, 91, 64, 78];
const passing = scores.filter((s) => s >= 70);
const boosted = passing.map((s) => s + 5);
const sum = boosted.reduce((acc, s) => acc + s, 0);
console.log("Passing:", passing, "Sum:", sum);`,
          'Passing: [82, 91, 78] Sum: 266',
          [
            { lineLabel: 'Line 2', explanation: 'Keeps only scores >= 70.' },
            { lineLabel: 'Line 3', explanation: 'Creates a new array adding 5 to each passing score.' },
            { lineLabel: 'Line 4', explanation: 'Sums all boosted values starting from accumulator 0.' },
          ],
          ['Forgetting the initial accumulator value (0) in reduce on potentially empty arrays, throwing TypeError.'],
          `const nums = [1, 2, 3, 4];\nconst doubled = nums.map((n) => n * 2);\nconsole.log(doubled);`,
          `const nums = [1, 2, 3, 4];\nconst sumEvens = nums.filter((n) => n % 2 === 0).reduce((a, b) => a + b, 0);\nconsole.log(sumEvens);`,
          [
            {
              id: 'js-m7-l1-e1',
              type: 'mcq',
              prompt: 'Which method always returns a new array of the same length as the input?',
              options: [
                { label: 'filter()', whyWrong: 'filter may return fewer items.' },
                { label: 'map()' },
                { label: 'reduce()', whyWrong: 'reduce collapses the array into one value.' },
              ],
              correctIndex: 1,
              explanation: 'map transforms each element 1-to-1 into a fresh array.',
            },
          ],
          {
            question: 'Why pass 0 as the second argument to scores.reduce((a, b) => a + b, 0)?',
            options: [
              { label: 'It prevents TypeError on empty arrays and guarantees a numeric accumulator' },
              { label: 'It skips the first element', whyWrong: 'Omitting it makes index 0 the accumulator.' },
            ],
            correctIndex: 0,
            explanation: 'Always supply an explicit initial value to reduce.',
          },
          ['Use map to transform, filter to select, reduce to aggregate.', 'Keep original arrays unmutated.'],
          'array-methods'
        ),
        makeJsLesson(
          'js-m7-l2',
          'find, forEach, Sorting & Searching Safely',
          'Intermediate',
          14,
          'Watch out for JavaScript’s biggest array trap: Array.prototype.sort() sorts lexicographically as strings unless you pass a comparator!',
          [
            'find() stops at the first matching item and returns it (or undefined). forEach() runs side effects and always returns undefined.',
            'Because .sort() mutates in place and compares strings by default ([10, 2].sort() → [10, 2]!), always clone first and provide (a, b) => a - b for numbers.',
          ],
          [{ term: 'Comparator', definition: 'A function (a, b) returning negative, zero, or positive to define sort order.' }],
          ['Sorting leaderboard scores descending without mutating source state.', 'Finding a single course by slug ID.'],
          'Numeric sorting safely',
          `const nums = [10, 2, 30, 5];
const sorted = [...nums].sort((a, b) => a - b);
console.log("Original:", nums);
console.log("Sorted:", sorted);
console.log("First > 9:", sorted.find((n) => n > 9));`,
          'Original: [10, 2, 30, 5]\nSorted: [2, 5, 10, 30]\nFirst > 9: 10',
          [
            { lineLabel: 'Line 2', explanation: 'Clones nums before sorting numerically ascending.' },
            { lineLabel: 'Line 5', explanation: 'find returns 10 immediately and stops scanning.' },
          ],
          ['Calling prices.sort() with no comparator and getting [100, 20, 3] instead of [3, 20, 100].'],
          `const vals = [12, 3, 25, 1];\nconst asc = [...vals].sort((a, b) => a - b);\nconsole.log(asc);`,
          `const vals = [12, 3, 25, 1];\nconst desc = [...vals].sort((a, b) => b - a);\nconsole.log(desc);`,
          [
            {
              id: 'js-m7-l2-e1',
              type: 'predict_output',
              prompt: 'What does [10, 2, 1].sort() return with NO comparator?',
              options: [
                { label: '[1, 2, 10]', whyWrong: 'JS sorts items as UTF-16 strings by default.' },
                { label: '[1, 10, 2]' },
              ],
              correctIndex: 1,
              explanation: '"10" comes before "2" alphabetically! Always pass (a, b) => a - b for numeric sorting.',
            },
          ],
          {
            question: 'What does Array.prototype.forEach() return?',
            options: [{ label: 'A new transformed array', whyWrong: 'That is map().' }, { label: 'undefined' }],
            correctIndex: 1,
            explanation: 'Use map() when you need a returned array; forEach() is for side effects.',
          },
          ['Always pass a comparator to .sort() for numbers.', 'Use find() for single-item lookups.']
        ),
      ],
    },

    // ==================== MODULE 8 ====================
    {
      id: 'js-m8',
      number: 8,
      title: 'Objects, Destructuring & Prototypes',
      level: 'Intermediate',
      description: 'Model structured entities, destructure properties cleanly, understand this binding, and inspect prototype inheritance.',
      lessons: [
        makeJsLesson(
          'js-m8-l1',
          'Objects, Methods, Destructuring & Built-In Object Helpers',
          'Intermediate',
          16,
          'Objects group related data and behavior under named keys—forming the backbone of JSON payloads, configs, and application models.',
          [
            'Access properties via dot notation (`user.name`) when the key is known statically, or bracket notation (`user[key]`) for dynamic keys.',
            'Object destructuring (`const { name, role } = user`) extracts fields concisely. Object.keys, Object.values, and Object.entries let you iterate safely over plain objects.',
          ],
          [{ term: 'Destructuring', definition: 'Unpacking properties from objects or elements from arrays into distinct variables.' }],
          ['Reading API responses cleanly in React components.', 'Converting key-value maps into sorted lists via Object.entries().'],
          'Destructuring & Object.entries',
          `const course = { title: "JS", modules: 11, free: true };
const { title, modules } = course;
console.log(\`\${title} has \${modules} modules\`);
for (const [k, v] of Object.entries(course)) {
  console.log(k, "=", v);
}`,
          'JS has 11 modules\ntitle = JS\nmodules = 11\nfree = true',
          [{ lineLabel: 'Line 2', explanation: 'Extracts title and modules directly into constants.' }],
          ['Trying to destructure from null or undefined without a fallback (`obj ?? {}`).'],
          `const user = { name: "Kai", level: "Intermediate" };\nconst { name, level } = user;\nconsole.log(name, level);`,
          `const user = { name: "Kai", level: "Intermediate", role: "Builder" };\nconst { name, role = "Member" } = user;\nconsole.log(\`\${name} — \${role}\`);`,
          [
            {
              id: 'js-m8-l1-e1',
              type: 'mcq',
              prompt: 'Which helper returns an array of [key, value] pairs for an object?',
              options: [
                { label: 'Object.entries()' },
                { label: 'Object.keys()', whyWrong: 'keys() returns only key names.' },
              ],
              correctIndex: 0,
              explanation: 'Object.entries() yields [key, value] tuples ideal for destructuring loops.',
            },
          ],
          {
            question: 'When must you use bracket notation (obj[key]) instead of dot notation?',
            options: [{ label: 'When the property name is stored in a variable or contains spaces/hyphens' }, { label: 'Never', whyWrong: 'Dot notation reads the literal key name.' }],
            correctIndex: 0,
            explanation: 'obj.key always looks up literal "key", whereas obj[key] evaluates the variable.',
          },
          ['Use destructuring for readable property extraction.', 'Use bracket notation for dynamic keys.']
        ),
        makeJsLesson(
          'js-m8-l2',
          'The this Keyword & Prototype Chain',
          'Advanced',
          17,
          'Understanding how this binds at call time and how prototypes share methods unlocks deeper mastery of JavaScript objects and classes.',
          [
            'For regular functions, this depends on how the function is called (the object before the dot). Arrow functions do NOT have their own this—they inherit this lexically from their enclosing scope.',
            'Every object has an internal [[Prototype]] link. When you call arr.map(...), JS walks up the chain to Array.prototype where map is defined once and shared across every array.',
          ],
          [{ term: 'Prototype Chain', definition: 'Fallback lookup path objects traverse when accessing missing properties or methods.' }],
          ['Using arrow functions inside callbacks so this still points to the class instance.', 'Sharing methods efficiently across millions of instances.'],
          'this & prototype sharing',
          `const timer = {
  seconds: 0,
  tick() {
    this.seconds += 1;
    return this.seconds;
  },
};
console.log(timer.tick(), timer.tick());
console.log("Shares Object.prototype:", Object.getPrototypeOf(timer) === Object.prototype);`,
          '1 2\nShares Object.prototype: true',
          [{ lineLabel: 'Line 3–6', explanation: 'Regular method receives timer as this when called via timer.tick().' }],
          ['Using an arrow function as an object method and wondering why this.seconds is undefined.'],
          `const counter = { n: 5, inc() { this.n++; return this.n; } };\nconsole.log(counter.inc());`,
          `const counter = { n: 5, inc() { this.n++; return this.n; } };\nconsole.log(counter.inc(), counter.inc());`,
          [
            {
              id: 'js-m8-l2-e1',
              type: 'mcq',
              prompt: 'How do arrow functions determine the value of this?',
              options: [
                { label: 'They inherit this lexically from their surrounding scope' },
                { label: 'They always bind this to the object literal they sit inside', whyWrong: 'Object literals do not create a lexical this scope.' },
              ],
              correctIndex: 0,
              explanation: 'Use regular method syntax on objects; use arrow functions for nested callbacks.',
            },
          ],
          {
            question: 'Where does [].map come from in memory?',
            options: [{ label: 'Array.prototype, shared by all array instances' }, { label: 'Copied separately onto every new array', whyWrong: 'Sharing via prototypes avoids duplicating methods.' }],
            correctIndex: 0,
            explanation: 'All arrays inherit shared methods through Array.prototype.',
          },
          ['Call site binds this for regular functions; arrows inherit lexically.', 'Prototypes share methods memory-efficiently.']
        ),
      ],
    },

    // ==================== MODULE 9 ====================
    {
      id: 'js-m9',
      number: 9,
      title: 'Advanced JavaScript & Asynchronous Programming',
      level: 'Advanced',
      description: 'Master execution context, call stack, hoisting, the event loop, Promises, async/await, errors, modules, and classes.',
      lessons: [
        makeJsLesson(
          'js-m9-l1',
          'Execution Context, Call Stack & Hoisting',
          'Advanced',
          17,
          'Whenever JS runs code, it creates an Execution Context in two phases: Memory Creation (hoisting) and Code Execution.',
          [
            'Function declarations are fully hoisted. var declarations are hoisted as undefined. let and const are hoisted into the Temporal Dead Zone (TDZ) and throw ReferenceError if read before their line.',
            'The Call Stack tracks active function frames in LIFO order (Last In, First Out). Infinite recursion overflows the stack.',
          ],
          [
            { term: 'Call Stack', definition: 'LIFO stack tracking the currently executing function calls.' },
            { term: 'Temporal Dead Zone', definition: 'Region from block start until let/const initialization where reading throws ReferenceError.' },
          ],
          ['Reading stack traces top-to-bottom when debugging errors.', 'Declaring helpers before or after usage cleanly.'],
          'Hoisting & TDZ',
          `console.log(greet("Ada")); // Works (hoisted declaration)
function greet(name) {
  return "Hi " + name;
}
console.log(x); // undefined (var hoisted)
var x = 42;`,
          'Hi Ada\nundefined',
          [
            { lineLabel: 'Line 1–4', explanation: 'Function declaration body is hoisted completely.' },
            { lineLabel: 'Line 5–6', explanation: 'var allocates undefined before execution reaches = 42.' },
          ],
          ['Reading a const or let binding before its line and hitting a TDZ ReferenceError.'],
          `console.log(add(2, 3));\nfunction add(a, b) { return a + b; }`,
          `const add = (a, b) => a + b;\nconsole.log(add(2, 3));`,
          [
            {
              id: 'js-m9-l1-e1',
              type: 'predict_output',
              prompt: 'What happens if you log a let variable on the line BEFORE its declaration?',
              options: [
                { label: 'Logs undefined', whyWrong: 'That happens with var, not let.' },
                { label: 'Throws ReferenceError (Temporal Dead Zone)' },
              ],
              correctIndex: 1,
              explanation: 'let and const cannot be accessed before initialization inside the TDZ.',
            },
          ],
          {
            question: 'What data structure is the JavaScript Call Stack?',
            options: [{ label: 'Queue (FIFO)', whyWrong: 'Task/microtask queues are FIFO.' }, { label: 'Stack (LIFO)' }],
            correctIndex: 1,
            explanation: 'The most recently called function finishes and pops first.',
          },
          ['Call stack tracks active frames LIFO.', 'let/const enforce the Temporal Dead Zone.']
        ),
        makeJsLesson(
          'js-m9-l2',
          'Event Loop, Promises, async/await & Error Handling',
          'Advanced',
          22,
          'JavaScript runs on a single main thread yet handles thousands of concurrent network requests thanks to the Event Loop and Promises.',
          [
            'Synchronous code executes on the call stack first. Promise callbacks (.then / await continuations) enter the high-priority Microtask Queue, which drains completely before the next Macrotask (setTimeout, UI events).',
            'async/await is clean syntax over Promises. Always wrap awaited network or I/O calls in try/catch/finally so rejections never crash silently.',
          ],
          [
            { term: 'Microtask Queue', definition: 'Priority queue holding Promise callbacks drained immediately after the current stack clears.' },
            { term: 'Promise', definition: 'Object representing an eventual success (fulfilled) or failure (rejected) of an async task.' },
          ],
          ['Fetching REST APIs cleanly with async/await and try/catch.', 'Running parallel lookups with Promise.all().'],
          'Microtask vs Macrotask order',
          `console.log("1: sync");
setTimeout(() => console.log("4: timeout"), 0);
Promise.resolve().then(() => console.log("3: promise"));
console.log("2: sync end");`,
          '1: sync\n2: sync end\n3: promise\n4: timeout',
          [
            { lineLabel: 'Line 1 & 4', explanation: 'Synchronous stack runs to completion first.' },
            { lineLabel: 'Line 3', explanation: 'Promise microtask drains before setTimeout macrotask.' },
          ],
          ['Awaiting independent fetches sequentially inside a loop instead of using Promise.all().'],
          `async function load() {\n  try {\n    const value = await Promise.resolve(42);\n    console.log("Loaded:", value);\n  } catch (err) {\n    console.error(err);\n  }\n}\nload();`,
          `async function loadAll() {\n  try {\n    const [a, b] = await Promise.all([Promise.resolve(10), Promise.resolve(20)]);\n    console.log("Sum:", a + b);\n  } catch (err) {\n    console.error(err);\n  }\n}\nloadAll();`,
          [
            {
              id: 'js-m9-l2-e1',
              type: 'predict_output',
              prompt: 'Between Promise.resolve().then(...) and setTimeout(..., 0), which callback runs FIRST?',
              options: [
                { label: 'Promise.then (microtask)' },
                { label: 'setTimeout (macrotask)', whyWrong: 'Microtasks always drain before the next macrotask.' },
              ],
              correctIndex: 0,
              explanation: 'The event loop flushes the entire microtask queue before pulling a macrotask.',
            },
          ],
          {
            question: 'How do you execute multiple independent Promises concurrently?',
            options: [{ label: 'Promise.all([p1, p2])' }, { label: 'await p1; await p2;', whyWrong: 'That runs them sequentially one after the other.' }],
            correctIndex: 0,
            explanation: 'Promise.all starts work concurrently and resolves once all succeed.',
          },
          ['Synchronous → Microtasks → Macrotasks.', 'Wrap async/await calls in try/catch.'],
          'event-loop'
        ),
        makeJsLesson(
          'js-m9-l3',
          'ES Modules, Classes & Inheritance',
          'Expert',
          18,
          'Structure larger JavaScript applications using ES modules (import/export) and clean class hierarchies with encapsulation.',
          [
            'ES modules give each file its own private scope, enforce strict mode automatically, and enable tree-shaking in bundlers like Vite.',
            'JavaScript classes are syntactic clarity over prototype inheritance. Use #privateFields for true runtime encapsulation and extend only for genuine "is-a" relationships.',
          ],
          [{ term: 'Private Field (#)', definition: 'Class property enforced as inaccessible outside the class body.' }],
          ['Exporting domain helpers cleanly across CreatorSpace files.', 'Modeling reusable error subclasses with extends Error.'],
          'Classes with private state',
          `class BankAccount {
  #balance = 0;
  deposit(amount) {
    if (amount <= 0) throw new Error("Amount must be positive");
    this.#balance += amount;
  }
  get balance() { return this.#balance; }
}
const acct = new BankAccount();
acct.deposit(50);
console.log("Balance:", acct.balance);`,
          'Balance: 50',
          [
            { lineLabel: 'Line 2', explanation: '#balance cannot be mutated externally.' },
            { lineLabel: 'Line 7', explanation: 'Read-only getter exposes the safe numeric balance.' },
          ],
          ['Calling this inside a subclass constructor before calling super().'],
          `class Animal { constructor(name) { this.name = name; } }\nclass Dog extends Animal { speak() { return this.name + " barks"; } }\nconsole.log(new Dog("Rex").speak());`,
          `class Animal { constructor(name) { this.name = name; } }\nclass Dog extends Animal { speak() { return \`\${this.name} barks!\`; } }\nconsole.log(new Dog("Rex").speak());`,
          [
            {
              id: 'js-m9-l3-e1',
              type: 'mcq',
              prompt: 'In a subclass constructor, what must be called before referencing this?',
              options: [{ label: 'super()' }, { label: 'return', whyWrong: 'return exits the constructor.' }],
              correctIndex: 0,
              explanation: 'super() initializes the parent instance before this becomes available.',
            },
          ],
          {
            question: 'How do you declare a truly private class field in modern JS?',
            options: [{ label: 'Prefix with # (e.g. #secret)' }, { label: 'Prefix with _ (e.g. _secret)', whyWrong: 'Underscore is only a naming convention, not enforced.' }],
            correctIndex: 0,
            explanation: 'Hash private fields are strictly enforced by the JS runtime.',
          },
          ['Prefer named exports and focused modules.', 'Use #private fields for encapsulated class invariants.']
        ),
      ],
    },

    // ==================== MODULE 10 ====================
    {
      id: 'js-m10',
      number: 10,
      title: 'DOM Manipulation & Browser Events',
      level: 'Intermediate',
      description: 'Query elements safely, update text and attributes without XSS risks, and handle events cleanly via delegation.',
      lessons: [
        makeJsLesson(
          'js-m10-l1',
          'Selecting, Creating & Updating Elements Safely',
          'Intermediate',
          15,
          'The Document Object Model (DOM) represents HTML as a live tree of nodes you can query and update in response to user actions.',
          [
            'Use document.querySelector and querySelectorAll with CSS selectors. Prefer textContent over innerHTML whenever inserting untrusted or user-typed text so browsers never interpret injected <script> tags.',
            'Build complex elements with document.createElement and appendChild, or sanitize aggressively before using HTML strings.',
          ],
          [
            { term: 'DOM Tree', definition: 'Hierarchical node representation of an HTML document in browser memory.' },
            { term: 'XSS', definition: 'Cross-Site Scripting vulnerability caused by inserting unescaped user input as HTML.' },
          ],
          ['Updating notification counters with textContent.', 'Appending validated task list items dynamically.'],
          'Safe DOM update',
          `// Safe text insertion prevents script injection
const el = document.createElement("p");
const userInput = "<img src=x onerror=alert(1)>";
el.textContent = userInput; // Rendered as literal text!
console.log("Safe text:", el.textContent);`,
          'Safe text: <img src=x onerror=alert(1)>',
          [{ lineLabel: 'Line 4', explanation: 'textContent escapes HTML entities automatically.' }],
          ['Using el.innerHTML = userInput, opening a critical XSS security hole.'],
          `const p = document.createElement("p");\np.textContent = "DOM ready";\nconsole.log(p.textContent);`,
          `const p = document.createElement("p");\np.textContent = "DOM updated safely";\nconsole.log(p.tagName, p.textContent);`,
          [
            {
              id: 'js-m10-l1-e1',
              type: 'mcq',
              prompt: 'Which property safely inserts user-provided text without executing embedded HTML?',
              options: [
                { label: 'element.textContent' },
                { label: 'element.innerHTML', whyWrong: 'innerHTML parses raw HTML and risks XSS.' },
              ],
              correctIndex: 0,
              explanation: 'textContent treats all input strictly as plain characters.',
            },
          ],
          {
            question: 'Which method selects the first element matching a CSS selector?',
            options: [{ label: 'document.querySelector()' }, { label: 'document.queryAll()', whyWrong: 'The standard name is querySelectorAll().' }],
            correctIndex: 0,
            explanation: 'querySelector returns the first matching Element or null.',
          },
          ['Prefer textContent over innerHTML for user strings.', 'Use querySelector / querySelectorAll consistently.'],
          'dom-tree'
        ),
        makeJsLesson(
          'js-m10-l2',
          'Event Listeners, Bubbling & Event Delegation',
          'Intermediate',
          15,
          'Instead of attaching 100 separate click listeners to 100 list rows, attach one listener to their parent and inspect event.target.',
          [
            'DOM events bubble upward from the clicked child to its ancestors. Event delegation leverages bubbling to handle dynamically added items automatically with minimal memory overhead.',
            'Call event.preventDefault() inside form submit handlers when handling submission asynchronously in JS.',
          ],
          [{ term: 'Event Delegation', definition: 'Handling child events through a single listener attached to a common ancestor.' }],
          ['Handling click/delete actions across a dynamic to-do list.', 'Closing dropdowns when clicking outside.'],
          'Delegation pattern',
          `// Conceptual delegation handler
function handleListClick(target) {
  const btn = target.closest?.("button[data-action]");
  if (!btn) return;
  console.log("Action:", btn.dataset.action);
}
console.log("Delegation pattern ready");`,
          'Delegation pattern ready',
          [{ lineLabel: 'Line 3', explanation: 'closest() handles clicks on icons nested inside buttons.' }],
          ['Reading e.target.dataset when the user clicked an SVG icon inside the button—use e.target.closest("button") instead.'],
          `console.log("Ready to delegate click events!");`,
          `console.log("Use parent.addEventListener('click', (e) => { const btn = e.target.closest('button'); });");`,
          [
            {
              id: 'js-m10-l2-e1',
              type: 'mcq',
              prompt: 'Why is event delegation ideal for dynamic lists?',
              options: [
                { label: 'One listener handles all current and future child items with less memory' },
                { label: 'It disables CSS hover styles', whyWrong: 'CSS hover is unaffected.' },
              ],
              correctIndex: 0,
              explanation: 'Bubbling allows a single parent listener to react to newly inserted elements.',
            },
          ],
          {
            question: 'Which method stops a form from reloading the entire page on submit?',
            options: [{ label: 'event.preventDefault()' }, { label: 'event.stopReload()', whyWrong: 'No stopReload method exists.' }],
            correctIndex: 0,
            explanation: 'preventDefault() cancels the browser’s default form navigation.',
          },
          ['Use event delegation with closest() for dynamic lists.', 'Call preventDefault() on SPA form submissions.'],
          'dom-tree'
        ),
      ],
    },

    // ==================== MODULE 11 ====================
    {
      id: 'js-m11',
      number: 11,
      title: 'JavaScript Mini-Projects & Capstone',
      level: 'Expert',
      description: 'Combine state, functions, array methods, error handling, and DOM patterns into clean production-grade mini-apps.',
      lessons: [
        makeJsLesson(
          'js-m11-l1',
          'Capstone: State-Driven Task Engine with Filtering & Undo',
          'Expert',
          25,
          'Architect a clean, testable state engine separating pure business logic from rendering—just like production frontend frameworks do.',
          [
            'Keep state transitions pure: given (state, action) return a brand-new state object without mutating previous snapshots. That makes undo history trivial—just push previous states onto a stack!',
            'Test pure logic independently from the DOM before wiring buttons or inputs.',
          ],
          [{ term: 'Pure Reducer', definition: 'Function (state, action) => nextState with zero side effects.' }],
          ['Redux, React useReducer, and undo/redo editors.', 'Decoupling game rules from rendering loops.'],
          'Pure task reducer',
          `function taskReducer(state, action) {
  switch (action.type) {
    case "add":
      return [...state, { id: action.id, text: action.text, done: false }];
    case "toggle":
      return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    default:
      return state;
  }
}
let tasks = [];
tasks = taskReducer(tasks, { type: "add", id: 1, text: "Ship JS path" });
tasks = taskReducer(tasks, { type: "toggle", id: 1 });
console.log(tasks);`,
          '[{ id: 1, text: "Ship JS path", done: true }]',
          [
            { lineLabel: 'Line 1–9', explanation: 'Every case returns a new array without mutating state.' },
            { lineLabel: 'Line 12–13', explanation: 'Sequential actions produce predictable state.' },
          ],
          ['Mutating state directly with state.push(), breaking time-travel undo and React re-renders.'],
          `function addTask(list, text) {\n  return [...list, { text, done: false }];\n}\nconsole.log(addTask([], "Build calculator"));`,
          `function addTask(list, text) {\n  return [...list, { id: list.length + 1, text, done: false }];\n}\nconsole.log(addTask([], "Build calculator"));`,
          [
            {
              id: 'js-m11-l1-e1',
              type: 'mini_project',
              prompt: 'Extend taskReducer with a "remove" action returning a filtered array without the given id.',
              acceptablePatterns: ['filter', 'remove', 'action\\.id'],
              expectedText: 'case "remove": return state.filter(t => t.id !== action.id);',
              explanation: 'Using filter preserves immutability while removing the target item.',
            },
          ],
          {
            question: 'Why avoid mutating arrays inside a reducer function?',
            options: [
              { label: 'Immutable updates preserve prior snapshots for undo history and reliable re-rendering' },
              { label: 'Mutating arrays throws a syntax error in strict mode', whyWrong: 'It runs fine but causes subtle UI bugs.' },
            ],
            correctIndex: 0,
            explanation: 'Pure immutable updates make state transitions predictable and easy to unit-test.',
          },
          [
            'Separate pure state transitions from DOM rendering.',
            'Immutable reducers enable simple undo stacks and unit tests.',
            'Proceed to the Projects tab to build the interactive Calculator, Clock, To-Do, and Expense Tracker.',
          ]
        ),
      ],
    },
  ],
};
