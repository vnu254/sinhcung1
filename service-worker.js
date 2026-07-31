const CACHE = "nsc-site-v1";
const ASSETS = [
  "./", "./index.html", "./styles.css", "./script.js", "./manifest.webmanifest",
  "./assets/favicon.svg", "./assets/nguyen-ai-quoc-1921.webp", "./assets/quoc-hoc-hue.webp",
  "./assets/ben-nha-rong.webp", "./assets/truong-duc-thanh.webp", "./assets/tuong-nguyen-tat-thanh-quoc-hoc.webp"
];
self.addEventListener("install", (event) => event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS))));
self.addEventListener("activate", (event) => event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))));
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match("./index.html"))));
});
