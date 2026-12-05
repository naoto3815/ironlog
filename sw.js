const CACHE = "ironlog-v11";
const ASSETS = ["./", "./index.html", "./app.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  // 必ずネットワークから取得して保存する。addAll だと HTTP キャッシュを使うため、
  // 直前までアプリを開いていた端末では古い app.js が新しいキャッシュに焼き付いてしまう
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(
        ASSETS.map(async (u) => {
          const res = await fetch(`${u}${u.includes("?") ? "&" : "?"}sw=${CACHE}`, { cache: "no-store" });
          if (!res.ok) throw new Error(`fetch failed: ${u}`);
          await c.put(u, res);
        })
      )
    ).then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  // Google Apps Script へのデータ同期など、別オリジンへの通信はキャッシュせず素通しする
  // （ここをキャッシュすると起動時に古いサーバーデータでローカル記録が上書きされる）
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => {
    if (res.ok) {
      const clone = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, clone));
    }
    return res;
  }).catch(() => caches.match("./index.html"))));
});
