// TASK-228: Ctrl/Cmd+Shift+D in Recording edit saves what the editor holds right now (document, playhead,
// selection, playback state) as JSON beside the project, through the main process's debug-dump channel.
import { isTypingTarget, shortcutLetter } from './keyboard.mjs';

export function isDebugDumpShortcut(event) {
  if (!event || isTypingTarget(event.target)) return false;
  return Boolean((event.ctrlKey || event.metaKey) && event.shiftKey && !event.altKey && shortcutLetter(event) === 'd');
}

export function buildEditorDebugDump({
  project = null,
  currentTimeSec = null,
  previewPlaying = null,
  activeTool = null,
  selection = null,
  playbackDebug = null,
  appVersion = null,
  now = () => new Date(),
} = {}) {
  return {
    kind: 'rough-cut-editor-dump',
    version: 1,
    savedAt: now().toISOString(),
    appVersion,
    projectPath: project?.path ?? null,
    playheadSec: Number.isFinite(currentTimeSec) ? currentTimeSec : null,
    playing: typeof previewPlaying === 'boolean' ? previewPlaying : null,
    activeTool: activeTool ?? null,
    selection: selection ?? null,
    timelinePlaybackDebug: playbackDebug ?? null,
    document: project?.document ?? null,
  };
}
