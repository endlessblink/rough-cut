import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, rename, rm, stat, writeFile } from 'node:fs/promises';
import { constants as osConstants, setPriority, tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getPrimaryRecording } from './project-files.mjs';
import { probeCameraMediaTiming, probeVideoStreamStartOffsets } from './media-probe.mjs';
import { buildScreenCropTrack, createCropPanSendcmdLayer, createZoomSendcmdLayer } from './zoom-sendcmd.mjs';
import { buildOverlayLayers } from './overlay-layers.mjs';
import { prerenderZoomedClipSegments } from './clip-zoom-export.mjs';
import { clipOverlaysOnTimeline } from '../shared/clip-overlays.mjs';
import { HEADLESS_EXPORT_BACKEND, attemptExperimentalHeadlessRender } from './headless-export-renderer.mjs';
import {
  resolveCensorBlurSpacing,
  resolveCensorRectAtFrame,
  censorKeyframeSegments,
  censorRegionIsAnimated,
} from '../shared/censor-regions.mjs';
import { timelineJoinFadeFrames } from '../shared/timeline-audio-envelope.mjs';
import { buildGraphicsOverlayArgs, planGraphicsOverlay } from './graphics-export.mjs';
import { writeAlphaOverlays } from './alpha-overlay.mjs';
import { buildCaptionsAss, getCaptions } from '../shared/captions.mjs';
import { writeCaptionFiles } from './caption-files.mjs';
import { levelQuietExport } from './export-leveling.mjs';
import { buildVoiceCleanMixSourceArgs, planVoiceCleanExport, withPrimaryRecordingPath } from './voice-clean-export.mjs';
import { buildBackgroundGridFilter, isBackgroundGridOn } from '../shared/background-grid.mjs';
import { EXPORT_BOOST_LIMITER, combineGains, exportGainFilter, needsBoostLimiter } from '../shared/audio-gain.mjs';
import {
  audioLevelGain,
  canonicalizeProjectDocument,
  createDefaultCameraPresentation,
  getRecordingAudioLevel,
  isDefaultAudioLevel,
  getRecordingBackgroundColors,
  getSourceStabilization,
  getStyledCanvasResolution,
  hasInsertedMedia,
  listInsertedClips,
  resolveTimelineLengthFrames,
} from '@rough-cut/project-model';
import {
  getCameraLayoutRect,
  normalizeCompositionPresentationStyle as normalizePresentationStyle,
  resolveCompositionFrame,
  resolveHeadlessCameraLayout,
  resolveHeadlessScreenLayout,
} from '@rough-cut/frame-resolver';

export const EXPORT_MODES = Object.freeze({
  RAW: 'raw',
  STYLED: 'styled',
  EXPERIMENTAL_HEADLESS: 'experimental-headless',
});

export const EXPORT_SCOPES = Object.freeze({
  TIMELINE: 'timeline',
  USED_CONTENT: 'used-content',
});

const __dirname = dirname(fileURLToPath(import.meta.url));
const STYLED_VIDEO_ENCODERS = Object.freeze({
  CPU: 'libx264',
  NVENC: 'h264_nvenc',
});
let styledVideoEncoderPromise = null;

export function normalizeExportMode(mode = EXPORT_MODES.RAW) {
  if (mode === EXPORT_MODES.RAW || mode === EXPORT_MODES.STYLED || mode === EXPORT_MODES.EXPERIMENTAL_HEADLESS) return mode;
  throw new Error(`Unsupported export mode: ${mode}`);
}

export function normalizeExportScope(scope = EXPORT_SCOPES.TIMELINE) {
  if (scope === EXPORT_SCOPES.TIMELINE || scope === EXPORT_SCOPES.USED_CONTENT) return scope;
  throw new Error(`Unsupported export scope: ${scope}`);
}

/** A hidden working file next to the real one, on the same disk so finishing is one atomic rename. */
export function workingExportPath(outputPath, tag = 'rendering') {
  return join(dirname(outputPath), `.${basename(outputPath, '.mp4')}.${tag}.mp4`);
}

/** The styled video exists but the animated graphics pass failed: keep the video and carry the reason. */
export function buildGraphicsFailureResult({ styledResult, error, expected }) {
  return {
    ...styledResult,
    graphicsCount: 0,
    graphicsExpected: expected,
    graphicsError: String(error?.message ?? error ?? 'unknown error').replace(/\s+/g, ' ').slice(0, 300),
  };
}

/**
 * Exports the project, then lifts the sound when the finished file is quiet (a quiet mic take stays quiet
 * otherwise). Exports that are already loud enough, plain file copies and cancelled exports are not touched.
 */
export async function exportProjectToMp4(options = {}) {
  // TASK-268: overlay files are named after the export the user picked, never a working name of a later pass.
  if (options.alphaOverlays?.formats?.length) {
    options = { ...options, alphaOverlays: { ...options.alphaOverlays, beside: options.alphaOverlays.beside ?? options.outputPath } };
  }
  // Clean voice: with Amount > 0 and a fresh cleaned file, every export path
  // runs on a stand-in recording (same video stream, preview-equal mixed sound).
  const voiceClean = await planVoiceCleanExport({ project: options.project }).catch(() => null);
  if (!voiceClean || !options.outputPath) return exportProjectToMp4Leveled(options);
  assertDistinctExportPath(voiceClean.sourcePath, options.outputPath);
  const standIn = workingExportPath(options.outputPath, 'clean-voice');
  const onProgress = options.onProgress ?? (() => undefined);
  try {
    onProgress({ phase: 'mixing-clean-voice', progress: 0 });
    await mkdir(dirname(standIn), { recursive: true });
    const mixed = await run('ffmpeg', buildVoiceCleanMixSourceArgs({ ...voiceClean, outputPath: standIn }), { signal: options.signal ?? null });
    if (mixed.cancelled) return createCancelledExportResult({ outputPath: options.outputPath, sourcePath: voiceClean.sourcePath });
    if (mixed.code !== 0) {
      throw new Error(`Could not mix the clean voice into the export: ${String(mixed.stderr ?? '').trim().split('\n').slice(-2).join(' ')}`);
    }
    const result = await exportProjectToMp4Leveled({ ...options, project: withPrimaryRecordingPath(options.project, standIn) });
    if (!result || typeof result !== 'object') return result;
    return {
      ...result,
      sourcePath: result.sourcePath === standIn ? voiceClean.sourcePath : result.sourcePath,
      byteEqualCandidate: false,
      voiceCleanAmount: voiceClean.amount,
    };
  } finally {
    await rm(standIn, { force: true }).catch(() => undefined);
  }
}

async function exportProjectToMp4Leveled(options = {}) {
  const { levelQuietVoice = true, ...exportOptions } = options;
  const result = await exportProjectToMp4WithCaptions(exportOptions);
  if (!levelQuietVoice || !result || result.cancelled || result.byteEqualCandidate) return result;
  // A track volume the user set is their decision about the overall level:
  // lifting a quiet export would undo it (and the preview would not match).
  if (!isDefaultAudioLevel(options.project?.settings?.recordingAudio)) return result;
  const outputPath = result.outputPath ?? options.outputPath;
  if (!outputPath || !existsSync(outputPath)) return result;
  const leveling = await levelQuietExport(outputPath, { signal: options.signal ?? null });
  if (!leveling.leveled) return result;
  const exported = await stat(outputPath);
  return { ...result, bytes: exported.size, voiceLeveledDb: leveling.gainDb };
}

/**
 * Styled exports with captions switched on get one extra pass: the finished video is re-encoded
 * with the subtitles burned in (libass, so Hebrew comes out right-to-left). Everything else about
 * the export is untouched; without captions this is a straight call into the normal export.
 */
async function exportProjectToMp4WithCaptions(options = {}) {
  const plan = planCaptionsForExport(options);
  if (!plan) return exportProjectToMp4Core(options);
  const { outputPath, onProgress = () => undefined, signal = null } = options;
  const working = workingExportPath(outputPath, 'captioning');
  const share = 0.88;
  const core = await exportProjectToMp4Core({
    ...options,
    outputPath: working,
    // The export is not complete until the captions are in.
    onProgress: (event) => {
      if (event?.phase === 'complete') return undefined;
      return onProgress(typeof event?.progress === 'number' ? { ...event, progress: event.progress * share } : event);
    },
  });
  if (core?.cancelled) return { ...core, outputPath };
  try {
    const burned = await burnCaptionsIntoExport({
      inputPath: working,
      outputPath,
      cues: plan.cues,
      settings: plan.settings,
      fps: plan.fps,
      onProgress: (progress) => onProgress({ phase: 'adding-captions', progress: share + progress * (1 - share) }),
      signal,
    });
    await rm(working, { force: true });
    if (burned.cancelled) return createCancelledExportResult({ outputPath, sourcePath: core?.sourcePath });
    onProgress({ phase: 'complete', progress: 1 });
    return attachCaptionFiles({ ...core, outputPath, bytes: burned.bytes, captionCount: plan.cues.length }, { outputPath, plan, formats: options.captionFiles });
  } catch (error) {
    // The video without captions is complete: keep it under the real name, but say so.
    console.error('[export] the captions could not be added; the export has none', error);
    await rename(working, outputPath);
    onProgress({ phase: 'complete', progress: 1 });
    // The video has no burned-in lines, so the subtitle files are the only captions: still write them.
    return attachCaptionFiles({ ...core, outputPath, captionCount: 0, captionError: String(error?.message ?? error).replace(/\s+/g, ' ').slice(0, 300) }, { outputPath, plan, formats: options.captionFiles });
  }
}

/** The captions to burn in (timeline frames), or null when the export has none. */
export function planCaptionsForExport({ project, mode = EXPORT_MODES.RAW, exportScope = EXPORT_SCOPES.TIMELINE } = {}) {
  if (normalizeExportMode(mode) !== EXPORT_MODES.STYLED) return null;
  const { settings } = getCaptions(project);
  if (!settings.enabled) return null;
  const recording = getPrimaryRecording(project);
  if (!recording) return null;
  const exportRecording = resolveTimelineExportRecording(project, recording, { exportScope: normalizeExportScope(exportScope) }) ?? recording;
  const durationFrames = exportRecording.timelineDurationFrames ?? exportRecording.duration;
  const cutRemap = buildCutFrameRemap(exportRecording);
  const sourceCues = exportRecording.captionCues ?? mapSourceMarkersToTimeline(getCaptions(project).cues, [{
    timelineIn: 0,
    timelineOut: durationFrames,
    sourceIn: exportRecording.sourceIn ?? 0,
    sourceOut: exportRecording.sourceOut ?? durationFrames,
  }]);
  const cues = sourceCues
    // Cut frames are gone from the styled video, so a line's time moves earlier with them.
    .map((cue) => ({ ...cue, startFrame: cutRemap.mapFrame(cue.startFrame), endFrame: cutRemap.mapFrame(cue.endFrame) }))
    .filter((cue) => cue.text.trim() && cue.endFrame > cue.startFrame && cue.startFrame < durationFrames);
  if (cues.length === 0) return null;
  return { cues, settings, fps: Number.isFinite(exportRecording.fps) && exportRecording.fps > 0 ? exportRecording.fps : 30 };
}

function escapeSubtitleFilterPath(path) {
  return String(path).replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}

export function buildCaptionsBurnArgs({ inputPath, outputPath, assPath }) {
  return [
    '-y', '-hide_banner', '-loglevel', 'error', '-progress', 'pipe:1', '-nostats',
    '-i', inputPath,
    '-vf', `ass='${escapeSubtitleFilterPath(assPath)}'`,
    '-map', '0:v', '-map', '0:a?',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
    '-c:a', 'copy',
    '-movflags', '+faststart',
    outputPath,
  ];
}

