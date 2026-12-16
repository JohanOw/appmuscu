// Migrations de données v2.3. Fonctions pures : aucun accès à la base ni au DOM.
// Testées par tests/v23.test.mjs. L'appel et l'écriture se font dans app.js (boot).

export const HT_FROM = 'Barbell_Hip_Thrust';
export const HT_TO = 'custom_mw6hm706zjuhl';
export const HT_FLAG = 'mig-hipthrust';
export const HT_BACKUP = 'mig-hipthrust-backup';

const clone = (v) => JSON.parse(JSON.stringify(v));

/**
 * Fusionne l'exercice « Barbell_Hip_Thrust » dans l'exercice perso « Hip thrust ».
 * Ne fait rien (renvoie null) si l'un des deux manque : la migration est donc idempotente.
 * Entrées non modifiées. Renvoie la copie de sauvegarde (avant changement) et les enregistrements à écrire.
 */
export function planHipThrust({ exercises, workouts, sessions, active = null }, from = HT_FROM, to = HT_TO) {
  const src = exercises.find((e) => e.id === from);
  const dst = exercises.find((e) => e.id === to);
  if (!src || !dst) return null;
  const usesFrom = (items) => (items || []).some((it) => it?.exerciseId === from);
  const wk = workouts.filter((w) => usesFrom(w.items));
  const ss = sessions.filter((s) => usesFrom(s.items));
  const act = active && usesFrom(active.items) ? active : null;
  const backup = clone({ exercises: [src, dst], workouts: wk, sessions: ss, active: act });

  const workoutsOut = wk.map((w) => {
    const has = w.items.some((it) => it.exerciseId === to);
    // Déjà présent dans la séance type : on retire le doublon au lieu de le renommer.
    const items = has
      ? w.items.filter((it) => it.exerciseId !== from)
      : w.items.map((it) => (it.exerciseId === from ? { ...clone(it), exerciseId: to } : clone(it)));
    return { ...clone(w), items };
  });
  const moveItems = (items) => items.map((it) => (it.exerciseId === from ? { ...clone(it), exerciseId: to, name: dst.name } : clone(it)));
  const sessionsOut = ss.map((s) => ({ ...clone(s), items: moveItems(s.items) }));
  const activeOut = act ? { ...clone(act), items: moveItems(act.items) } : null;
  return { backup, workouts: workoutsOut, sessions: sessionsOut, active: activeOut, deleteExercise: from };
}

const normName = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Nouveaux exercices par défaut à ajouter chez un utilisateur existant :
 * seulement ceux dont ni l'identifiant ni le nom (sans accents ni casse) n'existe déjà.
 */
export function missingDefaults(exercises, defaults, ids) {
  const haveId = new Set(exercises.map((e) => e.id));
  const haveName = new Set(exercises.map((e) => normName(e.name)));
  return defaults.filter((d) => ids.includes(d.id) && !haveId.has(d.id) && !haveName.has(normName(d.name))).map(clone);
}

/* ---------- Consignes en français (v2.3) ---------- */
export const EN_PREFIX = '(EN, à reformuler)';
export const CUES_FR = {
  Seated_Leg_Curl: [
    'Règle le dossier : genoux alignés avec l\'axe de la machine.',
    'Boudin sous les mollets, juste au-dessus des chevilles. Cale le boudin des cuisses juste au-dessus des genoux.',
    'Jambes tendues, mains sur les poignées : position de départ.',
    'Expire en ramenant le boudin sous les cuisses, genoux pliés. Buste immobile.',
    'Tiens 1 seconde contracté, puis remonte lentement en inspirant.',
  ].join('\n'),
  Thigh_Abductor: [
    'Assis sur la machine, jambes bien calées contre les coussins, mains sur les poignées.',
    'Haut du corps immobile du début à la fin.',
    'Expire en écartant lentement les jambes.',
    'Tiens 1 seconde, puis reviens doucement en inspirant, sans laisser claquer les charges.',
  ].join('\n'),
  Concentration_Curls: [
    'Assis sur un banc, jambes écartées, pieds au sol, haltère entre les pieds.',
    'Arrière du bras calé contre l\'intérieur de la cuisse, bras tendu, paume vers l\'avant.',
    'Bras immobile : monte l\'haltère vers l\'épaule en expirant. Seul l\'avant-bras bouge.',
    'En haut, petit doigt plus haut que le pouce : serre le biceps 1 seconde.',
    'Redescends lentement en inspirant, sans balancer. Puis change de bras.',
  ].join('\n'),
};

