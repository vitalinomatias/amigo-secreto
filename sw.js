const CACHE = "amigo-secreto-v15";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/css/styles.css",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./js/main.js",
  "./js/config.js",
  "./js/router.js",
  "./js/lib/utils.js",
  "./js/lib/storage.js",
  "./js/lib/crypto.js",
  "./js/lib/rules.js",
  "./js/lib/clipboard.js",
  "./js/services/generator.js",
  "./js/ui/feedback.js",
  "./js/ui/dialogs.js",
  "./js/ui/icons.js",
  "./js/ui/view-state.js",
  "./js/views/home.js",
  "./js/views/new-game.js",
  "./js/views/event.js",
  "./js/views/editor.js",
  "./js/views/result.js",
  "./js/views/play.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
  );
});
