const CACHE_NAME = "buyaka-puma-app-v185-manual-product-search-v9";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css?v=20261223-standalone-portal",
  "./script.js?v=20261230-stok360-scanner-v7",
  "./weekly-champions.js?v=20261106-californian-champion-v5",
  "./store-management.js?v=20261109-period-aware-comment-v3",
  "./store-tracking.js?v=20261126-dashboard-v12",
  "./performance-league.js?v=20261102-excel-source",
  "./top5-analysis.js?v=20261106-business-unit-filter-v1",
  "./stock-turnover.js?v=20261114-category-tabs-v1",
  "./shift-program.js?v=20261113-w47-schedule-v1",
  "./sd-karne.js?v=20261113-dynamic-header-detect-v3",
  "./personnel-management.js?v=20261220-sdkarne-v2",
  "./data-dashboards.js?v=20261224-turnover-v2",
  "./annual-dashboard.js?v=20261210-annual-excel-direct-v2",
  "./education.js?v=20261113-november-calendar-v2",
  "./manifest.json",
  "./puma-bg.jpg.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        APP_SHELL.map((url) => cache.add(url).catch((error) => {
          console.warn("Önbelleğe alınamayan uygulama dosyası:", url, error);
          return null;
        }))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("buyaka-puma-app-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (/data\.json$/i.test(url.pathname) || /performance-league\.json$/i.test(url.pathname) || /\.(pdf|docx|pptx|xlsx?)$/i.test(url.pathname)) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      })
  );
});
