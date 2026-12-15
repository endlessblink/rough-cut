import { TRACK_HEIGHT_MIN, TRACK_HEIGHT_MAX, defaultTrackHeight, clampTrackHeight, readTrackHeight, persistTrackHeight, keyboardTrackHeight } from './timeline-track-height.mjs';
import React from 'react';
import { MacSelfCheck } from './mac-self-check';
import { createRoot } from 'react-dom/client';
import {
  ArrowClockwise as PhosphorArrowClockwise,
  ArrowCounterClockwise as PhosphorArrowCounterClockwise,
  CaretLeft as PhosphorCaretLeft,
  CaretRight as PhosphorCaretRight,
  ClosedCaptioning as PhosphorClosedCaptioning,
  CursorClick as PhosphorCursorClick,
  EyeSlash as PhosphorEyeSlash,
  Export as PhosphorExport,
  FilmStrip as PhosphorFilmStrip,
  Folder as PhosphorFolder,
  FrameCorners as PhosphorFrameCorners,
  Info as PhosphorInfo,
  Cursor as PhosphorCursor,
  Image as PhosphorImage,
  Check as PhosphorCheck,
  GearSix as PhosphorGearSix,
  Icon as PhosphorIconType,
  MagnifyingGlassMinus as PhosphorMagnifyingGlassMinus,
  MagnifyingGlassPlus as PhosphorMagnifyingGlassPlus,
  Microphone as PhosphorMicrophone,
  Monitor as PhosphorMonitor,
  Pause as PhosphorPause,
  PencilSimple as PhosphorPencilSimple,
  Play as PhosphorPlay,
  Record as PhosphorRecord,
  Scissors as PhosphorScissors,
  Trash as PhosphorTrash,
  SlidersHorizontal as PhosphorSlidersHorizontal,
  Sparkle as PhosphorSparkle,
  SpeakerHigh as PhosphorSpeakerHigh,
  SpeakerSlash as PhosphorSpeakerSlash,
  Stop as PhosphorStop,
  VideoCamera as PhosphorVideoCamera,
  Waveform as PhosphorWaveform,
  X as PhosphorX,
  TextAa as PhosphorTextAa,
} from '@phosphor-icons/react';
import {
  createDefaultCameraPresentation,
  createDefaultCursorPresentation,
  createDefaultRecordingBackgroundStyle,
  applyRecordingBackgroundPreset,
  getRecordingBackgroundColors,
  getStyledCanvasResolution,
  PROJECT_ASPECT_RATIO_LABELS,
  RECORDING_BACKGROUND_PRESETS,
  RECORDING_TEMPLATE_PRESETS,
  applyRecordingTemplatePreset,
  findRecordingTemplatePresetId,
  trimClipEdge,
  moveClip,
  canonicalizeProjectDocument,
  type NormalizedRect,
  type ProjectAspectRatio,
  type CropAspectRatio,
  type RegionCrop,
  type UserRecordingTemplate,
  type ProjectDocument,
  type CameraAspectRatio,
  type CameraPosition,
  type CameraPresentation,
  type CameraShape,
  type ClickEffect,
  type CursorPresentation,
  type CursorStyle,
  type RecordingBackgroundStyle,
  type ZoomMarker,
  listInsertedClips,
  moveInsertedClip,
  removeInsertedClip,
  splitInsertedClipsAt,
  trimInsertedClip,
  setVoiceOverMode,
  type InsertedClipView,
  getVoiceCleanAmount,
  getClipAudioLevel,
  withClipAudioLevel,
  withRecordingAudioLevel,
} from '@rough-cut/project-model';
import { formatVolume } from '../../shared/audio-gain.mjs';
import { DevMediaMenu, useDevFeatures, type TakeRange } from './dev-media-tools';
import { getCameraLayoutRect, resolveFrame, resolveFramedCrop } from '@rough-cut/frame-resolver';
import './styles.css';

const hostBundleSignature = Array.from(document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'))
  .map((script) => new URL(script.src, window.location.href).pathname)
  .sort()
  .join('|');
document.documentElement.dataset.hostBundleSignature = hostBundleSignature;
import { LibraryShell, LibraryWelcome } from './library/library-shell';
import { formatProjectName } from './library/project-name.mjs';
import { AiShell } from './ai/ai-shell';
import { GraphicsOverlay } from './graphics-overlay';
import { GraphicsPanel, type GeneratedGraphic } from './graphics-panel';
import { graphicJobHandlers } from './graphics-job';
import { isBackgroundGridOn } from '../../shared/background-grid.mjs';
import { ExportDestination } from './export-destination';
import { addGraphic, dragGraphicRange, graphicLaneRows, listGraphics, reorderGraphic, moveGraphic, removeGraphic, replaceGraphicContent, requestMentionsTime, setGraphicAnimate, setGraphicLayout, setGraphicTiming, updateGraphicFields, type GraphicLayout, type TimelineGraphic } from '../../shared/motion-graphics.mjs';
import { StyledVideoPreview as VideoPreview, type ResolvedPreviewLayout } from './styled-video-preview';
import { VoiceCleanContext, VoiceCleanPanel, useVoiceCleanController, type VoiceCleanBridge } from './voice-clean-panel';
import { AudioVolumeContext, AudioVolumePanel, useAudioVolumeController } from './audio-volume-panel';
import { applyScreenSourceTransform, drawZoomMotionSource, resolveZoomMotionBlurPx } from './zoom-motion-renderer';
import { APP_VIEWS, DEFAULT_APP_VIEW_ID, type AppViewId } from './app-views';
import {
  addClipZoomAtFrame,
  addManualMarkerAtFrame,
  addAutoZoomMarkersFromTelemetry,
  findZoomMarker,
  getZoomPresentation,
  listMarkers,
  patchZoomPresentation,
  removeMarker,
  removeMarkers,
  updateMarkerFocalPoint,
  updateMarkerRange,
  updateMarkerStrength,
  withDefaultPresentation,
} from './zoom-markers.mjs';
import { resolveCensorSoftness } from '../../shared/censor-regions.mjs';
import { addedClipAtFrame, clipCaptionView, clipCaptions, clipScreenSections, commitClipCaptionView } from '../../shared/clip-overlays.mjs';
import { CAPTION_LANGUAGES, CAPTION_POSITIONS, addCaption, addCaptionCuesToTrack, addCaptionTrack, buildCaptionCues, captionTextDirection, getCaptions, getOriginalCaptionCues, setActiveCaptionTrack, withCaptionEdit, withCaptionSettings, withTranscribedSpeech } from '../../shared/captions.mjs';
import { CaptionSelectionContext, CaptionsLane, sourceFrameAtTimeline } from './captions-lane';
import {
  DEFAULT_CENSOR_RECT,
  addCensorRegionAt,
  listCensorRegions,
  removeCensorRegion,
  setCensorRegionMode,
  setCensorRegionSoftness,
  setCensorRegionKeyframes,
  updateCensorRegionRange,
  updateCensorRegionRect,
} from './censor-markers.mjs';
import { addFramingRangeAt, listFramingRanges, removeFramingRange, updateFramingRangeFocalPoint, updateFramingRangeRange } from './framing-ranges.mjs';
import { getCursorEvents } from './cursor-data.mjs';
import { cursorAtTimeMs } from './styled-preview.mjs';
import { resolveProjectOpenAppView, resolveRequestedAppView } from './boot-app-view.mjs';
import { buildTimelineModel, dragSourceRangeOnTimeline, frameRangeToPlacement, timelineFrameToSourceFrame } from './timeline-rail.mjs';
import { cameraCoversSourceTime, clampedCameraTime, coverSourceRect, cursorAtFrame, cursorForResizeHandle, drawClickEmphasis, drawCursorPath, frameResizeHandles, moveRectFromPointer, resizeHandleAtPoint, resizeRectFromPointer } from './styled-preview.mjs';
import type { PreviewDragOrigin } from './styled-preview.mjs';
import { aspectRatioDims, moveFrameToCameraPosition, resizeFrameToAspect, resizeFrameToCameraSize, shouldCropAspectResizeFrame } from './camera-frame.mjs';
import { addCutRange, clearCutRanges, listCutRanges, removeCutRange, visibleDurationFrames, visibleFrameToSourceFrame } from './cut-ranges.mjs';
import { restoreRecordingFullSource, restoreRecordingOriginalState, restoreRecordingSourceEdge, rippleDeleteRecordingRange, selectRecordingEditModel, splitRecordingAtFrame, syncRecordingTimelinePresentation, trimRecordingClipEdge, updateRecordingTimelineTrim } from './recording-timeline.mjs';
import { appError, errorStateCopy, type AppError } from './app-error-copy.mjs';
import { EMPTY_EDIT_HISTORY, recordEdit, redoEdit, undoEdit, type EditHistory } from './edit-history.mjs';
import { planWaveformTiles } from './waveform-tiles.mjs';
import { contentWidthPx, resolvePixelsPerFrame, scrollLeftForPlayheadFollow, stepScrollLeftTowardTarget, zoomStep, MAX_PIXELS_PER_FRAME } from './timeline-viewport.mjs';
import { isTypingTarget, shortcutLetter } from './keyboard.mjs';
import { buildEditorDebugDump, isDebugDumpShortcut } from './debug-dump.mjs';

declare global {
  interface Window {
    roughCut: {
      getVersion: () => Promise<string>;
      getRuntimeLogPath: () => Promise<string>;
      openEditor: (projectPath?: string | null) => Promise<void>;
      generateGraphic: (payload: Record<string, unknown>) => Promise<unknown>;
      cancelGraphic: (requestId: string) => Promise<unknown>;
      onGraphicsProgress?: (callback: (progress: any) => void) => () => void;
      getGraphicsStyle: () => Promise<any>;
      setGraphicsStyle: (style: Record<string, unknown>) => Promise<any>;
      setWindowProfile: (profile: 'recording' | 'studio') => Promise<{ ok: boolean; profile?: string; bounds?: { x: number; y: number; width: number; height: number }; reason?: string }>;
      writePlaybackDebugReport: (report: Record<string, unknown>) => Promise<{ ok?: boolean; skipped?: boolean; path?: string; reason?: string }>;
      saveDebugDump: (payload: { projectPath: string; dump: unknown }) => Promise<{ path: string }>;
      showItemInFolder: (path: string) => Promise<void>;
      getExportsDir: () => Promise<{ current: string; isDefault: boolean; defaultDir: string }>;
      chooseExportsDir: () => Promise<{ current: string; isDefault: boolean; defaultDir: string }>;
      resetExportsDir: () => Promise<{ current: string; isDefault: boolean; defaultDir: string }>;
      getProjectsDir: () => Promise<{ current: string; saved: string; isDefault: boolean; defaultDir: string; restartRequired: boolean }>;
      chooseProjectsDir: () => Promise<{ current: string; saved: string; isDefault: boolean; defaultDir: string; restartRequired: boolean }>;
      resetProjectsDir: () => Promise<{ current: string; saved: string; isDefault: boolean; defaultDir: string; restartRequired: boolean }>;
      relaunchApp: () => Promise<void>;
      openPath: (path: string) => Promise<string>;
      getMicSources: () => Promise<MicSource[]>;
      getSystemAudioSources: () => Promise<AudioSource[]>;
      getCameraSources: () => Promise<CameraSource[]>;
      startCameraPreview: (options: { devicePath: string }) => Promise<{ token: string; pid: number | null }>;
      stopCameraPreview: (token?: string | null) => Promise<{ stopped: boolean }>;
      startAudioPreview: (options: { micSource?: string | null; micGainPercent?: number }) => Promise<{ token: string; pid: number | null }>;
      stopAudioPreview: (token?: string | null) => Promise<{ stopped: boolean }>;
      onAudioPreviewLevel: (callback: (level: AudioPreviewLevel) => void) => () => void;
      onCameraPreviewFrame: (callback: (frame: { token: string; dataUrl: string }) => void) => () => void;
      getDisplays: () => Promise<CaptureDisplay[]>;
      getRecordingPreflightStatus: (options?: RecordingPreflightOptions) => Promise<RecordingPreflightStatus>;
      selectCaptureRegion: (options?: { displayId?: string | null; initialRegion?: CaptureRegion | null }) => Promise<CaptureRegion | null>;
      startRecording: (options?: { micSource?: string | null; micGainPercent?: number; systemAudioSource?: string | null; systemAudioGainPercent?: number; cameraDevicePath?: string | null; captureRegion?: CaptureRegion | null; hideWindowDuringRecording?: boolean }) => Promise<RecordingStatus>;
      stopRecording: () => Promise<RecordingStatus>;
      pauseRecording: () => Promise<RecordingStatus>;
      resumeRecording: () => Promise<RecordingStatus>;
      restartRecording: (options?: { micSource?: string | null; micGainPercent?: number; systemAudioSource?: string | null; systemAudioGainPercent?: number; cameraDevicePath?: string | null; captureRegion?: CaptureRegion | null; hideWindowDuringRecording?: boolean } | null) => Promise<RecordingStatus>;
      cancelRecording: () => Promise<RecordingStatus>;
      getRecordingStatus: () => Promise<RecordingStatus>;
      translateCaptions: (payload: { requestId: string; lines: Array<{ id: string; text: string }>; targetLanguage: string }) => Promise<{ lines: Array<{ id: string; text: string }> } | { error: { code: string; message: string } }>;
      cancelCaptionsTranslation: (requestId: string) => Promise<{ ok: boolean }>;
      onCaptionsTranslateProgress: (callback: (progress: { requestId: string; done: number; total: number }) => void) => () => void;
      transcribeCaptionSpeech: (payload: { requestId: string; sourcePath: string; sections: Array<{ sourceIn: number; sourceOut: number }>; fps: number; language: string }) => Promise<{ language: string; words: Array<{ word: string; startFrame: number; endFrame: number }> } | { error: { code: string; message: string } }>;
      onCaptionsTranscribeProgress: (callback: (progress: { requestId: string; done: number; total: number }) => void) => () => void;
      transcribeProject: (payload: {
        sourcePath: string;
        projectPath: string;
        fps: number;
        totalMs: number;
      }) => Promise<{
        state: string;
        job: { id: string; status: string; transcript?: ProjectDocument['transcript'] } | null;
      }>;
      onTranscriptionProgress: (callback: (progress: {
        id: string;
        projectPath?: string | null;
        status: string;
        checkpointMs?: number;
        totalMs?: number;
        error?: string;
      }) => void) => () => void;
      openProject: () => Promise<ProjectState | null>;
      openProjectPath: (path: string) => Promise<ProjectState | null>;
      onProjectUpdated: (callback: (update: { projectId: string; projectVersion: number; origin?: string }) => void) => () => void;
      onProjectChangedOnDisk?: (callback: (change: { path: string }) => void) => () => void;
      saveProject: (project: { path: string; document: ProjectState['document']; force?: boolean }) => Promise<ProjectState>;
      pickImportFile: () => Promise<{ filePath: string; mimeType: string | null } | null>;
      createProjectFromImport: (payload: { importedFilePath: string; importedMimeType: string | null }) => Promise<ProjectState>;
      createBlankProject: (payload?: { name?: string; aspectRatio?: ProjectAspectRatio } | null) => Promise<ProjectState>;
      getRecoveryState: () => Promise<{ available: boolean; marker: RecoveryMarker | null; rawAvailable: boolean; cameraRawAvailable?: boolean }>;
      recoverLastRecording: () => Promise<{ state: 'recovered'; project: ProjectState; remuxWarnings: Array<{ source: string; message: string }> }>;
      dismissRecovery: (options?: { deleteFiles?: boolean }) => Promise<{ dismissed: boolean; removed: string[] }>;
      pickExportOutputPath: (projectName: string) => Promise<string | null>;
      exportProject: (payload: { document: ProjectState['document']; projectPath: string; outputPath: string; mode: ExportMode; exportScope?: ExportScope }) => Promise<ExportResult>;
      cancelExport: () => Promise<{ cancelled: boolean }>;
      trackCensorRegion: (payload: { document: ProjectState['document']; regionId: string }) => Promise<{
        keyframes: { frame: number; rect: { x: number; y: number; w: number; h: number } }[];
        analyzedFrames: number;
        trackedFrames: number;
        confidence: number;
        movedBy: number;
      }>;
      onCensorTrackProgress: (
        callback: (progress: { analyzedFrames: number; totalFrames: number }) => void,
      ) => () => void;
      prepareStabilization: (payload: {
        document: ProjectDocument;
        projectPath: string;
        sourceId: string;
        strength: number;
      }) => Promise<{
        jobId: string;
        sourceId: string;
        proxyUrl: string;
        strength: number;
        reused: boolean;
      }>;
      cancelStabilization: (jobId: string) => Promise<{ cancelled: boolean }>;
      getVoiceCleanStatus: VoiceCleanBridge['getVoiceCleanStatus'];
      startVoiceClean: VoiceCleanBridge['startVoiceClean'];
      cancelVoiceClean: VoiceCleanBridge['cancelVoiceClean'];
      onVoiceCleanProgress: VoiceCleanBridge['onVoiceCleanProgress'];
      getStabilizationSupport: () => Promise<{ supported: boolean; reason?: string | null }>;
      onStabilizationProgress: (
        callback: (progress: {
          jobId: string;
          sourceId: string;
          phase: 'analyzing' | 'encoding' | 'ready';
          progress: number;
        }) => void,
      ) => () => void;
      onExportProgress: (callback: (progress: ExportProgress) => void) => () => void;
      listRecentProjects: () => Promise<Array<{
        path: string;
        name: string;
        createdAt: string | null;
        modifiedAt: string | null;
        durationMs: number;
        durationFrames: number;
        frameRate: number;
        width: number | null;
        height: number | null;
        resolutionLabel: string | null;
        hasCamera: boolean;
        thumbnailUrl: string | null;
        recordingUrl: string | null;
      }>>;
      removeRecentProjects: (payload: { paths: string[]; openProjectPath?: string | null }) => Promise<{
        deleted: string[];
        failed: Array<{ path: string; error: string; code: string | null }>;
      }>;
      clearRecentProjects: () => Promise<{ cleared: boolean; reason?: string }>;
      renameProject: (payload: { path: string; name: string; openProjectPath?: string | null }) => Promise<{
        path: string;
        document: ProjectState['document'];
        recording: ProjectState['recording'];
        mediaUrl: string | null;
        cameraMediaUrl?: string | null;
      }>;
      duplicateProject: (payload: { path: string }) => Promise<{
        path: string;
        document: ProjectState['document'];
        recording: ProjectState['recording'];
        mediaUrl: string | null;
        cameraMediaUrl?: string | null;
      }>;
      listUserTemplates: () => Promise<UserRecordingTemplate[]>;
      saveUserTemplate: (payload: {
        label: string;
        aspectRatio: ProjectAspectRatio;
        background: RecordingBackgroundStyle;
        camera: CameraPresentation;
        presentation: { screenFrame: NormalizedRect | null; cameraFrame: NormalizedRect | null };
      }) => Promise<UserRecordingTemplate>;
      renameUserTemplate: (payload: { id: string; label: string }) => Promise<UserRecordingTemplate>;
      deleteUserTemplate: (payload: { id: string }) => Promise<{ removed: boolean }>;
      listRecordingTemplateOverrides: () => Promise<RecordingTemplateOverride[]>;
      saveRecordingTemplateOverride: (payload: RecordingTemplateOverrideInput) => Promise<RecordingTemplateOverride>;
      getClipVisual: (payload: Record<string, unknown>) => Promise<{ url: string; kind: 'waveform' | 'filmstrip'; durationSec: number; widthPx?: number; channels?: number; tiles?: number; intervalSec?: number; stripSeconds?: number }>;
      getClaudeConnection: () => Promise<{ ok: boolean; status: string; reason: string; version?: string; subscriptionType?: string }>;
      setupClaudeConnection: (action: 'connect' | 'login' | 'logout' | 'update' | 'install') => Promise<{ ok: boolean; status: string; reason: string; version?: string; subscriptionType?: string }>;
      getUpdateStatus?: () => Promise<UpdateStatus>;
      onUpdateStatus?: (callback: (status: UpdateStatus) => void) => () => void;
      installUpdate?: () => Promise<UpdateStatus>;
      checkForUpdates?: () => Promise<UpdateStatus>;
      supportStatus?: () => Promise<{ platform: string; selfCheck?: unknown[] | null }>;
      onSupportOpen?: (callback: () => void) => () => void;
      onAboutOpen?: (callback: () => void) => () => void;
      listAiAssets: () => Promise<AiAsset[]>;
      resolveAiAsset: (payload: { id: string }) => Promise<AiAsset | null>;
      tagAiAsset: (payload: { id: string; tags: string[] }) => Promise<AiAsset>;
      deleteAiAsset: (payload: { id: string }) => Promise<{ removed: boolean; blocked?: boolean; reason?: string }>;
      channels: Record<string, string>;
    };
  }
}

type RecoveryMarker = {
  startedAt: string;
  rawPath: string;
  outputPath: string;
  width?: number;
  height?: number;
  fps?: number;
};

type ProjectState = {
  path: string;
  document: {
    id: string;
    name: string;
    composition: { duration: number; tracks?: Array<{ clips?: Array<{ assetId?: string; timelineIn?: number; timelineOut?: number; sourceIn?: number; sourceOut?: number } & Record<string, unknown>> } & Record<string, unknown>> };
    settings?: { aspectRatio?: ProjectAspectRatio; voiceClean?: { amount: number } };
  assets?: Array<{ id?: string; type?: string; cameraAssetId?: string | null; presentation?: { background?: RecordingBackgroundStyle } & Record<string, unknown> } & Record<string, unknown>>;
  };
  recording: null | { filePath: string; duration: number; width: number; height: number; fps: number; audio?: unknown; camera?: { width?: number; height?: number; sourceInFrames?: number } & Record<string, unknown> };
  mediaUrl: string | null;
  cameraMediaUrl?: string | null;
};
type ProjectChangeOptions = {
  history?: boolean;
  previous?: ProjectState;
  persist?: boolean;
};
// AI edits are real edits: saved to disk and one Undo step each. Before
// 2026-10-01 they only changed the screen, so they were lost on reopen and
// Undo could not reverse them.
const AI_EDIT_CHANGE = (previous: ProjectState): ProjectChangeOptions => ({ history: true, previous, persist: true });
type RecordingTemplateOverride = {
  templateId: string;
  aspectRatio: ProjectAspectRatio;
  background: RecordingBackgroundStyle;
  camera: CameraPresentation;
  screenFrame: NormalizedRect | null;
  cameraFrame: NormalizedRect | null;
  updatedAt: number;
};
type RecordingTemplateOverrideInput = {
  templateId: string;
  aspectRatio: ProjectAspectRatio;
  background: RecordingBackgroundStyle;
  camera: CameraPresentation;
  presentation: { screenFrame: NormalizedRect | null; cameraFrame: NormalizedRect | null };
};

type ExportProgress = { phase: string; progress: number; fallback?: { active: boolean; from: string | null; to: string | null; reason: string | null }; experimentalBackend?: string };
type ExportVerification = { ok: boolean; problems: Array<{ id: string; message: string }>; summary: string };
type ExportResult = { outputPath: string; sourcePath: string; bytes: number; byteEqualCandidate: boolean; cancelled?: boolean; verification?: ExportVerification; experimentalBackend?: string; fallback?: { active: boolean; from: string | null; to: string | null; reason: string | null } };
type ExportMode = 'raw' | 'styled' | 'experimental-headless';
type ExportScope = 'timeline' | 'used-content';
const TIMELINE_LABEL_WIDTH_PX = 76.8;
/** Shortest censor the timeline lets you drag to. Matches `censor-markers.mjs`. */
const MIN_CENSOR_SPAN_FRAMES = 6;
type AiAsset = {
  id: string;
  kind: 'audio' | 'image' | 'video' | 'motion-graphics';
  providerId: string;
  sourcePrompt: string;
  createdAt: string;
  tags: string[];
  sessionId: string;
  filePath: string;
};
type MicSource = { id: string; name: string; label: string; state: string };
type AudioSource = { id: string; name: string; label: string; state: string };
type AudioPreviewLevel = { token: string; level: number; rmsDb: number | null; at: number };
type AudioPreviewState = { token: string | null; state: 'idle' | 'starting' | 'monitoring' | 'error'; error: string | null; level: number; rmsDb: number | null };
type CameraSource = { id: string; name: string; label: string };
type CaptureMode = 'display' | 'region';
type CaptureDisplay = { id: string; label: string; primary: boolean; scaleFactor: number; bounds: { x: number; y: number; width: number; height: number }; previewSourceId?: string | null };
type CaptureRegion = { mode: 'region'; x: number; y: number; width: number; height: number; absoluteX?: number; absoluteY?: number; displayId?: string | null; displayLabel?: string | null };
type RecordingPreflightOptions = { recordMic: boolean; recordSystemAudio: boolean; recordCamera: boolean; micSource?: string | null; systemAudioSource?: string | null; cameraDevicePath?: string | null; captureMode: CaptureMode; captureRegion?: CaptureRegion | null };
type RecordingPreflightCheck = { id: string; label: string; severity: 'ok' | 'warn' | 'critical'; detail: string };
type RecordingInstallHint = { family: 'apt' | 'dnf' | 'pacman' | null; commands: Array<{ family: string; label: string; command: string }> };
type RecordingPreflightStatus = { status: 'ok' | 'warn' | 'critical'; missingTools?: string[]; installHint?: RecordingInstallHint | null; checkedAt: string; recordingsDir: string; display?: { x?: number; y?: number; width?: number; height?: number }; capture: { mode: CaptureMode; width: number; height: number; fps: number }; disk?: { freeBytes: number | null; severity: RecordingPreflightCheck['severity']; detail: string }; checks: RecordingPreflightCheck[] };
type InspectorGroupId = 'canvas' | 'recording' | 'screen' | 'zoom' | 'cursor' | 'camera' | 'export' | 'diagnostics';
type InspectorSelection = { group: InspectorGroupId; label: string; detail?: string; markerId?: string };
type TrimInfo = { startFrame: number; endFrame: number; startSec: number; endSec: number; durationSec: number; isTrimmed: boolean };
type CutRange = { id: string; startFrame: number; endFrame: number };

type RecordingStatus =
  | { state: 'idle'; canceled?: boolean }
  | { state: 'recording'; startedAt: string; rawPath: string; outputPath: string; paused?: boolean; recordedDurationMs?: number; segmentCount?: number; pauseStartedAt?: string | null; micSource?: string | null; micGainPercent?: number; systemAudioSource?: string | null; systemAudioGainPercent?: number; cameraDevicePath?: string | null; cameraError?: string | null }
  | {
      state: 'saved';
      startedAt: string;
      stoppedAt: string;
      rawPath: string;
      outputPath: string;
      cameraError?: string | null;
      diagnosticsPath?: string | null;
      project?: ProjectState;
    };
type RecordingActionPhase = 'starting' | 'stopping' | 'pausing' | 'resuming' | 'restarting' | 'canceling' | null;

const DEFAULT_RECORDING_BACKGROUND = createDefaultRecordingBackgroundStyle();
const DEFAULT_CAMERA_PRESENTATION = createDefaultCameraPresentation();
const DEFAULT_CURSOR_PRESENTATION = createDefaultCursorPresentation();
const CURSOR_STYLE_OPTIONS: ReadonlyArray<{ value: CursorStyle; label: string }> = [
  { value: 'subtle', label: 'Subtle' },
  { value: 'default', label: 'Default' },
  { value: 'spotlight', label: 'Spotlight' },
];
const CURSOR_CLICK_EFFECT_OPTIONS: ReadonlyArray<{ value: ClickEffect; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'ripple', label: 'Ripple' },
  { value: 'ring', label: 'Ring' },
];
const PRE_RECORD_PREFS_KEY = 'rough-cut.preRecordPreferences.v1';
const CAMERA_POSITION_OPTIONS: ReadonlyArray<{ value: CameraPosition; label: string }> = [
  { value: 'corner-br', label: 'Bottom right' },
  { value: 'corner-bl', label: 'Bottom left' },
  { value: 'corner-tr', label: 'Top right' },
  { value: 'corner-tl', label: 'Top left' },
  { value: 'center', label: 'Center' },
];
type CameraFrameAspectRatio = 'free' | CameraAspectRatio;
const CAMERA_FRAME_ASPECT_OPTIONS: ReadonlyArray<{ value: CameraFrameAspectRatio; label: string }> = [
  { value: 'free', label: 'Free' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
];
const CAMERA_CROP_ASPECT_OPTIONS: ReadonlyArray<{ value: CropAspectRatio; label: string }> = [
  { value: 'free', label: 'Free' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
];
const DEFAULT_INSPECTOR_SELECTION: InspectorSelection = {
  group: 'canvas',
  label: 'Project canvas',
  detail: 'Project-level presentation controls are active.',
};
const DEFAULT_RECORDED_GAIN_PERCENT = 100;

type PreRecordPreferences = {
  recordMic: boolean;
  recordSystemAudio: boolean;
  recordCamera: boolean;
  micSource: string | null;
  micGainPercent: number;
  systemAudioSource: string | null;
  systemAudioGainPercent: number;
  cameraSource: string | null;
  captureMode: CaptureMode | null;
  captureDisplayId: string | null;
  captureRegion: CaptureRegion | null;
};

function readPreRecordPreferences(): PreRecordPreferences {
  const fallback: PreRecordPreferences = {
    recordMic: false, recordSystemAudio: false, recordCamera: false,
    micSource: null, systemAudioSource: null, cameraSource: null,
    micGainPercent: DEFAULT_RECORDED_GAIN_PERCENT,
    systemAudioGainPercent: DEFAULT_RECORDED_GAIN_PERCENT,
    captureMode: null, captureDisplayId: null, captureRegion: null,
  };
  try {
    const raw = window.localStorage.getItem(PRE_RECORD_PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PreRecordPreferences>;
    // CaptureMode is a string union; defensively accept only known values.
    const captureMode: CaptureMode | null = parsed.captureMode === 'display' || parsed.captureMode === 'region' ? parsed.captureMode : null;
    // CaptureRegion needs a full shape; reject partial/corrupt blobs.
    const region = parsed.captureRegion;
    const captureRegion: CaptureRegion | null = region && typeof region === 'object'
      && region.mode === 'region'
      && Number.isFinite(region.x) && Number.isFinite(region.y)
      && Number.isFinite(region.width) && Number.isFinite(region.height)
      && region.width > 0 && region.height > 0
      ? { mode: 'region', x: region.x, y: region.y, width: region.width, height: region.height }
      : null;
    return {
      recordMic: parsed.recordMic === true,
      recordSystemAudio: parsed.recordSystemAudio === true,
      recordCamera: parsed.recordCamera === true,
      micSource: typeof parsed.micSource === 'string' ? parsed.micSource : null,
      micGainPercent: normalizeAudioGainPercent(parsed.micGainPercent),
      systemAudioSource: typeof parsed.systemAudioSource === 'string' ? parsed.systemAudioSource : null,
      systemAudioGainPercent: normalizeAudioGainPercent(parsed.systemAudioGainPercent),
      cameraSource: typeof parsed.cameraSource === 'string' ? parsed.cameraSource : null,
      captureMode,
      captureDisplayId: typeof parsed.captureDisplayId === 'string' ? parsed.captureDisplayId : null,
      captureRegion,
    };
  } catch {
    return fallback;
  }
}

function writePreRecordPreferences(preferences: PreRecordPreferences) {
  try {
    window.localStorage.setItem(PRE_RECORD_PREFS_KEY, JSON.stringify(preferences));
  } catch {
    // Preferences are a convenience; recording must not depend on storage availability.
  }
}

// Shared rename-in-flight flag. App() flips it; module-scope
// `saveProjectGuarded` reads it. Lives at module scope because save call
// sites in helper components (ProjectPreview, ZoomMarkerPanel, etc.) are
// outside App's closure but still need to honor the same gate.
const renameInFlight = { current: false };

// The open project's file was changed outside Rough Cut (an agent's edit) and
// this edit would save over it. Main refuses that save; App asks the user
// whether to load the outside version or keep theirs. The edit stays on screen
// meanwhile, so nothing is lost either way.
const diskConflict: { current: ProjectState | null; notify: ((project: ProjectState) => void) | null } = { current: null, notify: null };

function isDiskConflict(err: unknown) {
  return String((err as { message?: string })?.message ?? err).includes('PROJECT_CHANGED_ON_DISK');
}

async function saveProjectGuarded(payload: { path: string; document: ProjectState['document'] }): Promise<ProjectState> {
  if (renameInFlight.current) {
    // Synthetic ProjectState matching the input; the disk save is skipped
    // for the ~200ms rename window. Caller's setProject(saved) stays
    // coherent because path + document round-trip unchanged.
    return { path: payload.path, document: payload.document, recording: null, mediaUrl: null };
  }
  try {
    return await window.roughCut.saveProject(payload);
  } catch (err) {
    if (!isDiskConflict(err)) throw err;
    const unsaved = { ...(diskConflict.current ?? { recording: null, mediaUrl: null }), path: payload.path, document: payload.document } as ProjectState;
    diskConflict.notify?.(unsaved);
    return unsaved;
  }
}

function App() {
  const [selfCheckOpen, setSelfCheckOpen] = React.useState(false);
  React.useEffect(() => {
    const remove = window.roughCut.onSupportOpen?.(() => setSelfCheckOpen(true));
    // First launch explains the check; permissions are requested only after an explicit click.
    let active = true;
    void window.roughCut.supportStatus?.().then(status => {
      if (active && status.platform === 'darwin' && !status.selfCheck?.length) setSelfCheckOpen(true);
    }).catch(() => {});
    return () => { active = false; remove?.(); };
  }, []);
  return <><RoughCutApp />{selfCheckOpen ? <MacSelfCheck onClose={() => setSelfCheckOpen(false)} /> : null}</>;
}

function RoughCutApp() {
  const searchParams = new URLSearchParams(window.location.search);
  const isRecorderMode = searchParams.get('mode') === 'recorder';
  const requestedProjectPath = searchParams.get('projectPath');
  const experimentalHeadlessExportUi = searchParams.get('experimentalHeadlessExportUi') === '1';
  const requestedAppView = searchParams.get('view');
  // Initial app view: honor ?view= override from the main process. Used when
  // a project is opened from disk (jumps straight to editor) and by smoke
  // harnesses that need the editor surface mounted at boot. Falls back to
  // the registry default (Projects gallery) for a plain launch.
  const initialAppView: AppViewId = resolveRequestedAppView(requestedAppView) ?? DEFAULT_APP_VIEW_ID;
  const initialPreRecordPreferences = React.useMemo(readPreRecordPreferences, []);
  // Version is fetched for diagnostics / about-dialog use; the dev label is
  // no longer rendered in chrome. Kept stateful so future surfaces can show it.
  const [, setVersion] = React.useState<string>('loading');
  // Rename guard: while a project rename is in flight, autosave and explicit
  // saves are suppressed (via module-scope `renameInFlight` + `saveProjectGuarded`)
  // to prevent the "autosave resurrects the old path" race. The autosave
  // interval reads `renameInFlight.current` at each tick, so the flag flip
  // takes effect without needing to re-run any useEffect.
  const setRenameInFlight = React.useCallback((flag: boolean) => {
    renameInFlight.current = flag;
  }, []);
  const [recording, setRecording] = React.useState<RecordingStatus>({ state: 'idle' });
  const [recordingActionPhase, setRecordingActionPhase] = React.useState<RecordingActionPhase>(null);
  const [project, setProject] = React.useState<ProjectState | null>(null);
  const [projectVersion, setProjectVersion] = React.useState(0);
  const [exportProgress, setExportProgress] = React.useState<ExportProgress | null>(null);
  const [exportResult, setExportResult] = React.useState<ExportResult | null>(null);
  const [exportMode, setExportMode] = React.useState<ExportMode>('raw');
  const [exportScope, setExportScope] = React.useState<ExportScope>('timeline');
  const [micSources, setMicSources] = React.useState<MicSource[]>([]);
  const [systemAudioSources, setSystemAudioSources] = React.useState<AudioSource[]>([]);
  const [cameraSources, setCameraSources] = React.useState<CameraSource[]>([]);
  const [captureDisplays, setCaptureDisplays] = React.useState<CaptureDisplay[]>([]);
  const [selectedCaptureDisplayId, setSelectedCaptureDisplayId] = React.useState<string | null>(null);
  const [screenPickerOpen, setScreenPickerOpen] = React.useState(false);
  const [recordMic, setRecordMic] = React.useState(initialPreRecordPreferences.recordMic);
  const [recordSystemAudio, setRecordSystemAudio] = React.useState(initialPreRecordPreferences.recordSystemAudio);
  const [recordCamera, setRecordCamera] = React.useState(initialPreRecordPreferences.recordCamera);
  const [selectedMicSource, setSelectedMicSource] = React.useState<string>(initialPreRecordPreferences.micSource ?? '');
  const [selectedSystemAudioSource, setSelectedSystemAudioSource] = React.useState<string>(initialPreRecordPreferences.systemAudioSource ?? '');
  const [micGainPercent, setMicGainPercent] = React.useState<number>(initialPreRecordPreferences.micGainPercent);
  const [systemAudioGainPercent, setSystemAudioGainPercent] = React.useState<number>(initialPreRecordPreferences.systemAudioGainPercent);
  const [selectedCameraSource, setSelectedCameraSource] = React.useState<string>(initialPreRecordPreferences.cameraSource ?? '');
  const [captureMode, setCaptureMode] = React.useState<CaptureMode>(initialPreRecordPreferences.captureMode ?? 'display');
  const [captureRegion, setCaptureRegion] = React.useState<CaptureRegion>(initialPreRecordPreferences.captureRegion ?? { mode: 'region', x: 0, y: 0, width: 1280, height: 720 });
  const [recordingActionPending, setRecordingActionPending] = React.useState(false);
  const [preRecordPanelOpen, setPreRecordPanelOpen] = React.useState(() => isRecorderMode);
  const [setupBoardOpen, setSetupBoardOpen] = React.useState(true);
  const [inspectorOpen, setInspectorOpen] = React.useState(false);
  const [activeAppView, setActiveAppView] = React.useState<AppViewId>(initialAppView);
  const preRecordSetupVisible = isRecorderMode ? preRecordPanelOpen : activeAppView === 'recording';
  const [activeTool, setActiveTool] = React.useState<ActiveTool>('background');
  const [sharedTimelineTimeSec, setSharedTimelineTimeSec] = React.useState(0);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
  const [editHistory, setEditHistory] = React.useState<EditHistory<ProjectState>>(EMPTY_EDIT_HISTORY);
  const recordingActionPendingRef = React.useRef(false);
  const [elapsedMs, setElapsedMs] = React.useState(0);
  const [error, setError] = React.useState<AppError | null>(null);
  const [runtimeLogPath, setRuntimeLogPath] = React.useState<string | null>(null);
  const [preflightStatus, setPreflightStatus] = React.useState<RecordingPreflightStatus | null>(null);
  const [audioPreview, setAudioPreview] = React.useState<AudioPreviewState>({ token: null, state: 'idle', error: null, level: 0, rmsDb: null });
  const audioPreviewTokenRef = React.useRef<string | null>(null);
  const [recordingWarning, setRecordingWarning] = React.useState<string | null>(null);
  const [recoveryState, setRecoveryState] = React.useState<{ available: boolean; marker: RecoveryMarker | null } | null>(null);
  const [recoveryActionPending, setRecoveryActionPending] = React.useState(false);
  const [dismissedCameraFailureForStartedAt, setDismissedCameraFailureForStartedAt] = React.useState<string | null>(null);
  const adoptRecordingStatus = React.useCallback((status: RecordingStatus) => {
    setRecording(status);
    if (status.state === 'saved' && status.project) {
      setProject(status.project);
      setEditHistory(EMPTY_EDIT_HISTORY);
      setExportResult(null);
      // Recording edit is the canonical compositor. The advanced Editor is
      // opt-in via its tab, never the landing surface for an opened project.
      setActiveAppView('editor');
    }
  }, []);

  const refreshCameraSources = React.useCallback(({ disableMissingPreferred = false }: { disableMissingPreferred?: boolean } = {}) => {
    return window.roughCut.getCameraSources()
      .then((sources) => {
        setCameraSources(sources);
        const preferred = initialPreRecordPreferences.cameraSource;
        const nextSource = preferred && sources.some((source) => source.name === preferred) ? preferred : sources[0]?.name || '';
        setSelectedCameraSource((current) => (sources.some((source) => source.name === current) ? current : nextSource));
        if (disableMissingPreferred && initialPreRecordPreferences.recordCamera && !sources.some((source) => source.name === preferred)) setRecordCamera(false);
      })
      .catch(() => setCameraSources([]));
  }, [initialPreRecordPreferences.cameraSource, initialPreRecordPreferences.recordCamera]);

  React.useEffect(() => {
    if (isRecorderMode) return undefined;
    // A take started from the Recording tab hides this window; flipping to the
    // studio profile now would maximize() it, which re-shows it over the screen
    // being recorded (seen 2026-10-07).
    if (recording.state === 'recording') return undefined;
    const profile = activeAppView === 'recording' ? 'recording' : 'studio';
    void window.roughCut.setWindowProfile(profile).catch((err) => {
      console.warn('[renderer:window-profile] failed', err);
    });
    return undefined;
  }, [isRecorderMode, activeAppView, recording.state]);

  React.useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const shell = document.querySelector<HTMLElement>('[data-ui-shell="recording-studio"]');
      void window.roughCut.writePlaybackDebugReport({
        schemaVersion: 1,
        kind: 'packaged-renderer-runtime',
        route: {
          pathname: window.location.pathname,
          search: window.location.search,
          activeAppView,
        },
        host: {
          bundleSignature: document.documentElement.dataset.hostBundleSignature ?? '',
          shellMarker: shell?.dataset.uiShell ?? null,
          shellCount: shell ? 1 : 0,
        },
        visibleSurface: {
          bodyTextSample: document.body.innerText.slice(0, 600),
        },
        project: {
          id: project?.document?.id ?? null,
          path: project?.path ?? null,
          version: projectVersion,
        },
        capturedAt: new Date().toISOString(),
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeAppView, project?.document?.id, project?.path, projectVersion]);

  // Someone else changed the open project's file: show their version at once.
  // If an edit of Noam's clashed with it, ask which one to keep instead.
  const [diskChoice, setDiskChoice] = React.useState<ProjectState | null>(null);
  React.useEffect(() => { diskConflict.current = project; }, [project]);
  React.useEffect(() => {
    diskConflict.notify = (unsaved) => setDiskChoice(unsaved);
    return () => { diskConflict.notify = null; };
  }, []);
  const reloadFromDisk = React.useCallback(async (path: string) => {
    const opened = await window.roughCut.openProjectPath(path);
    if (!opened) return;
    setProject(opened);
    setEditHistory(EMPTY_EDIT_HISTORY);
    setDiskChoice(null);
  }, []);
  React.useEffect(() => window.roughCut.onProjectChangedOnDisk?.((change) => {
    if (!project || change.path !== project.path || diskChoice) return;
    void reloadFromDisk(project.path).catch((err) => console.warn('[disk-reload] failed:', err?.message ?? err));
  }), [project, diskChoice, reloadFromDisk]);
  const keepMine = React.useCallback(async () => {
    if (!diskChoice) return;
    const saved = await window.roughCut.saveProject({ path: diskChoice.path, document: diskChoice.document, force: true });
    setProject(saved);
    setDiskChoice(null);
  }, [diskChoice]);

  React.useEffect(() => window.roughCut.onProjectUpdated((update) => {
    if (!project || update.projectId !== project.document.id) return;
    setProjectVersion(update.projectVersion);
    void window.roughCut.openProjectPath(project.path).then((opened) => {
      if (!opened) return;
      setProject(opened);
      setEditHistory(EMPTY_EDIT_HISTORY);
    });
  }), [project]);

  React.useEffect(() => {
    window.roughCut.getVersion().then(setVersion).catch(() => setVersion('unknown'));
    window.roughCut.getRuntimeLogPath().then(setRuntimeLogPath).catch(() => setRuntimeLogPath(null));
    window.roughCut.getRecordingStatus().then(adoptRecordingStatus).catch(() => undefined);
    window.roughCut.getMicSources()
      .then((sources) => {
        setMicSources(sources);
        const preferred = initialPreRecordPreferences.micSource;
        const nextSource = preferred && sources.some((source) => source.name === preferred) ? preferred : sources[0]?.name || '';
        setSelectedMicSource((current) => (sources.some((source) => source.name === current) ? current : nextSource));
        if (initialPreRecordPreferences.recordMic && !sources.some((source) => source.name === preferred)) setRecordMic(false);
      })
      .catch(() => setMicSources([]));
    window.roughCut.getSystemAudioSources()
      .then((sources) => {
        setSystemAudioSources(sources);
        const preferred = initialPreRecordPreferences.systemAudioSource;
        const nextSource = preferred && sources.some((source) => source.name === preferred) ? preferred : sources[0]?.name || '';
        setSelectedSystemAudioSource((current) => (sources.some((source) => source.name === current) ? current : nextSource));
        if (initialPreRecordPreferences.recordSystemAudio && !sources.some((source) => source.name === preferred)) setRecordSystemAudio(false);
      })
      .catch(() => setSystemAudioSources([]));
    void refreshCameraSources({ disableMissingPreferred: true });
    window.roughCut.getDisplays()
      .then((displays) => {
        setCaptureDisplays(displays);
        // Restore previously-selected display if it's still attached, otherwise
        // fall back to primary, then first available.
        const preferred = initialPreRecordPreferences.captureDisplayId;
        setSelectedCaptureDisplayId((current) => {
          if (current) return current;
          if (preferred && displays.some((display) => display.id === preferred)) return preferred;
          return displays.find((display) => display.primary)?.id ?? displays[0]?.id ?? null;
        });
      })
      .catch(() => setCaptureDisplays([]));
    window.roughCut.getRecoveryState()
      .then((state) => setRecoveryState({ available: Boolean(state?.available), marker: state?.marker ?? null }))
      .catch(() => setRecoveryState(null));
    return window.roughCut.onExportProgress(setExportProgress);
  }, [adoptRecordingStatus, refreshCameraSources]);

  React.useEffect(() => {
    if (!preRecordSetupVisible || recording.state === 'recording') return undefined;
    void refreshCameraSources();
    const handleFocus = () => {
      void refreshCameraSources();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [preRecordSetupVisible, recording.state, refreshCameraSources]);

  const handleRecover = React.useCallback(async () => {
    if (recoveryActionPending) return;
    setRecoveryActionPending(true);
    setError(null);
    try {
      const result = await window.roughCut.recoverLastRecording();
      setRecoveryState({ available: false, marker: null });
      if (result?.project) {
          setProject(result.project);
          setEditHistory(EMPTY_EDIT_HISTORY);
          setExportResult(null);
        if (Array.isArray(result.remuxWarnings) && result.remuxWarnings.length > 0) {
          setError(appError('recovery', `Recovered project has warnings: ${result.remuxWarnings.map((w) => w.message).join(' / ')}`));
        }
      }
    } catch (err) {
      setError(appError('recovery', err, 'Recovery failed.'));
    } finally {
      setRecoveryActionPending(false);
    }
  }, [recoveryActionPending]);

  const handleDismissRecovery = React.useCallback(async () => {
    if (recoveryActionPending) return;
    setRecoveryActionPending(true);
    try {
      await window.roughCut.dismissRecovery({ deleteFiles: true });
      setRecoveryState({ available: false, marker: null });
    } catch (err) {
      setError(appError('recovery', err, 'Could not dismiss recovery.'));
    } finally {
      setRecoveryActionPending(false);
    }
  }, [recoveryActionPending]);

  // Periodic autosave for the open project. Uses the IPC PROJECT_SAVE path
  // which goes through the atomic write from TASK-085, so a kill mid-save
  // can't corrupt the .roughcut file. Skips ticking when a rename is in
  // flight — saving with the stale path would resurrect the old file after
  // the rename moves it.
  React.useEffect(() => {
    if (!project) return undefined;
    const id = window.setInterval(() => {
      if (renameInFlight.current) return;
      window.roughCut.saveProject({ path: project.path, document: project.document })
        .catch((err) => { if (!isDiskConflict(err)) console.warn('[autosave] failed:', err?.message ?? err); });
    }, 60_000);
    return () => window.clearInterval(id);
  }, [project]);

  React.useEffect(() => {
    writePreRecordPreferences({
      recordMic,
      recordSystemAudio,
      recordCamera,
      micSource: selectedMicSource || null,
      micGainPercent,
      systemAudioSource: selectedSystemAudioSource || null,
      systemAudioGainPercent,
      cameraSource: selectedCameraSource || null,
      captureMode,
      captureDisplayId: selectedCaptureDisplayId,
      captureRegion: captureMode === 'region' ? captureRegion : null,
    });
  }, [recordMic, recordSystemAudio, recordCamera, selectedMicSource, micGainPercent, selectedSystemAudioSource, systemAudioGainPercent, selectedCameraSource, captureMode, selectedCaptureDisplayId, captureRegion]);

  async function stopAudioPreview() {
    const token = audioPreviewTokenRef.current;
    audioPreviewTokenRef.current = null;
    setAudioPreview({ token: null, state: 'idle', error: null, level: 0, rmsDb: null });
    if (token) {
      try {
        await window.roughCut.stopAudioPreview(token);
      } catch (err) {
      console.warn('[renderer:audio-level] stop failed', err);
      }
    }
  }

  async function startMicLevelPreview(micSource: string) {
    if (audioPreview.state === 'starting') return;
    setAudioPreview({ token: null, state: 'starting', error: null, level: 0, rmsDb: null });
    try {
      const started = await window.roughCut.startAudioPreview({
        micSource,
        micGainPercent,
      });
      audioPreviewTokenRef.current = started.token;
      setAudioPreview({ token: started.token, state: 'monitoring', error: null, level: 0, rmsDb: null });
    } catch (err) {
      audioPreviewTokenRef.current = null;
      setAudioPreview({ token: null, state: 'error', error: err instanceof Error ? err.message : 'Mic activity unavailable.', level: 0, rmsDb: null });
    }
  }

  React.useEffect(() => window.roughCut.onAudioPreviewLevel((level) => {
    if (level.token !== audioPreviewTokenRef.current) return;
    setAudioPreview((current) => {
      if (current.token !== level.token || current.state !== 'monitoring') return current;
      return {
        ...current,
        level: Math.max(0, Math.min(1, Number(level.level) || 0)),
        rmsDb: typeof level.rmsDb === 'number' ? level.rmsDb : null,
      };
    });
  }), []);

  React.useEffect(() => {
    if (!preRecordSetupVisible || recording.state === 'recording' || !recordMic || !selectedMicSource) {
      void stopAudioPreview();
      return undefined;
    }
    let cancelled = false;
    void stopAudioPreview().then(() => {
      if (!cancelled) void startMicLevelPreview(selectedMicSource);
    });
    return () => {
      cancelled = true;
      void stopAudioPreview();
    };
  }, [preRecordSetupVisible, recording.state, recordMic, selectedMicSource, micGainPercent]);

  React.useEffect(() => {
    if (recording.state !== 'recording') return undefined;
    void stopAudioPreview();
    return undefined;
  }, [recording.state]);

  React.useEffect(() => () => {
    const token = audioPreviewTokenRef.current;
    if (token) void window.roughCut.stopAudioPreview(token);
  }, []);

  // The one place a deep-linked project is opened at boot. There were two of
  // these effects; they raced on the same project and the later one won every
  // disagreement, so the earlier one's view choice never survived.
  React.useEffect(() => {
    if (!requestedProjectPath) return;

    let cancelled = false;
    window.roughCut.openProjectPath(requestedProjectPath)
      .then((opened) => {
        if (cancelled) return;
        if (!opened) {
          setProject(null);
          setEditHistory(EMPTY_EDIT_HISTORY);
          setExportResult(null);
          setActiveAppView('recording');
          setPreRecordPanelOpen(isRecorderMode);
          return;
        }
        setProject(opened);
        setEditHistory(EMPTY_EDIT_HISTORY);
        setExportResult(null);
        // The URL's `view` is a decision, not a suggestion: the main process
        // already defaults a plain project launch to Recording edit, so a view
        // that survived into the URL was asked for on purpose.
        setActiveAppView(resolveProjectOpenAppView(requestedAppView));
      })
      .catch((err) => {
        if (!cancelled) {
          setProject(null);
          setEditHistory(EMPTY_EDIT_HISTORY);
          setExportResult(null);
          setActiveAppView('recording');
          setPreRecordPanelOpen(isRecorderMode);
          setError(appError('project', err, 'Project open failed.'));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestedProjectPath, requestedAppView, isRecorderMode]);

  React.useEffect(() => {
    if (recording.state !== 'recording') {
      setElapsedMs(0);
      return;
    }

    const baseElapsed = Math.max(0, recording.recordedDurationMs ?? 0);
    const started = recording.paused ? null : Date.now();
    const update = () => setElapsedMs(recording.paused || !started ? baseElapsed : Math.max(0, baseElapsed + Date.now() - started));
    update();
    const id = window.setInterval(update, 250);
    return () => window.clearInterval(id);
  }, [recording.state, recording.state === 'recording' ? recording.paused : null, recording.state === 'recording' ? recording.recordedDurationMs : null]);

  React.useEffect(() => {
    if (recording.state !== 'recording') return;
    let cancelled = false;
    const pollStatus = () => {
      window.roughCut.getRecordingStatus()
        .then((status) => {
          if (cancelled) return;
          if (status.state !== 'recording') {
            adoptRecordingStatus(status);
            return;
          }
          if (status.cameraError !== recording.cameraError || status.paused !== recording.paused || status.recordedDurationMs !== recording.recordedDurationMs) adoptRecordingStatus(status);
        })
        .catch(() => undefined);
    };
    pollStatus();
    const id = window.setInterval(pollStatus, 1000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [recording, adoptRecordingStatus]);

  React.useEffect(() => {
    const blurFocusedRangeBeforeWheel = () => {
      const active = window.document.activeElement;
      if (active instanceof HTMLInputElement && active.type === 'range') active.blur();
    };
    window.addEventListener('wheel', blurFocusedRangeBeforeWheel, { capture: true });
    return () => window.removeEventListener('wheel', blurFocusedRangeBeforeWheel, { capture: true });
  }, []);

  React.useEffect(() => {
    if (project?.recording?.camera) setExportMode('styled');
  }, [project?.recording?.camera]);

  // Reopening a project (or refreshing the app) puts the playhead back exactly where it was.
  React.useEffect(() => {
    setSharedTimelineTimeSec(project?.path ? readSavedPlayhead(project.path) : 0);
  }, [project?.path]);

  const playheadSaveRef = React.useRef<{ path: string | null; sec: number; timer: number | null }>({ path: null, sec: 0, timer: null });
  React.useEffect(() => {
    const flush = () => {
      const pending = playheadSaveRef.current;
      if (pending.timer !== null) { window.clearTimeout(pending.timer); pending.timer = null; }
      if (pending.path) writeSavedPlayhead(pending.path, pending.sec);
    };
    window.addEventListener('beforeunload', flush);
    return () => { window.removeEventListener('beforeunload', flush); flush(); };
  }, []);

  React.useEffect(() => {
    if (recording.state === 'recording') setPreRecordPanelOpen(false);
  }, [recording.state]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableShortcutTarget(event.target)) return;
      if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setShortcutsOpen(true);
      } else if (event.key === 'Escape') {
        setShortcutsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  React.useEffect(() => {
    if (!preRecordSetupVisible || recording.state === 'recording') return;
    let cancelled = false;
    const options = buildPreflightOptions({ recordMic, recordSystemAudio, recordCamera, selectedMicSource, selectedSystemAudioSource, selectedCameraSource, captureMode, captureRegion: captureMode === 'region' ? captureRegion : wholeDisplayCaptureRegion(captureDisplays.find((display) => display.id === selectedCaptureDisplayId)) ?? captureRegion });
    window.roughCut.getRecordingPreflightStatus(options)
      .then((status) => {
        if (!cancelled) setPreflightStatus(status);
      })
      .catch(() => {
        if (!cancelled) setPreflightStatus(null);
      });
    return () => {
      cancelled = true;
    };
  }, [preRecordSetupVisible, recording.state, recordMic, recordSystemAudio, recordCamera, selectedMicSource, selectedSystemAudioSource, selectedCameraSource, captureMode, captureRegion, captureDisplays, selectedCaptureDisplayId]);

  const sharedTimelineFps = project?.recording?.fps && project.recording.fps > 0 ? project.recording.fps : 30;
  const sharedTimelineDurationSec = project
    ? Math.max(0, (project.document.composition?.duration ?? 0) / sharedTimelineFps)
    : 0;
  const clampedSharedTimelineTimeSec = Math.max(0, Math.min(sharedTimelineDurationSec, sharedTimelineTimeSec));
  const projectPathForPlayhead = project?.path ?? null;
  const updateSharedTimelineTimeSec = React.useCallback((nextTimeSec: number) => {
    const clamped = Math.max(0, Math.min(sharedTimelineDurationSec, nextTimeSec));
    setSharedTimelineTimeSec(clamped);
    const pending = playheadSaveRef.current;
    pending.path = projectPathForPlayhead;
    pending.sec = clamped;
    if (pending.timer === null) {
      pending.timer = window.setTimeout(() => {
        pending.timer = null;
        if (pending.path) writeSavedPlayhead(pending.path, pending.sec);
      }, 400);
    }
  }, [sharedTimelineDurationSec, projectPathForPlayhead]);

  async function toggleRecording() {
    if (recordingActionPendingRef.current) {
      console.warn('[renderer:recording] ignored duplicate recording action while previous action is pending');
      return;
    }
    recordingActionPendingRef.current = true;
    setRecordingActionPending(true);
    setRecordingActionPhase(recording.state === 'recording' ? 'stopping' : 'starting');
    setError(null);
    setRecordingWarning(null);
    try {
      if (recording.state === 'recording') {
        console.info('[renderer:recording] stop requested');
        const stopped = await window.roughCut.stopRecording();
        console.info(`[renderer:recording] stop completed ${JSON.stringify(summarizeRecordingStatus(stopped))}`);
        adoptRecordingStatus(stopped);
        if (stopped.state === 'saved' && stopped.project) {
          if (isRecorderMode) {
            window.setTimeout(() => {
              void window.roughCut.openEditor(stopped.project?.path ?? null);
            }, 1000);
          }
        } else if (stopped.state === 'saved') {
          console.warn('[renderer:recording] saved recording did not include a project payload', stopped);
        }
      } else {
        const micSource = recordMic ? selectedMicSource || null : null;
        const systemAudioSource = recordSystemAudio ? selectedSystemAudioSource || null : null;
        let cameraDevicePath = recordCamera ? selectedCameraSource || null : null;
        if (recordCamera && !cameraDevicePath) {
          setRecordCamera(false);
          setRecordingWarning('Camera was enabled but no camera source was selected, so this take is recording screen-only.');
          cameraDevicePath = null;
        }
        const region = captureMode === 'region'
          ? captureRegion
          : wholeDisplayCaptureRegion(captureDisplays.find((display) => display.id === selectedCaptureDisplayId));
        await stopAudioPreview();
        setPreRecordPanelOpen(false);
        // The preview is main-process ffmpeg, not getUserMedia; unmount stops it
        // predictably before the recording ffmpeg opens the same V4L2 device.
        await new Promise((resolve) => window.setTimeout(resolve, recordCamera ? 250 : 100));
        console.info(`[renderer:recording] start requested ${JSON.stringify({
          hasMic: Boolean(micSource),
          micGainPercent: micSource ? micGainPercent : 100,
          hasSystemAudio: Boolean(systemAudioSource),
          systemAudioGainPercent: systemAudioSource ? systemAudioGainPercent : 100,
          cameraDevicePath,
          captureMode,
          region,
        })}`);
        adoptRecordingStatus(await window.roughCut.startRecording({
          micSource,
          micGainPercent: micSource ? micGainPercent : 100,
          systemAudioSource,
          systemAudioGainPercent: systemAudioSource ? systemAudioGainPercent : 100,
          cameraDevicePath,
          captureRegion: region,
          hideWindowDuringRecording: true,
        }));
      }
    } catch (err) {
      console.error('[renderer:recording] recording action failed', err);
      setError(appError('recording', err, 'Recording failed.'));
      if (recording.state !== 'recording') setPreRecordPanelOpen(isRecorderMode);
    } finally {
      recordingActionPendingRef.current = false;
      setRecordingActionPending(false);
      setRecordingActionPhase(null);
    }
  }

  function handlePrimaryRecordAction() {
    if (recording.state === 'recording') {
      void toggleRecording();
      return;
    }
    if (isRecorderMode) {
      setPreRecordPanelOpen(true);
      return;
    }
    if (activeAppView === 'recording') {
      void toggleRecording();
      return;
    }
    setActiveAppView('recording');
  }

  async function togglePauseRecording() {
    if (recordingActionPendingRef.current || recording.state !== 'recording') return;
    recordingActionPendingRef.current = true;
    setRecordingActionPending(true);
    setRecordingActionPhase(recording.paused ? 'resuming' : 'pausing');
    setError(null);
    try {
      const next = recording.paused
        ? await window.roughCut.resumeRecording()
        : await window.roughCut.pauseRecording();
      adoptRecordingStatus(next);
    } catch (err) {
      console.error('[renderer:recording] pause/resume failed', err);
      setError(appError('recording', err, recording.paused ? 'Resume recording failed.' : 'Pause recording failed.'));
    } finally {
      recordingActionPendingRef.current = false;
      setRecordingActionPending(false);
      setRecordingActionPhase(null);
    }
  }

  async function restartRecording() {
    if (recordingActionPendingRef.current || recording.state !== 'recording') return;
    recordingActionPendingRef.current = true;
    setRecordingActionPending(true);
    setRecordingActionPhase('restarting');
    setError(null);
    try {
      console.info('[renderer:recording] restart requested');
      const restarted = await window.roughCut.restartRecording(buildCurrentRecordingOptions({ hideWindowDuringRecording: true }));
      console.info(`[renderer:recording] restart completed ${JSON.stringify(summarizeRecordingStatus(restarted))}`);
      adoptRecordingStatus(restarted);
      setProject(null);
      setEditHistory(EMPTY_EDIT_HISTORY);
      setExportResult(null);
      setDismissedCameraFailureForStartedAt(null);
    } catch (err) {
      console.error('[renderer:recording] restart failed', err);
      setError(appError('recording', err, 'Restart recording failed.'));
    } finally {
      recordingActionPendingRef.current = false;
      setRecordingActionPending(false);
      setRecordingActionPhase(null);
    }
  }

  function buildCurrentRecordingOptions({ hideWindowDuringRecording = false } = {}): { micSource: string | null; micGainPercent: number; systemAudioSource: string | null; systemAudioGainPercent: number; cameraDevicePath: string | null; captureRegion: CaptureRegion | null; hideWindowDuringRecording: boolean } {
    const micSource = recordMic ? selectedMicSource || null : null;
    const systemAudioSource = recordSystemAudio ? selectedSystemAudioSource || null : null;
    const cameraDevicePath = recordCamera ? selectedCameraSource || null : null;
    const region = captureMode === 'region'
      ? captureRegion
      : wholeDisplayCaptureRegion(captureDisplays.find((display) => display.id === selectedCaptureDisplayId));
    return {
      micSource,
      micGainPercent: micSource ? micGainPercent : 100,
      systemAudioSource,
      systemAudioGainPercent: systemAudioSource ? systemAudioGainPercent : 100,
      cameraDevicePath,
      captureRegion: region,
      hideWindowDuringRecording,
    };
  }

  async function selectScreenRegion(displayId = selectedCaptureDisplayId) {
    if (recordingActionPendingRef.current) return;
    if (!displayId) {
      setScreenPickerOpen(true);
      return;
    }
    setError(null);
    try {
      const selectedRegion = await window.roughCut.selectCaptureRegion({ displayId, initialRegion: captureRegion });
      if (!selectedRegion) {
        setScreenPickerOpen(true);
        return;
      }
      setCaptureRegion(selectedRegion);
      setSelectedCaptureDisplayId(selectedRegion.displayId ?? displayId);
      setCaptureMode('region');
      setScreenPickerOpen(false);
    } catch (err) {
      console.error('[renderer:recording] region selection failed', err);
      setError(appError('region', err, 'Region selection failed.'));
    }
  }

  async function cancelRecording() {
    if (recordingActionPendingRef.current || recording.state !== 'recording') return;
    recordingActionPendingRef.current = true;
    setRecordingActionPending(true);
    setRecordingActionPhase('canceling');
    setError(null);
    try {
      console.info('[renderer:recording] cancel requested');
      const canceled = await window.roughCut.cancelRecording();
      console.info(`[renderer:recording] cancel completed ${JSON.stringify(summarizeRecordingStatus(canceled))}`);
      adoptRecordingStatus(canceled);
      setProject(null);
      setEditHistory(EMPTY_EDIT_HISTORY);
      setExportResult(null);
      setPreRecordPanelOpen(isRecorderMode);
    } catch (err) {
      console.error('[renderer:recording] cancel failed', err);
      setError(appError('recording', err, 'Cancel recording failed.'));
    } finally {
      recordingActionPendingRef.current = false;
      setRecordingActionPending(false);
      setRecordingActionPhase(null);
    }
  }

  async function stopAndRetryWithCameraOff() {
    if (recording.state !== 'recording') return;
    await cancelRecording();
    setRecordCamera(false);
    setDismissedCameraFailureForStartedAt(null);
    setPreRecordPanelOpen(true);
  }

  function openEditorFromRecorder() {
    if (isRecorderMode) {
      void window.roughCut.openEditor(null);
      return;
    }
    setActiveAppView('editor');
    setPreRecordPanelOpen(false);
  }

  function openProjectState(opened: ProjectState) {
    setProject(opened);
    setEditHistory(EMPTY_EDIT_HISTORY);
    setExportResult(null);
    setActiveAppView('editor');
  }

  async function openProject() {
    setError(null);
    try {
      const opened = await window.roughCut.openProject();
      if (opened) {
        openProjectState(opened);
      }
    } catch (err) {
      setError(appError('project', err, 'Project open failed.'));
    }
  }

  async function openProjectByPath(path: string) {
    setError(null);
    try {
      const opened = await window.roughCut.openProjectPath(path);
      if (opened) {
        openProjectState(opened);
      }
    } catch (err) {
      setError(appError('project', err, 'Project open failed.'));
    }
  }

  async function createBlankProject(payload: { name?: string; aspectRatio?: ProjectAspectRatio } | null = null) {
    setError(null);
    try {
      const created = await window.roughCut.createBlankProject(payload);
      openProjectState(created);
      return created;
    } catch (err) {
      setError(appError('project', err, 'Blank project creation failed.'));
      throw err;
    }
  }

  async function exportProjectWithMode(mode: ExportMode = exportMode, documentOverride: ProjectState['document'] | null = null) {
    if (!project) return;
    setError(null);
    setExportResult(null);
    setExportProgress({ phase: 'picking', progress: 0 });
    try {
      const outputPath = await window.roughCut.pickExportOutputPath(project.document.name);
      if (!outputPath) {
        setExportProgress(null);
        return;
      }
      setExportMode(mode);
    const result = await window.roughCut.exportProject({
      document: documentOverride ?? project.document,
      projectPath: project.path,
      outputPath,
      mode,
      exportScope,
    });
      if (result.cancelled) {
        setExportProgress(null);
        return;
      }
      setExportResult(result);
      setExportProgress(null);
    } catch (err) {
      setExportProgress(null);
      setError(appError('export', err, 'Export failed.'));
    }
  }

  async function cancelExport() {
    setError(null);
    try {
      const result = await window.roughCut.cancelExport();
      if (!result.cancelled) {
        setExportProgress(null);
        return;
      }
      setExportProgress((current) => current ? { phase: 'cancelling', progress: current.progress } : null);
    } catch (err) {
      setError(appError('export', err, 'Export cancel failed.'));
    }
  }

  async function openPath(path?: string | null) {
    if (!path) return;
    setError(null);
    try {
      const result = await window.roughCut.openPath(path);
      if (result) setError(appError('shell', result));
    } catch (err) {
      setError(appError('shell', err, 'Open path failed.'));
    }
  }

  async function showItemInFolder(path?: string | null) {
    if (!path) return;
    setError(null);
    try {
      await window.roughCut.showItemInFolder(path);
    } catch (err) {
      setError(appError('shell', err, 'Open folder failed.'));
    }
  }

  const failureDiagnosticsPath = recording.state === 'saved' && recording.diagnosticsPath ? recording.diagnosticsPath : runtimeLogPath;

  function retryLastFailedAction() {
    if (!error) return;
    if (error.source === 'export') {
      void exportProjectWithMode(exportMode);
      return;
    }
    if (error.source === 'project') {
      void openProject();
      return;
    }
    if (error.source === 'recording' || error.source === 'region') {
      setError(null);
      if (isRecorderMode) setPreRecordPanelOpen(true);
      else setActiveAppView('recording');
    }
  }

  async function copyFailureDiagnosticsPath() {
    if (!failureDiagnosticsPath) return;
    try {
      await navigator.clipboard.writeText(failureDiagnosticsPath);
    } catch (err) {
      setError(appError('shell', err, 'Could not copy diagnostics path.'));
    }
  }

  function startRetake() {
    if (isRecorderMode) setPreRecordPanelOpen(true);
    else setActiveAppView('recording');
    setRecording({ state: 'idle' });
    setDismissedCameraFailureForStartedAt(null);
    setExportResult(null);
  }

  const activeCameraFailure = recording.state === 'recording' && recording.cameraError && dismissedCameraFailureForStartedAt !== recording.startedAt
    ? { startedAt: recording.startedAt, error: recording.cameraError }
    : null;

  function applyProjectChange(next: ProjectState, options: ProjectChangeOptions = {}) {
    if (options.history && options.previous) {
      setEditHistory((history) => recordEdit(history, options.previous as ProjectState));
    }
    setProject(next);
    if (options.persist) {
      void saveProjectGuarded({
        path: next.path,
        document: next.document,
      })
        .then((saved) => {
          setProject((current) => (current === next ? saved : current));
        })
        .catch((err) => {
          setError(appError('project', err, 'Could not save project edit.'));
        });
    }
  }

  async function restoreProjectSnapshot(next: ProjectState) {
    setProject(next);
    try {
      const saved = await saveProjectGuarded({ path: next.path, document: next.document });
      setProject(saved);
    } catch (err) {
      setError(appError('project', err, 'Could not save undo history change.'));
    }
  }

  function undoProjectEdit() {
    if (!project) return;
    const result = undoEdit(editHistory, project);
    if (!result.snapshot) return;
    setEditHistory(result.history);
    void restoreProjectSnapshot(result.snapshot);
  }

  function redoProjectEdit() {
    if (!project) return;
    const result = redoEdit(editHistory, project);
    if (!result.snapshot) return;
    setEditHistory(result.history);
    void restoreProjectSnapshot(result.snapshot);
  }

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableShortcutTarget(event.target) || !(event.metaKey || event.ctrlKey) || shortcutLetter(event) !== 'z') return;
      event.preventDefault();
      if (event.shiftKey) redoProjectEdit();
      else undoProjectEdit();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, editHistory]);

  if (isRecorderMode) {
    return (
      <main className="recordingLauncherShell">
        {recoveryState?.available && recording.state !== 'recording' ? (
          <RecoveryBanner
            marker={recoveryState.marker}
            actionPending={recoveryActionPending}
            onRecover={handleRecover}
            onDismiss={handleDismissRecovery}
          />
        ) : null}
        {recording.state === 'recording' ? (
          <RecordingLauncherActive
            takeSources={{ mic: recordMic, system: recordSystemAudio, camera: recordCamera }}
            elapsedMs={elapsedMs}
            paused={Boolean(recording.paused)}
            actionPending={recordingActionPending}
            cameraFailure={activeCameraFailure}
            onStop={toggleRecording}
            onPauseResume={togglePauseRecording}
            onRestart={restartRecording}
            onCancel={cancelRecording}
            onRetryWithoutCamera={stopAndRetryWithCameraOff}
            onContinueScreenOnly={() => setDismissedCameraFailureForStartedAt(recording.state === 'recording' ? recording.startedAt : null)}
          />
        ) : (
          <PreRecordPanel
            micSources={micSources}
            systemAudioSources={systemAudioSources}
            cameraSources={cameraSources}
            recordMic={recordMic}
            recordSystemAudio={recordSystemAudio}
            recordCamera={recordCamera}
            selectedMicSource={selectedMicSource}
            selectedSystemAudioSource={selectedSystemAudioSource}
            micGainPercent={micGainPercent}
            systemAudioGainPercent={systemAudioGainPercent}
            selectedCameraSource={selectedCameraSource}
            audioPreview={audioPreview}
            captureMode={captureMode}
            captureRegion={captureRegion}
            captureDisplays={captureDisplays}
            selectedCaptureDisplayId={selectedCaptureDisplayId}
            screenPickerOpen={screenPickerOpen}
            preflightStatus={preflightStatus}
            actionPending={recordingActionPending}
            onClose={openEditorFromRecorder}
            onStart={toggleRecording}
            onRecordMicChange={setRecordMic}
            onRecordSystemAudioChange={setRecordSystemAudio}
            onRecordCameraChange={setRecordCamera}
            onSelectedMicSourceChange={setSelectedMicSource}
            onSelectedSystemAudioSourceChange={setSelectedSystemAudioSource}
            onMicGainPercentChange={setMicGainPercent}
            onSystemAudioGainPercentChange={setSystemAudioGainPercent}
            onSelectedCameraSourceChange={setSelectedCameraSource}
            onCaptureModeChange={setCaptureMode}
            onScreenPickerOpenChange={setScreenPickerOpen}
            onSelectedCaptureDisplayChange={setSelectedCaptureDisplayId}
            onSelectCaptureRegion={selectScreenRegion}
          />
        )}
        <StateBanner recording={recording} elapsedMs={elapsedMs} actionPending={recordingActionPending} actionPhase={recordingActionPhase} error={error} warning={recordingWarning} diagnosticsPath={failureDiagnosticsPath} onRetry={retryLastFailedAction} onOpenDiagnostics={() => void openPath(failureDiagnosticsPath)} onCopyDiagnosticsPath={copyFailureDiagnosticsPath} />
      </main>
    );
  }

  // The Recording tab's live panel already shows state + Stop/Pause/Restart/Cancel;
  // repeating them in the top bar and banner made duplicate, drifting states.
  const liveTakePanelShown = activeAppView === 'recording' && recording.state === 'recording' && !error;
  const recordingViewCompact = activeAppView === 'recording' && recording.state !== 'recording';

  return (
    <main className={`shell ${recordingViewCompact ? 'recordingRoot' : ''}`}>
      {diskChoice ? <DiskChangeDialog onReload={() => reloadFromDisk(diskChoice.path)} onKeepMine={keepMine} /> : null}
      {/* Deliberately unkeyed. Keying this section on the active view remounts
          its entire subtree on every switch — including the persistent editor
          slot below, whose whole purpose is to survive a switch. The per-view
          remount belongs on the content slot, which the slot sits outside of. */}
      <section
        className={`editorShell ${activeAppView === 'recording' && recording.state !== 'recording' ? 'recordingShell' : ''}`}
        data-ui-shell="recording-studio"
        data-active-app-view={activeAppView}
      >
        <header className="topBar" data-ui-region="capture-bar">
          <div className="brandCluster">
            {activeAppView === 'editor' && project ? (
              <button type="button" className="iconButton brandBack" onClick={() => setActiveAppView('projects')} aria-label="Back to projects" title="Back to projects">
                <PhosphorCaretLeft size={18} weight="bold" aria-hidden />
              </button>
            ) : (
              <span className="brandMark" aria-hidden="true" />
            )}
            <div className="brandTitle">
              <h1 title={activeAppView === 'editor' && project ? project.document.name : undefined}>{activeAppView === 'editor' && project ? formatProjectName(project.document.name) : 'Rough Cut'}</h1>
              <p className={`brandStatus ${activeAppView === 'editor' && project && recording.state === 'saved' ? 'isSaved' : ''}`}>
                {activeAppView === 'editor' && project ? (recording.state === 'saved' ? 'Saved' : 'Editing') : 'Studio'}
              </p>
            </div>
          </div>
          <AppViewTabStrip
            activeId={activeAppView}
            onChange={(nextView) => {
              if (nextView === 'editor' && activeAppView !== 'editor') {
                setSetupBoardOpen(true);
                setActiveTool('background');
              }
              setActiveAppView(nextView);
            }}
            editorEnabled={project !== null}
          />
          <div className="topActions">
            <UpdateReadyButton />
            <AboutButton />
            <button type="button" className="iconButton" onClick={undoProjectEdit} disabled={editHistory.undo.length === 0} aria-label="Undo last edit" title="Undo last edit">
              <Icon name="undo" />
            </button>
            <button type="button" className="iconButton" onClick={redoProjectEdit} disabled={editHistory.redo.length === 0} aria-label="Redo last edit" title="Redo last edit">
              <Icon name="redo" />
            </button>
            {liveTakePanelShown ? null : (
            <button
              type="button"
              onClick={handlePrimaryRecordAction}
              className={recording.state === 'recording' ? 'stop primaryAction' : 'primaryAction'}
              disabled={recordingActionPending}
              data-recording-action="primary"
            >
              <Icon name={recording.state === 'recording' ? 'stop' : 'record'} />
              {recordingActionPending ? (recording.state === 'recording' ? 'Stopping...' : 'Starting...') : recording.state === 'recording' ? 'Stop recording' : 'Record'}
            </button>
            )}
            {recording.state === 'recording' && !liveTakePanelShown ? (
              <button type="button" onClick={togglePauseRecording} className="secondary" disabled={recordingActionPending} data-recording-action="pause-resume">
                <Icon name={recording.paused ? 'play' : 'pause'} />
                {recording.paused ? 'Resume' : 'Pause'}
              </button>
            ) : null}
            {recording.state === 'recording' && !liveTakePanelShown ? (
              <button type="button" onClick={restartRecording} className="secondary" disabled={recordingActionPending} data-recording-action="restart">
                <Icon name="redo" />
                Restart
              </button>
            ) : null}
            {recording.state === 'recording' && !liveTakePanelShown ? (
              <button type="button" onClick={cancelRecording} className="secondary" disabled={recordingActionPending}>
                Cancel take
              </button>
            ) : null}
            {activeAppView === 'editor' && project ? (
              <button
                type="button"
                className={`exportAction ${inspectorOpen ? 'isOpen' : ''}`}
                onClick={() => setInspectorOpen((open) => !open)}
                aria-pressed={inspectorOpen}
                aria-expanded={inspectorOpen}
                aria-label={inspectorOpen ? 'Hide export panel' : 'Show export panel'}
                title={inspectorOpen ? 'Hide export panel' : 'Show export panel'}
                data-ui-region="export-popover-toggle"
              >
                <Icon name="export" />
                Export
              </button>
            ) : (
              <button type="button" onClick={openProject} className="secondary" disabled={recording.state === 'recording'}>
                <Icon name="folder" />
                Open project
              </button>
            )}
          </div>
        </header>
        {shortcutsOpen ? <ShortcutsDialog onClose={() => setShortcutsOpen(false)} /> : null}
        {liveTakePanelShown ? null : <StateBanner recording={recording} elapsedMs={elapsedMs} actionPending={recordingActionPending} actionPhase={recordingActionPhase} error={error} warning={recordingWarning} diagnosticsPath={failureDiagnosticsPath} onRetry={retryLastFailedAction} onOpenDiagnostics={() => void openPath(failureDiagnosticsPath)} onCopyDiagnosticsPath={copyFailureDiagnosticsPath} />}
        {activeCameraFailure ? (
          <CameraFailureBanner
            error={activeCameraFailure.error}
            actionPending={recordingActionPending}
            onRetryWithoutCamera={stopAndRetryWithCameraOff}
            onContinueScreenOnly={() => setDismissedCameraFailureForStartedAt(activeCameraFailure.startedAt)}
          />
        ) : null}
        <div key={activeAppView} className="editorContentSlot" data-ui-region="editor-content-slot" data-active-app-view={activeAppView}>
          {activeAppView === 'recording' ? (
            <section className="recordingWorkspace" data-ui-region="recording-workspace">
              {recording.state === 'recording' ? (
                <RecordingLauncherActive
                  variant="workspace"
                  takeSources={{ mic: recordMic, system: recordSystemAudio, camera: recordCamera }}
                  elapsedMs={elapsedMs}
                  paused={Boolean(recording.paused)}
                  actionPending={recordingActionPending}
                  cameraFailure={null}
                  onStop={toggleRecording}
                  onPauseResume={togglePauseRecording}
                  onRestart={restartRecording}
                  onCancel={cancelRecording}
                  onRetryWithoutCamera={stopAndRetryWithCameraOff}
                  onContinueScreenOnly={() => undefined}
                />
              ) : (
              <PreRecordPanel
                variant="workspace"
                micSources={micSources}
                systemAudioSources={systemAudioSources}
                cameraSources={cameraSources}
                recordMic={recordMic}
                recordSystemAudio={recordSystemAudio}
                recordCamera={recordCamera}
                selectedMicSource={selectedMicSource}
                selectedSystemAudioSource={selectedSystemAudioSource}
                micGainPercent={micGainPercent}
                systemAudioGainPercent={systemAudioGainPercent}
                selectedCameraSource={selectedCameraSource}
                audioPreview={audioPreview}
                captureMode={captureMode}
                captureRegion={captureRegion}
                captureDisplays={captureDisplays}
                selectedCaptureDisplayId={selectedCaptureDisplayId}
                screenPickerOpen={screenPickerOpen}
                preflightStatus={preflightStatus}
                actionPending={recordingActionPending}
                onClose={openEditorFromRecorder}
                onStart={toggleRecording}
                onRecordMicChange={setRecordMic}
                onRecordSystemAudioChange={setRecordSystemAudio}
                onRecordCameraChange={setRecordCamera}
                onSelectedMicSourceChange={setSelectedMicSource}
                onSelectedSystemAudioSourceChange={setSelectedSystemAudioSource}
                onMicGainPercentChange={setMicGainPercent}
                onSystemAudioGainPercentChange={setSystemAudioGainPercent}
                onSelectedCameraSourceChange={setSelectedCameraSource}
                onCaptureModeChange={setCaptureMode}
                onScreenPickerOpenChange={setScreenPickerOpen}
                onSelectedCaptureDisplayChange={setSelectedCaptureDisplayId}
                onSelectCaptureRegion={selectScreenRegion}
              />
              )}
            </section>
          ) : activeAppView === 'projects' ? (
            <LibraryShell
              onOpenProjectByPath={openProjectByPath}
              onNewRecording={handlePrimaryRecordAction}
              onOpenProjectDialog={openProject}
              onCreateBlankProject={createBlankProject}
              openProjectPath={project?.path ?? null}
              onRenameInFlight={setRenameInFlight}
              onCloseOpenProject={() => {
                setProject(null);
                setActiveAppView('projects');
                setEditHistory(EMPTY_EDIT_HISTORY);
                setExportResult(null);
              }}
              onProjectRenamed={(oldPath, updated) => {
                // Only the open project's state needs to swap. Other renames
                // are just visible in the gallery list (refreshKey already
                // triggers a re-fetch in LibraryShell).
                setProject((current) => (current && current.path === oldPath ? (updated as unknown as ProjectState) : current));
              }}
            />
          ) : activeAppView === 'ai' ? (
            <AiShell
              project={project ? { path: project.path, document: project.document } : null}
              fps={project?.recording?.fps ?? 30}
              recordingDurationFrames={project?.document?.composition?.duration ?? 0}
              existingCutRanges={(() => {
                const asset = project?.document?.assets?.find((a) => a.type === 'recording');
                return asset?.id ? listCutRanges(project?.document as unknown as ProjectDocument, asset.id, project?.document?.composition?.duration ?? 0) : [];
              })()}
              onApplyZoomMarker={(suggestion) => {
                if (!project) return false;
                const before = project.document as unknown as ProjectDocument;
                const next = addManualMarkerAtFrame(
                  before,
                  suggestion.startFrame as unknown as number,
                  project.recording?.fps ?? 30,
                  {
                    defaultSpan:
                      (suggestion.endFrame as unknown as number) -
                      (suggestion.startFrame as unknown as number),
                  },
                );
                // No room for the zoom (it overlaps another zoom or is out of range): say so
                // instead of pretending it was added.
                if (next === before) return false;
                applyProjectChange({ ...project, document: next as unknown as ProjectState['document'] }, AI_EDIT_CHANGE(project));
                return true;
              }}
              onApplyZoomMarkers={(suggestions) => {
                if (!project) return [];
                let next = project.document as unknown as ProjectDocument;
                const added: string[] = [];
                for (const suggestion of suggestions) {
                  const grown = addManualMarkerAtFrame(
                    next,
                    suggestion.startFrame as unknown as number,
                    project.recording?.fps ?? 30,
                    { defaultSpan: (suggestion.endFrame as unknown as number) - (suggestion.startFrame as unknown as number) },
                  );
                  if (grown !== next) { next = grown; added.push(suggestion.id); }
                }
                if (added.length > 0) applyProjectChange({ ...project, document: next as unknown as ProjectState['document'] }, AI_EDIT_CHANGE(project));
                return added;
              }}
              onApplyCutRange={(suggestion) => {
                if (!project) return;
                const recordingAsset = project.document.assets?.find((a) => a.type === 'recording');
                if (!recordingAsset?.id) return;
                const next = addCutRange(
                  project.document as unknown as ProjectDocument,
                  recordingAsset.id,
                  suggestion.startFrame as unknown as number,
                  suggestion.endFrame as unknown as number,
                  project.document.composition.duration,
                );
                applyProjectChange({ ...project, document: next as unknown as ProjectState['document'] }, AI_EDIT_CHANGE(project));
              }}
              onApplyCutRanges={(suggestions) => {
                if (!project) return;
                const recordingAsset = project.document.assets?.find((a) => a.type === 'recording');
                if (!recordingAsset?.id) return;
                // All cuts land in ONE change, so one Undo brings them all back.
                let next = project.document as unknown as ProjectDocument;
                for (const suggestion of suggestions) {
                  next = addCutRange(next, recordingAsset.id, suggestion.startFrame as unknown as number, suggestion.endFrame as unknown as number, project.document.composition.duration);
                }
                applyProjectChange({ ...project, document: next as unknown as ProjectState['document'] }, AI_EDIT_CHANGE(project));
              }}
              onShowFrame={(frame) => {
                setActiveAppView('editor');
                updateSharedTimelineTimeSec(frame / (project?.recording?.fps ?? 30));
              }}
              onApplyTitle={(suggestion) => {
                if (!project) return;
                applyProjectChange({
                  ...project,
                  document: { ...project.document, name: suggestion.title },
                }, AI_EDIT_CHANGE(project));
              }}
              onGoToProjects={() => setActiveAppView('projects')}
            />
          ) : project ? (
            <ProjectPreview
              project={project}
              recording={recording}
              onProjectChange={applyProjectChange}
              onExportMode={exportProjectWithMode}
              onCancelExport={cancelExport}
              onOpenPath={openPath}
              onShowItemInFolder={showItemInFolder}
              onRetake={startRetake}
              exportMode={exportMode}
              exportScope={exportScope}
              experimentalHeadlessExportUi={experimentalHeadlessExportUi}
              onExportScopeChange={setExportScope}
              exportProgress={exportProgress}
              exportResult={exportResult}
              setupBoardOpen={setupBoardOpen}
              onSetupBoardToggle={() => setSetupBoardOpen((open) => !open)}
              inspectorOpen={inspectorOpen}
              onInspectorToggle={() => setInspectorOpen((open) => !open)}
              activeTool={activeTool}
              currentTimeSec={clampedSharedTimelineTimeSec}
              onCurrentTimeSecChange={updateSharedTimelineTimeSec}
              onActiveToolChange={(tool, options) => {
                setActiveTool(tool);
                // Only an explicit tool pick opens the panel; a selection made on
                // the timeline must not undo the user's choice to hide it.
                if (options?.revealPanel !== false) setSetupBoardOpen(true);
              }}
            />
          ) : (
            <EditorEmptyState onGoToProjects={() => setActiveAppView('projects')} onRecord={() => { void handlePrimaryRecordAction(); }} />
          )}
        </div>
      </section>
    </main>
  );
}

function AppViewTabStrip({ activeId, onChange, editorEnabled }: { activeId: AppViewId; onChange: (id: AppViewId) => void; editorEnabled: boolean }) {
  return (
    <nav className="appViewTabStrip" aria-label="App views" data-ui-region="app-view-tabstrip">
      {APP_VIEWS.filter((view) => !view.hiddenFromStrip).map((view) => {
        const disabled = view.id === 'editor' && !editorEnabled;
        return (
          <button
            key={view.id}
            type="button"
            className={`appViewTab ${view.id === activeId ? 'active' : ''}`}
            onClick={() => onChange(view.id)}
            aria-pressed={view.id === activeId}
            disabled={disabled}
            title={disabled ? 'Open a project from the Projects view first' : view.label}
          >
            <Icon name={view.iconName} />
            <span className="appViewTabLabel">{view.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

type UpdateStatus = { status: string; version?: string; reason?: string; percent?: number };

/** Live update status from the main process (checked at start and every few hours). */
function useUpdateStatus() {
  const [status, setStatus] = React.useState<UpdateStatus | null>(null);
  React.useEffect(() => {
    let alive = true;
    window.roughCut.getUpdateStatus?.().then((next) => { if (alive) setStatus(next); }).catch(() => {});
    const off = window.roughCut.onUpdateStatus?.((next) => setStatus(next));
    return () => { alive = false; off?.(); };
  }, []);
  return status;
}

/** One click: download (if not already), close, and reopen on the new version. */
function startUpdate(setPending: (pending: boolean) => void) {
  setPending(true);
  void window.roughCut.installUpdate?.().then((next) => { if (next?.status !== 'install-requested') setPending(false); }).catch(() => setPending(false));
}

function updatingLabel(status: UpdateStatus | null) {
  return status?.status === 'downloading' && typeof status.percent === 'number' ? `Updating… ${status.percent}%` : 'Updating…';
}

/** Appears once a newer version is found. Like any desktop app: click it and Rough Cut updates and restarts. */
function UpdateReadyButton() {
  const status = useUpdateStatus();
  const [pending, setPending] = React.useState(false);
  if (!pending && status?.status !== 'downloaded' && status?.status !== 'downloading') return null;
  return (
    <button
      type="button"
      className="updateReadyButton"
      onClick={() => startUpdate(setPending)}
      disabled={pending}
      title={`Update to Rough Cut ${status?.version ?? ''}. It closes, updates and opens again; your projects and settings are kept.`}
      data-update-ready="true"
    >
      <Icon name="sparkle" /> {pending ? updatingLabel(status) : 'Update'}
    </button>
  );
}

function AboutButton() {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => window.roughCut.onAboutOpen?.(() => setOpen(true)), []);
  return (
    <>
      <button type="button" className="iconButton" onClick={() => setOpen(true)} aria-label="About Rough Cut" title="About Rough Cut" data-about-open="true">
        <Icon name="info" />
      </button>
      {open ? <AboutDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function DiskChangeDialog({ onReload, onKeepMine }: { onReload: () => Promise<void>; onKeepMine: () => Promise<void> }) {
  const [busy, setBusy] = React.useState(false);
  const run = (action: () => Promise<void>) => { setBusy(true); void action().catch(() => setBusy(false)); };
  return (
    <div className="aboutBackdrop" role="dialog" aria-modal="true" aria-labelledby="diskChangeHeading" data-disk-change-dialog="true">
      <div className="aboutDialog">
        <h2 id="diskChangeHeading" className="aboutHeading">Project changed outside Rough Cut</h2>
        <p className="aboutBody">Someone else saved this project while you were editing it. Load their version, or keep yours and save it over theirs.</p>
        <div className="aboutActions">
          <button type="button" disabled={busy} onClick={() => run(onKeepMine)} data-disk-change="keep">Keep mine</button>
          <button type="button" className="aboutPrimary" disabled={busy} onClick={() => run(onReload)} data-disk-change="reload">Load their version</button>
        </div>
      </div>
    </div>
  );
}

function AboutDialog({ onClose }: { onClose: () => void }) {
  const status = useUpdateStatus();
  const [version, setVersion] = React.useState('');
  const [pending, setPending] = React.useState(false);
  const [checking, setChecking] = React.useState(false);
  React.useEffect(() => { window.roughCut.getVersion().then(setVersion).catch(() => setVersion('')); }, []);
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !pending) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, pending]);
  const state = status?.status;
  const ready = state === 'downloaded' || state === 'downloading';
  const line = pending ? `${updatingLabel(status)} Rough Cut closes and opens again on the new version.`
    : ready ? `Rough Cut ${status?.version ?? ''} is available.`
    : state === 'checking' || checking ? 'Checking for updates…'
    : state === 'current' ? 'You have the latest version.'
    : state === 'error' ? (status?.reason ?? 'The update check failed. Try again later.')
    : state === 'idle' ? 'Rough Cut checks for updates when it opens and every few hours.'
    : 'This copy updates when you install a newer version from the Rough Cut website.';
  const canCheck = state === 'idle' || state === 'current' || state === 'error';
  return (
    <div className="aboutBackdrop" role="dialog" aria-modal="true" aria-labelledby="aboutHeading" onClick={pending ? undefined : onClose}>
      <div className="aboutDialog" onClick={(event) => event.stopPropagation()} data-about-dialog="true">
        <div className="aboutMark" aria-hidden="true"><Icon name="record" /></div>
        <h2 id="aboutHeading" className="aboutHeading">Rough Cut</h2>
        <p className="aboutVersion" data-about-version="true">{version ? `Version ${version}` : ' '}</p>
        <p className="aboutBody">Record your screen and camera, edit on one timeline, and export. Free and open source.</p>
        <p className={state === 'error' ? 'aboutStatus aboutStatusError' : 'aboutStatus'} aria-live="polite" data-about-status={state ?? 'unknown'}>{line}</p>
        <div className="aboutActions">
          <button type="button" onClick={onClose} disabled={pending}>Close</button>
          {ready || pending ? (
            <button type="button" className="aboutPrimary" onClick={() => startUpdate(setPending)} disabled={pending} data-about-update="true">
              <Icon name="sparkle" /> {pending ? updatingLabel(status) : `Update to ${status?.version ?? 'the new version'}`}
            </button>
          ) : canCheck ? (
            <button type="button" className="aboutPrimary" disabled={checking} onClick={() => { setChecking(true); void window.roughCut.checkForUpdates?.().finally(() => setChecking(false)); }}>
              Check for updates
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function EditorEmptyState({ onGoToProjects, onRecord }: { onGoToProjects: () => void; onRecord: () => void }) {
  return (
    // A first-time user lands here, so this explains what to do, the same as the empty Projects page.
    <div className="editorEmptyState">
      <LibraryWelcome region="editor-empty" hint="Already have a project? Open it from Projects or with Open project above.">
        <button type="button" className="primaryAction" onClick={onRecord}>
          <Icon name="record" /> Start recording
        </button>
        <button type="button" className="secondary" onClick={onGoToProjects} data-empty-action="open-projects">
          <Icon name="folder" /> Open Projects
        </button>
      </LibraryWelcome>
    </div>
  );
}

function summarizeRecordingStatus(status: RecordingStatus) {
  if (status.state === 'idle') return { state: status.state };
  if (status.state === 'recording') {
    return {
      state: status.state,
      outputPath: status.outputPath,
      paused: Boolean(status.paused),
      segmentCount: status.segmentCount ?? 1,
      cameraDevicePath: status.cameraDevicePath ?? null,
      cameraError: status.cameraError ?? null,
    };
  }
  return {
    state: status.state,
    outputPath: status.outputPath,
    hasProject: Boolean(status.project),
    projectPath: status.project?.path ?? null,
    hasMediaUrl: Boolean(status.project?.mediaUrl),
    cameraError: status.cameraError ?? null,
  };
}

function buildPreflightOptions({ recordMic, recordSystemAudio, recordCamera, selectedMicSource, selectedSystemAudioSource, selectedCameraSource, captureMode, captureRegion }: { recordMic: boolean; recordSystemAudio: boolean; recordCamera: boolean; selectedMicSource: string; selectedSystemAudioSource: string; selectedCameraSource: string; captureMode: CaptureMode; captureRegion: CaptureRegion }): RecordingPreflightOptions {
  return {
    recordMic,
    recordSystemAudio,
    recordCamera,
    micSource: recordMic ? selectedMicSource || null : null,
    systemAudioSource: recordSystemAudio ? selectedSystemAudioSource || null : null,
    cameraDevicePath: recordCamera ? selectedCameraSource || null : null,
    captureMode,
    captureRegion: captureRegion ?? null,
  };
}

// Recording a whole screen reuses region capture with that screen's bounds, so
// the screen the user picked is the one recorded on a multi-monitor desk.
function wholeDisplayCaptureRegion(display: CaptureDisplay | undefined | null): CaptureRegion | null {
  if (!display) return null;
  const scale = Number.isFinite(display.scaleFactor) && display.scaleFactor > 0 ? display.scaleFactor : 1;
  return {
    mode: 'region',
    x: 0,
    y: 0,
    width: Math.round(display.bounds.width * scale),
    height: Math.round(display.bounds.height * scale),
    absoluteX: Math.round(display.bounds.x * scale),
    absoluteY: Math.round(display.bounds.y * scale),
    displayId: display.id,
    displayLabel: display.label,
  };
}

// "Left screen" / "Right screen" reads the desk, not the display driver.
function screenSideLabel(display: CaptureDisplay, displays: readonly CaptureDisplay[]) {
  if (displays.length < 2) return 'Screen';
  const ordered = [...displays].sort((left, right) => left.bounds.x - right.bounds.x || left.bounds.y - right.bounds.y);
  const index = ordered.findIndex((candidate) => candidate.id === display.id);
  if (displays.length === 2) return index === 0 ? 'Left screen' : 'Right screen';
  return `Screen ${index + 1}`;
}

// A small live picture of one screen, so the user can see which screen they
// are about to record. Downscaled and throttled: it is a picker, not a monitor.
function ScreenPreviewCard({ display, sideLabel, selected, region = null, disabled, onSelect }: { display: CaptureDisplay; sideLabel: string; selected: boolean; region?: CaptureRegion | null; disabled: boolean; onSelect: () => void }) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [live, setLive] = React.useState(false);
  React.useEffect(() => {
    const sourceId = display.previewSourceId;
    if (!sourceId || typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return undefined;
    let stream: MediaStream | null = null;
    let cancelled = false;
    navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: sourceId, maxWidth: 640, maxHeight: 360, maxFrameRate: 12 },
      } as unknown as MediaTrackConstraints,
    }).then((nextStream) => {
      if (cancelled) {
        nextStream.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = nextStream;
      if (videoRef.current) {
        videoRef.current.srcObject = nextStream;
        void videoRef.current.play().catch(() => undefined);
      }
      setLive(true);
    }).catch(() => setLive(false));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      setLive(false);
    };
  }, [display.previewSourceId]);
  return (
    <button
      type="button"
      className={`screenPickerCard${selected ? ' selected' : ''}`}
      data-screen-option={display.id}
      aria-pressed={selected}
      aria-label={`Record ${sideLabel.toLowerCase()}, ${display.bounds.width} by ${display.bounds.height}`}
      disabled={disabled}
      onClick={onSelect}
    >
      <span className="screenPickerPreview" aria-hidden="true">
        <video ref={videoRef} muted playsInline className={live ? 'isLive' : ''} />
        {!live ? <span className="screenPickerPreviewEmpty">No preview</span> : null}
        {region ? (() => {
          const scale = display.scaleFactor > 0 ? display.scaleFactor : 1;
          const width = display.bounds.width * scale;
          const height = display.bounds.height * scale;
          const left = Number.isFinite(region.absoluteX) ? (region.absoluteX as number) - display.bounds.x * scale : region.x * scale;
          const top = Number.isFinite(region.absoluteY) ? (region.absoluteY as number) - display.bounds.y * scale : region.y * scale;
          return <span className="screenPickerRegion" style={{ left: `${(left / width) * 100}%`, top: `${(top / height) * 100}%`, width: `${(region.width / width) * 100}%`, height: `${(region.height / height) * 100}%` }} />;
        })() : null}
      </span>
      <span className="screenPickerMeta">
        <span>{sideLabel}{display.primary ? ' · Primary' : ''}</span>
        <small>{display.bounds.width} x {display.bounds.height}</small>
      </span>
    </button>
  );
}


function PreRecordPanel({
  variant = 'dialog',
  micSources,
  systemAudioSources,
  cameraSources,
  recordMic,
  recordSystemAudio,
  recordCamera,
  selectedMicSource,
  selectedSystemAudioSource,
  micGainPercent,
  systemAudioGainPercent,
  selectedCameraSource,
  audioPreview,
  captureMode,
  captureRegion,
  captureDisplays,
  selectedCaptureDisplayId,
  preflightStatus,
  actionPending,
  onClose,
  onStart,
  onRecordMicChange,
  onRecordSystemAudioChange,
  onRecordCameraChange,
  onSelectedMicSourceChange,
  onSelectedSystemAudioSourceChange,
  onMicGainPercentChange,
  onSystemAudioGainPercentChange,
  onSelectedCameraSourceChange,
  onCaptureModeChange,
  onSelectedCaptureDisplayChange,
  onSelectCaptureRegion,
}: {
  variant?: 'dialog' | 'workspace';
  micSources: MicSource[];
  systemAudioSources: AudioSource[];
  cameraSources: CameraSource[];
  recordMic: boolean;
  recordSystemAudio: boolean;
  recordCamera: boolean;
  selectedMicSource: string;
  selectedSystemAudioSource: string;
  micGainPercent: number;
  systemAudioGainPercent: number;
  selectedCameraSource: string;
  audioPreview: AudioPreviewState;
  captureMode: CaptureMode;
  captureRegion: CaptureRegion;
  captureDisplays: CaptureDisplay[];
  selectedCaptureDisplayId: string | null;
  screenPickerOpen: boolean;
  preflightStatus: RecordingPreflightStatus | null;
  actionPending: boolean;
  onClose: () => void;
  onStart: () => void;
  onRecordMicChange: (checked: boolean) => void;
  onRecordSystemAudioChange: (checked: boolean) => void;
  onRecordCameraChange: (checked: boolean) => void;
  onSelectedMicSourceChange: (source: string) => void;
  onSelectedSystemAudioSourceChange: (source: string) => void;
  onMicGainPercentChange: (value: number) => void;
  onSystemAudioGainPercentChange: (value: number) => void;
  onSelectedCameraSourceChange: (source: string) => void;
  onCaptureModeChange: (mode: CaptureMode) => void;
  onScreenPickerOpenChange: (open: boolean) => void;
  onSelectedCaptureDisplayChange: (displayId: string | null) => void;
  onSelectCaptureRegion: (displayId?: string | null) => void;
}) {
  const isDialog = variant === 'dialog';
  const dialogRef = useDialogFocusTrap<HTMLDivElement>(isDialog, onClose);
  const blockingChecks = (preflightStatus?.checks ?? []).filter((check) => check.severity === 'critical');
  const startBlocked = blockingChecks.length > 0;

  return (
    <div
      ref={dialogRef}
      className={isDialog ? 'preRecordOverlay' : 'preRecordWorkspacePanel'}
      data-ui-region="pre-record-panel"
      role={isDialog ? 'dialog' : undefined}
      aria-modal={isDialog ? 'true' : undefined}
      aria-labelledby="pre-record-title"
      data-focus-trap={isDialog ? 'true' : undefined}
    >
      <section className="preRecordPanel">
        <div className="preRecordHeader">
          <div>
            <p className="eyebrow">New recording</p>
            <h2 id="pre-record-title">Ready to record?</h2>
          </div>
          <button type="button" className="secondary compact" onClick={onClose} disabled={actionPending}>Cancel</button>
        </div>

        <div className="preRecordBody">
          <div className="preRecordControls">
            <section className="preRecordSection">
              {/* One row: a live card per screen (click = record that whole screen)
                  and Region (draw an area on the picked screen). */}
              <div className="screenPickerGrid" data-ui-region="capture-source-picker" data-capture-mode={captureMode} aria-label="Choose what to record">
                {captureDisplays.length > 0 ? [...captureDisplays]
                  .sort((left, right) => left.bounds.x - right.bounds.x || left.bounds.y - right.bounds.y)
                  .map((display) => (
                    <ScreenPreviewCard
                      key={display.id}
                      display={display}
                      sideLabel={screenSideLabel(display, captureDisplays)}
                      selected={captureMode === 'display' && display.id === selectedCaptureDisplayId}
                      region={captureMode === 'region' && display.id === selectedCaptureDisplayId ? captureRegion : null}
                      disabled={actionPending}
                      onSelect={() => {
                        onCaptureModeChange('display');
                        onSelectedCaptureDisplayChange(display.id);
                      }}
                    />
                  )) : <p className="recordingActiveHint">No screens were reported by Electron.</p>}
                <button
                  type="button"
                  className={`screenPickerCard regionPickerCard${captureMode === 'region' ? ' selected' : ''}`}
                  data-source-option="region"
                  aria-pressed={captureMode === 'region'}
                  aria-label="Record a region of the picked screen"
                  disabled={actionPending || !selectedCaptureDisplayId}
                  onClick={() => onSelectCaptureRegion(selectedCaptureDisplayId)}
                >
                  <span className="screenPickerPreview regionPickerPreview" aria-hidden="true"><span className="regionPickerFrame" /></span>
                  <span className="screenPickerMeta">
                    <span>Region</span>
                    <small>{captureMode === 'region' ? `${captureRegion.width} x ${captureRegion.height}` : 'Part of a screen'}</small>
                  </span>
                </button>
              </div>
              {captureMode === 'region' ? (
                <div className="preRecordRegionSummary" aria-label="Selected capture region">
                  <span>{(() => { const regionDisplay = captureDisplays.find((display) => display.id === (captureRegion.displayId ?? selectedCaptureDisplayId)); return regionDisplay ? screenSideLabel(regionDisplay, captureDisplays) : 'Screen'; })()} · {captureRegion.width} x {captureRegion.height}</span>
                  <small>Click a screen card to record the whole screen instead.</small>
                  <button type="button" className="secondary compact" disabled={actionPending || !selectedCaptureDisplayId} onClick={() => onSelectCaptureRegion(selectedCaptureDisplayId)}>Redraw region</button>
                </div>
              ) : null}
            </section>

            <PreRecordSourceSelect icon="mic" label="Mic" enabled={recordMic} disabled={actionPending || micSources.length === 0} emptyLabel="No microphone" offLabel="No microphone" sources={micSources} value={selectedMicSource} onEnabledChange={onRecordMicChange} onValueChange={onSelectedMicSourceChange} />
            {recordMic ? (
              <RecordedGainControl
                label="Mic gain"
                value={micGainPercent}
                disabled={actionPending}
                dataRegion="mic-audio-gain"
                onChange={onMicGainPercentChange}
              />
            ) : null}
            <PreRecordSourceSelect icon="volume" label="System" enabled={recordSystemAudio} disabled={actionPending || systemAudioSources.length === 0} emptyLabel="No system audio" offLabel="No system audio" sources={systemAudioSources} value={selectedSystemAudioSource} onEnabledChange={onRecordSystemAudioChange} onValueChange={onSelectedSystemAudioSourceChange} />
            {recordSystemAudio ? (
              <RecordedGainControl
                label="System gain"
                value={systemAudioGainPercent}
                disabled={actionPending}
                dataRegion="system-audio-gain"
                onChange={onSystemAudioGainPercentChange}
              />
            ) : null}
            <MicWaveformControl
              enabled={recordMic && Boolean(selectedMicSource)}
              state={audioPreview.state}
              error={audioPreview.error}
              level={audioPreview.level}
              disabled={actionPending}
            />
            <PreRecordSourceSelect icon="camera" label="Camera" enabled={recordCamera} disabled={actionPending || cameraSources.length === 0} emptyLabel="No camera" offLabel="No camera" sources={cameraSources} value={selectedCameraSource} onEnabledChange={onRecordCameraChange} onValueChange={onSelectedCameraSourceChange} />
          </div>

          {recordCamera && selectedCameraSource ? (
            <PreRecordCameraSetup source={cameraSources.find((source) => source.name === selectedCameraSource)} />
          ) : null}

        </div>

        {blockingChecks.length > 0 ? <PreflightBlockingNotice status={preflightStatus} blockingChecks={blockingChecks} /> : null}

        {!recordMic || !recordCamera ? (
          <div className="preRecordHeadsUp" data-ui-region="pre-record-heads-up" role="status">
            {!recordMic ? (
              <div className="preRecordHeadsUpRow" data-heads-up="mic-off">
                <Icon name="mic" />
                <span><strong>Microphone is off.</strong> This recording will have no voice.</span>
                {micSources.length > 0 ? (
                  <button type="button" className="secondary compact" onClick={() => onRecordMicChange(true)} disabled={actionPending}>Turn on</button>
                ) : <small>No microphone found</small>}
              </div>
            ) : null}
            {!recordCamera ? (
              <div className="preRecordHeadsUpRow" data-heads-up="camera-off">
                <Icon name="camera" />
                <span><strong>Camera is off.</strong> No camera picture will be recorded.</span>
                {cameraSources.length > 0 ? (
                  <button type="button" className="secondary compact" onClick={() => onRecordCameraChange(true)} disabled={actionPending}>Turn on</button>
                ) : <small>No camera found</small>}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="preRecordFooter">
          <PreflightSummary status={preflightStatus} />
          <div className="preRecordActions">
            <button type="button" className="secondary" onClick={onClose} disabled={actionPending} data-open-editor="pre-record">Open editor</button>
            <button type="button" className="primaryAction" onClick={onStart} disabled={actionPending || startBlocked} title={startBlocked ? 'Fix the problem shown above before recording' : undefined} aria-describedby={startBlocked ? 'preflight-blocking-notice' : undefined} data-recording-start="pre-record" data-start-blocked={startBlocked ? 'true' : undefined}>
              <Icon name="record" />
              {actionPending ? 'Starting...' : 'Start recording'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function PreRecordCameraSetup({ source }: { source?: CameraSource }) {
  const label = source ? `${simplifySourceLabel(source.label || source.name, 'Camera')} · ${shortSourceId(source.name, 0)}` : 'Selected camera';
  const [preview, setPreview] = React.useState<{ token: string | null; frameUrl: string | null; state: 'starting' | 'live' | 'error'; error: string | null }>({ token: null, frameUrl: null, state: 'starting', error: null });

  React.useEffect(() => {
    if (!source?.name) return undefined;
    let cancelled = false;
    let token: string | null = null;
    setPreview({ token: null, frameUrl: null, state: 'starting', error: null });
    const removeFrameListener = window.roughCut.onCameraPreviewFrame((frame) => {
      if (cancelled || frame.token !== token) return;
      setPreview({ token, frameUrl: frame.dataUrl, state: 'live', error: null });
    });
    window.roughCut.startCameraPreview({ devicePath: source.name })
      .then((started) => {
        if (cancelled) {
          void window.roughCut.stopCameraPreview(started.token);
          return;
        }
        token = started.token;
        setPreview((current) => ({ ...current, token }));
      })
      .catch((err) => {
        if (!cancelled) setPreview({ token: null, frameUrl: null, state: 'error', error: err instanceof Error ? err.message : 'Camera preview failed.' });
      });
    return () => {
      cancelled = true;
      removeFrameListener();
      if (token) void window.roughCut.stopCameraPreview(token);
    };
  }, [source?.name]);

  const previewState = preview.state === 'live' ? 'live' : preview.state === 'error' ? 'error' : 'starting';
  return (
    <section className="preRecordCameraSetup" data-ui-region="pre-record-camera-setup" aria-label="Camera PiP setup preview">
      <div>
        <p className="eyebrow">Camera PiP</p>
        <h3>{label}</h3>
      </div>
      <div className={`cameraSetupPreview ${previewState}`} data-camera-preview-state={previewState}>
        {preview.frameUrl ? <img src={preview.frameUrl} alt="Live camera preview" /> : <span className="cameraSetupScreen" />}
        <span className="cameraSetupBubble"><Icon name="camera" /></span>
        <span className="cameraSetupStatus">{previewState === 'live' ? 'Live preview' : previewState === 'error' ? preview.error ?? 'Preview unavailable' : 'Starting preview'}</span>
      </div>
    </section>
  );
}

function RecordingLauncherActive({ variant = 'dialog', takeSources, elapsedMs, paused, actionPending, cameraFailure, onStop, onPauseResume, onRestart, onCancel, onRetryWithoutCamera, onContinueScreenOnly }: { variant?: 'dialog' | 'workspace'; takeSources: { mic: boolean; system: boolean; camera: boolean }; elapsedMs: number; paused: boolean; actionPending: boolean; cameraFailure: { error: string } | null; onStop: () => void; onPauseResume: () => void; onRestart: () => void; onCancel: () => void; onRetryWithoutCamera: () => void; onContinueScreenOnly: () => void }) {
  const takeRows: Array<{ id: string; icon: 'mic' | 'volume' | 'camera'; label: string; on: boolean }> = [
    { id: 'mic', icon: 'mic', label: 'Microphone', on: takeSources.mic },
    { id: 'system', icon: 'volume', label: 'System audio', on: takeSources.system },
    { id: 'camera', icon: 'camera', label: 'Camera', on: takeSources.camera },
  ];
  return (
    <div className={variant === 'workspace' ? 'preRecordWorkspacePanel' : 'preRecordOverlay'} data-ui-region="recording-launcher-active">
      <section className="preRecordPanel recordingActivePanel">
        <div className="preRecordHeader">
          <div>
            <p className="eyebrow">{paused ? 'Paused' : 'Recording'}</p>
            <h2>{formatElapsed(elapsedMs)}</h2>
          </div>
          <span className={`liveDot ${paused ? 'paused' : ''}`} aria-hidden="true" />
        </div>
        <ul className="recordingTakeSources" aria-label="What this take is recording">
          {takeRows.map((row) => (
            <li key={row.id} className={`recordingTakeSource${row.on ? ' on' : ''}`} data-take-source={row.id} data-on={row.on ? 'true' : 'false'}>
              <Icon name={row.icon} />
              <span>{row.label}</span>
              <small>{row.on ? 'Recording' : 'Off'}</small>
            </li>
          ))}
        </ul>
        <button type="button" onClick={onStop} className="stop primaryAction" disabled={actionPending}>
          <Icon name="stop" />
          {actionPending ? 'Stopping...' : 'Stop recording'}
        </button>
        <div className="recordingActiveActions">
          <button type="button" onClick={onPauseResume} className="secondary" disabled={actionPending} data-recording-action="pause-resume">
            <Icon name={paused ? 'play' : 'pause'} />
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" onClick={onRestart} className="secondary" disabled={actionPending} data-recording-action="restart">
            <Icon name="redo" />
            Restart
          </button>
        </div>
        <button type="button" onClick={onCancel} className="secondary" disabled={actionPending}>
          Cancel and discard
        </button>
        {cameraFailure ? (
          <CameraFailureBanner
            error={cameraFailure.error}
            actionPending={actionPending}
            onRetryWithoutCamera={onRetryWithoutCamera}
            onContinueScreenOnly={onContinueScreenOnly}
          />
        ) : null}
        <p className="recordingActiveHint">{paused ? 'Resume continues the take without adding paused time.' : 'Pause removes the break from the saved take.'}</p>
      </section>
    </div>
  );
}

function CameraFailureBanner({ error, actionPending, onRetryWithoutCamera, onContinueScreenOnly }: { error: string; actionPending: boolean; onRetryWithoutCamera: () => void; onContinueScreenOnly: () => void }) {
  return (
    <section className="cameraFailureBanner" data-ui-region="recording-camera-failure" role="alert" aria-live="assertive">
      <div>
        <p className="eyebrow">Camera not recording</p>
        <p>The screen capture is still running, but webcam PiP is off: {error}</p>
      </div>
      <div className="cameraFailureActions">
        <button type="button" className="secondary compact" disabled={actionPending} onClick={onRetryWithoutCamera}>Stop and retry with camera off</button>
        <button type="button" className="secondary compact" disabled={actionPending} onClick={onContinueScreenOnly}>Continue screen-only</button>
      </div>
    </section>
  );
}

function RecoveryBanner({
  marker,
  actionPending,
  onRecover,
  onDismiss,
}: {
  marker: RecoveryMarker | null;
  actionPending: boolean;
  onRecover: () => void;
  onDismiss: () => void;
}) {
  const startedLabel = marker?.startedAt ? new Date(marker.startedAt).toLocaleString() : 'an earlier session';
  return (
    <div className="recoveryBanner" role="alertdialog" aria-label="Recover last recording">
      <div className="recoveryBannerCopy">
        <p className="eyebrow">Unfinished recording detected</p>
        <p>
          Rough Cut found a recording that wasn’t saved cleanly (started {startedLabel}). Recover it now or discard the
          leftover files.
        </p>
      </div>
      <div className="recoveryBannerActions">
        <button type="button" className="primaryAction" onClick={onRecover} disabled={actionPending}>
          {actionPending ? 'Recovering...' : 'Recover'}
        </button>
        <button type="button" className="secondary" onClick={onDismiss} disabled={actionPending}>
          Discard
        </button>
      </div>
    </div>
  );
}

function ControlRow({ icon, label, children }: { icon: IconName; label: string; children: React.ReactNode }) {
  return (
    <div className="preRecordInputRow">
      <span className="controlRowLabel"><Icon name={icon} /> {label}</span>
      {children}
    </div>
  );
}

function PreRecordSourceSelect<T extends { name: string; label: string; state?: string }>({ icon, label, enabled, disabled, emptyLabel, offLabel, sources, value, onEnabledChange, onValueChange }: { icon: IconName; label: string; enabled: boolean; disabled: boolean; emptyLabel: string; offLabel: string; sources: T[]; value: string; onEnabledChange: (checked: boolean) => void; onValueChange: (value: string) => void }) {
  return (
    <ControlRow icon={icon} label={label}>
      <select
        value={enabled ? value : '__off'}
        disabled={disabled && sources.length === 0}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (next === '__off') {
            onEnabledChange(false);
            return;
          }
          onEnabledChange(true);
          onValueChange(next);
        }}
        aria-label={`${label} source`}
      >
        <option value="__off">{offLabel}</option>
        {sources.length === 0 ? <option value="" disabled>{emptyLabel}</option> : null}
        {sources.map((source, index) => (
          <option key={source.name} value={source.name} title={source.label || source.name}>
            {formatSourceOptionLabel(source, sources, index, label)}
          </option>
        ))}
      </select>
    </ControlRow>
  );
}

function RecordedGainControl({ label, value, disabled = false, compact = false, dataRegion, onChange }: { label: string; value: number; disabled?: boolean; compact?: boolean; dataRegion: string; onChange: (value: number) => void }) {
  const normalized = normalizeAudioGainPercent(value);
  const rangeProgress = Math.round(normalized / 2);
  const output = `${normalized}%`;
  const control = (
    <span className="rangeControl" style={{ '--range-progress': `${rangeProgress}%` } as React.CSSProperties}>
      <span className="rangeVisual" aria-hidden="true">
        <span className="rangeFill" />
        <span className="rangeThumb" />
      </span>
      <input
        type="range"
        min="0"
        max="200"
        step="5"
        value={normalized}
        disabled={disabled}
        aria-label={label}
        title="Recorded gain. 100% keeps the source unchanged."
        onWheel={preventRangeWheelChange}
        onChange={(event) => onChange(normalizeAudioGainPercent(event.currentTarget.value))}
      />
    </span>
  );
  if (compact) {
    return (
      <label className="sourceGainControl compact" data-ui-region={dataRegion}>
        <span>{label} {output}</span>
        {control}
      </label>
    );
  }
  return (
    <label className="preRecordInputRow systemGainControl" data-ui-region={dataRegion}>
      <span className="controlRowLabel"><Icon name="volume" /> {label}</span>
      <output>{output}</output>
      {control}
    </label>
  );
}

function MicWaveformControl({ enabled, state, error, level, disabled }: { enabled: boolean; state: 'idle' | 'starting' | 'monitoring' | 'error'; error: string | null; level: number; disabled: boolean }) {
  const active = state === 'monitoring';
  const status = state === 'error' ? error ?? 'Mic activity unavailable' : enabled ? (state === 'starting' ? 'Listening' : active ? 'Live' : 'Waiting') : 'Select a mic';
  const meterLevel = active && !disabled ? Math.max(0, Math.min(1, level)) : 0;
  const bars = [0.32, 0.58, 0.84, 1, 0.74, 0.46, 0.64, 0.38];
  return (
    <div className="preRecordInputRow micWaveformControl" data-ui-region="mic-audio-waveform">
      <span className="controlRowLabel"><Icon name="mic" /> Mic activity</span>
      <div
        className={active ? 'audioLevelMeter active' : 'audioLevelMeter'}
        aria-label={active ? `Audio input level ${Math.round(meterLevel * 100)} percent` : 'Audio input level idle'}
        style={{ '--audio-level': meterLevel } as React.CSSProperties}
      >
        {bars.map((weight, index) => (
          <span
            key={index}
            style={{
              height: `${0.25 + (0.95 * Math.max(0.08, meterLevel * weight))}rem`,
              opacity: 0.24 + (0.76 * meterLevel),
            }}
          />
        ))}
      </div>
      <small>{status}</small>
    </div>
  );
}

function formatSourceOptionLabel<T extends { name: string; label: string; state?: string }>(source: T, sources: T[], index: number, groupLabel: string) {
  const base = simplifySourceLabel(source.label || source.name, groupLabel);
  const duplicateCount = sources.filter((candidate) => simplifySourceLabel(candidate.label || candidate.name, groupLabel) === base).length;
  const state = source.state && source.state.toLowerCase() === 'running' ? ' live' : '';
  if (duplicateCount > 1) return `${base} · ${shortSourceId(source.name, index)}${state}`;
  return `${base}${state}`;
}

function simplifySourceLabel(label: string, groupLabel: string) {
  const withoutPath = label.replace(/\s*\((?:\/dev\/)?[^)]*\)\s*$/u, '').trim();
  if (groupLabel === 'Camera') {
    return withoutPath.replace(/\s+Audio:\s*.*$/iu, '').trim() || 'Camera';
  }
  const normalized = withoutPath.toLowerCase();
  if (groupLabel === 'Mic') {
    if (normalized.includes('q2u')) return 'Q2U mic';
    if (normalized.includes('lenovo') || normalized.includes('webcam') || normalized.includes('sonix')) return 'Webcam mic';
    if (normalized.includes('pci-')) return 'Built-in mic';
    return withoutPath
      .replace(/^alsa input[. ]/iu, '')
      .replace(/^usb[- ]/iu, '')
      .replace(/\bSamson\b\s+\bSamson\b/iu, 'Samson')
      .replace(/\bTechnologies\b/iu, '')
      .replace(/\bTechnology Co\. Ltd\.?\b/iu, '')
      .replace(/\bMicrophone(?:-\d+)?\b/iu, 'Mic')
      .replace(/analog stereo/iu, '')
      .replace(/pci-\d+\s+\d+\s+/iu, '')
      .replace(/\s+/gu, ' ')
      .trim() || 'Microphone';
  }
  if (groupLabel === 'System') {
    if (normalized.includes('q2u')) return 'Q2U monitor';
    if (normalized.includes('hdmi')) return 'HDMI audio';
    if (normalized.includes('iec958') || normalized.includes('spdif')) return 'Digital audio';
    if (normalized.includes('analog-stereo') || normalized.includes('analog stereo')) return 'Speakers';
    return withoutPath
      .replace(/^alsa output[. ]/iu, '')
      .replace(/\.monitor$/iu, '')
      .replace(/\bmonitor\b/iu, '')
      .replace(/^usb[- ]/iu, '')
      .replace(/\bTechnologies\b/iu, '')
      .replace(/\bMicrophone(?:-\d+)?\b/iu, '')
      .replace(/analog stereo/iu, '')
      .replace(/pci-\d+\s+\d+\s+/iu, '')
      .replace(/\s+/gu, ' ')
      .trim() || 'System audio';
  }
  return withoutPath || label;
}

function shortSourceId(sourceName: string, index: number) {
  const videoMatch = sourceName.match(/\/dev\/(video\d+)/u);
  if (videoMatch?.[1]) return videoMatch[1];
  return `${index + 1}`;
}

function PreflightBlockingNotice({ status, blockingChecks }: { status: RecordingPreflightStatus | null; blockingChecks: RecordingPreflightCheck[] }) {
  const [copied, setCopied] = React.useState<string | null>(null);
  const missing = new Set(status?.missingTools ?? []);
  const toolIsBlocking = blockingChecks.some((check) => check.id === 'ffmpeg' || check.id === 'ffprobe');
  const commands = toolIsBlocking ? status?.installHint?.commands ?? [] : [];
  const copyCommand = (command: string) => {
    void navigator.clipboard?.writeText(command).then(() => {
      setCopied(command);
      window.setTimeout(() => setCopied((current) => (current === command ? null : current)), 2000);
    }).catch(() => undefined);
  };
  return (
    <div className="preflightBlocking" id="preflight-blocking-notice" data-ui-region="preflight-blocking-notice" role="alert">
      <Icon name="settings" />
      <div className="preflightBlockingBody">
        <strong>Rough Cut can't record yet.</strong>
        {blockingChecks.map((check) => (
          <p key={check.id} data-blocking-check={check.id}>{blockingCheckCopy(check)}</p>
        ))}
        {commands.length > 0 ? (
          <div className="preflightInstall" data-ui-region="preflight-install-hint">
            <span>{commands.length === 1 ? 'Install what is missing with this command in a terminal, then reopen Rough Cut:' : 'Install what is missing with the command for your system, then reopen Rough Cut:'}</span>
            {commands.map((entry) => (
              <div key={entry.family} className="preflightInstallRow">
                {commands.length > 1 ? <small>{entry.label}</small> : null}
                <code>{entry.command}</code>
                <button type="button" className="secondary compact" onClick={() => copyCommand(entry.command)}>{copied === entry.command ? 'Copied' : 'Copy'}</button>
              </div>
            ))}
            {missing.has('xdotool') || missing.has('xinput') ? <small>This also adds the cursor tools, so the cursor follows your recording.</small> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function blockingCheckCopy(check: RecordingPreflightCheck): string {
  switch (check.id) {
    case 'ffmpeg': return 'FFmpeg is not installed. It records and saves your video.';
    case 'ffprobe': return 'FFprobe is not installed. It comes with FFmpeg and checks your saved video.';
    case 'session': return 'You are on a Wayland desktop. Rough Cut records on X11 only: log out and choose the X11 / Xorg session at the login screen.';
    case 'destination': return `There is not enough free disk space to record safely. ${check.detail}.`;
    case 'mac-screen-permission': return check.detail;
    default: return `${check.label}: ${check.detail}`;
  }
}

function PreflightSummary({ status }: { status: RecordingPreflightStatus | null }) {
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const checks = status?.checks ?? [];
  const warnings = checks.filter((check) => check.severity !== 'ok');
  const statusLabel = status ? (warnings.length > 0 ? `${warnings.length} risk${warnings.length === 1 ? '' : 's'}` : 'Ready') : 'Checking';
  return (
    <section className={`preflightSummary ${status?.status ?? 'loading'}`} data-ui-region="recording-preflight-status" aria-live="polite">
      <div className="preflightCompactRow">
        <span className="preflightIcon" aria-hidden="true"><Icon name="settings" /></span>
        <span className="preflightLabel">Preflight</span>
        <span className={`preflightStatusPill ${warnings.length > 0 ? 'warn' : ''}`}>{statusLabel}</span>
        {status ? <span className="preflightMeta"><Icon name="display" /> {status.capture.width || 'unknown'} x {status.capture.height || 'unknown'}</span> : <span className="preflightMeta">Checking</span>}
        {status ? <span className="preflightMeta"><Icon name="timeline" /> {status.capture.fps} FPS</span> : null}
        {status ? (
          <button type="button" className="secondary compact preflightDetailsToggle" onClick={() => setDetailsOpen((open) => !open)} aria-expanded={detailsOpen}>
            <Icon name="sliders" /> {detailsOpen ? 'Hide' : checks.length}
          </button>
        ) : null}
      </div>
      {detailsOpen ? (
        <div className="preflightGrid details">
          {checks.map((check) => (
            <div key={check.id} className={`preflightCheck ${check.severity}`}>
              <strong>{check.label}</strong>
              <span>{check.detail}</span>
              {check.id === 'mac-screen-permission' && check.severity !== 'ok' ? (
                <button
                  type="button"
                  className="secondary compact"
                  onClick={() => (window.roughCut as any)?.openPermissionSettings?.('screen').catch(() => {})}
                >
                  Open System Settings
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function StateBanner({
  recording,
  elapsedMs,
  actionPending,
  actionPhase,
  error,
  warning,
  diagnosticsPath,
  onRetry,
  onOpenDiagnostics,
  onCopyDiagnosticsPath,
}: {
  recording: RecordingStatus;
  elapsedMs: number;
  actionPending: boolean;
  actionPhase: RecordingActionPhase;
  error: AppError | null;
  warning?: string | null;
  diagnosticsPath?: string | null;
  onRetry?: () => void;
  onOpenDiagnostics?: () => void;
  onCopyDiagnosticsPath?: () => void;
}) {
  const state = error ? 'error' : actionPending ? (actionPhase ?? (recording.state === 'recording' ? 'stopping' : 'starting')) : recording.state === 'recording' && recording.paused ? 'paused' : recording.state;
  const copy = stateCopy(recording, elapsedMs, state, error);

  return (
    <section className={`stateBanner ${state}`} data-recording-state={state} data-ui-region="state-banner" aria-live="polite">
      <div>
        <p className="eyebrow">{copy.label}</p>
        <h2>{copy.title}</h2>
      </div>
      <p>{copy.detail}</p>
      {error ? (
        <div className="stateBannerActions" data-ui-region="failure-actions">
          {onRetry ? <button type="button" className="secondary compact" onClick={onRetry}>Retry</button> : null}
          <button type="button" className="secondary compact" disabled={!diagnosticsPath} onClick={onOpenDiagnostics}>Open diagnostics</button>
          <button type="button" className="secondary compact" disabled={!diagnosticsPath} onClick={onCopyDiagnosticsPath}>Copy log path</button>
        </div>
      ) : null}
      {recording.state === 'saved' && recording.cameraError ? (
        <p className="warning">Camera was unavailable, so the screen recording was saved without webcam PiP: {recording.cameraError}</p>
      ) : null}
      {!error && warning ? (
        <p className="warning">{warning}</p>
      ) : null}
    </section>
  );
}

function stateCopy(recording: RecordingStatus, elapsedMs: number, state: string, error: AppError | null) {
  if (error) {
    return errorStateCopy(error);
  }
  if (state === 'starting') {
    return { label: 'Preparing capture', title: 'Starting recording...', detail: 'Locking the selected sources and opening the capture pipeline.' };
  }
  if (state === 'stopping') {
    return { label: 'Finalizing capture', title: 'Stopping...', detail: 'Saving media, remuxing the recording, and building the project file.' };
  }
  if (state === 'pausing') {
    return { label: 'Pausing capture', title: 'Pausing...', detail: 'Closing the current segment without saving paused time.' };
  }
  if (state === 'resuming') {
    return { label: 'Resuming capture', title: 'Resuming...', detail: 'Starting the next segment in the same take.' };
  }
  if (state === 'restarting') {
    return { label: 'Restarting capture', title: 'Restarting...', detail: 'Discarding this take and starting again with the same setup.' };
  }
  if (state === 'canceling') {
    return { label: 'Discarding capture', title: 'Canceling...', detail: 'Removing the current take and its temporary media.' };
  }
  if (recording.state === 'recording') {
    if (recording.paused) {
      return { label: 'Paused capture', title: `Paused ${formatElapsed(elapsedMs)}`, detail: 'Resume continues the same take without recording the pause.' };
    }
    return { label: 'Live capture', title: `Recording ${formatElapsed(elapsedMs)}`, detail: 'Stop when the take is complete. Source controls are locked while recording.' };
  }
  if (recording.state === 'saved') {
    return { label: 'Ready to review', title: 'Recording saved', detail: `Saved to: ${recording.outputPath}` };
  }
  return { label: 'Ready', title: 'Set up a recording or open a project', detail: 'Screen-only recording is the safe default; mic, system audio, camera, and region capture are optional.' };
}

function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useDialogFocusTrap<HTMLDivElement>(true, onClose);
  const shortcuts = [
    ['Space', 'Play or pause preview'],
    ['J / K / L', 'Slow playback, pause, speed up'],
    ['Timeline focus + arrows', 'Move playhead one frame; hold Shift for one second'],
    ['Trim / zoom focus + arrows', 'Nudge selected boundary one frame; hold Shift for one second'],
    ['[ / ]', 'Set trim start or end to playhead'],
    ['Ctrl/Cmd + E', 'Export with the selected preset'],
    ['Ctrl/Cmd + Enter', 'Finalize the transcript cleanup draft'],
    ['?', 'Show this shortcut sheet'],
    ['Ctrl/Cmd + Z', 'Undo last edit'],
    ['Ctrl/Cmd + Shift + Z', 'Redo last edit'],
  ];
  return (
    <div ref={dialogRef} className="shortcutsScrim" data-ui-region="shortcuts-dialog" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title" data-focus-trap="true">
      <section className="shortcutsDialog">
        <div className="shortcutsHeader">
          <div>
            <p className="eyebrow">Keyboard</p>
            <h2 id="shortcuts-title">Shortcuts</h2>
          </div>
          <button type="button" className="secondary compact" onClick={onClose}>Close</button>
        </div>
        <div className="shortcutsList">
          {shortcuts.map(([keys, label]) => (
            <div key={keys} className="shortcutRow">
              <kbd>{keys}</kbd>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function useDialogFocusTrap<T extends HTMLElement>(active: boolean, onEscape?: () => void) {
  const ref = React.useRef<T | null>(null);
  React.useEffect(() => {
    if (!active) return undefined;
    const root = ref.current;
    if (!root) return undefined;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusables = getFocusableElements(root);
    (focusables[0] ?? root).focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && onEscape) {
        event.preventDefault();
        onEscape();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusableElements(root);
      if (items.length === 0) {
        event.preventDefault();
        root.focus({ preventScroll: true });
        return;
      }
      const first = items[0] as HTMLElement;
      const last = items[items.length - 1] as HTMLElement;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    root.addEventListener('keydown', handleKeyDown);
    return () => {
      root.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [active, onEscape]);
  return ref;
}

function getFocusableElements(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>([
    'button:not([disabled])',
    '[href]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(','))).filter((element) => !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true');
}

type IconName = 'folder' | 'sparkle' | 'sliders' | 'undo' | 'redo' | 'record' | 'stop' | 'frame' | 'timeline' | 'cursor' | 'camera' | 'caption' | 'settings' | 'export' | 'display' | 'mic' | 'volume' | 'play' | 'pause' | 'zoom' | 'censor' | 'info';
type FrameAlignmentMode = 'left' | 'horizontal-center' | 'right' | 'top' | 'vertical-center' | 'bottom';
type ActiveTool = 'background' | 'frame' | 'camera' | 'cursor' | 'zoom' | 'audio' | 'captions' | 'censor' | 'graphics';

const ICON_COMPONENT_MAP: Record<IconName, PhosphorIconType> = {
  folder: PhosphorFolder,
  sparkle: PhosphorSparkle,
  sliders: PhosphorSlidersHorizontal,
  undo: PhosphorArrowCounterClockwise,
  redo: PhosphorArrowClockwise,
  record: PhosphorRecord,
  stop: PhosphorStop,
  frame: PhosphorFrameCorners,
  timeline: PhosphorFilmStrip,
  cursor: PhosphorCursorClick,
  camera: PhosphorVideoCamera,
  caption: PhosphorClosedCaptioning,
  settings: PhosphorGearSix,
  export: PhosphorExport,
  display: PhosphorMonitor,
  mic: PhosphorMicrophone,
  volume: PhosphorSpeakerHigh,
  play: PhosphorPlay,
  pause: PhosphorPause,
  zoom: PhosphorMagnifyingGlassPlus,
  censor: PhosphorEyeSlash,
  info: PhosphorInfo,
};

function Icon({ name }: { name: IconName }) {
  const Component = ICON_COMPONENT_MAP[name];
  return <Component size={20} weight="duotone" className="icon" aria-hidden />;
}


function ClipAudioIcon({ level }: { level: { volume: number; muted: boolean } }) {
  const Glyph = level.muted ? PhosphorSpeakerSlash : PhosphorSpeakerHigh;
  return <Glyph size={12} weight="fill" className="clipAudioIcon" aria-label={level.muted ? 'Audio muted' : 'Audio level changed'} role="img" />;
}

function ToolRail({ active, onSelect, panelOpen, onTogglePanel }: { active: ActiveTool; onSelect: (tool: ActiveTool) => void; panelOpen: boolean; onTogglePanel: () => void }) {
  const tools: Array<{ id: ActiveTool; icon: PhosphorIconType; label: string }> = [
    { id: 'background', icon: PhosphorImage, label: 'Background' },
    { id: 'frame', icon: PhosphorFrameCorners, label: 'Frame' },
    { id: 'camera', icon: PhosphorVideoCamera, label: 'Camera' },
    { id: 'cursor', icon: PhosphorCursor, label: 'Cursor' },
    { id: 'zoom', icon: PhosphorMagnifyingGlassPlus, label: 'Zoom' },
    { id: 'audio', icon: PhosphorSpeakerHigh, label: 'Audio' },
    { id: 'captions', icon: PhosphorClosedCaptioning, label: 'Captions' },
    { id: 'censor', icon: PhosphorEyeSlash, label: 'Censor' },
    { id: 'graphics', icon: PhosphorTextAa, label: 'Graphics' },
  ];
  return (
    <nav className="toolRail" aria-label="Editor tools" data-panel-state={panelOpen ? 'expanded' : 'collapsed'}>
      {tools.map((tool) => (
        <button key={tool.id} type="button" className={tool.id === active ? 'toolButton active' : 'toolButton'} onClick={() => onSelect(tool.id)} aria-label={tool.label} aria-pressed={tool.id === active}>
          <tool.icon size={24} weight="duotone" className="icon" aria-hidden />
          <span className="toolButtonLabel" aria-hidden="true">{tool.label}</span>
        </button>
      ))}
      <button
        type="button"
        className="toolPanelToggle"
        onClick={onTogglePanel}
        aria-pressed={panelOpen}
        aria-label={panelOpen ? 'Collapse tool panel' : 'Expand tool panel'}
        title={panelOpen ? 'Collapse tool panel' : 'Expand tool panel'}
      >
        {panelOpen ? <PhosphorCaretLeft size={18} weight="bold" aria-hidden /> : <PhosphorCaretRight size={18} weight="bold" aria-hidden />}
        <span>{panelOpen ? 'Hide' : 'Show'}</span>
      </button>
    </nav>
  );
}

function InspectorSection({ id, title, children, description, muted = false, action }: { id: InspectorGroupId | string; title: string; children: React.ReactNode; description?: string; muted?: boolean; action?: React.ReactNode }) {
  return (
    <section className={`inspectorSection ${muted ? 'mutedSection' : ''}`} data-inspector-group={id} aria-label={title}>
      <div className="inspectorSectionHead">
        <p className="eyebrow">
          {title}
          {/* Guidance lives behind an info mark, not as a paragraph inside the tool panel. */}
          {description ? <span className="inspectorInfo" title={description} aria-label={description} role="img"><PhosphorInfo size={15} weight="regular" aria-hidden /></span> : null}
        </p>
        {action ? <div className="inspectorSectionAction">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

function AlignmentButtonRow({ disabled = false, onAlign }: { disabled?: boolean; onAlign: (mode: FrameAlignmentMode) => void }) {
  const actions: Array<{ mode: FrameAlignmentMode; label: string; short: string }> = [
    { mode: 'left', label: 'Align left', short: 'L' },
    { mode: 'horizontal-center', label: 'Align horizontal center', short: 'HC' },
    { mode: 'right', label: 'Align right', short: 'R' },
    { mode: 'top', label: 'Align top', short: 'T' },
    { mode: 'vertical-center', label: 'Align vertical center', short: 'VC' },
    { mode: 'bottom', label: 'Align bottom', short: 'B' },
  ];
  return (
    <div className="alignmentButtonRow" role="group" aria-label="Align frame">
      {actions.map((action) => (
        <button key={action.mode} type="button" disabled={disabled} title={action.label} aria-label={action.label} onClick={() => onAlign(action.mode)}>
          {action.short}
        </button>
      ))}
    </div>
  );
}

function InspectorSelectPreview({ value }: { value: string }) {
  if (value === 'corner-tl' || value === 'corner-tr' || value === 'corner-bl' || value === 'corner-br' || value === 'center') {
    return <span className={`selectPreview selectPreviewPosition ${value}`} aria-hidden="true"><span /></span>;
  }
  if (value === 'circle' || value === 'square' || value === 'rounded') {
    return <span className={`selectPreview selectPreviewShape ${value}`} aria-hidden="true" />;
  }
  if (value === 'free') {
    return <span className="selectPreview selectPreviewAspect free" aria-hidden="true" />;
  }
  if (/^\d+:\d+$/.test(value)) {
    const [width = 1, height = 1] = value.split(':').map((part) => Number(part));
    const aspect = Number.isFinite(width) && Number.isFinite(height) && height > 0 ? width / height : 1;
    return <span className="selectPreview selectPreviewAspect" style={{ '--preview-aspect': aspect } as React.CSSProperties} aria-hidden="true" />;
  }
  return <span className="selectPreview selectPreviewGeneric" aria-hidden="true" />;
}

function InspectorSelect<T extends string>({ label, value, options, disabled = false, onChange }: { label: string; value: T; options: ReadonlyArray<{ value: T; label: string }>; disabled?: boolean; onChange: (value: T) => void }) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLLabelElement | null>(null);
  const selected = options.find((option) => option.value === value) ?? options[0];
  React.useEffect(() => {
    if (!open) return undefined;
    const closeOnPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnPointerDown);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnPointerDown);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);
  const commit = (next: T) => {
    onChange(next);
    setOpen(false);
  };
  return (
    <label ref={rootRef} className={`field inspectorField inspectorSelectField ${open ? 'open' : ''}`}>
      <span>{label}</span>
      <select className="nativeInspectorSelect" value={value} disabled={disabled} onChange={(event) => onChange(event.currentTarget.value as T)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <button
        type="button"
        className="inspectorSelectButton"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="inspectorSelectValue">{selected?.label ?? value}</span>
        <span className="inspectorSelectChevron" aria-hidden="true" />
      </button>
      {open ? (
        <div className="inspectorSelectMenu" role="listbox" aria-label={label}>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              className={option.value === value ? 'inspectorSelectOption selected' : 'inspectorSelectOption'}
              onClick={() => commit(option.value)}
            >
              <InspectorSelectPreview value={option.value} />
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </label>
  );
}

function InspectorSlider({ label, value, min, max, step, unit = '', disabled = false, onChange }: { label: string; value: number; min: number; max: number; step: number; unit?: string; disabled?: boolean; onChange: (value: number) => void }) {
  return <RangeField label={label} value={value} min={min} max={max} step={step} unit={unit} disabled={disabled} onChange={onChange} />;
}

function InspectorToggle({ label, checked, disabled = false, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="toggleField inspectorToggle">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.currentTarget.checked)} />
    </label>
  );
}

function safeCameraSourceSize(sourceSize: { width: number; height: number }): { width: number; height: number } {
  return {
    width: Math.max(1, Math.round(Number.isFinite(sourceSize.width) ? sourceSize.width : 1280)),
    height: Math.max(1, Math.round(Number.isFinite(sourceSize.height) ? sourceSize.height : 720)),
  };
}

function aspectValue(aspect: CropAspectRatio): number | null {
  if (aspect === '16:9') return 16 / 9;
  if (aspect === '9:16') return 9 / 16;
  if (aspect === '1:1') return 1;
  if (aspect === '4:3') return 4 / 3;
  return null;
}

function defaultCameraCrop(sourceSize: { width: number; height: number }, enabled = false, aspectRatio: CropAspectRatio = 'free'): RegionCrop {
  const source = safeCameraSourceSize(sourceSize);
  return { enabled, x: 0, y: 0, width: source.width, height: source.height, aspectRatio };
}

function normalizeCameraCrop(crop: RegionCrop | null | undefined, sourceSize: { width: number; height: number }): RegionCrop {
  const source = safeCameraSourceSize(sourceSize);
  const base = crop ?? defaultCameraCrop(source);
  const width = Math.max(1, Math.min(source.width, Math.round(base.width)));
  const height = Math.max(1, Math.min(source.height, Math.round(base.height)));
  return {
    enabled: Boolean(base.enabled),
    x: Math.max(0, Math.min(source.width - width, Math.round(base.x))),
    y: Math.max(0, Math.min(source.height - height, Math.round(base.y))),
    width,
    height,
    aspectRatio: base.aspectRatio ?? 'free',
    ...(base.followCursor ? { followCursor: true } : {}),
  };
}

function baseCropSizeForAspect(sourceSize: { width: number; height: number }, aspectRatio: CropAspectRatio): { width: number; height: number } {
  const source = safeCameraSourceSize(sourceSize);
  const targetAspect = aspectValue(aspectRatio) ?? source.width / source.height;
  if (source.width / source.height > targetAspect) {
    return { width: Math.max(1, Math.round(source.height * targetAspect)), height: source.height };
  }
  return { width: source.width, height: Math.max(1, Math.round(source.width / targetAspect)) };
}

function cropCenter(crop: RegionCrop): { x: number; y: number } {
  return { x: crop.x + crop.width / 2, y: crop.y + crop.height / 2 };
}

function makeCameraCrop(
  sourceSize: { width: number; height: number },
  options: { enabled: boolean; aspectRatio: CropAspectRatio; zoom: number; centerX?: number; centerY?: number },
): RegionCrop {
  const source = safeCameraSourceSize(sourceSize);
  const base = baseCropSizeForAspect(source, options.aspectRatio);
  const zoom = Math.max(1, Math.min(4, options.zoom));
  const width = Math.max(1, Math.min(source.width, Math.round(base.width / zoom)));
  const height = Math.max(1, Math.min(source.height, Math.round(base.height / zoom)));
  const centerX = Number.isFinite(options.centerX) ? options.centerX as number : source.width / 2;
  const centerY = Number.isFinite(options.centerY) ? options.centerY as number : source.height / 2;
  return {
    enabled: options.enabled,
    x: Math.max(0, Math.min(source.width - width, Math.round(centerX - width / 2))),
    y: Math.max(0, Math.min(source.height - height, Math.round(centerY - height / 2))),
    width,
    height,
    aspectRatio: options.aspectRatio,
  };
}

function cameraCropZoomPercent(crop: RegionCrop, sourceSize: { width: number; height: number }): number {
  const base = baseCropSizeForAspect(sourceSize, crop.aspectRatio);
  const zoom = Math.max(base.width / crop.width, base.height / crop.height);
  return Math.round(Math.max(1, Math.min(4, zoom)) * 100);
}

function cameraCropPanPercent(crop: RegionCrop, axis: 'x' | 'y', sourceSize: { width: number; height: number }): number {
  const source = safeCameraSourceSize(sourceSize);
  const max = axis === 'x' ? source.width - crop.width : source.height - crop.height;
  if (max <= 0) return 50;
  return Math.round(((axis === 'x' ? crop.x : crop.y) / max) * 100);
}

function setCameraCropPan(crop: RegionCrop, axis: 'x' | 'y', percent: number, sourceSize: { width: number; height: number }): RegionCrop {
  const source = safeCameraSourceSize(sourceSize);
  const value = Math.max(0, Math.min(100, percent)) / 100;
  if (axis === 'x') {
    return normalizeCameraCrop({ ...crop, x: Math.round((source.width - crop.width) * value) }, source);
  }
  return normalizeCameraCrop({ ...crop, y: Math.round((source.height - crop.height) * value) }, source);
}

function hasCropPanRange(crop: RegionCrop, axis: 'x' | 'y', sourceSize: { width: number; height: number }): boolean {
  const source = safeCameraSourceSize(sourceSize);
  return axis === 'x' ? source.width > crop.width : source.height > crop.height;
}

function inferFrameAspect(frame: NormalizedRect | null, canvasAspectRatio: ProjectAspectRatio, fallback: CameraAspectRatio): CameraFrameAspectRatio {
  if (!frame) return fallback;
  const [canvasW, canvasH] = aspectRatioDims(canvasAspectRatio);
  const ratio = (frame.w * canvasW) / Math.max(0.0001, frame.h * canvasH);
  const candidates: Array<{ value: CameraAspectRatio; ratio: number }> = [
    { value: '16:9', ratio: 16 / 9 },
    { value: '9:16', ratio: 9 / 16 },
    { value: '1:1', ratio: 1 },
    { value: '4:3', ratio: 4 / 3 },
  ];
  const match = candidates.find((candidate) => Math.abs(candidate.ratio - ratio) < 0.035);
  return match?.value ?? 'free';
}

function defaultNormalizedCameraFrame(camera: CameraPresentation, canvasAspectRatio: ProjectAspectRatio): NormalizedRect {
  const [canvasW, canvasH] = aspectRatioDims(canvasAspectRatio);
  const rect = getCameraLayoutRect(camera, canvasW, canvasH);
  return {
    x: rect.x / canvasW,
    y: rect.y / canvasH,
    w: rect.width / canvasW,
    h: rect.height / canvasH,
  };
}

function defaultNormalizedScreenFrame(
  background: RecordingBackgroundStyle,
  canvasAspectRatio: ProjectAspectRatio,
  sourceSize: { width: number; height: number },
): NormalizedRect {
  const canvas = getStyledCanvasResolution({
    aspectRatio: canvasAspectRatio,
    sourceWidth: sourceSize.width,
    sourceHeight: sourceSize.height,
    longEdge: 1280,
  });
  const padding = Math.max(0, Math.min(background.bgPadding, Math.min(canvas.width, canvas.height) / 2 - 2));
  const maxWidth = canvas.width - padding * 2;
  const maxHeight = canvas.height - padding * 2;
  const scale = Math.min(maxWidth / sourceSize.width, maxHeight / sourceSize.height);
  const width = sourceSize.width * scale;
  const height = sourceSize.height * scale;
  return {
    x: (canvas.width - width) / 2 / canvas.width,
    y: (canvas.height - height) / 2 / canvas.height,
    w: width / canvas.width,
    h: height / canvas.height,
  };
}

function alignNormalizedFrame(frame: NormalizedRect, mode: FrameAlignmentMode): NormalizedRect {
  const next = { ...frame };
  if (mode === 'left') next.x = 0;
  if (mode === 'horizontal-center') next.x = (1 - frame.w) / 2;
  if (mode === 'right') next.x = 1 - frame.w;
  if (mode === 'top') next.y = 0;
  if (mode === 'vertical-center') next.y = (1 - frame.h) / 2;
  if (mode === 'bottom') next.y = 1 - frame.h;
  return {
    ...next,
    x: clampUnit(next.x),
    y: clampUnit(next.y),
    w: clampUnit(next.w, 0.05),
    h: clampUnit(next.h, 0.05),
  };
}

function CursorStylePicker({ value, disabled = false, onChange }: { value: CursorStyle; disabled?: boolean; onChange: (value: CursorStyle) => void }) {
  return (
    <div className="segmentedPicker" role="radiogroup" aria-label="Cursor style">
      {CURSOR_STYLE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          disabled={disabled}
          className={`segmentedOption cursorStyleOption cursorStyle-${option.value}${value === option.value ? ' active' : ''}`}
          onClick={() => onChange(option.value)}
          data-cursor-style={option.value}
        >
          <span className="cursorStyleSwatch" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22">
              {option.value === 'spotlight' ? <circle cx="12" cy="14" r="9" fill="rgba(122,167,255,0.28)" /> : null}
              <path d="m6 3 11 11-5 1.2L9.4 20 6 3Z" fill="#ffffff" stroke={option.value === 'spotlight' ? '#7AA7FF' : '#333A46'} strokeWidth={option.value === 'spotlight' ? 1.6 : 1.2} opacity={option.value === 'subtle' ? 0.6 : 1} />
            </svg>
          </span>
          <span className="segmentedLabel">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

function EmptyState({ icon, title, description, action, size = 'default' }: { icon: IconName; title: string; description?: string; action?: { label: string; onClick: () => void; disabled?: boolean }; size?: 'default' | 'compact' }) {
  return (
    <div className={`emptyState emptyState-${size}`} role="status">
      <span className="emptyStateIcon" aria-hidden="true"><Icon name={icon} /></span>
      <p className="emptyStateTitle">{title}</p>
      {description ? <p className="emptyStateDescription">{description}</p> : null}
      {action ? (
        <button type="button" className="secondary compact emptyStateAction" disabled={action.disabled} onClick={action.onClick}>
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

function CursorClickEffectPicker({ value, disabled = false, onChange }: { value: ClickEffect; disabled?: boolean; onChange: (value: ClickEffect) => void }) {
  return (
    <div className="segmentedPicker" role="radiogroup" aria-label="Click effect">
      {CURSOR_CLICK_EFFECT_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          disabled={disabled}
          className={`segmentedOption clickEffectOption clickEffect-${option.value}${value === option.value ? ' active' : ''}`}
          onClick={() => onChange(option.value)}
          data-click-effect={option.value}
        >
          <span className="cursorStyleSwatch" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22">
              {option.value === 'ring' ? <circle cx="12" cy="12" r="8" fill="none" stroke="#7AA7FF" strokeWidth="2" /> : null}
              {option.value === 'ripple' ? <circle cx="12" cy="12" r="8" fill="rgba(122,167,255,0.36)" /> : null}
              {option.value === 'none' ? <path d="M5 5l14 14M5 19L19 5" stroke="#6b7280" strokeWidth="1.6" strokeLinecap="round" /> : null}
            </svg>
          </span>
          <span className="segmentedLabel">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

type CameraThumbProps = {
  position: CameraPosition;
  shape: CameraShape;
  size: number;
  roundness: number;
  visible: boolean;
};

type TemplateThumbnailProps = {
  aspectRatio: ProjectAspectRatio;
  screenFrame: NormalizedRect;
  cameraFrame: NormalizedRect;
  camera: CameraThumbProps;
};

function TemplateThumbnail({ aspectRatio, screenFrame, cameraFrame, camera }: TemplateThumbnailProps) {
  const [aspectW, aspectH] = aspectRatioDims(aspectRatio);
  const vbW = aspectW * 100;
  const vbH = aspectH * 100;
  const minDim = Math.min(vbW, vbH);
  const cameraRadius = camera.shape === 'square' ? 0 : camera.shape === 'circle' ? minDim * 0.5 : minDim * 0.045;

  return (
    <svg
      className="templateThumbSvg"
      viewBox={`0 0 ${vbW} ${vbH}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ aspectRatio: `${aspectW} / ${aspectH}` }}
      role="img"
      aria-hidden="true"
    >
      {/* Canvas outline — represents the aspect ratio. No fill, just a
          thin border so the dot reads against any card background. */}
      <rect
        x={2}
        y={2}
        width={vbW - 4}
        height={vbH - 4}
        rx={minDim * 0.06}
        ry={minDim * 0.06}
        fill="rgba(255, 255, 255, 0.04)"
        stroke="rgba(255, 255, 255, 0.32)"
        strokeWidth={1.5}
      />
      <rect
        x={screenFrame.x * vbW}
        y={screenFrame.y * vbH}
        width={screenFrame.w * vbW}
        height={screenFrame.h * vbH}
        rx={minDim * 0.045}
        ry={minDim * 0.045}
        fill="rgba(255, 255, 255, 0.14)"
        stroke="rgba(255, 255, 255, 0.42)"
        strokeWidth={1.5}
      />
      <path
        d={`M ${(screenFrame.x + screenFrame.w * 0.12) * vbW} ${(screenFrame.y + screenFrame.h * 0.5) * vbH} H ${(screenFrame.x + screenFrame.w * 0.88) * vbW}`}
        stroke="rgba(255, 255, 255, 0.58)"
        strokeWidth={Math.max(1.2, minDim * 0.018)}
        strokeLinecap="round"
      />
      {camera.visible !== false ? (
        <rect
          x={cameraFrame.x * vbW}
          y={cameraFrame.y * vbH}
          width={cameraFrame.w * vbW}
          height={cameraFrame.h * vbH}
          rx={cameraRadius}
          ry={cameraRadius}
          fill="var(--accent)"
        />
      ) : null}
    </svg>
  );
}

function templateMetaLine(_aspectRatio: string, layoutLabel: string): string {
  return layoutLabel;
}

function builtInTemplateThumbnailProps(
  template: typeof RECORDING_TEMPLATE_PRESETS[number],
  _override?: RecordingTemplateOverride,
): TemplateThumbnailProps {
  const camera = template.camera;
  return {
    aspectRatio: template.aspectRatio,
    screenFrame: template.screenFrame,
    cameraFrame: template.cameraFrame,
    camera: {
      position: camera.position,
      shape: camera.shape,
      size: camera.size,
      roundness: camera.roundness,
      visible: camera.visible,
    },
  };
}


function TemplatePresetGrid({
  disabled = false,
  value,
  onSelect,
  userTemplates = [],
  appliedUserTemplateId = null,
  onApplyUserTemplate,
  onSaveUserTemplate,
  onRenameUserTemplate,
  onDeleteUserTemplate,
  canSave = false,
}: {
  disabled?: boolean;
  value?: string;
  onSelect?: (id: string) => void;
  userTemplates?: UserRecordingTemplate[];
  appliedUserTemplateId?: string | null;
  onApplyUserTemplate?: (template: UserRecordingTemplate) => void;
  onSaveUserTemplate?: (label: string) => Promise<void> | void;
  onRenameUserTemplate?: (id: string, label: string) => Promise<void> | void;
  onDeleteUserTemplate?: (id: string) => Promise<void> | void;
  canSave?: boolean;
}) {
  const [savePending, setSavePending] = React.useState(false);
  const [saveLabel, setSaveLabel] = React.useState('');
  const [renamingId, setRenamingId] = React.useState<string | null>(null);
  const [renameLabel, setRenameLabel] = React.useState('');
  const [pendingDeleteId, setPendingDeleteId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const saveInputRef = React.useRef<HTMLInputElement | null>(null);
  const renameInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (savePending) saveInputRef.current?.focus();
  }, [savePending]);
  React.useEffect(() => {
    if (renamingId) {
      renameInputRef.current?.focus();
      renameInputRef.current?.select();
    }
  }, [renamingId]);

  const closeSave = () => { setSavePending(false); setSaveLabel(''); };
  const closeRename = () => { setRenamingId(null); setRenameLabel(''); };

  const commitSave = async () => {
    const label = saveLabel.trim();
    if (!label || !onSaveUserTemplate) { closeSave(); return; }
    setBusy(true);
    try { await onSaveUserTemplate(label); closeSave(); } finally { setBusy(false); }
  };

  const commitRename = async () => {
    const label = renameLabel.trim();
    if (!renamingId || !label || !onRenameUserTemplate) { closeRename(); return; }
    setBusy(true);
    try { await onRenameUserTemplate(renamingId, label); closeRename(); } finally { setBusy(false); }
  };

  const commitDelete = async (id: string) => {
    if (!onDeleteUserTemplate) return;
    setBusy(true);
    try { await onDeleteUserTemplate(id); setPendingDeleteId(null); } finally { setBusy(false); }
  };

  const inputsDisabled = disabled || busy;
  const showSavedSection = userTemplates.length > 0 || onSaveUserTemplate != null;

  return (
    <div className="inspectorPresetGroup" data-template-preset-grid="true">
      <div className="templateGrid" aria-label="Recording templates">
        {RECORDING_TEMPLATE_PRESETS.map((template) => {
          return (
          <button
            type="button"
            key={template.id}
            aria-label={template.label}
            aria-pressed={value === template.id}
            className={value === template.id ? 'templateCard active' : 'templateCard'}
            disabled={disabled}
            data-template-id={template.id}
            onClick={() => onSelect?.(template.id)}
            title={template.description}
          >
            <span className="templateCardFrame" aria-hidden="true">
              <TemplateThumbnail {...builtInTemplateThumbnailProps(template)} />
            </span>
            <span className="templateCardText">
              <span className="templateCardLabel">{template.label}</span>
              <span className="templateCardMeta">{templateMetaLine(template.aspectRatio, template.layoutLabel)}</span>
            </span>
          </button>
          );
        })}
      </div>

      {showSavedSection ? (
        <>
          <div className="templateGridDivider" role="presentation">
            <span>Saved</span>
            <span className="templateGridDividerCount" aria-label={`${userTemplates.length} saved`}>{userTemplates.length}</span>
          </div>
          <ul className="presetList" aria-label="Saved presets" data-user-template-grid="true">
            {userTemplates.map((template) => {
              const isActive = appliedUserTemplateId === template.id;
              const isRenaming = renamingId === template.id;
              const isPendingDelete = pendingDeleteId === template.id;
              if (isRenaming) {
                return (
                  <li key={template.id} className="presetRow editing" data-user-template-id={template.id}>
                    <input
                      ref={renameInputRef}
                      className="presetRowInput"
                      type="text"
                      value={renameLabel}
                      maxLength={40}
                      disabled={inputsDisabled}
                      onChange={(e) => setRenameLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); commitRename(); }
                        else if (e.key === 'Escape') { e.preventDefault(); closeRename(); }
                      }}
                      onBlur={() => commitRename()}
                      aria-label="Rename preset"
                    />
                  </li>
                );
              }
              if (isPendingDelete) {
                return (
                  <li key={template.id} className="presetRow confirming" data-user-template-id={template.id}>
                    <span className="presetRowConfirmTitle">Delete &ldquo;{template.label}&rdquo;?</span>
                    <div className="presetRowConfirmActions">
                      <button type="button" className="presetRowConfirmButton danger" disabled={inputsDisabled} onClick={() => commitDelete(template.id)}>Delete</button>
                      <button type="button" className="presetRowConfirmButton" disabled={inputsDisabled} onClick={() => setPendingDeleteId(null)}>Cancel</button>
                    </div>
                  </li>
                );
              }
              return (
                <li
                  key={template.id}
                  className={isActive ? 'presetRow active' : 'presetRow'}
                  data-user-template-id={template.id}
                >
                  <button
                    type="button"
                    className="presetRowLabel"
                    aria-label={`Apply ${template.label}`}
                    aria-pressed={isActive}
                    disabled={disabled}
                    title={`Apply ${template.label}`}
                    onClick={() => onApplyUserTemplate?.(template)}
                  >
                    {isActive ? <span className="presetRowActiveDot" aria-hidden="true" /> : null}
                    <span className="presetRowName">{template.label || 'Untitled preset'}</span>
                  </button>
                  <button
                    type="button"
                    className="presetRowAction"
                    aria-label={`Rename ${template.label}`}
                    title="Rename"
                    disabled={inputsDisabled}
                    onClick={() => { setRenamingId(template.id); setRenameLabel(template.label); }}
                  >
                    <PhosphorPencilSimple size={13} weight="duotone" />
                  </button>
                  <button
                    type="button"
                    className="presetRowAction danger"
                    aria-label={`Delete ${template.label}`}
                    title="Delete"
                    disabled={inputsDisabled}
                    onClick={() => setPendingDeleteId(template.id)}
                  >
                    <PhosphorTrash size={13} weight="duotone" />
                  </button>
                </li>
              );
            })}
          </ul>
          {onSaveUserTemplate ? (
            <div className="presetSaveRow" data-template-add-form="true">
              <input
                ref={saveInputRef}
                className="presetSaveInput"
                type="text"
                value={saveLabel}
                placeholder="Name a new preset…"
                maxLength={40}
                disabled={inputsDisabled || !canSave}
                onChange={(e) => { setSaveLabel(e.target.value); if (!savePending) setSavePending(true); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); commitSave(); }
                  else if (e.key === 'Escape') { e.preventDefault(); closeSave(); }
                }}
                onFocus={() => setSavePending(true)}
                aria-label="New preset name"
              />
              <button
                type="button"
                className="presetSaveButton"
                disabled={disabled || busy || !canSave || !saveLabel.trim()}
                title={canSave ? 'Save current settings as a preset' : 'Open a recording to save a preset'}
                onClick={() => commitSave()}
              >
                Save
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function InspectorActionRow({ children, region }: { children: React.ReactNode; region?: string }) {
  return <div className="actionsArea inspectorActionRow" data-ui-region={region}>{children}</div>;
}

/** A centre line with an arrow each way: the cut edge opens and the rest moves over. Kept to a few bold strokes so it holds up at toolbar size. */
function RippleTrimIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v16" />
      <path d="M9 12H3.5" />
      <path d="M6.5 8.5 3 12l3.5 3.5" />
      <path d="M15 12h5.5" />
      <path d="M17.5 8.5 21 12l-3.5 3.5" />
    </svg>
  );
}

const PLAYHEAD_KEY_PREFIX = 'roughCut.playhead:';
function readSavedPlayhead(projectPath: string): number {
  try {
    const value = Number(window.localStorage.getItem(PLAYHEAD_KEY_PREFIX + projectPath));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch { return 0; }
}
function writeSavedPlayhead(projectPath: string, sec: number) {
  try { window.localStorage.setItem(PLAYHEAD_KEY_PREFIX + projectPath, String(Math.round(sec * 1000) / 1000)); } catch { /* storage unavailable */ }
}

function EditorToolBoard({ activeTool, project, fps, background, cameraPresentation, screenFrame = null, cameraFrame = null, cameraCrop = null, cameraSourceSize = { width: 1280, height: 720 }, screenCrop = null, screenSourceSize = { width: 1280, height: 720 }, cursorPresentation, hasCamera = false, aspectRatio = 'auto', disabled = false, trimInfo, timelineWarning = null, cutRanges = [], userTemplates = [], recordingTemplateOverrides = {}, appliedTemplatePresetId = null, appliedUserTemplateId = null, onProjectChange, onBackgroundChange, onCameraPresentationChange, onCameraPresentationAndFrameChange, onCameraCropAndFrameChange, onCameraCropChange, onScreenCropChange, onCursorPresentationChange, onScreenFrameChange, onCameraFrameChange, onAspectRatioChange, onTemplatePresetSelect, onApplyUserTemplate, onSaveUserTemplate, onRenameUserTemplate, onDeleteUserTemplate, onResetTrim, onRestoreOriginal, onRemoveCutRange, onClearCutRanges, censorCount = 0, censorDrawArmed = false, onCensorDrawArmedChange, selectedCensorId = null, selectedCensorSoftness = 0, onCensorSoftnessChange, selectedCensorFollows = false, censorTrackBusy = false, censorTrackStatus = null, onCensorTrack, onCensorClearTrack, framingHoldCount = 0, framingHoldSelected = false, onAddFramingHold }: { activeTool: ActiveTool; project?: ProjectState; fps?: number; currentTimeSec?: number; background?: RecordingBackgroundStyle; cameraPresentation?: CameraPresentation; screenFrame?: NormalizedRect | null; cameraFrame?: NormalizedRect | null; cameraCrop?: RegionCrop | null; cameraSourceSize?: { width: number; height: number }; screenCrop?: RegionCrop | null; screenSourceSize?: { width: number; height: number }; cursorPresentation?: CursorPresentation; hasCamera?: boolean; aspectRatio?: ProjectAspectRatio; disabled?: boolean; selectedZoomMarker?: ZoomMarker | null; trimInfo?: TrimInfo; timelineWarning?: string | null; cutRanges?: CutRange[]; userTemplates?: UserRecordingTemplate[]; recordingTemplateOverrides?: Record<string, RecordingTemplateOverride>; appliedTemplatePresetId?: string | null; appliedUserTemplateId?: string | null; onProjectChange?: (next: ProjectState, options?: ProjectChangeOptions) => void; onBackgroundChange?: (patch: Partial<RecordingBackgroundStyle>) => void; onCameraPresentationChange?: (patch: Partial<CameraPresentation>) => void; onCameraPresentationAndFrameChange?: (patch: Partial<CameraPresentation>, frame: { x: number; y: number; w: number; h: number }) => void; onCameraCropAndFrameChange?: (crop: RegionCrop, frame: { x: number; y: number; w: number; h: number }, patch: Partial<CameraPresentation>) => void; onCameraCropChange?: (crop: RegionCrop | null) => void; onScreenCropChange?: (crop: RegionCrop | null) => void; onCursorPresentationChange?: (patch: Partial<CursorPresentation>) => void; onScreenFrameChange?: (frame: { x: number; y: number; w: number; h: number } | null) => void; onCameraFrameChange?: (frame: { x: number; y: number; w: number; h: number } | null) => void; onAspectRatioChange?: (ratio: ProjectAspectRatio) => void; onTemplatePresetSelect?: (templateId: string) => void; onApplyUserTemplate?: (template: UserRecordingTemplate) => void; onSaveUserTemplate?: (label: string) => Promise<void> | void; onRenameUserTemplate?: (id: string, label: string) => Promise<void> | void; onDeleteUserTemplate?: (id: string) => Promise<void> | void; onZoomMarkerStrengthChange?: (markerId: string, strength: number) => void; onResetTrim?: () => void; onRestoreOriginal?: () => void; onRemoveCutRange?: (cutRangeId: string) => void; onClearCutRanges?: () => void; censorCount?: number; censorDrawArmed?: boolean; onCensorDrawArmedChange?: (armed: boolean) => void; selectedCensorId?: string | null; selectedCensorSoftness?: number; onCensorSoftnessChange?: (censorId: string, softness: number) => void; selectedCensorFollows?: boolean; censorTrackBusy?: boolean; censorTrackStatus?: string | null; onCensorTrack?: (censorId: string) => void; onCensorClearTrack?: (censorId: string) => void; framingHoldCount?: number; framingHoldSelected?: boolean; onAddFramingHold?: () => Promise<void> | void }) {
  void recordingTemplateOverrides;
  const bg = background ?? DEFAULT_RECORDING_BACKGROUND;
  const camera = cameraPresentation ?? DEFAULT_CAMERA_PRESENTATION;
  const cursor = cursorPresentation ?? DEFAULT_CURSOR_PRESENTATION;
  const projectLoaded = Boolean(project?.recording);
  const activeBackgroundPreset = RECORDING_BACKGROUND_PRESETS.find((preset) => preset.style.bgImage ? preset.style.bgImage === bg.bgImage : (preset.style.bgColor === bg.bgColor && preset.style.bgGradient === bg.bgGradient))?.id;
  const activeTemplatePreset = appliedTemplatePresetId ?? findRecordingTemplatePresetId(aspectRatio, bg);
  const handleTemplatePresetSelect = (templateId: string) => {
    if (onTemplatePresetSelect) {
      onTemplatePresetSelect(templateId);
      return;
    }
    const applied = applyRecordingTemplatePreset(bg, templateId);
    if (!applied) return;
    onAspectRatioChange?.(applied.aspectRatio);
    onBackgroundChange?.(applied.background);
    onCameraPresentationChange?.(applied.camera);
    onCameraFrameChange?.(applied.cameraFrame);
  };
  // ---- Studio inspector: one tab per job, matching the approved mockup. ----
  const recordingThumbUrl = (() => {
    const asset = project?.document.assets?.find((item) => item.type === 'recording');
    const thumb = typeof asset?.thumbnailPath === 'string' ? asset.thumbnailPath : null;
    return thumb && thumb.startsWith('/') ? `media://file/${encodeURIComponent(thumb)}` : null;
  })();

  // Screen crop (Story · 9:16 framing) lives under Frame → More.
  const screenSource = safeCameraSourceSize(screenSourceSize);
  const activeScreenCrop = normalizeCameraCrop(screenCrop, screenSource);
  const screenCropZoom = cameraCropZoomPercent(activeScreenCrop, screenSource);
  const screenCropPanX = cameraCropPanPercent(activeScreenCrop, 'x', screenSource);
  const screenCropPanY = cameraCropPanPercent(activeScreenCrop, 'y', screenSource);
  const screenCropControlsDisabled = disabled || !projectLoaded || !activeScreenCrop.enabled;
  const screenCropFollows = activeScreenCrop.enabled && activeScreenCrop.followCursor === true;
  // While the crop follows the cursor, X/Y only set where it rests when there
  // is no cursor data, so they are locked to avoid looking like they do nothing.
  const screenCropXDisabled = screenCropControlsDisabled || screenCropFollows || !hasCropPanRange(activeScreenCrop, 'x', screenSource);
  const screenCropYDisabled = screenCropControlsDisabled || screenCropFollows || !hasCropPanRange(activeScreenCrop, 'y', screenSource);
  // Zoom/aspect edits rebuild the crop; keep its cursor-follow setting.
  const updateScreenCrop = (crop: RegionCrop) => onScreenCropChange?.(normalizeCameraCrop({ followCursor: activeScreenCrop.followCursor, ...crop }, screenSource));
  const enableScreenCrop = (enabled: boolean) => {
    const center = cropCenter(activeScreenCrop);
    updateScreenCrop(makeCameraCrop(screenSource, {
      enabled,
      aspectRatio: activeScreenCrop.aspectRatio,
      zoom: enabled && screenCropZoom <= 100 ? 1.5 : screenCropZoom / 100,
      centerX: center.x,
      centerY: center.y,
    }));
  };
  const setScreenCropAspect = (nextAspect: CropAspectRatio) => {
    const center = cropCenter(activeScreenCrop);
    updateScreenCrop(makeCameraCrop(screenSource, {
      enabled: activeScreenCrop.enabled,
      aspectRatio: nextAspect,
      zoom: screenCropZoom / 100,
      centerX: center.x,
      centerY: center.y,
    }));
  };
  const setScreenCropZoom = (nextZoomPercent: number) => {
    const center = cropCenter(activeScreenCrop);
    updateScreenCrop(makeCameraCrop(screenSource, {
      enabled: activeScreenCrop.enabled,
      aspectRatio: activeScreenCrop.aspectRatio,
      zoom: nextZoomPercent / 100,
      centerX: center.x,
      centerY: center.y,
    }));
  };
  const resetScreenCrop = () => onScreenCropChange?.(defaultCameraCrop(screenSource));
  const alignScreenFrame = (mode: FrameAlignmentMode) => {
    const frame = screenFrame ?? defaultNormalizedScreenFrame(bg, aspectRatio, screenSource);
    onScreenFrameChange?.(alignNormalizedFrame(frame, mode));
  };
  const alignCameraFrame = (mode: FrameAlignmentMode) => {
    const frame = cameraFrame ?? defaultNormalizedCameraFrame(camera, aspectRatio);
    onCameraFrameChange?.(alignNormalizedFrame(frame, mode));
  };

  if (activeTool === 'zoom') {
    return (
      <aside className="setupBoard studioPane" aria-label="Zoom board">
        <PaneTitle title="Zoom" subtitle="Punch in on what you click" action={trimInfo?.isTrimmed ? 'Reset trim' : undefined} actionDisabled={disabled || !trimInfo?.isTrimmed} onAction={onResetTrim} />
        {project?.recording && fps && onProjectChange ? (
          <div className="timelineBoardStack" data-ui-region="timeline-zoom-control-panel">
            {timelineWarning ? <p className="warning">{timelineWarning}</p> : null}
            <AutoZoomGenerationPanel project={project} onProjectChange={onProjectChange} />
            <CameraFollowPanel project={project} onProjectChange={onProjectChange} />
            <InspectorSection id="cuts" title="Removed parts" description="Drag a range on the Screen lane to remove it. Restore any of them here.">
              <div className="cutRangePanel" data-cut-range-panel="true">
                <div className="timelineCompactRow"><span>Hidden ranges</span><strong>{cutRanges.length}</strong></div>
                {cutRanges.length > 0 ? (
                  <ul className="cutRangeList">
                    {cutRanges.map((range) => (
                      <li key={range.id} className="cutRangeRow">
                        <span>{formatClock((range.startFrame - (trimInfo?.startFrame ?? 0)) / (fps || 30))}–{formatClock((range.endFrame - (trimInfo?.startFrame ?? 0)) / (fps || 30))}</span>
                        <button type="button" className="textButton" disabled={disabled} onClick={() => onRemoveCutRange?.(range.id)}>Restore</button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <InspectorActionRow>
                  <button type="button" className="secondary compact" disabled={disabled || cutRanges.length === 0} onClick={onClearCutRanges}>Restore all hidden ranges</button>
                </InspectorActionRow>
              </div>
            </InspectorSection>
            <section className="inspectorSection studioRecovery" data-inspector-group="original-recording" aria-label="Recovery">
              <button type="button" className="studioQuietLink" disabled={disabled || !projectLoaded} onClick={onRestoreOriginal}>
                <PhosphorArrowCounterClockwise size={16} weight="regular" aria-hidden /> Restore original recording
              </button>
            </section>
          </div>
        ) : (
          <EmptyState icon="zoom" title="No recording yet" description="Record a take or open a project to add zooms." />
        )}
      </aside>
    );
  }

  if (activeTool === 'audio') {
    return (
      <aside className="setupBoard studioPane" aria-label="Audio board">
        {project?.recording && onProjectChange ? (
          <div className="timelineBoardStack" data-ui-region="audio-control-panel">
            {/* Not disabled while saving: that would drop keyboard focus after every step. Commits chain through the latest project. */}
            <AudioVolumePanel />
            <VoiceCleanPanel disabled={disabled} />
          </div>
        ) : null}
      </aside>
    );
  }

  if (activeTool === 'captions') {
    return (
      <aside className="setupBoard studioPane" aria-label="Captions board">
        {project?.recording && onProjectChange ? (
          <div className="timelineBoardStack" data-ui-region="captions-control-panel">
            <CaptionsPanel project={project} onProjectChange={onProjectChange} />
          </div>
        ) : null}
      </aside>
    );
  }

  if (activeTool === 'censor') {
    const selectedCensorLabel = selectedCensorId ? 'Selected area' : 'No area selected';
    return (
      <aside className="setupBoard studioPane" aria-label="Censor board">
        <PaneTitle title="Censor" subtitle="Hide passwords, emails, notifications" />
        <InspectorSection id="censor" title="Hidden areas">
          <div className="censorPanel" data-censor-panel="true">
            <div className="timelineCompactRow"><span>Areas on the timeline</span><strong>{censorCount}</strong></div>
            <InspectorActionRow>
              <button
                type="button"
                className={censorDrawArmed ? 'compact studioArmed' : 'secondary compact'}
                aria-pressed={censorDrawArmed}
                disabled={disabled}
                onClick={() => onCensorDrawArmedChange?.(!censorDrawArmed)}
              >
                <PhosphorEyeSlash size={16} weight="regular" aria-hidden /> {censorDrawArmed ? 'Cancel drawing' : 'Draw an area to hide'}
              </button>
            </InspectorActionRow>
            {censorDrawArmed ? <p className="censorPanelHint">Drag a box on the preview. Escape cancels.</p> : null}
          </div>
        </InspectorSection>
        {/* Always rendered — disabled until an area is picked — so the panel never jumps (DESIGN.md). */}
        <InspectorSection id="censor-selected" title={selectedCensorLabel}>
          <InspectorSlider
            label="Softness"
            unit="%"
            value={Math.round(selectedCensorSoftness * 100)}
            min={0}
            max={100}
            step={5}
            disabled={disabled || !selectedCensorId}
            onChange={(value) => { if (selectedCensorId) onCensorSoftnessChange?.(selectedCensorId, value / 100); }}
          />
          <InspectorActionRow>
            {/* One toggle rather than an action plus a permanently-present "stop" twin. */}
            <button
              type="button"
              className="secondary compact"
              aria-pressed={selectedCensorFollows}
              disabled={disabled || !selectedCensorId || censorTrackBusy}
              onClick={() => {
                if (!selectedCensorId) return;
                if (selectedCensorFollows) onCensorClearTrack?.(selectedCensorId);
                else onCensorTrack?.(selectedCensorId);
              }}
            >
              {censorTrackBusy ? 'Following…' : selectedCensorFollows ? 'Stop following' : 'Follow content'}
            </button>
          </InspectorActionRow>
          <p className="censorPanelHint" data-censor-track-status="true">
            {censorTrackStatus
              ?? (selectedCensorFollows
                ? 'This area follows the content under it. Drag it to correct the whole path.'
                : ' ')}
          </p>
        </InspectorSection>
      </aside>
    );
  }

  if (activeTool === 'camera') {
    const sourceSize = safeCameraSourceSize(cameraSourceSize);
    const activeCrop = normalizeCameraCrop(cameraCrop, sourceSize);
    const cropZoom = cameraCropZoomPercent(activeCrop, sourceSize);
    const cropPanX = cameraCropPanPercent(activeCrop, 'x', sourceSize);
    const cropPanY = cameraCropPanPercent(activeCrop, 'y', sourceSize);
    const frameAspect = camera.shape === 'circle'
      ? '1:1'
      : inferFrameAspect(cameraFrame, aspectRatio, camera.aspectRatio);
    const cropControlsDisabled = disabled || !camera.visible || !activeCrop.enabled;
    const cropXDisabled = cropControlsDisabled || !hasCropPanRange(activeCrop, 'x', sourceSize);
    const cropYDisabled = cropControlsDisabled || !hasCropPanRange(activeCrop, 'y', sourceSize);
    const updateCrop = (crop: RegionCrop) => onCameraCropChange?.(normalizeCameraCrop(crop, sourceSize));
    const enableCrop = (enabled: boolean) => {
      const center = cropCenter(activeCrop);
      updateCrop(makeCameraCrop(sourceSize, {
        enabled,
        aspectRatio: activeCrop.aspectRatio,
        zoom: enabled && cropZoom <= 100 ? 1.5 : cropZoom / 100,
        centerX: center.x,
        centerY: center.y,
      }));
    };
    const setCropAspect = (nextAspect: CropAspectRatio) => {
      const center = cropCenter(activeCrop);
      const nextCrop = makeCameraCrop(sourceSize, {
        enabled: activeCrop.enabled,
        aspectRatio: nextAspect,
        zoom: cropZoom / 100,
        centerX: center.x,
        centerY: center.y,
      });
      if (!shouldCropAspectResizeFrame({ nextAspect, cameraShape: camera.shape, frameAspect })) {
        updateCrop(nextCrop);
        return;
      }
      const frame = cameraFrame ?? defaultNormalizedCameraFrame(camera, aspectRatio);
      const nextCameraAspect = nextAspect as CameraAspectRatio;
      const nextFrame = resizeFrameToAspect(frame, nextCameraAspect, aspectRatio);
      if (onCameraCropAndFrameChange) onCameraCropAndFrameChange(nextCrop, nextFrame, { aspectRatio: nextCameraAspect });
      else {
        onCameraPresentationAndFrameChange?.({ aspectRatio: nextCameraAspect }, nextFrame);
        updateCrop(nextCrop);
      }
    };
    const setCropZoom = (nextZoomPercent: number) => {
      const center = cropCenter(activeCrop);
      updateCrop(makeCameraCrop(sourceSize, {
        enabled: activeCrop.enabled,
        aspectRatio: activeCrop.aspectRatio,
        zoom: nextZoomPercent / 100,
        centerX: center.x,
        centerY: center.y,
      }));
    };
    const resetCrop = () => onCameraCropChange?.(defaultCameraCrop(sourceSize));
    const setFrameAspect = (nextAspect: CameraFrameAspectRatio) => {
      if (nextAspect === 'free') return;
      const frame = cameraFrame ?? defaultNormalizedCameraFrame({ ...camera, aspectRatio: nextAspect }, aspectRatio);
      const nextFrame = resizeFrameToAspect(frame, nextAspect, aspectRatio);
      if (onCameraPresentationAndFrameChange) onCameraPresentationAndFrameChange({ aspectRatio: nextAspect }, nextFrame);
      else {
        onCameraPresentationChange?.({ aspectRatio: nextAspect });
        onCameraFrameChange?.(nextFrame);
      }
    };
    const setCameraPosition = (position: CameraPosition) => {
      const frame = cameraFrame ?? defaultNormalizedCameraFrame({ ...camera, position }, aspectRatio);
      const nextFrame = moveFrameToCameraPosition(frame, position, aspectRatio);
      if (onCameraPresentationAndFrameChange) onCameraPresentationAndFrameChange({ position }, nextFrame);
      else {
        onCameraPresentationChange?.({ position });
        onCameraFrameChange?.(nextFrame);
      }
    };
    const setCameraSize = (size: number) => {
      const frame = cameraFrame ?? defaultNormalizedCameraFrame(camera, aspectRatio);
      const nextFrame = resizeFrameToCameraSize(frame, camera.size, size);
      if (onCameraPresentationAndFrameChange) onCameraPresentationAndFrameChange({ size }, nextFrame);
      else {
        onCameraPresentationChange?.({ size });
        onCameraFrameChange?.(nextFrame);
      }
    };
    const cameraPositionLabel = CAMERA_POSITION_OPTIONS.find((option) => option.value === camera.position)?.label ?? 'Position';
    // 3×3 picker; the app places the bubble in the four corners or the center.
    const positionCells: Array<CameraPosition | null> = ['corner-tl', null, 'corner-tr', null, 'center', null, 'corner-bl', null, 'corner-br'];
    const shapeTiles: Array<{ id: CameraShape | 'hidden'; label: string }> = [
      { id: 'circle', label: 'Circle' },
      { id: 'rounded', label: 'Rounded' },
      { id: 'square', label: 'Square' },
      { id: 'hidden', label: 'Hidden' },
    ];
    return (
      <aside className="setupBoard studioPane" aria-label="Camera board">
        <PaneTitle title="Camera" subtitle="Your face bubble" action="Reset" actionDisabled={disabled || !hasCamera} onAction={() => onCameraPresentationChange?.(DEFAULT_CAMERA_PRESENTATION)} />
        {hasCamera ? (
          <div className="studioStack" data-camera-pip-controls="true">
            <InspectorSection id="camera" title="Shape">
              <div className="studioTiles" role="group" aria-label="Camera shape">
                {shapeTiles.map((tile) => {
                  const pressed = tile.id === 'hidden' ? !camera.visible : camera.visible && camera.shape === tile.id;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      className="studioTile"
                      aria-pressed={pressed}
                      disabled={disabled}
                      onClick={() => (tile.id === 'hidden' ? onCameraPresentationChange?.({ visible: false }) : onCameraPresentationChange?.({ shape: tile.id, visible: true }))}
                    >
                      {tile.id === 'hidden'
                        ? <PhosphorEyeSlash size={22} weight="regular" aria-hidden />
                        : <i className={`studioShape is-${tile.id}`} aria-hidden="true" />}
                      <span>{tile.label}</span>
                    </button>
                  );
                })}
              </div>
            </InspectorSection>
            <InspectorSection id="camera-position" title="Position">
              <div className="studioPosition">
                <div className="studioPositionGrid" role="group" aria-label="Camera position">
                  {positionCells.map((cell, index) => cell ? (
                    <button
                      key={cell}
                      type="button"
                      aria-label={CAMERA_POSITION_OPTIONS.find((option) => option.value === cell)?.label ?? cell}
                      aria-pressed={camera.position === cell}
                      disabled={disabled || !camera.visible}
                      onClick={() => setCameraPosition(cell)}
                    />
                  ) : <span key={`empty-${index}`} aria-hidden="true" />)}
                </div>
                <p><strong>{cameraPositionLabel}</strong><span>Drag the bubble in the preview to fine-tune</span></p>
              </div>
            </InspectorSection>
            <div className="studioSliders">
              <InspectorSlider label="Size" unit="%" value={camera.size} min={50} max={200} step={5} disabled={disabled || !camera.visible} onChange={setCameraSize} />
              <InspectorSlider label="Roundness" unit="%" value={camera.roundness} min={0} max={100} step={5} disabled={disabled || !camera.visible || camera.shape !== 'rounded'} onChange={(roundness) => onCameraPresentationChange?.({ roundness })} />
            </div>
            <details className="studioMore">
              <summary>More camera options</summary>
              <div className="studioMoreBody">
                <div className="cameraControlGroup" aria-label="Camera layout">
                  <InspectorSelect label="PiP aspect" value={frameAspect} options={CAMERA_FRAME_ASPECT_OPTIONS} disabled={disabled || !camera.visible || camera.shape === 'circle'} onChange={setFrameAspect} />
                </div>
                <div className="cameraControlGroup" aria-label="Camera source crop">
                  <div className="cameraControlGroupHeader">
                    <span>Source crop</span>
                    <button type="button" className="textButton cameraCropReset" disabled={disabled || !camera.visible || !activeCrop.enabled} onClick={resetCrop}>Reset</button>
                  </div>
                  <InspectorToggle label="Manual crop" checked={activeCrop.enabled} disabled={disabled || !camera.visible} onChange={enableCrop} />
                  <InspectorSelect label="Aspect" value={activeCrop.aspectRatio} options={CAMERA_CROP_ASPECT_OPTIONS} disabled={cropControlsDisabled} onChange={setCropAspect} />
                  <InspectorSlider label="Zoom" unit="%" value={cropZoom} min={100} max={400} step={5} disabled={cropControlsDisabled} onChange={setCropZoom} />
                  <InspectorSlider label="X position" unit="%" value={cropPanX} min={0} max={100} step={1} disabled={cropXDisabled} onChange={(value) => updateCrop(setCameraCropPan(activeCrop, 'x', value, sourceSize))} />
                  <InspectorSlider label="Y position" unit="%" value={cropPanY} min={0} max={100} step={1} disabled={cropYDisabled} onChange={(value) => updateCrop(setCameraCropPan(activeCrop, 'y', value, sourceSize))} />
                </div>
                <div className="alignmentInspectorGroup">
                  <span>Align camera</span>
                  <AlignmentButtonRow disabled={disabled || !projectLoaded || !hasCamera || !camera.visible} onAlign={alignCameraFrame} />
                </div>
              </div>
            </details>
          </div>
        ) : (
          <EmptyState icon="camera" title="No webcam recorded" description="This take was captured without a camera. Record again with the camera on to add a face bubble." />
        )}
      </aside>
    );
  }

  if (activeTool === 'cursor') {
    return (
      <aside className="setupBoard studioPane cursorBoard" aria-label="Cursor board">
        <PaneTitle title="Cursor" subtitle="How the mouse looks in the export" action="Reset" actionDisabled={disabled || !projectLoaded} onAction={() => onCursorPresentationChange?.(DEFAULT_CURSOR_PRESENTATION)} />
        {projectLoaded ? (
          <div className="studioStack" data-inspector-group="cursor" data-cursor-controls="true">
            <CursorStylePicker value={cursor.style} disabled={disabled} onChange={(style) => onCursorPresentationChange?.({ style })} />
            <div className="studioSliders">
              <InspectorSlider label="Size" unit="%" value={cursor.sizePercent} min={50} max={150} step={5} disabled={disabled} onChange={(sizePercent) => onCursorPresentationChange?.({ sizePercent })} />
            </div>
            <CursorClickEffectPicker value={cursor.clickEffect} disabled={disabled} onChange={(clickEffect) => onCursorPresentationChange?.({ clickEffect })} />
            <InspectorToggle label="Click sound" checked={cursor.clickSoundEnabled} disabled={disabled} onChange={(clickSoundEnabled) => onCursorPresentationChange?.({ clickSoundEnabled })} />
          </div>
        ) : (
          <EmptyState icon="cursor" title="No project loaded" description="Open a recording or start a new one to style the cursor." />
        )}
      </aside>
    );
  }

  if (activeTool === 'frame') {
    const sizeTiles: Array<{ id: ProjectAspectRatio; ratio: string; name: string; w: number; h: number }> = [
      { id: '16:9', ratio: '16:9', name: 'Wide', w: 30, h: 17 },
      { id: '9:16', ratio: '9:16', name: 'Story', w: 12, h: 21 },
      { id: '1:1', ratio: '1:1', name: 'Square', w: 19, h: 19 },
      { id: '4:5', ratio: '4:5', name: 'Feed', w: 17, h: 21 },
      { id: '4:3', ratio: '4:3', name: 'Classic', w: 24, h: 18 },
      { id: '3:4', ratio: '3:4', name: 'Tall', w: 15, h: 20 },
      { id: 'auto', ratio: 'Auto', name: 'Native', w: 26, h: 16 },
    ];
    const shadowPercent = bg.bgShadowEnabled ? Math.round(bg.bgShadowOpacity * 100) : 0;
    return (
      <aside className="setupBoard studioPane" aria-label="Frame board">
        <PaneTitle title="Frame" subtitle="Shape and size of the video" action="Reset" actionDisabled={disabled} onAction={() => onBackgroundChange?.({ bgPadding: DEFAULT_RECORDING_BACKGROUND.bgPadding, bgCornerRadius: DEFAULT_RECORDING_BACKGROUND.bgCornerRadius, bgInset: DEFAULT_RECORDING_BACKGROUND.bgInset, bgInsetColor: DEFAULT_RECORDING_BACKGROUND.bgInsetColor, bgShadowEnabled: DEFAULT_RECORDING_BACKGROUND.bgShadowEnabled, bgShadowOpacity: DEFAULT_RECORDING_BACKGROUND.bgShadowOpacity })} />
        <InspectorSection id="canvas-size" title="Size">
          <div className="studioTiles" role="group" aria-label="Video size">
            {sizeTiles.slice(0, 4).map((tile) => (
              <button key={tile.id} type="button" className="studioTile" aria-pressed={aspectRatio === tile.id} disabled={disabled} onClick={() => onAspectRatioChange?.(tile.id)}>
                <i className="studioRatio" style={{ width: tile.w, height: tile.h }} aria-hidden="true" />
                <strong>{tile.ratio}</strong>
                <span>{tile.name}</span>
              </button>
            ))}
          </div>
        </InspectorSection>
        <div className="inspectorSection" data-inspector-group="screen-frame" aria-label="Frame look">
          <div className="studioSliders">
            <InspectorSlider label="Padding" unit=" px" value={bg.bgPadding} min={0} max={260} step={4} disabled={disabled} onChange={(value) => onBackgroundChange?.({ bgPadding: value })} />
            <InspectorSlider label="Roundness" unit=" px" value={bg.bgCornerRadius} min={0} max={120} step={2} disabled={disabled} onChange={(value) => onBackgroundChange?.({ bgCornerRadius: value })} />
            <div>
              <InspectorSlider label="Shadow" unit="%" value={shadowPercent} min={0} max={80} step={5} disabled={disabled} onChange={(value) => onBackgroundChange?.({ bgShadowEnabled: value > 0, bgShadowOpacity: value / 100 })} />
              <p className="rangeAnchors" aria-hidden="true"><span>Flat</span><span>Deep</span></p>
            </div>
          </div>
        </div>
        <InspectorSection id="templates" title="Layouts" description="One click sets size, background and camera together.">
          <TemplatePresetGrid
            disabled={disabled}
            value={activeTemplatePreset}
            onSelect={handleTemplatePresetSelect}
            userTemplates={userTemplates}
            appliedUserTemplateId={appliedUserTemplateId}
            onApplyUserTemplate={onApplyUserTemplate}
            onSaveUserTemplate={onSaveUserTemplate}
            onRenameUserTemplate={onRenameUserTemplate}
            onDeleteUserTemplate={onDeleteUserTemplate}
            canSave={projectLoaded}
          />
        </InspectorSection>
        <details className="studioMore">
          <summary>More frame options</summary>
          <div className="studioMoreBody">
            <InspectorSection id="canvas-size-more" title="Other sizes">
              <div className="studioTiles" role="group" aria-label="Other video sizes">
                {sizeTiles.slice(4).map((tile) => (
                  <button key={tile.id} type="button" className="studioTile" aria-pressed={aspectRatio === tile.id} disabled={disabled} onClick={() => onAspectRatioChange?.(tile.id)}>
                    <i className="studioRatio" style={{ width: tile.w, height: tile.h }} aria-hidden="true" />
                    <strong>{tile.ratio}</strong>
                    <span>{tile.name}</span>
                  </button>
                ))}
              </div>
            </InspectorSection>
            <InspectorSection id="screen-shadow" title="Shadow">
              <InspectorToggle label="Enable shadow" checked={bg.bgShadowEnabled} disabled={disabled} onChange={(checked) => onBackgroundChange?.({ bgShadowEnabled: checked })} />
              <InspectorSlider label="Softness" unit=" px" value={bg.bgShadowBlur} min={0} max={140} step={2} disabled={disabled || !bg.bgShadowEnabled} onChange={(value) => onBackgroundChange?.({ bgShadowBlur: value })} />
              {(() => {
                const offsetX = bg.bgShadowOffsetX ?? 0;
                const offsetY = bg.bgShadowOffsetY ?? DEFAULT_RECORDING_BACKGROUND.bgShadowOffsetY ?? 34;
                const distance = Math.round(Math.hypot(offsetX, offsetY));
                const angle = distance === 0 ? 0 : Math.round((Math.atan2(offsetX, offsetY) * 180) / Math.PI);
                const setPolar = (nextDistance: number, nextAngle: number) => {
                  const rad = (nextAngle * Math.PI) / 180;
                  onBackgroundChange?.({
                    bgShadowOffsetY: Math.round(nextDistance * Math.cos(rad)),
                    bgShadowOffsetX: Math.round(nextDistance * Math.sin(rad)),
                  });
                };
                return (
                  <>
                    <InspectorSlider label="Distance" unit=" px" value={distance} min={0} max={120} step={2} disabled={disabled || !bg.bgShadowEnabled} onChange={(value) => setPolar(value, angle)} />
                    <InspectorSlider label="Angle" unit="°" value={angle} min={-90} max={90} step={1} disabled={disabled || !bg.bgShadowEnabled} onChange={(value) => setPolar(distance, value)} />
                  </>
                );
              })()}
            </InspectorSection>
            <InspectorSection id="screen-outline" title="Outline">
              <InspectorSlider label="Outline" unit=" px" value={bg.bgInset} min={0} max={16} step={1} disabled={disabled} onChange={(value) => onBackgroundChange?.({ bgInset: value })} />
            </InspectorSection>
            <InspectorSection id="screen-crop" title="Screen crop">
              <div className="cameraCropHeader">
                <InspectorToggle label="Manual screen crop" checked={activeScreenCrop.enabled} disabled={disabled || !projectLoaded} onChange={enableScreenCrop} />
                <button type="button" className="textButton" disabled={disabled || !projectLoaded || !activeScreenCrop.enabled} onClick={resetScreenCrop}>Reset crop</button>
              </div>
              <InspectorSelect label="Crop aspect" value={activeScreenCrop.aspectRatio} options={CAMERA_CROP_ASPECT_OPTIONS} disabled={screenCropControlsDisabled} onChange={setScreenCropAspect} />
              <InspectorSlider label="Crop zoom" unit="%" value={screenCropZoom} min={100} max={400} step={5} disabled={screenCropControlsDisabled} onChange={setScreenCropZoom} />
              <InspectorSlider label="Crop X" unit="%" value={screenCropPanX} min={0} max={100} step={1} disabled={screenCropXDisabled} onChange={(value) => updateScreenCrop(setCameraCropPan(activeScreenCrop, 'x', value, screenSource))} />
              <InspectorSlider label="Crop Y" unit="%" value={screenCropPanY} min={0} max={100} step={1} disabled={screenCropYDisabled} onChange={(value) => updateScreenCrop(setCameraCropPan(activeScreenCrop, 'y', value, screenSource))} />
            </InspectorSection>
            {/* Story · 9:16 shows a narrow slice of the screen; follow and holds keep it on the action. */}
            <InspectorSection id="framing" title="Framing" description={screenCrop?.enabled ? 'The narrow view follows the mouse. Add a hold to keep it on one spot, then click the picture to aim it.' : 'Pick the Story size or crop the screen first; then the view can follow the mouse.'}>
              <div className="censorPanel" data-framing-panel="true">
                <InspectorToggle label="Follow mouse" checked={screenCropFollows} disabled={screenCropControlsDisabled} onChange={(checked) => updateScreenCrop({ ...activeScreenCrop, followCursor: checked })} />
                <div className="timelineCompactRow"><span>Holds</span><strong>{framingHoldCount}</strong></div>
                <InspectorActionRow>
                  <button type="button" className="secondary compact" disabled={disabled || !screenCrop?.enabled || !onAddFramingHold} onClick={() => { void onAddFramingHold?.(); }}>Add hold at playhead</button>
                </InspectorActionRow>
                <p className="censorPanelHint" data-framing-status="true">
                  {!screenCrop?.enabled
                    ? ' '
                    : framingHoldSelected
                      ? 'Click the picture to aim this hold. Drag its ends on the Framing lane to retime it.'
                      : 'Holds show on the Framing lane. Click one to aim it.'}
                </p>
              </div>
            </InspectorSection>
            <InspectorSection id="alignment" title="Alignment">
              <div className="alignmentInspector" data-alignment-tools="true">
                <div className="alignmentInspectorGroup">
                  <span>Screen</span>
                  <AlignmentButtonRow disabled={disabled || !projectLoaded} onAlign={alignScreenFrame} />
                </div>
              </div>
            </InspectorSection>
          </div>
        </details>
      </aside>
    );
  }

  // Background: wallpapers (the bundled photos), their gradients, or a plain color.
  const backgroundKind = bg.bgImage ? 'wallpaper' : bg.bgGradient ? 'gradient' : 'color';
  const solidColors = ['#0b0b0f', '#f5f5f4', '#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#facc15'];
  const wallTile = (id: string, label: string, backgroundCss: string, pressed: boolean, onPick: () => void) => (
    <button key={id} type="button" className="studioWall" aria-label={label} aria-pressed={pressed} disabled={disabled} style={{ background: backgroundCss }} onClick={onPick}>
      <span className="studioWallMini" aria-hidden="true">{recordingThumbUrl ? <img src={recordingThumbUrl} alt="" /> : <i />}</span>
      <span className="studioWallName">{label}</span>
      <span className="studioWallTick" aria-hidden="true"><PhosphorCheck size={12} weight="bold" /></span>
    </button>
  );
  return (
    <aside className="setupBoard studioPane" aria-label="Background board">
      <PaneTitle title="Background" subtitle="What sits behind your recording" action="Reset" actionDisabled={disabled} onAction={() => onBackgroundChange?.({ ...DEFAULT_RECORDING_BACKGROUND, bgGrid: true })} />
      <BackgroundKindTabs value={backgroundKind} disabled={disabled} onChange={(kind) => {
        if (kind === 'wallpaper') onBackgroundChange?.(applyRecordingBackgroundPreset(bg, activeBackgroundPreset ?? RECORDING_BACKGROUND_PRESETS[0]?.id ?? ''));
        else if (kind === 'gradient') onBackgroundChange?.({ bgImage: null, bgGradient: RECORDING_BACKGROUND_PRESETS.find((preset) => preset.id === activeBackgroundPreset)?.style.bgGradient ?? RECORDING_BACKGROUND_PRESETS[0]?.style.bgGradient ?? null, bgColor: bg.bgColor });
        else onBackgroundChange?.({ bgImage: null, bgGradient: null });
      }} />
      <InspectorSection id="canvas-background" title={backgroundKind === 'wallpaper' ? 'Wallpapers' : backgroundKind === 'gradient' ? 'Gradients' : 'Colors'}>
        {backgroundKind === 'wallpaper' ? (
          <div className="studioWalls" aria-label="Background presets">
            {RECORDING_BACKGROUND_PRESETS.map((preset) => wallTile(
              preset.id,
              preset.label,
              preset.style.bgImage ? `center / cover url(${preset.style.bgImage}), ${preset.style.bgGradient ?? preset.style.bgColor}` : (preset.style.bgGradient ?? preset.style.bgColor),
              activeBackgroundPreset === preset.id,
              () => onBackgroundChange?.(applyRecordingBackgroundPreset(bg, preset.id)),
            ))}
          </div>
        ) : backgroundKind === 'gradient' ? (
          <div className="studioWalls" aria-label="Background gradients">
            {RECORDING_BACKGROUND_PRESETS.filter((preset) => preset.style.bgGradient).map((preset) => wallTile(
              `${preset.id}-gradient`,
              preset.label,
              preset.style.bgGradient ?? preset.style.bgColor,
              !bg.bgImage && bg.bgGradient === preset.style.bgGradient,
              () => onBackgroundChange?.({ bgImage: null, bgGradient: preset.style.bgGradient, bgColor: preset.style.bgColor }),
            ))}
          </div>
        ) : (
          <div className="studioSwatches" role="group" aria-label="Background colors">
            {solidColors.map((color) => (
              <button key={color} type="button" className="studioSwatch" aria-label={`Color ${color}`} aria-pressed={!bg.bgImage && !bg.bgGradient && bg.bgColor.toLowerCase() === color} disabled={disabled} style={{ '--swatch': color } as React.CSSProperties} onClick={() => onBackgroundChange?.({ bgImage: null, bgGradient: null, bgColor: color })} />
            ))}
            <label className="studioSwatch isPicker" title="Pick any color">
              <input type="color" aria-label="Pick any color" value={/^#[0-9a-f]{6}$/i.test(bg.bgColor) ? bg.bgColor : '#000000'} disabled={disabled} onChange={(event) => onBackgroundChange?.({ bgImage: null, bgGradient: null, bgColor: event.currentTarget.value })} />
            </label>
          </div>
        )}
      </InspectorSection>
      <InspectorSection id="canvas-grid" title="Grid">
        <InspectorToggle label="Grid lines" checked={isBackgroundGridOn(bg)} disabled={disabled} onChange={(checked) => onBackgroundChange?.({ bgGrid: checked })} />
      </InspectorSection>
    </aside>
  );
}

function PaneTitle({ title, subtitle, action, actionDisabled = false, onAction }: { title: string; subtitle: string; action?: string; actionDisabled?: boolean; onAction?: () => void }) {
  return (
    <header className="paneTitle">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {action ? <button type="button" className="textButton" disabled={actionDisabled} onClick={onAction}>{action}</button> : null}
    </header>
  );
}

function BackgroundKindTabs({ value, disabled = false, onChange }: { value: 'wallpaper' | 'gradient' | 'color'; disabled?: boolean; onChange: (kind: 'wallpaper' | 'gradient' | 'color') => void }) {
  const kinds: Array<{ id: 'wallpaper' | 'gradient' | 'color'; label: string }> = [
    { id: 'wallpaper', label: 'Wallpaper' },
    { id: 'gradient', label: 'Gradient' },
    { id: 'color', label: 'Color' },
  ];
  return (
    <div className="studioSeg" role="group" aria-label="Background type">
      {kinds.map((kind) => (
        <button key={kind.id} type="button" aria-pressed={value === kind.id} disabled={disabled} onClick={() => onChange(kind.id)}>{kind.label}</button>
      ))}
    </div>
  );
}


function PostRecordingReview({ project, recording, exportProgress, exportScope, experimentalHeadlessExportUi, onExportScopeChange, onExportMode, onCancelExport, onOpenProject, onOpenRecordingFolder, onOpenDiagnostics, onRetake }: { project: ProjectState; recording: RecordingStatus; exportProgress: ExportProgress | null; exportScope: ExportScope; experimentalHeadlessExportUi: boolean; onExportScopeChange: (scope: ExportScope) => void; onExportMode: (mode: ExportMode) => void; onCancelExport: () => void; onOpenProject: () => void; onOpenRecordingFolder: () => void; onOpenDiagnostics: () => void; onRetake: () => void }) {
  const isFreshRecording = recording.state === 'saved' && recording.project?.path === project.path;
  const diagnosticsAvailable = recording.state === 'saved' && Boolean(recording.diagnosticsPath);
  const cameraWarning = recording.state === 'saved' ? recording.cameraError : getProjectCameraWarning(project);
  const [exportFormat, setExportFormat] = React.useState<ExportMode>('styled');
  const exportFormats: Array<{ mode: ExportMode; label: string; detail: string }> = [
    { mode: 'styled', label: 'Styled', detail: 'Background, frame and zooms' },
    { mode: 'raw', label: 'Raw', detail: 'Original pixels, fastest' },
    ...(experimentalHeadlessExportUi ? [{ mode: 'experimental-headless' as ExportMode, label: 'Experimental', detail: 'Headless renderer' }] : []),
  ];
  const exportThumbUrl = (() => {
    const thumb = getPrimaryRecordingAsset(project.document)?.thumbnailPath;
    return typeof thumb === 'string' && thumb.startsWith('/') ? `media://file/${encodeURIComponent(thumb)}` : null;
  })();
  const exportDurationSec = project.recording ? project.recording.duration / (project.recording.fps || 30) : 0;
  const exportFooterLabel = `MP4 · ${formatClock(exportDurationSec)}${exportScope === 'used-content' ? ' · used parts' : ''}`;

  return (
    <section className="reviewWorkspace exportSheet" data-ui-region="post-recording-review" aria-label={isFreshRecording ? 'Export this take' : 'Export'}>
      {cameraWarning ? (
        <div className="reviewWarning" data-review-warning="camera">
          <strong>Screen recording preserved</strong>
          <span>Camera finalization failed, so this take was saved without webcam PiP: {cameraWarning}</span>
        </div>
      ) : null}
      {/* Pick the look, then Export (approved Studio mockup). */}
      <div className="exportFormats" data-ui-region="post-recording-actions" role="group" aria-label="Export format">
        {exportFormats.map((option) => (
          <button
            key={option.mode}
            type="button"
            className={`exportFormat ${option.mode === 'styled' ? 'isStyled' : 'isRaw'}`}
            data-export-format={option.mode}
            aria-pressed={exportFormat === option.mode}
            disabled={!project.recording || Boolean(exportProgress)}
            onClick={() => setExportFormat(option.mode)}
          >
            <span className="exportFormatArt" aria-hidden="true">{exportThumbUrl ? <img src={exportThumbUrl} alt="" /> : <i />}</span>
            <span className="exportFormatText"><strong>{option.label}</strong><small>{option.detail}</small></span>
          </button>
        ))}
      </div>
      <div className="exportScopeControl" aria-label="Export range">
        <span>Range</span>
        <div className="exportScopeButtons" role="group" aria-label="Export range">
          <button type="button" className={exportScope === 'timeline' ? 'active' : ''} aria-pressed={exportScope === 'timeline'} onClick={() => onExportScopeChange('timeline')} disabled={Boolean(exportProgress)}>Whole timeline</button>
          <button type="button" className={exportScope === 'used-content' ? 'active' : ''} aria-pressed={exportScope === 'used-content'} onClick={() => onExportScopeChange('used-content')} disabled={Boolean(exportProgress)}>Used parts</button>
        </div>
      </div>
      <ExportDestination disabled={Boolean(exportProgress)} />
      <div className="exportFooter">
        <small>{exportFooterLabel}</small>
        {exportProgress ? (
          <button type="button" className="exportCancel" data-export-action="cancel" onClick={onCancelExport}><Icon name="stop" /> Cancel</button>
        ) : (
          <button type="button" className="exportGo" data-export-action="export" data-export-format={exportFormat} onClick={() => onExportMode(exportFormat)} disabled={!project.recording}>
            <Icon name="export" /> Export
          </button>
        )}
      </div>
      <div className="exportLinks">
        <button type="button" onClick={onOpenRecordingFolder} disabled={!project.recording?.filePath}><Icon name="folder" /> Recording folder</button>
        <button type="button" onClick={onOpenProject}><Icon name="folder" /> Project file</button>
        <button type="button" onClick={onOpenDiagnostics} disabled={!diagnosticsAvailable}><Icon name="settings" /> Diagnostics</button>
        <button type="button" onClick={onRetake}><Icon name="record" /> New take</button>
      </div>
    </section>
  );
}

function getProjectCameraWarning(project: ProjectState) {
  const metadata = getPrimaryRecordingAsset(project.document)?.metadata;
  const cameraError = metadata && typeof metadata === 'object' && 'cameraError' in metadata ? metadata.cameraError : null;
  return typeof cameraError === 'string' && cameraError.trim().length > 0 ? cameraError : null;
}

function ProjectPreview({
  project,
  recording,
  onProjectChange,
  onExportMode,
  onCancelExport,
  onOpenPath,
  onShowItemInFolder,
  onRetake,
  exportProgress,
  exportResult,
  exportMode,
  exportScope,
  experimentalHeadlessExportUi,
  onExportScopeChange,
  setupBoardOpen,
  onSetupBoardToggle,
  inspectorOpen,
  onInspectorToggle,
  activeTool,
  currentTimeSec,
  onCurrentTimeSecChange,
  onActiveToolChange,
}: {
  project: ProjectState;
  recording: RecordingStatus;
  onProjectChange: (next: ProjectState, options?: ProjectChangeOptions) => void;
  onExportMode: (mode: ExportMode, documentOverride?: ProjectState['document'] | null) => void;
  onCancelExport: () => void;
  onOpenPath: (path?: string | null) => void;
  onShowItemInFolder: (path?: string | null) => void;
  onRetake: () => void;
  exportProgress: ExportProgress | null;
  exportResult: ExportResult | null;
  exportMode: ExportMode;
  exportScope: ExportScope;
  experimentalHeadlessExportUi: boolean;
  onExportScopeChange: (scope: ExportScope) => void;
  setupBoardOpen: boolean;
  onSetupBoardToggle: () => void;
  inspectorOpen: boolean;
  onInspectorToggle: () => void;
  activeTool: ActiveTool;
  currentTimeSec: number;
  onCurrentTimeSecChange: (nextTimeSec: number) => void;
  onActiveToolChange: (tool: ActiveTool, options?: { revealPanel?: boolean }) => void;
}) {
  // Draggable split between the preview and the timeline: the timeline viewport's max height (px), persisted.
  const [timelineViewportMaxPx, setTimelineViewportMaxPx] = React.useState<number | null>(() => {
    try { const v = Number(window.localStorage.getItem('roughCut.timelineViewportMaxPx')); return Number.isFinite(v) && v > 0 ? v : null; } catch { return null; }
  });
  const startTimelineResize = React.useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const dock = event.currentTarget.parentElement;
    const viewport = dock?.querySelector<HTMLElement>('.timelineViewport');
    const startY = event.clientY;
    const startHeight = viewport?.getBoundingClientRect().height ?? window.innerHeight * 0.44;
    let latest = startHeight;
    const onMove = (move: PointerEvent) => {
      latest = Math.round(Math.max(60, Math.min(window.innerHeight * 0.85, startHeight - (move.clientY - startY))));
      setTimelineViewportMaxPx(latest);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.classList.remove('timelineResizing');
      try { window.localStorage.setItem('roughCut.timelineViewportMaxPx', String(latest)); } catch { /* preference only */ }
    };
    document.body.classList.add('timelineResizing');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, []);
  const resetTimelineResize = React.useCallback(() => {
    setTimelineViewportMaxPx(null);
    try { window.localStorage.removeItem('roughCut.timelineViewportMaxPx'); } catch { /* preference only */ }
  }, []);
  const setCurrentTimeSec = React.useCallback((next: React.SetStateAction<number>) => {
    onCurrentTimeSecChange(typeof next === 'function' ? next(currentTimeSec) : next);
  }, [currentTimeSec, onCurrentTimeSecChange]);
  const [timelineSeekSec, setTimelineSeekSec] = React.useState(currentTimeSec);
  React.useEffect(() => {
    const target = window as unknown as Record<string, unknown>;
    target.__roughCutSetPreviewTimeSec = (nextTimeSec: number) => {
      if (Number.isFinite(nextTimeSec)) setTimelineSeekSec(Math.max(0, nextTimeSec));
    };
    return () => {
      delete target.__roughCutSetPreviewTimeSec;
    };
  }, []);
  const [previewPlaying, setPreviewPlaying] = React.useState(false);
  // After a refresh the saved playhead is restored in app state, but the preview's own seek position
  // and the video stay at 0: the playhead shows the saved spot and Play starts from the beginning.
  // Once per project, when the playhead is clearly past 0 while the seek position is still 0, move the video to it.
  const restoredSeekProjectRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (restoredSeekProjectRef.current === project.path) return;
    if (previewPlaying || currentTimeSec <= 0.25 || timelineSeekSec >= 0.05) return;
    restoredSeekProjectRef.current = project.path;
    setTimelineSeekSec(currentTimeSec);
  }, [project.path, currentTimeSec, timelineSeekSec, previewPlaying]);
  // Dev-only (dock copy): added clips and camera takes.
  const devFeatures = useDevFeatures();
  const [takeRange, setTakeRange] = React.useState<TakeRange>({ startFrame: null, endFrame: null });
  const [takePlayback, setTakePlayback] = React.useState<{ playing: boolean; muted: boolean } | null>(null);
  const [selectedInsertedClipId, setSelectedInsertedClipId] = React.useState<string | null>(null);
  // Recording clips selected on the timeline (owned by the timeline; mirrored here for the Audio tab).
  const [selectedScreenClipIds, setSelectedScreenClipIds] = React.useState<string[]>([]);
  const [inspectorSelection, setInspectorSelection] = React.useState<InspectorSelection>(DEFAULT_INSPECTOR_SELECTION);
  const [cutModeActive, setCutModeActive] = React.useState(false);
  const [censorDrawArmed, setCensorDrawArmed] = React.useState(false);
  const [censorTrackBusy, setCensorTrackBusy] = React.useState(false);
  // Keyed to the censor it describes: the status is about ONE censor, and left
  // unkeyed it reports the last censor tracked while a different one is selected,
  // which reads as "this censor is already following" when it is not.
  const [censorTrack, setCensorTrack] = React.useState<{ censorId: string; message: string } | null>(null);
  const [selectedCensorId, setSelectedCensorId] = React.useState<string | null>(null);
  const [selectedCaptionId, setSelectedCaptionId] = React.useState<string | null>(null);
  const captionSelectionValue = React.useMemo(() => ({ selectedId: selectedCaptionId, select: setSelectedCaptionId }), [selectedCaptionId]);
  const [selectedGraphicId, setSelectedGraphicId] = React.useState<string | null>(null);
  const [graphicLayoutDraft, setGraphicLayoutDraft] = React.useState<{ id: string; layout: GraphicLayout } | null>(null);
  const graphicsStageRef = React.useRef<HTMLDivElement | null>(null);
  const [selectedFramingId, setSelectedFramingId] = React.useState<string | null>(null);
  // TASK-228: Ctrl/Cmd+Shift+D saves what the editor holds right now beside the project (.roughcut-debug/).
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isDebugDumpShortcut(event) || !project?.path) return;
      event.preventDefault();
      void window.roughCut.saveDebugDump({ projectPath: project.path, dump: buildEditorDebugDump({
        project,
        currentTimeSec,
        previewPlaying,
        activeTool,
        selection: {
          screenClipIds: selectedScreenClipIds,
          insertedClipId: selectedInsertedClipId,
          inspector: inspectorSelection,
          censorId: selectedCensorId,
          captionId: selectedCaptionId,
          graphicId: selectedGraphicId,
          framingId: selectedFramingId,
        },
        playbackDebug: (window as unknown as Record<string, unknown>).__roughCutTimelinePlaybackDebug ?? null,
      }) })
        .then((saved) => console.info('[debug-dump] saved', saved?.path))
        .catch((error) => console.error('[debug-dump] could not save', error));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, currentTimeSec, previewPlaying, activeTool, selectedScreenClipIds, selectedInsertedClipId, inspectorSelection, selectedCensorId, selectedCaptionId, selectedGraphicId, selectedFramingId]);
  // Always the newest document, for handlers that await something slow before
  // writing. Following a censor takes tens of seconds, and the captured `project`
  // of the render that started it is stale by the time it finishes — writing that
  // back silently undoes everything done in the meantime, including deleting a
  // censor, which then reappears.
  const latestProjectRef = React.useRef(project);
  latestProjectRef.current = project;
  const censorTrackStatus = censorTrack && censorTrack.censorId === selectedCensorId ? censorTrack.message : null;
  const setCensorTrackStatus = (message: string | null) => {
    setCensorTrack(message && selectedCensorId ? { censorId: selectedCensorId, message } : null);
  };

  // Escape leaves the censor tool. An armed tool swallows preview drags that
  // normally move the camera or screen frame, so there has to be an obvious way
  // out that is not "find the button again".
  React.useEffect(() => {
    if (!censorDrawArmed) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCensorDrawArmed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [censorDrawArmed]);
  const [sourceMediaDurationSec, setSourceMediaDurationSec] = React.useState<number | null>(null);
  const isTimelineScrubbingRef = React.useRef(false);
  const [timelineScrubbing, setTimelineScrubbing] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [userTemplates, setUserTemplates] = React.useState<UserRecordingTemplate[]>([]);
  const [recordingTemplateOverrides, setRecordingTemplateOverrides] = React.useState<Record<string, RecordingTemplateOverride>>({});
  const [appliedTemplatePresetId, setAppliedTemplatePresetId] = React.useState<string | null>(null);
  const [appliedUserTemplateId, setAppliedUserTemplateId] = React.useState<string | null>(null);
  const pendingTemplatePresetApplyRef = React.useRef<string | null>(null);
  const resolvedPreviewLayoutRef = React.useRef<ResolvedPreviewLayout | null>(null);
  const aspectRatio = project.document.settings?.aspectRatio ?? 'auto';
  const effectiveRecording = React.useMemo(() => {
    if (!project.recording) return null;
    if (!Number.isFinite(sourceMediaDurationSec) || sourceMediaDurationSec === null || sourceMediaDurationSec <= 0) return project.recording;
    const fps = project.recording.fps || 30;
    const mediaFrames = Math.max(1, Math.round(sourceMediaDurationSec * fps));
    return { ...project.recording, duration: Math.min(project.recording.duration, mediaFrames) };
  }, [project.recording, sourceMediaDurationSec]);
  // Memoized so the preview's render-loop effect (which depends on `project`)
  // doesn't restart every frame: a fresh wrapper object each render would
  // cancel/rebuild requestAnimationFrame continuously and stutter zoom playback.
  const effectiveProject = React.useMemo(
    () => (effectiveRecording ? { ...project, recording: effectiveRecording } : project),
    [project, effectiveRecording],
  );
  const recordingAsset = getPrimaryRecordingAsset(project.document);
  const recordingEditModel = selectRecordingEditModel({ document: project.document as unknown as ProjectDocument, recordingAssetId: recordingAsset?.id ?? null });
  const trimInfo = resolveRecordingEditTrimInfo(recordingEditModel.trimInfo, effectiveRecording?.duration ?? project.document.composition.duration, effectiveRecording?.fps ?? 30);
  const cutRanges = recordingAsset?.id && effectiveRecording ? listCutRanges(project.document as unknown as ProjectDocument, recordingAsset.id, effectiveRecording.duration) as CutRange[] : [];
  const activeCutRanges = clipCutRangesToTrim(cutRanges, trimInfo);
  const background = recordingAsset?.presentation?.background ?? DEFAULT_RECORDING_BACKGROUND;
  const selectedZoomMarker = inspectorSelection.markerId ? findZoomMarker(project.document as unknown as ProjectDocument, inspectorSelection.markerId)?.marker ?? null : null;
  const hasCamera = Boolean(recordingAsset?.cameraAssetId && project.cameraMediaUrl);
  const cameraPresentation: CameraPresentation = {
    ...DEFAULT_CAMERA_PRESENTATION,
    ...((recordingAsset?.presentation?.camera as Partial<CameraPresentation> | undefined) ?? {}),
  };
  const cursorPresentation: CursorPresentation = {
    ...DEFAULT_CURSOR_PRESENTATION,
    ...((recordingAsset?.presentation?.cursor as Partial<CursorPresentation> | undefined) ?? {}),
  };
  const recordingPresentation = recordingAsset?.presentation as Record<string, unknown> | undefined;
  const templateScreenFrame = (recordingPresentation?.screenFrame as NormalizedRect | undefined) ?? null;
  const templateCameraFrame = (recordingPresentation?.cameraFrame as NormalizedRect | undefined) ?? null;
  const cameraCrop = (recordingPresentation?.cameraCrop as RegionCrop | undefined) ?? null;
  const screenCrop = (recordingPresentation?.screenCrop as RegionCrop | undefined) ?? null;
  const cameraSourceSize = {
    width: effectiveRecording?.camera?.width ?? 1280,
    height: effectiveRecording?.camera?.height ?? 720,
  };
  const screenSourceSize = {
    width: effectiveRecording?.width ?? 1280,
    height: effectiveRecording?.height ?? 720,
  };
  const templateOverrideSnapshot = JSON.stringify({
    aspectRatio,
    background,
    camera: cameraPresentation,
    screenFrame: templateScreenFrame,
    cameraFrame: templateCameraFrame,
  });

  React.useEffect(() => {
    if (!effectiveRecording) return;
    const maxTimeSec = effectiveRecording.duration / (effectiveRecording.fps || 30);
    setCurrentTimeSec((value) => Math.min(value, maxTimeSec));
    setTimelineSeekSec((value) => Math.min(value, maxTimeSec));
  }, [effectiveRecording]);

  React.useEffect(() => {
    setPreviewPlaying(false);
  }, [project.path]);

  async function persist(nextDocument: ProjectState['document']) {
    // Read through the ref rather than the captured `project`: a handler that
    // awaited something slow would otherwise carry the rest of the project state
    // back to how it was when that handler started.
    const previous = latestProjectRef.current;
    const optimistic = { ...previous, document: nextDocument };
    setSaveError(null);
    setIsSaving(true);
    onProjectChange(optimistic, { history: true, previous });
    try {
      const saved = await saveProjectGuarded({ path: previous.path, document: nextDocument });
      onProjectChange(saved);
    } catch (err) {
      onProjectChange(previous);
      setSaveError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setIsSaving(false);
    }
  }

  // Clean voice: Amount is a project setting saved (with undo) through persist;
  // while the slider moves only the live preview mix changes.
  const voiceClean = useVoiceCleanController({
    sourcePath: project.recording?.filePath ?? null,
    savedAmount: getVoiceCleanAmount(project.document.settings),
    onCommitAmount: (amount) => {
      const latest = latestProjectRef.current.document;
      void persist({ ...latest, settings: { ...latest.settings, voiceClean: { amount: Math.round(amount * 100) / 100 } } });
    },
  });

  // Track and clip volume: saved (with undo) through persist when a slider is
  // let go or Mute is switched; while a slider moves only the preview changes.
  const audioVolume = useAudioVolumeController({
    document: project.document as unknown as ProjectDocument,
    selectedClipIds: selectedScreenClipIds,
    addedClipSelected: Boolean(selectedInsertedClipId),
    onCommitTrack: (patch) => {
      const latest = latestProjectRef.current.document as unknown as ProjectDocument;
      const next = withRecordingAudioLevel(latest, patch);
      if (next !== latest) void persist(next as unknown as ProjectState['document']);
    },
    onCommitClip: (clipIds, patch) => {
      const latest = latestProjectRef.current.document as unknown as ProjectDocument;
      const next = withClipAudioLevel(latest, clipIds, patch);
      if (next !== latest) void persist(next as unknown as ProjectState['document']);
    },
  });

  async function updateAspectRatio(nextAspectRatio: ProjectAspectRatio) {
    if (nextAspectRatio === aspectRatio) return;
    // A manual size choice customizes this composition; it must not overwrite
    // the named layout's saved size or leave that layout selected.
    pendingTemplatePresetApplyRef.current = null;
    setAppliedTemplatePresetId(null);
    setAppliedUserTemplateId(null);
    await persist({
      ...project.document,
      settings: {
        ...project.document.settings,
        aspectRatio: nextAspectRatio,
      },
    });
  }

  async function updateBackground(patch: Partial<RecordingBackgroundStyle>) {
    if (!recordingAsset?.id) return;
    await persist({
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation);
        const nextBackground: RecordingBackgroundStyle = {
          ...DEFAULT_RECORDING_BACKGROUND,
          ...(presentation.background ?? {}),
          ...patch,
        };
        return {
          ...asset,
          presentation: {
            ...presentation,
            background: nextBackground,
          },
        };
      }),
    });
  }

  async function updateCursorPresentation(patch: Partial<CursorPresentation>) {
    if (!recordingAsset?.id) return;
    const nextDocument = {
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation);
        const nextCursor: CursorPresentation = {
          ...DEFAULT_CURSOR_PRESENTATION,
          ...(presentation.cursor ?? {}),
          ...patch,
        };
        return {
          ...asset,
          presentation: {
            ...presentation,
            cursor: nextCursor,
          },
        };
      }),
    };
    await persist(syncRecordingTimelinePresentation(nextDocument, recordingAsset.id) as ProjectState['document']);
  }

  async function updateCameraPresentation(patch: Partial<CameraPresentation>) {
    if (!recordingAsset?.id || !hasCamera) return;
    const nextDocument = {
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation);
        const nextCamera: CameraPresentation = {
          ...DEFAULT_CAMERA_PRESENTATION,
          ...(presentation.camera ?? {}),
          ...patch,
        };
        const nextPresentation: Record<string, unknown> = {
          ...presentation,
          camera: nextCamera,
        };
        return {
          ...asset,
          presentation: nextPresentation,
        };
      }),
    };
    await persist(syncRecordingTimelinePresentation(nextDocument, recordingAsset.id) as ProjectState['document']);
  }

  async function updateCameraPresentationAndFrame(patch: Partial<CameraPresentation>, frame: { x: number; y: number; w: number; h: number }) {
    if (!recordingAsset?.id || !hasCamera) return;
    const nextDocument = {
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation);
        const nextCamera: CameraPresentation = {
          ...DEFAULT_CAMERA_PRESENTATION,
          ...(presentation.camera ?? {}),
          ...patch,
        };
        return {
          ...asset,
          presentation: {
            ...presentation,
            camera: nextCamera,
            cameraFrame: {
              x: clampUnit(frame.x),
              y: clampUnit(frame.y),
              w: clampUnit(frame.w, 0.05),
              h: clampUnit(frame.h, 0.05),
            },
          },
        };
      }),
    };
    await persist(syncRecordingTimelinePresentation(nextDocument, recordingAsset.id) as ProjectState['document']);
  }

  async function updateCameraCropAndFrame(crop: RegionCrop, frame: { x: number; y: number; w: number; h: number }, patch: Partial<CameraPresentation>) {
    if (!recordingAsset?.id || !hasCamera) return;
    const nextDocument = {
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation);
        const nextCamera: CameraPresentation = {
          ...DEFAULT_CAMERA_PRESENTATION,
          ...(presentation.camera ?? {}),
          ...patch,
        };
        return {
          ...asset,
          presentation: {
            ...presentation,
            camera: nextCamera,
            cameraCrop: crop,
            cameraFrame: {
              x: clampUnit(frame.x),
              y: clampUnit(frame.y),
              w: clampUnit(frame.w, 0.05),
              h: clampUnit(frame.h, 0.05),
            },
          },
        };
      }),
    };
    await persist(syncRecordingTimelinePresentation(nextDocument, recordingAsset.id) as ProjectState['document']);
  }

  async function updateCameraFrame(frame: { x: number; y: number; w: number; h: number } | null) {
    if (!recordingAsset?.id) return;
    await persist({
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation) as unknown as Record<string, unknown>;
        const next: Record<string, unknown> = { ...presentation };
        if (frame) {
          const nextFrame = {
            x: clampUnit(frame.x),
            y: clampUnit(frame.y),
            w: clampUnit(frame.w, 0.05),
            h: clampUnit(frame.h, 0.05),
          };
          next.cameraFrame = nextFrame;
        } else {
          delete next.cameraFrame;
        }
        return { ...asset, presentation: next };
      }),
    });
  }

  async function updateCameraCrop(crop: RegionCrop | null) {
    if (!recordingAsset?.id || !hasCamera) return;
    await persist({
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation) as unknown as Record<string, unknown>;
        const next: Record<string, unknown> = { ...presentation };
        if (crop) next.cameraCrop = crop;
        else delete next.cameraCrop;
        return { ...asset, presentation: next };
      }),
    });
  }

  async function updateScreenCrop(crop: RegionCrop | null) {
    if (!recordingAsset?.id) return;
    await persist({
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation) as unknown as Record<string, unknown>;
        const next: Record<string, unknown> = { ...presentation };
        if (crop) next.screenCrop = crop;
        else delete next.screenCrop;
        return { ...asset, presentation: next };
      }),
    });
  }

  async function updateScreenFrame(frame: { x: number; y: number; w: number; h: number } | null) {
    if (!recordingAsset?.id) return;
    await persist({
      ...project.document,
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation) as unknown as Record<string, unknown>;
        const next: Record<string, unknown> = { ...presentation };
        if (frame) {
          next.screenFrame = {
            x: clampUnit(frame.x),
            y: clampUnit(frame.y),
            w: clampUnit(frame.w, 0.05),
            h: clampUnit(frame.h, 0.05),
          };
        } else {
          delete next.screenFrame;
        }
        return { ...asset, presentation: next };
      }),
    });
  }

  async function applyTemplatePreset(templateId: string) {
    const builtIn = applyRecordingTemplatePreset(background, templateId);
    const applied = recordingTemplateOverrides[templateId]
        ? {
            ...builtIn,
            aspectRatio: recordingTemplateOverrides[templateId].aspectRatio,
            background: recordingTemplateOverrides[templateId].background,
            camera: recordingTemplateOverrides[templateId].camera,
            screenFrame: recordingTemplateOverrides[templateId].screenFrame,
            cameraFrame: recordingTemplateOverrides[templateId].cameraFrame,
          }
        : builtIn;
    if (!applied) return;
    pendingTemplatePresetApplyRef.current = templateId;
    try {
      const originalAspectRatio = (recordingAsset?.metadata as Record<string, unknown> | undefined)?.recordingEditOriginalAspectRatio;
      await persist({
        ...project.document,
        settings: {
          ...project.document.settings,
          aspectRatio: applied.aspectRatio,
        },
        assets: project.document.assets?.map((asset) => {
          if (asset.id !== recordingAsset?.id) return asset;
          const presentation = withDefaultPresentation(asset.presentation) as unknown as Record<string, unknown>;
          // Built-in templates apply a full composition: aspect, background,
          // camera style, and frame geometry.
          const nextPresentation: Record<string, unknown> = {
            ...presentation,
            background: applied.background,
            camera: {
              ...DEFAULT_CAMERA_PRESENTATION,
              ...((presentation.camera as Partial<CameraPresentation> | undefined) ?? {}),
              ...applied.camera,
            },
            ...(applied.screenFrame ? { screenFrame: applied.screenFrame } : {}),
            ...(applied.cameraFrame ? { cameraFrame: applied.cameraFrame } : {}),
          };
          if (!applied.screenFrame) delete nextPresentation.screenFrame;
          if (!applied.cameraFrame) delete nextPresentation.cameraFrame;
          // Full-bleed templates (Story · 9:16) crop the screen to their shape so
          // it fills the frame; the slice stays adjustable with the crop pan
          // sliders. Leaving such a template drops its crop so a wide layout
          // does not keep showing a narrow sliver.
          const templateCropAspect = 'screenCropAspect' in applied ? applied.screenCropAspect : undefined;
          const currentCrop = presentation.screenCrop as RegionCrop | undefined;
          if (templateCropAspect) {
            // The slice follows the cursor so the action stays in the narrow frame.
            nextPresentation.screenCrop = { ...makeCameraCrop(screenSourceSize, { enabled: true, aspectRatio: templateCropAspect, zoom: 1 }), followCursor: true };
          } else if (currentCrop?.enabled && currentCrop.aspectRatio === '9:16') {
            nextPresentation.screenCrop = { ...currentCrop, enabled: false };
          }
          // A template owns the composition geometry. Do not let an older
          // frame-specific camera layout override the new 16:9 screen/PiP
          // arrangement at a later playhead position.
          delete nextPresentation.cameraLayouts;
          return {
            ...asset,
            metadata: originalAspectRatio
              ? asset.metadata
              : { ...(asset.metadata ?? {}), recordingEditOriginalAspectRatio: project.document.settings?.aspectRatio ?? 'auto' },
            presentation: nextPresentation,
          };
        }),
      });
      setAppliedTemplatePresetId(templateId);
      setAppliedUserTemplateId(null);
    } catch (err) {
      if (pendingTemplatePresetApplyRef.current === templateId) pendingTemplatePresetApplyRef.current = null;
      throw err;
    }
  }

  React.useEffect(() => {
    let cancelled = false;
    window.roughCut.listUserTemplates().then(
      (list) => { if (!cancelled) setUserTemplates(list); },
      () => { /* missing or unreadable file → empty list is the right default */ },
    );
    return () => { cancelled = true; };
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    window.roughCut.listRecordingTemplateOverrides().then(
      (list) => {
        if (cancelled) return;
        setRecordingTemplateOverrides(Object.fromEntries(list.map((override) => [override.templateId, override])));
      },
      () => { /* missing or unreadable file -> built-in defaults */ },
    );
    return () => { cancelled = true; };
  }, []);

  React.useEffect(() => {
    if (!appliedTemplatePresetId || appliedUserTemplateId || !recordingAsset?.id) return;
    const pendingTemplatePresetApply = pendingTemplatePresetApplyRef.current;
    if (pendingTemplatePresetApply) {
      if (pendingTemplatePresetApply === appliedTemplatePresetId) {
        pendingTemplatePresetApplyRef.current = null;
      }
      return;
    }
    const timeout = window.setTimeout(() => {
      window.roughCut.saveRecordingTemplateOverride({
        templateId: appliedTemplatePresetId,
        aspectRatio,
        background,
        camera: cameraPresentation,
        presentation: { screenFrame: templateScreenFrame, cameraFrame: templateCameraFrame },
      }).then(
        (saved) => setRecordingTemplateOverrides((current) => ({ ...current, [saved.templateId]: saved })),
        () => { /* persistence is best-effort; project save still owns current state */ },
      );
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [appliedTemplatePresetId, appliedUserTemplateId, recordingAsset?.id, templateOverrideSnapshot]);

  async function applyUserTemplate(template: UserRecordingTemplate) {
    // Saved user templates are authoritative for layout. Replace the camera
    // and frame fields fully (no merge with current presentation) so the
    // user gets back exactly what they saved, including the drag positions.
    setAppliedTemplatePresetId(null);
    setAppliedUserTemplateId(template.id);
    // Strip undefined values from template.camera so they don't shadow
    // DEFAULT_CAMERA_PRESENTATION (older saved templates omit the optional
    // shadow/padding fields entirely; we want defaults to fill in).
    const templateCamera: Partial<CameraPresentation> = {};
    for (const [key, value] of Object.entries(template.camera)) {
      if (value !== undefined) (templateCamera as Record<string, unknown>)[key] = value;
    }
    await persist({
      ...project.document,
      settings: { ...project.document.settings, aspectRatio: template.aspectRatio },
      assets: project.document.assets?.map((asset) => {
        if (asset.id !== recordingAsset?.id) return asset;
        const presentation = withDefaultPresentation(asset.presentation) as unknown as Record<string, unknown>;
        const nextPresentation: Record<string, unknown> = {
          ...presentation,
          background: template.background,
          camera: { ...DEFAULT_CAMERA_PRESENTATION, ...templateCamera },
        };
        if (template.screenFrame) nextPresentation.screenFrame = template.screenFrame;
        else delete nextPresentation.screenFrame;
        if (template.cameraFrame) nextPresentation.cameraFrame = template.cameraFrame;
        else delete nextPresentation.cameraFrame;
        delete nextPresentation.cameraLayouts;
        return { ...asset, presentation: nextPresentation };
      }),
    });
  }

  async function saveUserTemplate(label: string) {
    const recPresentation = recordingAsset?.presentation as Record<string, unknown> | undefined;
    const screenFrame = (recPresentation?.screenFrame as NormalizedRect | undefined) ?? null;
    const cameraFrame = (recPresentation?.cameraFrame as NormalizedRect | undefined) ?? null;
    const saved = await window.roughCut.saveUserTemplate({
      label,
      aspectRatio,
      background,
      camera: cameraPresentation,
      presentation: { screenFrame, cameraFrame },
    });
    setUserTemplates((list) => [...list, saved]);
    setAppliedUserTemplateId(saved.id);
  }

  async function renameUserTemplate(id: string, label: string) {
    const updated = await window.roughCut.renameUserTemplate({ id, label });
    setUserTemplates((list) => list.map((t) => (t.id === id ? updated : t)));
  }

  async function deleteUserTemplate(id: string) {
    await window.roughCut.deleteUserTemplate({ id });
    setUserTemplates((list) => list.filter((t) => t.id !== id));
    setAppliedUserTemplateId((current) => (current === id ? null : current));
  }

  async function updateTrim(nextStartFrame: number, nextEndFrame: number) {
    if (!recordingAsset?.id || !effectiveRecording) return;
    const totalFrames = Math.max(1, effectiveRecording.duration);
    const startFrame = Math.max(0, Math.min(totalFrames - 1, Math.round(nextStartFrame)));
    const endFrame = Math.max(startFrame + 1, Math.min(totalFrames, Math.round(nextEndFrame)));
    const durationFrames = endFrame - startFrame;
    const cameraOffset = Math.max(0, Math.round((effectiveRecording.camera as { sourceInFrames?: number } | undefined)?.sourceInFrames ?? 0));
    await persist(updateRecordingTimelineTrim(project.document, { assetId: recordingAsset.id, cameraAssetId: recordingAsset.cameraAssetId as string | null | undefined, cameraOffset, startFrame, endFrame }) as ProjectState['document']);
    setCurrentTimeSec(Math.min(currentTimeSec, durationFrames / (effectiveRecording.fps || 30)));
  }

  async function updateTimelineClipTrim(clipId: string, edge: 'head' | 'tail', frame: number, options: { ripple?: boolean } = {}) {
    if (!effectiveRecording) return;
    if (!recordingAsset?.id) return;
    console.info('[trim]', JSON.stringify({ clipId: clipId.slice(0, 14), edge, frame, ripple: options.ripple }));
    if (options.ripple === false) {
      await trimTimelineClipLeavingGap(clipId, edge, frame);
      return;
    }
    try {
      // Shortening a section closes the gap on every linked lane. A plain trim
      // left an empty stretch that the preview (correctly) draws black, and the
      // playhead landed right in it (2026-09-27).
      const nextDocument = trimRecordingClipEdge(project.document as unknown as ProjectDocument, {
        assetId: recordingAsset.id,
        clipId,
        edge,
        frame,
      }) as unknown as ProjectState['document'];
      if (nextDocument === project.document) { console.warn('[trim] ripple trim changed nothing', JSON.stringify({ edge, frame })); return; }
      await persist(nextDocument);
    } catch (error) {
      // Invalid trims are rejected by the command layer; keep the current edit intact.
      console.warn('[trim] ripple trim rejected', error instanceof Error ? error.message : String(error));
    }
  }

  // Ripple off: the section changes and everything else stays where it is,
  // leaving an empty stretch the user asked for.
  async function trimTimelineClipLeavingGap(clipId: string, edge: 'head' | 'tail', frame: number) {
    try {
      const beforeDocument = canonicalizeProjectDocument(project.document as unknown as ProjectDocument);
      const beforeClips = beforeDocument.timeline.tracks.flatMap((track) => track.clips);
      const target = beforeClips.find((clip) => clip.id === clipId);
      const linkedClipIds = new Set(
        target?.linkGroupId
          ? beforeClips
            .filter((clip) => clip.linkGroupId === target.linkGroupId && clip.timelineIn === target.timelineIn && clip.timelineOut === target.timelineOut)
            .map((clip) => clip.id)
          : [clipId],
      );
      const trimmedDocument = trimClipEdge(beforeDocument, { clipId, edge, frame }).document;
      const nextDocument = {
        ...trimmedDocument,
        timeline: {
          ...trimmedDocument.timeline,
          tracks: trimmedDocument.timeline.tracks.map((track) => ({
            ...track,
            clips: track.clips.map((clip) => {
              if (linkedClipIds.has(clip.id)) return clip;
              return beforeClips.find((beforeClip) => beforeClip.id === clip.id) ?? clip;
            }),
          })),
        },
      } as unknown as ProjectState['document'];
      await persist(nextDocument);
    } catch {
      // Invalid trims are rejected by the command layer; keep the current edit intact.
    }
  }

  async function updateTimelineClipPosition(clipId: string, timelineIn: number) {
    if (!effectiveRecording) return;
    try {
      const nextDocument = moveClip(project.document as unknown as ProjectDocument, { clipId, timelineIn }).document as unknown as ProjectState['document'];
      await persist(nextDocument);
    } catch {
      // Invalid moves are rejected by the command layer; keep the current edit intact.
    }
  }

  // One undoable edit (persist records history). Errors are shown, not swallowed: a restore
  // that the timeline rejects used to look like a dead button.
  function restoreHiddenSourceEdge(edge: 'head' | 'tail') {
    if (!recordingAsset?.id) return;
    try {
      const next = restoreRecordingSourceEdge(project.document, { assetId: recordingAsset.id, edge }) as ProjectState['document'];
      if (next === project.document) return;
      void persist(next);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not restore the hidden footage.');
    }
  }

  function setTrimStartToPlayhead() {
    if (!effectiveRecording) return;
    updateTrim(Math.round(currentTimeSec * effectiveRecording.fps), trimInfo.endFrame);
  }

  function setTrimEndToPlayhead() {
    if (!effectiveRecording) return;
    updateTrim(trimInfo.startFrame, Math.round(currentTimeSec * effectiveRecording.fps));
  }

  function resetTrim() {
    if (!recordingAsset?.id) return;
    void persist(restoreRecordingFullSource(project.document, { assetId: recordingAsset.id }) as ProjectState['document']);
  }

  function restoreOriginalRecording() {
    if (!recordingAsset?.id) return;
    void persist(restoreRecordingOriginalState(project.document, { assetId: recordingAsset.id }) as ProjectState['document']);
  }

  async function restoreCut(cutRangeId: string) {
    if (!recordingAsset?.id || !effectiveRecording) return;
    const nextDocument = removeCutRange(project.document as unknown as ProjectDocument, recordingAsset.id, cutRangeId, effectiveRecording.duration) as unknown as ProjectState['document'];
    await persist(nextDocument);
  }

  async function clearCuts() {
    if (!recordingAsset?.id) return;
    const nextDocument = clearCutRanges(project.document as unknown as ProjectDocument, recordingAsset.id) as unknown as ProjectState['document'];
    await persist(nextDocument);
  }

  function exportWithResolvedPreviewLayout(mode: ExportMode) {
    const documentForExport = recordingAsset?.id
      ? mergeResolvedPreviewLayout(project.document, recordingAsset.id, resolvedPreviewLayoutRef.current)
      : project.document;
    onExportMode(mode, documentForExport);
  }

  async function updateZoomMarkerRange(markerId: string, startFrame: number, endFrame: number) {
    const nextDocument = updateMarkerRange(project.document as unknown as ProjectDocument, markerId, startFrame, endFrame) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function updateZoomMarkerStrength(markerId: string, strength: number) {
    const nextDocument = updateMarkerStrength(project.document as unknown as ProjectDocument, markerId, strength) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function updateZoomMarkerFocalPoint(markerId: string, x: number, y: number) {
    const nextDocument = updateMarkerFocalPoint(project.document as unknown as ProjectDocument, markerId, x, y) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function removeZoomMarker(markerId: string) {
    const nextDocument = removeMarker(project.document as unknown as ProjectDocument, markerId) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function addCensorAtRect(rect: { x: number; y: number; w: number; h: number }) {
    if (!effectiveRecording) return;
    const startFrame = Math.round(currentTimeSec * effectiveRecording.fps);
    const nextDocument = addCensorRegionAt(project.document as unknown as ProjectDocument, {
      rect,
      startFrame,
    }) as unknown as ProjectState['document'];
    // A stray click draws nothing; the document layer rejects it and returns the
    // same object, so there is no undo entry and the tool stays armed.
    if (nextDocument === project.document) return;
    setCensorDrawArmed(false);
    await persist(nextDocument);
  }


  const selectedCensorRegion = selectedCensorId
    ? listCensorRegions(project.document as unknown as ProjectDocument).find((region) => region.id === selectedCensorId) ?? null
    : null;



  async function createCensorForRange(startFrame: number, endFrame: number) {
    const before = listCensorRegions(project.document as unknown as ProjectDocument);
    const nextDocument = addCensorRegionAt(project.document as unknown as ProjectDocument, {
      rect: DEFAULT_CENSOR_RECT,
      startFrame,
      endFrame,
    }) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    // Select the new one so its handles appear on the preview straight away — the box
    // still needs positioning, and an unselected censor gives no affordance for that.
    const after = listCensorRegions(nextDocument as unknown as ProjectDocument);
    const created = after.find((region) => !before.some((existing) => existing.id === region.id));
    if (created) setSelectedCensorId(created.id);
    await persist(nextDocument);
  }

  async function updateCensorRect(censorId: string, rect: { x: number; y: number; w: number; h: number }, frame?: number) {
    // The frame says which position along a tracked path the drag was correcting;
    // for a still censor it is ignored.
    const nextDocument = updateCensorRegionRect(project.document as unknown as ProjectDocument, censorId, rect, { frame: frame ?? null }) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function trackCensor(censorId: string) {
    setCensorTrackBusy(true);
    setCensorTrackStatus('Reading the recording…');
    // A censor covering minutes takes tens of seconds to analyse. Without a sign of
    // life the button looks hung, which is exactly how this read the first time.
    const stopProgress = window.roughCut.onCensorTrackProgress(({ analyzedFrames, totalFrames }) => {
      const percent = totalFrames > 0 ? Math.min(99, Math.round((analyzedFrames / totalFrames) * 100)) : 0;
      setCensorTrackStatus(`Following the content — ${percent}%`);
    });
    try {
      const result = await window.roughCut.trackCensorRegion({
        document: latestProjectRef.current.document,
        regionId: censorId,
      });
      const keyframes = result?.keyframes ?? [];
      // A censor that ends up exactly where it started is not a success worth
      // reporting as one — and it happens two very different ways. Saying which is
      // the difference between the user retrying usefully and the user believing a
      // censor follows something when it does not, which they would otherwise
      // discover in the finished video.
      const barelyMoved = (result?.movedBy ?? 0) < 0.01;
      if (keyframes.length < 2 || barelyMoved) {
        setCensorTrackStatus(
          (result?.confidence ?? 0) < 0.5
            ? 'Lost track of what is under the censor, so it stayed put. Try a box with more detail in it, or one that stays put for longer.'
            : 'Nothing under this censor moved, so it stayed where it is.',
        );
        return;
      }
      // The newest document, NOT the one this run started from. Analysis takes tens
      // of seconds; writing back the snapshot it began with would undo every edit
      // made while it ran. If the censor was deleted meanwhile this is a no-op, and
      // the deletion stands — rather than the censor coming back from the dead.
      const current = latestProjectRef.current;
      const nextDocument = setCensorRegionKeyframes(
        current.document as unknown as ProjectDocument,
        censorId,
        keyframes,
      ) as unknown as ProjectState['document'];
      if (nextDocument === current.document) {
        setCensorTrackStatus('That censor is gone, so there was nothing to apply the tracking to.');
        return;
      }
      await persist(nextDocument);
      setCensorTrackStatus(
        result.confidence < 0.7
          ? `Following, but it lost the target for part of the time — check it before exporting.`
          : `Following the content — ${keyframes.length} points over ${result.analyzedFrames} frames.`,
      );
    } catch (error) {
      setCensorTrackStatus(error instanceof Error ? error.message : 'Could not follow the content.');
    } finally {
      stopProgress();
      setCensorTrackBusy(false);
    }
  }

  async function clearCensorTrack(censorId: string) {
    const nextDocument = setCensorRegionKeyframes(project.document as unknown as ProjectDocument, censorId, []) as unknown as ProjectState['document'];
    setCensorTrackStatus(null);
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function updateCensorSoftness(censorId: string, softness: number) {
    const nextDocument = setCensorRegionSoftness(project.document as unknown as ProjectDocument, censorId, softness) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function updateCensorRange(censorId: string, startFrame: number, endFrame: number) {
    const nextDocument = updateCensorRegionRange(project.document as unknown as ProjectDocument, censorId, startFrame, endFrame) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function toggleCensorMode(censorId: string) {
    const current = listCensorRegions(project.document as unknown as ProjectDocument).find((region) => region.id === censorId);
    const nextDocument = setCensorRegionMode(project.document as unknown as ProjectDocument, censorId, current?.mode === 'solid' ? 'pixelate' : 'solid') as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function removeCensor(censorId: string) {
    const nextDocument = removeCensorRegion(project.document as unknown as ProjectDocument, censorId) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    if (selectedCensorId === censorId) setSelectedCensorId(null);
    await persist(nextDocument);
  }

  // Claude-made graphics: timeline-level layers over the whole composite.
  // A size/position drag previews through `graphicLayoutDraft` and saves once.
  const savedGraphics = listGraphics(project.document as unknown as ProjectDocument);
  const graphics = graphicLayoutDraft
    ? savedGraphics.map((graphic) => (graphic.id === graphicLayoutDraft.id ? { ...graphic, layout: graphicLayoutDraft.layout } : graphic))
    : savedGraphics;
  function changeGraphicLayout(id: string, patch: Partial<GraphicLayout>, commit: boolean) {
    const base = savedGraphics.find((graphic) => graphic.id === id);
    if (!base) return;
    const layout = { ...(graphicLayoutDraft?.id === id ? graphicLayoutDraft.layout : base.layout), ...patch };
    if (!commit) {
      setGraphicLayoutDraft({ id, layout });
      return;
    }
    setGraphicLayoutDraft(null);
    void persistGraphics(setGraphicLayout(project.document as unknown as ProjectDocument, id, layout), 'layout');
  }
  const graphicsFps = project.recording?.fps ?? 30;
  // The export canvas (default long edge), so a graphic lays out identically in
  // the scaled-down preview and the exported file.
  const graphicsCanvas = getStyledCanvasResolution({ aspectRatio, sourceWidth: screenSourceSize.width, sourceHeight: screenSourceSize.height });

  async function persistGraphics(nextDocument: ProjectDocument, action: string) {
    if (nextDocument === (project.document as unknown as ProjectDocument)) return;
    // Logged so a lost or duplicated graphic can be traced in the runtime log.
    console.info(`[graphics] ${action}: ${listGraphics(project.document as unknown as ProjectDocument).length} -> ${listGraphics(nextDocument).map((graphic) => `${graphic.id}@${graphic.startFrame}-${graphic.endFrame}`).join(', ') || 'none'} (project ${project.path})`);
    await persist(nextDocument as unknown as ProjectState['document']);
  }

  async function addGeneratedGraphic(graphic: GeneratedGraphic, request: string) {
    const id = `g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    // At the playhead, unless the request itself named a start time.
    const startSec = requestMentionsTime(request) && graphic.startSec !== null ? graphic.startSec : currentTimeSec;
    const startFrame = Math.round(startSec * graphicsFps);
    setSelectedGraphicId(id);
    await persistGraphics(addGraphic(project.document as unknown as ProjectDocument, {
      id,
      title: graphic.title,
      html: graphic.html,
      fields: graphic.fields,
      request,
      direction: graphic.direction ?? null,
      designedSec: graphic.durationSec,
      startFrame,
      endFrame: startFrame + Math.max(1, Math.round(graphic.durationSec * graphicsFps)),
      timelineFrames: recordingEditModel.timelineDurationFrames,
    }), 'add');
  }

  // A generation finishing after a tab switch lands through these, so it uses
  // this render's project, never the one from when the generation started.
  graphicJobHandlers.add = (graphic, request) => void addGeneratedGraphic(graphic as GeneratedGraphic, request);
  graphicJobHandlers.replace = (id, graphic, request) => {
    const next = graphic as GeneratedGraphic;
    void persistGraphics(replaceGraphicContent(project.document as unknown as ProjectDocument, id, { title: next.title, html: next.html, fields: next.fields, request, designedSec: next.durationSec }), 'replace');
  };

  function selectGraphic(id: string | null) {
    setSelectedGraphicId(id);
    if (id) onActiveToolChange('graphics');
  }

  async function removeGraphicById(id: string) {
    if (selectedGraphicId === id) setSelectedGraphicId(null);
    await persistGraphics(removeGraphic(project.document as unknown as ProjectDocument, id), 'remove');
  }

  // Delete/Backspace removes the selected graphic wherever it was selected
  // (timeline block, viewer box or list). Clicking a block leaves focus on the
  // playhead slider, so this listens on the whole editor, and only real text
  // fields (not sliders or buttons) keep the key for themselves.
  function handleEditorKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if (!selectedGraphicId || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    const inputType = target instanceof HTMLInputElement ? target.type : '';
    const textEntry = target instanceof HTMLTextAreaElement || target?.isContentEditable
      || (target instanceof HTMLInputElement && !['range', 'checkbox', 'radio', 'button', 'color'].includes(inputType));
    if (textEntry) return;
    event.preventDefault();
    event.stopPropagation();
    void removeGraphicById(selectedGraphicId);
  }

  // A framing range only means something while the screen is cropped.
  const framingAvailable = Boolean(screenCrop?.enabled);
  const selectedFramingRange = framingAvailable && selectedFramingId
    ? listFramingRanges(project.document as unknown as ProjectDocument).find((range) => range.id === selectedFramingId) ?? null
    : null;

  function selectFramingRange(rangeId: string | null) {
    setSelectedFramingId(rangeId);
    if (!rangeId) return;
    // One reticle at a time: aiming a framing range must not move a zoom's focus.
    if (inspectorSelection.markerId) setInspectorSelection(DEFAULT_INSPECTOR_SELECTION);
    setSelectedCensorId(null);
  }

  /** Where the cropped view sits at a source frame right now, as a starting aim. */
  function framingFocalAt(sourceFrame: number) {
    const document = project.document as unknown as ProjectDocument;
    const { width, height } = screenSourceSize;
    if (!screenCrop?.enabled || !(width > 0) || !(height > 0)) return { x: 0.5, y: 0.5 };
    const fps = effectiveRecording?.fps && effectiveRecording.fps > 0 ? effectiveRecording.fps : 30;
    const events = getCursorEvents(document);
    const lookup = (frame: number) => {
      const point = cursorAtTimeMs(events, (frame / fps) * 1000, fps);
      return point ? { x: point.x / width, y: point.y / height } : null;
    };
    const crop = resolveFramedCrop(screenCrop, width, height, sourceFrame, fps, lookup, listFramingRanges(document));
    return { x: (crop.x + crop.width / 2) / width, y: (crop.y + crop.height / 2) / height };
  }

  async function createFramingForRange(startFrame: number, endFrame: number) {
    const before = listFramingRanges(project.document as unknown as ProjectDocument);
    const nextDocument = addFramingRangeAt(project.document as unknown as ProjectDocument, {
      startFrame,
      endFrame,
      // Start from what is on screen, so creating a range does not jump the view;
      // the user then clicks the picture to aim it.
      focalPoint: framingFocalAt(startFrame),
    }) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    const created = listFramingRanges(nextDocument as unknown as ProjectDocument).find((range) => !before.some((existing) => existing.id === range.id));
    if (created) selectFramingRange(created.id);
    await persist(nextDocument);
  }

  /** Two-second hold starting at the playhead (the recording frame shown there). */
  async function addFramingHoldAtPlayhead() {
    const fps = effectiveRecording?.fps && effectiveRecording.fps > 0 ? effectiveRecording.fps : 30;
    const clips = recordingEditModel.screenClips as unknown as Parameters<typeof timelineFrameToSourceFrame>[0];
    const startFrame = timelineFrameToSourceFrame(clips, Math.round(currentTimeSec * fps), { clamp: true });
    if (startFrame === null || startFrame === undefined) return;
    await createFramingForRange(startFrame, startFrame + Math.round(fps * 2));
  }

  async function updateFramingRange(rangeId: string, startFrame: number, endFrame: number) {
    const nextDocument = updateFramingRangeRange(project.document as unknown as ProjectDocument, rangeId, startFrame, endFrame) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function updateFramingFocal(rangeId: string, x: number, y: number) {
    const nextDocument = updateFramingRangeFocalPoint(project.document as unknown as ProjectDocument, rangeId, { x, y }) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function removeFraming(rangeId: string) {
    const nextDocument = removeFramingRange(project.document as unknown as ProjectDocument, rangeId) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    if (selectedFramingId === rangeId) setSelectedFramingId(null);
    await persist(nextDocument);
  }

  async function removeZoomMarkers(markerIds: string[]) {
    const nextDocument = removeMarkers(project.document as unknown as ProjectDocument, markerIds) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function addZoomMarkerAtTime(sourceTimeSec: number) {
    if (!effectiveRecording) return;
    const fps = effectiveRecording.fps;
    const frame = Math.round(sourceTimeSec * fps);
    const nextDocument = addManualMarkerAtFrame(project.document as unknown as ProjectDocument, frame, fps) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function addCutBetween(startFrame: number, endFrame: number) {
    if (!recordingAsset?.id || !effectiveRecording) return;
    const nextDocument = rippleDeleteRecordingRange(project.document as unknown as ProjectDocument, {
      assetId: recordingAsset.id,
      startFrame,
      endFrame,
    }) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  async function editInsertedMedia(edit: (document: ProjectDocument) => ProjectDocument) {
    try {
      const current = latestProjectRef.current.document as unknown as ProjectDocument;
      const next = edit(current);
      if (next === current) return;
      await persist(next as unknown as ProjectState['document']);
    } catch {
      // Overlaps and out-of-file trims are refused by the model; keep the edit as it was.
    }
  }

  async function splitAtPlayhead() {
    if (!effectiveRecording) return;
    const frame = Math.round(currentTimeSec * (effectiveRecording.fps || 30));
    await splitAtFrame(frame);
  }

  async function splitAtFrame(frame: number) {
    if (!recordingAsset?.id || !effectiveRecording) return;
    const nextDocument = splitInsertedClipsAt(splitRecordingAtFrame(project.document as unknown as ProjectDocument, {
      assetId: recordingAsset.id,
      frame,
    }) as unknown as ProjectDocument, { frame }) as unknown as ProjectState['document'];
    if (nextDocument === project.document) return;
    await persist(nextDocument);
  }

  function handleTimelineScrub(nextTimeSec: number) {
    setCurrentTimeSec(nextTimeSec);
    if (isTimelineScrubbingRef.current) return;
    setTimelineSeekSec(nextTimeSec);
  }

  function handleTimelineScrubStart() {
    isTimelineScrubbingRef.current = true;
    setTimelineScrubbing(true);
    setPreviewPlaying(false);
  }

  function handleTimelineScrubEnd(nextTimeSec: number) {
    isTimelineScrubbingRef.current = false;
    setTimelineScrubbing(false);
    setCurrentTimeSec(nextTimeSec);
    setTimelineSeekSec(nextTimeSec);
  }

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableShortcutTarget(event.target) || event.repeat) return;
      const maxTimeSec = effectiveRecording ? effectiveRecording.duration / (effectiveRecording.fps || 30) : 0;
      if ((event.metaKey || event.ctrlKey) && shortcutLetter(event) === 'e') {
        event.preventDefault();
        exportWithResolvedPreviewLayout(exportMode);
        return;
      }
      if (!effectiveRecording) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const nextTimeSec = Math.max(0, Math.min(maxTimeSec, currentTimeSec + direction));
        setCurrentTimeSec(nextTimeSec);
        setTimelineSeekSec(nextTimeSec);
      } else if (event.key === '[') {
        event.preventDefault();
        setTrimStartToPlayhead();
      } else if (event.key === ']') {
        event.preventDefault();
        setTrimEndToPlayhead();
      } else if (shortcutLetter(event) === 's') {
        event.preventDefault();
        void splitAtPlayhead();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTimeSec, effectiveRecording, exportMode, onExportMode, trimInfo, recordingAsset?.id, project.document]);

  function focusInspectorContext(selection: InspectorSelection) {
    setInspectorSelection(selection);
    // Each selection opens the tab that edits it. Clip selections keep the current tab:
    // clips are edited on the timeline itself.
    if (selection.group === 'camera') {
      onActiveToolChange('camera', { revealPanel: false });
    } else if (selection.group === 'zoom') {
      onActiveToolChange('zoom', { revealPanel: false });
    } else if (selection.group === 'cursor') {
      onActiveToolChange('cursor', { revealPanel: false });
    }
  }

  return (
    <CaptionSelectionContext.Provider value={captionSelectionValue}>
    <VoiceCleanContext.Provider value={voiceClean}>
    <AudioVolumeContext.Provider value={audioVolume}>
    <section className={`projectEditor ${setupBoardOpen ? '' : 'setupClosed'} ${inspectorOpen ? '' : 'inspectorClosed'}`} aria-label="Project editor" data-ui-region="editor-workspace"  onKeyDown={handleEditorKeyDown} data-inspector-state={inspectorOpen ? 'expanded' : 'collapsed'}>
      <ToolRail active={activeTool} onSelect={onActiveToolChange} panelOpen={setupBoardOpen} onTogglePanel={onSetupBoardToggle} />
      {activeTool === 'graphics' ? (
        <GraphicsPanel
          graphics={graphics}
          selectedGraphicId={selectedGraphicId}
          fps={graphicsFps}
          canvas={graphicsCanvas}
          disabled={isSaving}
          onSelect={selectGraphic}
          onFieldsChange={(id, values) => void persistGraphics(updateGraphicFields(project.document as unknown as ProjectDocument, id, values), 'fields')}
          onAnimateChange={(id, animate) => void persistGraphics(setGraphicAnimate(project.document as unknown as ProjectDocument, id, animate), 'animate')}
          onLayoutChange={changeGraphicLayout}
          onTimingChange={(id, timing) => void persistGraphics(setGraphicTiming(project.document as unknown as ProjectDocument, id, timing), 'timing')}
          onReorder={(id, where) => void persistGraphics(reorderGraphic(project.document as unknown as ProjectDocument, id, where), 'reorder')}
          onRemove={(id) => void removeGraphicById(id)}
        />
      ) : <EditorToolBoard activeTool={activeTool} project={effectiveProject} fps={effectiveRecording?.fps} background={background} cameraPresentation={cameraPresentation} screenFrame={templateScreenFrame} cameraFrame={templateCameraFrame} cameraCrop={cameraCrop} cameraSourceSize={cameraSourceSize} screenCrop={screenCrop} screenSourceSize={screenSourceSize} cursorPresentation={cursorPresentation} hasCamera={hasCamera} aspectRatio={aspectRatio} disabled={isSaving} trimInfo={trimInfo} timelineWarning={recordingEditModel.warning} cutRanges={activeCutRanges} userTemplates={userTemplates} recordingTemplateOverrides={recordingTemplateOverrides} appliedTemplatePresetId={appliedTemplatePresetId} appliedUserTemplateId={appliedUserTemplateId} onProjectChange={onProjectChange} onBackgroundChange={updateBackground} onCameraPresentationChange={updateCameraPresentation} onCameraPresentationAndFrameChange={updateCameraPresentationAndFrame} onCameraCropAndFrameChange={updateCameraCropAndFrame} onCameraCropChange={updateCameraCrop} onScreenCropChange={updateScreenCrop} onCursorPresentationChange={updateCursorPresentation} onScreenFrameChange={updateScreenFrame} onCameraFrameChange={updateCameraFrame} onAspectRatioChange={updateAspectRatio} onTemplatePresetSelect={applyTemplatePreset} onApplyUserTemplate={applyUserTemplate} onSaveUserTemplate={saveUserTemplate} onRenameUserTemplate={renameUserTemplate} onDeleteUserTemplate={deleteUserTemplate} onResetTrim={resetTrim} onRestoreOriginal={restoreOriginalRecording} onRemoveCutRange={restoreCut} onClearCutRanges={clearCuts} censorCount={listCensorRegions(project.document as unknown as ProjectDocument).length} censorDrawArmed={censorDrawArmed} onCensorDrawArmedChange={setCensorDrawArmed} selectedCensorId={selectedCensorId} selectedCensorSoftness={resolveCensorSoftness(listCensorRegions(project.document as unknown as ProjectDocument).find((region) => region.id === selectedCensorId))} onCensorSoftnessChange={updateCensorSoftness} selectedCensorFollows={Boolean((listCensorRegions(project.document as unknown as ProjectDocument).find((region) => region.id === selectedCensorId)?.keyframes?.length ?? 0) > 1)} censorTrackBusy={censorTrackBusy} censorTrackStatus={censorTrackStatus} onCensorTrack={trackCensor} onCensorClearTrack={clearCensorTrack} framingHoldCount={framingAvailable ? listFramingRanges(project.document as unknown as ProjectDocument).length : 0} framingHoldSelected={Boolean(selectedFramingRange)} onAddFramingHold={addFramingHoldAtPlayhead} />}
      <div className="stageColumn" aria-label="Central stage" data-ui-region="central-stage" ref={graphicsStageRef}>
        <h2 className="srOnly">{project.document.name}</h2>
        {project.mediaUrl ? <GraphicsOverlay stageRef={graphicsStageRef} graphics={graphics} currentTimeSec={currentTimeSec} fps={graphicsFps} canvasWidth={graphicsCanvas.width} canvasHeight={graphicsCanvas.height} selectedGraphicId={selectedGraphicId} editable={!previewPlaying} onLayoutChange={changeGraphicLayout} onSelect={selectGraphic} /> : null}
        {project.mediaUrl ? (
          <VideoPreview project={effectiveProject} isPlaying={takePlayback ? takePlayback.playing : undefined} audioMuted={Boolean(takePlayback?.muted)} seekTimeSec={timelineSeekSec} trimStartSec={trimInfo.startSec} trimEndSec={trimInfo.endSec} cutRanges={toTrimRelativeCutRanges(activeCutRanges, trimInfo)} timeMode="timeline" scrubbing={timelineScrubbing} onCurrentTimeChange={setCurrentTimeSec} onPlayingChange={setPreviewPlaying} onCameraFrameChange={updateCameraFrame} onScreenFrameChange={updateScreenFrame} onSourceMediaDurationChange={setSourceMediaDurationSec} onResolvedLayoutChange={(layout) => { resolvedPreviewLayoutRef.current = layout; }} selectedZoomFocal={selectedZoomMarker ? { id: selectedZoomMarker.id, x: selectedZoomMarker.focalPoint.x, y: selectedZoomMarker.focalPoint.y } : null} onZoomFocalChange={updateZoomMarkerFocalPoint} selectedFramingFocal={selectedFramingRange && !selectedZoomMarker ? { id: selectedFramingRange.id, x: selectedFramingRange.focalPoint.x, y: selectedFramingRange.focalPoint.y } : null} onFramingFocalChange={updateFramingFocal} censorDrawArmed={censorDrawArmed} onCensorDraw={addCensorAtRect} selectedCensor={selectedCensorRegion} onCensorRectChange={updateCensorRect} voiceClean={voiceClean.preview} trackGain={audioVolume.previewTrackGain} clipGainOverride={audioVolume.clipGainOverride} />
        ) : (
          // P-AI-C/TASK-169 — empty-state for blank projects (no assets).
          <section className="projectPreviewEmpty" data-testid="project-preview-empty" aria-label="Blank project empty state">
            <h3>This project has no recording yet.</h3>
            <p>Record a new take to start editing, or import a file from the Projects view.</p>
            <button type="button" className="libraryOpenFile" onClick={onRetake}>Record a take</button>
          </section>
        )}
      </div>
        <div className="timelineDock" aria-label="Timeline and review rail" data-ui-region="timeline-review-rail" style={timelineViewportMaxPx != null ? ({ '--timeline-max-h': `${timelineViewportMaxPx}px` } as React.CSSProperties) : undefined}>
          <div className="timelineResizeHandle" role="separator" aria-orientation="horizontal" aria-label="Resize timeline" title="Drag to resize the timeline and preview" onPointerDown={startTimelineResize} onDoubleClick={resetTimelineResize} />
          <div className="timelineHeader">
          <p className="timelineHeaderTitle">Timeline</p>
            <span>{formatClock(currentTimeSec)}</span>
          </div>
           {effectiveRecording ? <VisualTimeline project={effectiveProject} currentTimeSec={currentTimeSec} isPlaying={previewPlaying} selectedZoomMarkerId={selectedZoomMarker?.id ?? null} cutRanges={activeCutRanges} cutModeActive={cutModeActive} onCutModeToggle={() => setCutModeActive((v) => !v)} onScrub={handleTimelineScrub} onScrubStart={handleTimelineScrubStart} onScrubEnd={handleTimelineScrubEnd} onTrimClipEdge={updateTimelineClipTrim} onMoveClip={updateTimelineClipPosition} onSplitAtFrame={splitAtFrame} onSplitAtPlayhead={splitAtPlayhead} onRestoreOriginal={restoreOriginalRecording} onRestoreTrimStart={() => restoreHiddenSourceEdge('head')} onRestoreTrimEnd={() => restoreHiddenSourceEdge('tail')} onRestoreCut={restoreCut} onZoomMarkerRangeChange={updateZoomMarkerRange} onZoomMarkerRemove={removeZoomMarker} onZoomMarkersRemove={removeZoomMarkers} onZoomMarkerStrengthChange={updateZoomMarkerStrength} onAddZoomMarkerAt={addZoomMarkerAtTime} onCaptionsChange={(next) => { void persist(next as unknown as ProjectState['document']); }} onAddCutBetween={addCutBetween} onSelectInspectorContext={focusInspectorContext} selectedCensorId={selectedCensorId} onSelectCensor={setSelectedCensorId} onCensorRangeChange={updateCensorRange} onCensorRemove={removeCensor} onCensorModeToggle={toggleCensorMode} onCensorCreateRange={createCensorForRange} framingAvailable={framingAvailable} selectedFramingId={selectedFramingRange?.id ?? null} onSelectFraming={selectFramingRange} onFramingCreateRange={createFramingForRange} onFramingRangeChange={updateFramingRange} onFramingRemove={removeFraming} graphics={graphics} selectedGraphicId={selectedGraphicId} onSelectGraphic={selectGraphic} onGraphicRangeChange={(id, startFrame, endFrame) => void persistGraphics(moveGraphic(project.document as unknown as ProjectDocument, id, { startFrame, endFrame, timelineFrames: recordingEditModel.timelineDurationFrames }), 'move')} onGraphicRemove={(id) => void removeGraphicById(id)} selectedInsertedClipId={selectedInsertedClipId} onSelectInsertedClip={setSelectedInsertedClipId} onScreenClipSelectionChange={setSelectedScreenClipIds} onEditInsertedMedia={(edit) => void editInsertedMedia(edit)} takeRange={devFeatures ? takeRange : null} devToolbar={devFeatures ? (
            <DevMediaMenu
              projectPath={project.path ?? null}
              fps={effectiveRecording.fps || 30}
              playheadFrame={Math.round(currentTimeSec * (effectiveRecording.fps || 30))}
              playheadSec={currentTimeSec}
              takeRange={takeRange}
              onTakeRangeChange={setTakeRange}
              selectedTakeClipId={selectedInsertedClipId && listInsertedClips(project.document as unknown as ProjectDocument).some((clip) => clip.clipId === selectedInsertedClipId && clip.lane === 'camera') ? selectedInsertedClipId : null}
              hasCamera={Boolean(effectiveRecording.camera)}
              getDocument={() => latestProjectRef.current.document as unknown as ProjectDocument}
              onApply={(next) => persist(next as unknown as ProjectState['document'])}
              onSeekFrame={(frame) => { const sec = Math.max(0, frame / (effectiveRecording.fps || 30)); setCurrentTimeSec(sec); setTimelineSeekSec(sec); }}
              onTakePlayback={setTakePlayback}
            />
          ) : null} /> : null}
        </div>
      <aside className="inspector" aria-label="Export settings" data-ui-region="right-inspector" hidden={!inspectorOpen}>
        <div className="inspectorHeader">
          <h2>Export video</h2>
          <button type="button" className="iconButton" onClick={onInspectorToggle} aria-label="Hide export panel" title="Hide export panel">
            <PhosphorX size={16} weight="bold" aria-hidden />
          </button>
        </div>
        <PostRecordingReview
          project={project}
          recording={recording}
          exportProgress={exportProgress}
          exportScope={exportScope}
          experimentalHeadlessExportUi={experimentalHeadlessExportUi}
          onExportScopeChange={onExportScopeChange}
          onExportMode={exportWithResolvedPreviewLayout}
          onCancelExport={onCancelExport}
          onOpenProject={() => onOpenPath(project.path)}
          onOpenRecordingFolder={() => onShowItemInFolder(project.recording?.filePath)}
          onOpenDiagnostics={() => onOpenPath(recording.state === 'saved' ? recording.diagnosticsPath : null)}
          onRetake={onRetake}
        />
        <InspectorSection id="export" title="Summary">
          <ExportPresetDetails mode={exportMode} exportScope={exportScope} aspectRatio={aspectRatio} />
          <InspectorActionRow region="export-status-area">
            {exportProgress ? <ExportProgressMeter progress={exportProgress} /> : null}
            {exportResult ? (
              <div className="exportResult" data-ui-region="export-result">
                <p className="saved" title={exportResult.outputPath}>
                  Exported to: <strong className="exportFileName">{exportResult.outputPath.split('/').pop()}</strong>{' '}
                  <span className="exportSize">{(exportResult.bytes / 1_000_000).toFixed(1)} MB</span>
                </p>
                {exportResult.verification?.summary ? (
                  <p className={`exportCheck${exportResult.verification.ok ? '' : ' hasProblem'}`} role={exportResult.verification.ok ? 'status' : 'alert'}>
                    {exportResult.verification.summary}
                  </p>
                ) : null}
                <button type="button" className="exportReveal" data-export-action="reveal" onClick={() => onShowItemInFolder(exportResult.outputPath)}>
                  <Icon name="folder" /> Show export
                </button>
              </div>
            ) : null}
            {exportResult?.fallback?.active ? <p className="inspectorNotice">Fallback: {exportResult.fallback.from} to {exportResult.fallback.to} ({exportResult.fallback.reason}).</p> : null}
          </InspectorActionRow>
        </InspectorSection>
        {saveError ? <p className="error">{saveError}</p> : null}
      </aside>
    </section>
    </AudioVolumeContext.Provider>
    </VoiceCleanContext.Provider>
    </CaptionSelectionContext.Provider>
  );
}

function ExportProgressMeter({ progress }: { progress: ExportProgress }) {
  const percent = Math.max(0, Math.min(100, Math.round(progress.progress * 100)));
  const label = progress.phase === 'cancelling' ? 'Cancelling export' : progress.phase === 'picking' ? 'Preparing export' : progress.phase.replace(/-/g, ' ');
  return (
    <div className="exportProgressMeter" data-export-progress-meter="true" aria-label={`Export progress: ${label} ${percent}%`}>
      <div className="exportProgressMeta">
        <span>{label}</span>
        <strong>{percent}%</strong>
      </div>
      <div className="exportProgressTrack" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function getPrimaryRecordingAsset(document: ProjectState['document']) {
  return document.assets?.find((asset) => asset.type === 'recording') ?? null;
}

function mergeResolvedPreviewLayout(
  document: ProjectState['document'],
  recordingAssetId: string,
  layout: ResolvedPreviewLayout | null,
): ProjectState['document'] {
  if (!layout) return document;
  return {
    ...document,
    assets: document.assets?.map((asset) => {
      if (asset.id !== recordingAssetId) return asset;
      const presentation = withDefaultPresentation(asset.presentation) as unknown as Record<string, unknown>;
      const nextPresentation: Record<string, unknown> = {
        ...presentation,
        screenFrame: normalizePreviewLayoutRect(layout.screenFrame),
      };
      const camera = presentation.camera as Partial<CameraPresentation> | undefined;
      if (camera?.shape !== 'circle') {
        if (layout.cameraFrame) nextPresentation.cameraFrame = normalizePreviewLayoutRect(layout.cameraFrame);
        else delete nextPresentation.cameraFrame;
      }
      return {
        ...asset,
        presentation: nextPresentation,
      };
    }),
  };
}

function normalizePreviewLayoutRect(rect: NormalizedRect): NormalizedRect {
  return {
    x: clampUnit(rect.x),
    y: clampUnit(rect.y),
    w: clampUnit(rect.w, 0.05),
    h: clampUnit(rect.h, 0.05),
  };
}

function resolveRecordingEditTrimInfo(
  modelTrimInfo: { startFrame?: number; endFrame?: number } | null | undefined,
  totalFrames: number,
  fps: number,
): TrimInfo {
  const safeTotalFrames = Math.max(1, Math.round(totalFrames || 1));
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const startFrame = Math.max(0, Math.min(safeTotalFrames - 1, Math.round(modelTrimInfo?.startFrame ?? 0)));
  const endFrame = Math.max(startFrame + 1, Math.min(safeTotalFrames, Math.round(modelTrimInfo?.endFrame ?? safeTotalFrames)));
  return {
    startFrame,
    endFrame,
    startSec: startFrame / safeFps,
    endSec: endFrame / safeFps,
    durationSec: (endFrame - startFrame) / safeFps,
    isTrimmed: startFrame > 0 || endFrame < safeTotalFrames,
  };
}

function clipCutRangesToTrim(cutRanges: CutRange[], trimInfo: TrimInfo): CutRange[] {
  return cutRanges
    .map((range) => ({
      ...range,
      startFrame: Math.max(trimInfo.startFrame, Math.min(trimInfo.endFrame, range.startFrame)),
      endFrame: Math.max(trimInfo.startFrame, Math.min(trimInfo.endFrame, range.endFrame)),
    }))
    .filter((range) => range.endFrame > range.startFrame);
}

function toTrimRelativeCutRanges(cutRanges: CutRange[], trimInfo: TrimInfo): CutRange[] {
  return cutRanges.map((range) => ({
    ...range,
    startFrame: range.startFrame - trimInfo.startFrame,
    endFrame: range.endFrame - trimInfo.startFrame,
  }));
}

function RangeField({ label, value, min, max, step, unit = '', disabled, onChange }: { label: string; value: number; min: number; max: number; step: number; unit?: string; disabled?: boolean; onChange: (value: number) => void }) {
  const [draftValue, setDraftValue] = React.useState(value);
  const isEditingRef = React.useRef(false);
  const rangeProgress = Math.max(0, Math.min(100, ((draftValue - min) / Math.max(1, max - min)) * 100));

  React.useEffect(() => {
    if (!isEditingRef.current) setDraftValue(value);
  }, [value]);

  function commit(nextValue: number) {
    isEditingRef.current = false;
    setDraftValue(nextValue);
    if (nextValue !== value) onChange(nextValue);
  }

  return (
    <label className="rangeField">
      <span>{label}</span>
      <span className="rangeControl" style={{ '--range-progress': `${rangeProgress}%` } as React.CSSProperties}>
        <span className="rangeVisual" aria-hidden="true">
          <span className="rangeFill" />
          <span className="rangeThumb" />
        </span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draftValue}
          disabled={disabled}
          onPointerDown={() => { isEditingRef.current = true; }}
          onInput={(event) => setDraftValue(Number(event.currentTarget.value))}
          onChange={(event) => setDraftValue(Number(event.currentTarget.value))}
          onPointerUp={(event) => commit(Number(event.currentTarget.value))}
          onBlur={(event) => commit(Number(event.currentTarget.value))}
          onKeyUp={(event) => commit(Number(event.currentTarget.value))}
          onWheelCapture={preventRangeWheelChange}
        />
      </span>
      <output>{draftValue}{unit}</output>
    </label>
  );
}

function preventRangeWheelChange(event: React.WheelEvent<HTMLInputElement>) {
  event.preventDefault();
  event.currentTarget.blur();
}

function VisualTimeline({ project, currentTimeSec, isPlaying = false, selectedZoomMarkerId = null, cutRanges = [], cutModeActive = false, onCutModeToggle, onScrub, onScrubStart, onScrubEnd, onTrimClipEdge, onMoveClip, onSplitAtFrame, onSplitAtPlayhead, onRestoreOriginal, onRestoreTrimStart, onRestoreTrimEnd, onRestoreCut, onZoomMarkerRangeChange, onZoomMarkerRemove, onZoomMarkersRemove, onZoomMarkerStrengthChange, onAddZoomMarkerAt, onAddCutBetween, onSelectInspectorContext, selectedCensorId = null, onSelectCensor, onCensorRangeChange, onCensorRemove, onCensorModeToggle, onCensorCreateRange, framingAvailable = false, selectedFramingId = null, onSelectFraming, onFramingCreateRange, onFramingRangeChange, onFramingRemove, graphics = [], selectedGraphicId = null, onSelectGraphic, onGraphicRangeChange, onGraphicRemove, onCaptionsChange, selectedInsertedClipId = null, onSelectInsertedClip, onScreenClipSelectionChange, onEditInsertedMedia, takeRange = null, devToolbar = null }: { selectedInsertedClipId?: string | null; onSelectInsertedClip?: (clipId: string | null) => void; onScreenClipSelectionChange?: (clipIds: string[]) => void; onEditInsertedMedia?: (edit: (document: ProjectDocument) => ProjectDocument) => void; takeRange?: TakeRange | null; devToolbar?: React.ReactNode; onCaptionsChange?: (next: ProjectDocument) => void; project: ProjectState; currentTimeSec: number; isPlaying?: boolean; selectedZoomMarkerId?: string | null; cutRanges?: CutRange[]; cutModeActive?: boolean; onCutModeToggle?: () => void; onScrub: (timeSec: number) => void; onScrubStart: () => void; onScrubEnd: (timeSec: number) => void; onTrimClipEdge: (clipId: string, edge: 'head' | 'tail', frame: number, options?: { ripple?: boolean }) => void; onMoveClip?: (clipId: string, timelineIn: number) => void; onSplitAtFrame?: (frame: number) => void; onSplitAtPlayhead?: () => void; onRestoreOriginal?: () => void; onRestoreTrimStart: () => void; onRestoreTrimEnd: () => void; onRestoreCut: (cutRangeId: string) => void; onZoomMarkerRangeChange: (markerId: string, startFrame: number, endFrame: number) => void; onZoomMarkerRemove?: (markerId: string) => void; onZoomMarkersRemove?: (markerIds: string[]) => void; onZoomMarkerStrengthChange?: (markerId: string, strength: number) => void; onAddZoomMarkerAt?: (sourceTimeSec: number) => void; onAddCutBetween?: (startFrame: number, endFrame: number) => void; onSelectInspectorContext: (selection: InspectorSelection) => void; selectedCensorId?: string | null; onSelectCensor?: (censorId: string | null) => void; onCensorRangeChange?: (censorId: string, startFrame: number, endFrame: number) => void; onCensorRemove?: (censorId: string) => void; onCensorModeToggle?: (censorId: string) => void; onCensorCreateRange?: (startFrame: number, endFrame: number) => void; framingAvailable?: boolean; selectedFramingId?: string | null; onSelectFraming?: (rangeId: string | null) => void; onFramingCreateRange?: (startFrame: number, endFrame: number) => void; onFramingRangeChange?: (rangeId: string, startFrame: number, endFrame: number) => void; onFramingRemove?: (rangeId: string) => void; graphics?: readonly TimelineGraphic[]; selectedGraphicId?: string | null; onSelectGraphic?: (id: string | null) => void; onGraphicRangeChange?: (id: string, startFrame: number, endFrame: number) => void; onGraphicRemove?: (id: string) => void }) {
  const model = buildTimelineModel({
    document: project.document as unknown as ProjectDocument,
    recording: project.recording,
    currentTimeSec,
    cameraMediaUrl: project.cameraMediaUrl,
  });

  const fps = project.recording?.fps && project.recording.fps > 0 ? project.recording.fps : 30;
  const sourceFrameDuration = Math.max(1, Math.round((model.sourceDurationSec ?? model.durationSec) * fps));
  // Clips added from outside the recording and camera takes: edited like any clip,
  // previewed locally while dragging and committed once on pointer up.
  const insertedClips = listInsertedClips(project.document as unknown as ProjectDocument);
  const [insertedDrag, setInsertedDrag] = React.useState<{ clipId: string; timelineIn: number; timelineOut: number } | null>(null);
  function beginInsertedDrag(clip: InsertedClipView, mode: 'move' | 'head' | 'tail', event: React.PointerEvent<HTMLElement>) {
    if (event.button !== 0 || cutModeActive) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const startFrame = timelineFrameFromClientUnclamped(handle, event.clientX) ?? clip.timelineIn;
    const startX = event.clientX;
    let moved = false;
    let latest = { timelineIn: clip.timelineIn, timelineOut: clip.timelineOut };
    const length = clip.timelineOut - clip.timelineIn;
    const onMove = (moveEvent: PointerEvent) => {
      if (!moved && Math.abs(moveEvent.clientX - startX) < 4) return;
      moved = true;
      const frame = timelineFrameFromClientUnclamped(handle, moveEvent.clientX);
      if (frame === null) return;
      const delta = frame - startFrame;
      if (mode === 'move') {
        const timelineIn = Math.max(0, clip.timelineIn + delta);
        latest = { timelineIn, timelineOut: timelineIn + length };
      } else if (mode === 'head') {
        latest = { timelineIn: Math.max(clip.timelineIn - clip.sourceIn, Math.min(clip.timelineOut - 1, clip.timelineIn + delta)), timelineOut: clip.timelineOut };
      } else {
        latest = { timelineIn: clip.timelineIn, timelineOut: Math.max(clip.timelineIn + 1, Math.min(clip.timelineOut + (clip.sourceDuration - clip.sourceOut), clip.timelineOut + delta)) };
      }
      setInsertedDrag({ clipId: clip.clipId, ...latest });
    };
    const onUp = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onUp);
      handle.removeEventListener('pointercancel', onCancel);
      setInsertedDrag(null);
      onSelectInsertedClip?.(clip.clipId);
      if (!moved) return;
      if (mode === 'move') onEditInsertedMedia?.((document) => moveInsertedClip(document, { clipId: clip.clipId, timelineIn: latest.timelineIn }));
      else onEditInsertedMedia?.((document) => trimInsertedClip(document, { clipId: clip.clipId, edge: mode, frame: mode === 'head' ? latest.timelineIn : latest.timelineOut }));
    };
    const onCancel = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onUp);
      handle.removeEventListener('pointercancel', onCancel);
      setInsertedDrag(null);
    };
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onUp);
    handle.addEventListener('pointercancel', onCancel);
  }
  function renderInsertedClip(clip: InsertedClipView) {
    const span = insertedDrag?.clipId === clip.clipId ? insertedDrag : clip;
    const placement = frameRangeToPlacement(span.timelineIn, span.timelineOut, fps, model.durationSec);
    const selected = selectedInsertedClipId === clip.clipId;
    const isTake = clip.lane === 'camera';
    const isVoice = clip.kind === 'voice';
    return (
      <div
        key={clip.clipId}
        className={`insertedClipBar${isTake ? ' cameraTakeBar' : ''}${isVoice ? ` voiceOverBar voiceOver-${clip.voiceMode}` : ''}${selected ? ' selectedClip' : ''}${insertedDrag?.clipId === clip.clipId ? ' dragging' : ''}`}
        style={{ left: `${placement.left}%`, width: `${placement.width}%` }}
        data-inserted-clip-id={clip.clipId}
        data-inserted-lane={clip.lane}
        data-timeline-in={Math.round(span.timelineIn)}
        data-timeline-out={Math.round(span.timelineOut)}
      >
        <span role="presentation" className="trimHandle trimHandleStart" title="Drag to trim the start" onClick={(event) => event.stopPropagation()} onPointerDown={(event) => beginInsertedDrag(clip, 'head', event)} />
        <button
          type="button"
          className="clipBody insertedClipBody"
          aria-label={`${selected ? 'Selected ' : ''}${isTake ? 'Camera take' : isVoice ? 'Voice-over' : 'Added clip'} ${clip.name}`}
          title={`${clip.name} · drag to move · Delete removes it`}
          onPointerDown={(event) => { event.currentTarget.focus(); beginInsertedDrag(clip, 'move', event); }}
          onKeyDown={(event) => {
            if (event.key !== 'Delete' && event.key !== 'Backspace') return;
            event.preventDefault();
            event.stopPropagation();
            onSelectInsertedClip?.(null);
            onEditInsertedMedia?.((document) => removeInsertedClip(document, { clipId: clip.clipId }));
          }}
        >
          <span className="insertedClipName">{clip.name}</span>
          <span className="clipDuration">{Math.max(0, (span.timelineOut - span.timelineIn) / fps).toFixed(1)}s</span>
        </button>
        {isVoice ? (
          <button
            type="button"
            className="voiceModeChip"
            data-voice-mode={clip.voiceMode ?? 'replace'}
            title={clip.voiceMode === 'over' ? 'Plays over the recording. Click to replace the voice here instead.' : "Replaces the recording's voice here. Click to play over it instead."}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onEditInsertedMedia?.((document) => setVoiceOverMode(document, { clipId: clip.clipId, mode: clip.voiceMode === 'over' ? 'replace' : 'over' }));
            }}
          >
            {clip.voiceMode === 'over' ? 'Over' : 'Replaces'}
          </button>
        ) : null}
        <span role="presentation" className="trimHandle trimHandleEnd" title="Drag to trim the end" onClick={(event) => event.stopPropagation()} onPointerDown={(event) => beginInsertedDrag(clip, 'tail', event)} />
      </div>
    );
  }
  const takeBand = takeRange && takeRange.startFrame !== null
    ? frameRangeToPlacement(takeRange.startFrame, takeRange.endFrame ?? takeRange.startFrame + 1, fps, model.durationSec)
    : null;
  const hasHiddenStart = model.trimStartFrame > 0;
  const hasHiddenEnd = model.trimEndFrame < sourceFrameDuration;
  const [zoomDragPreview, setZoomDragPreview] = React.useState<{ id: string; startFrame: number; endFrame: number; timelineStart: number; timelineEnd: number } | null>(null);
  const [zoomSelectionPreview, setZoomSelectionPreview] = React.useState<{ left: number; width: number } | null>(null);
  const [selectedZoomMarkerIds, setSelectedZoomMarkerIds] = React.useState<string[]>([]);
  const captionSelection = React.useContext(CaptionSelectionContext);
  const [captionFocusId, setCaptionFocusId] = React.useState<string | null>(null);
  const [captionNotice, setCaptionNotice] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!captionNotice) return undefined;
    const timer = window.setTimeout(() => setCaptionNotice(null), 2500);
    return () => window.clearTimeout(timer);
  }, [captionNotice]);
  // Captions for ONE section: listen to just that clip and add lines only where the user has none.
  const latestTimelineProjectRef = React.useRef(project);
  latestTimelineProjectRef.current = project;
  const [sectionCaptionJob, setSectionCaptionJob] = React.useState<string | null>(null);
  async function addCaptionsToSelectedSection() {
    const clip = model.lanes.screen.find((item) => item.id === selectedScreenClipId);
    const sourcePath = project.recording?.filePath;
    if (!clip || !sourcePath || !onCaptionsChange || sectionCaptionJob) return;
    const start = latestTimelineProjectRef.current.document as unknown as ProjectDocument;
    const { activeTrack, tracks } = getCaptions(start);
    const spoken = (start as { captions?: { speechLanguage?: string | null } }).captions?.speechLanguage;
    const range = { sourceIn: Math.round(clip.sourceIn ?? 0), sourceOut: Math.round(clip.sourceOut ?? 0) };
    const requestId = `captions-section-${Date.now()}`;
    setSectionCaptionJob('Listening to this section…');
    try {
      const heard = await window.roughCut.transcribeCaptionSpeech({ requestId, sourcePath, sections: [range], fps, language: spoken ?? 'auto' });
      if ('error' in heard) { setCaptionNotice(heard.error.message); return; }
      const stamp = Date.now();
      const fresh = buildCaptionCues(heard.words, { fps }).map((cue, index) => ({ ...cue, id: `cap_s${stamp}_${index}` }));
      let next = addCaptionCuesToTrack(latestTimelineProjectRef.current.document as unknown as ProjectDocument, 'original', fresh);
      let doc = next.document;
      let addedCount = next.added;
      let note: string | null = null;
      if (activeTrack !== 'original' && fresh.length > 0) {
        const track = tracks.find((item) => item.id === activeTrack);
        let shown = fresh;
        if (track?.language && track.language !== heard.language) {
          setSectionCaptionJob(`Writing ${track.label} captions…`);
          const translated = await window.roughCut.translateCaptions({ requestId, lines: fresh.map((cue) => ({ id: cue.id, text: cue.text })), targetLanguage: track.language });
          if ('error' in translated) note = `Added the spoken captions, but the ${track.label} version failed: ${translated.error.message}`;
          else {
            const byId = new Map(translated.lines.map((line) => [line.id, line.text]));
            shown = fresh.map((cue) => ({ ...cue, text: byId.get(cue.id) ?? cue.text }));
          }
        }
        if (!note) {
          next = addCaptionCuesToTrack(doc, activeTrack, shown);
          doc = next.document;
          addedCount = Math.max(addedCount, next.added);
        }
      }
      if ((doc as unknown) !== (latestTimelineProjectRef.current.document as unknown)) onCaptionsChange(doc);
      setCaptionNotice(note ?? (addedCount > 0 ? `Added ${addedCount} caption${addedCount === 1 ? '' : 's'} to this section.` : 'Nothing new to add: this section already has captions where there is speech.'));
    } catch (err) {
      setCaptionNotice(err instanceof Error ? err.message : 'Could not add captions to this section.');
    } finally {
      setSectionCaptionJob(null);
    }
  }
  // Captions for an added clip: listen to that clip's own file and add its lines to the clip.
  async function addCaptionsToAddedClip(clip: { assetId: string; filePath: string; sourceIn: number; sourceOut: number }) {
    if (!onCaptionsChange || sectionCaptionJob) return;
    const spoken = (project.document as { captions?: { speechLanguage?: string | null } }).captions?.speechLanguage;
    const requestId = `captions-clip-${Date.now()}`;
    setSectionCaptionJob('Listening to this clip…');
    try {
      const heard = await window.roughCut.transcribeCaptionSpeech({ requestId, sourcePath: clip.filePath, sections: [{ sourceIn: clip.sourceIn, sourceOut: clip.sourceOut }], fps, language: spoken ?? 'auto' });
      if ('error' in heard) { setCaptionNotice(heard.error.message); return; }
      const stamp = Date.now();
      const fresh = buildCaptionCues(heard.words, { fps }).map((cue, index) => ({ ...cue, id: `cap_s${stamp}_${index}` }));
      const latest = latestTimelineProjectRef.current.document as unknown as ProjectDocument;
      const view = clipCaptionView(latest, clip.assetId);
      const added = addCaptionCuesToTrack(view, 'original', fresh);
      if (added.added > 0) onCaptionsChange(commitClipCaptionView(latest, clip.assetId, added.document));
      setCaptionNotice(added.added > 0 ? `Added ${added.added} caption${added.added === 1 ? '' : 's'} to this clip.` : 'Nothing new to add: no speech heard where this clip has no captions.');
    } catch (err) {
      setCaptionNotice(err instanceof Error ? err.message : 'Could not add captions to this clip.');
    } finally {
      setSectionCaptionJob(null);
    }
  }
  const [censorDragPreview, setCensorDragPreview] = React.useState<{ id: string; startFrame: number; endFrame: number; timelineStart: number; timelineEnd: number } | null>(null);
  const [censorSpanPreview, setCensorSpanPreview] = React.useState<{ left: number; width: number } | null>(null);
  const [graphicDragPreview, setGraphicDragPreview] = React.useState<{ id: string; startFrame: number; endFrame: number } | null>(null);
  const [framingDragPreview, setFramingDragPreview] = React.useState<{ id: string; startFrame: number; endFrame: number; timelineStart: number; timelineEnd: number } | null>(null);
  const [framingSpanPreview, setFramingSpanPreview] = React.useState<{ left: number; width: number } | null>(null);
  const [cutDragPreview, setCutDragPreview] = React.useState<{ startFrame: number; endFrame: number } | null>(null);
  const [trimDragPreview, setTrimDragPreview] = React.useState<{ clipId: string; edge: 'head' | 'tail'; frame: number; deltaFrames: number } | null>(null);
  const [trimDragBaseline, setTrimDragBaseline] = React.useState<Array<{ id: string; left: number; width: number }>>([]);
  const [clipDragPreview, setClipDragPreview] = React.useState<{ clipId: string; timelineIn: number; timelineOut: number } | null>(null);
  const [timelinePanning, setTimelinePanning] = React.useState(false);
  const [selectedScreenClipId, setSelectedScreenClipId] = React.useState<string | null>(null);
  // Ripple trim: shortening a section closes the gap (the rest slides over).
  // Off leaves the empty space. Remembered per machine.
  // An empty stretch between sections, selected so Delete can close it.
  const [selectedGap, setSelectedGap] = React.useState<{ startFrame: number; endFrame: number } | null>(null);
  const [rippleTrim, setRippleTrim] = React.useState(() => {
    // Ripple by default (Noam, 2026-11-02): shortening a section moves everything after it, so no empty
    // section is left, and extending reveals more footage and pushes the rest. The button turns it off.
    try { return window.localStorage.getItem('roughCut.rippleTrim.v2') !== 'off'; } catch { return true; }
  });
  function toggleRippleTrim() {
    setRippleTrim((current) => {
      const next = !current;
      try { window.localStorage.setItem('roughCut.rippleTrim.v2', next ? 'on' : 'off'); } catch { /* storage unavailable */ }
      return next;
    });
  }
  const [selectedScreenClipIds, setSelectedScreenClipIds] = React.useState<string[]>([]);
  // The Audio tab sets volume on the selected clips.
  const onScreenClipSelectionChangeRef = React.useRef(onScreenClipSelectionChange);
  onScreenClipSelectionChangeRef.current = onScreenClipSelectionChange;
  React.useEffect(() => { onScreenClipSelectionChangeRef.current?.(selectedScreenClipIds); }, [selectedScreenClipIds]);
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const pendingScrollLeftRef = React.useRef<number | null>(null);
  const zoomAnchorRef = React.useRef<{ frame: number; viewportX: number } | null>(null);
  const [timelineZoomPpf, setTimelineZoomPpf] = React.useState<number | null>(null);
  const [timelineViewWidthPx, setTimelineViewWidthPx] = React.useState(0);
  const [waveformScrollLeft, setWaveformScrollLeft] = React.useState(0);
  const timelineDurationFrames = Math.max(1, Math.round(model.durationSec * fps));
  const pixelsPerFrame = resolvePixelsPerFrame(timelineZoomPpf, timelineViewWidthPx, timelineDurationFrames);
  const timelineTrackWidthPx = contentWidthPx(timelineDurationFrames, pixelsPerFrame);
  const timelineContentWidthPx = TIMELINE_LABEL_WIDTH_PX + timelineTrackWidthPx;
  const timelineZoomedIn = timelineZoomPpf !== null && timelineTrackWidthPx > timelineViewWidthPx + 1;
  const waveformWidthPx = Math.max(1024, Math.min(8192, Math.ceil(sourceFrameDuration * pixelsPerFrame / 128) * 128));
  const waveformSourceKey = `${project.path ?? ''}\0${project.recording?.filePath ?? ''}`;
  const [waveformVisual, setWaveformVisual] = React.useState<{ sourceKey: string; url: string; channels: number } | null>(null);
  const waveformUrl = waveformVisual?.sourceKey === waveformSourceKey ? waveformVisual.url : null;
  const waveformChannels = waveformUrl ? waveformVisual?.channels ?? 1 : 1;
  const timelineZoomInDisabled = pixelsPerFrame >= MAX_PIXELS_PER_FRAME;
  const playheadFollowContentXRef = React.useRef(0);
  const zoomSelectionAnchorRef = React.useRef<string | null>(null);
  const selectedZoomMarkerIdSet = React.useMemo(() => new Set(selectedZoomMarkerIds), [selectedZoomMarkerIds]);
  const selectedZoomMarkerCount = selectedZoomMarkerIds.length;
  playheadFollowContentXRef.current = TIMELINE_LABEL_WIDTH_PX + Math.max(0, Math.min(timelineDurationFrames, Math.round(model.currentTimeSec * fps))) * pixelsPerFrame;

  React.useEffect(() => {
    const sourcePath = project.recording?.filePath;
    if (!project.path || !sourcePath || !model.durationSec) {
      setWaveformVisual(null);
      return undefined;
    }
    let cancelled = false;
    // Keep the same source's accurate image while a sharper zoom bucket loads.
    // The source key hides an old image immediately when the project changes.
    void window.roughCut.getClipVisual({
      projectPath: project.path,
      sourcePath,
      kind: 'waveform',
      durationSec: sourceFrameDuration / fps,
      targetWidthPx: waveformWidthPx,
    }).then((visual) => {
      if (!cancelled) setWaveformVisual({ sourceKey: waveformSourceKey, url: visual.url, channels: visual.channels ?? 1 });
    }).catch(() => {
      // A failed resolution upgrade must not erase the same source's valid image.
      // First-load failures still have no image and are detected by runtime gates.
    });
    return () => { cancelled = true; };
  }, [project.path, project.recording?.filePath, sourceFrameDuration, fps, waveformWidthPx, waveformSourceKey]);

  // Decode native PCM for visible source windows once the overview reaches its
  // resolution limit. Source anchors survive cuts, moves and duplicate clips.
  const waveformTilePlan = sourceFrameDuration * pixelsPerFrame > 8192
    ? planWaveformTiles({ clips: model.lanes.screen.map(clip => ({ id: clip.id,
        timelineIn: clip.timelineIn ?? 0, timelineOut: clip.timelineOut ?? 0, sourceIn: clip.sourceIn ?? 0 })),
        pixelsPerFrame, fps, sourceFrames: sourceFrameDuration, scrollLeft: waveformScrollLeft,
        viewWidth: timelineViewWidthPx, labelWidth: TIMELINE_LABEL_WIDTH_PX }) : [];
  const waveformTileCache = React.useRef(new Map<string, string>());
  const waveformTileWork = React.useRef<{ queue: Array<{ key: string; payload: Record<string, unknown> }>; active: number; pending: Set<string> }>({ queue: [], active: 0, pending: new Set() });
  const waveformTileMounted = React.useRef(true);
  const [, updateWaveformTiles] = React.useState(0);
  const tileCacheKey = (key: string) => `${waveformSourceKey}\0${fps}\0${key}`;
  const waveformTileRequests = JSON.stringify(Array.from(new Map(waveformTilePlan.map(tile => [tile.key, { key: tileCacheKey(tile.key),
    payload: { projectPath: project.path, sourcePath: project.recording?.filePath, kind: 'waveform',
      durationSec: sourceFrameDuration / fps, targetWidthPx: Math.ceil(tile.width), startSec: tile.startSec, spanSec: tile.spanSec } }])).values()));
  React.useEffect(() => {
    waveformTileMounted.current = true;
    return () => { waveformTileMounted.current = false; waveformTileWork.current.queue = []; };
  }, []);
  React.useEffect(() => {
    const work = waveformTileWork.current;
    work.queue = [];
    const timer = window.setTimeout(() => {
      if (!project.path || !project.recording?.filePath) return;
      work.queue = (JSON.parse(waveformTileRequests) as typeof work.queue)
        .filter(request => !waveformTileCache.current.has(request.key) && !work.pending.has(request.key));
      const worker = async () => {
        work.active++;
        try {
          while (waveformTileMounted.current && work.queue.length) {
            const request = work.queue.shift()!;
            if (waveformTileCache.current.has(request.key) || work.pending.has(request.key)) continue;
            work.pending.add(request.key);
            try {
              const visual = await window.roughCut.getClipVisual(request.payload);
              const cache = waveformTileCache.current;
              cache.set(request.key, visual.url);
              while (cache.size > 128) cache.delete(cache.keys().next().value!);
              if (waveformTileMounted.current) updateWaveformTiles(value => value + 1);
            } catch { /* Keep the real overview until a detail request succeeds. */ }
            finally { work.pending.delete(request.key); }
          }
        } finally { work.active--; }
      };
      while (work.active < 2 && work.queue.length) void worker();
    }, 100);
    return () => { window.clearTimeout(timer); work.queue = []; };
  }, [waveformTileRequests, project.path, project.recording?.filePath]);

  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const update = () => setTimelineViewWidthPx(Math.max(0, el.clientWidth - TIMELINE_LABEL_WIDTH_PX));
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    setSelectedZoomMarkerIds((current) => {
      if (!selectedZoomMarkerId) return current;
      return current.includes(selectedZoomMarkerId) ? current : [selectedZoomMarkerId];
    });
    if (selectedZoomMarkerId) zoomSelectionAnchorRef.current = selectedZoomMarkerId;
  }, [selectedZoomMarkerId]);

  React.useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el || pendingScrollLeftRef.current === null) return;
    const anchor = zoomAnchorRef.current;
    // Keep the anchor frame under the same screen position after the zoom (pure arithmetic,
    // no reading back the DOM mid-render); fit has no anchor and returns to the start.
    el.scrollLeft = anchor
      ? Math.max(0, anchor.frame * pixelsPerFrame - anchor.viewportX)
      : pendingScrollLeftRef.current;
    zoomAnchorRef.current = null;
    pendingScrollLeftRef.current = null;
  }, [pixelsPerFrame]);

  React.useEffect(() => {
    function handleTimelineHomeKey(event: KeyboardEvent) {
      if (event.key !== 'Home' || event.repeat || isEditableShortcutTarget(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      onScrubEnd(0);
      if (viewportRef.current) viewportRef.current.scrollLeft = 0;
    }
    window.addEventListener('keydown', handleTimelineHomeKey);
    return () => window.removeEventListener('keydown', handleTimelineHomeKey);
  }, [onScrubEnd]);

  // End mirrors Home: the playhead goes to the last frame and the timeline scrolls to its end.
  React.useEffect(() => {
    function handleTimelineEndKey(event: KeyboardEvent) {
      if (event.key !== 'End' || event.repeat || isEditableShortcutTarget(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      const lastFrameSec = Math.max(0, model.durationSec - 1 / Math.max(1, fps));
      onScrubEnd(lastFrameSec);
      window.requestAnimationFrame(() => {
        const viewport = viewportRef.current;
        if (viewport) viewport.scrollLeft = viewport.scrollWidth;
      });
    }
    window.addEventListener('keydown', handleTimelineEndKey);
    return () => window.removeEventListener('keydown', handleTimelineEndKey);
  }, [onScrubEnd, model.durationSec, fps]);

  React.useEffect(() => {
    const el = viewportRef.current;
    if (!isPlaying || timelinePanning || !el) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let rafId = 0;
    const tick = () => {
      const target = scrollLeftForPlayheadFollow(playheadFollowContentXRef.current, el.scrollLeft, el.clientWidth, timelineContentWidthPx);
      const next = reducedMotion
        ? target
        : stepScrollLeftTowardTarget(el.scrollLeft, target, { viewWidthPx: el.clientWidth });
      if (Math.abs(next - el.scrollLeft) >= 0.5) el.scrollLeft = next;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, timelinePanning, timelineContentWidthPx]);

  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
       event.preventDefault();
       applyTimelineViewportZoom(event.deltaY < 0 ? 1 : -1);
    };
    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, [pixelsPerFrame, timelineDurationFrames, timelineViewWidthPx]);

  // Zoom keeps the playhead where it is on screen. If the playhead is scrolled out of view,
  // the middle of the visible timeline is the anchor instead, so the view never jumps away.
  function zoomTimelineTo(next: number | null) {
    const viewport = viewportRef.current;
    const nextPpf = resolvePixelsPerFrame(next, timelineViewWidthPx, timelineDurationFrames);
    if (nextPpf === pixelsPerFrame && next !== null) return;
    if (next === null || !viewport) {
      zoomAnchorRef.current = null;
      pendingScrollLeftRef.current = 0;
    } else {
      const playheadFrame = Math.max(0, Math.min(timelineDurationFrames, model.currentTimeSec * fps));
      const playheadX = TIMELINE_LABEL_WIDTH_PX + playheadFrame * pixelsPerFrame - viewport.scrollLeft;
      const visible = playheadX >= TIMELINE_LABEL_WIDTH_PX && playheadX <= viewport.clientWidth;
      const viewportX = visible ? playheadX : TIMELINE_LABEL_WIDTH_PX + (viewport.clientWidth - TIMELINE_LABEL_WIDTH_PX) / 2;
      zoomAnchorRef.current = { frame: (viewport.scrollLeft + viewportX - TIMELINE_LABEL_WIDTH_PX) / pixelsPerFrame, viewportX: viewportX - TIMELINE_LABEL_WIDTH_PX };
      pendingScrollLeftRef.current = 0;
    }
    setTimelineZoomPpf(next);
  }

  function applyTimelineViewportZoom(direction: 1 | -1) {
    zoomTimelineTo(zoomStep(pixelsPerFrame, direction, timelineViewWidthPx, timelineDurationFrames));
  }

  function fitTimelineViewport() {
    zoomAnchorRef.current = null;
    pendingScrollLeftRef.current = 0;
    setTimelineZoomPpf(null);
  }

  function beginTimelinePan(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 1) return;
    const viewport = event.currentTarget;
    event.preventDefault();
    event.stopPropagation();
    viewport.setPointerCapture(event.pointerId);
    const startClientX = event.clientX;
    const startScrollLeft = viewport.scrollLeft;
    setTimelinePanning(true);
    const move = (moveEvent: PointerEvent) => {
      moveEvent.preventDefault();
      viewport.scrollLeft = startScrollLeft - (moveEvent.clientX - startClientX);
    };
    const up = (upEvent: PointerEvent) => {
      upEvent.preventDefault();
      try {
        viewport.releasePointerCapture(event.pointerId);
      } catch {
        // Pointer capture may already be released after a cancel.
      }
      setTimelinePanning(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', up, { once: true });
  }

  function preventMiddleTimelineAuxClick(event: React.MouseEvent<HTMLDivElement>) {
    if (event.button !== 1) return;
    event.preventDefault();
    event.stopPropagation();
  }

  // Exit cut mode on Escape.
  React.useEffect(() => {
    if (!cutModeActive) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCutModeToggle?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cutModeActive, onCutModeToggle]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key !== '+' && event.key !== '=' && event.key !== '-' && event.key !== '_') return;
      event.preventDefault();
      applyTimelineViewportZoom(event.key === '-' || event.key === '_' ? -1 : 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pixelsPerFrame, timelineViewWidthPx, timelineDurationFrames, model.currentTimeSec, fps]);

  // Deselect the active zoom marker on click-away or Escape so the floating
  // Depth chip can't get stuck over the Screen row. Markers, resize handles,
  // the delete button, and the chip itself manage their own selection, so a
  // press inside any of those is ignored here. The preview canvas is also
  // exempt: clicking it reframes the selected zoom's focus point, which must
  // not deselect the marker.
  React.useEffect(() => {
    if (selectedZoomMarkerCount === 0 && !selectedZoomMarkerId) return;
    const clear = () => {
      zoomSelectionAnchorRef.current = null;
      setSelectedZoomMarkerIds([]);
      onSelectInspectorContext(DEFAULT_INSPECTOR_SELECTION);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('.zoomEditorChip, .zoomSelectionMarquee, .timelineRegion, .zoomResizeHandle, .zoomRegionDelete, .clipBar, .styledPreviewCanvas')) return;
      setSelectedScreenClipId(null);
      clear();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        clear();
        return;
      }
      if (isTypingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        if (selectedZoomMarkerCount > 0 || selectedZoomMarkerId) deleteSelectedZoomMarkers();
        else if (selectedScreenClipId) deleteScreenClip(selectedScreenClipId);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedScreenClipId, selectedZoomMarkerCount, selectedZoomMarkerId, selectedZoomMarkerIds, onSelectInspectorContext, onZoomMarkerRemove, onZoomMarkersRemove, onAddCutBetween]);

  // Delete acts on what is selected, not on keyboard focus: after undo the
  // section is still highlighted but no longer focused (2026-09-27).
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setSelectedGap(null); return; }
      if (event.key !== 'Delete' && event.key !== 'Backspace') return;
      if (event.defaultPrevented || isTypingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey || cutModeActive) return;
      if (selectedZoomMarkerCount > 0 || selectedZoomMarkerId) return;
      if (selectedGap) {
        event.preventDefault();
        onAddCutBetween?.(selectedGap.startFrame, selectedGap.endFrame);
        setSelectedGap(null);
        return;
      }
      const clipId = [selectedScreenClipId, ...selectedScreenClipIds].find((id) => id && model.lanes.screen.some((region) => region.id === id));
      if (!clipId) return;
      event.preventDefault();
      deleteScreenClip(clipId);
    };
    const onPointerDown = (event: PointerEvent) => {
      if ((event.target as HTMLElement | null)?.closest('.timelineGap')) return;
      setSelectedGap(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  });

  const screenGaps = React.useMemo(() => {
    const regions = [...model.lanes.screen]
      .filter((region) => Number.isFinite(region.timelineIn) && Number.isFinite(region.timelineOut))
      .sort((left, right) => (left.timelineIn ?? 0) - (right.timelineIn ?? 0));
    const gaps: { startFrame: number; endFrame: number }[] = [];
    let cursor = 0;
    for (const region of regions) {
      const start = Math.round(region.timelineIn ?? 0);
      if (start > cursor) gaps.push({ startFrame: cursor, endFrame: start });
      cursor = Math.max(cursor, Math.round(region.timelineOut ?? start));
    }
    return gaps;
  }, [model.lanes.screen]);

  function renderGaps(lane: string) {
    return screenGaps.map((gap) => {
      const placement = frameRangeToPlacement(gap.startFrame, gap.endFrame, fps, model.durationSec);
      const selected = selectedGap?.startFrame === gap.startFrame && selectedGap?.endFrame === gap.endFrame;
      return (
        <button
          key={`${lane}-gap-${gap.startFrame}-${gap.endFrame}`}
          type="button"
          className={`timelineGap${selected ? ' selectedGap' : ''}`}
          style={{ left: `${placement.left}%`, width: `${placement.width}%` }}
          aria-label={`Empty space ${formatClock(gap.startFrame / fps)} to ${formatClock(gap.endFrame / fps)}`}
          aria-pressed={selected}
          title="Empty space. Select it and press Delete to close it."
          tabIndex={cutModeActive ? -1 : 0}
          onPointerDown={(event) => {
            if (cutModeActive || event.button !== 0) return;
            event.stopPropagation();
            setSelectedGap(gap);
            setSelectedScreenClipIds([]);
            setSelectedScreenClipId(null);
          }}
        />
      );
    });
  }

  function handleScreenLaneCutPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!cutModeActive || !onAddCutBetween) return;
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const track = event.currentTarget;
    track.setPointerCapture(event.pointerId);
    // Cuts are timeline ranges: the screen lane is laid out in timeline frames.
    const startFrame = timelineFrameFromClient(track, event.clientX);
    if (startFrame === null) return;
    setCutDragPreview({ startFrame, endFrame: startFrame });
    const move = (moveEvent: PointerEvent) => {
      const endFrame = timelineFrameFromClient(track, moveEvent.clientX);
      if (endFrame === null) return;
      setCutDragPreview({ startFrame, endFrame });
    };
    const up = (upEvent: PointerEvent) => {
      const endFrame = timelineFrameFromClient(track, upEvent.clientX);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      setCutDragPreview(null);
       if (endFrame === null) return;
       if (Math.abs(endFrame - startFrame) < 2) {
         onScrubStart();
         onScrub(Math.max(0, Math.min(model.durationSec, startFrame / fps)));
         onScrubEnd(Math.max(0, Math.min(model.durationSec, startFrame / fps)));
         onSplitAtFrame?.(startFrame);
         return;
       }
       onAddCutBetween(Math.min(startFrame, endFrame), Math.max(startFrame, endFrame));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', up, { once: true });
  }

  function zoomIdsInTimelineOrder() {
    return Array.from(new Set(model.lanes.zoom.map((region) => region.id)));
  }

  function applyZoomSelection(ids: string[], focusId: string | null) {
    const validIds = zoomIdsInTimelineOrder();
    const validIdSet = new Set(validIds);
    const nextIds = Array.from(new Set(ids.filter((id) => validIdSet.has(id))));
    setSelectedZoomMarkerIds(nextIds);
    if (focusId && validIdSet.has(focusId) && nextIds.length === 1) {
      const region = model.lanes.zoom.find((item) => item.id === focusId);
      onSelectInspectorContext({
        group: 'zoom',
        label: region?.label ?? 'Zoom region',
        detail: `${region?.kind ?? 'manual'} zoom region selected.`,
        markerId: focusId,
      });
      return;
    }
    if (nextIds.length === 1) {
      const region = model.lanes.zoom.find((item) => item.id === nextIds[0]);
      onSelectInspectorContext({
        group: 'zoom',
        label: region?.label ?? 'Zoom region',
        detail: `${region?.kind ?? 'manual'} zoom region selected.`,
        markerId: nextIds[0],
      });
      return;
    }
    if (nextIds.length > 1) {
      onSelectInspectorContext({
        group: 'zoom',
        label: 'Zoom markers',
        detail: `${nextIds.length} zoom regions selected.`,
      });
      return;
    }
    onSelectInspectorContext(DEFAULT_INSPECTOR_SELECTION);
  }

  function selectZoomRegion(region: { id: string; label?: string; kind?: string }, event: React.MouseEvent<HTMLElement>) {
    event.stopPropagation();
    const orderedIds = zoomIdsInTimelineOrder();
    const currentIds = selectedZoomMarkerIds.filter((id) => orderedIds.includes(id));
    let nextIds = [region.id];

    if (event.shiftKey) {
      const anchorId = zoomSelectionAnchorRef.current ?? selectedZoomMarkerId ?? currentIds[0] ?? region.id;
      const anchorIndex = orderedIds.indexOf(anchorId);
      const clickedIndex = orderedIds.indexOf(region.id);
      if (anchorIndex >= 0 && clickedIndex >= 0) {
        const rangeIds = orderedIds.slice(Math.min(anchorIndex, clickedIndex), Math.max(anchorIndex, clickedIndex) + 1);
        nextIds = (event.ctrlKey || event.metaKey) ? [...currentIds, ...rangeIds] : rangeIds;
      }
    } else if (event.ctrlKey || event.metaKey) {
      nextIds = currentIds.includes(region.id)
        ? currentIds.filter((id) => id !== region.id)
        : [...currentIds, region.id];
    }

    zoomSelectionAnchorRef.current = region.id;
    applyZoomSelection(nextIds, nextIds.length === 1 ? nextIds[0] ?? null : null);
  }

  function deleteSelectedZoomMarkers() {
    const selectedIds = selectedZoomMarkerIds.filter((id) => model.lanes.zoom.some((region) => region.id === id));
    if (selectedIds.length === 0 && selectedZoomMarkerId) selectedIds.push(selectedZoomMarkerId);
    if (selectedIds.length === 0) return;
    if (selectedIds.length === 1 && selectedIds[0]) onZoomMarkerRemove?.(selectedIds[0]);
    else if (onZoomMarkersRemove) onZoomMarkersRemove(selectedIds);
    else selectedIds.forEach((id) => onZoomMarkerRemove?.(id));
    zoomSelectionAnchorRef.current = null;
    setSelectedZoomMarkerIds([]);
    onSelectInspectorContext(DEFAULT_INSPECTOR_SELECTION);
  }

  function deleteZoomRegion(regionId: string) {
    if (selectedZoomMarkerIdSet.has(regionId) && selectedZoomMarkerCount > 1) {
      deleteSelectedZoomMarkers();
      return;
    }
    onZoomMarkerRemove?.(regionId);
    if (selectedZoomMarkerId === regionId || selectedZoomMarkerIdSet.has(regionId)) {
      zoomSelectionAnchorRef.current = null;
      setSelectedZoomMarkerIds([]);
      onSelectInspectorContext(DEFAULT_INSPECTOR_SELECTION);
    }
  }

  function deleteScreenClip(clipId: string) {
    const region = model.lanes.screen.find((item) => item.id === clipId);
    // Remove the section where it sits on the timeline. Its source frames only
    // match the timeline until an earlier cut shifts it (2026-09-27: deleting a
    // later section left a sliver).
    const timelineIn = Number.isFinite(region?.timelineIn) ? Math.round(region?.timelineIn as number) : null;
    const timelineOut = Number.isFinite(region?.timelineOut) ? Math.round(region?.timelineOut as number) : null;
    if (timelineIn === null || timelineOut === null || timelineOut <= timelineIn || !onAddCutBetween) return;
    onAddCutBetween(timelineIn, timelineOut);
    setSelectedScreenClipId(null);
    onSelectInspectorContext(DEFAULT_INSPECTOR_SELECTION);
  }

  function handleZoomLanePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    // Skip if the press landed on an existing region (don't add inside markers).
    if ((event.target as HTMLElement).closest('.timelineRegion, .zoomResizeHandle, .zoomRegionDelete')) return;
    const track = event.currentTarget;
    // Over an added clip the zoom goes on that clip (in its own frames), not on the recording.
    const clickedTimelineFrame = timelineFrameFromClient(track, event.clientX);
    const addedHere = clickedTimelineFrame === null ? null : addedClipAtFrame(project.document, clickedTimelineFrame);
    if (addedHere) {
      event.preventDefault();
      // Same rule as on the recording: a click while a zoom is selected only clears the selection.
      if (selectedZoomMarkerCount > 0 || selectedZoomMarkerId) return;
      onEditInsertedMedia?.((document) => addClipZoomAtFrame(document, addedHere.assetId, addedHere.sourceFrame, fps) as ProjectDocument);
      return;
    }
    const downFrame = sourceFrameFromClient(track, event.clientX);
    if (downFrame === null) return;
    event.preventDefault();
    track.setPointerCapture(event.pointerId);
    const startClientX = event.clientX;
    const hadSelectionAtPointerDown = selectedZoomMarkerCount > 0 || Boolean(selectedZoomMarkerId);
    let latestClientX = event.clientX;
    let edgeScrollRaf = 0;
    let dragged = false;
    const updatePreview = (clientX: number) => {
      const trackRect = track.getBoundingClientRect();
      const startX = Math.max(trackRect.left, Math.min(trackRect.right, startClientX));
      const currentX = Math.max(trackRect.left, Math.min(trackRect.right, clientX));
      const leftPx = Math.min(startX, currentX) - trackRect.left;
      const widthPx = Math.abs(currentX - startX);
      setZoomSelectionPreview({
        left: trackRect.width > 0 ? (leftPx / trackRect.width) * 100 : 0,
        width: trackRect.width > 0 ? (widthPx / trackRect.width) * 100 : 0,
      });
    };
    const stopEdgeScroll = () => {
      if (edgeScrollRaf) window.cancelAnimationFrame(edgeScrollRaf);
      edgeScrollRaf = 0;
    };
    const tickEdgeScroll = () => {
      edgeScrollRaf = 0;
      if (!dragged) return;
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const edgeSize = Math.min(96, Math.max(48, rect.width * 0.16));
      const leftPressure = latestClientX < rect.left + edgeSize ? (rect.left + edgeSize - latestClientX) / edgeSize : 0;
      const rightPressure = latestClientX > rect.right - edgeSize ? (latestClientX - (rect.right - edgeSize)) / edgeSize : 0;
      const pressure = Math.max(-1, Math.min(1, rightPressure > 0 ? rightPressure : -leftPressure));
      if (pressure !== 0) {
        const maxStepPx = 14;
        viewport.scrollLeft += Math.sign(pressure) * maxStepPx * Math.min(1, Math.abs(pressure)) ** 2;
        updatePreview(latestClientX);
      }
      edgeScrollRaf = window.requestAnimationFrame(tickEdgeScroll);
    };
    const startEdgeScroll = () => {
      if (!edgeScrollRaf) edgeScrollRaf = window.requestAnimationFrame(tickEdgeScroll);
    };
    const move = (moveEvent: PointerEvent) => {
      latestClientX = moveEvent.clientX;
      if (!dragged && Math.abs(moveEvent.clientX - startClientX) < 4) return;
      dragged = true;
      updatePreview(moveEvent.clientX);
      startEdgeScroll();
    };
    const up = (upEvent: PointerEvent) => {
      latestClientX = upEvent.clientX;
      stopEdgeScroll();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      const upFrame = sourceFrameFromClient(track, upEvent.clientX);
      if (upFrame === null) {
        setZoomSelectionPreview(null);
        return;
      }
      if (dragged) {
        setZoomSelectionPreview(null);
        const startFrame = Math.min(downFrame, upFrame);
        const endFrame = Math.max(downFrame, upFrame);
        const marqueeIds = model.lanes.zoom
          .filter((region) => Number.isFinite(region.startFrame) && Number.isFinite(region.endFrame))
          .filter((region) => Math.round(region.endFrame ?? 0) >= startFrame && Math.round(region.startFrame ?? 0) <= endFrame)
          .map((region) => region.id)
          .filter((id): id is string => typeof id === 'string');
        const nextIds = (event.ctrlKey || event.metaKey || event.shiftKey)
          ? [...selectedZoomMarkerIds, ...marqueeIds]
          : marqueeIds;
        zoomSelectionAnchorRef.current = marqueeIds[marqueeIds.length - 1] ?? zoomSelectionAnchorRef.current;
        applyZoomSelection(nextIds, nextIds.length === 1 ? nextIds[0] ?? null : null);
        return;
      }
      // Mirror cut tool's click-vs-drag gate: only fire on a low-movement
      // release so accidental drags don't drop phantom markers.
      if (Math.abs(upFrame - downFrame) >= 2) return;
      if (hadSelectionAtPointerDown && !event.ctrlKey && !event.metaKey && !event.shiftKey) return;
      if (!onAddZoomMarkerAt || event.ctrlKey || event.metaKey || event.shiftKey) return;
      onAddZoomMarkerAt(downFrame / fps);
    };
    const cancel = () => {
      stopEdgeScroll();
      setZoomSelectionPreview(null);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
     window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', cancel, { once: true });
  }

  /**
   * Drag a span on the Censor lane to create a censor covering those frames.
   *
   * Deliberately the same gesture as the Zoom lane, including the trim clamp and the
   * click-versus-drag gate, so a low-movement release does not drop a phantom censor.
   * The box lands centred and selected; you position it on the preview afterwards.
   */
  // A click rather than a drag still creates something useful: a censor running
  // from here to the end, matching what the Censor button does.
  function handleCensorLanePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!onCensorCreateRange) return;
    handleRangeLanePointerDown(event, onCensorCreateRange, setCensorSpanPreview, (_start, maxFrame) => maxFrame);
  }

  // A click on the framing lane holds for two seconds from there — long enough to
  // see, short enough that the view soon goes back to following the mouse.
  function handleFramingLanePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!onFramingCreateRange) return;
    handleRangeLanePointerDown(event, onFramingCreateRange, setFramingSpanPreview, (start, maxFrame) => Math.min(maxFrame, start + Math.round(fps * 2)));
  }

  /** Drag across an empty range lane to create a source-frame range there. */
  function handleRangeLanePointerDown(
    event: React.PointerEvent<HTMLDivElement>,
    onCreateRange: (startFrame: number, endFrame: number) => void,
    setSpanPreview: (preview: { left: number; width: number } | null) => void,
    clickEndFrame: (startFrame: number, maxFrame: number) => number,
  ) {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest('.timelineRegion, .zoomResizeHandle, .zoomRegionDelete, .zoomEditorChip')) return;
    const track = event.currentTarget;
    const downFrame = sourceFrameFromClient(track, event.clientX);
    if (downFrame === null) return;
    event.preventDefault();
    track.setPointerCapture(event.pointerId);
    const startClientX = event.clientX;
    let dragged = false;

    const updatePreview = (clientX: number) => {
      const trackRect = track.getBoundingClientRect();
      const startX = Math.max(trackRect.left, Math.min(trackRect.right, startClientX));
      const currentX = Math.max(trackRect.left, Math.min(trackRect.right, clientX));
      const leftPx = Math.min(startX, currentX) - trackRect.left;
      const widthPx = Math.abs(currentX - startX);
      setSpanPreview({
        left: trackRect.width > 0 ? (leftPx / trackRect.width) * 100 : 0,
        width: trackRect.width > 0 ? (widthPx / trackRect.width) * 100 : 0,
      });
    };

    const move = (moveEvent: PointerEvent) => {
      if (!dragged && Math.abs(moveEvent.clientX - startClientX) < 4) return;
      dragged = true;
      updatePreview(moveEvent.clientX);
    };
    const finish = (upEvent: PointerEvent | null) => {
      setSpanPreview(null);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      if (!upEvent) return;
      const upFrame = sourceFrameFromClient(track, upEvent.clientX);
      if (upFrame === null) return;
      const minFrame = Math.max(0, model.trimStartFrame);
      const maxFrame = Math.max(minFrame + 1, Math.min(sourceFrameDuration, model.trimEndFrame));
      const rawStart = Math.max(minFrame, Math.min(maxFrame, Math.min(downFrame, upFrame)));
      const rawEnd = Math.max(minFrame, Math.min(maxFrame, Math.max(downFrame, upFrame)));
      const endFrame = rawEnd - rawStart >= MIN_CENSOR_SPAN_FRAMES ? rawEnd : clickEndFrame(rawStart, maxFrame);
      onCreateRange(rawStart, endFrame);
    };
    const up = (upEvent: PointerEvent) => finish(upEvent);
    const cancel = () => finish(null);
     window.addEventListener('pointermove', move);
     window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', cancel, { once: true });
  }

  function scrubFromInput(value: string) {
    const nextTimelineTime = Number(value);
    if (Number.isFinite(nextTimelineTime)) onScrub(Math.max(0, Math.min(model.durationSec, nextTimelineTime)));
  }

  function commitScrub(value: string) {
    const nextTimelineTime = Number(value);
    if (Number.isFinite(nextTimelineTime)) onScrubEnd(Math.max(0, Math.min(model.durationSec, nextTimelineTime)));
  }

  function nudgeTimelinePlayhead(direction: -1 | 1, largeStep: boolean) {
    const stepSec = largeStep ? 1 : 1 / fps;
    const nextTimelineTime = Math.max(0, Math.min(model.durationSec, model.currentTimeSec + direction * stepSec));
    onScrub(nextTimelineTime);
    onScrubEnd(nextTimelineTime);
  }

  function timelineTimeFromClient(track: HTMLElement, clientX: number) {
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return null;
    return Math.max(0, Math.min(((clientX - rect.left) / rect.width) * model.durationSec, model.durationSec));
  }

  const laneClipsForMapping = model.lanes.screen
    .filter((region) => Number.isFinite(region.timelineIn) && Number.isFinite(region.timelineOut) && Number.isFinite(region.sourceIn) && Number.isFinite(region.sourceOut))
    .map((region) => ({ timelineIn: region.timelineIn as number, timelineOut: region.timelineOut as number, sourceIn: region.sourceIn as number, sourceOut: region.sourceOut as number }));

  // Like timelineFrameFromClient but without the 0 floor, so dragging a start edge left of the
  // timeline start reveals hidden footage (the section grows and later sections slide along).
  function timelineFrameFromClientUnclamped(handle: HTMLElement, clientX: number) {
    const track = handle.closest('.timelineLane')?.querySelector('.laneTrack');
    if (!(track instanceof HTMLElement)) return null;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return null;
    return Math.round(((clientX - rect.left) / rect.width) * model.durationSec * fps);
  }

  function timelineFrameFromClient(handle: HTMLElement, clientX: number) {
    const track = handle.closest('.timelineLane')?.querySelector('.laneTrack');
    if (!(track instanceof HTMLElement)) return null;
    const timeSec = timelineTimeFromClient(track, clientX);
    return timeSec === null ? null : Math.round(timeSec * fps);
  }

  // Shared scrub-drag loop. `track` supplies the pixel→time geometry (always a
  // `.laneTrack`, so the 4.8rem label column is excluded); `captureEl` is the
  // element that received the pointerdown and keeps pointer capture.
  function beginSeekDrag(track: HTMLElement, captureEl: HTMLElement, clientX: number, pointerId: number) {
    const downTime = timelineTimeFromClient(track, clientX);
    if (downTime === null) return;
    const interactionDebug = window as unknown as Record<string, unknown>;
    interactionDebug.__roughCutTimelineInteractionDebug = {
      phase: 'pointerdown',
      downTime,
      clientX,
      trackLeft: track.getBoundingClientRect().left,
      trackWidth: track.getBoundingClientRect().width,
    };
    captureEl.setPointerCapture(pointerId);
    onScrubStart();
    onScrub(downTime);
    const move = (moveEvent: PointerEvent) => {
      const nextTime = timelineTimeFromClient(track, moveEvent.clientX);
      if (nextTime !== null) onScrub(nextTime);
    };
    const up = (upEvent: PointerEvent) => {
      const nextTime = timelineTimeFromClient(track, upEvent.clientX) ?? downTime;
      interactionDebug.__roughCutTimelineInteractionDebug = {
        phase: 'pointerup',
        downTime,
        nextTime,
        clientX: upEvent.clientX,
        trackLeft: track.getBoundingClientRect().left,
        trackWidth: track.getBoundingClientRect().width,
      };
      onScrubEnd(nextTime);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', up, { once: true });
  }

  function handleTimelineSeekPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || cutModeActive) return;
    const target = event.target as HTMLElement;
    if (target.closest('.trimHandle, .clipBody, .timelineGap, .hiddenTrimRange, .hiddenCutRange, .restoreFullSource, .timelineRegion, .zoomResizeHandle, .zoomRegionDelete')) return;
    beginSeekDrag(event.currentTarget, event.currentTarget, event.clientX, event.pointerId);
  }

  // Clicking anywhere in the timeline header (the ruler strip and the empty
  // toolbar band beside the cut button) seeks too. These elements span the
  // full timeline width including the 4.8rem label column, so we borrow a real
  // `.laneTrack` for geometry — every surface shares that offset, keeping the
  // playhead aligned. Presses on the cut button keep their own behaviour.
  function handleHeaderSeekPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || cutModeActive) return;
    if ((event.target as HTMLElement).closest('button')) return;
    const track = event.currentTarget.closest('.visualTimeline')?.querySelector('.laneTrack');
    if (!(track instanceof HTMLElement)) return;
    beginSeekDrag(track, event.currentTarget, event.clientX, event.pointerId);
  }

  function handleScrubberKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      onScrubStart();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    nudgeTimelinePlayhead(event.key === 'ArrowRight' ? 1 : -1, event.shiftKey);
  }

  // The lanes are laid out in timeline frames; zoom and censor ranges are
  // recording frames. Scaling the pointer by the recording's full length put a
  // zoom somewhere other than the click once anything was trimmed, and clicks
  // near the start landed in trimmed-away footage where no zoom shows
  // (2026-09-27).
  function sourceTimeFromClient(handle: HTMLElement, clientX: number) {
    const track = handle.closest('.timelineLane')?.querySelector('.laneTrack');
    if (!(track instanceof HTMLElement)) return null;
    const timelineSec = timelineTimeFromClient(track, clientX);
    if (timelineSec === null) return null;
    const sourceFrame = timelineFrameToSourceFrame(laneClipsForMapping, Math.round(timelineSec * fps), { clamp: true });
    return sourceFrame === null ? null : sourceFrame / fps;
  }

  function sourceFrameFromClient(handle: HTMLElement, clientX: number) {
    const sourceTimeSec = sourceTimeFromClient(handle, clientX);
    if (sourceTimeSec === null) return null;
    return Math.round(sourceTimeSec * fps);
  }

  function clipTrimBounds(index: number, edge: 'head' | 'tail') {
    const region = model.lanes.screen[index];
    if (!region || !Number.isFinite(region.sourceIn) || !Number.isFinite(region.sourceOut) || !Number.isFinite(region.timelineIn) || !Number.isFinite(region.timelineOut)) return null;
    const previous = model.lanes.screen[index - 1];
    const next = model.lanes.screen[index + 1];
    const timelineIn = Math.round(region.timelineIn ?? 0);
    const timelineOut = Math.round(region.timelineOut ?? timelineIn + 1);
    const sourceIn = Math.round(region.sourceIn ?? 0);
    const sourceOut = Math.round(region.sourceOut ?? sourceIn + 1);
    // With ripple on, an edge can reveal all of its hidden footage: empty space
    // is filled first and the later sections slide along for the rest. With
    // ripple off it stops at the neighbouring section.
    if (edge === 'head') {
      return {
        minFrame: rippleTrim ? timelineIn - sourceIn : Math.max(Math.round(previous?.timelineOut ?? 0), timelineIn - sourceIn),
        maxFrame: timelineOut - 1,
      };
    }
    return {
      minFrame: timelineIn + 1,
      maxFrame: rippleTrim
        ? timelineOut + (sourceFrameDuration - sourceOut)
        : Math.min(Math.round(next?.timelineIn ?? sourceFrameDuration), timelineOut + (sourceFrameDuration - sourceOut)),
    };
  }

  function beginClipTrimDrag(region: { id: string; timelineIn?: number; timelineOut?: number }, index: number, edge: 'head' | 'tail', event: React.PointerEvent<HTMLElement>) {
    if (!region.id || cutModeActive) return;
    const bounds = clipTrimBounds(index, edge);
    if (!bounds) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const startClientX = event.clientX;
    onScrubStart();
    const initialEdgeFrame = Math.round(edge === 'head' ? region.timelineIn ?? 0 : region.timelineOut ?? 0);
    setTrimDragBaseline(model.lanes.screen.map((clip) => ({ id: clip.id, left: clip.left, width: clip.width })));
    let latestFrame: number | null = null;
    let moved = false;
    const clamp = (frame: number) => Math.max(bounds.minFrame, Math.min(bounds.maxFrame, frame));
    const move = (moveEvent: PointerEvent) => {
      if (!moved && Math.abs(moveEvent.clientX - startClientX) < 4) return;
      moved = true;
      const rawFrame = edge === 'head' ? timelineFrameFromClientUnclamped(handle, moveEvent.clientX) : timelineFrameFromClient(handle, moveEvent.clientX);
      if (rawFrame === null) return;
      const nextFrame = clamp(rawFrame);
      latestFrame = nextFrame;
      setTrimDragPreview({ clipId: region.id, edge, frame: nextFrame, deltaFrames: nextFrame - initialEdgeFrame });
      const safeTime = edge === 'head'
        ? Math.max(0, Math.min(model.durationSec, Math.max(nextFrame, Math.round(region.timelineIn ?? nextFrame)) / fps))
        : Math.max(0, Math.min(model.durationSec, Math.min(nextFrame - 1, Math.round(region.timelineOut ?? nextFrame) - 1) / fps));
      onScrub(safeTime);
      return nextFrame;
    };
    const finish = (upEvent: PointerEvent | null, commit: boolean) => {
      if (upEvent && moved) move(upEvent);
      const commitFrame = moved ? latestFrame : null;
      setTrimDragPreview(null);
      setTrimDragBaseline([]);
      if (commit && commitFrame !== null) onTrimClipEdge(region.id, edge, commitFrame, { ripple: rippleTrim });
      // Ripple keeps a head-trimmed section where it starts. Without ripple an
      // end trim leaves a gap, so land on the section's last frame, not in the gap.
      const landingFrame = commitFrame === null
        ? null
        : rippleTrim
          ? (edge === 'head' ? Math.min(commitFrame, initialEdgeFrame) : commitFrame)
          : (edge === 'tail' ? commitFrame - 1 : commitFrame);
      onScrubEnd(commit && landingFrame !== null ? Math.max(0, Math.min(model.durationSec, landingFrame / fps)) : model.currentTimeSec);
      try { handle.releasePointerCapture(event.pointerId); } catch {}
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
    const up = (upEvent: PointerEvent) => {
      finish(upEvent, true);
    };
    const cancel = () => finish(null, false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', cancel, { once: true });
  }

  function beginClipMoveDrag(region: { id: string; timelineIn?: number; timelineOut?: number }, index: number, event: React.PointerEvent<HTMLButtonElement>) {
    if (!onMoveClip || !region.id || event.button !== 0 || cutModeActive) return;
    if (!Number.isFinite(region.timelineIn) || !Number.isFinite(region.timelineOut)) return;
    const initialIn = Math.round(region.timelineIn ?? 0);
    const initialOut = Math.round(region.timelineOut ?? initialIn + 1);
    const duration = Math.max(1, initialOut - initialIn);
    // Free move, gaps allowed: clamp only so a clip cannot overlap its neighbors.
    const previous = model.lanes.screen[index - 1];
    const next = model.lanes.screen[index + 1];
    const minIn = Math.max(0, Math.round(previous?.timelineOut ?? 0));
    const maxIn = Math.max(minIn, next ? Math.round(next.timelineIn ?? 0) - duration : sourceFrameDuration - duration);
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const initialFrame = timelineFrameFromClient(handle, event.clientX) ?? initialIn;
    onScrubStart();
    onScrub(Math.max(0, Math.min(model.durationSec, initialFrame / fps)));
    const clamp = (value: number) => Math.max(minIn, Math.min(maxIn, value));
    const startClientX = event.clientX;
    let latestIn = initialIn;
    let moved = false;
    let cancelled = false;
    const move = (moveEvent: PointerEvent) => {
      // Pointer capture can report a one-pixel drift for an ordinary click.
      // Do not turn that click into a persisted timeline edit.
      if (!moved && Math.abs(moveEvent.clientX - startClientX) < 4) return;
      moved = true;
      const rawFrame = timelineFrameFromClient(handle, moveEvent.clientX);
      if (rawFrame === null) return;
      const nextIn = clamp(initialIn + (rawFrame - initialFrame));
      latestIn = nextIn;
       setClipDragPreview({ clipId: region.id, timelineIn: nextIn, timelineOut: nextIn + duration });
    };
    const up = (upEvent: PointerEvent) => {
      if (cancelled) return;
      move(upEvent);
      setClipDragPreview(null);
      // No movement keeps this a click, so the clipBody onClick still selects the clip.
      onScrubEnd(Math.max(0, Math.min(model.durationSec, initialFrame / fps)));
      if (moved && latestIn !== initialIn) onMoveClip(region.id, latestIn);
      window.removeEventListener('pointermove', move);
      handle.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
    window.addEventListener('pointermove', move);
    handle.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    const cancel = () => {
      cancelled = true;
      setClipDragPreview(null);
      onScrubEnd(model.currentTimeSec);
      try { handle.releasePointerCapture(event.pointerId); } catch {}
      window.removeEventListener('pointermove', move);
      handle.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
    window.addEventListener('pointercancel', cancel, { once: true });
  }

  function handleTimelineSurfacePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('.timelineToolButton, .timelineRegion, .zoomResizeHandle, .zoomRegionDelete, .zoomEditorChip, .trimHandle, .hiddenTrimRange, .hiddenCutRange, .laneResizeHandle, .laneLabel, .devMediaMenu, .devMenuLayer, .insertedClipBar')) return;
    const track = event.currentTarget.querySelector('.laneTrack');
    if (!(track instanceof HTMLElement)) return;
     if (target?.closest('.clipBody, .laneTrack, .timelineRuler')) return;
    beginSeekDrag(track, event.currentTarget, event.clientX, event.pointerId);
  }

  function nudgeClipTrimHandle(region: { id: string }, index: number, edge: 'head' | 'tail', direction: -1 | 1, largeStep: boolean) {
    const bounds = clipTrimBounds(index, edge);
    const current = model.lanes.screen[index];
    if (!bounds || !current) return;
    const stepFrames = largeStep ? Math.max(1, Math.round(fps)) : 1;
    const initialFrame = Math.round(edge === 'head' ? current.timelineIn ?? 0 : current.timelineOut ?? 0);
    const nextFrame = Math.max(bounds.minFrame, Math.min(bounds.maxFrame, initialFrame + direction * stepFrames));
    onTrimClipEdge(region.id, edge, nextFrame, { ripple: rippleTrim });
    onScrubEnd(Math.max(0, Math.min(model.durationSec, nextFrame / fps)));
  }

  function handleClipTrimHandleKey(region: { id: string }, index: number, edge: 'head' | 'tail', event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    nudgeClipTrimHandle(region, index, edge, event.key === 'ArrowRight' ? 1 : -1, event.shiftKey);
  }

  function beginZoomDrag(region: { id: string; startFrame?: number; endFrame?: number; clipAssetId?: string }, mode: 'move' | 'start' | 'end', event: React.PointerEvent<HTMLElement>) {
    if (mode === 'move' && (event.shiftKey || event.ctrlKey || event.metaKey)) return;
    if (!Number.isFinite(region.startFrame) || !Number.isFinite(region.endFrame)) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const startClientX = event.clientX;
    const initialTimelineFrame = timelineFrameFromClient(handle, event.clientX) ?? 0;
    const initialStart = Math.round(region.startFrame ?? 0);
    const initialEnd = Math.round(region.endFrame ?? initialStart + 15);
    const initialRange = { startFrame: initialStart, endFrame: Math.max(initialStart + 15, initialEnd) };
    let latest = { id: region.id, ...initialRange, timelineStart: 0, timelineEnd: 0 };
    let dragged = false;

    // Drag in timeline frames and map back to recording frames once (see
    // dragSourceRangeOnTimeline) so the range tracks the pointer across cuts.
    const update = (clientX: number) => {
      if (!dragged) {
        if (Math.abs(clientX - startClientX) < 4) return;
        dragged = true;
      }
      const frame = timelineFrameFromClient(handle, clientX);
      if (frame === null) return;
      // A zoom on an added clip is in that clip's frames, so it maps through that clip.
      const mapping = region.clipAssetId ? clipScreenSections(project.document, region.clipAssetId) : laneClipsForMapping;
      const next = dragSourceRangeOnTimeline(mapping, initialRange, { mode, deltaFrames: frame - initialTimelineFrame, pointerFrame: frame, minSpan: 15 });
      if (!next) return;
      latest = { id: region.id, ...next };
      setZoomDragPreview(latest);
    };

    const move = (moveEvent: PointerEvent) => update(moveEvent.clientX);
    const up = (upEvent: PointerEvent) => {
      update(upEvent.clientX);
      setZoomDragPreview(null);
      if (dragged) onZoomMarkerRangeChange(latest.id, latest.startFrame, latest.endFrame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', up, { once: true });
  }

  function nudgeZoomRegion(region: { id: string; startFrame?: number; endFrame?: number }, mode: 'move' | 'start' | 'end', direction: -1 | 1, largeStep: boolean) {
    if (!Number.isFinite(region.startFrame) || !Number.isFinite(region.endFrame)) return;
    const stepFrames = largeStep ? Math.max(1, Math.round(fps)) : 1;
    const delta = direction * stepFrames;
    const initialStart = Math.round(region.startFrame ?? 0);
    const initialEnd = Math.round(region.endFrame ?? initialStart + 15);
    const duration = Math.max(15, initialEnd - initialStart);
    const maxFrame = Math.max(1, Math.round(project.recording?.duration ?? sourceFrameDuration));
    if (mode === 'move') {
      const startFrame = Math.max(0, Math.min(maxFrame - duration, initialStart + delta));
      onZoomMarkerRangeChange(region.id, startFrame, startFrame + duration);
      return;
    }
    if (mode === 'start') {
      onZoomMarkerRangeChange(region.id, Math.max(0, Math.min(initialEnd - 15, initialStart + delta)), initialEnd);
      return;
    }
    onZoomMarkerRangeChange(region.id, initialStart, Math.max(initialStart + 15, Math.min(maxFrame, initialEnd + delta)));
  }

  function handleZoomKeyboard(region: { id: string; startFrame?: number; endFrame?: number }, mode: 'move' | 'start' | 'end', event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      onSelectInspectorContext({ group: 'zoom', label: 'Zoom region', detail: 'Zoom region selected from the timeline.', markerId: region.id });
      return;
    }
    if (event.key === 'Delete' && mode === 'move' && onZoomMarkerRemove) {
      event.preventDefault();
      event.stopPropagation();
      if (selectedZoomMarkerIdSet.has(region.id) && selectedZoomMarkerCount > 1) deleteSelectedZoomMarkers();
      else onZoomMarkerRemove(region.id);
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    nudgeZoomRegion(region, mode, event.key === 'ArrowRight' ? 1 : -1, event.shiftKey);
  }

  function zoomRegionStyle(region: { id: string; left: number; width: number; startFrame?: number; endFrame?: number }) {
    if (zoomDragPreview?.id !== region.id) return { left: `${region.left}%`, width: `${region.width}%` };
    const placement = frameRangeToPlacement(zoomDragPreview.timelineStart, zoomDragPreview.timelineEnd, fps, model.durationSec);
    return { left: `${placement.left}%`, width: `${placement.width}%` };
  }

  function censorRegionStyle(region: { id: string; left: number; width: number }) {
    return rangeRegionStyle(region, censorDragPreview);
  }

  function rangeRegionStyle(region: { id: string; left: number; width: number }, dragPreview: { id: string; timelineStart: number; timelineEnd: number } | null) {
    if (dragPreview?.id !== region.id) return { left: `${region.left}%`, width: `${region.width}%` };
    const placement = frameRangeToPlacement(dragPreview.timelineStart, dragPreview.timelineEnd, fps, model.durationSec);
    return { left: `${placement.left}%`, width: `${placement.width}%` };
  }

  /**
   * Retime a censor by dragging its body or either end.
   *
   * Deliberately mirrors `beginZoomDrag` including the trim clamp: dragging a
   * censor past the visible trim window would drop it off the rail, and a censor
   * the user cannot see is one they cannot verify.
   */
  function beginCensorDrag(region: { id: string; startFrame?: number; endFrame?: number }, mode: 'move' | 'start' | 'end', event: React.PointerEvent<HTMLElement>) {
    if (!onCensorRangeChange) return;
    beginRangeDrag(region, mode, event, onCensorRangeChange, setCensorDragPreview);
  }

  function beginFramingDrag(region: { id: string; startFrame?: number; endFrame?: number }, mode: 'move' | 'start' | 'end', event: React.PointerEvent<HTMLElement>) {
    if (!onFramingRangeChange) return;
    beginRangeDrag(region, mode, event, onFramingRangeChange, setFramingDragPreview);
  }

  function beginRangeDrag(
    region: { id: string; startFrame?: number; endFrame?: number },
    mode: 'move' | 'start' | 'end',
    event: React.PointerEvent<HTMLElement>,
    onRangeChange: (id: string, startFrame: number, endFrame: number) => void,
    setDragPreview: (preview: { id: string; startFrame: number; endFrame: number; timelineStart: number; timelineEnd: number } | null) => void,
  ) {
    if (!Number.isFinite(region.startFrame) || !Number.isFinite(region.endFrame)) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const startClientX = event.clientX;
    const initialTimelineFrame = timelineFrameFromClient(handle, event.clientX) ?? 0;
    const initialStart = Math.round(region.startFrame ?? 0);
    const initialEnd = Math.round(region.endFrame ?? initialStart + MIN_CENSOR_SPAN_FRAMES);
    const initialRange = { startFrame: initialStart, endFrame: Math.max(initialStart + MIN_CENSOR_SPAN_FRAMES, initialEnd) };
    let latest = { id: region.id, ...initialRange, timelineStart: 0, timelineEnd: 0 };
    let dragged = false;

    // Drag in timeline frames and map back to recording frames once (see
    // dragSourceRangeOnTimeline) so the range tracks the pointer across cuts.
    const update = (clientX: number) => {
      if (!dragged) {
        if (Math.abs(clientX - startClientX) < 4) return;
        dragged = true;
      }
      const frame = timelineFrameFromClient(handle, clientX);
      if (frame === null) return;
      const next = dragSourceRangeOnTimeline(laneClipsForMapping, initialRange, { mode, deltaFrames: frame - initialTimelineFrame, pointerFrame: frame, minSpan: MIN_CENSOR_SPAN_FRAMES });
      if (!next) return;
      latest = { id: region.id, ...next };
      setDragPreview(latest);
    };

    const move = (moveEvent: PointerEvent) => update(moveEvent.clientX);
    const up = (upEvent: PointerEvent) => {
      update(upEvent.clientX);
      setDragPreview(null);
      if (dragged) onRangeChange(latest.id, latest.startFrame, latest.endFrame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', up, { once: true });
  }

  // Graphics live in timeline frames already, so unlike censors there is no
  // source-frame mapping: the block follows the pointer directly.
  const graphicTotalFrames = Math.max(1, Math.round(model.durationSec * fps));

  // Overlapping graphics stack in rows (row 0 at the bottom = furthest back),
  // re-packed live while a block is dragged so it never hides another.
  const graphicRows = graphicLaneRows(graphics.map((graphic) => (graphicDragPreview?.id === graphic.id ? { ...graphic, ...graphicDragPreview } : graphic)));
  function graphicRegionStyle(graphic: TimelineGraphic) {
    const range = graphicDragPreview?.id === graphic.id ? graphicDragPreview : graphic;
    const placement = frameRangeToPlacement(range.startFrame, range.endFrame, fps, model.durationSec);
    const rowFromTop = graphicRows.rows - 1 - (graphicRows.assignment[graphic.id] ?? 0);
    return { left: `${placement.left}%`, width: `${placement.width}%`, top: `calc(0.25rem + ${rowFromTop} * var(--graphic-row-height))`, bottom: 'auto', height: 'calc(var(--graphic-row-height) - 0.25rem)' };
  }

  function beginGraphicDrag(graphic: TimelineGraphic, mode: 'move' | 'start' | 'end', event: React.PointerEvent<HTMLElement>) {
    if (!onGraphicRangeChange) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    // Focus the block (preventDefault above stops the browser doing it) so the
    // Delete key and arrow keys act on this graphic.
    (handle.closest(".graphicRegion") as HTMLElement | null)?.focus({ preventScroll: true });
    const startClientX = event.clientX;
    const initialFrame = timelineFrameFromClient(handle, event.clientX) ?? 0;
    const initial = { startFrame: graphic.startFrame, endFrame: graphic.endFrame };
    let latest = initial;
    let dragged = false;
    const update = (clientX: number) => {
      if (!dragged) {
        if (Math.abs(clientX - startClientX) < 4) return;
        dragged = true;
      }
      const frame = timelineFrameFromClient(handle, clientX);
      if (frame === null) return;
      latest = dragGraphicRange(initial, { mode, delta: frame - initialFrame, totalFrames: graphicTotalFrames });
      setGraphicDragPreview({ id: graphic.id, ...latest });
    };
    const move = (moveEvent: PointerEvent) => update(moveEvent.clientX);
    const up = (upEvent: PointerEvent) => {
      update(upEvent.clientX);
      setGraphicDragPreview(null);
      if (dragged) onGraphicRangeChange(graphic.id, latest.startFrame, latest.endFrame);
      else if (mode === 'move') onSelectGraphic?.(graphic.id);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, { once: true });
    window.addEventListener('pointercancel', up, { once: true });
  }

  function handleGraphicKeyboard(graphic: TimelineGraphic, mode: 'move' | 'start' | 'end', event: React.KeyboardEvent<HTMLElement>) {
    if ((event.key === 'Delete' || event.key === 'Backspace') && mode === 'move' && onGraphicRemove) {
      event.preventDefault();
      onGraphicRemove(graphic.id);
      return;
    }
    if (event.key === 'Enter' && mode === 'move') {
      event.preventDefault();
      onSelectGraphic?.(graphic.id);
      return;
    }
    if ((event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') || !onGraphicRangeChange) return;
    event.preventDefault();
    event.stopPropagation();
    const delta = (event.shiftKey ? Math.max(1, Math.round(fps)) : 1) * (event.key === 'ArrowLeft' ? -1 : 1);
    const next = dragGraphicRange(graphic, { mode, delta, totalFrames: graphicTotalFrames });
    onGraphicRangeChange(graphic.id, next.startFrame, next.endFrame);
  }

  function handleCensorKeyboard(region: { id: string; startFrame?: number; endFrame?: number }, mode: 'move' | 'start' | 'end', event: React.KeyboardEvent<HTMLElement>) {
    handleRangeKeyboard(region, mode, event, onCensorRangeChange, onCensorRemove);
  }

  function handleFramingKeyboard(region: { id: string; startFrame?: number; endFrame?: number }, mode: 'move' | 'start' | 'end', event: React.KeyboardEvent<HTMLElement>) {
    handleRangeKeyboard(region, mode, event, onFramingRangeChange, onFramingRemove);
  }

  function handleRangeKeyboard(
    region: { id: string; startFrame?: number; endFrame?: number },
    mode: 'move' | 'start' | 'end',
    event: React.KeyboardEvent<HTMLElement>,
    onRangeChange: ((id: string, startFrame: number, endFrame: number) => void) | undefined,
    onRemove: ((id: string) => void) | undefined,
  ) {
    if ((event.key === 'Delete' || event.key === 'Backspace') && mode === 'move' && onRemove) {
      event.preventDefault();
      onRemove(region.id);
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (!onRangeChange) return;
    if (!Number.isFinite(region.startFrame) || !Number.isFinite(region.endFrame)) return;
    event.preventDefault();
    event.stopPropagation();
    const step = (event.shiftKey ? Math.max(1, Math.round(fps)) : 1) * (event.key === 'ArrowLeft' ? -1 : 1);
    const initialStart = Math.round(region.startFrame ?? 0);
    const initialEnd = Math.round(region.endFrame ?? initialStart + MIN_CENSOR_SPAN_FRAMES);
    const span = Math.max(MIN_CENSOR_SPAN_FRAMES, initialEnd - initialStart);
    const minFrame = Math.max(0, model.trimStartFrame);
    const maxFrame = Math.max(minFrame + 1, Math.min(sourceFrameDuration, model.trimEndFrame));
    if (mode === 'move') {
      const startFrame = Math.max(minFrame, Math.min(maxFrame - span, initialStart + step));
      onRangeChange(region.id, startFrame, startFrame + span);
    } else if (mode === 'start') {
      onRangeChange(region.id, Math.max(minFrame, Math.min(initialEnd - MIN_CENSOR_SPAN_FRAMES, initialStart + step)), initialEnd);
    } else {
      onRangeChange(region.id, initialStart, Math.max(initialStart + MIN_CENSOR_SPAN_FRAMES, Math.min(maxFrame, initialEnd + step)));
    }
  }

  // Live layout of a ripple trim drag. It mirrors the committed edit (trimRecordingClipEdge):
  // shortening the end slides the later sections along, and lengthening fills the empty space
  // before it pushes anything. Shortening the start shows the plain trim while dragging so the
  // left edge follows the mouse; the gap closes on release.
  // The Hidden start/end pills are lane-level; on a clip too short to hold one they would spill over
  // the neighbouring clip. The edge handle still shows hidden footage with its own marker.
  function edgeClipFitsRestorePill(clip: { width: number } | undefined) {
    return Boolean(clip) && ((clip as { width: number }).width / 100) * timelineTrackWidthPx >= 190;
  }

  function ripplePreviewLayout() {
    if (!trimDragPreview || !rippleTrim) return null;
    const lane = model.lanes.screen;
    const index = lane.findIndex((clip) => clip.id === trimDragPreview.clipId);
    const clip = lane[index];
    if (!clip || !Number.isFinite(clip.timelineIn) || !Number.isFinite(clip.timelineOut)) return null;
    const start = Math.round(clip.timelineIn ?? 0);
    const end = Math.round(clip.timelineOut ?? start + 1);
    const previousOut = Math.round(lane[index - 1]?.timelineOut ?? 0);
    const nextClip = lane[index + 1];
    const nextIn = nextClip && Number.isFinite(nextClip.timelineIn) ? Math.round(nextClip.timelineIn ?? end) : Infinity;
    const frame = trimDragPreview.frame;
    if (trimDragPreview.edge === 'head') {
      // Shortening from the left: the left edge follows the mouse like any trim (as in CapCut's
      // magnetic main track) and the section snaps back against its neighbour on release.
      if (frame >= start) {
        // Ripple: the section keeps its start, gets shorter, and everything after it slides left (no empty space while dragging).
        // The edge you pull stays under the mouse; everything to its left slides right to close the space at once.
        const cut = Math.min(frame, end - 1) - start;
        return { clipId: clip.id, newIn: start + cut, newOut: end, shift: 0, shiftBefore: cut, before: start, after: end, waveFrame: start + cut };
      }
      const frames = start - frame;
      const push = Math.max(0, frames - (start - previousOut));
      return { clipId: clip.id, newIn: start - (frames - push), newOut: end + push, shift: push, after: end, waveFrame: Math.max(0, frame) };
    }
    if (frame <= end) return { clipId: clip.id, newIn: start, newOut: frame, shift: frame - end, after: end, waveFrame: start };
    const push = Math.max(0, frame - end - (nextIn - end));
    return { clipId: clip.id, newIn: start, newOut: frame, shift: push, after: end, waveFrame: start };
  }

  function screenRegionStyle(region: { id: string; left: number; width: number; sourceIn?: number; sourceOut?: number; timelineIn?: number; timelineOut?: number }) {
    const separated = (placement: { left: number; width: number }) => {
      // A fixed inset erases subpixel clips at Fit. Both linked lanes retain
      // at least half their canonical width while exposing the edit boundary.
      const inset = Math.min(1, Math.max(0, placement.width * timelineTrackWidthPx / 400));
      return { left: `calc(${placement.left}% + ${inset}px)`, width: `calc(${placement.width}% - ${2 * inset}px)` };
    };
    const baseline = trimDragPreview ? trimDragBaseline.find((clip) => clip.id === region.id) : null;
    void baseline;
    const ripple = ripplePreviewLayout();
    if (ripple) {
      if (region.id === ripple.clipId) return separated(frameRangeToPlacement(ripple.newIn, ripple.newOut, fps, model.durationSec));
      if (Number.isFinite(region.timelineIn) && Number.isFinite(region.timelineOut) && Math.round(region.timelineIn ?? 0) >= ripple.after) {
        return separated(frameRangeToPlacement((region.timelineIn ?? 0) + ripple.shift, (region.timelineOut ?? 1) + ripple.shift, fps, model.durationSec));
      }
      if ('shiftBefore' in ripple && ripple.shiftBefore && Number.isFinite(region.timelineOut) && Math.round(region.timelineOut ?? 0) <= (ripple.before ?? 0)) {
        return separated(frameRangeToPlacement((region.timelineIn ?? 0) + ripple.shiftBefore, (region.timelineOut ?? 1) + ripple.shiftBefore, fps, model.durationSec));
      }
    }
    if (clipDragPreview?.clipId === region.id) {
      // Screen clips are placed by raw timeline frames over durationSec (no trimStartFrame offset),
      // matching frameRangeToPlacement(clip.timelineIn, clip.timelineOut, ...) in timeline-rail.mjs.
      const placement = frameRangeToPlacement(clipDragPreview.timelineIn, clipDragPreview.timelineOut, fps, model.durationSec);
      return separated(placement);
    }
    // Trimming is an edge edit, not a ripple edit: downstream clips stay put
    // so shortening this clip exposes a real, readable gap immediately.
    if (!trimDragPreview || !Number.isFinite(region.sourceIn) || !Number.isFinite(region.sourceOut) || !Number.isFinite(region.timelineIn) || !Number.isFinite(region.timelineOut)) {
      const placement = frameRangeToPlacement(region.timelineIn ?? 0, region.timelineOut ?? region.timelineIn ?? 1, fps, model.durationSec);
      return separated(placement);
    }
    if (trimDragPreview.clipId !== region.id) {
      const placement = frameRangeToPlacement(region.timelineIn ?? 0, region.timelineOut ?? region.timelineIn ?? 1, fps, model.durationSec);
      return separated(placement);
    }
    if (trimDragPreview.edge === 'head') {
      const placement = trimDragPreview.frame < 0
        ? frameRangeToPlacement(0, (region.timelineOut ?? 1) - trimDragPreview.frame, fps, model.durationSec)
        : frameRangeToPlacement(trimDragPreview.frame, region.timelineOut ?? trimDragPreview.frame + 1, fps, model.durationSec);
      return separated(placement);
    }
    const placement = frameRangeToPlacement(region.timelineIn ?? 0, trimDragPreview.frame, fps, model.durationSec);
    return separated(placement);
  }

  function linkedScreenRegionForAudio(audioRegion: { id: string; timelineIn?: number; timelineOut?: number }) {
    const sourceClipId = audioRegion.id.startsWith('audio:') ? audioRegion.id.slice('audio:'.length) : audioRegion.id;
    return model.lanes.screen.find((screenRegion) => {
      if (screenRegion.id === sourceClipId) return true;
      return Number.isFinite(screenRegion.timelineIn)
        && Number.isFinite(screenRegion.timelineOut)
        && Number.isFinite(audioRegion.timelineIn)
        && Number.isFinite(audioRegion.timelineOut)
        && Math.round(screenRegion.timelineIn ?? -1) === Math.round(audioRegion.timelineIn ?? -2)
        && Math.round(screenRegion.timelineOut ?? -1) === Math.round(audioRegion.timelineOut ?? -2);
    }) ?? null;
  }

  function audioRegionStyle(region: { id: string; left: number; width: number; timelineIn?: number; timelineOut?: number }) {
    const separated = (placement: { left: number; width: number }) => {
      // A fixed inset erases subpixel clips at Fit. Both linked lanes retain
      // at least half their canonical width while exposing the edit boundary.
      const inset = Math.min(1, Math.max(0, placement.width * timelineTrackWidthPx / 400));
      return { left: `calc(${placement.left}% + ${inset}px)`, width: `calc(${placement.width}% - ${2 * inset}px)` };
    };
    const linkedScreen = linkedScreenRegionForAudio(region);
    const clipId = linkedScreen?.id ?? (region.id.startsWith('audio:') ? region.id.slice('audio:'.length) : region.id);
    const baseline = trimDragPreview ? trimDragBaseline.find((clip) => clip.id === clipId) : null;
    void baseline;
    const ripple = ripplePreviewLayout();
    if (ripple) {
      if (ripple.clipId === clipId) return separated(frameRangeToPlacement(ripple.newIn, ripple.newOut, fps, model.durationSec));
      if (Number.isFinite(region.timelineIn) && Number.isFinite(region.timelineOut) && Math.round(region.timelineIn ?? 0) >= ripple.after) {
        return separated(frameRangeToPlacement((region.timelineIn ?? 0) + ripple.shift, (region.timelineOut ?? 1) + ripple.shift, fps, model.durationSec));
      }
      if ('shiftBefore' in ripple && ripple.shiftBefore && Number.isFinite(region.timelineOut) && Math.round(region.timelineOut ?? 0) <= (ripple.before ?? 0)) {
        return separated(frameRangeToPlacement((region.timelineIn ?? 0) + ripple.shiftBefore, (region.timelineOut ?? 1) + ripple.shiftBefore, fps, model.durationSec));
      }
    }
    if (!trimDragPreview || trimDragPreview.clipId !== clipId || !linkedScreen) {
      const placement = frameRangeToPlacement(region.timelineIn ?? 0, region.timelineOut ?? region.timelineIn ?? 1, fps, model.durationSec);
      return separated(placement);
    }
    const placement = trimDragPreview.edge === 'head'
      ? (trimDragPreview.frame < 0
        ? frameRangeToPlacement(0, (linkedScreen.timelineOut ?? 1) - trimDragPreview.frame, fps, model.durationSec)
        : frameRangeToPlacement(trimDragPreview.frame, linkedScreen.timelineOut ?? trimDragPreview.frame + 1, fps, model.durationSec))
      : frameRangeToPlacement(linkedScreen.timelineIn ?? 0, trimDragPreview.frame, fps, model.durationSec);
    return separated(placement);
  }

  function audioWaveformStyle(sourceIn?: number) {
    const startFrame = Math.max(0, Math.round(sourceIn ?? 0));
    return {
      backgroundSize: `${sourceFrameDuration * pixelsPerFrame}px 100%`,
      backgroundPosition: `${-Math.round(startFrame * pixelsPerFrame)}px center`,
    };
  }

  return (
      <div
        className="visualTimeline"
        aria-label="Timeline overview"
        data-recording-linked-lane-boundaries={model.linkedLaneBoundaryMismatches?.length === 0 ? 'pass' : 'fail'}
        data-recording-linked-lane-mismatch-count={model.linkedLaneBoundaryMismatches?.length ?? 0}
        onPointerDownCapture={handleTimelineSurfacePointerDown}
      >
      <span className="visuallyHidden" data-ui-region="timeline-live-region" aria-live="polite">Timeline position {formatClock(model.currentTimeSec)}</span>
      <div className="timelineToolbar" data-ui-region="timeline-toolbar">
        <button type="button" className="timelineToolButton" aria-label="Split at playhead" title="Split at the current playhead (S)" onClick={() => void onSplitAtPlayhead?.()}><PhosphorScissors size={17} weight="regular" /></button>
        <button type="button" className="timelineToolButton" aria-label="Delete selected clip" title={selectedScreenClipId ? 'Delete the selected clip (Delete)' : 'Select a clip to delete it'} disabled={!selectedScreenClipId || cutModeActive} onClick={() => { if (selectedScreenClipId) deleteScreenClip(selectedScreenClipId); }}><PhosphorTrash size={17} weight="regular" /></button>
        <button type="button" className={rippleTrim ? 'timelineToolButton active timelineRippleButton' : 'timelineToolButton timelineRippleButton'} aria-label="Reveal cut content and push the rest" aria-pressed={rippleTrim} title={rippleTrim ? 'On: dragging a cut edge out brings back the cut content and pushes everything after it over' : 'Off: a cut edge stops at the next piece (turn on to bring back cut content)'} onClick={toggleRippleTrim}><RippleTrimIcon /></button>
        <span className="timelineToolbarDivider" aria-hidden="true" />
        <button type="button" className={cutModeActive ? 'timelineToolButton active timelineRangeButton' : 'timelineToolButton timelineRangeButton'} aria-label="Range cut mode" aria-pressed={cutModeActive} title={cutModeActive ? 'Range cut mode active - drag a range to remove it. Press Escape to cancel.' : 'Range cut mode - drag a range to remove it.'} onClick={() => onCutModeToggle?.()}>Select range</button>
        {onRestoreOriginal ? <button type="button" className="timelineToolButton timelineRestoreButton" aria-label="Restore original recording" title="Restore the untouched recording state" onClick={() => void onRestoreOriginal()}><PhosphorArrowCounterClockwise size={17} weight="regular" /></button> : null}
        {devToolbar ? <><span className="timelineToolbarDivider" aria-hidden="true" />{devToolbar}</> : null}
        <span className="timelineToolbarSpacer" aria-hidden="true" />
        <div className="timelineZoomGroup" role="group" aria-label="Timeline zoom">
          <button type="button" className="timelineToolButton" aria-label="Zoom timeline out" title="Zoom timeline out (-)" disabled={!timelineZoomedIn} onClick={() => applyTimelineViewportZoom(-1)}><PhosphorMagnifyingGlassMinus size={17} weight="regular" /></button>
          {(() => {
            // Zoom as a percentage of "fit the whole timeline"; the slider drives the same
            // pixels-per-frame state as the +/- buttons, centred on the playhead.
            const fitPpf = resolvePixelsPerFrame(null, timelineViewWidthPx, timelineDurationFrames);
            const zoomPercent = fitPpf > 0 ? Math.round((pixelsPerFrame / fitPpf) * 100) : 100;
            const maxPercent = fitPpf > 0 ? Math.max(100, Math.floor((MAX_PIXELS_PER_FRAME / fitPpf) * 100)) : 100;
            const setZoomPercent = (percent: number) => {
              if (percent <= 100 || fitPpf <= 0) { fitTimelineViewport(); return; }
              zoomTimelineTo(Math.min(MAX_PIXELS_PER_FRAME, fitPpf * (percent / 100)));
            };
            return (
              <>
                <span className="rangeControl timelineZoomSlider" style={{ '--range-progress': `${maxPercent > 100 ? ((zoomPercent - 100) / (maxPercent - 100)) * 100 : 0}%` } as React.CSSProperties}>
                  <span className="rangeVisual" aria-hidden="true"><span className="rangeFill" /><span className="rangeThumb" /></span>
                  <input type="range" aria-label="Timeline zoom level" min={100} max={maxPercent} step={5} value={Math.min(maxPercent, Math.max(100, zoomPercent))} disabled={maxPercent <= 100} onWheelCapture={preventRangeWheelChange} onChange={(event) => setZoomPercent(Number(event.currentTarget.value))} />
                </span>
                <output className="timelineZoomValue" aria-live="off">{zoomPercent}%</output>
              </>
            );
          })()}
          <button type="button" className="timelineToolButton" aria-label="Zoom timeline in" title="Zoom timeline in (+)" disabled={timelineZoomInDisabled} onClick={() => applyTimelineViewportZoom(1)}><PhosphorMagnifyingGlassPlus size={17} weight="regular" /></button>
          <button type="button" className="timelineToolButton timelineFitButton" aria-label="Fit timeline" title="Fit timeline" disabled={!timelineZoomedIn} onClick={fitTimelineViewport}>Fit</button>
        </div>
      </div>
      <div
        className={`timelineViewport${timelinePanning ? ' panning' : ''}`}
        ref={viewportRef}
        onPointerDownCapture={beginTimelinePan}
        onAuxClick={preventMiddleTimelineAuxClick}
        onScroll={(event) => setWaveformScrollLeft(event.currentTarget.scrollLeft)}
      >
        <div className="timelineContent" ref={contentRef} style={{ width: `${timelineContentWidthPx}px` }}>
          <div className="timelineRuler" aria-hidden="true" onPointerDown={handleHeaderSeekPointerDown} title="Click or drag to seek">
            <span />
            {model.ticks.map((tick) => <span key={tick}>{formatClock(tick)}</span>)}
          </div>
          <div className="timelineTracks">
            <div className="timelineTrackOverlay">
              <input
                aria-label="Scrub timeline"
                className="timelineScrubber"
                type="range"
                min="0"
                max={model.durationSec}
                step="any"
                value={model.currentTimeSec}
                aria-valuetext={`Timeline position ${formatClock(model.currentTimeSec)}`}
                onWheelCapture={preventRangeWheelChange}
                onPointerDown={onScrubStart}
                onPointerUp={(event) => commitScrub(event.currentTarget.value)}
                onPointerCancel={(event) => commitScrub(event.currentTarget.value)}
                onKeyDown={handleScrubberKeyDown}
                onKeyUp={(event) => {
                  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') return;
                  commitScrub(event.currentTarget.value);
                }}
                onInput={(event) => scrubFromInput(event.currentTarget.value)}
                onChange={(event) => scrubFromInput(event.currentTarget.value)}
              />
              <span className="playhead" style={{ left: `${model.playheadPercent}%` }} />
            </div>
            <TimelineLane label="Graphics" className="graphicsLane" aria-label="Graphics" style={{ '--graphic-rows': graphicRows.rows } as React.CSSProperties} onTrackPointerDown={handleTimelineSeekPointerDown} trackTitle="Click or drag to seek">
          {graphics.length > 0
            ? graphics.map((graphic) => {
                const selected = selectedGraphicId === graphic.id;
                const range = graphicDragPreview?.id === graphic.id ? graphicDragPreview : graphic;
                const timeLabel = `${formatClock(range.startFrame / fps)} to ${formatClock(range.endFrame / fps)}`;
                return (
                  <div
                    key={graphic.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${graphic.title}, ${timeLabel}. Arrow keys retime. Delete to remove.`}
                    aria-pressed={selected}
                    className={`timelineRegion graphicRegion ${selected ? 'selectedRegion' : ''}`}
                    data-graphic-id={graphic.id}
                    title={`${graphic.title} · ${timeLabel}`}
                    style={graphicRegionStyle(graphic)}
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => handleGraphicKeyboard(graphic, 'move', event)}
                    onPointerDown={(event) => beginGraphicDrag(graphic, 'move', event)}
                  >
                    <span className="graphicClipLabel" dir="auto"><PhosphorTextAa size={14} weight="regular" aria-hidden /> {graphic.title}</span>
                    <span role="slider" tabIndex={0} aria-label={`${graphic.title} start`} aria-valuemin={0} aria-valuemax={Math.max(0, graphic.endFrame - 6)} aria-valuenow={graphic.startFrame} className="zoomResizeHandle zoomResizeStart" onKeyDown={(event) => handleGraphicKeyboard(graphic, 'start', event)} onPointerDown={(event) => beginGraphicDrag(graphic, 'start', event)} />
                    <span role="slider" tabIndex={0} aria-label={`${graphic.title} end`} aria-valuemin={graphic.startFrame + 6} aria-valuemax={graphicTotalFrames} aria-valuenow={graphic.endFrame} className="zoomResizeHandle zoomResizeEnd" onKeyDown={(event) => handleGraphicKeyboard(graphic, 'end', event)} onPointerDown={(event) => beginGraphicDrag(graphic, 'end', event)} />
                    {onGraphicRemove ? (
                      <button
                        type="button"
                        className="zoomRegionDelete graphicRegionDelete"
                        aria-label={`Delete ${graphic.title}`}
                        title="Delete this graphic"
                        onClick={(event) => { event.stopPropagation(); onGraphicRemove(graphic.id); }}
                        onPointerDown={(event) => { event.stopPropagation(); }}
                      >×</button>
                    ) : null}
                  </div>
                );
              })
            : <p className="srOnly">No graphics yet.</p>}
            </TimelineLane>
            <TimelineLane
              label="Screen"
              className={`screenLane ${cutModeActive ? 'cutModeActive' : ''} ${trimDragPreview ? 'trimming' : ''}`}
              onTrackPointerDown={cutModeActive ? undefined : handleTimelineSeekPointerDown}
              onTrackPointerDownCapture={cutModeActive ? handleScreenLaneCutPointerDown : undefined}
              trackTitle={cutModeActive ? 'Drag to mark a cut range' : 'Click or drag to seek'}
            >
          {renderGaps('screen')}
          {trimDragPreview && !rippleTrim ? trimDragBaseline.filter((clip) => clip.id === trimDragPreview.clipId).map((clip) => (
            <span key="trim-ghost" className="trimGhost" style={{ left: `${clip.left}%`, width: `${clip.width}%` }} aria-hidden="true" />
          )) : null}
          {model.lanes.screen.map((region, index) => (
              <div key={region.id} className={`clipBar ${selectedScreenClipIds.includes(region.id) ? 'selectedClip' : ''} ${clipDragPreview?.clipId === region.id || trimDragPreview?.clipId === region.id ? 'dragging' : ''}`} style={screenRegionStyle(region)} data-recording-clip-id={region.id} data-recording-timeline-in={Math.round(region.timelineIn ?? 0)} data-recording-timeline-out={Math.round(region.timelineOut ?? 0)} aria-label={`${selectedScreenClipIds.includes(region.id) ? 'Selected ' : ''}Screen section ${index + 1}`}>
                {index > 0 ? <span className="clipCutBoundary" data-recording-cut-boundary-frame={Math.round(region.timelineIn ?? 0)} aria-hidden="true" /> : null}
              {trimDragPreview?.clipId === region.id ? <span className="trimAvailabilityGuide" aria-hidden="true" /> : null}
              {trimDragPreview?.clipId === region.id ? (() => {
                // Signed length change, like FCP/Premiere: + means footage is being brought back.
                const lengthChange = trimDragPreview.edge === 'head' ? -trimDragPreview.deltaFrames : trimDragPreview.deltaFrames;
                const oldLength = Math.max(0, Math.round((region.timelineOut ?? 0) - (region.timelineIn ?? 0)));
                const sign = lengthChange > 0 ? '+' : lengthChange < 0 ? '−' : '';
                return (
                  <span className={`trimReadout trimReadout-${trimDragPreview.edge}`} role="status" aria-live="off">
                    <strong>{sign}{(Math.abs(lengthChange) / fps).toFixed(1)}s</strong>
                    <span>{Math.max(0, (oldLength + lengthChange) / fps).toFixed(1)}s long</span>
                  </span>
                );
              })() : null}
              {<button type="button" role="slider" className={`trimHandle trimHandleStart${(region.sourceIn ?? 0) > 0 ? ' hasHiddenFootage' : ''}`} title={(region.sourceIn ?? 0) > 0 ? `${formatClock((region.sourceIn ?? 0) / fps)} of earlier footage is hidden. Drag left to bring it back.` : 'Drag right to trim the start'} data-recording-trim-edge="head" aria-label={index === 0 ? 'Trim start' : `Trim clip ${index + 1} start`} aria-valuemin={clipTrimBounds(index, 'head')?.minFrame ?? 0} aria-valuemax={clipTrimBounds(index, 'head')?.maxFrame ?? 0} aria-valuenow={Math.round(region.timelineIn ?? 0)} aria-valuetext={`Clip ${index + 1} start ${Math.round(region.timelineIn ?? 0)} frames`} tabIndex={cutModeActive ? -1 : 0} onClick={(event) => event.stopPropagation()} onKeyDown={(event) => handleClipTrimHandleKey(region, index, 'head', event)} onPointerDown={(event) => beginClipTrimDrag(region, index, 'head', event)} />}
              <button type="button" className="clipBody" tabIndex={cutModeActive ? -1 : 0} onPointerDownCapture={(event) => { event.currentTarget.focus(); beginClipMoveDrag(region, index, event); }} onKeyDown={(event) => { if ((event.key === 'Delete' || event.key === 'Backspace') && !cutModeActive) { event.preventDefault(); event.stopPropagation(); deleteScreenClip(region.id); } }} onClick={(event) => { if (!cutModeActive) { setSelectedScreenClipIds((current) => event.shiftKey ? (current.includes(region.id) ? current.filter((id) => id !== region.id) : [...current, region.id]) : [region.id]); setSelectedScreenClipId(region.id); setSelectedGap(null); onSelectInspectorContext({ group: 'recording', label: 'Screen recording', detail: event.shiftKey ? 'Additional linked screen and audio section selected.' : 'Source clip selected from the timeline.' }); } }}>Screen <span className="clipDuration">{Math.max(0, ((region.timelineOut ?? 0) - (region.timelineIn ?? 0)) / fps).toFixed(1)}s</span>{(() => { const clipLevel = getClipAudioLevel(project.document as unknown as ProjectDocument, region.id); return clipLevel.muted || clipLevel.volume !== 1 ? <ClipAudioIcon level={clipLevel} /> : null; })()}</button>
              {<button type="button" role="slider" className={`trimHandle trimHandleEnd${(region.sourceOut ?? sourceFrameDuration) < sourceFrameDuration ? ' hasHiddenFootage' : ''}`} title={(region.sourceOut ?? sourceFrameDuration) < sourceFrameDuration ? `${formatClock((sourceFrameDuration - (region.sourceOut ?? sourceFrameDuration)) / fps)} of later footage is hidden. Drag right to bring it back.` : 'Drag left to trim the end'} data-recording-trim-edge="tail" aria-label={index === model.lanes.screen.length - 1 ? 'Trim end' : `Trim clip ${index + 1} end`} aria-valuemin={clipTrimBounds(index, 'tail')?.minFrame ?? 0} aria-valuemax={clipTrimBounds(index, 'tail')?.maxFrame ?? sourceFrameDuration} aria-valuenow={Math.round(region.timelineOut ?? 0)} aria-valuetext={`Clip ${index + 1} end ${Math.round(region.timelineOut ?? 0)} frames`} tabIndex={cutModeActive ? -1 : 0} onClick={(event) => event.stopPropagation()} onKeyDown={(event) => handleClipTrimHandleKey(region, index, 'tail', event)} onPointerDown={(event) => beginClipTrimDrag(region, index, 'tail', event)} />}
              </div>
          ))}
          {insertedClips.filter((clip) => clip.lane === 'screen').map(renderInsertedClip)}
          {takeBand ? <span className={`takeRangeBand${takeRange?.endFrame === null ? ' takeRangeOpen' : ''}`} style={{ left: `${takeBand.left}%`, width: `${takeRange?.endFrame === null ? 0 : takeBand.width}%` }} aria-label="Camera take range" /> : null}
          {cutDragPreview ? (() => {
            const start = Math.min(cutDragPreview.startFrame, cutDragPreview.endFrame);
            const end = Math.max(cutDragPreview.startFrame, cutDragPreview.endFrame);
            const placement = frameRangeToPlacement(start, end, fps, model.durationSec);
            return <div className="cutDragPreview" style={{ left: `${placement.left}%`, width: `${placement.width}%` }} aria-hidden="true" />;
          })() : null}
          {hasHiddenStart && !trimDragPreview && edgeClipFitsRestorePill(model.lanes.screen[0]) ? <button type="button" className="hiddenTrimRange hiddenTrimStart" aria-label="Restore hidden start" title={`Restore hidden start (${model.trimStartFrame} frames)`} onClick={onRestoreTrimStart}>Hidden start</button> : null}
          {hasHiddenEnd && !trimDragPreview && edgeClipFitsRestorePill(model.lanes.screen[model.lanes.screen.length - 1]) ? <button type="button" className="hiddenTrimRange hiddenTrimEnd" aria-label="Restore hidden end" title={`Restore hidden end (${sourceFrameDuration - model.trimEndFrame} frames)`} onClick={onRestoreTrimEnd}>Hidden end</button> : null}
          {cutRanges.map((range) => {
            const placement = frameRangeToPlacement(range.startFrame - model.trimStartFrame, range.endFrame - model.trimStartFrame, fps, model.durationSec);
            return <button key={range.id} type="button" className="hiddenCutRange" aria-label={`Restore cut ${formatClock((range.startFrame - model.trimStartFrame) / fps)} to ${formatClock((range.endFrame - model.trimStartFrame) / fps)}`} title="Restore this hidden middle range" style={{ left: `${placement.left}%`, width: `${placement.width}%` }} onClick={() => onRestoreCut(range.id)}>Restore cut</button>;
          })}
            </TimelineLane>
            <TimelineLane label="Audio" className="audioLane" onTrackPointerDown={handleTimelineSeekPointerDown} trackTitle="Click or drag to seek">
           {renderGaps('audio')}
           {insertedClips.filter((clip) => clip.lane === 'audio' && clip.kind !== 'voice').map((clip) => {
             // Sound from an added clip, or a camera take's voice (the recording's sound stays, muted under it).
             const isTakeVoice = insertedClips.some((other) => other.lane === 'camera' && other.assetId === clip.assetId);
             const placement = frameRangeToPlacement(clip.timelineIn, clip.timelineOut, fps, model.durationSec);
             return (
               <span
                 key={clip.clipId}
                 className={`insertedAudioRegion${isTakeVoice ? ' takeVoiceRegion' : ''}`}
                 style={{ left: `${placement.left}%`, width: `${placement.width}%` }}
                 data-inserted-audio-clip-id={clip.clipId}
                 title={isTakeVoice ? `${clip.name} voice: the recording's sound is muted here` : `${clip.name} sound`}
               >
                 <span className="insertedClipName">{isTakeVoice ? `${clip.name} voice` : clip.name}</span>
               </span>
             );
           })}
           {model.lanes.audio.length > 0
             ? model.lanes.audio.map((region, index) => { const linkedScreen = linkedScreenRegionForAudio(region); const linkedSelected = Boolean(linkedScreen && selectedScreenClipIds.includes(linkedScreen.id)); const level = getClipAudioLevel(project.document as unknown as ProjectDocument, linkedScreen?.id ?? region.id); const levelChanged = level.muted || level.volume !== 1; return <button key={region.id} type="button" className={`presenceRegion audioRegion ${linkedSelected ? 'linkedAudioRegion' : ''}${level.muted ? ' audioRegionMuted' : ''}`} data-recording-audio-clip-id={region.id} data-audio-level={levelChanged ? formatVolume(level) : undefined} data-recording-linked-screen-clip-id={linkedScreen?.id ?? ''} data-recording-timeline-in={Math.round(region.timelineIn ?? linkedScreen?.timelineIn ?? 0)} data-recording-timeline-out={Math.round(region.timelineOut ?? linkedScreen?.timelineOut ?? 0)} aria-label={`${linkedSelected ? 'Selected ' : ''}Linked audio section ${index + 1}`} style={audioRegionStyle(region)} onClick={(event) => { if (linkedScreen) { setSelectedScreenClipIds((current) => event.shiftKey ? (current.includes(linkedScreen.id) ? current.filter((id) => id !== linkedScreen.id) : [...current, linkedScreen.id]) : [linkedScreen.id]); setSelectedScreenClipId(linkedScreen.id); } onSelectInspectorContext({ group: 'recording', label: 'Audio track', detail: event.shiftKey ? 'Additional linked audio and screen section selected.' : 'Audio follows the linked screen clip.' }); }}>
                  {index > 0 ? <span className="clipCutBoundary audioCutBoundary" data-recording-cut-boundary-frame={Math.round(region.timelineIn ?? linkedScreen?.timelineIn ?? 0)} aria-hidden="true" /> : null}
                  {linkedScreen ? (['head', 'tail'] as const).map((edge) => {
                    const screenIndex = model.lanes.screen.findIndex((clip) => clip.id === linkedScreen.id);
                    return <span key={edge} role="presentation" className={`trimHandle ${edge === 'head' ? 'trimHandleStart' : 'trimHandleEnd'}`} data-recording-audio-trim-edge={edge} title={edge === 'head' ? 'Drag to trim the start' : 'Drag to trim the end'} onClick={(event) => event.stopPropagation()} onPointerDown={(event) => beginClipTrimDrag(linkedScreen, screenIndex, edge, event)} />;
                  }) : null}
                 {waveformUrl ? <span className="audioWaveform" aria-hidden="true" style={{ backgroundImage: `url("${waveformUrl}")`, ...audioWaveformStyle(linkedScreen?.sourceIn ?? 0) }} /> : null}
                 {waveformTilePlan.filter(tile => tile.clipId === linkedScreen?.id).map(tile => {
                   const url = waveformTileCache.current.get(tileCacheKey(tile.key));
                   return url ? <span key={tile.key} className="audioWaveformDetail" aria-hidden="true"
                     data-waveform-source-start={tile.startSec} data-waveform-source-span={tile.spanSec}
                     style={{ left: `${tile.left}px`, width: `${tile.width}px`, backgroundImage: `url("${url}")` }} /> : null;
                 })}
                 {Array.from({ length: waveformChannels }, (_, channel) => <span key={channel} className="audioSilenceGuide" aria-hidden="true" style={{ top: `${(channel + 0.5) * 100 / waveformChannels}%` }} />)}
                  {levelChanged ? <span className="audioRegionLabel audioLevelBadge" title={level.muted ? 'This clip is muted' : `This clip plays at ${formatVolume(level)}`}><ClipAudioIcon level={level} />{formatVolume(level)}</span> : null}
                  <span className="srOnly">Audio {model.lanes.audio.length > 1 ? index + 1 : ''}</span>
                </button>; })
             : <p className="srOnly">No audio track.</p>}
           {insertedClips.filter((clip) => clip.kind === 'voice' && clip.voiceMode === 'replace').map((clip) => {
             // Where a voice-over replaces the voice, the recording's sound is muted (kept, not removed).
             const placement = frameRangeToPlacement(clip.timelineIn, clip.timelineOut, fps, model.durationSec);
             return <span key={`muted-${clip.clipId}`} className="voiceOverMutedRange" style={{ left: `${placement.left}%`, width: `${placement.width}%` }} title={`Muted here: ${clip.name} replaces the voice`} aria-hidden="true" />;
           })}
            </TimelineLane>
            {insertedClips.some((clip) => clip.kind === 'voice') ? (
              <TimelineLane label="Voice" className="voiceOverLane" onTrackPointerDown={handleTimelineSeekPointerDown} trackTitle="Click or drag to seek">
                {insertedClips.filter((clip) => clip.kind === 'voice').map(renderInsertedClip)}
              </TimelineLane>
            ) : null}
            {(() => {
              // Subtitles get their own lane, shown once captions are on or any line exists.
              const captionDocument = project.document as unknown as ProjectDocument;
              const stored = (captionDocument as { captions?: { cues?: unknown[] } }).captions;
              const { settings: captionSettings } = getCaptions(captionDocument);
              if (!onCaptionsChange || !(captionSettings.enabled || (stored?.cues?.length ?? 0) > 0)) return null;
              const sections = model.lanes.screen.map((clip) => ({ sourceIn: clip.sourceIn ?? 0, sourceOut: clip.sourceOut ?? 0, timelineIn: clip.timelineIn ?? 0 }));
              const addedPictureAssetIds = Array.from(new Set(insertedClips.filter((clip) => clip.kind === 'clip' && clip.lane === 'screen').map((clip) => clip.assetId)));
              const playheadFrame = Math.round(model.currentTimeSec * fps);
              const seekToFrame = (frame: number) => { const sec = Math.max(0, Math.min(model.durationSec, frame / fps)); onScrubStart(); onScrub(sec); onScrubEnd(sec); };
              return (
                <TimelineLane
                  label="Captions"
                  className="captionsLane"
                  aria-label="Subtitles"
                  trackTitle="Click an empty spot to add a subtitle"
                  onTrackPointerDown={(event) => {
                    // A click on empty space adds a subtitle right there (lines themselves handle their own clicks).
                    if (event.button !== 0) return;
                    const rect = event.currentTarget.getBoundingClientRect();
                    if (rect.width <= 0) return;
                    const timelineFrame = Math.round(((event.clientX - rect.left) / rect.width) * Math.max(1, Math.round(model.durationSec * fps)));
                    seekToFrame(timelineFrame);
                    // Over an added clip the line belongs to that clip, in its own frames.
                    const addedHere = addedClipAtFrame(captionDocument, timelineFrame);
                    if (addedHere) {
                      const view = clipCaptionView(captionDocument, addedHere.assetId);
                      const addedLine = addCaption(view, addedHere.sourceFrame, { lengthFrames: Math.round(fps * 2) });
                      if (!addedLine) { setCaptionNotice('No room here - click a gap between subtitles.'); return; }
                      setCaptionNotice(null);
                      event.preventDefault();
                      const before = new Set(clipCaptions(captionDocument, addedHere.assetId).map((cue) => cue.id));
                      const next = commitClipCaptionView(captionDocument, addedHere.assetId, addedLine.document);
                      const newId = clipCaptions(next, addedHere.assetId).find((cue) => !before.has(cue.id))?.id ?? null;
                      setCaptionFocusId(newId);
                      captionSelection.select(newId);
                      onCaptionsChange(next);
                      return;
                    }
                    const sourceFrame = sourceFrameAtTimeline(timelineFrame, sections);
                    const added = sourceFrame === null ? null : addCaption(captionDocument, sourceFrame, { lengthFrames: Math.round(fps * 2) });
                    if (!added) {
                      setCaptionNotice(sourceFrame === null ? 'No video here to caption.' : 'No room here - click a gap between subtitles.');
                      return;
                    }
                    setCaptionNotice(null);
                    // Keep the browser from moving focus to the lane: the new line's text box takes it.
                    event.preventDefault();
                    setCaptionFocusId(added.id);
                    captionSelection.select(added.id);
                    onCaptionsChange(added.document as ProjectDocument);
                  }}
                >
                  {captionNotice ? <span className="captionsLaneHint captionsLaneNotice" role="status">{captionNotice}</span> : null}
                  {(() => {
                    const pickedAdded = insertedClips.find((item) => item.clipId === selectedInsertedClipId && item.kind === 'clip' && item.lane === 'screen' && item.hasAudio);
                    if (!pickedAdded) return null;
                    return (
                      <button
                        type="button"
                        className="captionSectionButton"
                        data-clip-captions="true"
                        style={{ left: `${frameRangeToPlacement(pickedAdded.timelineIn, pickedAdded.timelineOut, fps, model.durationSec).left}%` }}
                        disabled={sectionCaptionJob !== null}
                        title="Listen to this added clip and add captions where it has none"
                        onPointerDown={(event) => event.stopPropagation()}
                        onDoubleClick={(event) => event.stopPropagation()}
                        onClick={() => { void addCaptionsToAddedClip(pickedAdded); }}
                      >
                        {sectionCaptionJob ?? 'Add captions to this clip'}
                      </button>
                    );
                  })()}
                  {(() => {
                    const picked = model.lanes.screen.find((item) => item.id === selectedScreenClipId);
                    if (!picked) return null;
                    return (
                      <button
                        type="button"
                        className="captionSectionButton"
                        style={{ left: `${picked.left}%` }}
                        disabled={sectionCaptionJob !== null}
                        title="Listen to just the selected section and add captions where it has none"
                        onPointerDown={(event) => event.stopPropagation()}
                        onDoubleClick={(event) => event.stopPropagation()}
                        onClick={() => { void addCaptionsToSelectedSection(); }}
                      >
                        {sectionCaptionJob ?? 'Add captions to this section'}
                      </button>
                    );
                  })()}
                  <CaptionsLane
                    document={captionDocument}
                    fps={fps}
                    durationSec={model.durationSec}
                    sections={sections}
                    playheadFrame={playheadFrame}
                    onChange={(next) => onCaptionsChange(next as ProjectDocument)}
                    onSeek={seekToFrame}
                    autoFocusId={captionFocusId}
                    onAutoFocusDone={() => setCaptionFocusId(null)}
                  />
                  {addedPictureAssetIds.map((assetId) => (
                    <CaptionsLane
                      key={`clip-captions-${assetId}`}
                      document={captionDocument}
                      fps={fps}
                      durationSec={model.durationSec}
                      sections={clipScreenSections(captionDocument, assetId)}
                      playheadFrame={playheadFrame}
                      onChange={(next) => onCaptionsChange(next as ProjectDocument)}
                      onSeek={seekToFrame}
                      autoFocusId={captionFocusId}
                      onAutoFocusDone={() => setCaptionFocusId(null)}
                      scope={{ view: (document) => clipCaptionView(document, assetId), commit: (document, view) => commitClipCaptionView(document, assetId, view) }}
                    />
                  ))}
                </TimelineLane>
              );
            })()}
            <TimelineLane label="Zoom" className="zoomLane" aria-label="Zoom markers" onTrackPointerDown={onAddZoomMarkerAt ? handleZoomLanePointerDown : undefined} trackTitle="Click to add a zoom marker">
          {zoomSelectionPreview ? <div className="zoomSelectionMarquee" style={{ left: `${zoomSelectionPreview.left}%`, width: `${zoomSelectionPreview.width}%` }} aria-hidden="true" /> : null}
          {model.lanes.zoom.length > 0
            ? model.lanes.zoom.map((region) => {
                const label = region.label ?? 'Zoom region';
                const kind = region.kind ?? 'manual';
                const selected = selectedZoomMarkerIdSet.has(region.id) || selectedZoomMarkerId === region.id;
                const strength = Math.max(0, Math.min(1, region.strength ?? 0.5));
                const depthPct = Math.round(strength * 100);
                return (
                  <div key={region.id} role="button" tabIndex={0} aria-label={`${label}. Arrow keys move marker. Delete to remove.`} className={`timelineRegion ${kind === 'auto' ? 'autoRegion' : 'manualRegion'} ${selected ? 'selectedRegion' : ''}`} data-layer={region.layer ?? 0} data-zoom-marker-id={region.id} data-clip-zoom={(region as { clipAssetId?: string }).clipAssetId ? "true" : undefined} title={`${label} · ${depthPct}% · Click × to delete`} style={zoomRegionStyle(region)} onClick={(event) => selectZoomRegion(region, event)} onKeyDown={(event) => handleZoomKeyboard(region, 'move', event)} onPointerDown={(event) => beginZoomDrag(region, 'move', event)}>
                    <span className="zoomClipLabel"><Icon name={kind === 'auto' ? 'sparkle' : 'zoom'} /> Zoom</span>
                    <span role="slider" tabIndex={0} aria-label={`${label} start boundary`} aria-valuemin={0} aria-valuemax={Math.max(0, Math.round((region.endFrame ?? 15) - 15))} aria-valuenow={Math.round(region.startFrame ?? 0)} className="zoomResizeHandle zoomResizeStart" onKeyDown={(event) => handleZoomKeyboard(region, 'start', event)} onPointerDown={(event) => beginZoomDrag(region, 'start', event)} />
                    <span role="slider" tabIndex={0} aria-label={`${label} end boundary`} aria-valuemin={Math.round((region.startFrame ?? 0) + 15)} aria-valuemax={sourceFrameDuration} aria-valuenow={Math.round(region.endFrame ?? 15)} className="zoomResizeHandle zoomResizeEnd" onKeyDown={(event) => handleZoomKeyboard(region, 'end', event)} onPointerDown={(event) => beginZoomDrag(region, 'end', event)} />
                    {onZoomMarkerRemove ? (
                      <button
                        type="button"
                        className="zoomRegionDelete"
                        aria-label={`Delete ${label}`}
                        title={selected && selectedZoomMarkerCount > 1 ? 'Delete selected zooms' : 'Delete this zoom'}
                        onClick={(event) => { event.stopPropagation(); deleteZoomRegion(region.id); }}
                        onPointerDown={(event) => { event.stopPropagation(); }}
                      >×</button>
                    ) : null}
                  </div>
                );
              })
            : null}
          {(() => {
            const selectedRegion = selectedZoomMarkerCount === 1
              ? model.lanes.zoom.find((r) => r.id === selectedZoomMarkerIds[0])
              : null;
            if (!selectedRegion || !onZoomMarkerStrengthChange) return null;
            const startSec = (selectedRegion.startFrame ?? 0) / fps;
            const endSec = (selectedRegion.endFrame ?? 0) / fps;
            const strength = Math.max(0, Math.min(1, selectedRegion.strength ?? 0.5));
            const depthPct = Math.round(strength * 100);
            const chipLeft = (selectedRegion.left ?? 0) + (selectedRegion.width ?? 0) / 2;
            return (
              <div className="zoomEditorChip" style={{ left: `${chipLeft}%` }} role="group" aria-label="Selected zoom editor" onPointerDown={(event) => event.stopPropagation()}>
                <span className="zoomEditorChip__range">{formatClock(startSec)}–{formatClock(endSec)}</span>
                <span className="zoomEditorChip__divider" aria-hidden="true" />
                <span className="zoomEditorChip__depthLabel">Depth</span>
                <input
                  type="range"
                  className="zoomEditorChip__slider"
                  min={0}
                  max={100}
                  step={5}
                  value={depthPct}
                  aria-label={`Depth for ${selectedRegion.label ?? 'zoom'}`}
                  onChange={(event) => onZoomMarkerStrengthChange(selectedRegion.id, Number(event.currentTarget.value) / 100)}
                />
                <span className="zoomEditorChip__value">{depthPct}%</span>
              </div>
            );
          })()}
          {(() => {
            if (selectedZoomMarkerCount <= 1) return null;
            const selectedRegions = model.lanes.zoom.filter((region) => selectedZoomMarkerIdSet.has(region.id));
            if (selectedRegions.length <= 1) return null;
            const left = Math.min(...selectedRegions.map((region) => region.left ?? 0));
            const right = Math.max(...selectedRegions.map((region) => (region.left ?? 0) + (region.width ?? 0)));
            return (
              <div className="zoomEditorChip zoomEditorChip--multi" style={{ left: `${left + (right - left) / 2}%` }} role="group" aria-label={`${selectedRegions.length} selected zoom markers`} onPointerDown={(event) => event.stopPropagation()}>
                <span className="zoomEditorChip__range">{selectedRegions.length} zooms selected</span>
                <button type="button" className="zoomEditorChip__delete" onClick={deleteSelectedZoomMarkers}>
                  <PhosphorTrash size={14} weight="duotone" /> Delete
                </button>
              </div>
            );
          })()}
            </TimelineLane>
            <TimelineLane label="Censor" className="censorLane" aria-label="Censor regions" onTrackPointerDown={onCensorCreateRange ? handleCensorLanePointerDown : handleTimelineSeekPointerDown} trackTitle={onCensorCreateRange ? 'Drag to censor part of the screen for this span' : 'Click or drag to seek'}>
          {censorSpanPreview ? <div className="censorSpanPreview" style={{ left: `${censorSpanPreview.left}%`, width: `${censorSpanPreview.width}%` }} aria-hidden="true" /> : null}
          {model.lanes.censor.length > 0
            ? model.lanes.censor.map((region) => {
                const solid = region.kind === 'solid';
                const label = region.label ?? 'Censor';
                const selected = selectedCensorId === region.id;
                const startSec = ((region.startFrame ?? 0) - model.trimStartFrame) / fps;
                const endSec = ((region.endFrame ?? 0) - model.trimStartFrame) / fps;
                return (
                  <div
                    key={region.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${label}, ${formatClock(startSec)} to ${formatClock(endSec)}. Arrow keys retime. Delete to remove.`}
                    className={`timelineRegion censorRegion ${solid ? 'censorRegionSolid' : 'censorRegionPixelate'} ${selected ? 'selectedRegion' : ''}`}
                    data-censor-id={region.id}
                    title={`${label} · ${formatClock(startSec)}–${formatClock(endSec)}`}
                    style={censorRegionStyle(region)}
                    onClick={(event) => { event.stopPropagation(); onSelectCensor?.(selected ? null : region.id); }}
                    onKeyDown={(event) => handleCensorKeyboard(region, 'move', event)}
                    onPointerDown={(event) => beginCensorDrag(region, 'move', event)}
                  >
                    <span className="censorClipLabel"><Icon name="censor" /> {solid ? 'Solid' : 'Pixelate'}</span>
                    <span role="slider" tabIndex={0} aria-label={`${label} start boundary`} aria-valuemin={0} aria-valuemax={Math.max(0, Math.round((region.endFrame ?? MIN_CENSOR_SPAN_FRAMES) - MIN_CENSOR_SPAN_FRAMES))} aria-valuenow={Math.round(region.startFrame ?? 0)} className="zoomResizeHandle zoomResizeStart" onKeyDown={(event) => handleCensorKeyboard(region, 'start', event)} onPointerDown={(event) => beginCensorDrag(region, 'start', event)} />
                    <span role="slider" tabIndex={0} aria-label={`${label} end boundary`} aria-valuemin={Math.round((region.startFrame ?? 0) + MIN_CENSOR_SPAN_FRAMES)} aria-valuemax={sourceFrameDuration} aria-valuenow={Math.round(region.endFrame ?? MIN_CENSOR_SPAN_FRAMES)} className="zoomResizeHandle zoomResizeEnd" onKeyDown={(event) => handleCensorKeyboard(region, 'end', event)} onPointerDown={(event) => beginCensorDrag(region, 'end', event)} />
                    {onCensorRemove ? (
                      <button
                        type="button"
                        className="zoomRegionDelete censorRegionDelete"
                        aria-label={`Delete ${label}`}
                        title="Delete this censor"
                        onClick={(event) => { event.stopPropagation(); onCensorRemove(region.id); }}
                        onPointerDown={(event) => { event.stopPropagation(); }}
                      >×</button>
                    ) : null}
                  </div>
                );
              })
            : <p className="srOnly">No censored areas.</p>}
          {(() => {
            const selected = selectedCensorId ? model.lanes.censor.find((region) => region.id === selectedCensorId) : null;
            if (!selected || !onCensorModeToggle) return null;
            const solid = selected.kind === 'solid';
            const chipLeft = (selected.left ?? 0) + (selected.width ?? 0) / 2;
            return (
              <div className="zoomEditorChip censorEditorChip" style={{ left: `${chipLeft}%` }} role="group" aria-label="Selected censor editor" onPointerDown={(event) => event.stopPropagation()}>
                <span className="zoomEditorChip__range">{formatClock(((selected.startFrame ?? 0) - model.trimStartFrame) / fps)}–{formatClock(((selected.endFrame ?? 0) - model.trimStartFrame) / fps)}</span>
                <span className="zoomEditorChip__divider" aria-hidden="true" />
                <button type="button" className={`censorModeButton ${!solid ? 'isActive' : ''}`} aria-pressed={!solid} title="Blocky mosaic over the area" onClick={() => { if (solid) onCensorModeToggle(selected.id); }}>Pixelate</button>
                <button type="button" className={`censorModeButton ${solid ? 'isActive' : ''}`} aria-pressed={solid} title="Opaque block over the area" onClick={() => { if (!solid) onCensorModeToggle(selected.id); }}>Solid</button>
              </div>
            );
          })()}
            </TimelineLane>
            {framingAvailable ? (
            <TimelineLane label="Framing" className="framingLane" aria-label="Framing ranges" onTrackPointerDown={onFramingCreateRange ? handleFramingLanePointerDown : handleTimelineSeekPointerDown} trackTitle={onFramingCreateRange ? 'Drag to hold the view on one spot for this span' : 'Click or drag to seek'}>
          {framingSpanPreview ? <div className="framingSpanPreview" style={{ left: `${framingSpanPreview.left}%`, width: `${framingSpanPreview.width}%` }} aria-hidden="true" /> : null}
          {model.lanes.framing.length > 0
            ? model.lanes.framing.map((region) => {
                const label = region.label ?? 'Hold framing';
                const selected = selectedFramingId === region.id;
                const startSec = ((region.startFrame ?? 0) - model.trimStartFrame) / fps;
                const endSec = ((region.endFrame ?? 0) - model.trimStartFrame) / fps;
                return (
                  <div
                    key={region.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${label}, ${formatClock(startSec)} to ${formatClock(endSec)}. Arrow keys retime. Delete to remove.`}
                    className={`timelineRegion framingRegion ${selected ? 'selectedRegion' : ''}`}
                    data-framing-id={region.id}
                    title={`${label} · ${formatClock(startSec)}–${formatClock(endSec)}${selected ? ' · click the picture to aim' : ''}`}
                    style={rangeRegionStyle(region, framingDragPreview)}
                    onClick={(event) => { event.stopPropagation(); onSelectFraming?.(selected ? null : region.id); }}
                    onKeyDown={(event) => handleFramingKeyboard(region, 'move', event)}
                    onPointerDown={(event) => beginFramingDrag(region, 'move', event)}
                  >
                    <span className="censorClipLabel">Hold</span>
                    <span role="slider" tabIndex={0} aria-label={`${label} start boundary`} aria-valuemin={0} aria-valuemax={Math.max(0, Math.round((region.endFrame ?? MIN_CENSOR_SPAN_FRAMES) - MIN_CENSOR_SPAN_FRAMES))} aria-valuenow={Math.round(region.startFrame ?? 0)} className="zoomResizeHandle zoomResizeStart" onKeyDown={(event) => handleFramingKeyboard(region, 'start', event)} onPointerDown={(event) => beginFramingDrag(region, 'start', event)} />
                    <span role="slider" tabIndex={0} aria-label={`${label} end boundary`} aria-valuemin={Math.round((region.startFrame ?? 0) + MIN_CENSOR_SPAN_FRAMES)} aria-valuemax={sourceFrameDuration} aria-valuenow={Math.round(region.endFrame ?? MIN_CENSOR_SPAN_FRAMES)} className="zoomResizeHandle zoomResizeEnd" onKeyDown={(event) => handleFramingKeyboard(region, 'end', event)} onPointerDown={(event) => beginFramingDrag(region, 'end', event)} />
                    {onFramingRemove ? (
                      <button
                        type="button"
                        className="zoomRegionDelete censorRegionDelete"
                        aria-label={`Delete ${label}`}
                        title="Delete this hold"
                        onClick={(event) => { event.stopPropagation(); onFramingRemove(region.id); }}
                        onPointerDown={(event) => { event.stopPropagation(); }}
                      >×</button>
                    ) : null}
                  </div>
                );
              })
            : <p>Follows the mouse. Drag here to hold the view on one spot.</p>}
            </TimelineLane>
            ) : null}
            <TimelineLane label="Clicks" className="clickLane" onTrackPointerDown={handleTimelineSeekPointerDown} trackTitle="Click or drag to seek">
          {model.lanes.clicks.length > 0
            ? model.lanes.clicks.map((event) => <button key={event.id} type="button" className="clickMarker" style={{ left: `${event.left}%` }} onClick={() => onSelectInspectorContext({ group: 'cursor', label: 'Click event', detail: 'Click telemetry selected from the timeline.' })} />)
            : <p className="srOnly">No click events yet.</p>}
            </TimelineLane>
            <TimelineLane label="Camera" className="cameraLane" onTrackPointerDown={handleTimelineSeekPointerDown} trackTitle="Click or drag to seek">
          {insertedClips.filter((clip) => clip.lane === 'camera').map(renderInsertedClip)}
          {model.lanes.camera.length > 0
            ? model.lanes.camera.map((region) => <button key={region.id} type="button" className="presenceRegion" style={{ left: `${region.left}%`, width: `${region.width}%` }} onClick={() => onSelectInspectorContext({ group: 'camera', label: 'Camera track', detail: 'Camera presence selected from the timeline.' })}>Camera</button>)
            : <p className="srOnly">No camera track.</p>}
            </TimelineLane>
          </div>
        </div>
      </div>
    </div>
  );
}

const TIMELINE_LANE_ICONS: Record<string, PhosphorIconType> = {
  screen: PhosphorFilmStrip,
  audio: PhosphorWaveform,
  zoom: PhosphorMagnifyingGlassPlus,
  captions: PhosphorClosedCaptioning,
  censor: PhosphorEyeSlash,
  clicks: PhosphorCursorClick,
  camera: PhosphorVideoCamera,
  framing: PhosphorFrameCorners,
  graphics: PhosphorTextAa,
  voice: PhosphorMicrophone,
};

function TimelineLane({ label, className, style, children, onTrackDoubleClick, onTrackPointerDown, onTrackPointerDownCapture, trackTitle, trackClassName, ['aria-label']: ariaLabel }: { label: string; className: string; style?: React.CSSProperties; children: React.ReactNode; onTrackDoubleClick?: (event: React.MouseEvent<HTMLDivElement>) => void; onTrackPointerDown?: (event: React.PointerEvent<HTMLDivElement>) => void; onTrackPointerDownCapture?: (event: React.PointerEvent<HTMLDivElement>) => void; trackTitle?: string; trackClassName?: string; 'aria-label'?: string }) {
  const rows = Number((style as Record<string, unknown> | undefined)?.['--graphic-rows']) || 1;
  const minimum = className.includes('graphicsLane') ? Math.max(TRACK_HEIGHT_MIN, rows * 30 + 8) : TRACK_HEIGHT_MIN;
  const preferenceStorage = (() => { try { return window.localStorage; } catch { return null; } })();
  const [preferredHeight, setPreferredHeight] = React.useState(() => readTrackHeight(label, preferenceStorage, minimum));
  const height = clampTrackHeight(preferredHeight, minimum);
  const resizing = React.useRef<{ pointerId: number; startY: number; initial: number; current: number } | null>(null);
  const commitHeight = (value: number) => { const next = clampTrackHeight(value, minimum); setPreferredHeight(next); persistTrackHeight(label, next, preferenceStorage); };
  const cancelResize = () => { if (resizing.current) setPreferredHeight(resizing.current.initial); resizing.current = null; };
  return (
    <div className={`timelineLane ${className}`} style={{ ...style, height, minHeight: minimum }} data-timeline-lane={label.toLowerCase()} aria-label={ariaLabel}>
      <span className="laneLabel">{(() => { const LaneIcon = TIMELINE_LANE_ICONS[label.toLowerCase()]; return LaneIcon ? <LaneIcon size={15} weight="regular" aria-hidden /> : null; })()}{label}
        <span className="laneResizeHandle" role="separator" aria-orientation="horizontal" aria-label={`Resize ${label} track height`} aria-valuemin={minimum} aria-valuemax={Math.max(minimum, TRACK_HEIGHT_MAX)} aria-valuenow={height} aria-valuetext={`${height} pixels`} tabIndex={0} title="Drag to resize track · Arrow keys adjust · Enter resets"
          onClick={(event) => event.stopPropagation()}
          onDoubleClick={(event) => { event.stopPropagation(); commitHeight(defaultTrackHeight(label, minimum)); }}
          onKeyDown={(event) => { event.stopPropagation(); if (event.key === 'Escape') { event.preventDefault(); cancelResize(); return; } const next = keyboardTrackHeight(event.key, height, minimum, defaultTrackHeight(label, minimum), event.shiftKey); if (next !== null) { event.preventDefault(); commitHeight(next); } }}
          onPointerDown={(event) => { if (event.button !== 0) return; event.preventDefault(); event.stopPropagation(); event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId); resizing.current = { pointerId: event.pointerId, startY: event.clientY, initial: height, current: height }; }}
          onPointerMove={(event) => { const drag = resizing.current; if (!drag || drag.pointerId !== event.pointerId) return; event.stopPropagation(); drag.current = clampTrackHeight(drag.initial + event.clientY - drag.startY, minimum); setPreferredHeight(drag.current); }}
          onPointerUp={(event) => { const drag = resizing.current; if (!drag || drag.pointerId !== event.pointerId) return; event.stopPropagation(); resizing.current = null; commitHeight(drag.current); if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}
          onPointerCancel={cancelResize} onLostPointerCapture={cancelResize} />
      </span>
      <div className={`laneTrack ${trackClassName ?? ''}`} onDoubleClick={onTrackDoubleClick} onPointerDown={onTrackPointerDown} onPointerDownCapture={onTrackPointerDownCapture} title={trackTitle}>{children}</div>
    </div>
  );
}


function AutoZoomGenerationPanel({
  project,
  onProjectChange,
}: {
  project: ProjectState;
  onProjectChange: (next: ProjectState, options?: ProjectChangeOptions) => void;
}) {
  const document = project.document as unknown as ProjectDocument;
  // Count only zooms inside footage that is still on the timeline; zooms in
  // trimmed-away footage never show, and counting them read as zooms missing.
  const visibleSections = selectRecordingEditModel({ document: document as never }).screenClips;
  const markerCount = listMarkers(document).filter((marker) => marker.kind === 'auto'
    && visibleSections.some((section) => marker.endFrame > section.sourceIn && marker.startFrame < section.sourceOut)).length;
  const [isSaving, setIsSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  async function generateAutoZooms() {
    const previous = project;
    const existingIds = new Set(listMarkers(document).map((marker) => marker.id));
    const generated = addAutoZoomMarkersFromTelemetry(document);
    // Only keep zooms that touch footage still on the timeline; zooms over trimmed-away or
    // cut footage would never show and just clutter the project.
    const strayIds = listMarkers(generated)
      .filter((marker) => !existingIds.has(marker.id)
        && !visibleSections.some((section) => marker.endFrame > section.sourceIn && marker.startFrame < section.sourceOut))
      .map((marker) => marker.id);
    const nextDocument = strayIds.length > 0 ? removeMarkers(generated, strayIds) : generated;
    if (nextDocument === document || listMarkers(nextDocument).length === existingIds.size) {
      setMessage(strayIds.length > 0 ? 'No new zooms in the footage you kept' : 'No new zooms found');
      return;
    }
    const addedCount = Math.max(0, listMarkers(nextDocument).length - existingIds.size);
    const optimistic = { ...project, document: nextDocument as unknown as ProjectState['document'] };
    setMessage(null);
    setIsSaving(true);
    onProjectChange(optimistic, { history: true, previous });
    try {
      const saved = await saveProjectGuarded({ path: project.path, document: optimistic.document });
      onProjectChange(saved);
      setMessage(addedCount === 1 ? 'Added 1 zoom' : `Added ${addedCount} zooms`);
    } catch (err) {
      onProjectChange(previous);
      setMessage(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="cameraFollowPanel" aria-label="Auto zoom">
      <p className="eyebrow">Auto zoom</p>
      <div className="timelineCompactRow" data-ui-region="auto-zoom-generation-row">
        <span>Auto zooms</span>
        <strong>{markerCount}</strong>
      </div>
      <InspectorActionRow>
        <button
          type="button"
          className="secondary compact"
          disabled={isSaving}
          onClick={() => { void generateAutoZooms(); }}
        >
          {isSaving ? 'Generating...' : 'Generate auto zooms'}
        </button>
      </InspectorActionRow>
      {message ? <p className={message.includes('failed') || message.includes('Failed') ? 'error' : 'saved'}>{message}</p> : null}
    </div>
  );
}

function CameraFollowPanel({
  project,
  onProjectChange,
}: {
  project: ProjectState;
  onProjectChange: (next: ProjectState, options?: ProjectChangeOptions) => void;
}) {
  const document = project.document as unknown as ProjectDocument;
  const zoom = getZoomPresentation(document);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  async function persist(nextDocument: ProjectDocument) {
    const previous = project;
    const optimistic = { ...project, document: nextDocument as unknown as ProjectState['document'] };
    setSaveError(null);
    setIsSaving(true);
    onProjectChange(optimistic, { history: true, previous });
    try {
      const saved = await saveProjectGuarded({ path: project.path, document: optimistic.document });
      onProjectChange(saved);
    } catch (err) {
      onProjectChange(previous);
      setSaveError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setIsSaving(false);
    }
  }

  async function patchZoom(patch: Record<string, unknown>) {
    const nextDocument = patchZoomPresentation(document, patch);
    if (nextDocument === document) return;
    await persist(nextDocument as ProjectDocument);
  }

  const [advancedOpen, setAdvancedOpen] = React.useState(false);
  if (!zoom) return null;
  const followDisabled = isSaving || zoom.followCursor === false;
  const smoothingValue = zoom.cursorSmoothing ?? 0.6;
  const hasCustomSmoothing = typeof zoom.cursorSmoothing === 'number';

  return (
    <div className="cameraFollowPanel" aria-label="Camera follow">
      <p className="eyebrow">Camera follow</p>
      <InspectorSlider
        label="Camera smoothness"
        value={smoothingValue}
        min={0}
        max={2}
        step={0.05}
        disabled={followDisabled}
        onChange={(value) => { void patchZoom({ cursorSmoothing: value }); }}
      />
      <p className="rangeAnchors" aria-hidden="true"><span>Snappy</span><span>Floaty</span></p>
      <button
        type="button"
        className="cameraFollowDisclosure"
        aria-expanded={advancedOpen}
        onClick={() => setAdvancedOpen((v) => !v)}
      >
        {advancedOpen ? 'Hide advanced' : 'Advanced'}
      </button>
      {advancedOpen ? (
        <div className="cameraFollowAdvanced">
          <InspectorToggle
            label="Follow cursor during zoom"
            checked={zoom.followCursor}
            disabled={isSaving}
            onChange={(checked) => { void patchZoom({ followCursor: checked }); }}
          />
          <InspectorSlider
            label="Safe zone"
            value={zoom.followPadding}
            min={0}
            max={0.3}
            step={0.01}
            disabled={followDisabled}
            onChange={(value) => { void patchZoom({ followPadding: value }); }}
          />
          <p className="rangeAnchors" aria-hidden="true"><span>Hold still</span><span>React fast</span></p>
          {hasCustomSmoothing && !followDisabled ? (
            <button
              type="button"
              className="cameraFollowReset"
              onClick={() => { void patchZoom({ cursorSmoothing: undefined }); }}
            >
              Reset to preset
            </button>
          ) : null}
        </div>
      ) : null}
      {saveError ? <p className="error">{saveError}</p> : null}
    </div>
  );
}

function CaptionsPanel({
  project,
  onProjectChange,
}: {
  project: ProjectState;
  onProjectChange: (next: ProjectState, options?: ProjectChangeOptions) => void;
}) {
  const document = project.document as unknown as ProjectDocument;
  const { settings, cues } = getCaptions(document);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [addOpen, setAddOpen] = React.useState(false);
  const [styleOpen, setStyleOpen] = React.useState(false);
  const [translation, setTranslation] = React.useState<{ requestId: string; done: number; total: number } | null>(null);
  const [translateError, setTranslateError] = React.useState<string | null>(null);
  const [translateDone, setTranslateDone] = React.useState<string | null>(null);
  const speechLanguage = 'auto';
  const [speech, setSpeech] = React.useState<{ requestId: string; done: number; total: number } | null>(null);
  const [speechError, setSpeechError] = React.useState<string | null>(null);
  const [speechDone, setSpeechDone] = React.useState<string | null>(null);
  // A translation takes minutes; always build on the project as it is when it finishes.
  const projectRef = React.useRef(project);
  projectRef.current = project;

  async function transcribeSpeech(languageOverride?: string) {
    const speechLanguageNow = languageOverride ?? speechLanguage;
    const startProject = projectRef.current;
    const sectionsNow = selectRecordingEditModel({ document: startProject.document as never }).screenClips
      .map((clip) => ({ sourceIn: clip.sourceIn ?? 0, sourceOut: clip.sourceOut ?? 0 }));
    const sourcePath = startProject.recording?.filePath;
    const speechFps = startProject.recording?.fps ?? 30;
    if (!sourcePath || sectionsNow.length === 0) {
      setSpeechError('There is no recording sound to transcribe in this project.');
      return;
    }
    const requestId = `captions-speech-${Date.now()}`;
    setSpeechError(null);
    setSpeechDone(null);
    setSpeech({ requestId, done: 0, total: 0 });
    const stop = window.roughCut.onCaptionsTranscribeProgress((progress) => {
      if (progress.requestId === requestId) setSpeech({ requestId, done: progress.done, total: progress.total });
    });
    try {
      const result = await window.roughCut.transcribeCaptionSpeech({ requestId, sourcePath, sections: sectionsNow, fps: speechFps, language: speechLanguageNow });
      if ('error' in result) {
        setSpeechError(result.error.code === 'CAPTIONS_CANCELLED' ? null : result.error.message);
        return;
      }
      const latest = projectRef.current.document as unknown as ProjectDocument;
      const next = withCaptionSettings(withTranscribedSpeech(latest, result.words, { fps: speechFps, language: result.language }), { enabled: true });
      await persist(next);
      const spokenLabel = CAPTION_LANGUAGES.find((item) => item.code === result.language)?.label ?? result.language;
      setSpeechDone(`Done: heard ${spokenLabel}, ${getCaptions(next).cues.length} lines. Edit any wrong word on the Captions lane.`);
    } catch (err) {
      setSpeechError(err instanceof Error ? err.message : 'The transcription did not finish.');
    } finally {
      stop();
      setSpeech(null);
    }
  }

  async function generateTranslation(targetLanguage: string, targetLabel: string) {
    setTranslateDone(null);
    // Captions already spoken in this language need no translation: just keep them as that language's set.
    const spoken = (projectRef.current.document as unknown as { captions?: { speechLanguage?: string | null } }).captions?.speechLanguage;
    if (spoken === targetLanguage) {
      const latestDoc = projectRef.current.document as unknown as ProjectDocument;
      const keep = addCaptionTrack(latestDoc, { id: targetLanguage, label: targetLabel, language: targetLanguage, cues: getOriginalCaptionCues(latestDoc) });
      await persist(withCaptionSettings(keep, { enabled: true }));
      setTranslateDone(`${targetLabel} is what you speak, so these captions are already ${targetLabel}. They are ready and showing.`);
      return;
    }
    const startDocument = projectRef.current.document as unknown as ProjectDocument;
    const sourceSections = selectRecordingEditModel({ document: startDocument as never }).screenClips;
    // Only lines in footage that is still on the timeline are worth translating.
    const lines = getOriginalCaptionCues(startDocument).filter((cue) => cue.text.trim()
      && sourceSections.some((item) => cue.endFrame > item.sourceIn && cue.startFrame < item.sourceOut));
    if (lines.length === 0) {
      setTranslateError('There is no speech text to translate yet. Add a subtitle on the Captions lane, or record with a microphone.');
      return;
    }
    const requestId = `captions-${Date.now()}`;
    setTranslateError(null);
    setTranslation({ requestId, done: 0, total: lines.length });
    const stop = window.roughCut.onCaptionsTranslateProgress((progress) => {
      if (progress.requestId === requestId) setTranslation({ requestId, done: progress.done, total: progress.total });
    });
    try {
      const result = await window.roughCut.translateCaptions({ requestId, lines: lines.map((cue) => ({ id: cue.id, text: cue.text })), targetLanguage });
      if ('error' in result) {
        setTranslateError(result.error.code === 'CAPTIONS_CANCELLED' ? null : result.error.message);
        return;
      }
      const translated = new Map(result.lines.map((line) => [line.id, line.text]));
      const latest = projectRef.current.document as unknown as ProjectDocument;
      const withTrack = addCaptionTrack(latest, {
        id: targetLanguage,
        label: targetLabel,
        language: targetLanguage,
        cues: lines.map((cue) => ({ ...cue, text: translated.get(cue.id) ?? '' })),
      });
      await persist(withCaptionSettings(withTrack, { enabled: true }));
      setTranslateDone(`${targetLabel} captions are ready and showing now. Use the language buttons above to switch.`);
    } catch (err) {
      setTranslateError(err instanceof Error ? err.message : 'The translation did not finish.');
    } finally {
      stop();
      setTranslation(null);
    }
  }

  async function persist(nextDocument: unknown) {
    const previous = projectRef.current;
    const optimistic = { ...previous, document: nextDocument as ProjectState['document'] };
    setSaveError(null);
    setIsSaving(true);
    onProjectChange(optimistic, { history: true, previous });
    try {
      const saved = await saveProjectGuarded({ path: previous.path, document: optimistic.document });
      onProjectChange(saved);
    } catch (err) {
      onProjectChange(previous);
      setSaveError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setIsSaving(false);
    }
  }

  const hasTranscript = cues.length > 0;
  const { tracks, activeTrack } = getCaptions(document);
  const { selectedId, select } = React.useContext(CaptionSelectionContext);
  // Only lines in footage that is still on the timeline, listed by their time on the timeline.
  const captionFps = Math.max(1, project.recording?.fps ?? 30);
  const sections = selectRecordingEditModel({ document: document as never }).screenClips;
  const placedCues = cues.flatMap((cue) => {
    const section = sections.find((item) => cue.endFrame > item.sourceIn && cue.startFrame < item.sourceOut);
    if (!section) return [];
    return [{ cue, timelineSec: ((section.timelineIn ?? 0) + Math.max(0, cue.startFrame - section.sourceIn)) / captionFps }];
  }).sort((a, b) => a.timelineSec - b.timelineSec);
  const busy = speech !== null || translation !== null;
  const activeLabel = tracks.find((track) => track.id === activeTrack)?.label ?? 'Spoken';
  const spokenLanguage = (document as unknown as { captions?: { speechLanguage?: string | null } }).captions?.speechLanguage ?? null;
  const spokenLabel = CAPTION_LANGUAGES.find((item) => item.code === spokenLanguage)?.label ?? null;
  const missingLanguages = CAPTION_LANGUAGES.filter((language) => !tracks.some((track) => track.id === language.code) && language.code !== spokenLanguage);
  const styleSummary = `${settings.position === 'bottom' ? 'Bottom' : settings.position === 'center' ? 'Middle' : 'Top'} · Size ${settings.sizePct} · Box ${Math.round(settings.boxOpacity * 100)}%`;
  const progress = speech
    ? { label: speech.total > 0 ? `Listening… ${speech.done} of ${speech.total}s` : 'Listening…', ratio: speech.total > 0 ? speech.done / speech.total : 0.08, id: speech.requestId }
    : translation
      ? { label: `Writing captions… ${translation.done} of ${translation.total}`, ratio: translation.total > 0 ? translation.done / translation.total : 0.08, id: translation.requestId }
      : null;
  const message = speechError ?? translateError ?? saveError ?? speechDone ?? translateDone;
  const messageIsError = Boolean(speechError ?? translateError ?? saveError);

  return (
    <div className="capPanel" aria-label="Captions" data-ui-region="captions-panel">
      <header className="capHead">
        <h2>Captions</h2>
        <button
          type="button"
          role="switch"
          aria-checked={settings.enabled}
          className={`capSwitch${settings.enabled ? ' on' : ''}`}
          disabled={isSaving}
          onClick={() => { void persist(withCaptionSettings(document, { enabled: !settings.enabled })); }}
        >
          <span>Shown</span><i aria-hidden="true" />
        </button>
      </header>

      {!hasTranscript && tracks.length === 1 ? (
        <div className="capEmpty">
          <p>No captions yet.</p>
          <button type="button" className="primary" disabled={busy || isSaving} onClick={() => { void transcribeSpeech('auto'); }}>
            Write captions from my speech
          </button>
          {progress ? <div className="capProgress" role="status"><span>{progress.label}</span><div className="capBar"><b style={{ width: `${Math.round(progress.ratio * 100)}%` }} /></div></div> : null}
          {message ? <p className={messageIsError ? 'capMessage error' : 'capMessage'}>{message}</p> : null}
        </div>
      ) : (
        <>
          <div className="capTabsWrap">
            <div className="capTabs" role="tablist" aria-label="Language shown">
              {tracks.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTrack === track.id}
                  disabled={busy || isSaving}
                  onClick={() => { setAddOpen(false); void persist(withCaptionSettings(setActiveCaptionTrack(document, track.id), { enabled: true })); }}
                >
                  {track.id === 'original' ? 'Spoken' : track.label}
                </button>
              ))}
              <button type="button" className="capAdd" aria-label="Add a language" aria-expanded={addOpen} disabled={busy} onClick={() => setAddOpen((open) => !open)}>+</button>
            </div>
            {addOpen ? (
              <div className="capMenu" role="menu" onMouseLeave={() => setAddOpen(false)}>
                <p className="capMenuLabel">Add captions in</p>
                {missingLanguages.map((language) => (
                  <button key={language.code} type="button" role="menuitem" onClick={() => { setAddOpen(false); void generateTranslation(language.code, language.label); }}>
                    {language.label}<small>translate</small>
                  </button>
                ))}
                <hr />
                <button type="button" role="menuitem" onClick={() => { setAddOpen(false); void transcribeSpeech('auto'); }}>Listen to my speech again<small>replaces Spoken</small></button>
                <button type="button" role="menuitem" onClick={() => { setAddOpen(false); void transcribeSpeech('en'); }}>…as English speech</button>
                <button type="button" role="menuitem" onClick={() => { setAddOpen(false); void transcribeSpeech('he'); }}>…as Hebrew speech</button>
              </div>
            ) : null}
          </div>

          <div className="capSource">
            <span>
              {activeTrack === 'original' || activeTrack === spokenLanguage ? `From your speech${spokenLabel ? ` (${spokenLabel})` : ''}` : `Translated from ${spokenLabel ?? 'the speech'}`}
              {' · '}<b>{placedCues.length} lines</b>
            </span>
            {progress ? null : activeTrack === 'original' ? (
              <button type="button" className="capLink" disabled={busy || isSaving} onClick={() => { void transcribeSpeech(spokenLanguage ?? 'auto'); }}>Listen again</button>
            ) : (
              <button type="button" className="capLink" disabled={busy || isSaving} onClick={() => { void generateTranslation(activeTrack, activeLabel); }}>Redo</button>
            )}
          </div>

          {progress ? (
            <div className="capProgress" role="status">
              <span>{progress.label}</span>
              <div className="capBar"><b style={{ width: `${Math.round(progress.ratio * 100)}%` }} /></div>
              <button type="button" className="capLink" onClick={() => { void window.roughCut.cancelCaptionsTranslation(progress.id); }}>Cancel</button>
            </div>
          ) : null}
          {message && !progress ? <p className={messageIsError ? 'capMessage error' : 'capMessage'} role="status">{message}</p> : null}

          <ol className="capList" aria-label="Caption lines">
            {placedCues.map(({ cue, timelineSec }) => (
              <li key={`${cue.id}:${cue.text}`} className={selectedId === cue.id ? 'on' : undefined}>
                <time>{formatClock(timelineSec)}</time>
                <input
                  type="text"
                  dir={captionTextDirection(cue.text)}
                  defaultValue={cue.text}
                  placeholder="Empty line"
                  aria-label={`Caption at ${formatClock(timelineSec)}`}
                  onFocus={() => select(cue.id)}
                  onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); if (event.key === 'Escape') { event.currentTarget.value = cue.text; event.currentTarget.blur(); } }}
                  onBlur={(event) => {
                    const text = event.currentTarget.value;
                    if (text !== cue.text) void persist(withCaptionEdit(document, cue.id, text));
                  }}
                />
              </li>
            ))}
            {placedCues.length === 0 ? <li className="capNone">No lines in the part of the video you kept. Click the Captions row on the timeline to add one.</li> : null}
          </ol>
        </>
      )}

      <div className="capStyle">
        <button type="button" className="capDisclose" aria-expanded={styleOpen} onClick={() => setStyleOpen((open) => !open)}>
          <span>Style</span><i>{styleOpen ? '⌄' : `${styleSummary} ›`}</i>
        </button>
        {styleOpen ? (
          <div className="capStyleBody">
            <div className="capField">
              <span>Position</span>
              <div className="capSeg" role="group" aria-label="Caption position">
                {CAPTION_POSITIONS.map((position) => (
                  <button key={position} type="button" aria-pressed={settings.position === position} disabled={isSaving} onClick={() => { void persist(withCaptionSettings(document, { position: position as 'bottom' | 'center' | 'top' })); }}>
                    {position === 'bottom' ? 'Bottom' : position === 'center' ? 'Middle' : 'Top'}
                  </button>
                ))}
              </div>
            </div>
            <InspectorSlider label="Size" value={settings.sizePct} min={3} max={9} step={0.5} disabled={isSaving} onChange={(value) => { void persist(withCaptionSettings(document, { sizePct: value })); }} />
            <InspectorSlider label="Box" value={settings.boxOpacity} min={0} max={1} step={0.05} disabled={isSaving} onChange={(value) => { void persist(withCaptionSettings(document, { boxOpacity: value })); }} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ExportPresetDetails({ mode, exportScope, aspectRatio }: { mode: ExportMode; exportScope: ExportScope; aspectRatio?: ProjectAspectRatio }) {
  // A short key/value summary of what the last-used export produces; no prose in the pop-over.
  const rangeLabel = exportScope === 'used-content' ? 'Used parts' : 'Whole timeline';
  const activeRatio = aspectRatio ?? 'auto';
  const look = mode === 'raw' ? 'Raw' : mode === 'experimental-headless' ? 'Experimental' : 'Styled';
  return (
    <dl className="exportPresetDetails exportSummary" data-export-summary={mode}>
      <dt>Look</dt>
      <dd>{look}</dd>
      <dt>Size</dt>
      <dd>{mode === 'raw' ? 'Original' : <span className="exportPresetChip" data-active-aspect-ratio={activeRatio}>{PROJECT_ASPECT_RATIO_LABELS[activeRatio]}</span>}</dd>
      <dt>Range</dt>
      <dd>{rangeLabel}</dd>
    </dl>
  );
}

export function LegacyVideoPreview({
  project,
  seekTimeSec,
  trimStartSec = 0,
  trimEndSec,
  cutRanges = [],
  onCurrentTimeChange,
  onCameraFrameChange,
  onScreenFrameChange,
  onSourceMediaDurationChange,
}: {
  project: ProjectState;
  seekTimeSec?: number;
  trimStartSec?: number;
  trimEndSec?: number;
  cutRanges?: CutRange[];
  onCurrentTimeChange?: (sec: number) => void;
  onCameraFrameChange?: (frame: { x: number; y: number; w: number; h: number } | null) => void;
  onScreenFrameChange?: (frame: { x: number; y: number; w: number; h: number } | null) => void;
  onSourceMediaDurationChange?: (sec: number | null) => void;
}) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const cameraVideoRef = React.useRef<HTMLVideoElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const backgroundImageRef = React.useRef<HTMLImageElement | null>(null);
  const pendingSeekRef = React.useRef<number | null>(null);
  const seekingRef = React.useRef(false);
  const seekInFlightRef = React.useRef<Promise<void> | null>(null);
  const resolveSeekRef = React.useRef<(() => void) | null>(null);
  const previewInteractionDirtyRef = React.useRef(false);
  // Active drag state for the camera PiP. cameraDragRef holds the in-flight
  // normalized rect so the tick can render it before we persist on pointer-up.
  // cameraRectRef caches the most recent canvas-pixel camera rect from tick so
  // pointer handlers can hit-test without recomputing the resolveFrame inputs.
  const cameraDragRef = React.useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const cameraRectRef = React.useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const cameraDragOriginRef = React.useRef<PreviewDragOrigin | null>(null);
  const screenDragRef = React.useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const screenRectRef = React.useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const screenDragOriginRef = React.useRef<PreviewDragOrigin | null>(null);
  const [isDraggingCamera, setIsDraggingCamera] = React.useState(false);
  const [isDraggingScreen, setIsDraggingScreen] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [sourceMediaDuration, setSourceMediaDuration] = React.useState<number | null>(null);
  const [cameraMediaDuration, setCameraMediaDuration] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const src = project.mediaUrl ?? '';
  const cameraSrc = project.cameraMediaUrl ?? '';
  const sourceWidth = project.recording?.width ?? 1920;
  const sourceHeight = project.recording?.height ?? 1080;
  const fps = project.recording?.fps ?? 30;
  const cameraSourceInFrames = (project.recording?.camera as { sourceInFrames?: number } | null | undefined)?.sourceInFrames ?? 0;
  const cameraSourceOffsetSec = Math.max(0, cameraSourceInFrames / fps);
  const aspectRatio = project.document.settings?.aspectRatio ?? 'auto';
  const canvasResolution = getStyledCanvasResolution({ aspectRatio, sourceWidth, sourceHeight });
  const background = getPrimaryRecordingAsset(project.document)?.presentation?.background ?? DEFAULT_RECORDING_BACKGROUND;
  const metadataSourceDurationSec = Math.max(0.1, (project.recording?.duration ?? 1) / fps);
  const cameraTimelineDurationSec = Number.isFinite(cameraMediaDuration) && cameraMediaDuration !== null && cameraMediaDuration > cameraSourceOffsetSec
    ? Math.max(0.1, cameraMediaDuration - cameraSourceOffsetSec - 1 / fps)
    : null;
  const sourceDurationSec = Math.max(0.1, Math.min(metadataSourceDurationSec, sourceMediaDuration ?? metadataSourceDurationSec, cameraTimelineDurationSec ?? metadataSourceDurationSec));
  const effectiveTrimEndSec = Math.min(trimEndSec ?? sourceDurationSec, sourceDurationSec);
  const trimDurationFrames = Math.max(1, Math.round((effectiveTrimEndSec - trimStartSec) * fps));
  const visibleDuration = Math.max(0.1, visibleDurationFrames(cutRanges, trimDurationFrames) / fps);

  function visibleTimeToSourceTime(visibleTimeSec: number) {
    const visibleFrame = Math.round(Math.max(0, visibleTimeSec) * fps);
    return trimStartSec + visibleFrameToSourceFrame(cutRanges, visibleFrame, trimDurationFrames) / fps;
  }

  function syncCameraTime(sourceTimeSec: number) {
    const cameraVideo = cameraVideoRef.current;
    if (!cameraVideo) return;
    cameraVideo.currentTime = clampedCameraTime(sourceTimeSec, cameraSourceOffsetSec, cameraVideo.duration, fps);
  }

  function sourceTimeToVisibleTime(sourceTimeSec: number) {
    const relativeFrame = Math.max(0, Math.round((sourceTimeSec - trimStartSec) * fps));
    let removed = 0;
    for (const range of cutRanges) {
      if (relativeFrame <= range.startFrame) continue;
      removed += Math.min(relativeFrame, range.endFrame) - range.startFrame;
    }
    return Math.max(0, (relativeFrame - removed) / fps);
  }

  function cutEndForSourceTime(sourceTimeSec: number) {
    const relativeFrame = Math.round((sourceTimeSec - trimStartSec) * fps);
    const active = cutRanges.find((range) => relativeFrame >= range.startFrame && relativeFrame < range.endFrame);
    return active ? trimStartSec + active.endFrame / fps : null;
  }

  React.useEffect(() => {
    setSourceMediaDuration(null);
    setCameraMediaDuration(null);
    setCurrentTime(0);
    setIsPlaying(false);
    setError(null);
    pendingSeekRef.current = null;
    seekingRef.current = false;
  }, [src]);

  React.useEffect(() => {
    onSourceMediaDurationChange?.(sourceDurationSec);
  }, [sourceDurationSec, onSourceMediaDurationChange]);

  React.useEffect(() => {
    if (!background.bgImage) {
      backgroundImageRef.current = null;
      return undefined;
    }
    const image = new Image();
    image.src = background.bgImage;
    image.onload = () => {
      backgroundImageRef.current = image;
    };
    image.onerror = () => {
      backgroundImageRef.current = null;
    };
    return () => {
      if (backgroundImageRef.current === image) backgroundImageRef.current = null;
    };
  }, [background.bgImage]);

  React.useEffect(() => {
    if (!Number.isFinite(seekTimeSec)) return;
    pendingSeekRef.current = seekTimeSec ?? 0;
    if (!seekingRef.current) flushPendingExternalSeek();
  }, [seekTimeSec, cameraSourceOffsetSec]);

  function flushPendingExternalSeek(): Promise<void> {
    const video = videoRef.current;
    if (!video) return Promise.resolve();
    const requestedTime = pendingSeekRef.current;
    if (requestedTime === null) {
      seekingRef.current = false;
      return seekInFlightRef.current ?? Promise.resolve();
    }
    const maxTime = video.duration || requestedTime;
    const nextTime = Math.max(trimStartSec, Math.min(visibleTimeToSourceTime(requestedTime), Math.min(effectiveTrimEndSec, maxTime)));
    pendingSeekRef.current = null;
    if (Math.abs(video.currentTime - nextTime) < 0.05) {
      seekingRef.current = false;
      return Promise.resolve();
    }
    seekingRef.current = true;
    if (!seekInFlightRef.current) {
      seekInFlightRef.current = new Promise<void>((resolve) => {
        resolveSeekRef.current = resolve;
      });
    }
    video.currentTime = nextTime;
    syncCameraTime(nextTime);
    const nextVisibleTime = sourceTimeToVisibleTime(nextTime);
    setCurrentTime(nextVisibleTime);
    onCurrentTimeChange?.(nextVisibleTime);
    return seekInFlightRef.current;
  }

  function handleSeekSettled() {
    if (pendingSeekRef.current !== null) {
      seekingRef.current = false;
      flushPendingExternalSeek();
      return;
    }
    seekingRef.current = false;
    resolveSeekRef.current?.();
    resolveSeekRef.current = null;
    seekInFlightRef.current = null;
  }

  // Per-frame canvas render loop: drawImage video + zoom transform + cursor.
  React.useEffect(() => {
    const video = videoRef.current;
    const cameraVideo = cameraVideoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const canvasWidth = canvasResolution.width;
    const canvasHeight = canvasResolution.height;
    if (canvas.width !== canvasWidth) canvas.width = canvasWidth;
    if (canvas.height !== canvasHeight) canvas.height = canvasHeight;
    const screenPadding = Math.max(0, Math.min(background.bgPadding, Math.min(canvasWidth, canvasHeight) / 2 - 2));
    const maxVideoWidth = canvasWidth - screenPadding * 2;
    const maxVideoHeight = canvasHeight - screenPadding * 2;
    const screenScale = Math.min(maxVideoWidth / sourceWidth, maxVideoHeight / sourceHeight);
    const defaultScreenWidth = sourceWidth * screenScale;
    const defaultScreenHeight = sourceHeight * screenScale;
    const defaultScreenX = (canvasWidth - defaultScreenWidth) / 2;
    const defaultScreenY = (canvasHeight - defaultScreenHeight) / 2;

    let rafId = 0;
    // Frame dedup: track the last frame number drawn so we skip RAF ticks where
    // the video hasn't advanced to a new frame yet. At 30fps source on a 60fps RAF
    // loop this halves canvas draw work without changing visual output.
    let lastDrawnFrame = -1;
    const document = project.document as unknown as ProjectDocument;
    const cursorEvents =
      ((document.assets?.[0] as { metadata?: { cursorEvents?: ReadonlyArray<{ frame: number; x: number; y: number; type?: string }> } } | undefined)?.metadata?.cursorEvents) ?? [];
    const recordingAssetId = (document.assets?.[0] as { id?: string } | undefined)?.id ?? null;
    // Wrap cursorAtFrame to satisfy resolveFrame's getCursorPosition contract:
    // returns normalized [0, 1] coordinates for the active recording asset,
    // null otherwise. The engine uses this to pan the focal point during
    // auto-marker holds (manual markers stay at their static focal).
    const getCursorPositionForFrame = (assetId: string, frame: number) => {
      if (!recordingAssetId || assetId !== recordingAssetId) return null;
      const sourcePoint = cursorAtFrame(cursorEvents, frame);
      if (!sourcePoint) return null;
      return {
        x: sourcePoint.x / sourceWidth,
        y: sourcePoint.y / sourceHeight,
      };
    };

    const fillBackground = () => {
      const [backgroundStart, backgroundEnd] = getRecordingBackgroundColors(background);
      const gradient = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
      gradient.addColorStop(0, backgroundStart);
      gradient.addColorStop(1, backgroundEnd);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    };

    function tick() {
      if (!video || !canvas || !ctx) return;
      if (video.seeking || seekingRef.current || video.readyState < 2) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      // Also wait for the camera video to settle from a seek, otherwise
      // the screen renders with the new frame while the camera draw block
      // skips (it requires readyState >= 2) and the camera PiP appears to
      // disappear and reappear every time the user scrubs the timeline.
      // Reported by user 2026-05-10. Bypass when camera presentation is
      // hidden or the source isn't loaded so we don't stall the screen
      // draw on a permanently-empty camera.
      if (cameraVideo && cameraSrc && cameraVideo.seeking && cameraCoversSourceTime(video.currentTime, cameraSourceOffsetSec, cameraVideo.duration, fps)) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      // Skip draw when the video hasn't advanced to a new frame since last tick.
      // Math.round(currentTime * fps) is discrete (0, 1, 2 …), so at 30fps it holds
      // the same value for ~2 consecutive 60fps RAF ticks before incrementing.
      const currentFrame = Math.max(0, Math.round(video.currentTime * fps));
      if (currentFrame === lastDrawnFrame && !previewInteractionDirtyRef.current) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      previewInteractionDirtyRef.current = false;
      lastDrawnFrame = currentFrame;
      (window as unknown as Record<string, number>).__roughCutCanvasDrawCount =
        ((window as unknown as Record<string, number>).__roughCutCanvasDrawCount ?? 0) + 1;
      if (Number.isFinite(effectiveTrimEndSec) && video.currentTime > effectiveTrimEndSec + 0.02) {
        video.pause();
        video.currentTime = effectiveTrimEndSec;
        const clampedVisibleTime = Math.max(0, effectiveTrimEndSec - trimStartSec);
        setCurrentTime(clampedVisibleTime);
        onCurrentTimeChange?.(clampedVisibleTime);
      }
      const cutEnd = cutEndForSourceTime(video.currentTime);
      if (cutEnd !== null) {
        video.currentTime = cutEnd;
        syncCameraTime(cutEnd);
        lastDrawnFrame = -1;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const renderFrame = Math.max(0, video.currentTime * fps);
      const resolvePreviewFrame = (frameNumber: number) => resolveFrame(document, frameNumber, {
        getCursorPosition: getCursorPositionForFrame,
      });
      let frame;
      try {
        frame = resolvePreviewFrame(renderFrame);
      } catch {
        // Fall back to identity when resolveFrame can't process the document
        // (e.g. partial state during initial load).
        frame = { cameraTransform: { scale: 1, offsetX: 0, offsetY: 0 } };
      }
      let previousMotionFrame = null;
      let nextMotionFrame = null;
      try {
        previousMotionFrame = resolvePreviewFrame(Math.max(0, renderFrame - 1));
        nextMotionFrame = resolvePreviewFrame(renderFrame + 1);
      } catch {
        previousMotionFrame = null;
        nextMotionFrame = null;
      }
      const zoomMotionBlurPx = resolveZoomMotionBlurPx({
        previous: previousMotionFrame?.cameraTransform,
        current: frame.cameraTransform ?? { scale: 1, offsetX: 0, offsetY: 0 },
        next: nextMotionFrame?.cameraTransform,
        sourceWidth,
        sourceHeight,
        reducedMotion: !video.paused || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
      });
      const dragScreenRect = screenDragRef.current;
      const resolvedScreenFrame = dragScreenRect
        ? { x: dragScreenRect.x * canvasWidth, y: dragScreenRect.y * canvasHeight, w: dragScreenRect.w * canvasWidth, h: dragScreenRect.h * canvasHeight }
        : resolveScreenFrame(frame.screenFrame, defaultScreenX, defaultScreenY, defaultScreenWidth, defaultScreenHeight, canvasWidth, canvasHeight);
      const screenSource = resolveScreenSourceViewport(sourceWidth, sourceHeight, frame.screenCrop);
      const screenDrawScale = Math.min(resolvedScreenFrame.w / screenSource.w, resolvedScreenFrame.h / screenSource.h);
      const screenWidth = screenSource.w * screenDrawScale;
      const screenHeight = screenSource.h * screenDrawScale;
      const screenX = resolvedScreenFrame.x + (resolvedScreenFrame.w - screenWidth) / 2;
      const screenY = resolvedScreenFrame.y + (resolvedScreenFrame.h - screenHeight) / 2;
      const screenRadius = Math.max(0, Math.min(background.bgCornerRadius, Math.min(screenWidth, screenHeight) / 2));
      screenRectRef.current = { x: screenX, y: screenY, w: screenWidth, h: screenHeight };
      const backgroundImage = backgroundImageRef.current;
      if (backgroundImage?.complete && backgroundImage.naturalWidth > 0 && backgroundImage.naturalHeight > 0) {
        fillBackground();
        ctx.drawImage(backgroundImage, 0, 0, canvasWidth, canvasHeight);
      } else {
        fillBackground();
      }
      if (background.bgShadowEnabled && background.bgShadowOpacity > 0 && background.bgShadowBlur > 0) {
        ctx.save();
        const shadowBlur = Math.max(0, background.bgShadowBlur);
        const shadowOpacity = Math.min(0.8, Math.max(0, background.bgShadowOpacity));
        const shadowOffsetY = Math.max(0, background.bgShadowOffsetY ?? DEFAULT_RECORDING_BACKGROUND.bgShadowOffsetY ?? 34);
        const shadowOffsetX = background.bgShadowOffsetX ?? 0;
        ctx.shadowColor = `rgba(0, 0, 0, ${shadowOpacity})`;
        ctx.shadowBlur = shadowBlur;
        ctx.shadowOffsetY = shadowOffsetY;
        ctx.shadowOffsetX = shadowOffsetX;
        ctx.fillStyle = '#000';
        addRoundedRect(ctx, screenX, screenY, screenWidth, screenHeight, screenRadius);
        ctx.fill();
        ctx.restore();
      }
      if (background.bgInset > 0) {
        ctx.save();
        ctx.lineWidth = background.bgInset;
        ctx.strokeStyle = background.bgInsetColor || 'rgba(255, 255, 255, 0.22)';
        addRoundedRect(ctx, screenX, screenY, screenWidth, screenHeight, screenRadius);
        ctx.stroke();
        ctx.restore();
      }
      if (onScreenFrameChange) drawEditorFrameControls(ctx, screenRectRef.current, '#38bdf8');
      ctx.save();
      addRoundedRect(ctx, screenX, screenY, screenWidth, screenHeight, screenRadius);
      ctx.clip();
      drawZoomMotionSource(ctx, video, {
        screenX,
        screenY,
        screenDrawScale,
        screenSource,
        sourceWidth,
        sourceHeight,
        transform: frame.cameraTransform ?? { scale: 1, offsetX: 0, offsetY: 0 },
        blurPx: zoomMotionBlurPx,
        sharpZoom: video.paused,
      });
      ctx.save();
      applyScreenSourceTransform(ctx, {
        screenX,
        screenY,
        screenDrawScale,
        screenSource,
        transform: frame.cameraTransform ?? { scale: 1, offsetX: 0, offsetY: 0 },
      });
      const resolvedCursor = frame.cursor;
      drawClickEmphasis(ctx, cursorEvents, renderFrame, resolvedCursor?.clickEffect ?? 'ring');
      const cursorPos = cursorAtFrame(cursorEvents, renderFrame);
      if (cursorPos && resolvedCursor?.visible !== false) {
        drawCursorPath(ctx, cursorPos.x, cursorPos.y, {
          style: resolvedCursor?.style ?? 'default',
          sizePercent: resolvedCursor?.sizePercent ?? 100,
        });
      }
      ctx.restore();
      ctx.restore();
      const cameraHasFrame = Boolean(
        cameraVideo &&
        cameraSrc &&
        cameraVideo.readyState >= 2 &&
        frame.cameraPresentation?.visible !== false &&
        cameraCoversSourceTime(video.currentTime, cameraSourceOffsetSec, cameraVideo.duration, fps),
      );
      if (cameraHasFrame && cameraVideo) {
        const expectedCameraTime = clampedCameraTime(video.currentTime, cameraSourceOffsetSec, cameraVideo.duration, fps);
        if (Math.abs(cameraVideo.currentTime - expectedCameraTime) > Math.max(0.12, 2 / fps)) {
          cameraVideo.currentTime = expectedCameraTime;
          lastDrawnFrame = -1;
          rafId = window.requestAnimationFrame(tick);
          return;
        }
        const dragRect = cameraDragRef.current;
        const cameraFrame = constrainCameraShapeFrame(dragRect
          ? { x: dragRect.x * canvasWidth, y: dragRect.y * canvasHeight, w: dragRect.w * canvasWidth, h: dragRect.h * canvasHeight }
          : resolveCameraFrame(frame.cameraFrame, frame.cameraPresentation, canvasWidth, canvasHeight), frame.cameraPresentation, canvasWidth, canvasHeight);
        cameraRectRef.current = cameraFrame;
        (window as unknown as Record<string, boolean>).__roughCutCameraFramePresent = true;
        const cameraRadius = resolveCameraRadius(frame.cameraPresentation, cameraFrame);
        ctx.save();
        if (frame.cameraPresentation?.shadowEnabled !== false) {
          ctx.shadowColor = `rgba(0, 0, 0, ${frame.cameraPresentation?.shadowOpacity ?? 0.45})`;
          ctx.shadowBlur = frame.cameraPresentation?.shadowBlur ?? 24;
          ctx.shadowOffsetY = 8;
        }
        addCameraShapePath(ctx, cameraFrame, frame.cameraPresentation, cameraRadius);
        ctx.clip();
        const cameraSource = resolveCameraSourceRect(
          cameraVideo.videoWidth,
          cameraVideo.videoHeight,
          cameraFrame.w,
          cameraFrame.h,
          frame.cameraCrop,
        );
        if (cameraSource) {
          ctx.drawImage(
            cameraVideo,
            cameraSource.sx,
            cameraSource.sy,
            cameraSource.sw,
            cameraSource.sh,
            cameraFrame.x,
            cameraFrame.y,
            cameraFrame.w,
            cameraFrame.h,
          );
        }
        ctx.restore();
        if (onCameraFrameChange) drawEditorFrameControls(ctx, cameraFrame, '#f59e0b', frame.cameraPresentation);
      } else {
        cameraRectRef.current = null;
        (window as unknown as Record<string, boolean>).__roughCutCameraFramePresent = false;
      }
      rafId = window.requestAnimationFrame(tick);
    }
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [project, sourceWidth, sourceHeight, fps, canvasResolution.width, canvasResolution.height, background, cameraSrc, cameraSourceOffsetSec, trimStartSec, effectiveTrimEndSec, cutRanges, onCurrentTimeChange]);

  React.useEffect(() => {
    const cameraVideo = cameraVideoRef.current;
    if (!cameraVideo || !cameraSrc) return undefined;
    const syncCameraStart = () => {
      syncCameraTime(0);
    };
    cameraVideo.addEventListener('loadedmetadata', syncCameraStart);
    if (cameraVideo.readyState >= 1) syncCameraStart();
    return () => cameraVideo.removeEventListener('loadedmetadata', syncCameraStart);
  }, [cameraSrc, cameraSourceOffsetSec]);

  async function togglePlayback() {
    const video = videoRef.current;
    const cameraVideo = cameraVideoRef.current;
    if (!video) return;

    if (video.paused) {
      try {
        if (pendingSeekRef.current !== null || seekingRef.current) {
          await (seekInFlightRef.current ?? flushPendingExternalSeek());
        }
        const atEnd = video.ended || sourceTimeToVisibleTime(video.currentTime) >= visibleDuration - 1 / fps;
        if (atEnd) {
          const startTime = visibleTimeToSourceTime(0);
          video.currentTime = startTime;
          syncCameraTime(startTime);
          setCurrentTime(0);
          onCurrentTimeChange?.(0);
        } else if (cameraVideo) {
          syncCameraTime(video.currentTime);
        }
        await video.play();
        await cameraVideo?.play().catch(() => undefined);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Video playback failed.');
      }
      return;
    }

    video.pause();
    cameraVideo?.pause();
  }

  async function playAtRate(rate: number) {
    const video = videoRef.current;
    const cameraVideo = cameraVideoRef.current;
    if (!video) return;
    video.playbackRate = rate;
    if (cameraVideo) cameraVideo.playbackRate = rate;
    if (video.paused) await togglePlayback();
  }

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || isEditableShortcutTarget(event.target)) return;
      if (event.code === 'Space') {
        event.preventDefault();
        void togglePlayback();
        return;
      }
      const video = videoRef.current;
      if (!video) return;
      if (shortcutLetter(event) === 'k') {
        event.preventDefault();
        video.pause();
        cameraVideoRef.current?.pause();
      } else if (shortcutLetter(event) === 'l') {
        event.preventDefault();
        void playAtRate(Math.min(4, video.playbackRate >= 1 ? video.playbackRate + 0.5 : 1));
      } else if (shortcutLetter(event) === 'j') {
        event.preventDefault();
        void playAtRate(Math.max(0.25, video.playbackRate - 0.5));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visibleDuration, fps, trimStartSec, cutRanges, onCurrentTimeChange]);

  return (
    <div className="videoPreview styledPreview">
      <video
        ref={videoRef}
        src={src}
        preload="auto"
        className="hiddenSource"
        onLoadedMetadata={(event) => {
          setSourceMediaDuration(event.currentTarget.duration);
          if (trimStartSec > 0) event.currentTarget.currentTime = trimStartSec;
          setError(null);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onSeeked={handleSeekSettled}
        onError={(event) => setError(videoErrorMessage(event.currentTarget))}
        onTimeUpdate={(event) => {
          const next = event.currentTarget.currentTime;
          const cutEnd = cutEndForSourceTime(next);
          if (cutEnd !== null) {
            event.currentTarget.currentTime = cutEnd;
            return;
          }
          const visibleTime = sourceTimeToVisibleTime(next);
          setCurrentTime(Math.min(visibleTime, visibleDuration));
          onCurrentTimeChange?.(Math.min(visibleTime, visibleDuration));
        }}
      />
      {cameraSrc ? <video ref={cameraVideoRef} src={cameraSrc} preload="auto" className="hiddenSource" muted onLoadedMetadata={(event) => setCameraMediaDuration(event.currentTarget.duration)} /> : null}
      <canvas
        ref={canvasRef}
        className={`styledPreviewCanvas${isDraggingCamera ? ' draggingCamera' : ''}${isDraggingScreen ? ' draggingScreen' : ''}`}
        aria-label="Styled preview"
        data-camera-draggable={onCameraFrameChange ? 'true' : 'false'}
        data-screen-draggable={onScreenFrameChange ? 'true' : 'false'}
        style={{ aspectRatio: `${canvasResolution.width} / ${canvasResolution.height}` }}
        onPointerMove={(event) => {
          const canvas = canvasRef.current;
          if (!canvas || (!onCameraFrameChange && !onScreenFrameChange)) return;
          const rect = canvas.getBoundingClientRect();
          const xCanvas = ((event.clientX - rect.left) * canvas.width) / rect.width;
          const yCanvas = ((event.clientY - rect.top) * canvas.height) / rect.height;
          const origin = cameraDragOriginRef.current;
          if (origin && origin.pointerId === event.pointerId) {
            cameraDragRef.current = origin.mode === 'resize'
              ? resizeRectFromPointer(origin, xCanvas, yCanvas, canvas.width, canvas.height)
              : moveRectFromPointer(origin, xCanvas, yCanvas, canvas.width, canvas.height);
            previewInteractionDirtyRef.current = true;
            return;
          }
          const screenOrigin = screenDragOriginRef.current;
          if (screenOrigin && screenOrigin.pointerId === event.pointerId) {
            screenDragRef.current = screenOrigin.mode === 'resize'
              ? resizeRectFromPointer(screenOrigin, xCanvas, yCanvas, canvas.width, canvas.height)
              : moveRectFromPointer(screenOrigin, xCanvas, yCanvas, canvas.width, canvas.height);
            previewInteractionDirtyRef.current = true;
            return;
          }
          const cameraRect = cameraRectRef.current;
          const overCamera = !!onCameraFrameChange && !!cameraRect && xCanvas >= cameraRect.x && xCanvas <= cameraRect.x + cameraRect.w && yCanvas >= cameraRect.y && yCanvas <= cameraRect.y + cameraRect.h;
          const screenRect = screenRectRef.current;
          const overScreen = !!onScreenFrameChange && !!screenRect && xCanvas >= screenRect.x && xCanvas <= screenRect.x + screenRect.w && yCanvas >= screenRect.y && yCanvas <= screenRect.y + screenRect.h;
          const cameraHandle = onCameraFrameChange && cameraRect ? resizeHandleAtPoint(xCanvas, yCanvas, cameraRect) : null;
          const screenHandle = onScreenFrameChange && screenRect ? resizeHandleAtPoint(xCanvas, yCanvas, screenRect) : null;
          (event.currentTarget as HTMLCanvasElement).style.cursor = cameraHandle ? cursorForResizeHandle(cameraHandle) : screenHandle ? cursorForResizeHandle(screenHandle) : overCamera || overScreen ? 'grab' : '';
        }}
        onPointerDown={(event) => {
          const canvas = canvasRef.current;
          if (!canvas || (!onCameraFrameChange && !onScreenFrameChange)) return;
          const rect = canvas.getBoundingClientRect();
          const xCanvas = ((event.clientX - rect.left) * canvas.width) / rect.width;
          const yCanvas = ((event.clientY - rect.top) * canvas.height) / rect.height;
          const cameraRect = cameraRectRef.current;
          const cameraHandle = onCameraFrameChange && cameraRect ? resizeHandleAtPoint(xCanvas, yCanvas, cameraRect) : null;
          const insideCamera = !!onCameraFrameChange && !!cameraRect && xCanvas >= cameraRect.x && xCanvas <= cameraRect.x + cameraRect.w && yCanvas >= cameraRect.y && yCanvas <= cameraRect.y + cameraRect.h;
          if ((insideCamera || cameraHandle) && cameraRect) {
            const mode = cameraHandle ? 'resize' : 'move';
            event.preventDefault();
            (event.currentTarget as HTMLCanvasElement).setPointerCapture(event.pointerId);
            cameraDragOriginRef.current = {
              pointerId: event.pointerId,
              mode,
              handle: cameraHandle ?? undefined,
              offsetX: xCanvas - cameraRect.x,
              offsetY: yCanvas - cameraRect.y,
              startX: cameraRect.x,
              startY: cameraRect.y,
              width: cameraRect.w,
              height: cameraRect.h,
              aspect: Math.max(0.01, cameraRect.w / Math.max(1, cameraRect.h)),
            };
            cameraDragRef.current = {
              x: cameraRect.x / canvas.width,
              y: cameraRect.y / canvas.height,
              w: cameraRect.w / canvas.width,
              h: cameraRect.h / canvas.height,
            };
            setIsDraggingCamera(true);
            (event.currentTarget as HTMLCanvasElement).style.cursor = cameraHandle ? cursorForResizeHandle(cameraHandle) : 'grabbing';
            return;
          }
          const screenRect = screenRectRef.current;
          const screenHandle = onScreenFrameChange && screenRect ? resizeHandleAtPoint(xCanvas, yCanvas, screenRect) : null;
          const insideScreen = !!onScreenFrameChange && !!screenRect && xCanvas >= screenRect.x && xCanvas <= screenRect.x + screenRect.w && yCanvas >= screenRect.y && yCanvas <= screenRect.y + screenRect.h;
          if ((!insideScreen && !screenHandle) || !screenRect) return;
          const mode = screenHandle ? 'resize' : 'move';
          event.preventDefault();
          (event.currentTarget as HTMLCanvasElement).setPointerCapture(event.pointerId);
          screenDragOriginRef.current = {
            pointerId: event.pointerId,
            mode,
            handle: screenHandle ?? undefined,
            offsetX: xCanvas - screenRect.x,
            offsetY: yCanvas - screenRect.y,
            startX: screenRect.x,
            startY: screenRect.y,
            width: screenRect.w,
            height: screenRect.h,
            aspect: sourceWidth / Math.max(1, sourceHeight),
          };
          screenDragRef.current = {
            x: screenRect.x / canvas.width,
            y: screenRect.y / canvas.height,
            w: screenRect.w / canvas.width,
            h: screenRect.h / canvas.height,
          };
          setIsDraggingScreen(true);
          (event.currentTarget as HTMLCanvasElement).style.cursor = screenHandle ? cursorForResizeHandle(screenHandle) : 'grabbing';
        }}
        onPointerUp={(event) => {
          const origin = cameraDragOriginRef.current;
          if (origin && origin.pointerId === event.pointerId) {
            const drag = cameraDragRef.current;
            cameraDragOriginRef.current = null;
            cameraDragRef.current = null;
            setIsDraggingCamera(false);
            (event.currentTarget as HTMLCanvasElement).style.cursor = '';
            try { (event.currentTarget as HTMLCanvasElement).releasePointerCapture(event.pointerId); } catch {}
            if (drag) onCameraFrameChange?.(drag);
            return;
          }
          const screenOrigin = screenDragOriginRef.current;
          if (!screenOrigin || screenOrigin.pointerId !== event.pointerId) return;
          const screenDrag = screenDragRef.current;
          screenDragOriginRef.current = null;
          screenDragRef.current = null;
          setIsDraggingScreen(false);
          (event.currentTarget as HTMLCanvasElement).style.cursor = '';
          try { (event.currentTarget as HTMLCanvasElement).releasePointerCapture(event.pointerId); } catch {}
          if (screenDrag) onScreenFrameChange?.(screenDrag);
        }}
        onPointerCancel={(event) => {
          cameraDragOriginRef.current = null;
          cameraDragRef.current = null;
          screenDragOriginRef.current = null;
          screenDragRef.current = null;
          setIsDraggingCamera(false);
          setIsDraggingScreen(false);
          (event.currentTarget as HTMLCanvasElement).style.cursor = '';
        }}
      />
      <div className="videoControls" aria-label="Video playback controls">
        <button type="button" className="transportButton" onClick={togglePlayback} title="Play or pause (Space)">
          <Icon name={isPlaying ? 'pause' : 'play'} />
          <span className="visuallyHidden">{isPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <span className="timecode">
          {formatClock(currentTime)} / {formatClock(visibleDuration)}
        </span>
        <span className="transportHint"><kbd>Space</kbd> play/pause</span>
      </div>
      {error ? <p className="error">Video failed to load: {error}</p> : null}
    </div>
  );
}

function videoErrorMessage(video: HTMLVideoElement) {
  const code = video.error?.code;
  if (code === MediaError.MEDIA_ERR_ABORTED) return 'Loading was aborted.';
  if (code === MediaError.MEDIA_ERR_NETWORK) return 'Network or file access failed.';
  if (code === MediaError.MEDIA_ERR_DECODE) return 'The video could not be decoded.';
  if (code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) return 'The video source is not supported.';
  return 'Unknown media error.';
}

function resolveCameraFrame(
  normalizedFrame: { x: number; y: number; w: number; h: number } | undefined,
  presentation: Partial<CameraPresentation> | undefined,
  canvasWidth: number,
  canvasHeight: number,
) {
  if (normalizedFrame) {
    return constrainCameraShapeFrame({
      x: normalizedFrame.x * canvasWidth,
      y: normalizedFrame.y * canvasHeight,
      w: normalizedFrame.w * canvasWidth,
      h: normalizedFrame.h * canvasHeight,
    }, presentation, canvasWidth, canvasHeight);
  }
  const rect = getCameraLayoutRect(
    { ...DEFAULT_CAMERA_PRESENTATION, ...(presentation ?? {}) },
    canvasWidth,
    canvasHeight,
  );
  return constrainCameraShapeFrame({
    x: rect.x,
    y: rect.y,
    w: rect.width,
    h: rect.height,
  }, presentation, canvasWidth, canvasHeight);
}

function constrainCameraShapeFrame(
  frame: { x: number; y: number; w: number; h: number },
  presentation: Partial<CameraPresentation> | undefined,
  canvasWidth: number,
  canvasHeight: number,
) {
  if (presentation?.shape !== 'circle') return frame;
  const size = Math.max(2, Math.min(frame.w, frame.h, canvasWidth, canvasHeight));
  return {
    x: Math.max(0, Math.min(canvasWidth - size, frame.x + (frame.w - size) / 2)),
    y: Math.max(0, Math.min(canvasHeight - size, frame.y + (frame.h - size) / 2)),
    w: size,
    h: size,
  };
}

function resolveScreenFrame(
  normalizedFrame: { x: number; y: number; w: number; h: number } | undefined,
  defaultX: number,
  defaultY: number,
  defaultWidth: number,
  defaultHeight: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  if (!normalizedFrame) return { x: defaultX, y: defaultY, w: defaultWidth, h: defaultHeight };
  const w = Math.max(2, Math.min(canvasWidth, normalizedFrame.w * canvasWidth));
  const h = Math.max(2, Math.min(canvasHeight, normalizedFrame.h * canvasHeight));
  return {
    x: Math.max(0, Math.min(canvasWidth - w, normalizedFrame.x * canvasWidth)),
    y: Math.max(0, Math.min(canvasHeight - h, normalizedFrame.y * canvasHeight)),
    w,
    h,
  };
}

function drawEditorFrameControls(
  ctx: CanvasRenderingContext2D,
  rect: { x: number; y: number; w: number; h: number } | null,
  color: string,
  presentation?: Partial<CameraPresentation>,
) {
  if (!rect) return;
  const handleSize = Math.max(14, Math.min(26, Math.min(rect.w, rect.h) * 0.12));
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.setLineDash([12, 8]);
  if (presentation?.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, Math.min(rect.w, rect.h) / 2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  }
  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.lineWidth = 4;
  const handles = presentation?.shape === 'circle' ? circleFrameHandles(rect) : frameResizeHandles(rect);
  for (const handle of handles) {
    ctx.beginPath();
    ctx.roundRect(handle.x - handleSize / 2, handle.y - handleSize / 2, handleSize, handleSize, 5);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function circleFrameHandles(rect: { x: number; y: number; w: number; h: number }) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const r = Math.min(rect.w, rect.h) / 2;
  const d = r / Math.SQRT2;
  return [
    { x: cx - d, y: cy - d },
    { x: cx + d, y: cy - d },
    { x: cx + d, y: cy + d },
    { x: cx - d, y: cy + d },
  ];
}

function addCameraShapePath(
  ctx: CanvasRenderingContext2D,
  frame: { x: number; y: number; w: number; h: number },
  presentation: Partial<CameraPresentation> | undefined,
  radius: number,
) {
  if (presentation?.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(frame.x + frame.w / 2, frame.y + frame.h / 2, Math.min(frame.w, frame.h) / 2, 0, Math.PI * 2);
    return;
  }
  addRoundedRect(ctx, frame.x, frame.y, frame.w, frame.h, radius);
}

function resolveCameraSourceRect(
  sourceWidth: number,
  sourceHeight: number,
  destWidth: number,
  destHeight: number,
  crop?: RegionCrop,
) {
  if (![sourceWidth, sourceHeight, destWidth, destHeight].every((value) => Number.isFinite(value) && value > 0)) {
    return null;
  }
  const cropEnabled = crop?.enabled === true;
  const base = cropEnabled
    ? {
        x: Math.max(0, Math.min(sourceWidth - 1, Math.round(crop.x))),
        y: Math.max(0, Math.min(sourceHeight - 1, Math.round(crop.y))),
        w: Math.max(1, Math.min(sourceWidth, Math.round(crop.width))),
        h: Math.max(1, Math.min(sourceHeight, Math.round(crop.height))),
      }
    : { x: 0, y: 0, w: sourceWidth, h: sourceHeight };
  base.w = Math.max(1, Math.min(base.w, sourceWidth - base.x));
  base.h = Math.max(1, Math.min(base.h, sourceHeight - base.y));
  const covered = coverSourceRect(base.w, base.h, destWidth, destHeight);
  if (!covered) return null;
  return {
    sx: base.x + covered.sx,
    sy: base.y + covered.sy,
    sw: covered.sw,
    sh: covered.sh,
  };
}

function resolveScreenSourceViewport(sourceWidth: number, sourceHeight: number, crop?: RegionCrop) {
  if (![sourceWidth, sourceHeight].every((value) => Number.isFinite(value) && value > 0)) {
    return { x: 0, y: 0, w: Math.max(1, sourceWidth || 1), h: Math.max(1, sourceHeight || 1) };
  }
  if (crop?.enabled !== true) return { x: 0, y: 0, w: sourceWidth, h: sourceHeight };
  const x = Math.max(0, Math.min(sourceWidth - 1, Math.round(crop.x)));
  const y = Math.max(0, Math.min(sourceHeight - 1, Math.round(crop.y)));
  const w = Math.max(1, Math.min(sourceWidth - x, Math.round(crop.width)));
  const h = Math.max(1, Math.min(sourceHeight - y, Math.round(crop.height)));
  return { x, y, w, h };
}

function resolveCameraRadius(
  presentation: { shape?: string; roundness?: number } | undefined,
  frame: { w: number; h: number },
) {
  if (presentation?.shape === 'square') return 0;
  if (presentation?.shape === 'circle') return Math.min(frame.w, frame.h) / 2;
  return (Math.min(frame.w, frame.h) / 2) * Math.max(0, Math.min(1, (presentation?.roundness ?? 50) / 100));
}

function addRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function formatElapsed(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function isEditableShortcutTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

function clampUnit(value: number, min = 0): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(1, value));
}

function normalizeAudioGainPercent(value: unknown): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return DEFAULT_RECORDED_GAIN_PERCENT;
  return Math.max(0, Math.min(200, Math.round(number)));
}

function formatClock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainder = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  }
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

// One React root for the whole session. Every hot update of this entry file used to create another root on the
// same container; the old trees kept their video elements and timers running (stuck playback, sound after Stop).
const appRoot = import.meta.hot?.data.appRoot ?? createRoot(document.getElementById('root')!);
if (import.meta.hot) import.meta.hot.data.appRoot = appRoot;
appRoot.render(<App />);
