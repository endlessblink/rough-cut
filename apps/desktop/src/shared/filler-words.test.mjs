// TASK-138: filler words found in the transcript become cut suggestions, like measured silences.
import assert from 'node:assert/strict';
import test from 'node:test';
import { detectFillerCuts, isFillerWord } from './filler-words.mjs';

const w = (word, startFrame, endFrame) => ({ word, startFrame, endFrame, confidence: 0.9 });

test('English and Hebrew fillers are recognised, also lengthened and with punctuation', () => {
  for (const word of ['um', 'Umm,', 'uh', 'uhhh...', 'erm', 'er', 'hmm', 'Mmm', 'אמ', 'אממממ', 'אה,', 'אההה', 'ממ', 'הממ']) {
    assert.equal(isFillerWord(word), true, word);
  }
});

test('real words that look close are never fillers', () => {
  for (const word of ['umbrella', 'her', 'hum', 'mom', 'uhm-hmm-yes', 'ok', 'אמא', 'אמר', 'אהבה', 'מה', 'הם', 'so', 'like', '']) {
    assert.equal(isFillerWord(word), false, word);
  }
});

test('each filler becomes one cut on its own frames; neighbouring fillers join into one cut', () => {
  const words = [
    w('So', 0, 10), w('um,', 12, 30), w('this', 31, 40),
    w('אממ', 100, 120), w('אה', 121, 130), w('אז', 131, 140),
    w('uh', 300, 310),
  ];
  assert.deepEqual(detectFillerCuts(words, { fps: 30 }), [
    { startFrame: 12, endFrame: 30, words: ['um,'] },
    { startFrame: 100, endFrame: 130, words: ['אממ', 'אה'] },
    { startFrame: 300, endFrame: 310, words: ['uh'] },
  ]);
});

test('a real word between two fillers is never cut with them, however short', () => {
  const cuts = detectFillerCuts([w('um', 0, 10), w('I', 11, 14), w('uh', 15, 25), w('אממ', 100, 110), w('ו', 111, 113), w('אה', 114, 120)], { fps: 30 });
  assert.deepEqual(cuts.map((c) => [c.startFrame, c.endFrame]), [[0, 10], [15, 25], [100, 110], [114, 120]]);
});

test('fillers further apart than a short pause stay separate cuts', () => {
  const cuts = detectFillerCuts([w('um', 0, 10), w('uh', 40, 50)], { fps: 30 });
  assert.equal(cuts.length, 2);
});

test('bad input gives no cuts, never a throw', () => {
  assert.deepEqual(detectFillerCuts(undefined), []);
  assert.deepEqual(detectFillerCuts([null, { word: 'um' }, w('um', 20, 10), w('um', NaN, 5)]), []);
});
