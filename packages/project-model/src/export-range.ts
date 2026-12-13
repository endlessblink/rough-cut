/**
 * TASK-277: explicit export In/Out — canonical range contract.
 *
 * A selected range lives on the edited timeline clock (not the source media
 * clock, not the clip selection, not the range-removal tool) and is half-open:
 * [startFrame, endFrame) with 0 <= startFrame < endFrame <= timelineDurationFrames.
 * Output frame 0 is timeline frame startFrame; output length is exactly
 * endFrame - startFrame, gaps included.
 *
 * Invalid input never falls back to another scope: callers must block the export
 * and show `message`. The main process re-validates (TASK-279); UI checks alone
 * are not trusted.
 */

export const EXPORT_RANGE_SCOPE = 'selected-range' as const;

export interface ExportRange {
  readonly startFrame: number;
  readonly endFrame: number;
}

export interface ValidExportRange extends ExportRange {
  readonly durationFrames: number;
}

export type ExportRangeErrorCode = 'not-integer' | 'no-timeline' | 'out-of-bounds' | 'empty' | 'inverted';

export type ExportRangeValidation =
  | { readonly ok: true; readonly range: ValidExportRange }
  | { readonly ok: false; readonly code: ExportRangeErrorCode; readonly message: string };

const fail = (code: ExportRangeErrorCode, message: string): ExportRangeValidation => ({ ok: false, code, message });

export function validateExportRange(
  input: Partial<ExportRange> | null | undefined,
  timelineDurationFrames: number,
): ExportRangeValidation {
  const startFrame = input?.startFrame;
  const endFrame = input?.endFrame;
  if (!Number.isInteger(startFrame) || !Number.isInteger(endFrame)) {
    return fail('not-integer', 'Set both a start and an end on a whole frame before exporting a range.');
  }
  const start = startFrame as number;
  const end = endFrame as number;
  if (!Number.isInteger(timelineDurationFrames) || timelineDurationFrames <= 0) {
    return fail('no-timeline', 'This project has nothing on the timeline to export.');
  }
  if (start < 0 || end > timelineDurationFrames) {
    return fail('out-of-bounds', 'The range goes past the edges of the timeline. Move the start or end inside it.');
  }
  if (end === start) {
    return fail('empty', 'The range is empty. Set the end after the start.');
  }
  if (end < start) {
    return fail('inverted', 'The end is before the start. Swap them or set them again.');
  }
  return { ok: true, range: { startFrame: start, endFrame: end, durationFrames: end - start } };
}

export interface ExportRangeSnapshot<S> extends ValidExportRange {
  readonly scope: typeof EXPORT_RANGE_SCOPE;
  readonly projectVersion: number;
  readonly settings: S;
}

/**
 * Freeze the validated scope, bounds, project version and export settings when a
 * job starts, so later edits or settings changes cannot alter a running export.
 */
export function snapshotExportRange<S extends object>(job: {
  range: Partial<ExportRange> | null | undefined;
  timelineDurationFrames: number;
  projectVersion: number;
  settings: S;
}):
  | { readonly ok: true; readonly snapshot: ExportRangeSnapshot<S> }
  | { readonly ok: false; readonly code: ExportRangeErrorCode; readonly message: string } {
  const result = validateExportRange(job.range, job.timelineDurationFrames);
  if (!result.ok) return result;
  // Export settings are plain JSON data (they are saved with the project).
  const settings = deepFreeze(JSON.parse(JSON.stringify(job.settings)) as S);
  return {
    ok: true,
    snapshot: Object.freeze({
      scope: EXPORT_RANGE_SCOPE,
      ...result.range,
      projectVersion: job.projectVersion,
      settings,
    }),
  };
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}
