export function isTypingTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable === true;
}

export function clampFrame(frame, durationFrames) {
  const target = Math.round(Number(frame) || 0);
  const duration = Math.max(0, Math.round(Number(durationFrames) || 0));
  return Math.max(0, Math.min(duration, target));
}

/**
 * The key a shortcut means, lowercased. A Latin letter is taken as printed (so AZERTY and Dvorak users press the
 * letter they see). When the layout gives a non-Latin letter, as Hebrew does ("ז" for Ctrl+Z), the physical key
 * (event.code) names the letter instead, so shortcuts still work with the keyboard set to Hebrew.
 */
export function shortcutLetter(event) {
  const key = typeof event?.key === 'string' ? event.key : '';
  if (/^[a-zA-Z]$/.test(key)) return key.toLowerCase();
  const letter = /^Key([A-Z])$/.exec(typeof event?.code === 'string' ? event.code : '');
  if (letter && key.length === 1) return letter[1].toLowerCase();
  return key.toLowerCase();
}
