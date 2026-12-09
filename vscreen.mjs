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
    const c = JSON.parse(fs.readFileSync(cfgPath || path.join(os.homedir(), '.claude', 'virtual-screen.json'), 'utf8').replace(/^﻿/, ''));
    if (!c || c.active !== true) return [];
    const x = Number(c.x), y = Number(c.y), w = Number(c.width), h = Number(c.height);
    if (![x, y, w, h].every(Number.isFinite)) return [];
    // Chrome reads --window-position in scaled desktop units (the 150% main screen counts as 2560 wide, not 3840), so the startup script writes dipX/dipY; without them (one scale everywhere) real pixels are right. 12-09 measured: pixel 3880 landed at 5160.
    const dx = Number(c.dipX), dy = Number(c.dipY);
    const px = Number.isFinite(dx) && c.dipX !== null ? dx : x, py = Number.isFinite(dy) && c.dipY !== null ? dy : y;
    return [`--window-position=${Math.round(px) + MARGIN},${Math.round(py) + MARGIN}`];
  } catch {
    return [];
  }
}
