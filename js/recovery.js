// v2.5 : programme de rééducation du biceps droit, respiration par type de mouvement, suivi douleur,
// modification d'une séance passée. Fonctions pures (aucun accès à la base ni au DOM). Testées par tests/v25.test.mjs.
// Le programme est celui de Johan et de son kiné : l'appli l'affiche, elle ne le prescrit pas.
import { setRecords } from './stats.js';

const clone = (v) => JSON.parse(JSON.stringify(v));
const normName = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const day = (y, m, d) => new Date(y, m - 1, d).getTime();

/* ---------- Blocs du programme ---------- */
// pct = [min, max] en % de la charge du bras gauche ; la cible utilise le milieu de la fourchette.
export const BLOCKS = [
  { n: 1, from: day(2026, 12, 7), to: day(2026, 12, 20), sets: 3, reps: '15', pct: [30, 40], rir: '4' },
  { n: 2, from: day(2026, 12, 21), to: day(2027, 1, 3), sets: 3, reps: '12-15', pct: [40, 50], rir: '3-4' },
  { n: 3, from: day(2027, 1, 4), to: day(2027, 1, 17), sets: 3, reps: '10-12', pct: [50, 70], rir: '3' },
];
export const TEMPO = '3 s / 1 s / 2 s';

/**
 * Bloc du jour. Avant le 7 décembre : bloc 1 (early: true). Après le 17 janvier : bloc 3 répété (after: true).
 */
export function blockAt(t = Date.now()) {
  const d = new Date(t); const t0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  if (t0 < BLOCKS[0].from) return { ...BLOCKS[0], early: true };
  const b = BLOCKS.find((x) => t0 >= x.from && t0 <= x.to);
  return b ? { ...b } : { ...BLOCKS[BLOCKS.length - 1], after: true };
}

/** Pourcentage par défaut depuis la v2.6 (demande de Johan le 29/12/2026), réglable en séance récup. */
export const DEFAULT_PCT = 70;
/** Pourcentage retenu pour la cible : réglage personnel (pct), sinon milieu de la fourchette du bloc. */
export const blockPct = (b, pct) => (pct > 0 ? pct : (b.pct[0] + b.pct[1]) / 2);

/** Charge droite au-dessus de la cible (tolérance : l'arrondi et le haut de la fourchette du bloc). */
export function rightTooHeavy({ rightW, leftW, block, pair = false, pct }) {
  const r = Number(rightW), l = Number(leftW);
  if (!(r > 0) || !(l > 0) || !block) return false;
  return r > Math.max(rightTarget({ leftW: l, block, pair, pct }), (l * Math.max(block.pct[1], pct || 0)) / 100) + 1e-9;
}

/** Nom d'une séance récup redevenue normale : sans « récup », ou « … unilatéral » si ce nom est déjà pris. */
export function normalName(name, others = []) {
  const base = String(name).replace(/\s*récup\s*$/i, '').trim() || String(name);
  return others.some((o) => normName(o) === normName(base)) ? `${base} unilatéral` : base;
}

/**
 * Charge cible du bras droit : charge gauche × % du bloc, arrondie à 0,5 kg (1 kg aux haltères).
 * Renvoie 0 sans charge gauche connue.
 */
export function rightTarget({ leftW, block, pair = false, pct }) {
  const w = Number(leftW);
  if (!(w > 0) || !block) return 0;
  const step = pair ? 1 : 0.5;
  return Math.max(step, Math.round((w * blockPct(block, pct)) / 100 / step) * step);
}

/** Phrase affichée sur l'écran unilatéral d'une séance récup. */
export function targetLine(block, w, own) {
  const pct = blockPct(block, own);
  const head = `Droite aujourd'hui : ${block.sets} × ${block.reps}`;
  const load = w > 0 ? ` à ${String(w).replace('.', ',')} kg (${String(pct).replace('.', ',')} % du gauche${own ? ', réglé par toi' : ''})` : ` à ${own ? pct : `${block.pct[0]}-${block.pct[1]}`} % du gauche`;
  return `${head}${load} · RIR ${block.rir} · ${TEMPO}`;
}

/**
 * Charge gauche de référence : la plus lourde série gauche du jour (hors échauffement), sinon la meilleure
 * série gauche de la dernière fois. La plus lourde et non la première : la séance est préremplie avec la
 * dernière fois, dont la 1re série est souvent une montée en charge.
 */
export function leftRef(sets, lastLeft) {
  const ws = (sets || []).filter((s) => s.side === 'L' && !s.warm).map((s) => Number(String(s.w).replace(',', '.'))).filter((w) => w > 0);
  if (ws.length) return Math.max(...ws);
  return lastLeft?.top?.w > 0 ? lastLeft.top.w : 0;
}

