// TASK-137: write the export's captions as subtitle files next to the video (main process only).
import { writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join } from 'node:path';
import { buildCaptionsSrt, buildCaptionsVtt } from '../shared/captions.mjs';

const BUILDERS = { srt: buildCaptionsSrt, vtt: buildCaptionsVtt };
export const CAPTION_FILE_FORMATS = Object.keys(BUILDERS);

/** `/x/My video.mp4` + 'srt' -> `/x/My video.srt`. */
export function captionFilePath(outputPath, format) {
  const name = basename(outputPath, extname(outputPath));
  return join(dirname(outputPath), `${name}.${format}`);
}

/** Writes the asked formats (unknown ones are ignored) and returns the written paths, in order. */
export async function writeCaptionFiles({ outputPath, cues, fps = 30, formats = [] } = {}) {
  const wanted = CAPTION_FILE_FORMATS.filter((format) => Array.isArray(formats) && formats.includes(format));
  const written = [];
  for (const format of wanted) {
    const path = captionFilePath(outputPath, format);
    await writeFile(path, BUILDERS[format](cues, { fps }), 'utf8');
    written.push(path);
  }
  return written;
}
