// Small app-level settings kept in the user-data folder (not in any project).
// Today: where projects (and their recordings) live, and where exports are offered to be saved.
//
// TASK-159: saved atomically (a sibling temp file, then one rename), so a crash mid-save leaves either the old
// file or the new one, never half of one. getAll/update read and change settings as a whole, with every known
// setting validated; subscribe hears each saved change. The Settings screen (TASK-158) will connect here.

import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, normalize } from 'node:path';

export function defaultAppSettingsPath(userDataDir) {
  return join(userDataDir, 'app-settings.json');
}

function folder(label) {
  return {
    /** The stored value if usable, else null (a broken value is ignored, never trusted). */
    read: (value) => (typeof value === 'string' && isAbsolute(value) ? normalize(value) : null),
    check: (value) => {
      if (typeof value !== 'string' || !isAbsolute(value)) throw new Error(`The ${label} folder must be a full path.`);
      return normalize(value);
    },
  };
}

/** Every setting the app knows. null means "use the default". */
const SETTINGS = {
  projectsDir: folder('projects'),
  exportsDir: folder('exports'),
};

let tempCounter = 0;

export function createAppSettingsStore({ filePath, onLog = () => undefined, rename = renameSync } = {}) {
  const listeners = new Set();

  function read() {
    try {
      const parsed = JSON.parse(readFileSync(filePath, 'utf8'));
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      if (error?.code !== 'ENOENT') onLog(`[app-settings] could not read ${filePath}: ${error?.message ?? error}`);
      return {};
    }
  }

  function getAll() {
    const stored = read();
    return Object.fromEntries(Object.entries(SETTINGS).map(([key, rule]) => [key, rule.read(stored[key])]));
  }

  function write(next) {
    mkdirSync(dirname(filePath), { recursive: true });
    tempCounter += 1;
    const temp = `${filePath}.tmp-${process.pid}-${tempCounter}`;
    try {
      writeFileSync(temp, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
      rename(temp, filePath);
    } catch (error) {
      rmSync(temp, { force: true });
      throw error;
    }
    const all = getAll();
    for (const listener of listeners) {
      try {
        listener(all);
      } catch (error) {
        onLog(`[app-settings] a settings listener failed: ${error?.message ?? error}`);
      }
    }
  }

  /** Change some settings at once. Everything is checked first; nothing is saved if any value is wrong. */
  function update(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('Settings must be an object.');
    const next = { ...read() };
    for (const [key, value] of Object.entries(patch)) {
      const rule = SETTINGS[key];
      if (!rule) throw new Error(`Unknown setting: ${key}`);
      if (value === null) delete next[key];
      else next[key] = rule.check(value);
    }
    write(next);
    return getAll();
  }

  return {
    getAll,
    update,
    /** Called with all settings after each saved change. Returns a function that stops it. */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    /** The chosen projects folder, or null to use the default. */
    getProjectsDir: () => getAll().projectsDir,
    setProjectsDir: (dir) => update({ projectsDir: dir }).projectsDir,
    resetProjectsDir: () => {
      update({ projectsDir: null });
    },
    /** Where exports are offered to be saved. Applies immediately (no restart). */
    getExportsDir: () => getAll().exportsDir,
    setExportsDir: (dir) => update({ exportsDir: dir }).exportsDir,
    resetExportsDir: () => {
      update({ exportsDir: null });
    },
  };
}
