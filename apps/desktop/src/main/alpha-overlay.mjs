// TASK-268: a graphic's transparent PNG frames (the same ones the burn-in pass renders) written as one overlay
// video that keeps its transparency, for use in another editor: VP9 in WebM, or ProRes 4444 in MOV.

import { graphicFramePattern } from './graphics-export.mjs';

export const ALPHA_OVERLAY_FORMATS = ['webm', 'prores'];

const EXTENSION = { webm: 'webm', prores: 'mov' };

function checkFormat(format) {
  if (!ALPHA_OVERLAY_FORMATS.includes(format)) throw new Error('Overlay format must be webm or prores.');
}

export function alphaOverlayFileName(name, format) {
  checkFormat(format);
  return `${String(name).replace(/[^a-zA-Z0-9_-]/g, '_')}.${EXTENSION[format]}`;
}

/** 29.97 and other NTSC rates as an exact fraction, so frames do not drift by rounding. */
function frameRate(fps) {
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('A positive frame rate is needed.');
  if (Number.isInteger(fps)) return String(fps);
  const ntsc = Math.round(fps * 1.001);
  if (Math.abs(ntsc / 1.001 - fps) < 1e-3) return `${ntsc * 1000}/1001`;
  return String(fps);
}

/** ffmpeg arguments that turn a PNG sequence into an overlay video with an alpha channel. */
export function buildAlphaOverlayArgs({ framePattern, fps, outputPath, format }) {
  checkFormat(format);
  const input = ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', frameRate(fps), '-i', framePattern];
  const codec = format === 'webm'
    // Alt-ref frames drop the alpha plane in libvpx, so they are off.
    ? ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-auto-alt-ref', '0', '-b:v', '0', '-crf', '30', '-row-mt', '1']
    : ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0'];
  return [...input, ...codec, '-an', outputPath];
}

/** `<final export without extension>.graphic-<id>.<ext>`, beside the export the user picked. */
export function alphaOverlayPath(beside, id, format) {
  checkFormat(format);
  const stem = String(beside).replace(/\.[^./\\]+$/, '');
  return `${stem}.graphic-${alphaOverlayFileName(id, format)}`;
}

/**
 * One overlay video per graphic and format, from the PNG frames the graphics pass rendered under `framesRoot`.
 * A file that fails is reported in `errors` and the rest go on: the export itself is already done.
 */
export async function writeAlphaOverlays({ items, framesRoot, beside, formats = [], run, signal = null }) {
  const files = [];
  const errors = [];
  for (const item of items ?? []) {
    for (const format of formats ?? []) {
      const outputPath = alphaOverlayPath(beside, item.id, format);
      const framePattern = graphicFramePattern(framesRoot, item.id);
      try {
        const result = await run('ffmpeg', buildAlphaOverlayArgs({ framePattern, fps: item.fps, outputPath, format }), { signal });
        if (result?.cancelled) return { files, errors, cancelled: true };
        if (result?.code !== 0) throw new Error(String(result?.stderr ?? '').trim().split('\n').slice(-2).join(' '));
        files.push({ id: item.id, format, path: outputPath });
      } catch (error) {
        errors.push(`${outputPath}: ${error?.message ?? error}`);
      }
    }
  }
  return { files, errors };
}
