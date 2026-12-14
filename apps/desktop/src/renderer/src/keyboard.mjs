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
 * The key a shortcut means, lowercased. Letter keys come from the physical key (event.code), so Ctrl+Z, J/K/L
 * and the rest still work when the keyboard is set to Hebrew (where event.key would be "ז").
 */
export function shortcutLetter(event) {
  const code = typeof event?.code === 'string' ? event.code : '';
  const letter = /^Key([A-Z])$/.exec(code);
  if (letter) return letter[1].toLowerCase();
  return typeof event?.key === 'string' ? event.key.toLowerCase() : '';
}
