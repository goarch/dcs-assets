/**
 * DCS WEB APP - service worker (DRAFT, test site only)
 * ----------------------------------------------------
 * The browser runs this file in the background. It stands between the pages of
 * this DCS site and the server, so that:
 *   - with a connection, every page, script and style is checked with the server
 *     each time: a corrected service or script is seen at once;
 *   - without a connection (or with a very slow one), the copy kept on the device
 *     is shown instead.
 * It must stay in the site's main folder (/new/dcs/): it can only serve what is
 * below its own folder.
 *
 * It is started by js/lib/dcs-web-app.js, which also has the switch that turns the
 * web app off for everyone (WEB_APP_ON). Nothing here has to be changed when
 * services, scripts or styles are published.
 *
 * Copies on the device, per DCS site (/goa/dcs/, /metchicago/dcs/ ... are separate):
 *   kept    services, sacraments and scores the visitor asked for in Settings
 *           (filled by js/lib/dcs-web-app.js)
 *   recent  services and scores opened lately
 *   site    the pages, scripts, styles, fonts and pictures of the site itself
 *
 * To be reviewed and tested by IT before production use.
 */
'use strict';

var SITE = new URL(self.registration.scope);           // e.g. https://dcs.goarch.org/new/dcs/
var NAME = 'dcs-app ' + SITE.pathname + ' ';           // the same name is used in js/lib/dcs-web-app.js
var KEPT = NAME + 'kept', RECENT = NAME + 'recent', RECENT_SCORES = NAME + 'recent scores', OWN = NAME + 'site';
var MAX_RECENT = 60;         // services
var MAX_RECENT_SCORES = 120;
var PATIENCE = 4000;         // ms to wait for the server when there is a copy on the device
var SLOW_FOR = 30000;        // ms: after one such wait, copies are shown at once for this long

// What the home page and a service page need to open without a connection
var SITE_FILES = [
  'index.html', 'day.html', 'library.html', 'music.html', 'settings.html', 'about.html', 'tutor.html',
  'css/new-ui.css', 'css/text-rules.css', 'css/dcs-new-site.css', 'js/lib/icons.js', 'js/lib/dcs-new-site.js', 'data/about.html',
  'img/new-look/seal-color.png', 'img/new-look/seal-white.png', 'img/new-look/icon-192.png',
  'dcs.html', 'servicesindex.html', 'servicesindex.json', 'booksindex.html', 'news.html',
  'css/alwb.css', 'css/jquery.dropdown.css', 'css/font-awesome/css/font-awesome.css', 'js/lib/bootstrap/css/bootstrap.css',
  'css/dcs-new-look-fonts.css', 'css/dcs-new-look-panel.css',
  'js/app.js', 'js/app/main.js', 'js/app/angular_app.js', 'js/app/pref_app.js', 'js/lib/pref_storage.js',
  'css/font-awesome/fonts/fontawesome-webfont.woff', 'js/lib/bootstrap/fonts/glyphicons-halflings-regular.woff', 'img/goapdflogo.png',
  'js/lib/require.js', 'js/lib/dcs.js', 'js/lib/alwb.js', 'js/lib/jquery-2.0.3.js', 'js/lib/jquery.dropdown.js', 'js/lib/bootstrap/js/bootstrap.js',
  'js/lib/angular.js', 'js/lib/ui_bootstrap_tpls.js', 'js/lib/dcs-web-app.js'
];


