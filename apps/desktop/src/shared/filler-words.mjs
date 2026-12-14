// TASK-138: filler words ("um", "uh", "אממ", "אה"...) found in the word-timed transcript, as frame ranges the
// AI view offers as cuts. Pure: frames in, frames out, in the transcript's own frames.

// A whole word, after punctuation is stripped and case folded. Lengthened forms ("ummm", "אממממ") count.
const FILLERS = [
  /^u+m+$/, // um, umm, uum
  /^u+h+$/, // uh, uhh
  /^e+r+m*$/, // er, erm
  /^h+m+$/, // hmm
  /^m{2,}$/, // mm, mmm
  /^א+מ+$/, // אמ, אממ
  /^א+ה+$/, // אה, אהה
  /^מ{2,}$/, // ממ
  /^ה+מ{2,}$/, // הממ
];

/** Gaps up to this long between two fillers make them one cut ("um, uh"). */
const JOIN_GAP_SEC = 0.3;

function bare(word) {
  return String(word ?? '').toLowerCase().replace(/[^\p{L}]/gu, '');
}

export function isFillerWord(word) {
  const text = bare(word);
  // A hyphenated or compound token ("uhm-hmm-yes") is a word of its own, not a filler.
  if (!text || /[\p{L}]-[\p{L}]/u.test(String(word))) return false;
  return FILLERS.some((pattern) => pattern.test(text));
}

/** Ranges to cut, each { startFrame, endFrame, words }, sorted, neighbouring fillers joined. */
export function detectFillerCuts(words, { fps = 30 } = {}) {
  const rate = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const joinGap = Math.round(JOIN_GAP_SEC * rate);
  const spoken = (Array.isArray(words) ? words : [])
    .filter((item) => item && Number.isFinite(item.startFrame) && Number.isFinite(item.endFrame) && item.endFrame > item.startFrame)
    .sort((a, b) => a.startFrame - b.startFrame);
  const cuts = [];
  // Fillers join only when they follow each other directly: a real word between them ("um, I, uh") is never cut.
  let previousWasFiller = false;
  for (const item of spoken) {
    if (!isFillerWord(item.word)) {
      previousWasFiller = false;
      continue;
    }
    const last = cuts[cuts.length - 1];
    const join = previousWasFiller && last && item.startFrame - last.endFrame <= joinGap;
    previousWasFiller = true;
    if (join) {
      last.endFrame = Math.max(last.endFrame, item.endFrame);
      last.words.push(item.word);
    } else {
      cuts.push({ startFrame: item.startFrame, endFrame: item.endFrame, words: [item.word] });
    }
  }
  return cuts;
}
