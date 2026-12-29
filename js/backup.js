// Sauvegarde : export d'un fichier JSON (partage iOS ou téléchargement) et import.
// Les images intégrées (data URL) ne sont jamais sauvegardées : seules leurs adresses le sont.
// Le réglage de synchro (jeton GitHub) n'est jamais exporté et survit à une restauration.
import { getAll, kvAll, kvGet, replaceAll } from './db.js';
import { CATALOG_IMG_BASE } from './defaults.js';

export const BACKUP_FORMAT = 1;
/** Nom fixe : iOS peut ainsi proposer de remplacer l'ancien fichier au lieu d'en créer un nouveau. */
export const BACKUP_NAME = 'appmuscu-sauvegarde.json';
/** Clés de réglages propres à ce téléphone, jamais exportées ni écrasées par une restauration. */
export const LOCAL_ONLY_KV = ['sync'];

/** Remplace les images intégrées : lien du catalogue si l'exercice en vient, sinon pas d'image. */
export function stripImages(exercises, base = CATALOG_IMG_BASE) {
  return exercises.map((e) => (typeof e.image === 'string' && e.image.startsWith('data:')
    ? { ...e, image: e.source === 'free-exercise-db' ? `${base}${e.id}/0.jpg` : '' }
    : e));
}

/** Réglages sans les clés locales (jeton de synchro). */
export function exportableKv(kv) {
  const out = { ...(kv || {}) };
  for (const k of LOCAL_ONLY_KV) delete out[k];
  return out;
}

/** Données de sauvegarde (objet), sans images intégrées ni jeton. */
export async function buildBackupData() {
  const [exercises, workouts, sessions, kv] = await Promise.all([getAll('exercises'), getAll('workouts'), getAll('sessions'), kvAll()]);
  return { app: 'AppMuscu', format: BACKUP_FORMAT, exportedAt: new Date().toISOString(), exercises: stripImages(exercises), workouts, sessions, kv: exportableKv(kv) };
}

export async function buildBackupFile() {
  const data = await buildBackupData();
  return { file: new File([JSON.stringify(data)], BACKUP_NAME, { type: 'application/json' }), counts: { sessions: data.sessions.length, exercises: data.exercises.length } };
}

/**
 * Partage le fichier (feuille de partage iOS : Mail, Enregistrer dans Fichiers / iCloud Drive...).
 * Repli : téléchargement classique. Doit être appelé directement dans un gestionnaire de clic.
 * Renvoie 'shared', 'downloaded' ou 'cancelled'.
 */
export async function shareOrDownload(file) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Sauvegarde AppMuscu' });
      return 'shared';
    } catch (e) {
      if (e.name === 'AbortError') return 'cancelled';
      console.warn('Partage impossible, repli téléchargement', e);
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'downloaded';
}

/* ---------- Sauvegarde compacte (GitHub) ----------
   Le fichier reste un JSON, mais les données y sont compressées (gzip en base64) : environ 10 fois
   plus petit, donc l'envoi au moment de quitter l'appli tient sous la limite de 64 Ko du navigateur. */

/** Format de l'enveloppe : une version de l'appli antérieure à la 2.6 la refuse avec un message clair. */
export const PACK_FORMAT = 2;

const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

/** Texte à envoyer. Repli sur le JSON complet si le navigateur ne sait pas compresser. */
export async function packBackup(data) {
  const text = JSON.stringify(data);
  if (typeof CompressionStream === 'undefined') return text;
  const z = await pipe(new TextEncoder().encode(text), new CompressionStream('gzip'));
  let bin = '';
  for (let i = 0; i < z.length; i += 0x8000) bin += String.fromCharCode(...z.subarray(i, i + 0x8000));
  return JSON.stringify({ app: data.app, format: PACK_FORMAT, exportedAt: data.exportedAt, sessions: data.sessions?.length || 0, gz: btoa(bin) });
}

/** Données complètes à partir d'un objet lu : enveloppe compacte ou ancienne sauvegarde en clair. */
export async function unpackBackup(obj) {
  if (typeof obj?.gz !== 'string') return obj;
  if (obj.format > PACK_FORMAT) throw new Error('Sauvegarde créée par une version plus récente de l\'appli.');
  if (typeof DecompressionStream === 'undefined') throw new Error('Ce navigateur ne sait pas lire la sauvegarde compressée.');
  try {
    const raw = await pipe(Uint8Array.from(atob(obj.gz), (c) => c.charCodeAt(0)), new DecompressionStream('gzip'));
    return JSON.parse(new TextDecoder().decode(raw));
  } catch { throw new Error('Sauvegarde compressée abîmée.'); }
}

/** Vérifie un objet de sauvegarde déjà lu (fichier ou GitHub). Lève une erreur claire s'il est invalide. */
export function validateBackup(data) {
  if (data?.app !== 'AppMuscu') throw new Error('Ce fichier n\'est pas une sauvegarde AppMuscu.');
  if (data.format > BACKUP_FORMAT) throw new Error('Sauvegarde créée par une version plus récente de l\'appli.');
  for (const k of ['exercises', 'workouts', 'sessions']) {
    if (!Array.isArray(data[k])) throw new Error(`Sauvegarde incomplète (${k} manquant).`);
    if (data[k].some((x) => typeof x?.id !== 'string' || !x.id)) throw new Error(`Sauvegarde abîmée (${k} sans identifiant).`);
  }
  if (data.kv != null && typeof data.kv !== 'object') throw new Error('Sauvegarde abîmée (réglages illisibles).');
  return data;
}

/** Lit et vérifie un fichier de sauvegarde, sans rien écrire. */
export async function readBackup(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { throw new Error('Fichier illisible : ce n\'est pas un JSON valide.'); }
  return validateBackup(await unpackBackup(data));
}

/** Remplace toutes les données, en gardant les réglages locaux de ce téléphone (synchro). */
export async function restoreBackup(data) {
  const kv = exportableKv(data.kv);
  for (const k of LOCAL_ONLY_KV) { const v = await kvGet(k); if (v !== undefined) kv[k] = v; }
  return replaceAll({ ...data, kv });
}
