import { createDefaultRecordingVisibility } from './factories.js';
import type {
  CensorRegion,
  Clip,
  RecordingVisibility,
  RecordingVisibilitySegment,
} from './types.js';

/**
 * Convert a frame number to seconds at the given FPS.
 */
export function frameToSeconds(frame: number, fps: number): number {
  return frame / fps;
}

/**
 * Convert seconds to a frame number at the given FPS.
 * Rounds to the nearest integer.
 */
export function secondsToFrame(seconds: number, fps: number): number {
  return Math.round(seconds * fps);
}

/**
 * Frames per timecode second: the nominal whole rate (29.97 → 30, 23.976 → 24).
 * Non-drop-frame timecode, so every field stays a whole number and frame ↔
 * timecode round-trips exactly at fractional rates (TASK-277).
 */
function timecodeBase(fps: number): number {
  const base = Math.round(fps);
  if (!Number.isFinite(base) || base < 1) throw new Error(`Invalid frame rate: ${fps}`);
  return base;
}

/**
 * Convert a frame number to a timecode string "HH:MM:SS:FF" (non-drop-frame).
 */
export function framesToTimecode(frame: number, fps: number): string {
  const base = timecodeBase(fps);
  const totalFrames = Math.max(0, Math.floor(frame));
  const ff = totalFrames % base;
  const totalSeconds = Math.floor(totalFrames / base);
  const ss = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const mm = totalMinutes % 60;
  const hh = Math.floor(totalMinutes / 60);

  return [
    String(hh).padStart(2, '0'),
    String(mm).padStart(2, '0'),
    String(ss).padStart(2, '0'),
    String(ff).padStart(2, '0'),
  ].join(':');
}

/**
 * Parse a timecode string "HH:MM:SS:FF" back to a frame number.
 */
export function timecodeToFrames(timecode: string, fps: number): number {
  const base = timecodeBase(fps);
  const parts = timecode.split(':');
  if (parts.length !== 4 || parts.some((part) => !/^\d+$/.test(part))) {
    throw new Error(`Invalid timecode format: "${timecode}" — expected "HH:MM:SS:FF"`);
  }
  const [hh, mm, ss, ff] = parts.map(Number) as [number, number, number, number];
  if (mm > 59 || ss > 59 || ff >= base) {
    throw new Error(`Invalid timecode "${timecode}": minutes and seconds go up to 59, frames up to ${base - 1}`);
  }
  return ((hh * 60 + mm) * 60 + ss) * base + ff;
}

/**
 * Timeline duration of a clip in frames.
 */
export function clipDurationFrames(clip: Clip): number {
  return clip.timelineOut - clip.timelineIn;
}

/**
 * Source duration of a clip in frames.
 */
export function clipSourceDurationFrames(clip: Clip): number {
  return clip.sourceOut - clip.sourceIn;
}

export function getActiveRecordingVisibilitySegment(
  segments: readonly RecordingVisibilitySegment[] | undefined,
  sourceFrame: number,
): RecordingVisibilitySegment | undefined {
  if (!segments || segments.length === 0) return undefined;
  return [...segments]
    .filter((segment) => segment.frame <= sourceFrame)
    .sort((left, right) => right.frame - left.frame)[0];
}

export function resolveRecordingVisibility(
  segments: readonly RecordingVisibilitySegment[] | undefined,
  sourceFrame: number,
): RecordingVisibility {
  return getActiveRecordingVisibilitySegment(segments, sourceFrame) ?? createDefaultRecordingVisibility();
}

/**
 * Censor regions covering `sourceFrame`, in document order. (TASK-252)
 *
 * Start-inclusive, end-exclusive, so two back-to-back regions never both draw on
 * the seam frame. Lives here rather than in a renderer so the frame resolver and
 * both renderers cannot disagree about which regions are active — a censor that
 * is active in the preview but not the export would ship the thing it was meant
 * to hide.
 */
export function activeCensorRegionsAt(
  regions: readonly CensorRegion[] | null | undefined,
  sourceFrame: number,
): readonly CensorRegion[] {
  if (!regions || regions.length === 0) return [];
  if (!Number.isFinite(sourceFrame)) return [];
  return regions.filter((region) => {
    if (!region || typeof region !== 'object') return false;
    const { startFrame, endFrame } = region;
    if (!Number.isFinite(startFrame) || !Number.isFinite(endFrame)) return false;
    return sourceFrame >= startFrame && sourceFrame < endFrame;
  });
}
