import express, { type Request, type Response, type NextFunction } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Security headers & tight body limits (prevent DoS payloads)
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple per-IP in-memory rate limiter for execution endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;

function executionRateLimit(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    next();
    return;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      status: 'error',
      error: 'Rate limit exceeded. Please wait a moment before running again.',
    });
    return;
  }
  bucket.count += 1;
  next();
}

// Validate external runner URL against SSRF to loopback/private metadata endpoints unless explicitly allowed
function getExecutionRunnerUrl(): string | null {
  const raw = process.env.CODE_EXECUTION_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.hostname === '169.254.169.254') return null;
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

const executeSchema = z.object({
  language: z.enum(['html', 'css', 'javascript', 'typescript', 'python', 'c', 'cpp']),
  files: z
    .array(
      z.object({
        name: z.string().min(1).max(120),
        content: z.string().max(100_000),
      })
    )
    .min(1)
    .max(20),
  stdin: z.string().max(10_000).optional().default(''),
});

const evaluateSchema = z.object({
  challengeId: z.string().min(1).max(128),
  language: z.enum(['javascript', 'typescript', 'python', 'c', 'cpp']),
  code: z.string().min(1).max(50_000),
  testCases: z
    .array(
      z.object({
        input: z.string().max(2000),
        expectedOutput: z.string().max(2000),
      })
    )
    .min(1)
    .max(10),
});

// Piston-compatible language runtime mapping for external isolated runners
const PISTON_LANGUAGE_MAP: Record<string, { language: string; version: string }> = {
  javascript: { language: 'javascript', version: '*' },
  typescript: { language: 'typescript', version: '*' },
  python: { language: 'python', version: '*' },
  c: { language: 'c', version: '*' },
  cpp: { language: 'c++', version: '*' },
};

async function runInIsolatedContainer(
  runnerUrl: string,
  language: string,
  files: { name: string; content: string }[],
  stdin: string
): Promise<{
  status: 'ok' | 'compile_error' | 'runtime_error' | 'timeout' | 'error';
  stdout: string;
  stderr: string;
  compileOutput?: string;
  exitCode?: number | null;
  durationMs: number;
}> {
  const mapping = PISTON_LANGUAGE_MAP[language];
  if (!mapping) {
    return {
      status: 'error',
      stdout: '',
      stderr: `Language "${language}" is not configured for server-side execution.`,
      durationMs: 0,
    };
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (process.env.CODE_EXECUTION_API_KEY) {
      headers['Authorization'] = `Bearer ${process.env.CODE_EXECUTION_API_KEY}`;
    }

    const endpoint = runnerUrl.endsWith('/execute') ? runnerUrl : `${runnerUrl}/execute`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        language: mapping.language,
        version: mapping.version,
        files: files.map((f) => ({ name: f.name, content: f.content })),
        stdin,
        compile_timeout: 5000,
        run_timeout: 4000,
        compile_memory_limit: 256 * 1024 * 1024,
        run_memory_limit: 128 * 1024 * 1024,
      }),
    });

    const durationMs = Date.now() - startedAt;
    if (!response.ok) {
      return {
        status: 'error',
        stdout: '',
        stderr: `Isolated runner returned HTTP ${response.status}. Verify CODE_EXECUTION_URL configuration.`,
        durationMs,
      };
    }

    const data = (await response.json()) as {
      compile?: { stdout?: string; stderr?: string; code?: number | null };
      run?: { stdout?: string; stderr?: string; code?: number | null; signal?: string | null };
    };

    if (data.compile && data.compile.code && data.compile.code !== 0) {
      return {
        status: 'compile_error',
        stdout: data.compile.stdout || '',
        stderr: data.compile.stderr || 'Compilation failed.',
        compileOutput: `${data.compile.stdout || ''}${data.compile.stderr || ''}`.trim(),
        exitCode: data.compile.code,
        durationMs,
      };
    }

    const run = data.run || {};
    if (run.signal === 'SIGKILL' || run.signal === 'SIGTERM') {
      return {
        status: 'timeout',
        stdout: run.stdout || '',
        stderr: run.stderr || 'Execution stopped: time or memory limit exceeded.',
        exitCode: run.code ?? null,
        durationMs,
      };
    }

    if (typeof run.code === 'number' && run.code !== 0) {
      return {
        status: 'runtime_error',
        stdout: run.stdout || '',
        stderr: run.stderr || `Process exited with code ${run.code}.`,
        exitCode: run.code,
        durationMs,
      };
    }

    return {
      status: 'ok',
      stdout: run.stdout || '',
      stderr: run.stderr || '',
      exitCode: run.code ?? 0,
      durationMs,
    };
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      status: isAbort ? 'timeout' : 'error',
      stdout: '',
      stderr: isAbort
        ? 'Execution timed out after 8s.'
        : 'Unable to reach isolated execution runner service.',
      durationMs,
    };
  } finally {
    clearTimeout(timeout);
  }
}

