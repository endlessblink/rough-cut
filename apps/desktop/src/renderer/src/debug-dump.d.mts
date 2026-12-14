export function isDebugDumpShortcut(event: KeyboardEvent | null | undefined): boolean;

export interface EditorDebugDump {
  kind: 'rough-cut-editor-dump';
  version: 1;
  savedAt: string;
  appVersion: string | null;
  projectPath: string | null;
  playheadSec: number | null;
  playing: boolean | null;
  activeTool: string | null;
  selection: Record<string, unknown> | null;
  timelinePlaybackDebug: unknown;
  document: unknown;
}

export function buildEditorDebugDump(input?: {
  project?: { path?: string | null; document?: unknown } | null;
  currentTimeSec?: number | null;
  previewPlaying?: boolean | null;
  activeTool?: string | null;
  selection?: Record<string, unknown> | null;
  playbackDebug?: unknown;
  appVersion?: string | null;
  now?: () => Date;
}): EditorDebugDump;
