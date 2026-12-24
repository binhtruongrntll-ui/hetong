/* 离线缓存：安装时把整个应用存进浏览器，之后打开不需要服务器，也不需要网络。路径都相对本文件所在的文件夹 */
const FILES = ["./icon-180.png","./icon-192.png","./icon-512.png","./icon-mask.png","./index-BP3CCk2b.css","./index-ac5M994K.js","./","./manifest.webmanifest"];
const CACHE = 'contract-filler-c8b0a3066473';
// 只清自己的旧缓存：同一个 GitHub 网址下可能还有别的应用。Mac 上最早的版本用的是 app- 开头
const mine = (k) => k.startsWith('contract-filler-') || (location.hostname === 'localhost' && k.startsWith('app-'));

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k !== CACHE && mine(k)) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('message', (e) => {
  if (e.data === 'update') void self.skipWaiting();
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (new URL(request.url).origin !== location.origin) return e.respondWith(Response.error());
  if (request.method !== 'GET') return;
  e.respondWith(
    (async () => {
      const c = await caches.open(CACHE);
      return (await c.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true })) ?? fetch(request);
    })(),
  );
});
