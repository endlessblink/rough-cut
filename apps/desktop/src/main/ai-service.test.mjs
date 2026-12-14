import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';

import { analyzeProject, buildAnalysisPrompt, getAiStatus } from './ai-service.mjs';

test('the AI view is available exactly when the Claude Code CLI is installed', () => {
  assert.deepEqual(getAiStatus({ binary: '/usr/bin/claude' }), { available: true, reason: null });
  const missing = getAiStatus({ binary: null });
  assert.equal(missing.available, false);
  assert.match(missing.reason, /not installed/);
});

test('analysis goes through the Claude Code login, never an API key', async () => {
  const source = await readFile(new URL('./ai-service.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /ANTHROPIC_API_KEY|api\.anthropic\.com|x-api-key|ai-config\.json/);
  assert.match(source, /askClaudeForJson/);
});

test('suggestions come back shaped for the AI view', async () => {
  let request;
  const ask = async (options) => {
    request = options;
    return {
      ok: true,
      value: {
        summary: 'A short demo.',
        title: 'Fixing the compressor',
        description: 'Walkthrough.',
        zoomMarkers: [{ startFrame: 10, endFrame: 60, focalPoint: { x: 0.4, y: 0.6 }, strength: 0.5, rationale: 'click' }],
        cutRanges: [{ startFrame: 0, endFrame: 15, rationale: 'silent intro' }],
      },
    };
  };
  const analysis = await analyzeProject({ project: { document: { assets: [] } }, recordingDurationFrames: 300, fps: 30, ask });
  assert.equal(analysis.summary, 'A short demo.');
  assert.deepEqual(analysis.suggestions.map((s) => s.kind), ['zoom-marker', 'cut-range', 'title']);
  assert.ok(request.schema.required.includes('zoomMarkers'));
  assert.match(request.buildPrompt([]), /300 frames at 30 fps/);
  assert.match(request.buildPrompt(['bad json']), /rejected: bad json/);
});

test('a Claude failure surfaces its plain reason', async () => {
  const ask = async () => ({ ok: false, reason: 'Claude reported an error: Not logged in' });
  await assert.rejects(
    analyzeProject({ project: {}, recordingDurationFrames: 300, fps: 30, ask }),
    (error) => error.code === 'AI_CLAUDE' && /Not logged in/.test(error.message),
  );
});

test('the prompt carries the recording signals and bounds', () => {
  const prompt = buildAnalysisPrompt({ project: { document: { assets: [{ type: 'recording', cursorEvents: [{ type: 'down' }, { type: 'move' }] }] } }, recordingDurationFrames: 90, fps: 30 });
  assert.match(prompt, /Cursor events: 2 \(1 clicks\)/);
  assert.match(prompt, /endFrame <= 90/);
});

test('filler words in the transcript are offered as cuts, at the analysis frame rate, without repeating silences or Claude', async () => {
  const { analyzeProject } = await import('./ai-service.mjs');
  const ask = async () => ({ ok: true, value: { summary: 's', zoomMarkers: [], cutRanges: [
    { startFrame: 61, endFrame: 119, rationale: 'Claude saw the same um' },
    { startFrame: 3000, endFrame: 3100, rationale: 'retake' },
  ] } });
  const word = (text, startFrame, endFrame) => ({ word: text, startFrame, endFrame, confidence: 0.9 });
  const project = { document: { assets: [],
    // Transcribed at 15 fps, analysed at 30: frames double.
    transcription: { fps: 15 },
    transcript: { words: [word('So', 0, 20), word('um,', 30, 60), word('right', 61, 80), word('אממ', 700, 760), word('ok', 800, 810)] } } };
  const result = await analyzeProject({ project, recordingDurationFrames: 10680, fps: 30,
    silenceCuts: [{ startFrame: 1400, endFrame: 1530, silenceSec: 4.3 }], ask });
  const cuts = result.suggestions.filter((s) => s.kind === 'cut-range');
  assert.deepEqual(cuts.map((c) => [c.startFrame, c.endFrame]), [[1400, 1530], [60, 120], [3000, 3100]]);
  assert.match(cuts[1].rationale, /Sounds like a filler \("um"\)/);
});

test('without a transcript the analysis is exactly as before', async () => {
  const { analyzeProject } = await import('./ai-service.mjs');
  const ask = async () => ({ ok: true, value: { summary: 's', zoomMarkers: [], cutRanges: [] } });
  const result = await analyzeProject({ project: { document: { assets: [] } }, recordingDurationFrames: 900, fps: 30, ask });
  assert.deepEqual(result.suggestions, []);
});

test('measured silences are always offered as cuts, and Claude cuts that repeat them are dropped', async () => {
  const { analyzeProject } = await import('./ai-service.mjs');
  const ask = async () => ({ ok: true, value: { summary: 's', title: 't', description: 'd', zoomMarkers: [], cutRanges: [
    { startFrame: 1520, endFrame: 1560, rationale: 'dup of silence' },
    { startFrame: 3000, endFrame: 3100, rationale: 'retake' },
  ] } });
  let prompt = '';
  const wrappedAsk = async (options) => { prompt = options.buildPrompt([]); return ask(options); };
  const result = await analyzeProject({ project: { document: { assets: [] } }, recordingDurationFrames: 10680, fps: 30, silenceCuts: [{ startFrame: 1517, endFrame: 1565, silenceSec: 2.1 }], ask: wrappedAsk });
  const cuts = result.suggestions.filter((s) => s.kind === 'cut-range');
  assert.deepEqual(cuts.map((c) => [c.startFrame, c.endFrame]), [[1517, 1565], [3000, 3100]]);
  assert.match(cuts[0].rationale, /No speech for 2.1 s/);
  assert.match(prompt, /ALREADY suggested as cuts/);
});
