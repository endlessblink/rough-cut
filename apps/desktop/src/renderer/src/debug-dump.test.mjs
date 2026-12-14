// TASK-228: Ctrl/Cmd+Shift+D in Recording edit saves what the editor holds right now, for debugging.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { buildEditorDebugDump, isDebugDumpShortcut } from './debug-dump.mjs';

const key = (over) => ({ key: 'D', ctrlKey: true, metaKey: false, shiftKey: true, altKey: false, target: { tagName: 'DIV' }, ...over });

test('Ctrl+Shift+D or Cmd+Shift+D, never while typing or with Alt', () => {
  assert.equal(isDebugDumpShortcut(key()), true);
  assert.equal(isDebugDumpShortcut(key({ key: 'd' })), true);
  assert.equal(isDebugDumpShortcut(key({ ctrlKey: false, metaKey: true })), true);
  assert.equal(isDebugDumpShortcut(key({ shiftKey: false })), false);
  assert.equal(isDebugDumpShortcut(key({ ctrlKey: false })), false);
  assert.equal(isDebugDumpShortcut(key({ altKey: true })), false);
  assert.equal(isDebugDumpShortcut(key({ target: { tagName: 'INPUT' } })), false);
  assert.equal(isDebugDumpShortcut(key({ target: { tagName: 'DIV', isContentEditable: true } })), false);
});

test('the dump holds the document, playhead, selection, tool and playback state', () => {
  const dump = buildEditorDebugDump({
    project: { path: '/p/a.roughcut', document: { id: 'd1', tracks: [] } },
    currentTimeSec: 12.5,
    previewPlaying: true,
    activeTool: 'cut',
    selection: { screenClipIds: ['c1'], captionId: null },
    playbackDebug: { frame: 375 },
    now: () => new Date('2026-12-14T12:00:00Z'),
    appVersion: '1.2.3',
  });
  assert.deepEqual(dump, {
    kind: 'rough-cut-editor-dump',
    version: 1,
    savedAt: '2026-12-14T12:00:00.000Z',
    appVersion: '1.2.3',
    projectPath: '/p/a.roughcut',
    playheadSec: 12.5,
    playing: true,
    activeTool: 'cut',
    selection: { screenClipIds: ['c1'], captionId: null },
    timelinePlaybackDebug: { frame: 375 },
    document: { id: 'd1', tracks: [] },
  });
});

test('missing pieces come out as null, never a crash', () => {
  const dump = buildEditorDebugDump({ project: null, now: () => new Date(0) });
  assert.equal(dump.projectPath, null);
  assert.equal(dump.document, null);
  assert.equal(dump.playheadSec, null);
  assert.equal(dump.timelinePlaybackDebug, null);
});

test('Recording edit listens for it and saves through the existing debug-dump channel', async () => {
  const source = await readFile(new URL('./main.tsx', import.meta.url), 'utf8');
  const start = source.indexOf('function ProjectPreview(');
  const body = source.slice(start, source.indexOf('\nfunction ', start + 10));
  assert.match(body, /isDebugDumpShortcut\(event\)/);
  assert.match(body, /window\.roughCut\.saveDebugDump\(\{ projectPath: project\.path, dump: buildEditorDebugDump\(/);
  assert.match(source, /saveDebugDump: \(payload: \{ projectPath: string; dump: unknown \}\) => Promise<\{ path: string \}>;/);
});
