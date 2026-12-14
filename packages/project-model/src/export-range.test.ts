/**
 * TASK-277: explicit export In/Out — canonical range contract and validation.
 * Range is on the edited timeline clock, half-open [startFrame, endFrame).
 */
import { describe, it, expect } from 'vitest';
import {
  EXPORT_RANGE_SCOPE,
  validateExportRange,
  snapshotExportRange,
  framesToTimecode,
  timecodeToFrames,
} from './index.js';

const DURATION = 900; // 30 s at 30 fps

describe('validateExportRange', () => {
  it('names the scope selected-range', () => {
    expect(EXPORT_RANGE_SCOPE).toBe('selected-range');
  });

  it('accepts the first frame as a one-frame range', () => {
    expect(validateExportRange({ startFrame: 0, endFrame: 1 }, DURATION)).toEqual({
      ok: true,
      range: { startFrame: 0, endFrame: 1, durationFrames: 1 },
    });
  });

  it('accepts the last frame: end is exclusive and may equal the timeline length', () => {
    expect(validateExportRange({ startFrame: DURATION - 1, endFrame: DURATION }, DURATION)).toEqual({
      ok: true,
      range: { startFrame: DURATION - 1, endFrame: DURATION, durationFrames: 1 },
    });
  });

  it('accepts a nonzero start; length is end - start', () => {
    const result = validateExportRange({ startFrame: 120, endFrame: 450 }, DURATION);
    expect(result).toEqual({ ok: true, range: { startFrame: 120, endFrame: 450, durationFrames: 330 } });
  });

  it('a full-length range is equivalent to the whole timeline', () => {
    const result = validateExportRange({ startFrame: 0, endFrame: DURATION }, DURATION);
    expect(result.ok && result.range.durationFrames).toBe(DURATION);
  });

  it.each([
    ['empty', { startFrame: 100, endFrame: 100 }, 'empty'],
    ['inverted', { startFrame: 200, endFrame: 100 }, 'inverted'],
    ['negative start', { startFrame: -1, endFrame: 10 }, 'out-of-bounds'],
    ['end past the timeline', { startFrame: 0, endFrame: DURATION + 1 }, 'out-of-bounds'],
    ['fractional start', { startFrame: 1.5, endFrame: 10 }, 'not-integer'],
    ['NaN end', { startFrame: 0, endFrame: Number.NaN }, 'not-integer'],
    ['missing end', { startFrame: 0 }, 'not-integer'],
    ['string start', { startFrame: '5', endFrame: 10 }, 'not-integer'],
  ])('rejects %s with a clear message (never falls back to the whole project)', (_label, input, code) => {
    const result = validateExportRange(input as never, DURATION);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe(code);
      expect(result.message.length).toBeGreaterThan(10);
    }
  });

  it('rejects when the timeline has no length', () => {
    const result = validateExportRange({ startFrame: 0, endFrame: 1 }, 0);
    expect(result.ok).toBe(false);
  });

  it('does not touch the input', () => {
    const input = Object.freeze({ startFrame: 10, endFrame: 20 });
    expect(() => validateExportRange(input, DURATION)).not.toThrow();
    expect(input).toEqual({ startFrame: 10, endFrame: 20 });
  });
});

describe('snapshotExportRange', () => {
  it('freezes scope, bounds, project version and settings when the job starts', () => {
    const settings = { mode: 'raw', preset: 'p' };
    const snap = snapshotExportRange({
      range: { startFrame: 30, endFrame: 60 },
      timelineDurationFrames: DURATION,
      projectVersion: 7,
      settings,
    });
    expect(snap).toEqual({
      ok: true,
      snapshot: {
        scope: 'selected-range',
        startFrame: 30,
        endFrame: 60,
        durationFrames: 30,
        projectVersion: 7,
        settings: { mode: 'raw', preset: 'p' },
      },
    });
    if (snap.ok) {
      expect(Object.isFrozen(snap.snapshot)).toBe(true);
      settings.mode = 'styled';
      expect(snap.snapshot.settings.mode).toBe('raw');
    }
  });

  it('an invalid range gives no snapshot', () => {
    const snap = snapshotExportRange({ range: { startFrame: 5, endFrame: 5 }, timelineDurationFrames: DURATION, projectVersion: 1, settings: {} });
    expect(snap.ok).toBe(false);
  });
});

describe('timecode at fractional frame rates (TASK-277)', () => {
  it.each([29.97, 23.976, 59.94])('%s fps: frame fields are whole numbers and round-trip exactly', (fps) => {
    for (const frame of [0, 1, 29, 30, 1799, 1800, 107892, 215784]) {
      const tc = framesToTimecode(frame, fps);
      expect(tc).toMatch(/^\d{2}:\d{2}:\d{2}:\d{2}$/);
      expect(timecodeToFrames(tc, fps)).toBe(frame);
    }
  });

  it.each(['00:00:01', 'aa:00:00:00', '00:00:60:00', '00:00:00:30', '00:00:00:1.5', ''])(
    'rejects malformed timecode %j at 30 fps',
    (tc) => {
      expect(() => timecodeToFrames(tc, 30)).toThrow();
    },
  );
});