/* ---------- Respiration par type de mouvement ---------- */
export const BREATH = {
  poussee: 'Respiration : inspire en descendant la charge, souffle en poussant.',
  tirage: 'Respiration : souffle en tirant, inspire en relâchant doucement.',
  jambes: 'Respiration : inspire et gaine avant de descendre, souffle en remontant.',
  abdos: 'Respiration : souffle en contractant, inspire en revenant.',
};
const TIRAGE = /dos|biceps|arriere|trapeze|lombaire/;
const POUSSEE = /pectora|epaule|triceps/;
const JAMBES = /quadri|ischio|fessier|mollet|adducteur|abducteur/;

/** Type de mouvement d'après les muscles (puis le nom) : poussee, tirage, jambes, abdos, ou '' si inconnu. */
export function moveType(ex) {
  const m = normName(ex?.muscles);
  const n = normName(ex?.name);
  if (/abdo/.test(m) || /abdo|crunch/.test(n)) return 'abdos';
  // « Épaules arrière » est un tirage : tester le tirage avant la poussée.
  if (TIRAGE.test(m)) return 'tirage';
  if (POUSSEE.test(m)) return 'poussee';
  if (JAMBES.test(m)) return 'jambes';
  if (/tirage|rowing|curl|traction|face pull|pec-deck inverse/.test(n)) return 'tirage';
  if (/developpe|dips|pompe|extension triceps|elevation/.test(n)) return 'poussee';
  if (/squat|presse|leg|fente|mollet|hip thrust/.test(n)) return 'jambes';
  return '';
}

/** Ligne de respiration, sauf si la consigne en parle déjà (inspire, expire, souffle, respiration). */
export function breathLine(ex, cue = '') {
  if (/inspir|expir|souffl|respir/i.test(cue)) return '';
  return BREATH[moveType(ex)] || '';
}

/* ---------- Séances récup (migration unique) ---------- */
export const RECOVERY_FLAG = 'recup-v25';
export const NEW_EXERCISES = [
  { id: 'Recup_Incline_Convergent', name: 'Développé incliné convergent', muscles: 'Pectoraux, Triceps', image: '', source: 'appmuscu', uni: true },
  { id: 'Recup_Butterfly_Uni', name: 'Butterfly unilatéral', muscles: 'Pectoraux', image: '', source: 'appmuscu', uni: true },
  { id: 'Recup_Tirage_Vertical_Uni', name: 'Tirage vertical poulie unilatéral lent', muscles: 'Dos, Biceps', image: '', source: 'appmuscu', uni: true },
];
export const SET_UNI = ['Hammer_Curls', 'Reverse_Machine_Flyes', 'Low_Cable_Triceps_Extension'];

// Chaque entrée : [identifiant, nom de secours, options]. Les identifiants perso diffèrent d'un téléphone à l'autre.
export const RECOVERY_WORKOUTS = [
  { id: 'push-recup', name: 'Push récup', items: [
    ['custom_mwc3nyqh9vvel', 'Développé couché convergent'],
    ['custom_mwc3obllxirnj', 'Développé militaire convergent'],
    ['Side_Lateral_Raise', 'Élévations latérales'],
    ['Recup_Incline_Convergent', 'Développé incliné convergent', { opt: true }],
    ['Recup_Butterfly_Uni', 'Butterfly unilatéral'],
    ['Concentration_Curls', 'Curl concentré'],
    ['custom_mwc3r8k4gkz8e', 'Abdos machine allongé'],
    ['Hammer_Curls', 'Curl marteau', { hint: 'Enchaîner avec les abdos, sans pause' }],
  ] },
  { id: 'pull-recup', name: 'Pull récup', items: [
    ['custom_mwc3oro6mhl0o', 'Tirage haut convergent'],
    ['custom_mwc3p45el78ed', 'Rowing convergent'],
    ['Reverse_Machine_Flyes', 'Pec-deck inversé'],
    ['Recup_Tirage_Vertical_Uni', 'Tirage vertical poulie unilatéral lent'],
    ['custom_mwc3pgerg6alc', 'Triceps poulie haute'],
    ['Low_Cable_Triceps_Extension', 'Extension triceps poulie basse', { hint: 'Au-dessus de la tête' }],
    ['Machine_Crunch', 'Crunch à la machine'],
  ] },
];

/**
 * Prépare la migration : exercices à créer, exercices à passer en unilatéral, séances récup à créer.
 * Exercice cherché par identifiant puis par nom (sans accents ni casse) ; absent = ignoré (listé dans missing).
 * Une séance récup déjà présente (même identifiant ou même nom) n'est pas recréée. Entrées non modifiées.
 */
