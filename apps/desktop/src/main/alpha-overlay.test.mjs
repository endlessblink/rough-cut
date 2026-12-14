// TASK-268: a graphic's transparent PNG frames as one overlay video that keeps its transparency, for other editors.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { readFile } from 'node:fs/promises';

import { ALPHA_OVERLAY_FORMATS, alphaOverlayFileName, alphaOverlayPath, buildAlphaOverlayArgs, writeAlphaOverlays } from './alpha-overlay.mjs';

function ffmpeg(args) {
  const result = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}

/** RGBA of one pixel of the first frame, decoded with the decoder that reads the file's alpha. */
function pixel(path, x, y, decoder = []) {
  const result = spawnSync('ffmpeg', ['-v', 'error', ...decoder, '-i', path, '-frames:v', '1', '-vf', `format=rgba,crop=1:1:${x}:${y}`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1024 });
  assert.equal(result.status, 0, String(result.stderr));
  return [...result.stdout];
}

test('both formats are offered and named after the graphic', () => {
  assert.deepEqual(ALPHA_OVERLAY_FORMATS, ['webm', 'prores']);
  assert.equal(alphaOverlayFileName('Lower third: Noam', 'webm'), 'Lower_third__Noam.webm');
  assert.equal(alphaOverlayFileName('x', 'prores'), 'x.mov');
});

test('the encoder keeps an alpha channel: VP9 in WebM, ProRes 4444 in MOV', () => {
  const webm = buildAlphaOverlayArgs({ framePattern: '/f/%06d.png', fps: 30, outputPath: '/o/a.webm', format: 'webm' });
  assert.deepEqual(webm.slice(webm.indexOf('-c:v'), webm.indexOf('-c:v') + 4), ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p']);
  assert.ok(webm.includes('-auto-alt-ref') && webm[webm.indexOf('-auto-alt-ref') + 1] === '0', 'alt-ref frames drop the alpha');
  assert.deepEqual(webm.slice(webm.indexOf('-framerate'), webm.indexOf('-framerate') + 2), ['-framerate', '30']);
  assert.equal(webm.at(-1), '/o/a.webm');
  const mov = buildAlphaOverlayArgs({ framePattern: '/f/%06d.png', fps: 30000 / 1001, outputPath: '/o/a.mov', format: 'prores' });
  assert.deepEqual(mov.slice(mov.indexOf('-c:v'), mov.indexOf('-c:v') + 6), ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le']);
  assert.deepEqual(mov.slice(mov.indexOf('-framerate'), mov.indexOf('-framerate') + 2), ['-framerate', '30000/1001']);
  assert.throws(() => buildAlphaOverlayArgs({ framePattern: '/f/%06d.png', fps: 30, outputPath: '/o/a.mp4', format: 'mp4' }), /webm or prores/);
  assert.throws(() => buildAlphaOverlayArgs({ framePattern: '/f/%06d.png', fps: 0, outputPath: '/o/a.webm', format: 'webm' }), /frame rate/);
});

test('real ffmpeg: empty pixels stay see-through and drawn pixels stay solid in both files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'rc-alpha-overlay-'));
  try {
    const frames = join(dir, 'frames');
    mkdirSync(frames);
    // A white 20x20 square on a fully transparent 64x48 frame, 6 frames.
    ffmpeg(['-f', 'lavfi', '-i', 'color=c=black@0.0:s=64x48:r=30:d=0.2,format=rgba', '-f', 'lavfi', '-i', 'color=c=white@1.0:s=20x20:r=30:d=0.2,format=rgba',
      '-filter_complex', '[0][1]overlay=8:8:format=auto,format=rgba', '-frames:v', '6', join(frames, '%06d.png')]);
    const pattern = join(frames, '%06d.png');
    const webm = join(dir, alphaOverlayFileName('square', 'webm'));
    const mov = join(dir, alphaOverlayFileName('square', 'prores'));
    for (const [outputPath, format] of [[webm, 'webm'], [mov, 'prores']]) {
      const args = buildAlphaOverlayArgs({ framePattern: pattern, fps: 30, outputPath, format });
      const result = spawnSync('ffmpeg', args, { encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
    }
    // ffmpeg's built-in VP9 decoder ignores WebM alpha; libvpx reads it.
    assert.equal(pixel(webm, 50, 40, ['-c:v', 'libvpx-vp9'])[3], 0, 'webm: empty pixel see-through');
    assert.ok(pixel(webm, 15, 15, ['-c:v', 'libvpx-vp9'])[3] > 250, 'webm: drawn pixel solid');
    assert.equal(pixel(mov, 50, 40)[3], 0, 'prores: empty pixel see-through');
    assert.ok(pixel(mov, 15, 15)[3] > 250, 'prores: drawn pixel solid');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('overlay files sit beside the final export, one per graphic and format', () => {
  assert.equal(alphaOverlayPath('/out/My talk.mp4', 'lower third', 'webm'), '/out/My talk.graphic-lower_third.webm');
  assert.equal(alphaOverlayPath('/out/talk', 'g1', 'prores'), '/out/talk.graphic-g1.mov');
});

test('writing overlays: every graphic in every format; a failed one is reported and never stops the rest', async () => {
  const calls = [];
  const run = async (command, args) => {
    calls.push(args.at(-1));
    return args.at(-1).endsWith('b.mov') ? { code: 1, stderr: 'no space left' } : { code: 0, stderr: '' };
  };
  const result = await writeAlphaOverlays({
    items: [{ id: 'a', fps: 30 }, { id: 'b', fps: 30 }],
    framesRoot: '/work',
    beside: '/out/talk.mp4',
    formats: ['webm', 'prores'],
    run,
  });
  assert.deepEqual(calls, ['/out/talk.graphic-a.webm', '/out/talk.graphic-a.mov', '/out/talk.graphic-b.webm', '/out/talk.graphic-b.mov']);
  assert.deepEqual(result.files.map((f) => f.path), ['/out/talk.graphic-a.webm', '/out/talk.graphic-a.mov', '/out/talk.graphic-b.webm']);
  assert.equal(result.errors.length, 1);
  assert.match(result.errors[0], /b\.mov.*no space left/);
});

test('no formats asked for: nothing is written', async () => {
  const result = await writeAlphaOverlays({ items: [{ id: 'a', fps: 30 }], framesRoot: '/w', beside: '/o/t.mp4', formats: [], run: async () => assert.fail('ran') });
  assert.deepEqual(result, { files: [], errors: [] });
});

test('the graphics pass writes the overlays from the frames it already rendered, named after the final export', async () => {
  const source = await readFile(new URL('./export-service.mjs', import.meta.url), 'utf8');
  assert.match(source, /await writeAlphaOverlays\(\{[^}]*framesRoot: workDir/);
  assert.match(source, /alphaOverlays: \{ \.\.\.options\.alphaOverlays, beside: options\.alphaOverlays\.beside \?\? options\.outputPath \}/);
});
