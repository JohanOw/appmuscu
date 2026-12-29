// Calculs purs de la v2.6 (séance conseillée, plateaux, bilan du mois, niveau de record).
// Aucun accès au DOM ni à la base. Testés par tests/v26.test.mjs.
import { epley, doneSets, countSets, sessionVolume, nextWorkout, lastTime } from './stats.js';
import { groupsOf } from './v23.js';

const DAY = 864e5;
/** Au-delà, une séance ne fait plus partie des habitudes : elle n'est plus conseillée. */
export const HABIT_DAYS = 21;
/** Délai de repos visé pour un muscle avant de le retravailler. */
export const REST_DAYS = 2;

const itemSets = (it) => doneSets({ items: [it] });
const finished = (sessions, now) => sessions.filter((s) => s.end && s.start <= now);

/**
 * Séance conseillée : parmi celles faites ces 3 dernières semaines, celle dont les muscles sont les plus reposés
 * en moyenne ; à égalité, la plus récemment utilisée. Sans habitude récente : ordre de la liste.
 * Renvoie { workout, days (jours depuis la dernière fois, null si inconnu), rested } ou null.
 */
export function pickWorkout(workouts, sessions, musclesById, now = Date.now()) {
  const usable = workouts.filter((w) => w.items?.length);
  if (!usable.length) return null;
  const done = finished(sessions, now);
  const lastOf = new Map();
  for (const s of done) lastOf.set(s.workoutId, Math.max(lastOf.get(s.workoutId) || 0, s.start));
  const habit = usable.filter((w) => now - (lastOf.get(w.id) ?? -Infinity) <= HABIT_DAYS * DAY);
  if (!habit.length) {
    const w = nextWorkout(usable, done);
    return w ? { workout: w, days: lastOf.has(w.id) ? (now - lastOf.get(w.id)) / DAY : null, rested: true } : null;
  }
  // Muscle principal seulement : un muscle secondaire (ex. dorsaux sur la machine abdos) ne compte pas comme travaillé.
  const main = (it) => groupsOf(musclesById[it.exerciseId] || '')[0];
  const groupLast = new Map();
  for (const s of done) for (const it of s.items) {
    if (!itemSets(it).length) continue;
    const g = main(it);
    if (g != null) groupLast.set(g, Math.max(groupLast.get(g) || 0, s.start));
  }
  // Repos moyen des muscles de la séance (exercice par exercice, donc pondéré par le travail), plafonné à 10 jours.
  const rest = (w) => {
    const v = w.items.map(main).filter((g) => g != null).map((g) => Math.min(10, (now - (groupLast.get(g) ?? -Infinity)) / DAY));
    return v.length ? v.reduce((x, y) => x + y, 0) / v.length : (now - lastOf.get(w.id)) / DAY;
  };
  // Faite dans les dernières 24 h, même écourtée : pas deux fois de suite, sauf si c'est la seule.
  const notToday = habit.filter((w) => now - lastOf.get(w.id) >= DAY);
  const scored = (notToday.length ? notToday : habit).map((w) => ({ workout: w, days: (now - lastOf.get(w.id)) / DAY, rest: rest(w) }));
  // Repos équivalent (séances sœurs, ex. deux séances jambes) : la plus récente, celle en usage.
  scored.sort((a, b) => (Math.abs(a.rest - b.rest) > 0.5 ? b.rest - a.rest : a.days - b.days));
  const { workout, days, rest: r } = scored[0];
  return { workout, days, rested: r >= REST_DAYS && days >= REST_DAYS };
}

const topScore = (t) => (t.w > 0 ? epley(t.w, t.r) : t.r);

/** Environ 10 % de moins, au cran de 2,5 kg le plus proche (0,5 kg pour les petites charges). */
function lighter(w) {
  if (!(w > 0)) return null;
  const step = w >= 25 ? 2.5 : 0.5;
  return Math.max(0.5, Math.round((w * 0.9) / step) * step);
}