export function planRecovery(exercises, workouts) {
  const all = exercises.map(clone);
  const create = [];
  for (const e of NEW_EXERCISES) {
    if (all.some((x) => x.id === e.id || normName(x.name) === normName(e.name))) continue;
    const c = clone(e); create.push(c); all.push(c);
  }
  const update = [];
  for (const id of SET_UNI) {
    const e = all.find((x) => x.id === id);
    if (e && !e.uni && !create.includes(e)) update.push({ ...e, uni: true });
  }
  const find = (id, name) => all.find((x) => x.id === id) || all.find((x) => normName(x.name) === normName(name));
  const order = Math.max(-1, ...workouts.map((w) => w.order ?? 0));
  const newWorkouts = [], missing = [];
  RECOVERY_WORKOUTS.forEach((def, k) => {
    if (workouts.some((w) => w.id === def.id || normName(w.name) === normName(def.name))) return;
    const items = [];
    for (const [id, name, opts] of def.items) {
      const e = find(id, name);
      if (!e) { missing.push(name); continue; }
      items.push({ exerciseId: e.id, sets: 3, ...(opts || {}) });
    }
    newWorkouts.push({ id: def.id, name: def.name, order: order + 1 + k, recovery: true, items });
  });
  return { create, update, workouts: newWorkouts, missing };
}

/* ---------- Suivi douleur ---------- */
export const PAIN_ZONES = [
  { k: 'coude', label: 'Pli du coude' },
  { k: 'biceps', label: 'Biceps' },
  { k: 'avantbras', label: 'Avant-bras' },
  { k: 'poignet', label: 'Poignet' },
  { k: 'fourmis', label: 'Fourmillements' },
];

/** Bilan kiné d'une séance : 2 lignes (date et séance, puis notes et commentaire). '' sans suivi. */
export function fmtPain(session) {
  const p = session?.pain;
  if (!p) return '';
  const d = new Date(session.start);
  const date = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  const scores = PAIN_ZONES.map((z) => `${z.label} ${Number.isFinite(p[z.k]) ? p[z.k] : '-'}/10`).join(' · ');
  return `${date} · ${session.workoutName || 'Séance'}\n${scores}${p.note ? ` · Note : ${p.note}` : ''}`;
}

/** Texte complet du bilan kiné, du plus récent au plus ancien. */
export function painReport(sessions) {
  return sessions.filter((s) => s.end && s.pain).sort((a, b) => b.start - a.start).map(fmtPain).join('\n\n');
}

/* ---------- Modifier une séance passée ---------- */

/**
 * Recalcule les records (champ pr) de toutes les séances terminées, dans l'ordre chronologique,
 * comme à la validation en séance : chaque série est comparée à tout ce qui précède, du même côté.
 * Renvoie les séances dont au moins un record a changé (copies). Entrées non modifiées.
 */
export function recomputePRs(sessions) {
  const sorted = sessions.filter((s) => s.end).map(clone).sort((a, b) => a.start - b.start);
  const done = [];
  const changed = [];
  for (const s of sorted) {
    let diff = false;
    const cur = { ...s, items: s.items.map((it) => ({ ...it, sets: [] })) };
    s.items.forEach((it, ii) => {
      for (const st of it.sets) {
        const before = JSON.stringify(st.pr || []);
        if (st.done && !st.skip) {
          st.pr = setRecords(done, cur, it.exerciseId, st);
        }
        if (JSON.stringify(st.pr || []) !== before) diff = true;
        cur.items[ii].sets.push(st);
      }
    });
    done.push(s);
    if (diff) changed.push(s);
  }
  return changed;
}

/**
 * Raccourci « ÷ 2 avant le… » : divise par 2 les charges d'un exercice dans les séances terminées avant `before`.
 * Utile quand le poids d'un haltère a été saisi comme le total des deux. Résultat au 0,5 kg près.
 * Renvoie { sessions (copies modifiées), sets (nombre de séries touchées) }.
 */
export function halveBefore(sessions, exerciseId, before) {
  const out = [];
  let n = 0;
  for (const s of sessions) {
    if (!s.end || s.start >= before) continue;
    if (!(s.items || []).some((it) => it.exerciseId === exerciseId && it.sets.some((z) => Number(z.w) > 0))) continue;
    const c = clone(s);
    for (const it of c.items) {
      if (it.exerciseId !== exerciseId) continue;
      for (const z of it.sets) if (Number(z.w) > 0) { z.w = Math.round(Number(z.w)) / 2; n++; }
    }
    out.push(c);
  }
  return { sessions: out, sets: n };
}

