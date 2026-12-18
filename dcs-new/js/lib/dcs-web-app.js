/**
 * DCS WEB APP - the pages' side (DRAFT, test site only)
 * -----------------------------------------------------
 * Makes the DCS installable ("Add to Home Screen") and usable without internet,
 * in both views. Loaded by js/lib/alwb.js (ALWB pages) and by the site's own pages (index.html and the others).
 *   1. starts sw.js, which keeps the copies and serves them without a connection;
 *   2. names manifest.json, which gives the app its name, icon and first page;
 *   3. says so when there is no connection;
 *   4. keeps the coming services on the device, for those who ask for it in
 *      Settings ("Use without internet"), and renews them once a day.
 *
 * To be reviewed and tested by IT before production use.
 */
(function () {
  'use strict';

  // Set to false to take the web app away from everyone: at the next visit each
  // browser stops sw.js and deletes the copies. The site itself keeps working.
  var WEB_APP_ON = true;

  if (window.self !== window.top || window.dcsWebApp) return; // not inside a frame

  var SITE = new URL('../../', document.currentScript.src); // the site's main folder, e.g. /new/dcs/
  var NAME = 'dcs-app ' + SITE.pathname + ' ';              // as in sw.js
  var SETTINGS = 'dcs-web-app';                             // localStorage: { keep: 'texts' | 'scores', renewed: time, tried: time }
  var RENEW_AFTER = 20 * 3600 * 1000;                       // once a day
  var SCORES_AFTER = 30 * 24 * 3600 * 1000;                 // scores seldom change: once a month

  var possible = 'serviceWorker' in navigator && 'caches' in window && window.isSecureContext;
  var installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  function read() {
    try { return JSON.parse(localStorage.getItem(SETTINGS) || '{}') || {}; } catch (error) { return {}; }
  }
  function write(values) {
    try { localStorage.setItem(SETTINGS, JSON.stringify(Object.assign(read(), values))); } catch (error) { /* not remembered */ }
  }

  function switchOff() {
    if (!possible) return;
    navigator.serviceWorker.getRegistrations().then(function (workers) {
      workers.forEach(function (worker) { if (worker.scope === SITE.href) worker.unregister(); });
    });
    caches.keys().then(function (names) {
      names.forEach(function (name) { if (name.indexOf(NAME) === 0) caches.delete(name); });
    });
  }
  if (!WEB_APP_ON) { switchOff(); return; }


  // --- 1 and 2. Start; name and icon ---

  if (possible) {
    navigator.serviceWorker.register(new URL('sw.js', SITE).href, { scope: SITE.pathname }).catch(function (error) {
      console.error('[web app] could not start:', error);
    });
  }

  function addToHead(tag, attributes) {
    var element = document.createElement(tag);
    Object.keys(attributes).forEach(function (name) { element.setAttribute(name, attributes[name]); });
    document.head.appendChild(element);
  }
  if (!document.querySelector('link[rel="manifest"]')) addToHead('link', { rel: 'manifest', href: new URL('manifest.json', SITE).href });
  if (!document.querySelector('meta[name="theme-color"]')) addToHead('meta', { name: 'theme-color', content: '#862633' });
  if (!document.querySelector('link[rel="apple-touch-icon"]')) addToHead('link', { rel: 'apple-touch-icon', href: new URL('img/new-look/icon-192.png', SITE).href });

  // Chrome, Edge and Android offer to install; the offer is kept for the button in Settings
  var offer = null;
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    offer = event;
    changed();
  });
  window.addEventListener('appinstalled', function () {
    offer = null;
    installed = true;
    changed();
  });


  // --- 3. No connection: a line at the foot of the window ---

  var line = null;
  function showConnection() {
    var off = navigator.onLine === false;
    if (off && !line) {
      line = document.createElement('div');
      line.setAttribute('role', 'status');
      line.id = 'dcs-offline';
      line.style.cssText = 'position:fixed;z-index:1900;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);box-sizing:border-box;max-width:calc(100% - 24px);' +
        'padding:8px 14px;border-radius:20px;background:#2B2620;color:#fff;font:600 14px/1.35 "Segoe UI",system-ui,sans-serif;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.35)';
      document.body.appendChild(line);
      line.textContent = 'No internet: you are seeing the copy on this device.';
      setTimeout(function () { if (line) { line.remove(); } }, 6000); // said once, then out of the way
    } else if (!off && line) {
      line.remove();
      line = null;
    }
  }
  window.addEventListener('online', showConnection);
  window.addEventListener('offline', showConnection);
  if (document.body) showConnection(); else document.addEventListener('DOMContentLoaded', showConnection);


  // --- 4. The coming services on the device ---

  // What the Service Builder, the PDF and the score viewer need
  var TOOLS = [
    'sb-panel-liturgy.html', 'sb-panel-hliturgy.html', 'sb-panel-consecrationliturgy.html', 'sb-panel-matins.html', 'sb-panel-hmatins.html',
    'sb-panel-vespers.html', 'sb-panel-hvespers.html', 'sb-panel-vesperalliturgy.html', 'sb-panel-hvesperalliturgy.html',
    'sb-panel-presanctified.html', 'sb-panel-other.html', 'sb-panel-export.html', 'css/service-builder.css', 'css/dcs_word_styles.css',
    'js/sb/common-utilities.js', 'js/sb/sb-actors-defs.js', 'js/sb/sb-bishop-data.js', 'js/sb/sb-consecration-data.js', 'js/sb/sb-diocese-data.js',
    'js/sb/sb-embed.js', 'js/sb/sb-mapping-defs.js', 'js/sb/sb-ordination-data.js', 'js/sb/sb-swap-mapping.js', 'js/sb/pdf-lib.min.js',
    'js/sb/service-builder-liturgy.js', 'js/sb/service-builder-hliturgy.js', 'js/sb/service-builder-consecrationliturgy.js',
    'js/sb/service-builder-matins.js', 'js/sb/service-builder-hmatins.js', 'js/sb/service-builder-vespers.js', 'js/sb/service-builder-hvespers.js',
    'js/sb/service-builder-vesperalliturgy.js', 'js/sb/service-builder-presanctified.js', 'js/sb/service-builder-other.js',
    'js/sb/JSON/goa_archdiocese.json', 'js/sb/JSON/goa_atlanta.json', 'js/sb/JSON/goa_boston.json', 'js/sb/JSON/goa_chicago.json',
    'js/sb/JSON/goa_denver.json', 'js/sb/JSON/goa_detroit.json', 'js/sb/JSON/goa_newjersey.json', 'js/sb/JSON/goa_pittsburgh.json',
    'js/sb/JSON/goa_sanfrancisco.json', 'js/sb/JSON/relic_saints.json',
    'css/fonts/Arimo-Regular.ttf', 'css/fonts/Arimo-Bold.ttf', 'css/fonts/Arimo-Italic.ttf', 'css/fonts/Arimo-BoldItalic.ttf', 'css/fonts/Psaltica.ttf',
    'css/fonts/LiberationSerif-Regular.ttf', 'css/fonts/LiberationSerif-Bold.ttf', 'css/fonts/LiberationSerif-Italic.ttf', 'css/fonts/LiberationSerif-BoldItalic.ttf',
    // The reading fonts set at first; others are kept once they have been used
    'css/fonts/new-look/gentium-400-normal.ttf', 'css/fonts/new-look/gentium-400-italic.ttf', 'css/fonts/new-look/gentium-700-normal.ttf', 'css/fonts/new-look/gentium-700-italic.ttf',
    'css/fonts/new-look/literata-400-normal.ttf', 'css/fonts/new-look/literata-400-italic.ttf', 'css/fonts/new-look/literata-700-normal.ttf', 'css/fonts/new-look/literata-700-italic.ttf',
    'js/lib/qrcode.min.js',
    'js/viewer/web/viewer.html', 'js/viewer/web/viewer.css', 'js/viewer/web/viewer.js', 'js/viewer/build/pdf.js', 'js/viewer/build/pdf.worker.js',
    'js/viewer/web/locale/locale.properties', 'js/viewer/web/locale/en-US/viewer.properties'
  ];
  // The Builder's own texts, in this site
  ['lit', 'mat', 'ves', 'cli', 'ord'].forEach(function (text) {
    TOOLS.push(SITE.href + 'h/b/sb/' + text + '/gr-en/index.html');
  });

  function dayNumber(date) { return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5); }

  // All services of the next two weeks; then Vespers, Matins and Liturgy of four more weekends
  function servicesToKeep(index) {
    var today = dayNumber(new Date()), services = [], days = {}, sunday = null, match;
    var pattern = /h\/s\/(\d{4})\/(\d{2})\/(\d{2})\/([a-z0-9]+)\/gr-en\/index\.html/g;
    for (var ahead = 0; ahead < 7 && sunday === null; ahead++) {
      if (new Date((today + ahead) * 864e5).getUTCDay() === 0) sunday = today + ahead;
    }
    while ((match = pattern.exec(index))) {
      var day = Math.round(Date.UTC(+match[1], match[2] - 1, +match[3]) / 864e5), weekday = new Date(day * 864e5).getUTCDay();
      var main = /^(ve|ma|li)$/.test(match[4]);
      if (day < today || day > today + 45) continue;
      if (day >= today + 14 && !((weekday === 0 || weekday === 6) && main)) continue;
      services.push({ path: match[0], day: day, scores: main && (day === sunday || (day === sunday - 1 && match[4] === 've')) });
      if (day < today + 14) days['indexes/' + match[1] + match[2] + match[3] + '.html'] = true;
    }
    services.sort(function (a, b) { return a.day - b.day; });
    return { services: services, days: Object.keys(days) };
  }

  function keptTime(response) { return Number(response.headers.get('x-dcs-kept')) || 0; }

  var running = null;

  /**
   * Brings the copies up to date. level: 'texts' or 'scores' (the texts and the
   * scores of the coming Sunday). Interrupted work goes on from where it was at
   * the next visit. Resolves with { done, failed, total, full }.
   */
  function renew(level, force, onProgress) {
    if (running) return running;
    write({ tried: Date.now() });
    running = (async function () {
      var cache = await caches.open(NAME + 'kept'), state = { done: 0, failed: 0, total: 0, full: false }, wanted = {}, scores = {};

      async function getOne(address, maxAge, look) {
        wanted[address] = true;
        try {
          var copy = await cache.match(address), response = copy;
          if (!copy || (force && maxAge === RENEW_AFTER) || Date.now() - keptTime(copy) > maxAge) {
            var answer = await fetch(address, { cache: 'no-cache', headers: { 'X-DCS-Keep': '1' } });
            if (answer.ok) {
              var headers = new Headers(answer.headers), body = await answer.blob();
              headers.set('x-dcs-kept', String(Date.now()));
              response = new Response(body, { status: 200, headers: headers });
              await cache.put(address, response.clone());
            } else if (answer.status === 404) {
              response = null; // not on this site (any more)
              delete wanted[address];
              state.total--;
            } else if (!copy) {
              throw new Error(answer.status);
            }
          }
          if (look && response) look(await response.clone().text());
          if (response) state.done++;
        } catch (error) {
          state.failed++;
          if (error && error.name === 'QuotaExceededError') state.full = true;
        }
        if (onProgress) onProgress(state);
      }

      // Four at a time, so the server and the connection are not flooded
      async function getAll(list, maxAge) {
        var next = 0;
        state.total += list.length;
        await Promise.all([0, 1, 2, 3].map(async function () {
          while (next < list.length && !state.full && navigator.onLine !== false) {
            var item = list[next++];
            await getOne(new URL(item.path || item, SITE).href, maxAge, item.scores && level === 'scores' ? findScores : null);
          }
        }));
      }

      function findScores(html) {
        (html.match(/\/media\/m\/[^'"#?]+?\.pdf/g) || []).forEach(function (path) { scores[path] = true; });
      }

      async function textOf(file) {
        var response = await fetch(new URL(file, SITE).href, { cache: 'no-cache' });
        if (!response.ok) throw new Error(file + ': ' + response.status);
        return response.text();
      }

      var plan = servicesToKeep(await textOf('servicesindex.json'));
      var books = (await textOf('booksindex.html')).match(/h\/b\/[^'"#?]*?\/gr-en\/index\.html/g) || [];
      books = books.filter(function (path, place) { return books.indexOf(path) === place; });
      await getAll(plan.services.concat(books, TOOLS, plan.days), RENEW_AFTER);
      if (level === 'scores' && !state.full) await getAll(Object.keys(scores), SCORES_AFTER);

      // Anything missing: the rest is fetched at a later visit, an hour from now at the earliest
      if (!state.failed && !state.full && state.done === state.total) {
        // Past services and scores make room for the coming ones
        var keys = await cache.keys();
        await Promise.all(keys.map(function (request) { return wanted[request.url] ? null : cache.delete(request); }));
        write({ renewed: Date.now() });
      }
      return state;
    })();
    var end = function () { running = null; changed(); };
    running.then(end, end);
    return running;
  }

  function setKeep(level, onProgress) {
    write({ keep: level === 'off' ? '' : level, renewed: 0 });
    if (level === 'off') return Promise.resolve(running).catch(function () {}).then(function () { return caches.delete(NAME + 'kept'); });
    // Ask the browser not to clear the copies when the device runs low on space
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { /* its choice */ });
    return Promise.resolve(running).catch(function () {}).then(function () { return renew(level, false, onProgress); });
  }

  async function status() {
    var count = { services: 0, books: 0, scores: 0, renewed: read().renewed || 0 };
    if (!possible || !(await caches.has(NAME + 'kept'))) return count;
    (await (await caches.open(NAME + 'kept')).keys()).forEach(function (request) {
      if (/\/media\/m\//.test(request.url)) count.scores++;
      else if (/\/dcs\/h\/s\//.test(request.url)) count.services++;
      else if (/\/dcs\/h\/b\/(?!sb\/)/.test(request.url)) count.books++;
    });
    return count;
  }

  // Once a day, a few seconds after a page opens; never on a connection that saves data
  setTimeout(function () {
    var settings = read(), saving = navigator.connection && navigator.connection.saveData;
    if (possible && settings.keep && navigator.onLine !== false && !saving && Date.now() - (settings.renewed || 0) > RENEW_AFTER && Date.now() - (settings.tried || 0) > 3600 * 1000) {
      renew(settings.keep, false).catch(function (error) { console.warn('[web app] not renewed:', error); });
    }
  }, 8000);

  var listeners = [];
  function changed() { listeners.forEach(function (listener) { listener(); }); }

  // For Settings
  window.dcsWebApp = {
    possible: possible,
    isInstalled: function () { return installed; },
    canInstall: function () { return !!offer; },
    install: function () {
      if (!offer) return Promise.resolve();
      var asked = offer;
      offer = null; // an offer can be used once
      asked.prompt();
      return asked.userChoice.then(changed, changed);
    },
    keeping: function () { return read().keep || 'off'; },
    setKeep: setKeep,
    renew: function (onProgress) { return renew(read().keep, true, onProgress); },
    isRunning: function () { return !!running; },
    status: status,
    onChange: function (listener) { listeners.push(listener); }
  };
})();
