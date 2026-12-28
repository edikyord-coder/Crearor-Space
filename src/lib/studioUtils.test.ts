import test from 'node:test';
import assert from 'node:assert/strict';
import {
  inferLanguageFromFilename,
  sanitizeUsername,
  isValidUsername,
  sanitizeUrl,
  extractHashtags,
  calculateLevel,
  buildSandboxedHtmlDocument,
  getStarterFilesForLanguage,
} from './studioUtils';

test('inferLanguageFromFilename maps extensions accurately', () => {
  assert.equal(inferLanguageFromFilename('index.html'), 'html');
  assert.equal(inferLanguageFromFilename('style.css'), 'css');
  assert.equal(inferLanguageFromFilename('app.ts'), 'typescript');
  assert.equal(inferLanguageFromFilename('main.py'), 'python');
  assert.equal(inferLanguageFromFilename('solver.cpp'), 'cpp');
  assert.equal(inferLanguageFromFilename('util.c'), 'c');
  assert.equal(inferLanguageFromFilename('README.md'), 'markdown');
});

test('sanitizeUsername and isValidUsername enforce safe lowercase handles', () => {
  assert.equal(sanitizeUsername('  Ada_Lovelace! '), 'ada_lovelace');
  assert.equal(isValidUsername('ada_lovelace'), true);
  assert.equal(isValidUsername('ab'), false);
  assert.equal(isValidUsername('bad handle'), false);
});

test('sanitizeUrl rejects dangerous javascript and data schemes', () => {
  assert.equal(sanitizeUrl('https://example.com/art.png'), 'https://example.com/art.png');
  assert.equal(sanitizeUrl('/src/assets/images/test.jpg'), '/src/assets/images/test.jpg');
  assert.equal(sanitizeUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), null);
});

test('extractHashtags deduplicates and bounds tags', () => {
  const tags = extractHashtags('Building a #Synth and #Code tool #synth #WebDev');
  assert.deepEqual(tags, ['#synth', '#code', '#webdev']);
});

test('calculateLevel computes positive levels deterministically', () => {
  assert.equal(calculateLevel(0, 0), 1);
  assert.equal(calculateLevel(100, 0), 2);
  assert.equal(calculateLevel(0, 4), 2);
});

test('buildSandboxedHtmlDocument inlines CSS, JS, and console bridge', () => {
  const files = getStarterFilesForLanguage('html');
  const html = buildSandboxedHtmlDocument(files);
  assert.ok(html.includes('creatorspace-preview'));
  assert.ok(html.includes('.canvas'));
  assert.ok(html.includes('spawnRipple'));
  // Original external relative links should be stripped to avoid 404 errors inside srcDoc
  assert.equal(html.includes('<link rel="stylesheet" href="style.css" />'), false);
});
