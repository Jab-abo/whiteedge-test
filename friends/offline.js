// Scope is the friends subdirectory only. Leave other Pages games and caches alone.
const home = self.registration.scope;
const cacheName = 'whiteedge-friends-471b88090efe4de4';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(home, {cache:'no-cache'});
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('Game unavailable');
    await (await caches.open(cacheName)).put(home,response);
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('whiteedge-friends-') && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== 'navigate' || ![home,home+'index.html'].includes(url.origin+url.pathname)) return;
  event.respondWith((async () => {
    const saved = await caches.match(home,{cacheName});
    // A tiny version check avoids downloading the whole game on each visit.
    // Prefer the saved edition if connectivity is poor, including offline starts.
    if (saved && event.request.cache !== 'reload') {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 850);
      try {
        const version = await fetch(new URL('offline.js', home), {
          cache:'no-cache', signal:controller.signal
        });
        if (version.ok && (await version.text()).includes(cacheName)) return saved;
      } catch { return saved; }
      finally { clearTimeout(timer); }
    }
    try {
      const live = await fetch(event.request);
      if (live.ok || !saved) return live;
    } catch {}
    return saved || Response.error();
  })());
});