/**
 * Remplace les consignes anglaises connues par leur version française.
 * Seulement si la consigne commence encore par « (EN, à reformuler) » : une consigne déjà réécrite n'est jamais touchée.
 * Renvoie les exercices modifiés (copies) et leurs consignes d'origine (sauvegarde).
 */
export function translateCues(exercises, map = CUES_FR) {
  const changed = [], backup = [];
  for (const e of exercises) {
    if (!map[e.id] || !String(e.cue || '').trim().startsWith(EN_PREFIX)) continue;
    backup.push({ id: e.id, cue: e.cue });
    changed.push({ ...clone(e), cue: map[e.id] });
  }
  return { changed, backup };
}

/* ---------- Carnet de bugs : purge de ce qui est corrigé ---------- */
// Entrées du carnet (champ t = date de création) corrigées dans une version. Retirées au démarrage, copie gardée.
export const FIXED_BUGS = [
  { t: 1794580632073, v: '2.2.0' }, // sauvegarde trop lourde
  { t: 1794402568865, v: '2.2.0' }, // « undo typing » (réglage iOS)
  { t: 1794580341619, v: '2.3.0' }, // mode ressenti
  { t: 1794403261493, v: '2.3.0' }, // unilatéral
  { t: 1794404061919, v: '2.3.0' }, // logo / icône
  { t: 1794403092587, v: '2.3.0' }, // consignes en anglais
  { t: 1794064159827, v: '2.3.0' }, // ajouter / retirer un exercice pendant la séance
  { t: 1794064276987, v: '2.3.0' }, // chrono plus gros, plus de « Fin de séance » pendant le repos
  { t: 1794401708050, v: '2.3.0' }, // passer au prochain exercice pendant le dernier repos
  { t: 1794580497886, v: '2.3.0' }, // modifier la consigne pendant la séance
  { t: 1794404054729, v: '2.3.0' }, // renommer en YeahBuddy
  { t: 1794834205031, v: '2.3.1' }, // ressenti remonté et pris en compte
  { t: 1794834064380, v: '2.3.1' }, // repos sous l'image en unilatéral
  { t: 1794834038276, v: '2.3.1' }, // menu déroulant des exercices en unilatéral
  { t: 1794832967679, v: '2.3.1' }, // poids bilatéral non reporté sur l'unilatéral
  { t: 1794832658559, v: '2.3.1' }, // bonhomme coupé en fin d'exercice
  { t: 1794832341750, v: '2.3.1' }, // commentaire en unilatéral
  { t: 1794832205174, v: '2.3.1' }, // changer l'ordre des exercices en séance
  { t: 1794832084191, v: '2.3.1' }, // échauffement en unilatéral
  { t: 1794832237667, v: '2.3.1' }, // barre de défilement pendant le repos
  { t: 1795872903151, v: '2.4.0' }, // phrases de repos (rester dans sa bulle)
  { t: 1795357249607, v: '2.4.0' }, // dégressif / drop set
  { t: 1796217747539, v: '2.5.0' }, // modifier une séance passée (+ ÷ 2 avant une date)
  { t: 1795872015061, v: '2.5.0' }, // respiration dans les consignes
  { t: 1796831750832, v: '2.5.2' }, // drop set introuvable (unilatéral, superset, repos)
  { t: 1796831760414, v: '2.5.2' }, // superset avec unilatéral : gauche et droite dans le même tour
  { t: 1797344639832, v: '2.5.3' }, // le son de l'appli coupait la musique (session ambient, confirmé sur l'iPhone)
];

/** Sépare le carnet en entrées gardées et entrées corrigées (copies, liste d'entrée non modifiée). */
export function purgeFixedBugs(list, fixed = FIXED_BUGS) {
  const done = new Map(fixed.map((f) => [f.t, f.v]));
  const keep = [], removed = [];
  for (const b of Array.isArray(list) ? list : []) (done.has(b?.t) ? removed : keep).push(done.has(b?.t) ? { ...clone(b), fixedIn: done.get(b.t) } : clone(b));
  return { keep, removed };
}

