/* Форма — service worker. Меняйте версию кэша при обновлении файлов приложения. */
const CACHE_VERSION = 'forma-v1.2.0';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/favicon-32.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png',
  './images/exercises/ab-rollout.webp',
  './images/exercises/barbell-curl.webp',
  './images/exercises/bench-press.webp',
  './images/exercises/bent-over-row.webp',
  './images/exercises/bicycle-crunch.webp',
  './images/exercises/bodyweight-squat.webp',
  './images/exercises/cable-fly.webp',
  './images/exercises/calf-raise.webp',
  './images/exercises/close-grip-push-up.webp',
  './images/exercises/crunch.webp',
  './images/exercises/db-bench-press.webp',
  './images/exercises/db-curl.webp',
  './images/exercises/deadlift.webp',
  './images/exercises/dips.webp',
  './images/exercises/face-pull.webp',
  './images/exercises/front-squat.webp',
  './images/exercises/glute-bridge.webp',
  './images/exercises/hammer-curl.webp',
  './images/exercises/hanging-leg-raise.webp',
  './images/exercises/hyperextension.webp',
  './images/exercises/incline-db-press.webp',
  './images/exercises/lateral-raises.webp',
  './images/exercises/lat-pulldown.webp',
  './images/exercises/leg-curl.webp',
  './images/exercises/leg-extension.webp',
  './images/exercises/leg-press.webp',
  './images/exercises/lunges.webp',
  './images/exercises/machine-chest-press.webp',
  './images/exercises/one-arm-db-row.webp',
  './images/exercises/overhead-press.webp',
  './images/exercises/plank.webp',
  './images/exercises/pull-ups.webp',
  './images/exercises/push-ups.webp',
  './images/exercises/rear-delt-fly.webp',
  './images/exercises/romanian-deadlift.webp',
  './images/exercises/russian-twist.webp',
  './images/exercises/seated-cable-row.webp',
  './images/exercises/seated-shoulder-press.webp',
  './images/exercises/skull-crusher.webp',
  './images/exercises/squat.webp',
  './images/exercises/triceps-pushdown.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function offlinePage() {
  return new Response(
    '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Нет сети</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#0d120e;color:#f2f6eb;font:16px system-ui,sans-serif"><div style="text-align:center;padding:24px"><div style="font-size:44px;margin-bottom:8px">🏋️</div><strong>Нет подключения</strong><p style="color:#96a18f;margin-top:8px">Откройте приложение ещё раз, когда сеть появится.</p></div></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Страницы: сначала сеть, при отсутствии связи — сохранённая оболочка.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response && response.ok) {
            const cache = await caches.open(CACHE_VERSION);
            await cache.put('./index.html', response.clone());
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_VERSION);
          const cached = (await cache.match('./index.html')) || (await cache.match('./'));
          return cached || offlinePage();
        })
    );
    return;
  }

  // Статика: отдаём из кэша сразу и обновляем в фоне.
  const networkPromise = fetch(request)
    .then(async (response) => {
      if (response && response.ok) {
        const cache = await caches.open(CACHE_VERSION);
        await cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  event.waitUntil(networkPromise.catch(() => undefined));

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      const cached = await cache.match(request);
      if (cached) return cached;
      const fresh = await networkPromise;
      if (fresh) return fresh;
      return new Response('Офлайн', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    })()
  );
});
