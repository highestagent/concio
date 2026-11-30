/* Concio service worker. scripts/build-sw.mjs fills in the version and the
 * precache list and writes the result to dist/sw.js.
 *
 * Goal: once a student has opened Concio, it relaunches with no network.
 * The app shell, the verified figures and the 3D runtime are precached;
 * the large anatomy models and Google Fonts are cached the first time they
 * load. Firebase and Gemini requests are never touched, so cloud AI, sign-in
 * and sync behave exactly as without a service worker. */

const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const SHELL_CACHE = `concio-shell-${VERSION}`;
const RUNTIME_CACHE = 'concio-runtime-v1';
const NAVIGATION_TIMEOUT_MS = 4000;
const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith('concio-shell-') && k !== SHELL_CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') {
      event.respondWith(networkFirstShell(request));
      return;
    }
    if (url.pathname === '/sw.js') return;
    // Hashed assets, vendor bundles, thumbnails and models never change under
    // the same URL, so the cached copy is always right.
    event.respondWith(cacheFirst(request));
    return;
  }

  if (FONT_HOSTS.has(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request));
  }
  // Everything else (Firebase AI Logic, App Check, Auth, Firestore) goes
  // straight to the network.
});

/** Fresh HTML when online (so new deploys show up), the cached shell when not. */
async function networkFirstShell(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await withTimeout(fetch(request), NAVIGATION_TIMEOUT_MS);
    if (response.ok && new URL(request.url).pathname === '/') await cache.put('/', response.clone());
    return response;
  } catch {
    // The app is a hash-routed single page, so every route is the same shell.
    const cached = await caches.match('/');
    return cached ?? Response.error();
  }
}

async function cacheFirst(request) {
  // Module scripts are requested in CORS mode with an Origin header, so a
  // `Vary: Origin` response would never match the precached copy.
  const cached = await caches.match(request, {ignoreVary: true});
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(RUNTIME_CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const refresh = fetch(request)
    .then((response) => {
      if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached ?? refresh;
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
