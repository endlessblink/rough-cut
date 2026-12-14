import test from 'node:test';
import assert from 'node:assert/strict';
import { clampFrame, isTypingTarget } from './keyboard.mjs';

test('isTypingTarget detects form fields and contenteditable nodes', () => {
  assert.equal(isTypingTarget({ tagName: 'INPUT' }), true);
  assert.equal(isTypingTarget({ tagName: 'textarea' }), true);
  assert.equal(isTypingTarget({ tagName: 'SELECT' }), true);
  assert.equal(isTypingTarget({ tagName: 'DIV', isContentEditable: true }), true);
});

test('isTypingTarget ignores ordinary and missing targets', () => {
  assert.equal(isTypingTarget({ tagName: 'BUTTON' }), false);
  assert.equal(isTypingTarget(null), false);
});

test('clampFrame rounds and clamps to the timeline bounds', () => {
  assert.equal(clampFrame(10.6, 100), 11);
  assert.equal(clampFrame(-5, 100), 0);
  assert.equal(clampFrame(120, 100), 100);
});

test('letter shortcuts work on a Hebrew keyboard: the physical key decides, not the letter typed', async () => {
  const { shortcutLetter } = await import('./keyboard.mjs');
  assert.equal(shortcutLetter({ key: 'ז', code: 'KeyZ' }), 'z');
  assert.equal(shortcutLetter({ key: 'ג', code: 'KeyD' }), 'd');
  assert.equal(shortcutLetter({ key: 'K', code: 'KeyK' }), 'k');
  assert.equal(shortcutLetter({ key: ' ', code: 'Space' }), ' ');
  assert.equal(shortcutLetter({ key: 'Escape', code: 'Escape' }), 'escape');
  assert.equal(shortcutLetter({ key: 'z' }), 'z');
  assert.equal(shortcutLetter(null), '');
});

test('no renderer shortcut reads the typed letter (event.key) for a letter key', async () => {
  const { readdir, readFile } = await import('node:fs/promises');
  const dir = new URL('./', import.meta.url);
  const offenders = [];
  for (const name of await readdir(dir, { recursive: true })) {
    if (!/\.(tsx|ts|mjs)$/.test(name) || name.includes('.test.') || name === 'keyboard.mjs') continue;
    const source = await readFile(new URL(name, dir), 'utf8');
    source.split('\n').forEach((line, i) => {
      if (/\.key\.toLowerCase\(\)|\.key\)\.toLowerCase\(\)/.test(line)) offenders.push(`${name}:${i + 1}`);
    });
  }
  assert.deepEqual(offenders, []);
});

test('the debug-dump shortcut fires on a Hebrew layout', async () => {
  const { isDebugDumpShortcut } = await import('./debug-dump.mjs');
  assert.equal(isDebugDumpShortcut({ key: 'ג', code: 'KeyD', ctrlKey: true, shiftKey: true, target: { tagName: 'DIV' } }), true);
});

test('on other Latin layouts the printed letter wins (AZERTY Ctrl+Z is code KeyW)', async () => {
  const { shortcutLetter } = await import('./keyboard.mjs');
  assert.equal(shortcutLetter({ key: 'z', code: 'KeyW' }), 'z');
  assert.equal(shortcutLetter({ key: 'Z', code: 'KeyY' }), 'z');
  assert.equal(shortcutLetter({ key: 'k', code: 'KeyV' }), 'k');
});

test('no renderer code compares event.key with a single letter directly', async () => {
  const { readdir, readFile } = await import('node:fs/promises');
  const dir = new URL('./', import.meta.url);
  const offenders = [];
  for (const name of await readdir(dir, { recursive: true })) {
    if (!/\.(tsx|ts|mjs)$/.test(name) || name.includes('.test.') || name === 'keyboard.mjs') continue;
    const source = await readFile(new URL(name, dir), 'utf8');
    source.split('\n').forEach((line, i) => {
      if (/\.key\s*[!=]==?\s*['"][a-zA-Z]['"]|['"][a-zA-Z]['"]\s*[!=]==?\s*[\w.]*\.key\b/.test(line)) offenders.push(`${name}:${i + 1}`);
    });
  }
  assert.deepEqual(offenders, []);
});
