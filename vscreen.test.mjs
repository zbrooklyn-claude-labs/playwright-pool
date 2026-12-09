// Tests for vscreen.mjs (BR-0502: pool browsers open on the virtual second screen). Run: node --test vscreen.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { windowPositionArgs } from './vscreen.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vscreen-'));
const put = (name, data) => { const p = path.join(dir, name); fs.writeFileSync(p, typeof data === 'string' ? data : JSON.stringify(data)); return p; };

test('no file: nothing changes', () => { assert.deepEqual(windowPositionArgs(path.join(dir, 'missing.json'), {}), []); });
test('inactive: nothing changes', () => { assert.deepEqual(windowPositionArgs(put('a.json', { active: false, x: 2560, y: 0, width: 1920, height: 1080 }), {}), []); });
test('active: a window position inside the virtual screen', () => { assert.deepEqual(windowPositionArgs(put('b.json', { active: true, x: 3840, y: 0, width: 1920, height: 1080 }), {}), ['--window-position=3880,40']); });
test('mixed display scaling: Chrome counts the main screen in scaled units, so the startup script writes dipX/dipY and the pool uses them (12-09 measured: pixel 3880 landed at 5160 on a 150% main screen next to a 100% virtual one)', () => {
  assert.deepEqual(windowPositionArgs(put('g.json', { active: true, x: 3840, y: 0, width: 1920, height: 1080, dipX: 2560, dipY: 0 }), {}), ['--window-position=2600,40']);
});
test('negative coordinates work', () => { assert.deepEqual(windowPositionArgs(put('c.json', { active: true, x: -1920, y: 0, width: 1920, height: 1080 }), {}), ['--window-position=-1880,40']); });
test('broken or incomplete file: nothing changes', () => {
  assert.deepEqual(windowPositionArgs(put('d.json', '{not json'), {}), []);
  assert.deepEqual(windowPositionArgs(put('e.json', { active: true, x: 'left' }), {}), []);
});
test('off switch', () => { assert.deepEqual(windowPositionArgs(put('f.json', { active: true, x: 3840, y: 0, width: 1920, height: 1080 }), { VSCREEN_OFF: '1' }), []); });
