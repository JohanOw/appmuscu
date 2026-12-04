// Tests v2.5 (récup biceps, respiration, douleur, séance passée modifiée). Lancer : node --test tests/v25.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { blockAt, rightTarget, targetLine, leftRef, moveType, breathLine, planRecovery, NEW_EXERCISES, fmtPain, painReport, recomputePRs, halveBefore } from '../js/recovery.js';
import { validateBackup } from '../js/backup.js';

const at = (y, m, d, h = 18) => new Date(y, m - 1, d, h).getTime();
const H = 3600e3;

test('bloc selon la date', () => {
  assert.equal(blockAt(at(2026, 12, 4)).n, 1);
  assert.equal(blockAt(at(2026, 12, 4)).early, true);
  assert.equal(blockAt(at(2026, 12, 7, 0)).n, 1);
  assert.equal(blockAt(at(2026, 12, 20, 23)).n, 1);
  assert.equal(blockAt(at(2026, 12, 21, 0)).n, 2);
  assert.equal(blockAt(at(2027, 1, 3)).n, 2);
  assert.equal(blockAt(at(2027, 1, 4)).n, 3);
  assert.equal(blockAt(at(2027, 1, 17)).after, undefined);
  const late = blockAt(at(2027, 2, 10));
  assert.equal(late.n, 3);
  assert.equal(late.after, true);
});

test('cible du bras droit', () => {
  const b1 = blockAt(at(2026, 12, 10));
  assert.equal(rightTarget({ leftW: 20, block: b1 }), 7); // 35 % de 20
  assert.equal(rightTarget({ leftW: 12, block: b1, pair: true }), 4); // 4,2 arrondi au kg
  assert.equal(rightTarget({ leftW: 25, block: blockAt(at(2027, 1, 5)) }), 15); // 60 %
  assert.equal(rightTarget({ leftW: 17, block: blockAt(at(2026, 12, 22)) }), 7.5); // 45 % = 7,65
  assert.equal(rightTarget({ leftW: '', block: b1 }), 0);
  assert.equal(targetLine(b1, 7), "Droite aujourd'hui : 3 × 15 à 7 kg (35 % du gauche) · RIR 4 · 3 s / 1 s / 2 s");
  assert.match(targetLine(b1, 0), /30-40 % du gauche/);
});

test('charge gauche de référence', () => {
  const sets = [{ side: 'L', w: 30, warm: true }, { side: 'L', w: '22,5' }, { side: 'R', w: 5 }];
  assert.equal(leftRef(sets, { top: { w: 20 } }), 22.5);
  assert.equal(leftRef([{ side: 'L', w: '' }], { top: { w: 20 } }), 20);
  assert.equal(leftRef([], null), 0);
  // Séance préremplie avec une montée en charge : on prend la plus lourde.
  assert.equal(leftRef([{ side: 'L', w: 50 }, { side: 'R', w: 8 }, { side: 'L', w: 60 }, { side: 'L', w: 60 }], null), 60);
});

test('respiration par type de mouvement', () => {
  assert.equal(moveType({ name: 'Développé couché', muscles: 'Pectoraux' }), 'poussee');
  assert.equal(moveType({ name: 'Pec-deck inversé', muscles: 'Épaules arrière' }), 'tirage');
  assert.equal(moveType({ name: 'Curl marteau', muscles: 'Biceps' }), 'tirage');
  assert.equal(moveType({ name: 'Squat', muscles: 'Quadriceps' }), 'jambes');
  assert.equal(moveType({ name: 'Crunch à la machine', muscles: 'Abdominaux' }), 'abdos');
  assert.equal(moveType({ name: 'Abdos machine allongé', muscles: '' }), 'abdos');
  assert.equal(moveType({ name: 'Rowing convergent', muscles: '' }), 'tirage');
  assert.equal(moveType({ name: 'Truc', muscles: '' }), '');
  assert.match(breathLine({ name: 'Squat', muscles: 'Quadriceps' }), /^Respiration/);
  assert.equal(breathLine({ name: 'Curl concentré', muscles: 'Biceps' }, 'monte en expirant'), '');
});