/**
 * Plateau : au moins 4 séances de l'exercice (côté donné) sur 3 semaines ou plus, et aucune des 3 dernières
 * ne dépasse la meilleure d'avant. Renvoie { n, weeks, w, r, light } ou null ; light : charge allégée de 10 %.
 */
export function plateau(sessions, exerciseId, side, now = Date.now()) {
  const pts = finished(sessions, now).sort((a, b) => a.start - b.start)
    .map((s) => lastTime([s], exerciseId, null, side)).filter(Boolean);
  if (pts.length < 4 || now - pts[pts.length - 1].date > HABIT_DAYS * DAY) return null;
  // Poids et répétitions seules ne se comparent pas : une série de tête sans charge exclut l'exercice.
  if (new Set(pts.map((p) => p.top.w > 0)).size > 1) return null;
  const recent = pts.slice(-3), before = pts.slice(0, -3);
  let best = before[0];
  for (const p of before) if (topScore(p.top) >= topScore(best.top)) best = p;
  const span = pts[pts.length - 1].date - best.date;
  if (span < 21 * DAY || recent.some((p) => topScore(p.top) > topScore(best.top) + 1e-9)) return null;
  const w = best.top.w;
  return { n: recent.length, weeks: Math.floor(span / (7 * DAY)), w, r: best.top.r, light: lighter(w) };
}

/** Séances du mois (offset 0 : mois en cours, -1 : précédent). */
function inMonth(sessions, offset, now) {
  const d = new Date(now);
  const a = new Date(d.getFullYear(), d.getMonth() + offset, 1).getTime();
  const b = new Date(d.getFullYear(), d.getMonth() + offset + 1, 1).getTime();
  return finished(sessions, now).filter((s) => s.start >= a && s.start < b);
}

/**
 * Bilan d'un mois : { n, volume, sets, records, best, prev:{ n, volume } | null }.
 * best : exercice (et côté) dont le 1RM estimé a le plus monté par rapport au meilleur d'avant ce mois.
 */
export function monthSummary(sessions, offset = 0, now = Date.now()) {
  const cur = inMonth(sessions, offset, now), prev = inMonth(sessions, offset - 1, now);
  const vol = (l) => l.reduce((a, s) => a + sessionVolume(s), 0);
  const tops = (l) => {
    const m = new Map();
    for (const s of l) for (const it of s.items) for (const z of itemSets(it)) {
      if (z.warm || z.drop || !(z.w > 0) || z.side === 'R') continue; // droite en rééducation : retour de blessure, pas un progrès comparable
      const k = `${it.exerciseId}|${z.side || ''}`, e = epley(z.w, z.r);
      if (!m.has(k) || e > m.get(k).e) m.set(k, { e, name: it.name, side: z.side || null });
    }
    return m;
  };
  let best = null;
  if (cur.length) {
    const from = Math.min(...cur.map((s) => s.start));
    const old = tops(finished(sessions, now).filter((s) => s.start < from));
    for (const [k, v] of tops(cur)) {
      const o = old.get(k);
      const pct = o ? Math.round((v.e / o.e - 1) * 100) : 0;
      if (pct > 0 && (!best || pct > best.pct)) best = { name: v.name, side: v.side, pct };
    }
  }
  return {
    n: cur.length, volume: vol(cur), sets: cur.reduce((a, s) => a + s.items.reduce((x, it) => x + countSets(itemSets(it)), 0), 0),
    records: cur.reduce((a, s) => a + s.items.reduce((x, it) => x + itemSets(it).filter((z) => z.pr?.length).length, 0), 0),
    best, prev: prev.length ? { n: prev.length, volume: vol(prev) } : null,
  };
}

/** Niveau de fête d'un record : 'big' pour une vraie charge max, 'small' pour une répétition de plus. */
export const recordLevel = (pr) => (pr?.includes('charge') ? 'big' : 'small');
