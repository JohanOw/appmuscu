// Service worker : met l'appli en cache pour qu'elle marche sans réseau.
// IMPORTANT : incrémenter VERSION à chaque mise en ligne, sinon l'iPhone garde l'ancienne version.
const VERSION = 'appmuscu-v2.6.0';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/v23.js',
  './js/migrate.js',
  './img/muscles/base.webp',
  './img/muscles/l1.webp',
  './img/muscles/l2.webp',
  './img/muscles/l3.webp',
  './img/muscles/zones.png',
  './js/db.js',
  './js/defaults.js',
  './js/stats.js',
  './js/recovery.js',
  './js/v26.js',
  './js/cues.js',
  './js/mascot.js',
  './js/sprites.js',
  './img/mascotte/ex-decor.webp',
  './img/mascotte/ex-neon.webp',
  './img/mascotte/ex-decor2.webp', './img/mascotte/ex-neon2.webp', './img/mascotte/ex/Leverage_Chest_Press.webp', './img/mascotte/ex/Barbell_Hip_Thrust.webp', './img/mascotte/ex/Butterfly.webp',
  './js/exart.js',
  './img/mascotte/ex/Incline_Dumbbell_Press.webp',
  './img/mascotte/ex/Barbell_Bench_Press_-_Medium_Grip.webp',
  './img/mascotte/ex/Belt_Squat.webp',
  // v2.4 : vignettes tirées des vidéos (les vidéos ont leur propre cache, voir VIDEOS)
  './img/mascotte/ex/Seated_Cable_Rows.webp',
  './img/mascotte/ex/Leg_Press.webp',
  './img/mascotte/ex/Barbell_Shrug.webp',
  './img/mascotte/ex/Preacher_Curl.webp',
  './img/mascotte/ex/Low_Cable_Triceps_Extension.webp',
  './img/mascotte/ex/Barbell_Incline_Bench_Press_-_Medium_Grip.webp',
  './img/mascotte/ex/Reverse_Machine_Flyes.webp',
  './img/mascotte/ex/Hyperextensions_Back_Extensions.webp',
  './img/mascotte/ex/Concentration_Curls.webp',
  './img/mascotte/ex/Leg_Extensions.webp',
  './img/mascotte/ex/Hammer_Curls.webp', './img/mascotte/ex/Face_Pull.webp', './img/mascotte/ex/Seated_Leg_Curl.webp', './img/mascotte/ex/Recup_Incline_Convergent.webp',
  './img/mascotte/ex/Machine_Crunch.webp',
  './img/mascotte/ex/Machine_Crunch_photo.webp',
  './img/mascotte/ex/Pullups.webp',
  './img/mascotte/ex/Side_Lateral_Raise.webp',
  './img/mascotte/ex/Standing_Calf_Raises.webp',
  './img/mascotte/ex/Thigh_Abductor.webp',
  './img/mascotte/ex/Triceps_Pushdown.webp',
  './img/mascotte/ex/Wide-Grip_Lat_Pulldown.webp',
  './img/mascotte/ex/custom_mw6hkglnchdog.webp',
  './img/mascotte/ex/custom_mwc3obllxirnj.webp',
  './img/mascotte/ex/custom_mwc3p45el78ed.webp',
  './img/mascotte/ex/custom_mwc3pgerg6alc.webp',
  './img/mascotte/ex/custom_mwc3r8k4gkz8e.webp',
  "./img/mascotte/biceps.webp",
  "./img/mascotte/chute.webp",
  "./img/mascotte/couche.webp",
  "./img/mascotte/decor.webp",
  "./img/mascotte/echauf.webp",
  "./img/mascotte/epuise.webp",
  "./img/mascotte/finrepos.webp",
  "./img/mascotte/flex.webp",
  "./img/mascotte/hausse.webp",
  "./img/mascotte/marche.webp",
  "./img/mascotte/motivation.webp",
  "./img/mascotte/pouce.webp",
  "./img/mascotte/record.webp",
  "./img/mascotte/repos.webp",
  "./img/mascotte/saut.webp",
  "./img/mascotte/sortie.webp",
  "./img/mascotte/squat.webp",
  "./img/mascotte/traction.webp",
  "./img/mascotte/transat.webp",
  "./img/mascotte/victoire.webp",
  './js/timer.js',
  './js/backup.js',
  './js/sync.js',
  './js/charts.js',
  './data/catalog.json',
  './img/icons/icon-180.png',
  './img/icons/icon-192.png',
  './img/icons/icon-512.png',
];

// Vidéos d'exercices : cache à part, gardé d'une version à l'autre (environ 8 Mo, pas retéléchargé à chaque mise en ligne).
// Si une vidéo est remplacée par une autre du même nom, incrémenter VIDEO_CACHE.
const VIDEO_CACHE = 'appmuscu-videos-1';
const VIDEOS = ['Barbell_Incline_Bench_Press_-_Medium_Grip', 'Barbell_Shrug', 'Butterfly', 'Concentration_Curls',
  'Hyperextensions_Back_Extensions', 'Leg_Extensions', 'Leg_Press', 'Low_Cable_Triceps_Extension', 'Preacher_Curl',
  'Reverse_Machine_Flyes', 'Seated_Cable_Rows', 'Standing_Calf_Raises', 'Triceps_Pushdown', 'Wide-Grip_Lat_Pulldown',
  'custom_mwc3pgerg6alc', 'Hammer_Curls', 'Face_Pull', 'Seated_Leg_Curl', 'Recup_Incline_Convergent'].map((k) => `./img/videos/${k}.mp4`);

/** Télécharge les vidéos absentes du cache. Une vidéo en échec n'empêche pas l'installation (reprise à la lecture). */
async function cacheVideos() {
  const c = await caches.open(VIDEO_CACHE);
  await Promise.all(VIDEOS.map(async (u) => {
    if (await c.match(u)) return;
    try { const r = await fetch(u, { cache: 'reload' }); if (r.ok && r.status === 200) await c.put(u, r); } catch { /* hors ligne */ }
  }));
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' }))))
    .then(cacheVideos).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== VIDEO_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/**
 * Vidéo : Safari (iPhone) demande des plages d'octets (en-tête Range) et refuse une réponse complète à la place.
 * On sert donc le fichier en cache découpé en réponse 206. Absent du cache : téléchargé en entier, rangé, puis découpé.
 */
async function videoResponse(req) {
  const c = await caches.open(VIDEO_CACHE);
  const key = new URL(req.url).pathname;
  let hit = await c.match(key, { ignoreSearch: true });
  if (!hit) {
    const r = await fetch(key);
    if (!r.ok || r.status !== 200) return r;
    await c.put(key, r.clone());
    hit = r;
  }
  const blob = await hit.blob();
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  const head = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' };
  if (!m) return new Response(blob, { status: 200, headers: { ...head, 'Content-Length': String(blob.size) } });
  let start = m[1] === '' ? blob.size - Number(m[2]) : Number(m[1]);
  let end = m[1] !== '' && m[2] !== '' ? Number(m[2]) : blob.size - 1;
  start = Math.max(0, start); end = Math.min(end, blob.size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  return new Response(blob.slice(start, end + 1), { status: 206, headers: {
    ...head, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${blob.size}` } });
}

// Fichiers de l'appli : cache d'abord. Autres origines (images du catalogue) : réseau normal.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.includes('/img/videos/')) { e.respondWith(videoResponse(e.request).catch(() => Response.error())); return; }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => {
      if (e.request.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    })),
  );
});