async function burnCaptionsIntoExport({ inputPath, outputPath, cues, settings, fps, onProgress, signal }) {
  const size = await probeVideoSize(inputPath, signal);
  if (!size) throw new Error('Could not read the exported video size to place captions.');
  const workDir = await mkdtemp(join(tmpdir(), 'rough-cut-captions-'));
  try {
    const assPath = join(workDir, 'captions.ass');
    await writeFile(assPath, buildCaptionsAss(cues, { width: size.width, height: size.height, fps, settings }), 'utf8');
    const burnedPath = join(workDir, 'with-captions.mp4');
    const durationSeconds = await probeDurationSeconds(inputPath, signal);
    const result = await run('ffmpeg', buildCaptionsBurnArgs({ inputPath, outputPath: burnedPath, assPath }), {
      signal,
      onStdout: (chunk) => {
        const progress = parseFfmpegProgress(chunk, durationSeconds);
        if (progress !== null) onProgress(progress);
      },
    });
    if (result.cancelled) {
      await rm(outputPath, { force: true });
      return { cancelled: true, bytes: 0 };
    }
    if (result.code !== 0) throw new Error(`Adding captions to the export failed: ${result.stderr.trim()}`);
    // Appears under the real name only when complete: copy beside it, then one atomic rename.
    const finishing = workingExportPath(outputPath, 'finishing');
    await copyFile(burnedPath, finishing);
    await rename(finishing, outputPath);
    const exported = await stat(outputPath);
    onProgress(1);
    return { cancelled: false, bytes: exported.size };
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

export async function exportProjectToMp4Core({
  project,
  outputPath,
  mode = EXPORT_MODES.RAW,
  exportScope = EXPORT_SCOPES.TIMELINE,
  onProgress = () => undefined,
  signal = null,
  preparedStabilizationTransforms = null,
  resolveStabilizationTransforms = null,
  renderGraphicFrames = null,
  alphaOverlays = null,
} = {}) {
  const exportMode = normalizeExportMode(mode);
  const scope = normalizeExportScope(exportScope);
  const recording = getPrimaryRecording(project);
  if (!recording) throw new Error('Project has no recording to export.');
  assertDistinctExportPath(recording.filePath, outputPath);
  const timelineRecording = resolveTimelineExportRecording(project, recording, { exportScope: scope });
  const exportRecording = timelineRecording ?? recording;
  const hasCutRanges = Array.isArray(exportRecording.cutRanges) && exportRecording.cutRanges.length > 0;
  const canExportRawTimeline =
    Array.isArray(exportRecording.timelineSegments)
    && exportRecording.timelineSegments.length > 0
    && isCompactRawTimelineSegments(
      exportRecording.timelineSegments,
      exportRecording.timelineDurationFrames,
    )
    && canExportStyledTimeline(project, recording.assetId, { exportScope: scope });
  const canExportRaw = !hasCutRanges && isSingleUneditedTimelineRecording(project, recording.assetId, { exportScope: scope });
  const canExportTrimmedRaw = !hasCutRanges && isSingleTrimmedTimelineRecording(project, recording.assetId, { exportScope: scope });
  const canExportStyled = canExportRaw || canExportTrimmedRaw || hasCutRanges || canExportStyledTimeline(project, recording.assetId, { exportScope: scope });
  const sourceStabilization = resolveAssetStabilization({
    project,
    assetId: recording.assetId,
    preparedTransforms: preparedStabilizationTransforms,
    resolveStabilizationTransforms,
  });
  const cameraStabilization = resolveAssetStabilization({
    project,
    assetId: recording.camera?.assetId,
    preparedTransforms: preparedStabilizationTransforms,
    resolveStabilizationTransforms,
  });
  const needsStyledCapability = exportMode === EXPORT_MODES.STYLED || exportMode === EXPORT_MODES.EXPERIMENTAL_HEADLESS;
  if ((exportMode === EXPORT_MODES.RAW && !canExportRaw) || (needsStyledCapability && !canExportStyled)) {
    if (!(exportMode === EXPORT_MODES.RAW && (canExportTrimmedRaw || canExportRawTimeline))) {
      throw new Error('Only unedited or head/tail-trimmed single-recording exports are supported in the MVP.');
    }
  }

  // Clips from outside the recording only exist on the timeline, so a raw export of
  // the original file cannot contain them: build it through the timeline compositor
  // with a plain look instead (screen only, full frame, no background or styling).
  if (exportMode === EXPORT_MODES.RAW && timelineRecording?.hasInsertedMedia) {
    return exportStyledProjectToMp4({
      project: { ...project, settings: { ...project.settings, aspectRatio: 'auto' } },
      recording: plainRawRecordingForTimeline(exportRecording),
      outputPath,
      onProgress,
      signal,
      sourceStabilization,
      cameraStabilization: null,
    });
  }

  if (exportMode === EXPORT_MODES.EXPERIMENTAL_HEADLESS) {
    if (sourceStabilization || cameraStabilization) {
      throw new Error('Stabilized exports require the styled or raw export mode.');
    }
    return exportExperimentalHeadlessProjectToMp4({ project, recording: exportRecording, outputPath, onProgress, signal });
  }

  if (exportMode === EXPORT_MODES.STYLED) {
    const graphicsCutRemap = buildCutFrameRemap(exportRecording);
    const exportTimelineFrames = exportRecording.timelineDurationFrames ?? exportRecording.duration;
    const graphicsPlan = planGraphicsOverlay({
      document: project,
      fps: Number.isFinite(exportRecording.fps) && exportRecording.fps > 0 ? exportRecording.fps : 30,
      durationFrames: exportTimelineFrames,
    })
      // The styled pass drops the cut frames, so a graphic's timeline start lands earlier.
      .map((item) => ({ ...item, startFrame: graphicsCutRemap.mapFrame(item.startFrame) }))
      .map((item) => ({ ...item, frameCount: Math.min(item.frameCount, exportTimelineFrames - graphicsCutRemap.removedFrames - item.startFrame) }))
      .filter((item) => item.frameCount > 0);
    // Graphics get the last slice of the progress bar; the styled pass the rest.
    const styledShare = graphicsPlan.length > 0 ? 0.8 : 1;
    // With graphics the styled video is only a stepping stone: it is built under a hidden working name so the
    // real file name never shows a half-finished export (a complete-looking video without the animations).
    const styledTarget = graphicsPlan.length > 0 ? workingExportPath(outputPath, 'rendering') : outputPath;
    const styledResult = await exportStyledProjectToMp4({
      project,
      recording: exportRecording,
      outputPath: styledTarget,
      onProgress: (event) => {
        if (graphicsPlan.length === 0) return onProgress(event);
        // The export is not complete until the graphics pass has run.
        if (event?.phase === 'complete') return undefined;
        return onProgress(typeof event?.progress === 'number' ? { ...event, progress: event.progress * styledShare } : event);
      },
      signal,
      sourceStabilization,
      cameraStabilization,
    });
    if (styledResult?.cancelled || graphicsPlan.length === 0) return { ...styledResult, graphicsExpected: 0, graphicsCount: 0 };
    try {
      const overlaid = await overlayGraphicsOnExport({
        styledResult,
        inputPath: styledTarget,
        outputPath,
        items: graphicsPlan,
        fps: graphicsPlan[0].fps,
        onProgress: (progress) => onProgress({ phase: 'rendering-graphics', progress: styledShare + progress * (1 - styledShare) }),
        onComplete: () => onProgress({ phase: 'complete', progress: 1 }),
        signal,
        renderGraphicFrames,
        alphaOverlays,
      });
      await rm(styledTarget, { force: true });
      return { ...overlaid, outputPath, graphicsExpected: graphicsPlan.length };
    } catch (error) {
      // The styled video is complete on disk. Keep it under the real name, but never pass it off as finished:
      // the caller shows this reason, and it is written to the log.
      console.error('[export] the animated graphics could not be added; the export has none', error);
      await rename(styledTarget, outputPath);
      onProgress({ phase: 'complete', progress: 1 });
      return buildGraphicsFailureResult({ styledResult: { ...styledResult, outputPath }, error, expected: graphicsPlan.length });
    }
  }

  if (canExportRawTimeline) {
    return exportRawTimelineProjectToMp4({
      recording: exportRecording,
      outputPath,
      onProgress,
      signal,
      stabilization: sourceStabilization,
    });
  }

  if (canExportTrimmedRaw && !canExportRaw) {
    return exportRawTrimmedProjectToMp4({
      recording: exportRecording,
      outputPath,
      onProgress,
      signal,
      stabilization: sourceStabilization,
    });
  }

  if (canExportRaw && sourceStabilization) {
    return exportRawTrimmedProjectToMp4({
      recording: exportRecording,
      outputPath,
      onProgress,
      signal,
      stabilization: sourceStabilization,
      startFrame: 0,
      endFrame: exportRecording.duration ?? recording.duration ?? null,
    });
  }

  onProgress({ phase: 'copying', progress: 0 });
  await mkdir(dirname(outputPath), { recursive: true });
  await copyFile(recording.filePath, outputPath);
  const [source, exported] = await Promise.all([stat(recording.filePath), stat(outputPath)]);
  onProgress({ phase: 'complete', progress: 1 });

  return {
    outputPath,
    sourcePath: recording.filePath,
    bytes: exported.size,
    byteEqualCandidate: source.size === exported.size,
  };
}

export async function exportExperimentalHeadlessProjectToMp4({
  project,
  recording,
  outputPath,
  onProgress = () => undefined,
  signal = null,
  attemptHeadlessRender = attemptExperimentalHeadlessRender,
} = {}) {
  const compositionPlan = buildExperimentalHeadlessExportPlan({ project, recording });
  const renderPlan = experimentalHeadlessExportEnabled()
    ? buildExperimentalHeadlessExportPlan({ project, recording, frameSelection: 'all' })
    : compositionPlan;
  const headlessRender = await attemptHeadlessRender({ compositionPlan: renderPlan, outputPath, signal });
  let fallback = {
    active: true,
    from: 'headless-export',
    to: 'ffmpeg-styled',
    reason: headlessRender.reason,
  };
  if (headlessRender.ok) {
    fallback = {
      active: false,
      from: 'headless-export',
      to: 'ffmpeg-styled',
      reason: null,
    };
  }
  onProgress({
    phase: 'rendering-headless-prototype',
    progress: 0.01,
    experimentalBackend: 'headless-export',
    headlessRender,
    fallback,
    compositionPlan,
  });
  if (headlessRender.ok) {
    try {
      const result = await exportHeadlessFrameArtifactsToMp4({
        headlessRender,
        compositionPlan: renderPlan,
        recording,
        outputPath,
        signal,
        onProgress,
      });
      return {
        ...result,
        experimentalBackend: 'headless-export',
        headlessRender,
        fallback,
        compositionPlan,
      };
    } catch (err) {
      fallback = {
        active: true,
        from: 'headless-export',
        to: 'ffmpeg-styled',
        reason: 'experimental-headless-encode-failed',
        error: err instanceof Error ? err.message : String(err),
      };
      onProgress({
        phase: 'rendering-headless-prototype',
        progress: 0.01,
        notice: 'Experimental headless export encode failed; falling back to FFmpeg styled export.',
        experimentalBackend: 'headless-export',
        headlessRender,
        fallback,
        compositionPlan,
      });
    }
  }
  const result = await exportStyledProjectToMp4({
    project,
    recording,
    outputPath,
    signal,
    onProgress: (event) => onProgress({
      ...event,
      experimentalBackend: 'headless-export',
      headlessRender,
      fallback,
    }),
  });
  return {
    ...result,
    experimentalBackend: 'headless-export',
    headlessRender,
    fallback,
    compositionPlan,
  };
}

export function experimentalHeadlessExportEnabled(env = process.env) {
  return env.ROUGH_CUT_EXPERIMENTAL_HEADLESS_EXPORT === '1';
}

export function buildExperimentalHeadlessExportPlan({ project, recording, frameSelection = 'samples' } = {}) {
  const document = canonicalizeProjectDocument(project);
  const fps = Number.isFinite(recording?.fps) && recording.fps > 0 ? recording.fps : 30;
  const durationFrames = Math.max(1, Math.round(recording?.timelineDurationFrames ?? recording?.trimmedDuration ?? recording?.duration ?? fps));
  const canvas = getStyledCanvasResolution({
    aspectRatio: document?.settings?.aspectRatio ?? 'auto',
    sourceWidth: recording?.width ?? 1920,
    sourceHeight: recording?.height ?? 1080,
  });
  const sampleFrames = uniqueSortedFrames([
    0,
    Math.floor(durationFrames / 2),
    durationFrames - 1,
  ]);
  const selectedFrames = frameSelection === 'all'
    ? Array.from({ length: durationFrames }, (_value, index) => index)
    : sampleFrames;
  const cursorEvents = Array.isArray(recording?.cursorEvents) ? recording.cursorEvents : [];
  const assetMap = new Map((document?.assets ?? []).map((asset) => [asset.id, asset]));
  return {
    kind: 'experimental-headless-export-plan',
    version: 1,
    backend: 'headless-export',
    fallbackBackend: 'ffmpeg-styled',
    output: canvas,
    fps,
    durationFrames,
    sampledFrames: sampleFrames,
    frameSelection,
    frames: selectedFrames.map((frameIndex) => summarizeCompositionFrame(resolveCompositionFrame(document, frameIndex, {
      mode: 'timeline',
      includeEditorOverlays: false,
      getCursorPosition: (_assetId, sourceFrame) => cursorPositionAtFrame(cursorEvents, sourceFrame, recording?.width, recording?.height),
    }), assetMap)),
    audio: {
      sourcePath: recording?.filePath ?? null,
      preservedBy: 'ffmpeg-styled-fallback',
    },
  };
}

async function exportHeadlessFrameArtifactsToMp4({ headlessRender, compositionPlan, recording, outputPath, onProgress = () => undefined, signal = null } = {}) {
  await mkdir(dirname(outputPath), { recursive: true });
  const fps = Number.isFinite(compositionPlan?.fps) && compositionPlan.fps > 0 ? compositionPlan.fps : 30;
  const durationFrames = Math.max(1, Math.round(compositionPlan?.durationFrames ?? headlessRender?.frameCount ?? fps));
  const durationSeconds = durationFrames / fps;
  const audioInputPath = recording?.filePath && await sourceHasAudioStream(recording.filePath, signal)
    ? recording.filePath
    : null;
  const args = buildHeadlessFrameExportArgs({
    framePattern: headlessRender?.renderSurface?.framePattern,
    outputPath,
    width: compositionPlan?.output?.width,
    height: compositionPlan?.output?.height,
    fps,
    durationSeconds,
    audioInputPath,
    timelineAudioSegments: audioInputPath && Array.isArray(recording?.timelineSegments) ? recording.timelineSegments : [],
  });

  onProgress({
    phase: 'rendering-headless-export',
    progress: 0.01,
    experimentalBackend: 'headless-export',
    frameCount: headlessRender?.frameCount,
    audioPreserved: Boolean(audioInputPath),
  });
  const result = await run('ffmpeg', args, {
    signal,
    onStdout: (chunk) => {
      const progress = parseFfmpegProgress(chunk, durationSeconds);
      if (progress !== null) {
        onProgress({
          phase: 'rendering-headless-export',
          progress: 0.01 + progress * 0.98,
          experimentalBackend: 'headless-export',
          frameCount: headlessRender?.frameCount,
          audioPreserved: Boolean(audioInputPath),
        });
      }
    },
  });
  if (result.cancelled) {
    await rm(outputPath, { force: true });
    return createCancelledExportResult({ outputPath, sourcePath: recording?.filePath });
  }
  if (result.code !== 0) {
    throw new Error(`Experimental headless export failed: ${result.stderr.trim()}`);
  }
  const exported = await stat(outputPath);
  onProgress({
    phase: 'complete',
    progress: 1,
    experimentalBackend: 'headless-export',
    frameCount: headlessRender?.frameCount,
    audioPreserved: Boolean(audioInputPath),
  });
  return {
    outputPath,
    sourcePath: recording?.filePath ?? null,
    bytes: exported.size,
    byteEqualCandidate: false,
    rendererBackend: HEADLESS_EXPORT_BACKEND,
    frameArtifacts: headlessRender?.frameArtifacts ?? [],
    audioPreserved: Boolean(audioInputPath),
  };
}

async function exportRawTrimmedProjectToMp4({
  recording,
  outputPath,
  onProgress = () => undefined,
  signal = null,
  stabilization = null,
  startFrame = null,
  endFrame = null,
}) {
  onProgress({ phase: 'trimming', progress: 0 });
  await mkdir(dirname(outputPath), { recursive: true });
  const fps = Number.isFinite(recording.fps) && recording.fps > 0 ? recording.fps : 30;
  const args = stabilization?.transformPath
    ? buildRawStabilizedTrimExportArgs({
        inputPath: recording.filePath,
        outputPath,
        startFrame: Number.isFinite(startFrame) ? startFrame : recording.sourceIn ?? 0,
        endFrame: Number.isFinite(endFrame) ? endFrame : recording.sourceOut ?? recording.duration,
        fps,
        transformPath: stabilization.transformPath,
        strength: stabilization.strength,
      })
    : buildRawTrimExportArgs({
        inputPath: recording.filePath,
        outputPath,
        startFrame: Number.isFinite(startFrame) ? startFrame : recording.sourceIn ?? 0,
        endFrame: Number.isFinite(endFrame) ? endFrame : recording.sourceOut ?? recording.duration,
        fps,
      });
  const result = await run('ffmpeg', args, { signal });
  if (result.cancelled) {
    await rm(outputPath, { force: true });
    return createCancelledExportResult({ outputPath, sourcePath: recording.filePath });
  }
  if (result.code !== 0) throw new Error(`Raw trim export failed: ${result.stderr.trim()}`);
  const exported = await stat(outputPath);
  onProgress({ phase: 'complete', progress: 1 });
  return {
    outputPath,
    sourcePath: recording.filePath,
    bytes: exported.size,
    byteEqualCandidate: false,
  };
}

async function exportRawTimelineProjectToMp4({
  recording,
  outputPath,
  onProgress = () => undefined,
  signal = null,
  stabilization = null,
}) {
  onProgress({ phase: 'rendering-raw-timeline', progress: 0 });
  await mkdir(dirname(outputPath), { recursive: true });
  const includeAudio = await sourceHasAudioStream(recording.filePath, signal);
  const args = buildRawTimelineExportArgs({
    inputPath: recording.filePath,
    outputPath,
    sourceWidth: recording.width,
    sourceHeight: recording.height,
    fps: recording.fps,
    durationFrames: recording.timelineDurationFrames ?? recording.trimmedDuration,
    segments: recording.timelineSegments,
    includeAudio,
    stabilization,
  });
  const result = await run('ffmpeg', args, { signal });
  if (result.cancelled) {
    await rm(outputPath, { force: true });
    return createCancelledExportResult({
      outputPath,
      sourcePath: recording.filePath,
    });
  }
  if (result.code !== 0) {
    throw new Error(`Raw timeline export failed: ${result.stderr.trim()}`);
  }
  const exported = await stat(outputPath);
  onProgress({ phase: 'complete', progress: 1 });
  return {
    outputPath,
    sourcePath: recording.filePath,
    bytes: exported.size,
    byteEqualCandidate: false,
  };
}

function assertDistinctExportPath(sourcePath, outputPath) {
  if (resolve(sourcePath) !== resolve(outputPath)) return;
  throw new Error('Export output must be different from the source recording. Choose a new file name.');
}

export async function exportStyledProjectToMp4({
  project,
  recording,
  outputPath,
  onProgress = () => undefined,
  signal = null,
  sourceStabilization = null,
  cameraStabilization = null,
}) {
  onProgress({ phase: 'rendering-styled', progress: 0.01 });
  await mkdir(dirname(outputPath), { recursive: true });
  const canvas = getStyledCanvasResolution({
    aspectRatio: project?.settings?.aspectRatio ?? 'auto',
    sourceWidth: recording.width,
    sourceHeight: recording.height,
  });
  const presentationStyle = normalizePresentationStyle(recording.presentation?.background);
  const [backgroundStart, backgroundEnd] = getRecordingBackgroundColors(recording.presentation?.background);
  const backgroundImagePath = resolveRendererPublicAsset(recording.presentation?.background?.bgImage);
  const cutRemap = buildCutFrameRemap(recording);
  const cutAwareCursorEvents = cutRemap.active && Array.isArray(recording.cursorEvents)
    ? recording.cursorEvents.map((event) => (Number.isFinite(event?.frame) ? { ...event, frame: cutRemap.mapFrame(Math.round(event.frame)) } : event))
    : recording.cursorEvents;
  const cutAwareZoomMarkers = cutRemap.active && Array.isArray(recording.zoomMarkers)
    ? recording.zoomMarkers
      .map((marker) => ({ ...marker, startFrame: cutRemap.mapFrame(marker.startFrame), endFrame: cutRemap.mapFrame(marker.endFrame) }))
      .filter((marker) => marker.endFrame > marker.startFrame)
    : recording.zoomMarkers;
  const buildCursorLayer = () => createCursorSubtitleLayer({
    cursorEvents: cutAwareCursorEvents,
    width: recording.width,
    height: recording.height,
    fps: recording.fps,
    durationFrames: (recording.timelineDurationFrames ?? recording.duration) - cutRemap.removedFrames,
    onDownsampleNotice: (info) => {
      // Send a non-progressive notice through the existing progress channel so
      // renderer can show a "Cursor detail reduced" toast without us defining
      // a separate IPC. Progress stays at the current rendering-styled stage —
      // the notice is informational only.
      onProgress({
        phase: 'rendering-styled',
        progress: 0.01,
        notice: `Cursor detail reduced: ${info.originalEvents} → ${info.sampledEvents} samples (stride ${info.stride}). Recording is longer than ${info.maxEvents} cursor events.`,
        downsample: info,
      });
    },
  });
  const exportTotalFrames = (recording.timelineDurationFrames ?? recording.duration) - cutRemap.removedFrames;
  // Story · 9:16: the screen crop follows the cursor and/or holds framing
  // ranges. Resolved per exported frame with the preview's own math.
  const screenCropTrack = buildScreenCropTrack({
    screenCrop: recording.presentation?.screenCrop,
    framingRanges: recording.presentation?.framingRanges,
    sourceCursorEvents: recording.sourceCursorEvents ?? recording.cursorEvents,
    sourceWidth: recording.width,
    sourceHeight: recording.height,
    fps: recording.fps,
    totalFrames: exportTotalFrames,
    segments: recording.sourceTimingSegments ?? [{
      timelineIn: 0,
      timelineOut: exportTotalFrames,
      sourceIn: recording.sourceIn ?? 0,
      sourceOut: (recording.sourceIn ?? 0) + exportTotalFrames,
    }],
  });
  const buildZoomLayer = () => createZoomSendcmdLayer({
    markers: Array.isArray(cutAwareZoomMarkers) ? cutAwareZoomMarkers : [],
    cursorEvents: cutAwareCursorEvents,
    sourceWidth: recording.width,
    sourceHeight: recording.height,
    fps: recording.fps,
    totalFrames: exportTotalFrames,
    // Zoom works inside the screen crop, as in the preview.
    viewport: resolveManualCropRect(recording.presentation?.screenCrop, recording.width, recording.height),
    viewportAt: screenCropTrack ? (frame) => screenCropTrack[Math.min(frame, screenCropTrack.length - 1)] : null,
  });
  // Without a zoom the moving crop drives the crop filter on its own.
  const buildCropPanLayer = (built) => (screenCropTrack && !built.zoom
    ? createCropPanSendcmdLayer(screenCropTrack, recording.fps, {
        sourceWidth: recording.width,
        sourceHeight: recording.height,
        renderSize: resolveStyledScreenRenderSize({
          width: canvas.width,
          height: canvas.height,
          screenPadding: presentationStyle.screenPadding,
          screenFrame: recording.presentation?.screenFrame ?? null,
          screenCrop: recording.presentation?.screenCrop ?? null,
          sourceWidth: recording.width,
          sourceHeight: recording.height,
        }),
      })
    : null);
  let useSimpleFastPath = false;
  let clipZoomPieces = null;
  // Each layer timed on its own and skipped without data (TASK-115); every way out below removes their temp files.
  const overlay = await buildOverlayLayers({ cursor: buildCursorLayer, zoom: buildZoomLayer, cropPan: buildCropPanLayer });
  const { cursor: cursorLayer, zoom: zoomLayer, cropPan: cropPanLayer } = overlay.layers;
  try {
  const sourceHasAudio = await sourceHasAudioStream(recording.filePath, signal);
  const plannedAudioSegments = Array.isArray(recording.timelineAudioSegments) ? recording.timelineAudioSegments : recording.timelineSegments;
  // A recording without sound can still carry an inserted clip's or a pickup's.
  const timelineAudioSegments = (Array.isArray(plannedAudioSegments) ? plannedAudioSegments : [])
    .filter((segment) => (segment?.inputPath ? segment.hasAudio !== false : sourceHasAudio));
  const includeTimelineAudio = Array.isArray(recording.timelineSegments)
    && recording.timelineSegments.length > 0
    && timelineAudioSegments.length > 0;
  // Needed only to place the camera's per-segment seeks on the same frame the
  // old frame-count trim picked; a failed probe just means "assume 0".
  const cameraSourceStartSeconds = recording.camera?.filePath
    ? await probeCameraStartSeconds(recording.camera.filePath)
    : 0;
  const cameraMediaTiming = recording.camera?.cameraClockVersion === 1 && recording.camera?.filePath
    ? await probeCameraMediaTiming(recording.camera.filePath, { runner: (command, args) => run(command, args, { signal }) }).catch(() => null)
    : null;
    const fps = Number.isFinite(recording.fps) && recording.fps > 0 ? recording.fps : 30;
    // Zooms on added clips: those spans are rendered zoomed first, then used as is.
    clipZoomPieces = await prerenderZoomedClipSegments({
      segments: recording.timelineSegments ?? [],
      document: project,
      fps,
      run,
      probeSize: probeVideoSize,
      signal,
    });
    const durationSeconds = ((recording.trimmedDuration ?? recording.timelineDurationFrames ?? recording.duration) - cutRemap.removedFrames) / fps;
    const videoEncoder = await resolveStyledVideoEncoder(signal);
    const styledArgsInput = {
      inputPath: recording.filePath,
      outputPath,
      width: canvas.width,
      height: canvas.height,
      screenPadding: presentationStyle.screenPadding,
      screenCornerRadius: presentationStyle.screenCornerRadius,
      screenShadowEnabled: presentationStyle.screenShadowEnabled,
      screenShadowBlur: presentationStyle.screenShadowBlur,
      screenShadowOpacity: presentationStyle.screenShadowOpacity,
      screenShadowOffsetY: presentationStyle.screenShadowOffsetY,
      screenShadowOffsetX: presentationStyle.screenShadowOffsetX,
      backgroundStart,
      backgroundEnd,
      backgroundImagePath,
      backgroundGrid: isBackgroundGridOn(recording.presentation?.background),
      cursorAssPath: cursorLayer?.path,
      sourceWidth: recording.width,
      sourceHeight: recording.height,
      sourceFps: recording.fps,
      sourceTrimStartFrame: recording.sourceIn ?? 0,
      sourceTrimEndFrame: recording.sourceOut ?? recording.duration,
      timelineSegments: clipZoomPieces.segments,
      timelineDurationFrames: recording.timelineDurationFrames ?? null,
      timelineAudioSegments: includeTimelineAudio ? timelineAudioSegments : [],
      sourceHasAudio,
      zoomCropFilter: zoomLayer?.filterFragment ?? null,
      zoomSendcmdPath: zoomLayer?.path ?? null,
      screenCropPanFilter: cropPanLayer?.filterFragment ?? null,
      screenCropPanSendcmdPath: cropPanLayer?.path ?? null,
      sourceStabilizationTransform: sourceStabilization,
      cameraStabilizationTransform: cameraStabilization,
      // Camera set to Hidden: no bubble, as in the preview. A camera take still shows there.
      cameraInputPath: recording.presentation?.camera?.visible === false
        && !(recording.camera?.timelineSegments ?? []).some((segment) => segment?.inserted)
        ? null
        : recording.camera?.filePath ?? null,
      cameraSourceWidth: recording.camera?.width ?? null,
      cameraSourceHeight: recording.camera?.height ?? null,
      cameraSourceInFrames: recording.camera?.sourceInFrames ?? 0,
      cameraDelayFrames: recording.camera?.cameraClockVersion === 1 ? recording.camera.cameraDelayFrames ?? 0 : null,
      cameraDecodedDurationSeconds: cameraMediaTiming?.durationSeconds ?? recording.camera?.decodedDurationSeconds ?? null,
      cameraSourceStartSeconds,
      cameraTimelineSegments: recording.camera?.timelineSegments ?? [],
      cameraPresentation: recording.presentation?.camera ?? null,
      cameraFrame: recording.presentation?.cameraFrame ?? null,
      cameraCrop: recording.presentation?.cameraCrop ?? null,
      screenFrame: recording.presentation?.screenFrame ?? null,
      screenCrop: recording.presentation?.screenCrop ?? null,
      // The whole list with its source frame ranges — the filter chain time-gates
      // each region itself, unlike the canvas renderers which get a per-frame list.
      censorRegions: recording.presentation?.censorRegions ?? [],
      cutRanges: recording.cutRanges ?? [],
      outputDurationSeconds: durationSeconds,
    };
    useSimpleFastPath = canUseSimpleStyledExportFastPath({
      ...styledArgsInput,
      zoomCropFilter: zoomLayer?.filterFragment ?? null,
      zoomSendcmdPath: zoomLayer?.path ?? null,
    });
    if (useSimpleFastPath) {
      onProgress({
        phase: 'rendering-styled',
        progress: 0.01,
        fastPath: 'simple-styled',
      });
    }
    const styledArgs = (encoder) => {
      const args = {
        ...styledArgsInput,
        zoomCropFilter: zoomLayer?.filterFragment ?? null,
        zoomSendcmdPath: zoomLayer?.path ?? null,
        videoEncoder: encoder,
      };
      return useSimpleFastPath ? buildSimpleStyledExportArgs(args) : buildStyledExportArgs(args);
    };
    if (videoEncoder === STYLED_VIDEO_ENCODERS.NVENC) {
      onProgress({
        phase: 'rendering-styled',
        progress: 0.01,
        notice: 'Using NVIDIA NVENC for styled export encoding.',
        videoEncoder,
      });
    }
    let result = await run('ffmpeg', styledArgs(videoEncoder), {
      signal,
      onStdout: (chunk) => {
        const progress = parseFfmpegProgress(chunk, durationSeconds);
        if (progress !== null) {
          onProgress({ phase: 'rendering-styled', progress: 0.01 + progress * 0.98 });
        }
      },
    });
    if (!result.cancelled && result.code !== 0 && videoEncoder === STYLED_VIDEO_ENCODERS.NVENC) {
      await rm(outputPath, { force: true });
      onProgress({
        phase: 'rendering-styled',
        progress: 0.01,
        notice: 'NVIDIA NVENC styled export failed; retrying with CPU encoder.',
        videoEncoder: STYLED_VIDEO_ENCODERS.CPU,
        fallbackFrom: STYLED_VIDEO_ENCODERS.NVENC,
      });
      result = await run('ffmpeg', styledArgs(STYLED_VIDEO_ENCODERS.CPU), {
        signal,
        onStdout: (chunk) => {
          const progress = parseFfmpegProgress(chunk, durationSeconds);
          if (progress !== null) {
            onProgress({ phase: 'rendering-styled', progress: 0.01 + progress * 0.98 });
          }
        },
      });
    }
    if (result.cancelled) {
      await rm(outputPath, { force: true });
      return createCancelledExportResult({ outputPath, sourcePath: recording.filePath });
    }
    if (result.code !== 0) {
      throw new Error(`Styled export failed: ${result.stderr.trim()}`);
    }
  } finally {
    await overlay.cleanup();
    if (clipZoomPieces) await clipZoomPieces.cleanup();
  }
  const exported = await stat(outputPath);
  onProgress({ phase: 'complete', progress: 1 });

  return {
    outputPath,
    sourcePath: recording.filePath,
    bytes: exported.size,
    byteEqualCandidate: false,
    fastPath: useSimpleFastPath ? 'simple-styled' : null,
    layerTimings: overlay.timings,
  };
}

async function resolveStyledVideoEncoder(signal = null) {
  const requested = process.env.ROUGH_CUT_STYLED_VIDEO_ENCODER ?? process.env.ROUGH_CUT_STYLED_ENCODER ?? 'auto';
  if (requested === STYLED_VIDEO_ENCODERS.CPU) return STYLED_VIDEO_ENCODERS.CPU;
  if (requested === STYLED_VIDEO_ENCODERS.NVENC) return STYLED_VIDEO_ENCODERS.NVENC;
  if (requested !== 'auto') return STYLED_VIDEO_ENCODERS.CPU;
  if (!styledVideoEncoderPromise) {
    styledVideoEncoderPromise = ffmpegEncoderAvailable(STYLED_VIDEO_ENCODERS.NVENC, signal)
      .then((available) => (available ? STYLED_VIDEO_ENCODERS.NVENC : STYLED_VIDEO_ENCODERS.CPU))
      .catch(() => STYLED_VIDEO_ENCODERS.CPU);
  }
  return styledVideoEncoderPromise;
}

async function ffmpegEncoderAvailable(encoder, signal = null) {
  if (encoder !== STYLED_VIDEO_ENCODERS.NVENC) return false;
  const result = await run('ffmpeg', [
    '-hide_banner',
    '-f',
    'lavfi',
    '-i',
    'color=c=black:s=16x16:r=1:d=0.1',
    '-frames:v',
    '1',
    '-c:v',
    STYLED_VIDEO_ENCODERS.NVENC,
    '-preset',
    'p4',
    '-tune',
    'hq',
    '-rc',
    'vbr',
    '-cq',
    '19',
    '-b:v',
    '0',
    '-pix_fmt',
    'yuv420p',
    '-f',
    'null',
    '-',
  ], { signal });
  if (result.cancelled || result.code !== 0) return false;
  return true;
}

function createCancelledExportResult({ outputPath, sourcePath }) {
  return {
    outputPath,
    sourcePath,
    bytes: 0,
    byteEqualCandidate: false,
    cancelled: true,
  };
}

/**
 * Adds `audioGain` (clip volume x track volume) to a recording section's
 * export segment when it is not 100%; leaves the segment untouched otherwise.
 */
function sectionAudioGain(project) {
  const trackGain = audioLevelGain(getRecordingAudioLevel(project?.settings));
  return (segment, clip) => {
    const gain = combineGains(audioLevelGain(clip?.audio), trackGain);
    return gain === 1 ? segment : { ...segment, audioGain: gain };
  };
}

export function resolveTimelineExportRecording(project, recording, { exportScope = EXPORT_SCOPES.TIMELINE } = {}) {
  const timelineModel = selectPrimaryTimelineModel(project, recording?.assetId);
  if (!timelineModel || timelineModel.screenClips.length === 0) return null;
  const scope = normalizeExportScope(exportScope);
  const usedStartFrame = Math.min(...timelineModel.screenClips.map((clip) => clip.timelineIn));
  const usedEndFrame = Math.max(...timelineModel.screenClips.map((clip) => clip.timelineOut));
  const timelineOffset = scope === EXPORT_SCOPES.USED_CONTENT ? usedStartFrame : 0;
  const timelineDurationFrames = scope === EXPORT_SCOPES.USED_CONTENT
    ? Math.max(1, usedEndFrame - usedStartFrame)
    : timelineModel.timelineDurationFrames;
  const screenClips = timelineModel.screenClips.map((clip) => ({
    ...clip,
    timelineIn: clip.timelineIn - timelineOffset,
    timelineOut: clip.timelineOut - timelineOffset,
  }));
  const cameraClips = timelineModel.cameraClips.map((clip) => ({
    ...clip,
    timelineIn: clip.timelineIn - timelineOffset,
    timelineOut: clip.timelineOut - timelineOffset,
  }));
  const sourceIn = screenClips[0].sourceIn;
  const sourceOut = screenClips[screenClips.length - 1].sourceOut;
  // Sound level per section: the clip's own volume x the track volume, exactly
  // what the preview's gain nodes play. A section not at 100% sends the export
  // through the per-section path, the only one that can apply it (a plain copy
  // or a single-clip pass has no per-section audio).
  const withSectionGain = sectionAudioGain(project);
  const hasAudioGain = screenClips.some((clip) => withSectionGain({}, clip).audioGain !== undefined);
  const needsSegmentComposition = hasAudioGain
    || screenClips.length !== 1
    || screenClips[0].timelineIn !== 0
    || screenClips[0].timelineOut !== timelineDurationFrames
    || cameraClips.some((clip, index) => clip.timelineIn !== screenClips[index]?.timelineIn || clip.timelineOut !== screenClips[index]?.timelineOut);
  const timelineSegments = needsSegmentComposition
    ? screenClips.map((clip) => withSectionGain({
        timelineIn: clip.timelineIn,
        timelineOut: clip.timelineOut,
        sourceIn: clip.sourceIn,
        sourceOut: clip.sourceOut,
      }, clip))
    : [];
  const timingSegments = screenClips.map((clip) => withSectionGain({
    timelineIn: clip.timelineIn,
    timelineOut: clip.timelineOut,
    sourceIn: clip.sourceIn,
    sourceOut: clip.sourceOut,
  }, clip));
  const cameraTimelineSegments = needsSegmentComposition
    ? cameraClips.map((clip) => ({
        timelineIn: clip.timelineIn,
        timelineOut: clip.timelineOut,
        sourceIn: clip.sourceIn,
        sourceOut: clip.sourceOut,
      }))
    : [];
  // Zoom markers live in source-recording frames (the preview resolves them from the source
  // frame under the playhead), so they are moved onto the timeline through the clips before
  // anything on the timeline is built from them. A zoom whose footage was cut away is dropped,
  // exactly as the preview never shows it.
  const zoomMarkers = shiftMarkersForExport(
    mapSourceMarkersToTimeline(
      timelineModel.zoomMarkers.length > 0 ? timelineModel.zoomMarkers : recording.zoomMarkers,
      timingSegments,
    ),
    timelineOffset,
    timelineDurationFrames,
  );
  const cutRanges = shiftMarkersForExport(timelineModel.cutRanges, timelineOffset, timelineDurationFrames);
  const inserted = resolveInsertedExportSegments(timelineModel, {
    recording,
    timelineOffset,
    timelineDurationFrames,
    screenSegments: timingSegments,
    cameraSegments: cameraClips.map((clip) => ({ timelineIn: clip.timelineIn, timelineOut: clip.timelineOut, sourceIn: clip.sourceIn, sourceOut: clip.sourceOut })),
    withSectionGain,
  });

  return {
    ...recording,
    sourceIn,
    sourceOut,
    trimmedDuration: timelineDurationFrames,
    timelineDurationFrames,
    ...(inserted ?? {}),
    timelineSegments: inserted?.timelineSegments ?? timelineSegments,
    cursorEvents: mapCursorEventsToTimeline(recording.cursorEvents, timingSegments),
    // A moving screen crop is resolved in recording frames, like the preview,
    // so it keeps the unmapped cursor and the timeline→recording mapping.
    sourceCursorEvents: recording.cursorEvents,
    sourceTimingSegments: timingSegments,
    camera: recording.camera && (cameraClips[0] || inserted?.cameraTimelineSegments)
      ? {
          ...recording.camera,
          sourceInFrames: cameraClips[0]?.sourceIn ?? recording.camera.sourceInFrames ?? 0,
          timelineSegments: inserted?.cameraTimelineSegments ?? cameraTimelineSegments,
        }
      : recording.camera,
    zoomMarkers,
    // Caption lines on the timeline (the clips already carry any timeline offset).
    captionCues: [
      ...mapSourceMarkersToTimeline(getCaptions(project).cues, timingSegments),
      // Lines placed on added clips, already in timeline frames.
      ...clipOverlaysOnTimeline(timelineModel.document ?? project).captions
        .map((cue) => ({ ...cue, startFrame: cue.startFrame - timelineOffset, endFrame: cue.endFrame - timelineOffset })),
    ]
      .sort((left, right) => left.startFrame - right.startFrame)
      .map((cue) => ({
        ...cue,
        startFrame: clampFrame(cue.startFrame, 0, Math.max(0, timelineDurationFrames - 1)),
        endFrame: clampFrame(cue.endFrame, 1, timelineDurationFrames),
      }))
      .filter((cue) => cue.endFrame > cue.startFrame),
    cutRanges: cutRanges.length > 0 ? cutRanges : recording.cutRanges,
  };
}

/**
 * Sections that come from files other than the recording (inserted clips and camera
 * pickups). Each one carries its own `inputPath`, so the compositor gives it its own
 * seeked input. Only called when the project has inserted media; otherwise the
 * recording-only plan above is used untouched.
 */
function resolveInsertedExportSegments(timelineModel, { recording, timelineOffset, timelineDurationFrames, screenSegments, cameraSegments, withSectionGain = (segment) => segment }) {
  const document = timelineModel.document;
  if (!hasInsertedMedia(document)) return null;
  const inside = (clip) => clip.timelineOut - timelineOffset > 0 && clip.timelineIn - timelineOffset < timelineDurationFrames;
  const shifted = (clip) => ({
    timelineIn: clip.timelineIn - timelineOffset,
    timelineOut: clip.timelineOut - timelineOffset,
    sourceIn: clip.sourceIn,
    sourceOut: clip.sourceOut,
  });
  const insertedClips = listInsertedClips(document).filter(inside);
  if (insertedClips.length === 0) return null;
  const insertedPart = (clip) => ({ ...shifted(clip), inputPath: clip.filePath, inserted: true, hasAudio: clip.hasAudio, assetId: clip.assetId });
  const byTimeline = (left, right) => left.timelineIn - right.timelineIn || left.timelineOut - right.timelineOut;
  const timelineSegments = [
    ...screenSegments,
    ...insertedClips.filter((clip) => clip.lane === 'screen').map(insertedPart),
  ].sort(byTimeline);
  const insertedCamera = insertedClips.filter((clip) => clip.lane === 'camera').map(insertedPart);
  // A camera take covers the recording's camera (and voice) for its range; the
  // recording's own clips stay on their lanes, so they are left out only here.
  const takeRanges = insertedCamera.map((segment) => [segment.timelineIn, segment.timelineOut]);
  const cameraTimelineSegments = recording.camera || insertedCamera.length > 0
    ? [...withoutRanges(cameraSegments, takeRanges), ...insertedCamera].sort(byTimeline)
    : null;
  // Sound follows the audio lane itself: a pickup replaces the recording's sound
  // for its span, an inserted clip brings its own.
  const recordingGroupId = `linked:${recording.assetId}`;
  const audioTrack = document.timeline.tracks.find((track) => track.kind === 'audio' && track.enabled !== false && !track.muted
    && track.clips.some((clip) => clip.linkGroupId === recordingGroupId));
  const insertedSourceIds = new Set(insertedClips.map((clip) => `source:${clip.assetId}`));
  const audioClips = (audioTrack?.clips ?? []).filter(inside);
  const recordingAudio = audioClips.filter((clip) => clip.linkGroupId === recordingGroupId && !insertedSourceIds.has(clip.mediaId)).map((clip) => withSectionGain(shifted(clip), clip));
  const insertedAudio = insertedClips.filter((clip) => clip.lane === 'audio').map(insertedPart);
  // A camera take's voice, or a voice-over set to replace, mutes the recording under it.
  const voicedTakeRanges = insertedClips
    .filter((clip) => (clip.lane === 'camera' && clip.hasAudio) || (clip.kind === 'voice' && clip.voiceMode === 'replace'))
    .map((clip) => [clip.timelineIn - timelineOffset, clip.timelineOut - timelineOffset]);
  return {
    hasInsertedMedia: true,
    timelineSegments,
    timelineAudioSegments: [...withoutRanges(audioTrack ? recordingAudio : screenSegments, voicedTakeRanges), ...insertedAudio].sort(byTimeline),
    cameraTimelineSegments,
  };
}

/** Timeline sections with the given [in, out) spans cut out of them (source frames follow). */
function withoutRanges(segments, ranges) {
  return segments.flatMap((segment) => {
    let pieces = [segment];
    for (const [rangeIn, rangeOut] of ranges) {
      pieces = pieces.flatMap((piece) => {
        if (rangeOut <= piece.timelineIn || rangeIn >= piece.timelineOut) return [piece];
        const kept = [];
        if (rangeIn > piece.timelineIn) {
          kept.push({ ...piece, timelineOut: rangeIn, sourceOut: piece.sourceIn + (rangeIn - piece.timelineIn) });
        }
        if (rangeOut < piece.timelineOut) {
          kept.push({ ...piece, timelineIn: rangeOut, sourceIn: piece.sourceIn + (rangeOut - piece.timelineIn) });
        }
        return kept;
      });
    }
    return pieces;
  });
}

/** The plain look a raw export has: the screen lane, full frame, nothing drawn over it. */
function plainRawRecordingForTimeline(recording) {
  const presentation = recording.presentation ?? {};
  return {
    ...recording,
    cursorEvents: [],
    sourceCursorEvents: [],
    zoomMarkers: [],
    camera: null,
    captionCues: [],
    presentation: {
      ...presentation,
      zoom: { ...(presentation.zoom ?? {}), markers: [] },
      screenCrop: undefined,
      screenFrame: null,
      cameraFrame: null,
      censorRegions: presentation.censorRegions ?? [],
      framingRanges: [],
      background: {
        ...(presentation.background ?? {}),
        bgImage: null,
        bgPadding: 0,
        bgCornerRadius: 0,
        bgShadowEnabled: false,
        bgShadowOpacity: 0,
        bgInset: 0,
        bgGrid: false,
      },
    },
  };
}

function selectPrimaryTimelineModel(project, assetId) {
  if (!project?.timeline || !assetId) return null;
  const document = canonicalizeProjectDocument(project);
  const sourceId = resolvePrimaryTimelineSourceId(document.timeline.sources, assetId);
  if (!sourceId) return null;
  const cameraSourceId = `source:${assetId}:camera`;
  const linkedGroupId = `linked:${assetId}`;
  const screenClips = clipsForMedia(document.timeline.tracks, sourceId);
  const cameraClips = clipsForMedia(document.timeline.tracks, cameraSourceId);
  if (screenClips.length === 0) return null;
  // Same length the editor shows: end at the last content, never at the stale
  // import-time composition.duration (that padded trimmed exports with black).
  const timelineDurationFrames = Math.max(
    1,
    resolveTimelineLengthFrames(document.timeline, document.composition?.duration),
  );
  return {
    document,
    primarySourceId: sourceId,
    screenClips,
    cameraClips,
    timelineDurationFrames,
    cutRanges: markersForKind(document.timeline.markers, 'cut', linkedGroupId, timelineDurationFrames),
    // Not clamped to the timeline: these are source frames and may lie past (or before) it.
    zoomMarkers: markersForKind(document.timeline.markers, 'zoom', linkedGroupId, Number.MAX_SAFE_INTEGER)
      .map((marker) => marker.params?.marker && typeof marker.params.marker === 'object'
        ? { ...marker.params.marker, id: marker.id, startFrame: marker.startFrame, endFrame: marker.endFrame }
        : { id: marker.id, startFrame: marker.startFrame, endFrame: marker.endFrame }),
  };
}

function resolvePrimaryTimelineSourceId(sources, assetId) {
  if (!Array.isArray(sources)) return null;
  const matches = sources.filter((source) => source?.assetId === assetId);
  return matches.find((source) => source.id === `source:${assetId}:screen`)?.id
    ?? matches.find((source) => source.id === `source:${assetId}`)?.id
    ?? matches[0]?.id
    ?? null;
}

function clipsForMedia(tracks, mediaId) {
  if (!Array.isArray(tracks)) return [];
  return tracks
    .flatMap((track) => {
      if (track?.kind !== 'video' || track.enabled === false) return [];
      return (track.clips ?? [])
        .filter((clip) => clip?.mediaId === mediaId)
        .map((clip) => ({ ...clip, trackId: clip.trackId ?? track.id }));
    })
    .filter((clip) => clip.enabled !== false)
    .sort((left, right) => left.timelineIn - right.timelineIn || left.timelineOut - right.timelineOut || String(left.id).localeCompare(String(right.id)));
}

function markersForKind(markers, kind, linkedGroupId, durationFrames) {
  if (!Array.isArray(markers)) return [];
  return markers
    .filter((marker) => marker?.kind === kind && marker.linkedGroupId === linkedGroupId)
    .map((marker) => ({
      ...marker,
      startFrame: clampFrame(marker.startFrame, 0, Math.max(0, durationFrames - 1)),
      endFrame: clampFrame(marker.endFrame, 1, durationFrames),
    }))
    .filter((marker) => marker.endFrame > marker.startFrame)
    .sort((left, right) => left.startFrame - right.startFrame || left.endFrame - right.endFrame || String(left.id).localeCompare(String(right.id)));
}

function mapCursorEventsToTimeline(cursorEvents, segments) {
  if (!Array.isArray(cursorEvents) || segments.length === 0) return [];
  return cursorEvents.flatMap((event) => {
    if (!event || !Number.isFinite(event.frame)) return [];
    const frame = Math.round(event.frame);
    const segment = segments.find((candidate) => frame >= candidate.sourceIn && frame < candidate.sourceOut);
    if (!segment) return [];
    return [{
      ...event,
      frame: segment.timelineIn + (frame - segment.sourceIn),
    }];
  });
}

/**
 * Source-frame ranges → timeline-frame ranges through the clips (`segments` carry
 * timelineIn/Out and sourceIn/Out). A range spanning removed footage runs from its first
 * visible frame to its last; a range with no visible footage disappears.
 */
export function mapSourceMarkersToTimeline(markers, segments) {
  const ordered = [...(Array.isArray(segments) ? segments : [])].sort((a, b) => a.timelineIn - b.timelineIn);
  return (Array.isArray(markers) ? markers : []).flatMap((marker) => {
    if (!Number.isFinite(marker?.startFrame) || !Number.isFinite(marker?.endFrame)) return [];
    const visible = ordered.filter((segment) => marker.endFrame > segment.sourceIn && marker.startFrame < segment.sourceOut);
    if (visible.length === 0) return [];
    const first = visible[0];
    const last = visible[visible.length - 1];
    return [{
      ...marker,
      startFrame: first.timelineIn + Math.max(0, marker.startFrame - first.sourceIn),
      endFrame: last.timelineIn + (Math.min(marker.endFrame, last.sourceOut) - last.sourceIn),
    }];
  });
}

function shiftMarkersForExport(markers, timelineOffset, timelineDurationFrames) {
  return (Array.isArray(markers) ? markers : [])
    .map((marker) => ({
      ...marker,
      startFrame: marker.startFrame - timelineOffset,
      endFrame: marker.endFrame - timelineOffset,
    }))
    .map((marker) => ({
      ...marker,
      startFrame: clampFrame(marker.startFrame, 0, Math.max(0, timelineDurationFrames - 1)),
      endFrame: clampFrame(marker.endFrame, 1, timelineDurationFrames),
    }))
    .filter((marker) => marker.endFrame > marker.startFrame)
    .sort((left, right) => left.startFrame - right.startFrame || left.endFrame - right.endFrame || String(left.id).localeCompare(String(right.id)));
}

function uniqueSortedFrames(frames) {
  return [...new Set(frames.map((frame) => Math.max(0, Math.round(frame))).filter(Number.isFinite))]
    .sort((left, right) => left - right);
}

function cursorPositionAtFrame(cursorEvents, sourceFrame, sourceWidth, sourceHeight) {
  if (!Array.isArray(cursorEvents) || !Number.isFinite(sourceFrame)) return null;
  const event = [...cursorEvents]
    .filter((candidate) => candidate && Number.isFinite(candidate.frame) && candidate.frame <= sourceFrame)
    .sort((left, right) => right.frame - left.frame)[0];
  if (!event || !Number.isFinite(event.x) || !Number.isFinite(event.y)) return null;
  const width = Number.isFinite(sourceWidth) && sourceWidth > 0 ? sourceWidth : 1920;
  const height = Number.isFinite(sourceHeight) && sourceHeight > 0 ? sourceHeight : 1080;
  return {
    x: clampNumber(event.x / width, 0, 1),
    y: clampNumber(event.y / height, 0, 1),
  };
}

function summarizeCompositionFrame(frame, assetMap = new Map()) {
  const [backgroundStart, backgroundEnd] = getRecordingBackgroundColors(frame.backgroundLayer.style);
  const backgroundImagePath = resolveRendererPublicAsset(frame.backgroundLayer.style?.bgImage);
  const screenLayout = frame.screenLayer ? resolveHeadlessScreenLayout(frame) : null;
  const cameraLayout = frame.cameraLayer ? resolveHeadlessCameraLayout(frame) : null;
  const screenStyle = normalizePresentationStyle(frame.backgroundLayer.style);
  return {
    frameIndex: frame.frameIndex,
    timeSec: frame.timeSec,
    fps: frame.fps,
    mode: frame.mode,
    output: frame.output,
    timelineGap: frame.timelineGap,
    sourceFrame: frame.sourceFrame,
    background: {
      color: frame.backgroundLayer.color,
      startColor: backgroundStart,
      endColor: backgroundEnd,
      gradient: frame.backgroundLayer.style?.bgGradient ?? null,
      image: frame.backgroundLayer.style?.bgImage ?? null,
      imagePath: backgroundImagePath,
      imageUrl: backgroundImagePath ? pathToFileURL(backgroundImagePath).href : null,
      styleKind: frame.backgroundLayer.style?.bgGradient ? 'gradient' : 'color',
    },
    screen: frame.screenLayer
      ? {
          assetId: frame.screenLayer.assetId,
          sourcePath: assetSourcePath(assetMap.get(frame.screenLayer.assetId)),
          sourceUrl: assetSourceUrl(assetMap.get(frame.screenLayer.assetId)),
          sourceFrame: frame.screenLayer.sourceFrame,
          fps: frame.fps,
          sourceSize: frame.screenLayer.sourceSize,
          sourceViewport: frame.screenLayer.sourceViewport ?? null,
          crop: frame.screenLayer.crop ?? null,
          hasSourceViewport: Boolean(frame.screenLayer.sourceViewport),
          hasCrop: Boolean(frame.screenLayer.crop),
          frame: screenLayout?.frame ?? frame.screenLayer.frame ?? null,
          frameSource: screenLayout?.source ?? (frame.screenLayer.frame ? 'manual' : 'unknown'),
          style: {
            cornerRadius: screenStyle.screenCornerRadius,
            shadowEnabled: screenStyle.screenShadowEnabled,
            shadowBlur: screenStyle.screenShadowBlur,
            shadowOpacity: screenStyle.screenShadowOpacity,
            shadowOffsetX: screenStyle.screenShadowOffsetX,
            shadowOffsetY: screenStyle.screenShadowOffsetY,
          },
          zoomTransform: frame.screenLayer.zoomTransform,
          reducedMotion: frame.screenLayer.reducedMotion,
        }
      : null,
    camera: frame.cameraLayer
      ? {
          assetId: frame.cameraLayer.assetId,
          sourcePath: assetSourcePath(assetMap.get(frame.cameraLayer.assetId)),
          sourceUrl: assetSourceUrl(assetMap.get(frame.cameraLayer.assetId)),
          sourceFrame: frame.cameraLayer.sourceFrame,
          fps: frame.fps,
          sourceSize: frame.cameraLayer.sourceSize,
          sourceViewport: frame.cameraLayer.sourceViewport ?? null,
          crop: frame.cameraLayer.crop ?? null,
          visible: frame.cameraLayer.visible,
          frame: cameraLayout?.frame ?? frame.cameraLayer.frame ?? null,
          frameSource: cameraLayout?.source ?? (frame.cameraLayer.frame ? 'manual' : 'presentation'),
          radius: cameraLayout?.radius ?? 0,
          presentation: cameraLayout?.presentation ?? frame.cameraLayer.presentation ?? null,
          style: cameraLayout?.style ?? null,
          hasCrop: Boolean(frame.cameraLayer.crop),
        }
      : null,
    // Taken straight off the resolved render frame, already filtered to this
    // frame. The export must never do its own filtering, or it could disagree with
    // the preview about what is hidden.
    //
    // The position is resolved here too, so the canvas renderer downstream can stay
    // a plain "draw this rect" and needs no keyframe logic of its own — a second
    // implementation of the interpolation is exactly how the two export backends
    // would drift apart again.
    censorRegions: (frame.renderFrame?.censorRegions ?? []).map((region) => {
      const rect = resolveCensorRectAtFrame(region, frame.renderFrame?.censorSourceFrame ?? 0);
      if (!rect || rect === region.rect) return region;
      const { keyframes: _resolved, ...rest } = region;
      return { ...rest, rect };
    }),
    cursor: {
      sourceFrame: frame.cursorLayer.sourceFrame,
      sourcePosition: frame.cursorLayer.sourcePosition,
      visible: frame.cursorLayer.visible,
      style: frame.cursorLayer.style,
      sizePercent: frame.cursorLayer.sizePercent,
      offscreen: frame.cursorLayer.offscreen,
    },
    click: {
      sourceFrame: frame.clickLayer.sourceFrame,
      sourcePosition: frame.clickLayer.sourcePosition,
      visible: frame.clickLayer.visible,
      effect: frame.clickLayer.effect,
      soundEnabled: frame.clickLayer.soundEnabled,
    },
    motion: frame.motion,
  };
}

function assetSourcePath(asset) {
  return typeof asset?.filePath === 'string' && asset.filePath.length > 0 ? asset.filePath : null;
}

function assetSourceUrl(asset) {
  const sourcePath = assetSourcePath(asset);
  return sourcePath ? pathToFileURL(sourcePath).href : null;
}

/**
 * Censor filters for the styled (FFmpeg) export. (TASK-252)
 *
 * Inserted into the screen chain while the stream is still at SOURCE resolution,
 * BEFORE the zoom crop and before the cursor burn-in. That ordering is what makes
 * censors survive zoom and pan for free — the zoom filter crops the already-
 * censored frame — and keeps the cursor drawn on top of a censor, matching the
 * preview.
 *
 * Time gating uses `enable='between(t,start/fps,end/fps)'`, the same
 * source-frame-over-fps convention `buildZoomSendcmd` uses for its command
 * timestamps. If that convention is ever wrong under trims, zoom and censor are
 * wrong together and get fixed together, rather than drifting apart.
 *
 * ## The mosaic is `geq`, and must stay fork-free
 *
 * `solid` is one `drawbox`. `pixelate` is a `geq` that quantizes the sample
 * coordinate inside the region — a real mosaic, every block a flat colour — followed,
 * when softness > 0, by a second `geq` that box-averages inside the region to soften
 * the block edges. Blocks stay visible; that is the "blur over the pixelation" look.
 *
 * Every tap in the second pass is `clip()`-ed to the region bounds. That is what makes
 * it safe: the blur can only read pixels the mosaic already destroyed, so it cannot
 * pull real detail in from just outside the edge or smear the censor outward.
 * Measured: comparing the crisp mosaic to the blurred one through an identical format
 * path, zero pixels outside the region changed while 64% inside did.
 *
 * The obvious mosaic (`split` → `crop` → downscale → nearest-neighbour upscale →
 * `overlay`) **deadlocks** whenever zoom is active: the zoom `sendcmd`/`crop`
 * downstream pulls frames in a pattern that starves one split branch, and ffmpeg
 * parks at 0% CPU with an empty output file, forever. Measured directly: zoom +
 * split-mosaic hangs, zoom + single-filter completes, zoom with no censor completes.
 * `fifo` on the split branches does not help — it is a no-op in modern ffmpeg.
 *
 * `geq` also has to run on native yuv420p. Routing it through `gbrp` so one
 * expression could cover all planes shifted colour across ~4% of the whole frame, so
 * the luma and chroma expressions are written separately here: chroma planes are
 * half resolution in yuv420p, so their region bounds and block size are halved.
 *
 * Cost: roughly 30ms per 1080p frame, and only on projects that have censors.
 *
 * Do not replace this with split+overlay, and do not add a format conversion,
 * without re-running `scripts/smoke-censor-export.mjs` — it covers the zoomed case
 * specifically, because that is the one that hangs.
 */
export function buildCensorSourceFilters({
  censorRegions = [],
  sourceWidth,
  sourceHeight,
  fps,
  cutRanges = [],
  trimStartFrame = 0,
  inputLabel = '[base]',
  outputPrefix = 'censored',
} = {}) {
  const effectiveFps = fps > 0 ? fps : 30;
  const trimStart = Math.max(0, Math.round(Number(trimStartFrame) || 0));
  const cuts = (Array.isArray(cutRanges) ? cutRanges : [])
    .map((range) => ({
      startFrame: Math.round(Number(range?.startFrame) || 0),
      endFrame: Math.round(Number(range?.endFrame) || 0),
    }))
    .filter((range) => range.endFrame > range.startFrame)
    .sort((left, right) => left.startFrame - right.startFrame);

  /**
   * A source frame's position in the stream these filters actually see.
   *
   * The chain trims and then `select`s cut frames away, re-stamping timestamps,
   * *before* the censor filters run. Gating on raw source time therefore fires a
   * censor at the wrong moment in any trimmed or cut export — and a censor that
   * arrives late is a censor that shows the thing it exists to hide. Returns null
   * for a frame that was cut away and so never plays at all.
   */
  const toOutputFrame = (sourceFrame) => {
    if (sourceFrame < trimStart) return 0;
    let removed = 0;
    for (const range of cuts) {
      if (sourceFrame <= range.startFrame) break;
      if (sourceFrame < range.endFrame) return null;
      removed += range.endFrame - Math.max(range.startFrame, trimStart);
    }
    return Math.max(0, sourceFrame - trimStart - removed);
  };
  /** Same mapping for a span's exclusive end, which may land inside a cut. */
  const toOutputEnd = (sourceFrame) => {
    const direct = toOutputFrame(sourceFrame);
    if (direct !== null) return direct;
    // Ends inside a cut: it lasts until the cut swallows it.
    const range = cuts.find((entry) => sourceFrame > entry.startFrame && sourceFrame < entry.endFrame);
    return toOutputFrame(range.startFrame);
  };

  /**
   * Normalized rect → the integer source-pixel box the filters actually use.
   * Returns null for anything with no usable area.
   */
  const toPixelBox = (rect) => {
    if (!rect) return null;
    if (!(sourceWidth > 0) || !(sourceHeight > 0)) return null;
    const x1 = clampNumber(Number(rect.x), 0, 1);
    const y1 = clampNumber(Number(rect.y), 0, 1);
    const x2 = clampNumber(Number(rect.x) + Number(rect.w), 0, 1);
    const y2 = clampNumber(Number(rect.y) + Number(rect.h), 0, 1);
    // Drop degenerate regions BEFORE the even-pixel floor below. Applying the
    // floor first would turn a zero-area rect into a 2px censor, so a stray
    // click would leave a phantom box in the export.
    const rawW = Math.abs(x2 - x1) * sourceWidth;
    const rawH = Math.abs(y2 - y1) * sourceHeight;
    if (rawW < 2 || rawH < 2) return null;
    // Even pixel dimensions: odd crop sizes break some encoders and make the
    // mosaic downscale/upscale round unevenly.
    const x = Math.max(0, Math.round(Math.min(x1, x2) * sourceWidth));
    const y = Math.max(0, Math.round(Math.min(y1, y2) * sourceHeight));
    const w = Math.min(Math.max(2, Math.round(rawW / 2) * 2), sourceWidth - x);
    const h = Math.min(Math.max(2, Math.round(rawH / 2) * 2), sourceHeight - y);
    if (w < 2 || h < 2) return null;
    return { x, y, w, h };
  };

  // One entry per *span* of constant motion, not per region: see the note above on
  // why a moving censor is many short filters rather than one long expression.
  const usable = [];
  let regionCount = 0;
  for (const region of Array.isArray(censorRegions) ? censorRegions : []) {
    const style = {
      id: region?.id,
      mode: region?.mode === 'solid' ? 'solid' : 'pixelate',
      blockSize: Number.isFinite(region?.blockSize) && region.blockSize > 0 ? region.blockSize : 24,
      soften: region?.soften !== false,
      fillColor: typeof region?.fillColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(region.fillColor)
        ? region.fillColor
        : '#0b0f14',
      // Resolved through the shared helper, not derived here, so the export and the
      // preview cannot soften by different amounts.
      blurSpacing: resolveCensorBlurSpacing(region),
    };
    const startFrame = Math.max(0, Math.round(Number(region?.startFrame) || 0));
    const endFrame = Math.max(startFrame + 1, Math.round(Number(region?.endFrame) || 0));
    const before = usable.length;

    // Spans are split at cut boundaries as well as at keyframes. A span that
    // straddled a cut would otherwise interpolate across frames the viewer never
    // sees, so the censor would arrive at the far side already out of position.
    const spans = censorRegionIsAnimated(region)
      // Static, including the one-keyframe case: the resolver answers with the
      // keyframe's rect there, so a pinned censor lands where the preview shows it.
      ? censorKeyframeSegments({ ...region, startFrame, endFrame })
      : [{ startFrame, endFrame, fromRect: resolveCensorRectAtFrame(region, startFrame), toRect: resolveCensorRectAtFrame(region, startFrame) }];

    for (const segment of spans) {
      const pieces = [];
      let cursor = segment.startFrame;
      for (const cut of cuts) {
        if (cut.endFrame <= cursor || cut.startFrame >= segment.endFrame) continue;
        if (cut.startFrame > cursor) pieces.push([cursor, cut.startFrame]);
        cursor = Math.max(cursor, cut.endFrame);
      }
      if (cursor < segment.endFrame) pieces.push([cursor, segment.endFrame]);

      for (const [pieceStart, pieceEnd] of pieces) {
        const outStart = toOutputFrame(pieceStart);
        const outEnd = toOutputEnd(pieceEnd);
        // Wholly inside a cut: it never plays, so it needs no filter at all.
        if (outStart === null || outEnd === null || outEnd <= outStart) continue;
        const from = toPixelBox(resolveCensorRectAtFrame(region, pieceStart));
        const to = toPixelBox(resolveCensorRectAtFrame(region, pieceEnd));
        // A span is only usable if BOTH ends are: interpolating from or to a
        // degenerate box would sweep the censor through nothing.
        if (!from || !to) continue;
        if (style.mode === 'solid' && (from.x !== to.x || from.y !== to.y || from.w !== to.w || from.h !== to.h)) {
          // drawbox evaluates its geometry ONCE — there is no eval=frame for it — so
          // a time expression leaves the box parked while the target walks out from
          // under it. One box per frame is the only per-frame geometry it offers.
          // This also matches the preview exactly, which resolves per whole frame.
          for (let frame = pieceStart; frame < pieceEnd; frame += 1) {
            const box = toPixelBox(resolveCensorRectAtFrame(region, frame));
            if (!box) continue;
            const at = outStart + (frame - pieceStart);
            usable.push({ ...style, from: box, to: box, startSec: at / effectiveFps, endSec: (at + 1) / effectiveFps });
          }
          continue;
        }
        usable.push({
          ...style,
          from,
          to,
          startSec: outStart / effectiveFps,
          endSec: outEnd / effectiveFps,
        });
      }
    }
    if (usable.length > before) regionCount += 1;
  }

  if (usable.length === 0) return { filters: [], outputLabel: inputLabel, count: 0 };

  const filters = [];
  let current = inputLabel;
  // geq's lum/cb/cr expressions only mean anything on planar YUV. The timeline-
  // segment path hands us rgba, where those planes do not exist and the mosaic
  // would silently do nothing, so pin the format first. The chain converts back to
  // rgba downstream for the rounded-corner alpha, and the file encodes to yuv420p
  // regardless, so this costs nothing on the common path.
  if (usable.some((region) => region.mode === 'pixelate')) {
    const pinned = `[${outputPrefix}_yuv]`;
    filters.push(`${current}format=yuv420p${pinned}`);
    current = pinned;
  }
  usable.forEach((region, index) => {
    const enable = `enable='between(t,${formatFilterNumber(region.startSec)},${formatFilterNumber(region.endSec)})'`;
    const next = `[${outputPrefix}_${index}]`;

    // Geometry is a plain number while the censor is still, and a time expression
    // while it moves. Keeping the still case numeric is not just tidiness: geq
    // evaluates these per pixel, so an expression that always answers the same
    // number is paid for on every pixel of every frame for nothing.
    const span = region.endSec - region.startSec;
    const axis = (timeVar, from, to) => {
      if (from === to || !(span > 0)) return String(from);
      return `(${formatFilterNumber(from)}+(${formatFilterNumber(to - from)})*clip((${timeVar}-${formatFilterNumber(region.startSec)})/${formatFilterNumber(span)},0,1))`;
    };
    const moves = region.from.x !== region.to.x
      || region.from.y !== region.to.y
      || region.from.w !== region.to.w
      || region.from.h !== region.to.h;

    if (region.mode === 'solid') {
      const hex = region.fillColor.replace('#', '0x');
      // drawbox reads time as lowercase `t`. geq below reads it as uppercase `T`,
      // and each rejects the other's spelling outright.
      const box = ['x', 'y', 'w', 'h'].map((key) => {
        const value = axis('t', region.from[key], region.to[key]);
        return `${key}=${value.startsWith('(') ? `'${value}'` : value}`;
      }).join(':');
      filters.push(`${current}drawbox=${box}:color=${hex}@1:t=fill:${enable}${next}`);
    } else {
      // Quantize the sample coordinate to the block grid inside the region, and
      // sample the untouched pixel outside it. Chroma planes are half resolution.
      const block = Math.max(2, Math.round(region.blockSize / 2) * 2);
      const cblock = Math.max(1, Math.round(block / 2));
      // Luma bounds, then the same box in half-resolution chroma coordinates. Both
      // are strings so a moving censor can substitute an expression wherever a
      // still one substitutes a number, with no second copy of this algebra.
      const x = axis('T', region.from.x, region.to.x);
      const y = axis('T', region.from.y, region.to.y);
      const w = axis('T', region.from.w, region.to.w);
      const h = axis('T', region.from.h, region.to.h);
      const bounds = moves
        ? {
            loX: x,
            hiX: `((${x})+(${w})-1)`,
            loY: y,
            hiY: `((${y})+(${h})-1)`,
            cLoX: `((${x})/2)`,
            cHiX: `(((${x})+(${w}))/2-1)`,
            cLoY: `((${y})/2)`,
            cHiY: `(((${y})+(${h}))/2-1)`,
          }
        : {
            loX: String(region.from.x),
            hiX: String(region.from.x + region.from.w - 1),
            loY: String(region.from.y),
            hiY: String(region.from.y + region.from.h - 1),
            cLoX: String(Math.round(region.from.x / 2)),
            cHiX: String(Math.round(region.from.x / 2) + Math.max(1, Math.round(region.from.w / 2)) - 1),
            cLoY: String(Math.round(region.from.y / 2)),
            cHiY: String(Math.round(region.from.y / 2) + Math.max(1, Math.round(region.from.h / 2)) - 1),
          };
      const insideLuma = `between(X,${bounds.loX},${bounds.hiX})*between(Y,${bounds.loY},${bounds.hiY})`;
      const insideChroma = `between(X,${bounds.cLoX},${bounds.cHiX})*between(Y,${bounds.cLoY},${bounds.cHiY})`;
      const snap = (plane, ox, oy, size) =>
        `${plane}(${ox}+floor((X-${ox})/${size})*${size}+${size}/2,${oy}+floor((Y-${oy})/${size})*${size}+${size}/2)`;
      const expr = [
        `lum='if(${insideLuma},${snap('lum', bounds.loX, bounds.loY, block)},lum(X,Y))'`,
        `cb='if(${insideChroma},${snap('cb', bounds.cLoX, bounds.cLoY, cblock)},cb(X,Y))'`,
        `cr='if(${insideChroma},${snap('cr', bounds.cLoX, bounds.cLoY, cblock)},cr(X,Y))'`,
      ].join(':');

      const spacing = region.blurSpacing;
      if (spacing > 0) {
        // Second pass: soften the block edges by averaging inside the region. Every
        // tap is clipped to the region, so this only ever reads pixels the mosaic
        // above already destroyed — it cannot pull detail in from outside the edge,
        // and it cannot smear the censor outward.
        const mosaicLabel = `[${outputPrefix}_m${index}]`;
        filters.push(`${current}geq=${expr}:${enable}${mosaicLabel}`);
        const average = (plane, lo, hi, step) => {
          const clip = (coord, delta, low, high) => `clip(${coord}+(${delta}),${low},${high})`;
          const taps = [];
          for (const dx of [-step, 0, step]) {
            for (const dy of [-step, 0, step]) {
              taps.push(`${plane}(${clip('X', dx, lo.x, hi.x)},${clip('Y', dy, lo.y, hi.y)})`);
            }
          }
          return `(${taps.join('+')})/9`;
        };
        const chromaStep = Math.max(1, Math.round(spacing / 2));
        const lumaLo = { x: bounds.loX, y: bounds.loY };
        const lumaHi = { x: bounds.hiX, y: bounds.hiY };
        const chromaLo = { x: bounds.cLoX, y: bounds.cLoY };
        const chromaHi = { x: bounds.cHiX, y: bounds.cHiY };
        const blurExpr = [
          `lum='if(${insideLuma},${average('lum', lumaLo, lumaHi, spacing)},lum(X,Y))'`,
          `cb='if(${insideChroma},${average('cb', chromaLo, chromaHi, chromaStep)},cb(X,Y))'`,
          `cr='if(${insideChroma},${average('cr', chromaLo, chromaHi, chromaStep)},cr(X,Y))'`,
        ].join(':');
        filters.push(`${mosaicLabel}geq=${blurExpr}:${enable}${next}`);
      } else {
        filters.push(`${current}geq=${expr}:${enable}${next}`);
      }
    }
    current = next;
  });

  // Censors, not filters: a moving censor is many filters and the caller reports
  // this to the user as "how much is hidden".
  return { filters, outputLabel: current, count: regionCount };
}

export function buildStyledExportArgs({
  inputPath,
  outputPath,
  width = 1920,
  height = 1080,
  cursorAssPath = null,
  sourceWidth = null,
  sourceHeight = null,
  sourceFps = null,
  sourceTrimStartFrame = 0,
  sourceTrimEndFrame = null,
  timelineSegments = [],
  timelineDurationFrames = null,
  timelineAudioSegments = [],
  sourceHasAudio = false,
  screenPadding = 96,
  screenCornerRadius = 32,
  screenShadowEnabled = true,
  screenShadowBlur = 58,
  screenShadowOpacity = 0.2,
  screenShadowOffsetY = 34,
  screenShadowOffsetX = 0,
  backgroundStart = '#e8ebf0',
  backgroundEnd = '#f0e8e8',
  backgroundImagePath = null,
  backgroundGrid = false,
  censorRegions = [],
  zoomCropFilter = null,
  zoomSendcmdPath = null,
  screenCropPanFilter = null,
  screenCropPanSendcmdPath = null,
  sourceStabilizationTransform = null,
  cameraStabilizationTransform = null,
  cameraInputPath = null,
  cameraSourceWidth = null,
  cameraSourceHeight = null,
  cameraSourceInFrames = 0,
  cameraDelayFrames = null,
  cameraDecodedDurationSeconds = null,
  cameraSourceStartSeconds = 0,
  cameraTimelineSegments = [],
  cameraPresentation = null,
  cameraFrame: cameraFrameOverride = null,
  cameraCrop = null,
  screenFrame: screenFrameOverride = null,
  screenCrop = null,
  cutRanges = [],
  videoEncoder = STYLED_VIDEO_ENCODERS.CPU,
  outputDurationSeconds = null,
}) {
  const safePadding = clampNumber(screenPadding, 0, Math.min(width, height) / 2 - 2);
  const maxVideoWidth = Math.round(width - safePadding * 2);
  const maxVideoHeight = Math.round(height - safePadding * 2);
  const cropPercent = 1;
  const shadowBlur = Math.round(clampNumber(screenShadowBlur, 0, 120));
  const shadowOpacity = screenShadowEnabled ? clampNumber(screenShadowOpacity, 0, 0.8) : 0;
  const shadowOffsetY = Math.round(clampNumber(screenShadowOffsetY, 0, 120));
  const shadowOffsetX = Math.round(clampNumber(screenShadowOffsetX, -120, 120));
  const backgroundExpression = buildBackgroundExpression(backgroundStart, backgroundEnd);
  const fps = Number.isFinite(sourceFps) && sourceFps > 0 ? sourceFps : 30;
  const staticLoop = buildStaticLoopFilter(fps, outputDurationSeconds);
  // The faint grid is part of the background (behind the screen, shadow and camera), exactly as in the viewer.
  const gridStep = backgroundGrid ? `,${buildBackgroundGridFilter()}` : '';
  const backgroundFilter = backgroundImagePath
      ? [
        `nullsrc=s=${width}x${height}:r=1:d=1,format=rgb24,geq=${backgroundExpression},format=rgba[bg_base]`,
        `movie=${escapeFilterPath(backgroundImagePath)},scale=${width}:${height},format=rgba[bg_image]`,
        `[bg_base][bg_image]overlay=(W-w)/2:(H-h)/2${gridStep},${staticLoop}[bg]`,
      ]
    : [`nullsrc=s=${width}x${height}:r=1:d=1,format=rgb24,geq=${backgroundExpression},format=rgba${gridStep},${staticLoop}[bg]`];
  const trimStartFrame = Math.max(0, Math.round(sourceTrimStartFrame || 0));
  const trimEndFrame = Number.isFinite(sourceTrimEndFrame) ? Math.max(trimStartFrame + 1, Math.round(sourceTrimEndFrame)) : null;
  const trimDurationFrames = trimEndFrame === null ? null : trimEndFrame - trimStartFrame;
  const normalizedTimelineSegments = normalizeTimelineSegments(timelineSegments);
  const useTimelineSegments = normalizedTimelineSegments.length > 0;
  const normalizedTimelineAudioSegments = normalizeTimelineSegments(timelineAudioSegments);
  const useTimelineAudio = useTimelineSegments && normalizedTimelineAudioSegments.length > 0;
  const normalizedCameraTimelineSegments = normalizeTimelineSegments(cameraTimelineSegments);
  const useCameraTimelineSegments = Boolean(cameraInputPath) && useTimelineSegments && normalizedCameraTimelineSegments.length > 0;
  const timelineDuration = useTimelineSegments
    ? Math.max(
        1,
        Number.isFinite(timelineDurationFrames) ? Math.round(timelineDurationFrames) : 0,
        ...normalizedTimelineSegments.map((segment) => segment.timelineOut),
      )
    : null;
  const normalizedCutRanges = normalizeCutRanges(cutRanges, trimStartFrame, trimEndFrame);
  const cutFilter = buildCutSelectFilter(normalizedCutRanges, trimStartFrame);
  // Censors go on before the cursor burn-in and before the zoom crop, so the
  // cursor stays on top and the zoom carries the censor with the content.
  const censorLayer = buildCensorSourceFilters({
    censorRegions,
    sourceWidth,
    sourceHeight,
    fps,
    // The trim and the cut both run upstream of these filters and renumber the
    // frames, so the censor gates have to be expressed in the stream they will
    // actually see rather than in recording time.
    cutRanges: normalizedCutRanges,
    trimStartFrame,
    inputLabel: '[base]',
  });
  const screenInput = cursorAssPath ? '[with_cursor]' : censorLayer.outputLabel;
  const zoomActive = Boolean(zoomCropFilter && zoomSendcmdPath);
  const screenFrame = resolveScreenOverlayFrame(width, height, maxVideoWidth, maxVideoHeight, screenFrameOverride);
  const screenManualCropStep = buildCameraManualCropStep(screenCrop, sourceWidth, sourceHeight);
  const screenLayoutSourceWidth = screenManualCropStep && Number.isFinite(screenCrop?.width) && screenCrop.width > 0 ? screenCrop.width : sourceWidth;
  const screenLayoutSourceHeight = screenManualCropStep && Number.isFinite(screenCrop?.height) && screenCrop.height > 0 ? screenCrop.height : sourceHeight;
  const screenRenderSize = resolveContainedSize(screenLayoutSourceWidth, screenLayoutSourceHeight, screenFrame.w, screenFrame.h);
  const screenRadius = Math.round(clampNumber(screenCornerRadius, 0, Math.min(screenFrame.w, screenFrame.h) / 2));
  const screenScaleStep = `scale=${screenRenderSize.w}:${screenRenderSize.h}:force_original_aspect_ratio=decrease,pad=${screenRenderSize.w}:${screenRenderSize.h}:(ow-iw)/2:(oh-ih)/2:color=black@0,format=rgba`;
  const screenStep = zoomActive
    // The zoom window already lies inside the screen crop, so a second fixed
    // crop here would reach outside the zoomed frame (ffmpeg crashed on that).
    ? `${zoomCropFilter},sendcmd=f=${escapeFilterPath(zoomSendcmdPath)},${screenScaleStep}`
    // A crop that moves (follows the cursor / holds framing ranges): same size
    // as the manual crop, its x/y driven per frame.
    : screenManualCropStep && screenCropPanFilter && screenCropPanSendcmdPath
      ? `${screenCropPanFilter},sendcmd=f=${escapeFilterPath(screenCropPanSendcmdPath)},${screenScaleStep}`
      : `${screenManualCropStep ??`crop=iw*${cropPercent}:ih*${cropPercent}:(iw-ow)/2:(ih-oh)/2`},${screenScaleStep}`;
  const cameraFrame = cameraInputPath ? resolveCameraOverlayFrame(cameraPresentation, width, height, cameraFrameOverride) : null;
  const cameraTrim = Math.max(0, Math.round(cameraSourceInFrames));
  const virtualCameraClock = Number.isFinite(cameraDelayFrames);
  const boundaryHoldFrames = Math.floor(0.5 * fps);
  const cameraPadding = (headFrames, tailHoldFrames = boundaryHoldFrames) => {
    const head = Math.max(0, Math.round(headFrames));
    const cloneHead = Math.min(boundaryHoldFrames, head);
    const transparentHead = head - cloneHead;
    return `${head > 0 ? `,tpad=start_mode=clone:start=${cloneHead}${transparentHead > 0 ? `,tpad=start_mode=add:start=${transparentHead}:color=black@0` : ''}` : headFrames < 0 ? `,trim=start_frame=${-headFrames},setpts=PTS-STARTPTS` : ''},tpad=stop_mode=clone:stop=${Math.max(0, tailHoldFrames)},tpad=stop_mode=add:stop=${Math.max(1, timelineDuration ?? trimDurationFrames ?? 1)}:color=black@0,setpts=N/${formatFilterNumber(fps)}/TB`;
  };
  // tpad can inherit an EOF timestamp that omits its start padding. Rebase the
  // complete virtual frame sequence so cloned/transparent tails cannot jump
  // backward and be selected two frames early by overlay's timestamp sync.
  const cameraFrameFilter = virtualCameraClock ? `fps=${formatFilterNumber(fps)},setpts=PTS-STARTPTS,format=rgba${cameraPadding(cameraDelayFrames)}` : null;
  const cameraRadius = cameraFrame ? resolveCameraOverlayRadius(cameraPresentation, cameraFrame) : 0;
  const cameraAlpha = buildRoundedAlphaExpression(cameraRadius);
  const screenAlpha = buildRoundedAlphaExpression(screenRadius);
  const cameraManualCropStep = buildCameraManualCropStep(cameraCrop, cameraSourceWidth, cameraSourceHeight);
  const cameraScaleStep = cameraFrame
    ? `${cameraManualCropStep ? `${cameraManualCropStep},` : ''}scale=${cameraFrame.w}:${cameraFrame.h}:force_original_aspect_ratio=increase,crop=${cameraFrame.w}:${cameraFrame.h},format=rgba`
    : null;
  // Each segment gets its own seeked input so no branch buffers frames on another's
  // behalf — see the header on `buildTimelineVideoBaseFilters`. Input 0 stays the
  // unseeked original (audio still reads it) and the camera keeps index 1, so adding
  // these inputs afterwards leaves every existing index reference correct.
  // Skipped when stabilization is active: that filter is built off whole-input [0:v].
  const segmentInputBase = cameraInputPath ? 2 : 1;
  // Clips from outside the recording take the whole picture (the insert layer below),
  // so the screen lane composes only the recording and those spans are gaps in it.
  const screenTimelineSegments = normalizedTimelineSegments.filter((segment) => !segment.inputPath);
  const insertedPictureSegments = normalizedTimelineSegments.filter((segment) => segment.inputPath);
  const useSegmentInputs = useTimelineSegments
    && screenTimelineSegments.length > 1
    && !sourceStabilizationTransform?.transformPath;
  const segmentInputLabels = useSegmentInputs
    ? screenTimelineSegments.map((_segment, index) => `[${segmentInputBase + index}:v]`)
    : null;
  const segmentInputArgs = useSegmentInputs
    ? screenTimelineSegments.flatMap((segment) => [
        '-ss', formatFilterNumber(segment.sourceIn / fps),
        '-t', formatFilterNumber((Math.max(1, segment.sourceOut - segment.sourceIn) + SEGMENT_INPUT_TAIL_FRAMES) / fps),
        '-i', inputPath,
      ])
    : [];
  // The camera needs the same treatment for the same reason. Slicing one camera
  // input into several `trim` branches makes ffmpeg auto-split it, and a branch
  // whose segment starts minutes in has to buffer every frame until then while
  // concat drains the earlier branches — tens of GB of raw RGBA, which the
  // memory cap turns into a SIGKILL with no ffmpeg error line at all.
  // These inputs go last so the screen's indices stay put.
  const cameraSegmentInputBase = segmentInputBase + (useSegmentInputs ? screenTimelineSegments.length : 0);
  const hasInsertedCameraSegments = normalizedCameraTimelineSegments.some((segment) => segment.inputPath);
  const useCameraSegmentInputs = useCameraTimelineSegments
    && (hasInsertedCameraSegments || (normalizedCameraTimelineSegments.length > 1 && !cameraStabilizationTransform?.transformPath));
  const cameraSegmentInputLabels = useCameraSegmentInputs
    ? normalizedCameraTimelineSegments.map((_segment, index) => `[${cameraSegmentInputBase + index}:v]`)
    : null;
  // `trim=start_frame` counts from the camera's first frame, but `-ss` seeks the
  // container clock, and the camera stream rarely starts at exactly 0. Adding its
  // start offset back keeps the seek landing on the same frame the trim did.
  const cameraSegmentInputArgs = useCameraSegmentInputs
    ? normalizedCameraTimelineSegments.flatMap((segment) => segment.inputPath ? [
        // A camera pickup is its own file on its own clock: a plain seek into it.
        '-ss', formatFilterNumber(segment.sourceIn / fps),
        '-t', formatFilterNumber((Math.max(1, segment.sourceOut - segment.sourceIn) + SEGMENT_INPUT_TAIL_FRAMES) / fps),
        '-i', segment.inputPath,
      ] : [
        ...(virtualCameraClock ? ['-noaccurate_seek'] : []),
        '-seek_timestamp', '1',
        '-ss', formatCameraSeekSeconds(Math.max(0, cameraSourceStartSeconds + (virtualCameraClock
          ? Math.min(Math.max(0, segment.sourceIn - cameraDelayFrames), Number.isFinite(cameraDecodedDurationSeconds) ? Math.max(0, Math.round(cameraDecodedDurationSeconds * fps) - 1) : Infinity)
          : segment.sourceIn) / fps)),
        // The frame trim bounds virtual inputs. Input -t counts retained
        // keyframe preroll and would cut their desired VFR segment short.
        ...(!virtualCameraClock ? ['-t', formatFilterNumber((Math.max(1, segment.sourceOut - segment.sourceIn) + SEGMENT_INPUT_TAIL_FRAMES) / fps)] : []),
        '-i', cameraInputPath,
      ])
    : [];
  const sourceBaseFilters = useTimelineSegments
    ? buildTimelineVideoBaseFilters({
        segments: screenTimelineSegments,
        sourceWidth,
        sourceHeight,
        fps,
        durationFrames: timelineDuration,
        inputLabel: sourceStabilizationTransform?.transformPath ? '[source_stabilized]' : '[0:v]',
        segmentInputLabels,
        outputLabel: 'base',
      })
    : buildSingleClipBaseFilters({
        inputLabel: sourceStabilizationTransform?.transformPath ? '[source_stabilized]' : '[0:v]',
        fps,
        cutFilter,
        outputFrames: Number.isFinite(outputDurationSeconds) && outputDurationSeconds > 0 ? Math.round(outputDurationSeconds * fps) : null,
      });
  const sourceBaseTransformFilter = sourceStabilizationTransform?.transformPath
    ? `[0:v]${buildStabilizationTransformFilter({
      transformPath: sourceStabilizationTransform.transformPath,
      strength: sourceStabilizationTransform.strength,
    })}[source_stabilized]`
    : null;
  const cameraBaseFilters = useCameraTimelineSegments
    ? buildTimelineVideoBaseFilters({
        segments: normalizedCameraTimelineSegments,
        sourceWidth: cameraSourceWidth,
        sourceHeight: cameraSourceHeight,
        fps,
        durationFrames: timelineDuration,
        inputLabel: cameraStabilizationTransform?.transformPath ? '[camera_stabilized]' : '[1:v]',
        segmentInputLabels: cameraSegmentInputLabels,
        outputLabel: 'camera_base',
        transparent: true,
        sourceFrameFilter: cameraFrameFilter,
        segmentFrameFilters: virtualCameraClock || hasInsertedCameraSegments ? normalizedCameraTimelineSegments.map(segment => {
          if (segment.inputPath) {
            return insertedSegmentFrameFilter({ fps, width: cameraSourceWidth, height: cameraSourceHeight, frames: segment.sourceOut - segment.sourceIn, mode: 'cover' });
          }
          if (!virtualCameraClock) return null;
          const endFrame = Number.isFinite(cameraDecodedDurationSeconds) ? cameraDelayFrames + Math.round(cameraDecodedDurationSeconds * fps) : Infinity;
          // A seek past decoded media is seeded from its last frame. Count that
          // frame inside the remaining hold budget; after the budget every
          // seeded/padded frame is transparent, including the very first one.
          const afterMedia = segment.sourceIn >= endFrame;
          const remainingHold = Math.max(0, endFrame + boundaryHoldFrames - segment.sourceIn);
          const tailHold = afterMedia ? Math.max(0, remainingHold - 1) : boundaryHoldFrames;
          const hideSeed = afterMedia && remainingHold === 0 ? ',colorchannelmixer=aa=0' : '';
          // Retain keyframe preroll, then let the timestamp grid choose the frame
          // active at the seek instant. Accurate seek alone discards that frame
          // when a dropped/VFR frame leaves the target inside its display span.
          return `fps=${formatFilterNumber(fps)}:start_time=0,setpts=PTS-STARTPTS,format=rgba${cameraPadding(Math.max(0, cameraDelayFrames - segment.sourceIn), tailHold)}${hideSeed}`;
        }) : null,
      })
    : [];
  if (virtualCameraClock && useCameraTimelineSegments) {
    // concat can assign the next segment the same PTS as a one-frame part.
    // Canonical source ranges already define exact counts; give the assembled
    // camera those counts on one monotonic grid before compositor frame sync.
    cameraBaseFilters.push(`[camera_base]setpts=N/${formatFilterNumber(fps)}/TB[camera_clock]`);
  }
  const cameraBaseTransformFilter = cameraInputPath && cameraStabilizationTransform?.transformPath
    ? `[1:v]${buildStabilizationTransformFilter({
      transformPath: cameraStabilizationTransform.transformPath,
      strength: cameraStabilizationTransform.strength,
    })}[camera_stabilized]`
    : null;
  // Hidden ranges on a single un-split clip cut the video with `select`; the audio
  // must be cut over the same spans or it would drift (or, as before, vanish).
  const useCutAudio = !useTimelineAudio && !useTimelineSegments && normalizedCutRanges.length > 0 && Boolean(sourceHasAudio);
  // The insert layer: each added clip fitted whole into the picture, on the project
  // background, shown over everything below it (screen, cursor, zooms) for its span.
  // Every clip has its own seeked input; tpad holds its last frame so a variable-rate
  // file never comes up short and shifts the clips after it.
  const insertedPictureInputBase = cameraSegmentInputBase + (useCameraSegmentInputs ? normalizedCameraTimelineSegments.length : 0);
  const insertedPictureInputArgs = insertedPictureSegments.flatMap((segment) => [
    '-ss', formatFilterNumber(segment.sourceIn / fps),
    '-t', formatFilterNumber((Math.max(1, segment.sourceOut - segment.sourceIn) + SEGMENT_INPUT_TAIL_FRAMES) / fps),
    '-i', segment.inputPath,
  ]);
  const insertLayerFilters = insertedPictureSegments.length > 0
    ? [
        ...buildTimelineVideoBaseFilters({
          segments: insertedPictureSegments,
          sourceWidth: width,
          sourceHeight: height,
          fps,
          durationFrames: timelineDuration,
          segmentInputLabels: insertedPictureSegments.map((_segment, index) => `[${insertedPictureInputBase + index}:v]`),
          segmentFrameFilters: insertedPictureSegments.map((segment) => insertedSegmentFrameFilter({ fps, width, height, frames: segment.sourceOut - segment.sourceIn, mode: 'canvas' })),
          outputLabel: 'insert_pictures',
          transparent: true,
        }),
        '[bg]split=2[bg_main][bg_insert]',
        '[bg_insert][insert_pictures]overlay=0:0:shortest=1[insert_layer]',
      ]
    : [];
  const insertLayerEnable = insertedPictureSegments
    .map((segment) => `between(t,${formatFilterNumber(segment.timelineIn / fps)},${formatFilterNumber((segment.timelineOut - 0.5) / fps)})`)
    .join('+');
  // Inserted sound gets its own seeked input, after every video input.
  const audioSegmentInputBase = insertedPictureInputBase + insertedPictureSegments.length;
  const insertedAudioInputs = [];
  const audioInputLabels = normalizedTimelineAudioSegments.map((segment) => {
    if (!segment.inputPath) return null;
    insertedAudioInputs.push(segment);
    return `${audioSegmentInputBase + insertedAudioInputs.length - 1}:a`;
  });
  const audioSegmentInputArgs = useTimelineAudio
    ? insertedAudioInputs.flatMap((segment) => [
        '-ss', formatFilterNumber(segment.sourceIn / fps),
        '-t', formatFilterNumber((Math.max(1, segment.sourceOut - segment.sourceIn) + SEGMENT_INPUT_TAIL_FRAMES) / fps),
        '-i', segment.inputPath,
      ])
    : [];
  const audioFilters = useTimelineAudio
    ? buildTimelineAudioFilters({
        segments: normalizedTimelineAudioSegments,
        fps,
        durationFrames: timelineDuration,
        segmentInputLabels: audioInputLabels,
      })
    : useCutAudio
      ? [buildCutAudioFilter(normalizedCutRanges, trimStartFrame, fps)]
      : [];
  const screenCompositeFilters = [
    `${screenInput}${screenStep}[screen]`,
    `nullsrc=s=${screenRenderSize.w}x${screenRenderSize.h}:r=1:d=1,format=gray,geq=lum='${screenAlpha}',${staticLoop}[screen_mask]`,
    '[screen][screen_mask]alphamerge[rounded]',
    `nullsrc=s=${screenRenderSize.w}x${screenRenderSize.h}:r=1:d=1,format=rgba,geq=r='0':g='0':b='0':a='(${screenAlpha})*${formatFilterNumber(shadowOpacity)}',boxblur=${shadowBlur}:5,${staticLoop}[shadow]`,
    `${insertLayerFilters.length > 0 ? '[bg_main]' : '[bg]'}[shadow]overlay=${screenFrame.x}${shadowOffsetX === 0 ? '' : shadowOffsetX > 0 ? `+${shadowOffsetX}` : shadowOffsetX}:${screenFrame.y}+${shadowOffsetY}:shortest=1[with_shadow]`,
    `[with_shadow][rounded]overlay=${screenFrame.x}:${screenFrame.y}:shortest=1[${insertLayerFilters.length > 0 ? 'with_screen_base' : 'with_screen'}]`,
    ...(insertLayerFilters.length > 0 ? [`[with_screen_base][insert_layer]overlay=0:0:enable='${insertLayerEnable}'[with_screen]`] : []),
  ];
  const filter = [
    ...backgroundFilter,
    ...(sourceBaseTransformFilter ? [sourceBaseTransformFilter] : []),
    ...(cameraBaseTransformFilter ? [cameraBaseTransformFilter] : []),
    ...sourceBaseFilters,
    ...cameraBaseFilters,
    ...insertLayerFilters,
    ...audioFilters,
    ...censorLayer.filters,
    ...(cursorAssPath ? [`${censorLayer.outputLabel}subtitles=${escapeFilterPath(cursorAssPath)}[with_cursor]`] : []),
    ...screenCompositeFilters,
    ...(cameraFrame
      ? [
          useCameraTimelineSegments
            ? `${virtualCameraClock ? '[camera_clock]' : '[camera_base]'}${cameraScaleStep}[camera_scaled]`
            : `${cameraStabilizationTransform?.transformPath ? '[camera_stabilized]' : '[1:v]'}${cameraFrameFilter ?? `fps=${formatFilterNumber(fps)},setpts=PTS-STARTPTS`}${cameraTrim > 0 ? `,trim=start_frame=${cameraTrim},setpts=PTS-STARTPTS` : ''}${cutFilter},${cameraScaleStep}[camera_scaled]`,
          `nullsrc=s=${cameraFrame.w}x${cameraFrame.h}:r=1:d=1,format=gray,geq=lum='${cameraAlpha}',${staticLoop}[camera_mask]`,
          '[camera_scaled]split[camera_color][camera_alpha_source]',
          '[camera_alpha_source]alphaextract[camera_source_alpha]',
          '[camera_source_alpha][camera_mask]blend=all_mode=multiply[camera_alpha]',
          '[camera_color][camera_alpha]alphamerge[camera_rounded]',
          `[with_screen][camera_rounded]overlay=${cameraFrame.x}:${cameraFrame.y}:eof_action=pass:repeatlast=0,format=yuv420p[v]`,
        ]
      : ['[with_screen]format=yuv420p[v]']),
  ].join(';');

  return [
    '-y',
    '-progress',
    'pipe:1',
    '-nostats',
    ...(!useTimelineSegments && trimStartFrame > 0 ? ['-ss', formatFilterNumber(trimStartFrame / fps)] : []),
    ...(!useTimelineSegments && trimDurationFrames !== null ? ['-t', formatFilterNumber(trimDurationFrames / fps)] : []),
    '-i',
    inputPath,
    ...(cameraInputPath ? ['-i', cameraInputPath] : []),
    ...segmentInputArgs,
    ...cameraSegmentInputArgs,
    ...insertedPictureInputArgs,
    ...audioSegmentInputArgs,
    '-filter_complex',
    filter,
    '-map',
    '[v]',
    ...(useTimelineAudio || useCutAudio ? ['-map', '[a]'] : normalizedCutRanges.length === 0 && !useTimelineSegments ? ['-map', '0:a?'] : ['-an']),
    ...buildStyledVideoOutputArgs(videoEncoder),
    ...(useTimelineAudio ? ['-c:a', 'aac', '-b:a', '192k'] : ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000']),
    '-movflags',
    '+faststart',
    '-metadata',
    `rough_cut_style=canvas:${width}x${height}:studio-demo`,
    outputPath,
  ];
}

export function canUseSimpleStyledExportFastPath({
  backgroundImagePath = null,
  backgroundGrid = false,
  censorRegions = [],
  zoomCropFilter = null,
  zoomSendcmdPath = null,
  cameraInputPath = null,
  timelineSegments = [],
  timelineAudioSegments = [],
  cameraTimelineSegments = [],
  screenFrame = null,
  screenCrop = null,
  cameraFrame = null,
  cameraCrop = null,
  cutRanges = [],
  sourceStabilizationTransform = null,
  cameraStabilizationTransform = null,
} = {}) {
  if (backgroundImagePath) return false;
  // The fast path skips the screen chain the censor filters live in. Rather than
  // maintain a second censor implementation there, censored projects take the full
  // path — slower, and it actually hides what the user asked to hide.
  if (Array.isArray(censorRegions) && censorRegions.length > 0) return false;
  if (zoomCropFilter || zoomSendcmdPath) return false;
  if (cameraInputPath || cameraFrame || cameraCrop) return false;
  if (screenFrame || screenCrop) return false;
  if (Array.isArray(timelineSegments) && timelineSegments.length > 0) return false;
  if (Array.isArray(timelineAudioSegments) && timelineAudioSegments.length > 0) return false;
  if (Array.isArray(cameraTimelineSegments) && cameraTimelineSegments.length > 0) return false;
  if (Array.isArray(cutRanges) && cutRanges.length > 0) return false;
  if (sourceStabilizationTransform || cameraStabilizationTransform) return false;
  return true;
}

export function buildSimpleStyledExportArgs({
  inputPath,
  outputPath,
  width = 1920,
  height = 1080,
  cursorAssPath = null,
  backgroundGrid = false,
  sourceWidth = null,
  sourceHeight = null,
  sourceFps = null,
  sourceTrimStartFrame = 0,
  sourceTrimEndFrame = null,
  screenPadding = 96,
  screenCornerRadius = 32,
  screenShadowEnabled = true,
  screenShadowBlur = 58,
  screenShadowOpacity = 0.2,
  screenShadowOffsetY = 34,
  screenShadowOffsetX = 0,
  backgroundStart = '#e8ebf0',
  backgroundEnd = '#f0e8e8',
  videoEncoder = STYLED_VIDEO_ENCODERS.CPU,
  outputDurationSeconds = null,
}) {
  const safePadding = clampNumber(screenPadding, 0, Math.min(width, height) / 2 - 2);
  const maxVideoWidth = Math.round(width - safePadding * 2);
  const maxVideoHeight = Math.round(height - safePadding * 2);
  const shadowBlur = Math.round(clampNumber(screenShadowBlur, 0, 120));
  const shadowOpacity = screenShadowEnabled ? clampNumber(screenShadowOpacity, 0, 0.8) : 0;
  const shadowOffsetY = Math.round(clampNumber(screenShadowOffsetY, 0, 120));
  const shadowOffsetX = Math.round(clampNumber(screenShadowOffsetX, -120, 120));
  const backgroundExpression = buildBackgroundExpression(backgroundStart, backgroundEnd);
  const fps = Number.isFinite(sourceFps) && sourceFps > 0 ? sourceFps : 30;
  const staticLoop = buildStaticLoopFilter(fps, outputDurationSeconds);
  const trimStartFrame = Math.max(0, Math.round(sourceTrimStartFrame || 0));
  const trimEndFrame = Number.isFinite(sourceTrimEndFrame) ? Math.max(trimStartFrame + 1, Math.round(sourceTrimEndFrame)) : null;
  const trimDurationFrames = trimEndFrame === null ? null : trimEndFrame - trimStartFrame;
  const screenFrame = resolveScreenOverlayFrame(width, height, maxVideoWidth, maxVideoHeight, null);
  const screenRenderSize = resolveContainedSize(sourceWidth, sourceHeight, screenFrame.w, screenFrame.h);
  const screenRadius = Math.round(clampNumber(screenCornerRadius, 0, Math.min(screenFrame.w, screenFrame.h) / 2));
  const screenAlpha = buildRoundedAlphaExpression(screenRadius);
  const screenInput = cursorAssPath ? '[with_cursor]' : '[base]';
  const filters = [
    `nullsrc=s=${width}x${height}:r=1:d=1,format=rgb24,geq=${backgroundExpression},format=rgba${backgroundGrid ? `,${buildBackgroundGridFilter()}` : ''},${staticLoop}[bg]`,
    ...buildSingleClipBaseFilters({
      inputLabel: '[0:v]',
      fps,
      cutFilter: '',
      outputFrames: Number.isFinite(outputDurationSeconds) && outputDurationSeconds > 0 ? Math.round(outputDurationSeconds * fps) : null,
    }),
    ...(cursorAssPath ? [`[base]subtitles=${escapeFilterPath(cursorAssPath)}[with_cursor]`] : []),
    `${screenInput}scale=${screenRenderSize.w}:${screenRenderSize.h}:force_original_aspect_ratio=decrease,pad=${screenRenderSize.w}:${screenRenderSize.h}:(ow-iw)/2:(oh-ih)/2:color=black@0,format=rgba[screen]`,
    `nullsrc=s=${screenRenderSize.w}x${screenRenderSize.h}:r=1:d=1,format=gray,geq=lum='${screenAlpha}',${staticLoop}[screen_mask]`,
    '[screen][screen_mask]alphamerge[rounded]',
    `nullsrc=s=${screenRenderSize.w}x${screenRenderSize.h}:r=1:d=1,format=rgba,geq=r='0':g='0':b='0':a='(${screenAlpha})*${formatFilterNumber(shadowOpacity)}',boxblur=${shadowBlur}:5,${staticLoop}[shadow]`,
    `[bg][shadow]overlay=${screenFrame.x}${shadowOffsetX === 0 ? '' : shadowOffsetX > 0 ? `+${shadowOffsetX}` : shadowOffsetX}:${screenFrame.y}+${shadowOffsetY}:shortest=1[with_shadow]`,
    `[with_shadow][rounded]overlay=${screenFrame.x}:${screenFrame.y}:shortest=1,format=yuv420p[v]`,
  ];

  return [
    '-y',
    '-progress',
    'pipe:1',
    '-nostats',
    ...(trimStartFrame > 0 ? ['-ss', formatFilterNumber(trimStartFrame / fps)] : []),
    ...(trimDurationFrames !== null ? ['-t', formatFilterNumber(trimDurationFrames / fps)] : []),
    '-i',
    inputPath,
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[v]',
    '-map',
    '0:a?',
    ...buildStyledVideoOutputArgs(videoEncoder),
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-movflags',
    '+faststart',
    '-metadata',
    `rough_cut_style=canvas:${width}x${height}:studio-demo-fast`,
    outputPath,
  ];
}

export function buildHeadlessFrameExportArgs({
  framePattern,
  outputPath,
  width = 1920,
  height = 1080,
  fps = 30,
  durationSeconds = null,
  audioInputPath = null,
  timelineAudioSegments = [],
  videoEncoder = STYLED_VIDEO_ENCODERS.CPU,
} = {}) {
  if (!framePattern || typeof framePattern !== 'string') {
    throw new Error('Headless frame export requires a frame pattern');
  }
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const safeDuration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : null;
  const safeWidth = Number.isFinite(width) && width > 0 ? Math.round(width) : 1920;
  const safeHeight = Number.isFinite(height) && height > 0 ? Math.round(height) : 1080;
  const normalizedTimelineAudioSegments = normalizeTimelineSegments(timelineAudioSegments);
  const useTimelineAudio = Boolean(audioInputPath) && normalizedTimelineAudioSegments.length > 0 && safeDuration !== null;
  const audioFilters = useTimelineAudio
    ? buildTimelineAudioFilters({
        segments: normalizedTimelineAudioSegments,
        fps: safeFps,
        durationFrames: Math.max(1, Math.round(safeDuration * safeFps)),
        audioInputLabel: '1:a',
      })
    : [];
  return [
    '-y',
    '-progress',
    'pipe:1',
    '-nostats',
    '-framerate',
    formatFilterNumber(safeFps),
    '-start_number',
    '0',
    '-i',
    framePattern,
    ...(audioInputPath ? ['-i', audioInputPath] : []),
    ...(audioFilters.length > 0 ? ['-filter_complex', audioFilters.join(';')] : []),
    ...(safeDuration ? ['-t', formatFilterNumber(safeDuration)] : []),
    '-map',
    '0:v',
    ...(useTimelineAudio ? ['-map', '[a]'] : audioInputPath ? ['-map', '1:a?'] : ['-an']),
    ...buildStyledVideoOutputArgs(videoEncoder),
    ...(audioInputPath ? ['-c:a', 'aac', '-b:a', '192k'] : []),
    ...(audioInputPath && !useTimelineAudio ? ['-shortest'] : []),
    '-movflags',
    '+faststart',
    '-metadata',
    `rough_cut_style=experimental-headless:${safeWidth}x${safeHeight}:studio-demo`,
    outputPath,
  ];
}

function buildStaticLoopFilter(fps = 30, durationSeconds = null) {
  const fpsValue = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const duration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? `,trim=duration=${formatFilterNumber(durationSeconds)}` : '';
  // The still layers are generated at 1 fps. Trimming before `fps` quantises the length to whole
  // seconds (a 9.4 s timeline came out 9.0 s, since overlay=shortest follows these layers), so
  // the cut happens after they are already at the output frame rate.
  return `loop=loop=-1:size=1:start=0,fps=${formatFilterNumber(fpsValue)},setpts=N/${formatFilterNumber(fpsValue)}/TB${duration}`;
}

function buildStyledVideoOutputArgs(videoEncoder = STYLED_VIDEO_ENCODERS.CPU) {
  if (videoEncoder === STYLED_VIDEO_ENCODERS.NVENC) {
    return [
      '-c:v',
      STYLED_VIDEO_ENCODERS.NVENC,
      '-preset',
      'p4',
      '-tune',
      'hq',
      '-rc',
      'vbr',
      '-cq',
      '19',
      '-b:v',
      '0',
      '-pix_fmt',
      'yuv420p',
    ];
  }

  return [
    '-c:v',
    STYLED_VIDEO_ENCODERS.CPU,
    '-preset',
    'veryfast',
    '-crf',
    '18',
    '-pix_fmt',
    'yuv420p',
  ];
}

function resolveScreenOverlayFrame(canvasWidth, canvasHeight, defaultWidth, defaultHeight, normalizedFrame = null) {
  if (normalizedFrame && Number.isFinite(normalizedFrame.x) && Number.isFinite(normalizedFrame.y) && Number.isFinite(normalizedFrame.w) && Number.isFinite(normalizedFrame.h)) {
    const w = Math.max(2, Math.min(canvasWidth, Math.round(normalizedFrame.w * canvasWidth)));
    const h = Math.max(2, Math.min(canvasHeight, Math.round(normalizedFrame.h * canvasHeight)));
    return {
      x: Math.max(0, Math.min(canvasWidth - w, Math.round(normalizedFrame.x * canvasWidth))),
      y: Math.max(0, Math.min(canvasHeight - h, Math.round(normalizedFrame.y * canvasHeight))),
      w,
      h,
      custom: true,
    };
  }
  return {
    x: '(W-w)/2',
    y: '(H-h)/2',
    w: defaultWidth,
    h: defaultHeight,
    custom: false,
  };
}

/**
 * Size the (cropped) screen is drawn at in the styled export — the same maths
 * `buildStyledExportArgs` uses, so a moving crop can be cut at that size.
 */
export function resolveStyledScreenRenderSize({ width, height, screenPadding = 0, screenFrame = null, screenCrop = null, sourceWidth, sourceHeight }) {
  const safePadding = clampNumber(screenPadding, 0, Math.min(width, height) / 2 - 2);
  const maxVideoWidth = Math.round(width - safePadding * 2);
  const maxVideoHeight = Math.round(height - safePadding * 2);
  const frame = resolveScreenOverlayFrame(width, height, maxVideoWidth, maxVideoHeight, screenFrame);
  const cropped = buildCameraManualCropStep(screenCrop, sourceWidth, sourceHeight);
  const layoutWidth = cropped && Number.isFinite(screenCrop?.width) && screenCrop.width > 0 ? screenCrop.width : sourceWidth;
  const layoutHeight = cropped && Number.isFinite(screenCrop?.height) && screenCrop.height > 0 ? screenCrop.height : sourceHeight;
  return resolveContainedSize(layoutWidth, layoutHeight, frame.w, frame.h);
}

function resolveContainedSize(sourceWidth, sourceHeight, maxWidth, maxHeight) {
  const safeSourceWidth = Number.isFinite(sourceWidth) && sourceWidth > 0 ? sourceWidth : maxWidth;
  const safeSourceHeight = Number.isFinite(sourceHeight) && sourceHeight > 0 ? sourceHeight : maxHeight;
  const sourceAspect = safeSourceWidth / safeSourceHeight;
  const frameAspect = maxWidth / maxHeight;
  if (sourceAspect >= frameAspect) {
    return {
      w: maxWidth,
      h: Math.max(2, Math.round(maxWidth / sourceAspect)),
    };
  }
  return {
    w: Math.max(2, Math.round(maxHeight * sourceAspect)),
    h: maxHeight,
  };
}

function normalizeCutRanges(ranges, trimStartFrame, trimEndFrame) {
  const maxFrame = Number.isFinite(trimEndFrame) ? trimEndFrame : Number.POSITIVE_INFINITY;
  return (Array.isArray(ranges) ? ranges : [])
    .map((range) => {
      const startFrame = Math.max(trimStartFrame, Math.round(Number(range?.startFrame) || 0));
      const endFrame = Math.min(maxFrame, Math.round(Number(range?.endFrame) || 0));
      return endFrame > startFrame ? { startFrame, endFrame } : null;
    })
    .filter(Boolean)
    .sort((left, right) => left.startFrame - right.startFrame || left.endFrame - right.endFrame);
}

/**
 * Hidden ranges on a single un-split clip are removed from the video with `select`,
 * so everything built on timeline frames (cursor, zoom, graphics, output length)
 * must be moved to where that frame lands once the cut frames are gone. Frames
 * inside a cut collapse onto the cut's start. Segmented timelines already map
 * their frames, so they get the identity.
 */
export function buildCutFrameRemap(recording) {
  const identity = { active: false, removedFrames: 0, mapFrame: (frame) => frame };
  const hasSegments = Array.isArray(recording?.timelineSegments) && recording.timelineSegments.length > 0;
  if (hasSegments) return identity;
  const trimStart = Math.max(0, Math.round(Number(recording?.sourceIn) || 0));
  const trimEnd = Number.isFinite(recording?.sourceOut) ? recording.sourceOut : (Number.isFinite(recording?.duration) ? recording.duration : null);
  const merged = [];
  for (const range of normalizeCutRanges(recording?.cutRanges, trimStart, trimEnd)) {
    const start = range.startFrame - trimStart;
    const end = range.endFrame - trimStart;
    const last = merged[merged.length - 1];
    if (last && start <= last.end) last.end = Math.max(last.end, end);
    else merged.push({ start, end });
  }
  if (merged.length === 0) return identity;
  const removedFrames = merged.reduce((sum, range) => sum + (range.end - range.start), 0);
  const mapFrame = (frame) => {
    let shift = 0;
    for (const range of merged) {
      if (frame >= range.end) shift += range.end - range.start;
      else if (frame > range.start) shift += frame - range.start;
    }
    return Math.max(0, frame - shift);
  };
  return { active: true, removedFrames, mapFrame };
}

// An un-split clip reads the recording straight into the graph. Screen recordings can have uneven
// frame timing (a 0.27 s hole and 3213 frames in a 107.3 s recording), so the clip first lands on an
// even frame grid, exactly like the segmented path, and holds its last frame up to the planned
// length: the output is then the timeline length whatever the source's timestamps do (that
// recording came out 3210 frames instead of 3219).
function buildSingleClipBaseFilters({ inputLabel, fps, cutFilter, outputFrames }) {
  const grid = `${inputLabel}fps=${formatFilterNumber(fps)},setpts=PTS-STARTPTS${cutFilter}`;
  if (!Number.isFinite(outputFrames) || outputFrames <= 0) return [`${grid}[base]`];
  return [
    `${grid}[base_unpadded]`,
    `[base_unpadded]tpad=stop_mode=clone:stop_duration=${formatFilterNumber(outputFrames / fps)},trim=end_frame=${outputFrames},setpts=PTS-STARTPTS[base]`,
  ];
}

function buildCutSelectFilter(cutRanges, trimStartFrame) {
  if (!cutRanges.length) return '';
  const expressions = cutRanges.map((range) => {
    const start = Math.max(0, range.startFrame - trimStartFrame);
    const end = Math.max(start, range.endFrame - trimStartFrame - 1);
    return `between(n\\,${start}\\,${end})`;
  });
  return `,select='not(${expressions.join('+')})',setpts=N/FRAME_RATE/TB`;
}

// Audio twin of buildCutSelectFilter: `t` is relative to the trimmed input, the
// same origin the video's frame index `n` counts from.
function buildCutAudioFilter(cutRanges, trimStartFrame, fps) {
  const expressions = cutRanges.map((range) => {
    const start = formatFilterNumber(Math.max(0, range.startFrame - trimStartFrame) / fps);
    const end = formatFilterNumber(Math.max(0, range.endFrame - trimStartFrame) / fps);
    return `gte(t\\,${start})*lt(t\\,${end})`;
  });
  return `[0:a]aselect='not(${expressions.join('+')})',asetpts=N/SR/TB[a]`;
}

function normalizeTimelineSegments(segments) {
  return (Array.isArray(segments) ? segments : [])
    .map((segment) => {
      const timelineIn = Math.max(0, Math.round(Number(segment?.timelineIn) || 0));
      const timelineOut = Math.max(timelineIn + 1, Math.round(Number(segment?.timelineOut) || 0));
      const sourceIn = Math.max(0, Math.round(Number(segment?.sourceIn) || 0));
      const sourceOut = Math.max(sourceIn + 1, Math.round(Number(segment?.sourceOut) || 0));
      const duration = Math.min(timelineOut - timelineIn, sourceOut - sourceIn);
      if (!(duration > 0)) return null;
      const gain = Number(segment?.audioGain);
      const normalized = {
        timelineIn,
        timelineOut: timelineIn + duration,
        sourceIn,
        sourceOut: sourceIn + duration,
        // A section's own sound level (clip x track volume); absent = as recorded.
        ...(Number.isFinite(gain) && gain !== 1 ? { audioGain: Math.max(0, gain) } : {}),
      };
      // Sections from another file (inserted clips, camera pickups) keep their file.
      return typeof segment?.inputPath === 'string' && segment.inputPath
        ? { ...normalized, inputPath: segment.inputPath, hasAudio: segment.hasAudio !== false }
        : normalized;
    })
    .filter(Boolean)
    .sort((left, right) => left.timelineIn - right.timelineIn || left.timelineOut - right.timelineOut || left.sourceIn - right.sourceIn);
}

function isCompactRawTimelineSegments(segments, durationFrames) {
  const normalized = normalizeTimelineSegments(segments);
  const duration = Math.max(1, Math.round(Number(durationFrames) || 1));
  return normalized.length > 0
    && normalized[0].timelineIn === 0
    && normalized.every(
      (segment, index) =>
        index === 0
        || segment.timelineIn === normalized[index - 1].timelineOut,
    )
    && normalized[normalized.length - 1].timelineOut === duration;
}

// A seeked input is cut by `-t` on packet timestamps, which are decode-ordered: with B-frames the
// last few displayed frames of every segment fall outside the window and silently vanish (a
// 4-segment, 9.4 s timeline came out 9.0 s). The input therefore reads a few frames past the
// segment and the filter graph trims to the exact frame count.
const SEGMENT_INPUT_TAIL_FRAMES = 8;

function formatCameraSeekSeconds(seconds) {
  // Stream starts from ffprobe are rounded to microseconds. Seek just below
  // the decoded-frame boundary, never milliseconds beyond it: accurate seek
  // then keeps the requested frame rather than silently dropping it.
  return (Math.max(0, Math.floor((seconds - 0.000001) * 1e6)) / 1e6).toFixed(6);
}

function buildTimelineVideoBaseFilters({
  segments,
  sourceWidth,
  sourceHeight,
  fps,
  durationFrames,
  inputIndex = 0,
  inputLabel = null,
  segmentInputLabels = null,
  outputLabel = 'base',
  transparent = false,
  sourceFrameFilter = null,
  segmentFrameFilters = null,
} = {}) {
  const safeWidth = Math.max(2, Math.round(Number.isFinite(sourceWidth) ? sourceWidth : 1280));
  const safeHeight = Math.max(2, Math.round(Number.isFinite(sourceHeight) ? sourceHeight : 720));
  const sourceLabel = inputLabel ?? `[${inputIndex}:v]`;
  const totalFrames = Math.max(1, Math.round(durationFrames || 1));
  const filters = [];
  const labels = [];
  let cursor = 0;
  let partIndex = 0;
  const pushGap = (frames) => {
    if (frames <= 0) return;
    const label = `${outputLabel}_gap_${partIndex++}`;
    filters.push(`color=c=${transparent ? 'black@0' : 'black'}:s=${safeWidth}x${safeHeight}:r=${fps}:d=${formatFilterNumber(frames / fps)},format=rgba[${label}]`);
    labels.push(`[${label}]`);
  };
  // Screen recordings can have uneven frame timing (a 15.6 s clip with 461 frames). Frame numbers are
  // what the timeline counts, so each branch first lands on an even grid; otherwise `trim` counts
  // frames that are further apart than 1/fps and the output runs long (15.57 s planned, 15.83 s out).
  segments.forEach((segment, index) => {
    pushGap(segment.timelineIn - cursor);
    const segmentLabel = `${outputLabel}_seg_${index}`;
    if (segmentInputLabels) {
      // The input is already seeked to this segment, so there is nothing left to trim
      // and — crucially — nothing for this branch to buffer while concat drains another.
      filters.push(`${segmentInputLabels[index]}${segmentFrameFilters?.[index] ?? `fps=${formatFilterNumber(fps)},setpts=PTS-STARTPTS`},trim=end_frame=${Math.max(1, segment.sourceOut - segment.sourceIn)},format=rgba[${segmentLabel}]`);
    } else {
      filters.push(`${sourceLabel}${sourceFrameFilter ?? `fps=${formatFilterNumber(fps)}`},trim=start_frame=${segment.sourceIn}:end_frame=${segment.sourceOut},setpts=PTS-STARTPTS,format=rgba[${segmentLabel}]`);
    }
    labels.push(`[${segmentLabel}]`);
    cursor = segment.timelineOut;
  });
  pushGap(totalFrames - cursor);
  // A source whose video is shorter than the project says (recordings whose video stream stops a
  // few frames before the audio) would end the picture before the sound. Hold the last frame up
  // to the planned length; `trim` caps it, so a source that is long enough is untouched.
  const joinedLabel = transparent ? outputLabel : `${outputLabel}_unpadded`;
  if (labels.length === 1) {
    filters.push(`${labels[0]}copy[${joinedLabel}]`);
  } else {
    filters.push(`${labels.join('')}concat=n=${labels.length}:v=1:a=0[${joinedLabel}]`);
  }
  if (!transparent) {
    filters.push(`[${joinedLabel}]tpad=stop_mode=clone:stop_duration=${formatFilterNumber(totalFrames / fps)},trim=end_frame=${totalFrames},setpts=PTS-STARTPTS[${outputLabel}]`);
  }
  return filters;
}

/**
 * Video filter for a section that comes from another file: constant frame rate,
 * fitted to the lane's frame size, and padded with its last frame so it always
 * yields exactly `frames` frames.
 */
function insertedSegmentFrameFilter({ fps, width, height, frames, mode }) {
  const w = Math.max(2, Math.round(Number.isFinite(width) ? width : 1280));
  const h = Math.max(2, Math.round(Number.isFinite(height) ? height : 720));
  const fit = mode === 'cover'
    ? `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`
    // Fitted whole; the empty sides stay clear so the background shows through.
    : `scale=${w}:${h}:force_original_aspect_ratio=decrease,format=rgba,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=black@0`;
  return `fps=${formatFilterNumber(fps)},setpts=PTS-STARTPTS,${fit},setsar=1,tpad=stop_mode=clone:stop=${Math.max(1, Math.round(frames))}`;
}

function buildTimelineAudioFilters({ segments, fps, durationFrames, audioInputLabel = '0:a', segmentInputLabels = null }) {
  const durationSeconds = formatFilterNumber(Math.max(1, Math.round(durationFrames || 1)) / fps);
  const filters = [`anullsrc=channel_layout=stereo:sample_rate=48000:d=${durationSeconds}[audio_blank]`];
  const labels = ['[audio_blank]'];
  segments.forEach((segment, index) => {
    const label = `audio_seg_${index}`;
    const start = formatFilterNumber(segment.sourceIn / fps);
    const end = formatFilterNumber(segment.sourceOut / fps);
    const delayMs = Math.max(0, Math.round((segment.timelineIn / fps) * 1000));
    const duration = (segment.sourceOut - segment.sourceIn) / fps;
    const { fadeInFrames, fadeOutFrames } = timelineJoinFadeFrames(
      segments,
      index,
    );
    const joinFilters = [];
    if (fadeInFrames > 0) {
      joinFilters.push(
        `afade=t=in:st=0:d=${formatFilterNumber(fadeInFrames / fps)}`,
      );
    }
    if (fadeOutFrames > 0) {
      joinFilters.push(
        `afade=t=out:st=${formatFilterNumber(
          Math.max(0, duration - fadeOutFrames / fps),
        )}:d=${formatFilterNumber(fadeOutFrames / fps)}`,
      );
    }
    // The section's own level (clip x track volume), same gain the preview plays.
    const gainFilter = exportGainFilter(segment.audioGain ?? 1);
    if (gainFilter) joinFilters.push(gainFilter);
    // A section with its own seeked input starts at its first sample.
    const ownInput = segmentInputLabels?.[index] ?? null;
    filters.push(
      `[${ownInput ?? audioInputLabel}]atrim=start=${ownInput ? 0 : start}:end=${ownInput ? formatFilterNumber(duration) : end},asetpts=PTS-STARTPTS${
        joinFilters.length > 0 ? `,${joinFilters.join(',')}` : ''
      },adelay=${delayMs}:all=1[${label}]`,
    );
    labels.push(`[${label}]`);
  });
  // Boosted sound (over 100%) is peak-limited so it cannot clip harshly.
  const boosted = needsBoostLimiter(segments.map((segment) => segment.audioGain ?? 1));
  filters.push(`${labels.join('')}amix=inputs=${labels.length}:duration=first:dropout_transition=0:normalize=0[${boosted ? 'a_boosted' : 'a'}]`);
  if (boosted) filters.push(`[a_boosted]${EXPORT_BOOST_LIMITER}[a]`);
  return filters;
}

function resolveRendererPublicAsset(assetPath) {
  if (!assetPath || typeof assetPath !== 'string') return null;
  if (assetPath.includes('..') || assetPath.startsWith('/') || /^[a-zA-Z]+:/.test(assetPath)) return null;
  const builtPath = resolve(__dirname, '../../dist/renderer', assetPath);
  const sourcePath = resolve(__dirname, '../renderer/public', assetPath);
  if (existsSync(builtPath)) return builtPath;
  if (existsSync(sourcePath)) return sourcePath;
  return null;
}

export function buildRawTrimExportArgs({ inputPath, outputPath, startFrame = 0, endFrame, fps = 30 }) {
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const safeStart = Math.max(0, Math.round(startFrame || 0));
  const safeEnd = Math.max(safeStart + 1, Math.round(endFrame));
  return [
    '-y',
    '-ss',
    formatFilterNumber(safeStart / safeFps),
    '-t',
    formatFilterNumber((safeEnd - safeStart) / safeFps),
    '-i',
    inputPath,
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    outputPath,
  ];
}

export function buildRawTimelineExportArgs({
  inputPath,
  outputPath,
  sourceWidth,
  sourceHeight,
  fps = 30,
  durationFrames,
  segments = [],
  includeAudio = false,
  stabilization = null,
}) {
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const normalizedSegments = normalizeTimelineSegments(segments);
  const safeDurationFrames = Math.max(
    1,
    Math.round(durationFrames || 1),
    ...normalizedSegments.map((segment) => segment.timelineOut),
  );
  const stabilizedInputLabel = stabilization?.transformPath
    ? '[source_stabilized]'
    : '[0:v]';
  const videoFilters = buildTimelineVideoBaseFilters({
    segments: normalizedSegments,
    sourceWidth,
    sourceHeight,
    fps: safeFps,
    durationFrames: safeDurationFrames,
    inputLabel: stabilizedInputLabel,
    outputLabel: 'base',
  });
  const stabilizationFilter = stabilization?.transformPath
    ? `[0:v]${buildStabilizationTransformFilter({
        transformPath: stabilization.transformPath,
        strength: stabilization.strength,
      })}[source_stabilized]`
    : null;
  const audioFilters = includeAudio
    ? buildTimelineAudioFilters({
        segments: normalizedSegments,
        fps: safeFps,
        durationFrames: safeDurationFrames,
      })
    : [];
  const filter = [
    ...(stabilizationFilter ? [stabilizationFilter] : []),
    ...videoFilters,
    ...audioFilters,
  ].join(';');

  return [
    '-y',
    '-progress',
    'pipe:1',
    '-nostats',
    '-i',
    inputPath,
    '-filter_complex',
    filter,
    '-map',
    '[base]',
    ...(includeAudio ? ['-map', '[a]'] : ['-an']),
    ...buildStyledVideoOutputArgs(STYLED_VIDEO_ENCODERS.CPU),
    ...(includeAudio ? ['-c:a', 'aac', '-b:a', '192k'] : []),
    '-movflags',
    '+faststart',
    '-metadata',
    'rough_cut_style=raw-timeline',
    outputPath,
  ];
}

export function buildRawStabilizedTrimExportArgs({
  inputPath,
  outputPath,
  startFrame = 0,
  endFrame = null,
  fps = 30,
  transformPath = '',
  strength = 50,
}) {
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const safeStart = Math.max(0, Math.round(startFrame || 0));
  const safeEnd = Number.isFinite(endFrame) ? Math.max(safeStart + 1, Math.round(endFrame)) : safeStart + 1;
  const settings = stabilizationSettings(strength);
  return [
    '-y',
    '-i',
    inputPath,
    '-ss',
    formatFilterNumber(safeStart / safeFps),
    '-t',
    formatFilterNumber((safeEnd - safeStart) / safeFps),
    '-vf',
    buildStabilizationTransformFilter({
      transformPath,
      strength: settings.strength,
      smoothing: settings.smoothing,
      optzoom: settings.optzoom,
    }),
    '-c:v',
    STYLED_VIDEO_ENCODERS.CPU,
    '-preset',
    'veryfast',
    '-crf',
    '18',
    '-c:a',
    'copy',
    '-movflags',
    '+faststart',
    outputPath,
  ];
}

function resolveCameraOverlayFrame(camera = null, canvasWidth, canvasHeight, normalizedFrame = null) {
  if (normalizedFrame && Number.isFinite(normalizedFrame.x) && Number.isFinite(normalizedFrame.y) && Number.isFinite(normalizedFrame.w) && Number.isFinite(normalizedFrame.h)) {
    const w = Math.max(2, Math.round(normalizedFrame.w * canvasWidth));
    const h = Math.max(2, Math.round(normalizedFrame.h * canvasHeight));
    return constrainCameraShapeFrame({
      x: Math.max(0, Math.round(normalizedFrame.x * canvasWidth)),
      y: Math.max(0, Math.round(normalizedFrame.y * canvasHeight)),
      w,
      h,
    }, camera, canvasWidth, canvasHeight);
  }
  const rect = getCameraLayoutRect(
    { ...createDefaultCameraPresentation(), ...(camera ?? {}) },
    canvasWidth,
    canvasHeight,
  );
  return constrainCameraShapeFrame({
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    w: Math.round(rect.width),
    h: Math.round(rect.height),
  }, camera, canvasWidth, canvasHeight);
}

function buildCameraManualCropStep(crop = null, sourceWidth = null, sourceHeight = null) {
  const rect = resolveManualCropRect(crop, sourceWidth, sourceHeight);
  return rect ? `crop=${rect.w}:${rect.h}:${rect.x}:${rect.y}` : null;
}

function resolveManualCropRect(crop = null, sourceWidth = null, sourceHeight = null) {
  if (!crop?.enabled) return null;
  const sourceW = Number.isFinite(sourceWidth) && sourceWidth > 0 ? Math.round(sourceWidth) : null;
  const sourceH = Number.isFinite(sourceHeight) && sourceHeight > 0 ? Math.round(sourceHeight) : null;
  let w = Math.max(1, Math.round(Number(crop.width) || 1));
  let h = Math.max(1, Math.round(Number(crop.height) || 1));
  let x = Math.max(0, Math.round(Number(crop.x) || 0));
  let y = Math.max(0, Math.round(Number(crop.y) || 0));
  if (sourceW !== null) {
    w = Math.max(1, Math.min(w, sourceW));
    x = Math.max(0, Math.min(x, sourceW - w));
  }
  if (sourceH !== null) {
    h = Math.max(1, Math.min(h, sourceH));
    y = Math.max(0, Math.min(y, sourceH - h));
  }
  return { x, y, w, h };
}

function constrainCameraShapeFrame(frame, camera = null, canvasWidth, canvasHeight) {
  if (camera?.shape !== 'circle') return frame;
  const size = Math.max(2, Math.min(frame.w, frame.h, canvasWidth, canvasHeight));
  return {
    x: Math.max(0, Math.min(canvasWidth - size, Math.round(frame.x + (frame.w - size) / 2))),
    y: Math.max(0, Math.min(canvasHeight - size, Math.round(frame.y + (frame.h - size) / 2))),
    w: size,
    h: size,
  };
}

function resolveCameraOverlayRadius(camera = null, frame) {
  if (camera?.shape === 'square') return 0;
  if (camera?.shape === 'circle') return Math.min(frame.w, frame.h) / 2;
  return Math.round((Math.min(frame.w, frame.h) / 2) * clampNumber((camera?.roundness ?? 50) / 100, 0, 1));
}

export function parseFfmpegProgress(chunk, durationSeconds) {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return null;
  const text = String(chunk);
  const match = text.match(/out_time_(?:us|ms)=(\d+)/);
  if (!match) return null;
  const elapsedSeconds = Number(match[1]) / 1_000_000;
  if (!Number.isFinite(elapsedSeconds)) return null;
  return clampNumber(elapsedSeconds / durationSeconds, 0, 1);
}

export function buildBackgroundExpression(startColor = '#e8ebf0', endColor = '#f0e8e8') {
  const defaultStart = parseHexColor('#e8ebf0');
  const defaultEnd = parseHexColor('#f0e8e8');
  const parsedStart = parseHexColor(startColor);
  const parsedEnd = parseHexColor(endColor);
  const start = parsedStart && parsedEnd ? parsedStart : defaultStart;
  const end = parsedStart && parsedEnd ? parsedEnd : defaultEnd;
  return [
    `r='${start.r}+${end.r - start.r}*X/W'`,
    `g='${start.g}+${end.g - start.g}*X/W'`,
    `b='${start.b}+${end.b - start.b}*X/W'`,
  ].join(':');
}

function parseHexColor(color) {
  const match = String(color).match(/^#([0-9a-fA-F]{6})$/);
  if (!match) return null;
  const value = Number.parseInt(match[1], 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function toHexByte(value) {
  return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0');
}

function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
}

function clampFrame(value, min, max) {
  const frame = Number.isFinite(value) ? Math.round(value) : min;
  return Math.max(min, Math.min(max, frame));
}

function formatFilterNumber(value) {
  return Number(value).toFixed(3).replace(/\.?0+$/, '');
}

// Default cap on dialogue lines emitted by the ASS cursor layer. Each event
// is one Dialogue line; libass copes well into the tens of thousands. 30k
// covers ~16 minutes at the 33ms cursor sample rate without striding, which
// is enough for the long-form recordings TASK-072 is targeting. Beyond that,
// stride sampling kicks in *and we surface a notice* — silent downsampling
// is the bug that TASK-072 closes.
export const DEFAULT_MAX_CURSOR_ASS_EVENTS = 30_000;

export async function createCursorSubtitleLayer({ cursorEvents = [], width, height, fps = 30, durationFrames = null, onDownsampleNotice = null } = {}) {
  const summary = { downsampled: false, originalEvents: 0, sampledEvents: 0, stride: 1 };
  const ass = buildCursorAss({
    cursorEvents,
    width,
    height,
    fps,
    durationFrames,
    onDownsampleNotice: (info) => {
      summary.downsampled = true;
      summary.originalEvents = info.originalEvents;
      summary.sampledEvents = info.sampledEvents;
      summary.stride = info.stride;
      console.warn(`[cursor-ass] Cursor detail reduced: ${info.originalEvents} samples → ${info.sampledEvents} (stride ${info.stride}).`);
      if (typeof onDownsampleNotice === 'function') onDownsampleNotice(info);
    },
  });
  if (!ass) return null;

  const root = await mkdtemp(join(tmpdir(), 'rough-cut-cursor-layer-'));
  const path = join(root, 'cursor.ass');
  await writeFile(path, ass, 'utf8');
  return {
    path,
    cleanup: () => rm(root, { recursive: true, force: true }),
    summary,
  };
}

export function buildCursorAss({ cursorEvents = [], width = 1920, height = 1080, fps = 30, durationFrames = null, maxEvents = DEFAULT_MAX_CURSOR_ASS_EVENTS, onDownsampleNotice = null } = {}) {
  const events = cursorEvents
    .filter((event) => event && event.type === 'move' && Number.isFinite(event.frame) && Number.isFinite(event.x) && Number.isFinite(event.y))
    .sort((a, b) => a.frame - b.frame);
  const clicks = cursorEvents
    .filter((event) => event && event.type === 'down' && Number.isFinite(event.frame) && Number.isFinite(event.x) && Number.isFinite(event.y))
    .sort((a, b) => a.frame - b.frame);
  if (events.length === 0 && clicks.length === 0) return null;

  const stride = Math.max(1, Math.ceil(events.length / maxEvents));
  const sampled = stride === 1 ? events.slice() : events.filter((_event, index) => index % stride === 0);
  if (stride > 1 && typeof onDownsampleNotice === 'function') {
    onDownsampleNotice({ originalEvents: events.length, sampledEvents: sampled.length, stride, maxEvents });
  }
  // Preserve the very last recorded event so the exported cursor reflects
  // its actual final position. Stride filtering can otherwise drop the last
  // event when (events.length - 1) % stride !== 0, leaving the cursor stuck
  // at an earlier sampled position for the tail of the recording.
  const lastEvent = events[events.length - 1] ?? null;
  if (lastEvent && (sampled.length === 0 || sampled[sampled.length - 1] !== lastEvent)) {
    sampled.push(lastEvent);
  }
  const fpsValue = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const totalFrames = Number.isFinite(durationFrames) && durationFrames > 0 ? Math.round(durationFrames) : null;
  const lines = [];
  for (let index = 0; index < sampled.length; index += 1) {
    const event = sampled[index];
    const next = sampled[index + 1];
    const startFrame = Math.max(0, Math.round(event.frame));
    const endFrame = Math.max(startFrame, next ? Math.round(next.frame) - 1 : Math.max(startFrame + 15, (totalFrames ?? startFrame + 16) - 1));
    const x = roundCursorPosition(event.x);
    const y = roundCursorPosition(event.y);
    const nextX = roundCursorPosition(next?.x ?? event.x);
    const nextY = roundCursorPosition(next?.y ?? event.y);
    const startMs = Math.round((startFrame / fpsValue) * 1000);
    const endMs = Math.max(startMs + 34, Math.round(((endFrame + 1) / fpsValue) * 1000));
    const moveMs = Math.max(1, endMs - startMs);
    lines.push(`Dialogue: 0,${formatAssTime(startMs)},${formatAssTime(endMs)},Cursor,,0,0,0,,{\\an7\\move(${x},${y},${nextX},${nextY},0,${moveMs})\\p1}m 0 0 l 0 26 l 7 20 l 12 33 l 18 31 l 13 19 l 24 19 l 0 0{\\p0}`);
  }

  for (const click of clicks) {
    const startFrame = Math.max(0, Math.round(click.frame));
    const startMs = Math.round((startFrame / fpsValue) * 1000);
    const endMs = Math.max(startMs + 220, Math.round(((startFrame + 12) / fpsValue) * 1000));
    const x = roundCursorPosition(click.x);
    const y = roundCursorPosition(click.y);
    lines.push(`Dialogue: 1,${formatAssTime(startMs)},${formatAssTime(endMs)},Click,,0,0,0,,{\\an5\\pos(${x},${y})\\1a&HFF&\\3c&HFFAA55&\\3a&H20&\\bord3\\t(0,${endMs - startMs},\\fscx220\\fscy220\\3a&HDD&)}o`);
  }

  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${Math.round(width)}
PlayResY: ${Math.round(height)}
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cursor,Arial,28,&H00FFFFFF,&H00FFFFFF,&H00333A46,&H55000000,-1,0,0,0,100,100,0,0,1,2.2,1.2,7,0,0,0,1
Style: Click,Arial,42,&H00FFFFFF,&H00FFFFFF,&H007AA7FF,&H00000000,-1,0,0,0,100,100,0,0,1,3,0,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${lines.join('\n')}
`;
}

function roundCursorPosition(value) {
  // Pass through to ASS as-is; subtitle renderer clips to PlayRes so off-screen
  // anchors (e.g. cursor on a second monitor) naturally disappear past the edge
  // instead of sticking to the visible bound.
  return Math.round(Number.isFinite(value) ? value : 0);
}

function formatAssTime(ms) {
  const totalCentiseconds = Math.max(0, Math.round(ms / 10));
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centiseconds).padStart(2, '0')}`;
}

// ffmpeg unescapes filter text twice (filtergraph, then option), so a Windows path with a drive colon and
// backslashes needs its own form. Measured against ffmpeg 9: forward slashes plus `\\:` unquoted, or forward
// slashes plus `\:` inside single quotes. Other platforms keep the original escaping unchanged.
export function escapeFilterPath(path, { quoted = false, platform = process.platform } = {}) {
  if (platform === 'win32') {
    const forward = path.replaceAll('\\', '/');
    return quoted
      ? forward.replaceAll(':', '\\:')
      : forward.replaceAll(':', '\\\\:').replaceAll("'", "\\\\\\'");
  }
  return path.replaceAll('\\', '\\\\').replaceAll(':', '\\:').replaceAll("'", "\\'");
}

function buildStabilizationTransformFilter({ transformPath, strength = 50, smoothing = null, optzoom = null } = {}) {
  const settings = stabilizationSettings(strength);
  const safeSmoothing = Number.isFinite(smoothing) ? smoothing : settings.smoothing;
  const safeOptzoom = Number.isFinite(optzoom) ? optzoom : settings.optzoom;
  const safePath = typeof transformPath === 'string' ? transformPath : '';
  if (!safePath) throw new Error('Stabilization transform path is required');
  return `vidstabtransform=${[
    `input='${escapeFilterPath(safePath, { quoted: true })}'`,
    `smoothing=${safeSmoothing}`,
    `optzoom=${safeOptzoom}`,
    'zoom=0',
    'interpol=bicubic',
  ].join(':')}`;
}

function stabilizationSettings(strength = 50) {
  const normalized = Number.isFinite(Number(strength))
    ? Math.max(0, Math.min(100, Math.round(Number(strength))))
    : 50;
  return {
    strength: normalized,
    smoothing: Math.round(5 + (normalized / 100) * 55),
    optzoom: 2,
  };
}

export function resolveAssetStabilization({
  project,
  assetId,
  preparedTransforms = null,
  resolveStabilizationTransforms = null,
}) {
  if (!project || !assetId) return null;
  const document = canonicalizeProjectDocument(project);
  if (!document?.timeline?.effects) return null;
  const assets = Array.isArray(document.assets) ? document.assets : [];
  const matchedAsset = assets.find((asset) => asset?.id === assetId);
  if (matchedAsset?.type !== 'video') return null;
  const sourceId = document.timeline.sources.find((source) => source.assetId === assetId)?.id;
  if (!sourceId) return null;
  const effect = getSourceStabilization(document.timeline, sourceId);
  if (!effect || effect.enabled === false) return null;
  const transformPath = resolveStabilizationTransformPath(sourceId, {
    preparedTransforms,
    resolveStabilizationTransforms,
  });
  if (!transformPath) {
    throw new Error(`Missing stabilization transform for source ${sourceId}`);
  }
  return {
    sourceId,
    transformPath,
    strength: effect?.params?.strength ?? 50,
  };
}

function resolveStabilizationTransformPath(sourceId, { preparedTransforms = null, resolveStabilizationTransforms = null }) {
  if (preparedTransforms != null) {
    if (typeof preparedTransforms.get === 'function') return preparedTransforms.get(sourceId);
    if (typeof preparedTransforms === 'function') return preparedTransforms(sourceId);
    if (Object.prototype.hasOwnProperty.call(preparedTransforms, sourceId)) return preparedTransforms[sourceId];
  }
  if (typeof resolveStabilizationTransforms === 'function') return resolveStabilizationTransforms(sourceId);
  return null;
}

function buildRoundedAlphaExpression(radius) {
  const left = `lt(X,${radius})`;
  const right = `gte(X,W-${radius})`;
  const top = `lt(Y,${radius})`;
  const bottom = `gte(Y,H-${radius})`;
  const topLeft = `${left}*${top}*gt(hypot(${radius}-X,${radius}-Y),${radius})`;
  const topRight = `${right}*${top}*gt(hypot(X-(W-${radius}),${radius}-Y),${radius})`;
  const bottomLeft = `${left}*${bottom}*gt(hypot(${radius}-X,Y-(H-${radius})),${radius})`;
  const bottomRight = `${right}*${bottom}*gt(hypot(X-(W-${radius}),Y-(H-${radius})),${radius})`;
  return `if(${topLeft}+${topRight}+${bottomLeft}+${bottomRight},0,255)`;
}

export function isSingleUneditedRecording(project, assetId) {
  if (project.assets.length !== 1) return false;
  const tracks = project.composition.tracks;
  if (tracks.length !== 1) return false;
  const clips = tracks[0].clips;
  if (clips.length !== 1) return false;

  const clip = clips[0];
  const asset = project.assets[0];
  return (
    asset.id === assetId &&
    clip.assetId === asset.id &&
    clip.enabled === true &&
    clip.timelineIn === 0 &&
    clip.sourceIn === 0 &&
    clip.timelineOut === asset.duration &&
    clip.sourceOut === asset.duration &&
    clip.effects.length === 0 &&
    clip.keyframes.length === 0 &&
    project.composition.duration === asset.duration
  );
}

export function isSingleUneditedTimelineRecording(project, assetId, { exportScope = EXPORT_SCOPES.TIMELINE } = {}) {
  const model = selectPrimaryTimelineModel(project, assetId);
  if (!model || project.assets.length !== 1 || model.screenClips.length !== 1) return false;
  const scope = normalizeExportScope(exportScope);
  const clip = normalizeClipForScope(model.screenClips[0], scope === EXPORT_SCOPES.USED_CONTENT ? model.screenClips[0].timelineIn : 0);
  const duration = scope === EXPORT_SCOPES.USED_CONTENT ? clip.timelineOut - clip.timelineIn : model.timelineDurationFrames;
  const asset = project.assets[0];
  return Boolean(
    asset?.id === assetId &&
      clip.mediaId === model.primarySourceId &&
      clip.timelineIn === 0 &&
      clip.sourceIn === 0 &&
      clip.timelineOut === asset.duration &&
      clip.sourceOut === asset.duration &&
      duration === asset.duration,
  );
}

export function isSingleTrimmedTimelineRecording(project, assetId, { exportScope = EXPORT_SCOPES.TIMELINE } = {}) {
  const model = selectPrimaryTimelineModel(project, assetId);
  if (!model || project.assets.length !== 1 || model.screenClips.length !== 1) return false;
  const scope = normalizeExportScope(exportScope);
  const clip = normalizeClipForScope(model.screenClips[0], scope === EXPORT_SCOPES.USED_CONTENT ? model.screenClips[0].timelineIn : 0);
  const duration = scope === EXPORT_SCOPES.USED_CONTENT ? clip.timelineOut - clip.timelineIn : model.timelineDurationFrames;
  const asset = project.assets[0];
  return Boolean(
    asset?.id === assetId &&
      clip.mediaId === model.primarySourceId &&
      clip.timelineIn === 0 &&
      clip.timelineOut === clip.sourceOut - clip.sourceIn &&
      clip.sourceIn >= 0 &&
      clip.sourceOut <= asset.duration &&
      clip.sourceOut > clip.sourceIn &&
      (clip.sourceIn > 0 || clip.sourceOut < asset.duration) &&
      duration === clip.sourceOut - clip.sourceIn,
  );
}

function canExportStyledTimeline(project, assetId, { exportScope = EXPORT_SCOPES.TIMELINE } = {}) {
  const model = selectPrimaryTimelineModel(project, assetId);
  if (!model || model.screenClips.length === 0) return false;
  const linkedGroupId = `linked:${assetId}`;
  const enabledVideoClips = model.document.timeline.tracks.flatMap((track) => {
    if (track.kind !== 'video' || track.enabled === false) return [];
    return (track.clips ?? []).filter((clip) => clip.enabled !== false);
  });
  const insertedSources = new Set(listInsertedClips(model.document).map((clip) => `source:${clip.assetId}`));
  const unsupportedClips = enabledVideoClips.filter((clip) => clip.mediaId !== model.primarySourceId && clip.linkGroupId !== linkedGroupId && !insertedSources.has(clip.mediaId));
  if (unsupportedClips.length > 0) return false;
  // Inserted footage is composed section by section, so the camera need not line up with the screen.
  if (insertedSources.size > 0) return true;

  const linkedVideoClips = enabledVideoClips.filter((clip) => clip.mediaId !== model.primarySourceId);
  if (linkedVideoClips.length === 0) return true;
  void exportScope;
  return linkedVideoClips.every((clip) => model.screenClips.some((screenClip) => (
    clip.timelineIn === screenClip.timelineIn &&
    clip.timelineOut === screenClip.timelineOut
  )));
}

function normalizeClipForScope(clip, timelineOffset) {
  return {
    ...clip,
    timelineIn: clip.timelineIn - timelineOffset,
    timelineOut: clip.timelineOut - timelineOffset,
  };
}

export function isSingleTrimmedRecording(project, assetId) {
  if (project.assets.length !== 1) return false;
  const tracks = project.composition.tracks;
  if (tracks.length !== 1) return false;
  const clips = tracks[0].clips;
  if (clips.length !== 1) return false;

  const clip = clips[0];
  const asset = project.assets[0];
  return isHeadTailTrimmedClip(clip, asset, assetId) && project.composition.duration === clip.sourceOut - clip.sourceIn;
}

export function isSingleUneditedRecordingWithCamera(project, assetId) {
  if (project.assets.length !== 2) return false;
  const recording = project.assets.find((asset) => asset.id === assetId && asset.type === 'recording');
  if (!recording?.cameraAssetId) return false;
  const camera = project.assets.find((asset) => asset.id === recording.cameraAssetId && asset.metadata?.isCamera === true);
  if (!camera) return false;
  // Every recording project carries a linked audio track; only screen + camera
  // video tracks decide whether this is a plain camera recording.
  const tracks = project.composition.tracks.filter((track) => track.type !== 'audio');
  if (tracks.length !== 2) return false;
  const clips = tracks.flatMap((track) => track.clips);
  const screenClip = clips.find((clip) => clip.assetId === recording.id);
  const cameraClip = clips.find((clip) => clip.assetId === camera.id);
  const cameraOffset = Number.isFinite(camera.metadata?.sourceInFrames) ? camera.metadata.sourceInFrames : 0;
  return isFullLengthPlainClip(screenClip, recording) && isCameraAlignedClip(cameraClip, camera, cameraOffset, 0, recording.duration) && project.composition.duration === recording.duration;
}

export function isSingleTrimmedRecordingWithCamera(project, assetId) {
  if (project.assets.length !== 2) return false;
  const recording = project.assets.find((asset) => asset.id === assetId && asset.type === 'recording');
  if (!recording?.cameraAssetId) return false;
  const camera = project.assets.find((asset) => asset.id === recording.cameraAssetId && asset.metadata?.isCamera === true);
  if (!camera) return false;
  const clips = project.composition.tracks.flatMap((track) => track.clips);
  const screenClip = clips.find((clip) => clip.assetId === recording.id);
  const cameraClip = clips.find((clip) => clip.assetId === camera.id);
  if (!isHeadTailTrimmedClip(screenClip, recording, recording.id)) return false;
  if (!cameraClip || cameraClip.enabled !== true || cameraClip.timelineIn !== 0 || cameraClip.timelineOut !== screenClip.timelineOut || cameraClip.effects.length !== 0 || cameraClip.keyframes.length !== 0) return false;
  const cameraOffset = Number.isFinite(camera.metadata?.sourceInFrames) ? camera.metadata.sourceInFrames : 0;
  return cameraClip.sourceIn === cameraOffset + screenClip.sourceIn && cameraClip.sourceOut === cameraOffset + screenClip.sourceOut && project.composition.duration === screenClip.sourceOut - screenClip.sourceIn;
}

function isHeadTailTrimmedClip(clip, asset, assetId) {
  return Boolean(
    clip &&
      asset &&
      asset.id === assetId &&
      clip.assetId === asset.id &&
      clip.enabled === true &&
      clip.timelineIn === 0 &&
      clip.timelineOut === clip.sourceOut - clip.sourceIn &&
      clip.sourceIn >= 0 &&
      clip.sourceOut <= asset.duration &&
      clip.sourceOut > clip.sourceIn &&
      (clip.sourceIn > 0 || clip.sourceOut < asset.duration) &&
      clip.effects.length === 0 &&
      clip.keyframes.length === 0,
  );
}

function isFullLengthPlainClip(clip, asset) {
  return Boolean(
    clip &&
      asset &&
      clip.enabled === true &&
      clip.timelineIn === 0 &&
      clip.sourceIn === 0 &&
      clip.timelineOut === asset.duration &&
      clip.sourceOut === asset.duration &&
      clip.effects.length === 0 &&
      clip.keyframes.length === 0,
  );
}

function isCameraAlignedClip(clip, asset, sourceOffset, timelineIn, timelineOut) {
  return Boolean(
    clip &&
      asset &&
      clip.assetId === asset.id &&
      clip.enabled === true &&
      clip.timelineIn === timelineIn &&
      clip.timelineOut === timelineOut &&
      clip.sourceIn === sourceOffset + timelineIn &&
      clip.sourceOut === sourceOffset + timelineOut &&
      clip.sourceOut <= asset.duration &&
      clip.effects.length === 0 &&
      clip.keyframes.length === 0,
  );
}

async function probeCameraStartSeconds(inputPath, signal = null) {
  try {
    const [first] = await probeVideoStreamStartOffsets(inputPath, {
      runner: (command, args) => run(command, args, { signal }),
    });
    const start = first?.startTimeSeconds;
    return Number.isFinite(start) && start > 0 ? start : 0;
  } catch {
    return 0;
  }
}

async function sourceHasAudioStream(inputPath, signal = null) {
  const result = await run('ffprobe', [
    '-v',
    'error',
    '-select_streams',
    'a:0',
    '-show_entries',
    'stream=index',
    '-of',
    'json',
    inputPath,
  ], { signal });
  if (result.cancelled) return false;
  if (result.code !== 0) return false;
  try {
    const parsed = JSON.parse(result.stdout || '{}');
    return Array.isArray(parsed.streams) && parsed.streams.length > 0;
  } catch {
    return false;
  }
}

/**
 * ## Every ffmpeg render runs inside a memory cap
 *
 * The styled graph fans one input into parallel `trim` branches feeding a single
 * `concat`. ffmpeg has no cross-branch backpressure, so `concat` drains branch 0 while
 * the other branches queue every frame handed to them. On a long project that queue is
 * unbounded: measured 2026-08-01, ONE render climbed past 63GB and drove a 78GB machine
 * to 2GB available with load 21. Fixing the graph itself (per-segment `-ss/-t` inputs,
 * or rendering segments to temp files) is the real repair and is still outstanding.
 *
 * Until then this makes the failure survivable rather than fatal. A transient scope with
 * `MemoryMax` means the kernel kills the render — and only the render — instead of the
 * desktop dying. `MemorySwapMax=0` matters just as much: swap thrash is what made the
 * machine unusable for hours, so failing fast beats degrading slowly.
 *
 * The cap sits well above a healthy render (measured 9-31GB on real projects) so it only
 * catches genuine runaways. Set ROUGH_CUT_EXPORT_MEMORY_MAX=off to disable.
 */
const DEFAULT_EXPORT_MEMORY_MAX = '32G';
const DEFAULT_EXPORT_CPU_QUOTA = '400%';
const DEFAULT_EXPORT_IO_WEIGHT = '20';

export function memoryCappedCommand(command, args, platform = process.platform) {
  if (command !== 'ffmpeg' || platform !== 'linux') return null;
  const cap = (process.env.ROUGH_CUT_EXPORT_MEMORY_MAX ?? DEFAULT_EXPORT_MEMORY_MAX).trim();
  const cpuQuota = (process.env.ROUGH_CUT_EXPORT_CPU_QUOTA ?? DEFAULT_EXPORT_CPU_QUOTA).trim();
  const ioWeight = (process.env.ROUGH_CUT_EXPORT_IO_WEIGHT ?? DEFAULT_EXPORT_IO_WEIGHT).trim();
  if ((!cap || cap === '0' || cap.toLowerCase() === 'off') &&
      (!cpuQuota || cpuQuota === '0' || cpuQuota.toLowerCase() === 'off') &&
      (!ioWeight || ioWeight === '0' || ioWeight.toLowerCase() === 'off')) return null;
  return {
    command: 'systemd-run',
    args: [
      '--user', '--scope', '-q', '--collect',
      ...(cap && cap !== '0' && cap.toLowerCase() !== 'off' ? ['-p', `MemoryMax=${cap}`, '-p', 'MemorySwapMax=0'] : []),
      ...(cpuQuota && cpuQuota !== '0' && cpuQuota.toLowerCase() !== 'off' ? ['-p', `CPUQuota=${cpuQuota}`] : []),
      ...(ioWeight && ioWeight !== '0' && ioWeight.toLowerCase() !== 'off' ? ['-p', `IOWeight=${ioWeight}`] : []),
      // Low CPU and idle-class disk priority on top of the scope limits, so a
      // render yields to the desktop instead of freezing it.
      'nice', '-n', '10', 'ionice', '-c', '3',
      command,
      ...args,
    ],
  };
}

/**
 * Lay Claude-made graphics over a finished styled export: render each graphic
 * to PNG frames with the preview's own page, then one ffmpeg overlay per
 * graphic. Replaces the output file only when the pass succeeds.
 */
async function overlayGraphicsOnExport({ styledResult, outputPath, inputPath = outputPath, items, fps, onProgress, onComplete = () => undefined, signal, renderGraphicFrames, alphaOverlays = null }) {
  const render = renderGraphicFrames ?? (await import('./graphics-frame-renderer.mjs')).renderGraphicFrames;
  const size = await probeVideoSize(inputPath, signal);
  if (!size) throw new Error('Could not read the exported video size to place graphics.');
  const workDir = await mkdtemp(join(tmpdir(), 'rough-cut-graphics-'));
  const totalFrames = items.reduce((sum, item) => sum + item.frameCount, 0);
  let renderedFrames = 0;
  try {
    for (const item of items) {
      const rendered = await render({
        item,
        width: size.width,
        height: size.height,
        framesDir: join(workDir, item.id.replace(/[^a-zA-Z0-9_-]/g, '_')),
        signal,
        onFrame: () => {
          renderedFrames += 1;
          onProgress((renderedFrames / totalFrames) * 0.7);
        },
      });
      if (!rendered?.ok) {
        await rm(inputPath, { force: true });
        await rm(outputPath, { force: true });
        return createCancelledExportResult({ outputPath, sourcePath: styledResult?.sourcePath });
      }
    }
    const overlaidPath = join(workDir, 'with-graphics.mp4');
    const durationSeconds = await probeDurationSeconds(inputPath, signal);
    const result = await run('ffmpeg', buildGraphicsOverlayArgs({ inputPath, outputPath: overlaidPath, items, framesRoot: workDir, fps }), {
      signal,
      onStdout: (chunk) => {
        const progress = parseFfmpegProgress(chunk, durationSeconds);
        if (progress !== null) onProgress(0.7 + progress * 0.3);
      },
    });
    if (result.cancelled) {
      await rm(inputPath, { force: true });
      await rm(outputPath, { force: true });
      return createCancelledExportResult({ outputPath, sourcePath: styledResult?.sourcePath });
    }
    if (result.code !== 0) throw new Error(`Adding graphics to the export failed: ${result.stderr.trim()}`);
    // Appears under the real name only when complete: copy beside it, then one atomic rename.
    const finishing = workingExportPath(outputPath, 'finishing');
    await copyFile(overlaidPath, finishing);
    await rename(finishing, outputPath);
    const exported = await stat(outputPath);
    // TASK-268: each graphic also as its own see-through overlay video, from the frames rendered above.
    const overlays = alphaOverlays?.formats?.length
      ? await writeAlphaOverlays({ items, framesRoot: workDir, beside: alphaOverlays.beside ?? outputPath, formats: alphaOverlays.formats, run, signal })
      : null;
    if (overlays?.errors.length) console.error('[export] some graphic overlay files could not be written', overlays.errors);
    onProgress(1);
    onComplete();
    return {
      ...styledResult,
      bytes: exported.size,
      graphicsCount: items.length,
      ...(overlays ? { alphaOverlayFiles: overlays.files, alphaOverlayErrors: overlays.errors, alphaOverlaysCancelled: overlays.cancelled === true } : {}),
    };
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

async function probeVideoSize(inputPath, signal = null) {
  const result = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', inputPath], { signal });
  const match = String(result.stdout ?? '').trim().match(/^(\d+)x(\d+)/);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

async function probeDurationSeconds(inputPath, signal = null) {
  const result = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', inputPath], { signal });
  const value = Number(String(result.stdout ?? '').trim());
  return Number.isFinite(value) && value > 0 ? value : 1;
}

/** ffmpeg through the same capped, low-priority wrapper the export uses. */
export function runCappedFfmpeg(args, options = {}) {
  return run('ffmpeg', args, options);
}

async function run(command, args, options = {}) {
  const capped = memoryCappedCommand(command, args);
  if (!capped) return spawnProcess(command, args, options);
  // No systemd (container, non-systemd session): run uncapped rather than not at all.
  const scoped = await spawnProcess(capped.command, capped.args, options).catch((error) => {
    if (error?.code === 'ENOENT') return null;
    throw error;
  });
  if (!scoped) return spawnProcess(command, args, options);
  if (scoped.code === 0 || scoped.cancelled || !/failed to connect to bus|no medium found/i.test(scoped.stderr ?? '')) {
    return scoped;
  }
  return spawnProcess(command, args, options);
}

function spawnProcess(command, args, { onStdout = () => undefined, signal = null } = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    // Windows has no systemd scope for the CPU/IO limits Linux applies; below-normal priority keeps the editor responsive.
    if (process.platform === 'win32' && command === 'ffmpeg' && proc.pid) {
      try { setPriority(proc.pid, osConstants.priority.PRIORITY_BELOW_NORMAL); } catch { /* best effort */ }
    }
    let stdout = '';
    let stderr = '';
    let cancelled = false;
    let killTimer = null;

    const cleanupAbortListener = () => {
      if (killTimer) clearTimeout(killTimer);
      signal?.removeEventListener?.('abort', abortExport);
    };

    const abortExport = () => {
      cancelled = true;
      if (proc.killed || proc.exitCode !== null) return;
      proc.kill('SIGTERM');
      killTimer = setTimeout(() => {
        if (!proc.killed && proc.exitCode === null) proc.kill('SIGKILL');
      }, 2000);
      killTimer.unref?.();
    };

    if (signal?.aborted) abortExport();
    else signal?.addEventListener?.('abort', abortExport, { once: true });

    proc.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      stdout += text;
      onStdout(text);
    });
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    proc.on('error', (err) => {
      cleanupAbortListener();
      reject(err);
    });
    proc.on('close', (code) => {
      cleanupAbortListener();
      resolve({ code, stdout, stderr, cancelled });
    });
  });
}

/**
 * TASK-137: with `captionFiles` (e.g. ['srt', 'vtt']) the export also leaves subtitle files beside the
 * video, timed like the burned-in lines. The video is already complete, so a failure here only says so.
 */
export async function attachCaptionFiles(result, { outputPath, plan, formats } = {}) {
  if (!plan || !Array.isArray(formats) || formats.length === 0) return result;
  try {
    return { ...result, captionFiles: await writeCaptionFiles({ outputPath, cues: plan.cues, fps: plan.fps, formats }) };
  } catch (error) {
    console.error('[export] the subtitle files could not be written', error);
    return { ...result, captionFiles: [], captionFilesError: String(error?.message ?? error).replace(/\s+/g, ' ').slice(0, 300) };
  }
}