/* ---------- Haltères : poids saisi par haltère (v2.3) ---------- */
export const PAIR_FLAG = 'mig-pair';
export const PAIR_IDS = ['Incline_Dumbbell_Press', 'Dumbbell_Bench_Press', 'Dumbbell_Shoulder_Press', 'Hammer_Curls', 'Side_Lateral_Raise', 'Concentration_Curls'];

/**
 * Marque « aux haltères » (pair: true) les exercices connus et ceux dont le nom contient « haltère ».
 * Seulement si le champ pair n'a jamais été réglé : un choix fait à la main n'est jamais touché.
 * Les poids déjà saisis ne changent pas (ils étaient déjà le poids d'un haltère). Renvoie des copies.
 */
export function planPairs(exercises, ids = PAIR_IDS) {
  return exercises
    .filter((e) => e.pair === undefined && (ids.includes(e.id) || /halt[eè]re/i.test(normName(e.name))))
    .map((e) => ({ ...clone(e), pair: true }));
}

/* ---------- Muscles des exercices perso (v2.3) ---------- */
export const MUSCLES_FLAG = 'mig-muscles';
// Clé : nom sans accents ni casse (les identifiants perso diffèrent d'un téléphone à l'autre).
export const MUSCLES_BY_NAME = {
  'pendulum squat': 'Quadriceps, Fessiers',
  'hip thrust': 'Fessiers, Ischios',
  'developpe couche convergent': 'Pectoraux, Triceps',
  'developpe militaire convergent': 'Épaules, Triceps',
  'tirage haut convergent': 'Dos, Biceps',
  'rowing convergent': 'Dos, Biceps',
  'triceps poulie haute': 'Triceps',
  'abdos machine allonge': 'Abdos',
};

/**
 * Renseigne le champ « muscles » des exercices connus quand il est vide (jamais d'écrasement).
 * Les accents sont ignorés (« Développe » = « Développé »). Renvoie des copies.
 */
export function planMuscles(exercises, map = MUSCLES_BY_NAME) {
  return exercises
    .filter((e) => !String(e.muscles || '').trim() && map[normName(e.name)])
    .map((e) => ({ ...clone(e), muscles: map[normName(e.name)] }));
}

/* ---------- Noms d'exercices (v2.5) ---------- */
export const NAMES_FLAG = 'mig-names-v25';
// Face pull remplacé par le pull-over poulie haute (même identifiant, aucun historique), Seated Leg Curl en français.
export const RENAMES = [
  { id: 'Face_Pull', from: 'Face pull', name: 'Pull-over poulie haute', muscles: ['Épaules arrière', 'Dos'] },
  { id: 'Seated_Leg_Curl', from: 'Seated Leg Curl', name: 'Leg curl assis', muscles: ['hamstrings', 'Ischios'] },
];

/**
 * Renomme les exercices connus, seulement si le nom n'a pas été changé à la main.
 * Le champ muscles n'est remplacé que s'il vaut encore l'ancienne valeur. Les séances passées suivent le nouveau nom.
 * Renvoie des copies et une sauvegarde (noms et muscles d'origine).
 */
export function planRenames(exercises, sessions, list = RENAMES) {
  const out = { exercises: [], sessions: [], backup: [] };
  const done = new Map();
  for (const r of list) {
    const e = exercises.find((x) => x.id === r.id);
    if (!e || normName(e.name) !== normName(r.from)) continue;
    const n = { ...clone(e), name: r.name };
    if (String(e.muscles || '').trim() === r.muscles[0]) n.muscles = r.muscles[1];
    out.backup.push({ id: e.id, name: e.name, muscles: e.muscles });
    out.exercises.push(n); done.set(r.id, r);
  }
  const hit = (it) => done.has(it?.exerciseId) && it.name;
  for (const s of sessions) {
    if (!(s.items || []).some(hit)) continue;
    out.sessions.push({ ...clone(s), items: s.items.map((it) => (hit(it) ? { ...clone(it), name: done.get(it.exerciseId).name } : clone(it))) });
  }
  return out;
}