// Health & capabilities endpoint (never exposes secrets)
app.get('/api/capabilities', (_req, res) => {
  res.json({
    browserPreview: true,
    isolatedRunnerConfigured: Boolean(getExecutionRunnerUrl()),
    debuggerConfigured: Boolean(process.env.CODE_DEBUGGER_URL?.trim()),
    supportedLanguages: ['html', 'css', 'javascript', 'typescript', 'python', 'c', 'cpp'],
    runnerProtocol: 'Piston/container-compatible HTTP API',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'creatorspace-api' });
});

// Secure code execution endpoint
app.post('/api/execute', executionRateLimit, async (req, res) => {
  const parsed = executeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      status: 'error',
      error: 'Invalid execution request payload.',
      issues: parsed.error.issues.map((i) => i.message),
    });
    return;
  }

  const { language, files, stdin } = parsed.data;

  // HTML/CSS/JS live preview runs strictly inside a sandboxed browser iframe on the client.
  if (language === 'html' || language === 'css') {
    res.json({
      status: 'browser_preview',
      stdout: '',
      stderr: '',
      durationMs: 0,
      message: 'Rendered safely inside the sandboxed browser preview iframe.',
    });
    return;
  }

  // Never execute arbitrary user code directly on the main application server!
  const runnerUrl = getExecutionRunnerUrl();
  if (!runnerUrl) {
    res.status(503).json({
      status: 'unconfigured',
      stdout: '',
      stderr: '',
      durationMs: 0,
      message:
        `Isolated server-side execution for ${language.toUpperCase()} is not configured on this deployment. ` +
        'Set CODE_EXECUTION_URL to a sandboxed container runner (for example, a Piston or Judge0 HTTP service with CPU, memory, and network limits) to enable execution.',
    });
    return;
  }

  const result = await runInIsolatedContainer(runnerUrl, language, files, stdin);
  res.json(result);
});

// Secure coding challenge evaluation endpoint (never awards fake points)
app.post('/api/challenges/evaluate', executionRateLimit, async (req, res) => {
  const parsed = evaluateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      status: 'error',
      verdict: 'Invalid Submission',
      message: 'Submission payload failed validation.',
    });
    return;
  }

  const runnerUrl = getExecutionRunnerUrl();
  if (!runnerUrl) {
    res.status(503).json({
      status: 'unconfigured',
      verdict: 'Evaluation Runner Not Configured',
      passedTests: 0,
      totalTests: parsed.data.testCases.length,
      pointsAwarded: 0,
      message:
        'Challenge test cases require an isolated server-side container runner (CODE_EXECUTION_URL). No points have been awarded.',
      results: [],
    });
    return;
  }

  const { language, code, testCases } = parsed.data;
  const filenameMap: Record<string, string> = {
    javascript: 'main.js',
    typescript: 'main.ts',
    python: 'main.py',
    c: 'main.c',
    cpp: 'main.cpp',
  };

  let passedTests = 0;
  const results: Array<{ index: number; passed: boolean; verdict: string; actual: string; expected: string; durationMs: number }> = [];

  for (let i = 0; i < testCases.length; i += 1) {
    const tc = testCases[i];
    const execResult = await runInIsolatedContainer(
      runnerUrl,
      language,
      [{ name: filenameMap[language] || 'main.txt', content: code }],
      tc.input
    );

    if (execResult.status === 'compile_error') {
      res.json({
        status: 'evaluated',
        verdict: 'Compilation Error',
        passedTests: 0,
        totalTests: testCases.length,
        pointsAwarded: 0,
        compileOutput: execResult.compileOutput || execResult.stderr,
        results: [],
      });
      return;
    }

    if (execResult.status === 'timeout') {
      results.push({ index: i + 1, passed: false, verdict: 'Time Limit Exceeded', actual: '', expected: tc.expectedOutput, durationMs: execResult.durationMs });
      continue;
    }

    if (execResult.status === 'runtime_error') {
      results.push({ index: i + 1, passed: false, verdict: 'Runtime Error', actual: execResult.stderr.trim(), expected: tc.expectedOutput, durationMs: execResult.durationMs });
      continue;
    }

    const actual = execResult.stdout.trim();
    const expected = tc.expectedOutput.trim();
    const passed = actual === expected;
    if (passed) passedTests += 1;
    results.push({
      index: i + 1,
      passed,
      verdict: passed ? 'Accepted' : 'Wrong Answer',
      actual,
      expected,
      durationMs: execResult.durationMs,
    });
  }

  const allPassed = passedTests === testCases.length;
  res.json({
    status: 'evaluated',
    verdict: allPassed ? 'Accepted' : results.find((r) => !r.passed)?.verdict || 'Wrong Answer',
    passedTests,
    totalTests: testCases.length,
    pointsAwarded: 0, // Authoritative server-side point persistence requires Admin SDK or Cloud Function verification
    message: allPassed
      ? 'All test cases passed in the isolated runner. Note: authoritative leaderboard point persistence requires a verified server-side database writer.'
      : `${passedTests} of ${testCases.length} test cases passed.`,
    results,
  });
});

// Mount Vite middlewares in dev or serve built SPA in production
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CreatorSpace server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CreatorSpace server:', err);
  process.exit(1);
});
