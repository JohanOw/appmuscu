// Tests v2.6 (séance conseillée, plateau, bilan du mois, records, cible droite réglable). Lancer : node --test tests/v26.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { pickWorkout, plateau, monthSummary, recordLevel } from '../js/v26.js';
import { setRecords, recentBest, fmtKg } from '../js/stats.js';
import { suggestForMood } from '../js/v23.js';
import { blockAt, blockPct, rightTarget, rightTooHeavy, normalName, targetLine, recomputePRs } from '../js/recovery.js';

const DAY = 864e5;
const now = new Date(2026, 11, 29, 20).getTime();
let id = 0;
const S = (daysAgo, wid, items, extra = {}) => ({ id: `s${++id}`, workoutId: wid, workoutName: wid, start: now - daysAgo * DAY, end: now - daysAgo * DAY + 36e5,
  items: items.map(([ex, ...sets]) => ({ exerciseId: ex, name: ex, sets: sets.map(([w, r, side]) => ({ w, r, done: true, ...(side ? { side } : {}) })) })), ...extra });
const mb = { squat: 'Quadriceps', bench: 'Pectoraux', row: 'Dorsaux' };
const W = (i, ex) => ({ id: i, name: i, items: [{ exerciseId: ex }] });
const ws = [W('push', 'bench'), W('pull', 'row'), W('legs', 'squat'), W('vieux', 'bench')];

test('séance conseillée : muscles les plus reposés parmi les habitudes', () => {
  const h = [S(40, 'vieux', [['bench', [50, 8]]]), S(8, 'pull', [['row', [50, 8]]]), S(2, 'legs', [['squat', [80, 8]]]), S(0.1, 'push', [['bench', [60, 8]]])];
  const p = pickWorkout(ws, h, mb, now);
  assert.equal(p.workout.id, 'pull');
  assert.equal(p.rested, true);
  assert.equal(pickWorkout(ws, [], mb, now).workout.id, 'push');
  assert.equal(pickWorkout([], h, mb, now), null);
  // Séance écourtée aujourd'hui : jamais conseillée une 2e fois, même si ses muscles principaux paraissent reposés.
  const two = [{ id: 'pull', name: 'pull', items: [{ exerciseId: 'row' }, { exerciseId: 'squat' }] }, W('push', 'bench')];
  const h2 = [S(9, 'pull', [['row', [50, 8]], ['squat', [80, 8]]]), S(3, 'push', [['bench', [60, 8]]]), S(0.1, 'pull', [['row', [50, 8]]])];
  assert.equal(pickWorkout(two, h2, mb, now).workout.id, 'push');
  assert.equal(pickWorkout([two[0]], h2, mb, now).rested, false);
});

test('plateau : 3 séances sans battre la meilleure, sur 3 semaines', () => {
  const flat = [35, 25, 15, 5].map((d) => S(d, 'legs', [['squat', [100, 8]]]));
  assert.equal(plateau(flat, 'squat', 'B', now).light, 90);
  assert.equal(plateau([...flat, S(1, 'legs', [['squat', [102.5, 8]]])], 'squat', 'B', now), null);
  assert.equal(plateau(flat.slice(1), 'squat', 'B', now), null);
});

test('bilan du mois', () => {
  const h = [S(45, 'push', [['bench', [50, 10]]]), S(3, 'push', [['bench', [55, 10]]])];
  const m = monthSummary(h, 0, now);
  assert.equal(m.n, 1);
  assert.equal(m.volume, 550);
  assert.equal(m.sets, 1);
  assert.deepEqual(m.best, { name: 'bench', side: null, pct: 10 });
  assert.equal(monthSummary(h, -1, now).n, 1);
  assert.equal(monthSummary([], 0, now).n, 0);
});

test('records : rien la première fois ni à droite en récup', () => {
  const first = S(5, 'push', [['bench', [50, 8]]]);
  const cur = S(0, 'push', [['bench', [50, 8], [60, 8]]]);
  assert.deepEqual(setRecords([], cur, 'bench', cur.items[0].sets[1]), []);
  assert.deepEqual(setRecords([first], cur, 'bench', cur.items[0].sets[1]), ['charge', '1rm']);
  const L = (d, w) => S(d, 'p', [['bench', [w, 8, 'L'], [w, 8, 'R']]], { recovery: true });
  const [ch] = recomputePRs([L(5, 20), L(1, 25)]);
  assert.deepEqual(ch.items[0].sets.map((z) => (z.pr || []).length), [2, 0]);
  assert.equal(recordLevel(['charge', '1rm']), 'big');
  assert.equal(recordLevel(['1rm']), 'small');
});

test('suggestion : meilleure séance récente plutôt que la dernière', () => {
  const h = [S(60, 'p', [['bench', [90, 8]]]), S(10, 'p', [['bench', [60, 8]]]), S(3, 'p', [['bench', [50, 6]]])];
  const ref = recentBest(h, 'bench', null, 'B', 4, now);
  assert.equal(ref.top.w, 60); // 90 kg : plus de 6 semaines
  const last = { ...ref, date: h[2].start, top: { w: 50, r: 6 }, sets: [{ w: 50, r: 6 }] };
  const sug = suggestForMood(last, 1, null, 2.5, ref);
  assert.equal(sug.w, 60);
  assert.equal(sug.ref, ref.date);
  assert.notEqual(suggestForMood(last, 1, 'pain', 2.5, ref).w, 60);
});

test('cible droite réglable, alerte, nom, 11,25 kg', () => {
  const b = blockAt(now);
  assert.equal(blockPct(b), 45);
  assert.equal(blockPct(b, 70), 70);
  assert.equal(rightTarget({ leftW: 50, block: b, pct: 70 }), 35);
  assert.match(targetLine(b, 35, 70), /70 % du gauche, réglé par toi/);
  assert.equal(rightTooHeavy({ rightW: 35, leftW: 50, block: b, pct: 70 }), false);
  assert.equal(rightTooHeavy({ rightW: 40, leftW: 50, block: b, pct: 70 }), true);
  assert.equal(normalName('Push récup', ['Pull']), 'Push');
  assert.equal(normalName('Push récup', ['Push']), 'Push unilatéral');
  assert.match(fmtKg(11.25), /^11[.,]25$/);
});