const EX = [
  { id: 'custom_mwc3nyqh9vvel', name: 'Développé couché convergent' },
  { id: 'custom_autre_tel', name: 'Developpe militaire convergent' }, // autre téléphone : trouvé par le nom
  { id: 'Side_Lateral_Raise', name: 'Élévations latérales' },
  { id: 'Concentration_Curls', name: 'Curl concentré' },
  { id: 'Hammer_Curls', name: 'Curl marteau' },
  { id: 'Reverse_Machine_Flyes', name: 'Pec-deck inversé', uni: true },
  { id: 'Machine_Crunch', name: 'Crunch à la machine' },
];

test('séances récup : création unique, recherche par nom, absents ignorés', () => {
  const before = JSON.stringify(EX);
  const p = planRecovery(EX, [{ id: 'push', name: 'Push', order: 0, items: [] }]);
  assert.equal(JSON.stringify(EX), before);
  assert.equal(p.create.length, 3);
  assert.deepEqual(p.update.map((e) => e.id), ['Hammer_Curls']); // déjà uni ou absent : non touché
  const [push, pull] = p.workouts;
  assert.equal(push.name, 'Push récup');
  assert.equal(push.recovery, true);
  assert.equal(push.order, 1);
  assert.ok(push.items.every((it) => it.sets === 3));
  assert.equal(push.items[1].exerciseId, 'custom_autre_tel');
  assert.equal(push.items.find((it) => it.exerciseId === 'Recup_Incline_Convergent').opt, true);
  assert.ok(!push.items.some((it) => it.ss));
  assert.deepEqual(pull.items.map((it) => it.exerciseId), ['Reverse_Machine_Flyes', 'Recup_Tirage_Vertical_Uni', 'Machine_Crunch']);
  assert.ok(p.missing.includes('Abdos machine allongé'));
  // Deuxième passage avec le résultat : rien à refaire.
  const again = planRecovery([...EX, ...p.create], [...p.workouts]);
  assert.equal(again.create.length, 0);
  assert.equal(again.workouts.length, 0);
  // Les nouvelles séances passent la validation de sauvegarde (synchro GitHub).
  assert.doesNotThrow(() => validateBackup({ app: 'AppMuscu', format: 1, exercises: [...EX, ...p.create], workouts: p.workouts, sessions: [], kv: {} }));
  assert.equal(NEW_EXERCISES.every((e) => e.uni), true);
});

const S = (id, start, items, extra = {}) => ({ id, workoutName: 'Push récup', start, end: start + H, items, ...extra });
const I = (exerciseId, sets) => ({ exerciseId, name: exerciseId, sets: sets.map(([w, r, side, pr]) => ({ w, r, done: true, ...(side ? { side } : {}), ...(pr ? { pr } : {}) })) });

test('bilan kiné : 2 lignes par séance', () => {
  const s = S('a', at(2026, 12, 8), [], { pain: { coude: 2, biceps: 3, avantbras: 0, poignet: 1, fourmis: 0, note: 'raideur le matin' } });
  assert.equal(fmtPain(s), '08/12/2026 · Push récup\nPli du coude 2/10 · Biceps 3/10 · Avant-bras 0/10 · Poignet 1/10 · Fourmillements 0/10 · Note : raideur le matin');
  assert.equal(fmtPain(S('b', 0, [])), '');
  const r = painReport([s, S('c', at(2026, 12, 10), [], { pain: { coude: 1 } })]);
  assert.match(r, /^10\/12\/2026/);
  assert.match(r, /Biceps -\/10/);
});

