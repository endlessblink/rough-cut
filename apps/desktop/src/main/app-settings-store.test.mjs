import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import { createAppSettingsStore, defaultAppSettingsPath } from './app-settings-store.mjs';

async function withStore(run) {
  const dir = await mkdtemp(join(tmpdir(), 'rough-cut-settings-'));
  try {
    const filePath = defaultAppSettingsPath(dir);
    await run({ dir, filePath, store: createAppSettingsStore({ filePath }) });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('no settings file means the default projects folder', async () => {
  await withStore(({ store }) => assert.equal(store.getProjectsDir(), null));
});

test('a chosen projects folder is saved and read back', async () => {
  await withStore(async ({ store, filePath }) => {
    assert.equal(store.setProjectsDir('/data/My Videos/rough-cut'), normalize('/data/My Videos/rough-cut'));
    assert.equal(store.getProjectsDir(), normalize('/data/My Videos/rough-cut'));
    assert.equal(JSON.parse(await readFile(filePath, 'utf8')).projectsDir, normalize('/data/My Videos/rough-cut'));
  });
});

test('resetting returns to the default and keeps other settings', async () => {
  await withStore(async ({ store, filePath }) => {
    await writeFile(filePath, JSON.stringify({ projectsDir: '/data/x', other: 1 }));
    store.resetProjectsDir();
    assert.equal(store.getProjectsDir(), null);
    assert.equal(JSON.parse(await readFile(filePath, 'utf8')).other, 1);
  });
});

test('a relative or corrupt value is never used', async () => {
  await withStore(async ({ store, filePath }) => {
    assert.throws(() => store.setProjectsDir('relative/folder'), /full path/);
    await writeFile(filePath, JSON.stringify({ projectsDir: 'relative/folder' }));
    assert.equal(store.getProjectsDir(), null);
    await writeFile(filePath, '{not json');
    assert.equal(store.getProjectsDir(), null);
  });
});

test('the exports folder is saved, read back, reset, and kept apart from the projects folder', async () => {
  await withStore(async ({ store, filePath }) => {
    assert.equal(store.getExportsDir(), null);
    store.setProjectsDir('/data/projects');
    assert.equal(store.setExportsDir('/data/My Exports'), normalize('/data/My Exports'));
    assert.equal(store.getExportsDir(), normalize('/data/My Exports'));
    assert.equal(store.getProjectsDir(), normalize('/data/projects'));
    assert.throws(() => store.setExportsDir('relative'), /full path/);
    store.resetExportsDir();
    assert.equal(store.getExportsDir(), null);
    assert.equal(JSON.parse(await readFile(filePath, 'utf8')).projectsDir, normalize('/data/projects'));
  });
});

// TASK-159: one settings file, saved so a crash mid-save cannot corrupt it, read/updated as a whole and watched.
test('a save never leaves a half-written or temporary file behind', async () => {
  await withStore(async ({ dir, filePath, store }) => {
    store.update({ projectsDir: '/data/projects' });
    store.update({ exportsDir: '/data/exports' });
    assert.deepEqual(await readdir(dir), ['app-settings.json']);
    assert.deepEqual(JSON.parse(await readFile(filePath, 'utf8')), { projectsDir: normalize('/data/projects'), exportsDir: normalize('/data/exports') });
  });
});

test('a save that fails keeps the old settings file whole and cleans up', async () => {
  await withStore(async ({ dir, filePath, store }) => {
    store.update({ projectsDir: '/data/projects' });
    const before = await readFile(filePath, 'utf8');
    await rm(filePath);
    await writeFile(filePath, before);
    const broken = createAppSettingsStore({ filePath, rename: () => { throw new Error('disk full'); } });
    assert.throws(() => broken.update({ exportsDir: '/data/exports' }), /disk full/);
    assert.equal(await readFile(filePath, 'utf8'), before);
    assert.deepEqual(await readdir(dir), ['app-settings.json']);
  });
});

test('getAll and update: known settings only, null resets one, broken values change nothing', async () => {
  await withStore(async ({ filePath, store }) => {
    assert.deepEqual(store.getAll(), { projectsDir: null, exportsDir: null });
    assert.deepEqual(store.update({ projectsDir: '/a/p', exportsDir: '/a/e' }), { projectsDir: normalize('/a/p'), exportsDir: normalize('/a/e') });
    assert.deepEqual(store.update({ exportsDir: null }), { projectsDir: normalize('/a/p'), exportsDir: null });
    assert.throws(() => store.update({ projectsDir: 'relative/path' }), /full path/);
    assert.throws(() => store.update({ colour: 'red' }), /Unknown setting: colour/);
    assert.throws(() => store.update(null), /object/);
    assert.deepEqual(JSON.parse(await readFile(filePath, 'utf8')), { projectsDir: normalize('/a/p') });
  });
});

test('listeners hear every saved change, from update and from the folder setters, until they leave', async () => {
  await withStore(async ({ store }) => {
    const heard = [];
    const leave = store.subscribe((all) => heard.push(all));
    store.update({ projectsDir: '/x' });
    store.setExportsDir('/y');
    assert.throws(() => store.update({ projectsDir: 'bad' }));
    leave();
    store.resetProjectsDir();
    assert.deepEqual(heard, [
      { projectsDir: normalize('/x'), exportsDir: null },
      { projectsDir: normalize('/x'), exportsDir: normalize('/y') },
    ]);
  });
});

test('two stores on one file: the last save wins and neither drops the other\'s keys', async () => {
  await withStore(async ({ filePath, store }) => {
    const other = createAppSettingsStore({ filePath });
    store.update({ projectsDir: '/first' });
    other.update({ exportsDir: '/second' });
    store.update({ projectsDir: '/third' });
    assert.deepEqual(other.getAll(), { projectsDir: normalize('/third'), exportsDir: normalize('/second') });
  });
});
