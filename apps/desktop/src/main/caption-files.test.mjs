// TASK-137: subtitle files (.srt / .vtt) beside the export, from the same timeline cues the burn-in uses.
import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { buildCaptionsSrt, buildCaptionsVtt } from '../shared/captions.mjs';
import { captionFilePath, writeCaptionFiles } from './caption-files.mjs';

const cues = [
  { id: 'a', startFrame: 0, endFrame: 45, text: 'Hello there' },
  { id: 'gone', startFrame: 50, endFrame: 50, text: 'zero length' },
  { id: 'empty', startFrame: 60, endFrame: 80, text: '   ' },
  { id: 'b', startFrame: 90, endFrame: 3 * 3600 * 30 + 61 * 30 + 7, text: 'שלום API עולם' },
];

test('SRT: numbered from 1, comma milliseconds, empty and zero-length lines left out', () => {
  const srt = buildCaptionsSrt(cues, { fps: 30 });
  assert.equal(srt, [
    '1', '00:00:00,000 --> 00:00:01,500', 'Hello there', '',
    '2', '00:00:03,000 --> 03:01:01,233', '‫שלום API עולם‬', '', '',
  ].join('\n'));
});

test('VTT: WEBVTT header, dot milliseconds, Hebrew line embedded right-to-left', () => {
  const vtt = buildCaptionsVtt(cues, { fps: 30 });
  assert.ok(vtt.startsWith('WEBVTT\n\n'));
  assert.match(vtt, /00:00:00\.000 --> 00:00:01\.500\nHello there\n/);
  assert.match(vtt, /00:00:03\.000 --> 03:01:01\.233\n‫שלום API עולם‬\n/);
  assert.doesNotMatch(vtt, /zero length/);
});

test('timing follows the export frame rate and never goes below zero', () => {
  const srt = buildCaptionsSrt([{ id: 'x', startFrame: -5, endFrame: 25, text: 'hi' }], { fps: 25 });
  assert.match(srt, /00:00:00,000 --> 00:00:01,000/);
});

test('a line break inside a caption stays a line break; no blank line can end the cue early', () => {
  const srt = buildCaptionsSrt([{ id: 'x', startFrame: 0, endFrame: 30, text: 'one\n\ntwo' }], { fps: 30 });
  assert.match(srt, /00:00:01,000\none\ntwo\n\n/);
});

test('the export keeps its result as it was unless subtitle files are asked for, and a write failure never fails it', async () => {
  const { attachCaptionFiles } = await import('./export-service.mjs');
  const result = { outputPath: '/x/out.mp4', captionCount: 2 };
  const plan = { cues, fps: 30 };
  assert.equal(await attachCaptionFiles(result, { outputPath: '/x/out.mp4', plan }), result);
  assert.equal(await attachCaptionFiles(result, { outputPath: '/x/out.mp4', plan: null, formats: ['srt'] }), result);
  const failed = await attachCaptionFiles(result, { outputPath: '/no/such/folder/out.mp4', plan, formats: ['srt'] });
  assert.deepEqual(failed.captionFiles, []);
  assert.match(failed.captionFilesError, /ENOENT/);
  assert.equal(failed.captionCount, 2);
  const dir = await mkdtemp(join(tmpdir(), 'rc-caption-attach-'));
  try {
    const ok = await attachCaptionFiles(result, { outputPath: join(dir, 'out.mp4'), plan, formats: ['vtt'] });
    assert.deepEqual(ok.captionFiles, [join(dir, 'out.vtt')]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('caption text can never break the file: an arrow line, and & / < in WebVTT', () => {
  const tricky = [{ id: 'x', startFrame: 0, endFrame: 30, text: '-->\na --> b & c < d' }];
  const srt = buildCaptionsSrt(tricky, { fps: 30 });
  const vtt = buildCaptionsVtt(tricky, { fps: 30 });
  for (const file of [srt, vtt]) assert.equal(file.match(/-->/g).length, 1, file);
  assert.match(vtt, /a -- > b &amp; c &lt; d/);
  assert.match(srt, /a -- > b & c < d/);
});

test('each Hebrew line is embedded right-to-left on its own (a line break ends the embedding)', () => {
  const two = [{ id: 'x', startFrame: 0, endFrame: 30, text: 'שורה אחת\nשורה two' }];
  assert.match(buildCaptionsSrt(two, { fps: 30 }), /\n‫שורה אחת‬\n‫שורה two‬\n/);
  assert.match(buildCaptionsVtt([{ id: 'y', startFrame: 0, endFrame: 30, text: 'English\nעברית' }], { fps: 30 }), /\nEnglish\n‫עברית‬\n/);
});

test('fractional frame rates: 29.97 keeps millisecond times and lines never overlap', () => {
  const fps = 30000 / 1001;
  const srt = buildCaptionsSrt([
    { id: 'a', startFrame: 0, endFrame: 899, text: 'one' },
    { id: 'b', startFrame: 899, endFrame: 1798, text: 'two' },
  ], { fps });
  assert.match(srt, /00:00:00,000 --> 00:00:29,997\none/);
  assert.match(srt, /00:00:29,997 --> 00:00:59,993\ntwo/);
});

test('the files sit beside the export under its name', () => {
  assert.equal(captionFilePath('/x/My video.mp4', 'srt'), '/x/My video.srt');
  assert.equal(captionFilePath('/x/clip', 'vtt'), '/x/clip.vtt');
});

test('writeCaptionFiles writes only the asked formats and reports their paths', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rc-caption-files-'));
  try {
    const outputPath = join(dir, 'out.mp4');
    const written = await writeCaptionFiles({ outputPath, cues, fps: 30, formats: ['srt', 'vtt', 'ass'] });
    assert.deepEqual(written, [join(dir, 'out.srt'), join(dir, 'out.vtt')]);
    assert.match(await readFile(join(dir, 'out.srt'), 'utf8'), /^1\n00:00:00,000/);
    assert.match(await readFile(join(dir, 'out.vtt'), 'utf8'), /^WEBVTT/);
    assert.deepEqual(await writeCaptionFiles({ outputPath, cues, fps: 30 }), []);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