test('records recalculés après modification, côté par côté', () => {
  const a = S('a', at(2026, 12, 1), [I('X', [[50, 8]]), I('U', [[20, 10, 'L'], [8, 10, 'R']])]);
  const b = S('b', at(2026, 12, 3), [I('X', [[60, 8, null, ['charge', '1rm']]]), I('U', [[20, 10, 'L'], [9, 10, 'R']])]);
  // Séance b corrigée : 60 était une erreur, c'était 45.
  b.items[0].sets[0].w = 45;
  const changed = recomputePRs([b, a]);
  assert.deepEqual(changed.map((s) => s.id), ['b']);
  assert.deepEqual(changed[0].items[0].sets[0].pr, []);
  assert.deepEqual(changed[0].items[1].sets[1].pr, ['charge', '1rm']); // droite 9 > 8, comparé à la droite seulement
  assert.deepEqual(changed[0].items[1].sets[0].pr, []); // gauche égale
  assert.equal(b.items[0].sets[0].pr.length, 2); // entrée non modifiée
});

test('÷ 2 avant une date', () => {
  const ss = [S('a', at(2026, 11, 1), [I('H', [[24, 10], [23, 8]]), I('Y', [[50, 5]])]), S('b', at(2026, 12, 1), [I('H', [[12, 10]])]), { id: 'c', start: at(2026, 11, 2), items: [I('H', [[24, 1]])] }];
  const r = halveBefore(ss, 'H', at(2026, 11, 15));
  assert.equal(r.sets, 2);
  assert.deepEqual(r.sessions.map((s) => s.id), ['a']);
  assert.deepEqual(r.sessions[0].items[0].sets.map((z) => z.w), [12, 11.5]);
  assert.equal(r.sessions[0].items[1].sets[0].w, 50);
  assert.equal(ss[0].items[0].sets[0].w, 24);
});

/* ---------- v2.5 : noms d'exercices ---------- */
import { planRenames } from '../js/migrate.js';
import { EX_ART, artSrc, videoOf } from '../js/exart.js';
import { existsSync } from 'node:fs';

test('planRenames : Face pull et Seated Leg Curl renommés, séances passées suivies', () => {
  const ex = [{ id: 'Face_Pull', name: 'Face pull', muscles: 'Épaules arrière' }, { id: 'Seated_Leg_Curl', name: 'Seated Leg Curl', muscles: 'hamstrings', cue: 'x' }];
  const ss = [{ id: 1, items: [{ exerciseId: 'Seated_Leg_Curl', name: 'Seated Leg Curl' }, { exerciseId: 'Pullups', name: 'Tractions' }] }, { id: 2, items: [{ exerciseId: 'Pullups' }] }];
  const p = planRenames(ex, ss);
  assert.deepEqual(p.exercises.map((e) => [e.name, e.muscles]), [['Pull-over poulie haute', 'Dos'], ['Leg curl assis', 'Ischios']]);
  assert.equal(p.exercises[1].cue, 'x');
  assert.equal(p.sessions.length, 1);
  assert.deepEqual(p.sessions[0].items.map((i) => i.name), ['Leg curl assis', 'Tractions']);
  assert.equal(ex[0].name, 'Face pull'); // entrée non modifiée
  assert.equal(p.backup.length, 2);
});

test('planRenames : un nom ou des muscles changés à la main ne sont jamais écrasés', () => {
  const p = planRenames([{ id: 'Face_Pull', name: 'Mon face pull', muscles: 'Épaules arrière' }, { id: 'Seated_Leg_Curl', name: 'seated leg curl', muscles: 'Ischios, mollets' }], []);
  assert.equal(p.exercises.length, 1);
  assert.deepEqual([p.exercises[0].name, p.exercises[0].muscles], ['Leg curl assis', 'Ischios, mollets']);
});

test('images et vidéos v2.5 : chaque fichier lié existe', () => {
  const root = new URL('../', import.meta.url);
  for (const k of ['Hammer_Curls', 'Face_Pull', 'Seated_Leg_Curl', 'Recup_Incline_Convergent', 'Standing_Military_Press', 'Recup_Butterfly_Uni', 'Recup_Tirage_Vertical_Uni', 'Barbell_Bench_Press_-_Medium_Grip', 'Machine_Crunch']) {
    assert.ok(EX_ART[k], k);
    assert.ok(existsSync(new URL(artSrc(k), root)), artSrc(k));
    if (videoOf(k)) assert.ok(existsSync(new URL(videoOf(k), root)), videoOf(k));
  }
});
