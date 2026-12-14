// TASK-115: the styled export's overlay layers (cursor subtitles, zoom and crop-pan sendcmd files), built in order,
// each timed on its own. A builder returns null when it has nothing to draw: that layer is skipped. If one fails,
// the layers already built are removed before the error goes on, so no temp folder is left behind.

/**
 * @param {Record<string, (layers: Record<string, object|null>) => Promise<{cleanup: () => Promise<void>}|null>>} builders
 *   run in key order; each sees the layers built before it.
 * @returns {Promise<{ layers, timings: Record<string, {ms: number, skipped: boolean}>, cleanup: () => Promise<void> }>}
 */
export async function buildOverlayLayers(builders, { clock = () => performance.now() } = {}) {
  const layers = {};
  const timings = {};
  let cleaned = false;
  async function cleanup() {
    if (cleaned) return;
    cleaned = true;
    for (const layer of Object.values(layers)) {
      if (!layer) continue;
      try {
        await layer.cleanup();
      } catch (error) {
        console.warn('[export] a temporary layer could not be removed', error);
      }
    }
  }
  for (const [name, build] of Object.entries(builders)) {
    const started = clock();
    try {
      layers[name] = (await build(layers)) ?? null;
    } catch (error) {
      await cleanup();
      throw error;
    }
    timings[name] = { ms: Math.max(0, Math.round(clock() - started)), skipped: layers[name] === null };
  }
  return { layers, timings, cleanup };
}