// --- 1. Start and renewal ---

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(OWN).then(function (cache) {
    return Promise.all(SITE_FILES.map(function (file) {
      // One missing file does not stop the rest
      return cache.add(new Request(new URL(file, SITE).href, { cache: 'no-cache' })).catch(function () { /* fetched when needed */ });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  var ours = [KEPT, RECENT, RECENT_SCORES, OWN];
  event.waitUntil(caches.keys().then(function (names) {
    // Only this site's copies: other sites on the same server keep theirs
    return Promise.all(names.filter(function (name) {
      return name.indexOf(NAME) === 0 && ours.indexOf(name) === -1;
    }).map(function (name) { return caches.delete(name); }));
  }).then(function () { return self.clients.claim(); }));
});


// --- 2. What each request is ---

function kindOf(url) {
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') return 'webfont';
  if (url.origin !== SITE.origin) return null;
  if (/^\/media\/m\/.+\.pdf$/i.test(url.pathname)) return 'score';
  var inSite = url.pathname.indexOf(SITE.pathname) === 0;
  // The Metropolis sites read these from the goa site
  var shared = /\/dcs\/(h\/b\/sb|css)\//.test(url.pathname);
  if (!inSite && !shared) return null;
  if (/\.(mp3|m4a|wav|ogg|mp4|zip|docx?)$/i.test(url.pathname) || /\/dcs\/p\//.test(url.pathname)) return null; // not kept
  if (/\.(ttf|otf|woff2?|eot|png|jpe?g|gif|svg|ico|cur|bcmap|properties)$/i.test(url.pathname)) return 'fixed';
  return 'page';
}

// The pages are plain files: what follows "?" does not change them
function keyOf(url) {
  return url.origin + url.pathname.replace(/\/$/, '/index.html');
}

function shelfOf(url, kind) {
  if (kind === 'score') return RECENT_SCORES;
  return /\/dcs\/(h\/(s|b)|indexes)\//.test(url.pathname) && !/\/h\/b\/sb\//.test(url.pathname) ? RECENT : OWN;
}


// --- 3. Copies on the device ---

function findCopy(key) {
  return [KEPT, RECENT, RECENT_SCORES, OWN].reduce(function (found, name) {
    return found.then(function (copy) {
      return copy || caches.has(name).then(function (has) {
        return has ? caches.open(name).then(function (cache) { return cache.match(key); }) : undefined;
      });
    });
  }, Promise.resolve(undefined));
}

// response: a copy of its own, not the one handed to the page
async function keepCopy(key, response, shelf) {
  try {
    if (await caches.has(KEPT)) {
      var kept = await caches.open(KEPT);
      if (await kept.match(key)) { await kept.put(key, response); return; }
    }
    var cache = await caches.open(shelf);
    if (shelf === OWN) {
      var old = await cache.match(key), date = response.headers.get('last-modified');
      if (old && date && old.headers.get('last-modified') === date) return; // the same file
    } else {
      await cache.delete(key); // so that it counts as the latest
    }
    await cache.put(key, response);
    var limit = shelf === RECENT ? MAX_RECENT : shelf === RECENT_SCORES ? MAX_RECENT_SCORES : 0;
    if (limit) {
      var keys = await cache.keys();
      for (var i = 0; i < keys.length - limit; i++) await cache.delete(keys[i]);
    }
  } catch (error) { /* no room left on the device: shown, not kept */ }
}

async function dropCopy(key) {
  var names = [KEPT, RECENT, RECENT_SCORES, OWN];
  for (var i = 0; i < names.length; i++) {
    if (await caches.has(names[i])) await (await caches.open(names[i])).delete(key);
  }
}


// --- 4. Answers ---

var slowUntil = 0;

function wait(ms, value) {
  return new Promise(function (resolve) { setTimeout(function () { resolve(value); }, ms); });
}

// Asks the server; a good answer is also kept
function askServer(event, request, key, shelf) {
  var keeping = null;
  var answer = fetch(request).then(function (response) {
    slowUntil = 0;
    if (response.status === 200 && !response.redirected && response.type !== 'opaque') {
      keeping = keepCopy(key, response.clone(), shelf);
    } else if (response.status === 404 || response.status === 410) {
      keeping = dropCopy(key); // taken off the site
    }
    return response;
  });
  // The browser lets this finish even when the page has gone
  event.waitUntil(answer.then(function () { return keeping; }, function () { /* no connection */ }));
  return answer;
}

// Pages, scripts, styles, lists: the server's version, or the copy when it cannot be had
async function newestFirst(event, key, shelf) {
  var request = new Request(event.request, { cache: 'no-cache' }); // "no-cache": ask whether it has changed
  var server = askServer(event, request, key, shelf);
  server.catch(function () { /* handled below */ });
  var copy = await findCopy(key);
  if (!copy) {
    try { return await server; } catch (error) {
      if (event.request.mode === 'navigate') return notOnDevice();
      throw error;
    }
  }
  var alreadySlow = Date.now() < slowUntil;
  try {
    var response = await Promise.race([server, wait(alreadySlow ? 0 : PATIENCE, null)]);
    if (response && response.status < 500) return response;
    if (!response && !alreadySlow) slowUntil = Date.now() + SLOW_FOR;
  } catch (error) { /* no connection */ }
  return copy;
}

// The server lets browsers use scripts and styles for 30 days without asking again.
// An open tab would then go on with an old script after a correction, so that is taken out.
function askEachTime(response) {
  if (response.status !== 200 || response.redirected || response.type === 'opaque') return response;
  var headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-cache');
  return new Response(response.body, { status: 200, statusText: response.statusText, headers: headers });
}

// Fonts, pictures and scores: the copy at once, if there is one
async function copyFirst(event, request, key, shelf) {
  var copy = await findCopy(key);
  var range = event.request.headers.get('range');
  if (range) {
    if (copy) return partOf(copy, range);
    return fetch(event.request);
  }
  if (!copy) {
    try { return await askServer(event, request, key, shelf); } catch (error) {
      if (event.request.mode === 'navigate') return notOnDevice();
      throw error;
    }
  }
  askServer(event, request, key, shelf).catch(function () { /* no connection */ }); // renewed for the next time
  return copy;
}

// The score viewer may ask for a PDF in parts
async function partOf(copy, range) {
  var bytes = await copy.arrayBuffer(), asked = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!asked || (!asked[1] && !asked[2])) return new Response(bytes, { status: 200, headers: { 'Content-Type': copy.headers.get('content-type') || 'application/pdf' } });
  var from = asked[1] ? Number(asked[1]) : Math.max(0, bytes.byteLength - Number(asked[2]));
  var to = asked[1] && asked[2] ? Math.min(Number(asked[2]), bytes.byteLength - 1) : bytes.byteLength - 1;
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + bytes.byteLength } });
  return new Response(bytes.slice(from, to + 1), { status: 206, headers: {
    'Content-Type': copy.headers.get('content-type') || 'application/pdf',
    'Content-Range': 'bytes ' + from + '-' + to + '/' + bytes.byteLength,
    'Content-Length': String(to - from + 1),
    'Accept-Ranges': 'bytes'
  } });
}

