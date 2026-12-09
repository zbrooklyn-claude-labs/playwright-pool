// Virtual second screen helper (BR-0502, Edward 12-09): pool browsers open on the virtual screen, not on his.
// Reads ~/.claude/virtual-screen.json, written at every logon by Brain/scripts/virtual-screen/set-main-screen.ps1.
// "active": true -> a --window-position argument inside the virtual screen. Anything else (no file, inactive, broken file): [] and nothing changes.
// Off switch: VSCREEN_OFF=1. Undo: delete this file and the import and two uses in server.js (backup server.js.bak-20261209-vscreen).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const MARGIN = 40;

export function windowPositionArgs(cfgPath, env = process.env) {
  if (env.VSCREEN_OFF === '1') return [];
  try {
    const c = JSON.parse(fs.readFileSync(cfgPath || path.join(os.homedir(), '.claude', 'virtual-screen.json'), 'utf8').replace(/^FEFF/, ''));
    if (!c || c.active !== true) return [];
    const x = Number(c.x), y = Number(c.y), w = Number(c.width), h = Number(c.height);
    if (![x, y, w, h].every(Number.isFinite)) return [];
    return [`--window-position=${Math.round(x) + MARGIN},${Math.round(y) + MARGIN}`];
  } catch {
    return [];
  }
}
