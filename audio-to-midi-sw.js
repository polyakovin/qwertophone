const shell = "/audio-to-midi/index.html";
const route = "/audio-to-midi/";
const assets = new Set(["/audio-to-midi/index.html","/static/css/main.a771506c.css","/static/js/main.725d03b0.js","/static/js/106.3763c25d.chunk.js","/static/js/56.fd302fe5.chunk.js","/static/js/656.896549dc.chunk.js","/static/js/12.283983ee.chunk.js","/static/js/843.07454d37.chunk.js","/static/js/350.df945cba.chunk.js","/static/js/628.fae27d2d.chunk.js","/static/js/513.92b1d335.chunk.js","/static/js/585.b62ff16e.chunk.js","/static/js/221.8abee1cc.chunk.js","/static/js/491.ac22dcb9.chunk.js","/static/js/238.da34ddbd.chunk.js","/static/js/787.f3e9ff6d.chunk.js","/static/js/123.f36f4182.chunk.js","/static/js/736.e3789185.chunk.js","/static/js/704.f9b98909.chunk.js","/static/js/audio-to-midi-analysis.4d420b8d.chunk.js","/static/js/239.a93ccb67.chunk.js","/static/js/874.71c0387c.chunk.js","/static/js/726.3326ad05.chunk.js","/static/js/594.63ee96f5.chunk.js","/static/js/398.162b7e50.chunk.js","/static/js/340.4abc229c.chunk.js","/static/js/530.bd71e66c.chunk.js","/models/basic-pitch/model.json","/models/basic-pitch/group1-shard1of1.bin","/guitar-capture.worklet.js?v=3","/samples/library/studioresonantpiano.mp3","/samples/library/steel-guitar.mp3","/samples/library/synth-bass.mp3","/samples/library/drums.mp3"]);
const version = "103e1a3874e3c4d0";
/* eslint-env es2020, serviceworker */
/* global assets, route, shell, version */

const cachePrefix = 'melody-generator-audio-to-midi-';
const cacheName = `${cachePrefix}${version}`;
const converter = url => new URL(url).pathname.replace(/\/?$/, '/') === route;
const analysisWorker = url =>
  /\/audio-to-midi-analysis[.-].*\.js$/.test(new URL(url).pathname);

globalThis.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then(cache =>
        cache.addAll(
          Array.from(assets, asset => new Request(asset, { cache: 'reload' })),
        ),
      )
      .then(() => globalThis.skipWaiting()),
  );
});

globalThis.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key.startsWith(cachePrefix) && key !== cacheName)
            .map(key => caches.delete(key)),
        ),
      )
      .then(() => globalThis.clients.claim()),
  );
});

globalThis.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== globalThis.location.origin)
    return;
  const getCache = () => caches.open(cacheName);
  if (request.mode === 'navigate' && converter(url)) {
    event.respondWith(
      fetch(request).catch(() => getCache().then(cache => cache.match(shell))),
    );
  } else if (assets.has(url.pathname + url.search)) {
    event.respondWith(
      (async () => {
        // The analysis worker is emitted under /static/js, outside the page's
        // route. The root scope lets its own model and chunk requests use the cache.
        const client =
          event.clientId && (await globalThis.clients.get(event.clientId));
        if (client && !converter(client.url) && !analysisWorker(client.url))
          return fetch(request);
        return (await (await getCache()).match(request)) || fetch(request);
      })(),
    );
  }
});
