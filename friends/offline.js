// Scope is the friends subdirectory only. Leave other Pages games and caches alone.
const home = self.registration.scope;
const cacheName = 'whiteedge-friends-e0e9dbf885e64ff5';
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
    try {
      const live = await fetch(event.request);
      if (live.ok) return live;
    } catch {}
    return (await caches.match(home,{cacheName})) || Response.error();
  })());
});