// "Is this page there?" (HEAD), without a connection: yes, if it is on the device
async function isThere(event, key) {
  try { return await fetch(event.request); } catch (error) {
    if (await findCopy(key)) return new Response(null, { status: 200 });
    throw error;
  }
}

function notOnDevice() {
  var home = new URL('index.html', SITE).href, settings = new URL('settings.html', SITE).href;
  return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>No connection · Digital Chant Stand</title><style>' +
    'body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F8F6F1;color:#2B2620;font:18px/1.5 "Segoe UI",system-ui,sans-serif}' +
    'main{max-width:34rem;margin:24px;padding:28px;background:#fff;border:1px solid #D9D2C3;border-radius:12px}h1{margin:0 0 10px;font-size:24px;color:#862633}' +
    'nav{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}a,button{font:inherit;font-weight:600;padding:10px 16px;border:1px solid #174985;border-radius:8px;background:none;color:#174985;text-decoration:none;cursor:pointer}' +
    '@media (prefers-color-scheme:dark){body{background:#0E1828;color:#F1ECE0}main{background:#16233A;border-color:#33425C}h1{color:#F0A9B2}a,button{color:#A9CBF5;border-color:#A9CBF5}}' +
    '</style></head><body><main><h1>No internet connection</h1><p>This page is not on your device. It will open when you are connected again. In Settings you can keep the coming services on this device.</p>' +
    '<nav><button type="button" onclick="location.reload()">Try again</button><a href="' + home + '" target="_top">Home</a><a href="' + settings + '" target="_top">Settings</a></nav></main></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

self.addEventListener('fetch', function (event) {
  var request = event.request, url = new URL(request.url), kind = kindOf(url);
  if (!kind) return; // recordings, forms, other sites: as without the web app
  var key = keyOf(url);
  if (request.method === 'HEAD' && kind === 'page') { event.respondWith(isThere(event, key)); return; }
  if (request.method !== 'GET' || request.headers.has('x-dcs-keep')) return; // dcs-web-app.js keeps those itself
  if (kind === 'webfont') {
    event.respondWith(copyFirst(event, new Request(url.href, { mode: 'cors', credentials: 'omit' }), url.href, OWN));
  } else if (kind === 'fixed' || kind === 'score') {
    event.respondWith(copyFirst(event, request, key, shelfOf(url, kind)));
  } else {
    event.respondWith(newestFirst(event, key, shelfOf(url, kind)).then(askEachTime));
  }
});
