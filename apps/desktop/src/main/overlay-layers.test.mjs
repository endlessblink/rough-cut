// TASK-115: the styled export's cursor and zoom layers are timed one by one, skipped without data, and their
// temporary files are removed on every way out (done, failed, cancelled), also when one layer fails to build.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { buildOverlayLayers } from './overlay-layers.mjs';

function fakeLayer(name, log) {
  return { name, cleanup: async () => { log.push(`cleanup ${name}`); } };
}

test('each layer is timed on its own; one without data is skipped and costs nothing to clean', async () => {
  const log = [];
  let now = 1000;
  const clock = () => now;
  const built = await buildOverlayLayers({
    cursor: async () => { now += 40; return fakeLayer('cursor', log); },
    zoom: async () => { now += 7; return null; },
  }, { clock });
  assert.equal(built.layers.cursor.name, 'cursor');
  assert.equal(built.layers.zoom, null);
  assert.deepEqual(built.timings, { cursor: { ms: 40, skipped: false }, zoom: { ms: 7, skipped: true } });
  await built.cleanup();
  await built.cleanup();
  assert.deepEqual(log, ['cleanup cursor']);
});

test('later layers can use earlier ones (the crop pan exists only without a zoom)', async () => {
  const built = await buildOverlayLayers({
    zoom: async () => null,
    cropPan: async (layers) => (layers.zoom ? null : { cleanup: async () => {} }),
  });
  assert.ok(built.layers.cropPan);
});

test('when a layer fails to build, the ones already built are cleaned up and the error comes through', async () => {
  const log = [];
  await assert.rejects(buildOverlayLayers({
    cursor: async () => fakeLayer('cursor', log),
    zoom: async () => { throw new Error('zoom plan broke'); },
    cropPan: async () => fakeLayer('cropPan', log),
  }), /zoom plan broke/);
  assert.deepEqual(log, ['cleanup cursor']);
});

test('a cleanup that fails never hides the others', async () => {
  const log = [];
  const built = await buildOverlayLayers({
    cursor: async () => ({ cleanup: async () => { throw new Error('busy'); } }),
    zoom: async () => fakeLayer('zoom', log),
  });
  await built.cleanup();
  assert.deepEqual(log, ['cleanup zoom']);
});

test('the styled export builds its layers this way and cleans up in one finally that covers every await after it', async () => {
  const source = await readFile(new URL('./export-service.mjs', import.meta.url), 'utf8');
  const start = source.indexOf('export async function exportStyledProjectToMp4(');
  const body = source.slice(start, source.indexOf('\nasync function resolveStyledVideoEncoder', start));
  const build = body.indexOf('await buildOverlayLayers(');
  const open = body.indexOf('try {', build);
  assert.ok(build > 0, 'layers come from buildOverlayLayers');
  assert.equal(body.slice(build, open).match(/\bawait\b/g).length, 1, 'nothing can fail between building the layers and the try');
  assert.match(body, /finally \{\s*await overlay\.cleanup\(\);/);
  assert.match(body, /layerTimings: overlay\.timings/);
});
