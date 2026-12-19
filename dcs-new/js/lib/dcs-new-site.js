/**
 * DCS NEW LOOK - home page and its companion pages (DRAFT, test site only)
 * -----------------------------------------------------------------------
 * TN's home page, day page, Library, Music, Tutor, Settings and About, adapted to
 * be part of the DCS instead of a separate site:
 *   - services, indexes and news are read from the DCS itself, one folder up;
 *   - View, PDF and Service Builder open the DCS service page (the bilingual
 *     file), which makes every language view, PDF and Word file in the browser;
 *   - no copies of services, no ready-made PDF files, no separate Builder.
 * Comments with D-numbers are TN's own design notes.
 * To be reviewed and tested by IT before production use.
 */
(function () {
  'use strict';
  window.__dcsErrors = []; window.addEventListener('error', function (e) { window.__dcsErrors.push(String(e.message) + ' @' + (e.lineno || '')); }); window.addEventListener('unhandledrejection', function (e) { window.__dcsErrors.push('rejection: ' + String(e.reason)); });
  // The DCS itself: the folder of these pages (/new/dcs/ on the server)
  var PROD = new URL('./', location.href.split(/[?#]/)[0]).href;
  // The Original View is a separate website; this site only links to it
  var ORIGINAL = 'https://dcs.goarch.org/goa/dcs/';
  var LIVE_SERVER = /(^|\.)dcs\.goarch\.org$/.test(location.hostname);
  // Scores and recordings are on the live server only; a test copy opens them there
  var MEDIA = LIVE_SERVER ? location.origin : 'https://dcs.goarch.org';
  var VIEWER = (LIVE_SERVER ? PROD : MEDIA + '/new/dcs/') + 'js/viewer/web/viewer.html?file=';
  var ARCHIVE = 'https://dcs.goarch.org/goa_2026/dcs/'; // the archived site, as in booksindex.html
  // Parts of TN's site that wait for a later stage or a decision (see Settings)
  var LATER = { roles: false, printLang: false, textSize: false, meter: false, parish: true, offline: true, ordinary: false, fonts: true, surface: true };
  function fetchText(rel) { // rel: a path under the site root (h/s/..., servicesindex.json)
    return fetch(PROD + rel, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + rel); return r.text(); });
  }
  var LIVE_MODE = true; // always read from the DCS
  var DEMO_TODAY = (function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  // Interface strings, in English only (the Greek interface was removed on 2026-12-18)
  var STR = {
    en: { booksTitle: 'Sacraments and Services', text: 'Text', listFailed: 'The list could not be loaded.', musicLib: 'Music Library', svcSize: 'Text size in the services', sizeSmall: 'Small', svcSizeNote: 'The A− and A+ buttons in a service change the same size, in smaller steps.', printHead: 'PDF and printing', paperFor: 'Page size of the PDF', paperLetter: 'Letter · 8.5 × 11', paperLbook: 'Letter booklet · 5.5 × 8.5', paperLgbook: 'Legal booklet · 7 × 8.5', paperNote: 'The two smaller sizes are for booklets: in the print window choose Booklet printing, on Letter or Legal paper. This choice does not change the Word download.', printFonts: 'Fonts of the PDF', printFontsDcs: 'Standard', printFontsOwn: 'My text fonts', toolkit: 'Ministry Toolkit', home: 'Home', services: 'Services', music: 'Music', settings: 'Settings', classic: 'Original View', draft: 'New look · prototype · draft for review', beta: 'New look · Beta', preview4: 'Version 4.0 · private preview for review', preview4Short: '4.0 preview', feedback: 'Send feedback', feedbackNote: 'Tell us what helps and what could be better. The form notes the page you were on; your email is optional.', joinTitle: 'Be among the first to know', joinBody: 'Join the Digital Chant Stand mailing list to be the first to know about what’s new and help shape the future of the DCS.', joinBtn: 'Join', notNow: 'Not now', joinNote: 'Opens a short form (about a minute). Joining is optional: the Digital Chant Stand stays free and open to all.', joinDraft: 'Draft: the Microsoft Forms link is added once the form exists (D227).', shapeTitle: 'Help shape the new Chant Stand', today: 'Today', thisSunday: 'Prepare for this Sunday', nextSundayT: 'Prepare for next Sunday', epistle: 'Epistle:', gospel: 'Gospel:', view: 'View', build: 'Service Builder', viewSunday: 'View Sunday', learn: 'Learn to Chant', album: 'Sunday Orthros · Psaltic Art Library', albumEn: 'English', albumEl: 'Greek', allServices: 'All of today’s services and versions', betaIntro: 'Two new features are now in beta: {T} helps you learn and practice each service’s hymns, and {B} automatically assembles the full service, with options for multiple clergy, hierarchical celebrations, ordinations and more that are ready to print or view online.', announcement: 'Announcement', closeAnn: 'Close this announcement', annTitle: 'Announcements', annNew: 'New', annNewN: '{n} new', annNone: 'There are no announcements.', annCantLoad: 'The announcements could not be loaded.', annAll: 'All announcements in the Original View', annSecNotice: 'Notice', annSecFeature: 'New feature', annSecMaterial: 'New material', appDesc: 'Daily Scripture, Saint lives, and prayers', appDl: 'Download', appGet: 'Download the Daily Readings app: {d}. Opens {s}.', appName: 'Daily Readings', appStoreA: 'the App Store', appStoreG: 'Google Play', appCta: 'Download the Daily Readings App', appCtaRest: 'for daily Scripture reading, Lives of the Saints, daily prayers and more.', appOpens: 'Opens {s}.', meterLabel: 'Metered Markings for English Translations', meterOff: 'Hide', meterOn: 'Show', meterEx: 'Example · The Nativity, iambic canon, Ode 1', meterNote: 'The asterisks (*) that mark the meter of the hymns, in Greek and in English, for chanting. They are hidden unless shown here; screen readers never read them aloud.', prevMonth: 'Previous month', nextMonth: 'Next month', archive: '2026 archive', wd: 'SMTWTFS', footer: 'Digital Chant Stand is a National Ministry of the Greek Orthodox Archdiocese of America', back: 'Back', backTo: 'Return to', textLang: 'Text language in services', smaller: 'Smaller text', larger: 'Larger text', lightDark: 'Light / Dark', fullscreen: 'Full screen', splitscreen: 'Return to split screen', close: 'Close', notInProto: 'This service is not in the prototype.', openClassic: 'Open it on the current site ›', noServices: 'No services are published for this day yet.', otherDays: 'The services of this day are published on the current site; the links below open them there.', settingsTitle: 'Settings', iam: 'Put in bold the following service parts:', clergy: 'Clergy', chanter: 'Choir and reader', noEmph: 'No emphasis', iamNote: 'Applies in every service. Preview:', appearance: 'Appearance', light: 'Light', dark: 'Dark', match: 'Match device', textStyle: 'Text style', serif: 'Book · serif', sans: 'Clear · sans', fontsHead: 'Text fonts', licNote: 'Licence note', fnote1: 'Gentium Plus, GFS Didot, Literata, Source Serif 4, Inter and Atkinson Hyperlegible Next are free fonts under the SIL Open Font License.', fnote2: 'Arimo, the font of the Original View, is a free font under the Apache License 2.0.', fontEn: 'English', serifShort: 'Serif', sansShort: 'Sans', surface: 'Reading surface', parchment: 'Parchment', vellum: 'Vellum', linen: 'Linen', paper: 'Paper white', albumLang: 'Album language', both: 'Greek-English', showServices: 'Services on Home', showDefault: 'Main services', showAll: 'All services and versions', showNote: '“Main services” lists the day’s services without the Readings, the daily Hours or a service’s other versions, with a link to the rest; “All services and versions” lists everything the day has.', selectedDay: 'Selected day', backToToday: 'Back to today', goToday: 'Go to Today', modeOfWeek: 'Mode of the week:', lightOnly: 'light appearance only', navMain: 'Main', printIn: 'Print in', search: 'Search this service', searchPh: 'Find in the text…', next: 'Next', prev: 'Previous', noMatch: 'No matches', ofN: 'of', appHead: 'App and use without internet', appInstall: 'Install the Digital Chant Stand', appInstallBtn: 'Install on this device', appInstallNote: 'Opens from its own icon, like an app. Nothing is bought or downloaded from a store.', appInstalled: 'You are using the installed app.', appHowApple: 'iPhone and iPad: in Safari, tap Share, then Add to Home Screen. Mac: in Safari, choose File, then Add to Dock.', appHowOther: 'In the browser’s menu, choose Install app or Add to Home screen. Where this is not offered, the app may be installed already, or the browser does not support it.', keepOff: 'Nothing', keepTexts: 'Texts', keepScores: 'Texts and scores', keepWorking: 'Being kept:', keepBooks: 'sacraments and other services', keepRenewed: 'Updated', keepFailed: 'It could not be done. Please check the connection and try again.', keepFull: 'There is no more room on this device.', keepSome: 'Some could not be fetched; they will be tried again.', keepNoScores: 'No scores were found on this server (the test copy has none of its own).', offline: 'Use without internet', offlineNote: 'Kept on this device: all services of the next two weeks, the Vespers, Matins and Liturgy of the four weekends after that, and the sacraments and other services (about 10 MB to fetch, 80 MB on the device). They are renewed once a day when you open the site with a connection. Scores: those of the coming Sunday, with its Vespers; they need much more room (about 150 MB), so Wi-Fi is best. Recordings are not kept. Whatever you opened lately is also there, even with "Nothing".', offlineUpdate: 'Update now', offlineStatus: 'Kept on this device:', offlineViews: 'services', offlineScores: 'scores', offlineNone: 'Not available in this browser.', language: 'Language', about: 'About', contact: 'Contact', contactFeedback: 'Contact and Feedback', joinList: 'Join DCS Mailing List', audioNote: 'NOTE: Audio and scores may not correspond', index: 'Index', beginning: 'Beginning of Service', show: 'Show', all: 'All', musicTitle: 'Music', proceedTo: 'Click to proceed to the', gloryAll: 'Glory to God in all things.', endOfSvc: 'End of {s}', forDateL: 'for {d}', forDate: 'for', endOf: 'Glory to God in all things. End of', indexOf: 'Parts of the service', indexNone: 'No parts are marked in this service.', navBottom: 'Main (bottom bar)', skip: 'Skip to content', score: 'Score', audio: 'Audio', closeAudio: 'Close the audio', print: 'Print', books: 'Books', commemorated: 'Commemorated today', albumOf: 'Sunday Orthros in the', albumPage: 'album page', langEN: 'English', langGE: 'Greek-English', langGR: 'Greek', selectServices: 'Select Services', textSize: 'Text size', albumsIntro: 'The Sunday Orthros in every mode, recorded by the Psaltic Art Library: open an album in English or in Greek.', thisWeek: 'this week', homeParish: 'Home parish', metropolis: 'Metropolis', parish: 'Parish', noParish: '— none —', chooseMetropolis: '— choose a Metropolis —', parishNote: 'When the Service Builder opens, it starts with this parish already chosen. The service itself changes only when you apply the panel’s choices.', parishApol: 'Apolytikion of the parish:', sizeNormal: 'Normal', sizeLarge: 'Large', sizeXL: 'Extra large', sizeNote: 'Three sizes, kept on this device. The A− / A+ buttons in a service step through the same three.', ordinary: 'Matins opening (Matins Ordinary)', include: 'Include', omit: 'Omit', ordinaryNote: 'The fixed opening of Matins (“Blessed is our God…”, the Royal Office, the Six Psalms’ litany) as the current site inserts it.', more: 'More', moreMenu: 'More options', darkAppearance: 'Dark appearance', toDark: 'Switch to dark appearance', toLight: 'Switch to light appearance', buildShort: 'Build', backTo2: 'Back to', langGreek: 'Greek', langBoth: 'Greek-English', langEnglish: 'English', scoreFull: 'Full screen', scoreSplit: 'Return to split screen', scoreClose: 'Close the music', notLoaded: 'This service could not be loaded.', loadingSvc: 'Loading the service…', byzScore: 'Byzantine score', staffScore: 'Staff score', staff: 'Staff', byzantine: 'Byzantine', melodyTitle: 'Score or audio of the model melody', parishGrp: 'Parish', clergyGrp: 'Clergy', contentsGrp: 'Contents', apply: 'Apply', applied: 'Applied', applying: 'Applying…', applyFailed: 'Your choices could not be applied. Check your connection and try again.', viewOnline: 'View online', pendingNote: 'Changes not yet applied', rowsChanged: 'rows changed', printPdf: 'Print/PDF', word: 'Word Document', typeOf: 'Type', standard: 'Standard', hierarchical: 'Hierarchical', consecration: 'Consecration', export: 'Export', onSite: 'opens on the current site', typeNote: 'The hierarchical options (celebrant hierarch, ordinations, diptychs) and the consecration open on the current site until they are carried over.', parishPreset: 'Your home parish is preset from', noOptions: 'This service has no options of its own.', exportOnly: 'Print this service or download it for Word; the text is as published.', optDeacon: 'Deacon', optDeaconD: 'Includes Deacon’s parts.', optConcel: 'Concelebration', optConcelD: 'Several priests: entrance, apolytikia, kontakion and trisagion as concelebrated.', optConcelVeD: 'Several priests: the entrance and the prokeimenon as concelebrated.', optAnt1a: 'Antiphon 1', optAnt1b: 'Psalm 102', optAnt2a: 'Antiphon 2', optAnt2b: 'Psalm 145', optAnt3a: 'Antiphon 3', optAnt3b: 'Beatitudes', optPrecomm: 'Pre-Communion Prayers', optPrecommD: 'The prayers before Holy Communion.', optMemorial: 'Memorial Service', optMemorialD: 'If allowed on this day; after the Communion hymn.', optMemApol: 'Memorial Apolytikion', optMemApolD: 'After the Small Entrance.', optTrisagion: 'Trisagion Service instead', optTrisagionD: 'Memorial service must be disabled for this to be selectable.', optLoaves: 'Blessing of Loaves', optLoavesD: 'Artoklasia at the end of the Divine Liturgy.', optOrdinary: 'Matins Ordinary', optOrdinaryD: 'The fixed opening: “Blessed is our God…”, the Royal Office, the Six Psalms’ litany.', optPrayers: 'Twelve Matins Prayers', optPrayersD: 'The Priest’s prayers within the Ordinary.', optLauds: 'Lauds Stichologia', optLaudsD: 'The verses of the Lauds psalms.', optDismissal: 'End Litanies and Dismissal', optDismissalD: 'The litanies and the dismissal at the end of Matins.', optLamp: 'Lamp-lighting Prayers', optLampD: 'The Priest’s prayers during the introductory psalm.', optAnoix: 'Anoixantaria', optAnoixD: 'The sung verses of Psalm 103 in place of the read psalm.', optStich: 'Stichologia of “Lord, I have cried”', optStichD: 'The full psalm verses before the stichera.', noCover: 'The commemoration and readings of this day could not be read from its service pages.', readingDay: 'Reading the day’s services…', ieratikon: 'Ieratikon', ierLiturgy: 'The Divine Liturgy of St. John Chrysostom', ierOn: 'Ieratikon (clergy rubrics)', ierOff: 'Without the rubrics', optIer: 'Clergy rubrics (Ieratikon)', optIerD: 'The rubrics and the clergy’s own texts, in their places.', ierReview: 'Ieratikon review', ierPlaced: 'placed', ierUnresolved: 'not placed', ierRow: 'Divine Liturgy (Ieratikon) Testing Only', ierRowEl: 'Θεία Λειτουργία (Ἱερατικόν) · Δοκιμή', version: 'DCS version', pdf: 'PDF', musicTutor: 'Music Tutor', katMove: 'Moveable cycle · Triodion and Pentecostarion', katFixed: 'Fixed cycle · September – August', betaTag: 'Beta', betaSay: 'beta', pickType: 'Choose a kind of service from the list.', pickSvc: 'Choose a service.', pickBook: 'Choose a liturgical book from the list.', pickPart: 'Choose a part of the book.', pickDay: 'Choose a day.', daysWithMusic: 'Only the days with music in the library are listed.', ranksLabel: 'Ieratikon rubrics for', ranksNote: 'Choose one or more ranks: the Ieratikon shows their rubrics. Rubrics that concern everyone always show.', rkHierarch: 'Hierarch', rkPriest: 'Priest', rkDeacon: 'Deacon', rkSubdeacon: 'Subdeacon', rkServer: 'Altar server', rkChanter: 'Choir and reader', ierVideo: 'Video', ierRanks: 'ranks', generic: 'text without the day’s variables', hierarchicalTitle: 'Hierarchical', consecrationTitle: 'Consecration', typeNoteHier: 'The service is converted as the current site’s panel converts it; choose the celebrant hierarch below.', celebrant: 'Celebrant Hierarch', chooseCelebrant: '— choose the celebrant —', epFull: 'Ecumenical Patriarch Bartholomew', titleGr: 'Title and see in Greek, genitive', titleEn: 'Title and see in English', dataMissing: 'The Service Builder’s data could not be loaded.', ordinationsGrp: 'Ordinations', consecrationGrp: 'Consecration', ordDeacon: 'Ordination of a Deacon', ordPriest: 'Ordination of a Priest', ordSubdeacon: 'Ordination of a Subdeacon', ordD: 'Add the ordinand clergyman’s name in Greek (accusative and genitive) and in English.', nameGrAcc: 'Name in Greek, accusative', nameGrGen: 'Name in Greek, genitive', nameEn: 'Name in English', relics: 'Relics', relicsD: 'The saints whose relics are placed in the altar; their names are read in the service.', optEpistleCons: 'Epistle for the Consecration', optEpistleFeast: 'Epistle of the feast', optGospelCons: 'Gospel for the Consecration', optGospelFeast: 'Gospel of the feast', optCommCons: 'Communion hymn for the Consecration', optCommFeast: 'Communion hymn of the feast', optLity: 'Lity and Blessing of Loaves', optLityD: 'The first idiomelon, the litany, the hymn to the Theotokos and the blessing of the loaves.', optFullLity: 'Full Lity', optFullLityD: 'All the idiomela of the Lity.', share: 'Share', showQr: 'Show QR', qrHint: 'Scan this QR code with a phone camera to share this service with another person.', linkCopied: 'Link copied', preview: 'Preview', edit: 'Edit', resetPub: 'Reset to published', resetShort: 'Reset', wordShort: 'Word', rowsRemoved: 'rows removed', labelsChanged: 'labels changed', resetConfirm: 'Reset to the published service? Your choices for this day will be forgotten.', restored: 'Your earlier choices for this service are applied', tutorShort: 'Tutor', builderShort: 'Service Builder', useSB: 'Use Service Builder', useSBTitle: 'Customize Matins in the Service Builder', grant: 'Made possible by a grant from', pdfMaking: 'Preparing the PDF…', bookletMaking: 'Preparing the booklet…', paper: 'Paper', outputGrp: 'Output', fontElRow: 'Greek font', fontEnRow: 'English font', pdfMenu: 'PDF options', luluItem: 'Lulu-ready (two files)', msWord: 'MS Word', boldRow: 'Put in bold', celebrants: 'Celebrants', single: 'Single clergy', multiple: 'Multiple clergy', occasionGrp: 'Occasion', optCons: 'Consecration of the church', lulu: 'Lulu', luluLong: 'Lulu-ready PDF (print on demand)', pdfFailed: 'The PDF could not be made.', printFont: 'Font', fontEl: 'Greek', fontSerif: 'English serif font (Book)', fontSans: 'English sans font (Clear)', currentSite: 'Original View', fontNote: 'Free fonts, loaded from Google Fonts when chosen: Gentium Plus, GFS Didot, Literata, Source Serif 4, Inter and Atkinson Hyperlegible Next under the SIL Open Font License, Arimo under the Apache License. The Greek font sets the Greek text and the English font the English text; the printout and the PDF follow the English font\u2019s style unless the Build sheet says otherwise. Saved on this device.', playAll: 'Play all', play: 'Play', pause: 'Pause', prevHymn: 'Previous hymn', nextHymn: 'Next hymn', back10: 'Back 10 seconds', fwd10: 'Forward 10 seconds', loopHymn: 'Loop this hymn', slower: 'Slower (0.75×, same pitch)', position: 'Position in the recording', modelRec: 'model’s recording', nowPlaying: 'Now playing', endOfList: 'End of the list', skipped: 'skipped', hideWithout: 'Hide hymns without:', scores: 'Scores', hymns: 'hymns', withAudio: 'with audio', withScores: 'with scores', noHymns: 'No hymns match.', noAudioLang: 'no recording in this language', checking: 'checking the model hymn’s files…', noAudio: 'No audio', noScores: 'No scores', versions: 'Versions', onceNote: 'For this hymn only; the order of preference is set in Settings.', follows: 'Follows Model Hymn:', prosomoion: 'Αὐτόμελον·', sbmInvite: 'Inspired to learn the sacred psaltic art of Byzantine music? The School of Byzantine Music offers online and in-person classes in the theory and history of Byzantine music and in its practice at the analogion, for active participation in the liturgical life of our Church. Join a class at', sbmLink: 'sbm.goarch.org', recPref: 'Preferred contributors for recordings', scorePref: 'Preferred contributors for scores', moveUp: 'Move up', moveDown: 'Move down', resetOrder: 'Reset to the site’s order', prefNote: 'In the Music Tutor, when a hymn has several versions the first in this order plays or opens; the names are as the site lists its contributors. Saved on this device.', forKids: 'For Kids', kids1: 'Kids-1', kids2: 'Kids-2', kids2Title: 'The Illustrated Divine Liturgy for Kids', cImg: 'Pictures', cNote: 'Notes', kImg: 'Picture', kNote: 'Note', kAboutIll: 'About the Illustrator', kHeld: 'held (D188)', kidsTitle: 'The Divine Liturgy · for kids', kidsShow: 'For kids · show', kScene: 'Setting the scene', kDo: 'What’s happening now', kWhy: 'Why do we do this?', kMeans: 'What this means', kListen: 'Listen for', kAsk: 'Ask yourself', kPrep: 'Getting ready', kToday: 'Today', kIntro: 'How to use this book', kGloss: 'Glossary', cScene: 'Scene', cDo: 'What’s happening now', cWhy: 'Why', cMeans: 'What it means', cListen: 'Listen for', cAsk: 'Ask yourself', cPrep: 'Getting ready', kReview: 'For kids · review', kPlaced: 'placed', kUnresolved: 'unresolved', kNotToday: 'not on this day', kDetective: 'Be a prayerful liturgical detective. Can you identify:' },
  };
  function t(k) { return STR.en[k] || k; }
  var MODE_SLUG = { 'Mode 1': 'first-mode', 'Mode 2': 'second-mode', 'Mode 3': 'third-mode', 'Mode 4': 'fourth-mode', 'Mode pl. 1': 'plagal-of-the-first-mode', 'Mode pl. 2': 'plagal-of-the-second-mode', 'Grave Mode': 'grave-mode', 'Mode pl. 4': 'plagal-of-the-fourth-mode' };
  var INDEX = {
    ma: [[1, 'Six Psalms', 'Ἑξάψαλμος'], [2, 'God is the Lord / Alleluia', 'Θεὸς Κύριος / Ἀλληλούϊα'], [3, 'Kathismata', 'Καθίσματα'], [4, 'Evlogetaria (Saturdays / Sundays)', 'Εὐλογητάρια'], [5, 'Antiphons (Sundays / Feastdays)', 'Ἀναβαθμοί'], [6, 'Synaxarion', 'Συναξάριον'], [7, 'Katavasiae / Heirmos', 'Καταβασίαι / Εἱρμός'], [8, 'Gospel (Sundays / Feastdays) - Psalm 50', 'Εὐαγγέλιον – Ψαλμὸς Νʹ'], [9, 'Magnificat / Ode ix', 'Τιμιωτέρα / ᾨδὴ θʹ'], [10, 'Exaposteilaria', 'Ἐξαποστειλάρια'], [11, 'Lauds', 'Αἶνοι'], [12, 'Doxology', 'Δοξολογία']],
    ve: [[1, 'Lord, I have cried', 'Κύριε, ἐκέκραξα'], [2, 'Entrance | Gladsome Light', 'Εἴσοδος | Φῶς ἱλαρόν'], [3, 'Prokeimenon | Readings', 'Προκείμενον | Ἀναγνώσματα'], [4, 'Litanies', 'Ἐκτενεῖς'], [5, 'Aposticha', 'Ἀπόστιχα'], [6, 'Pre-festal Canon', 'Προεόρτιος Κανών'], [7, 'Akathist', 'Ἀκάθιστος Ὕμνος'], [8, 'Paraklesis', 'Παράκλησις'], [9, 'Trisagion - Apolytikia', 'Τρισάγιον – Ἀπολυτίκια']],
    li: [[1, 'Antiphon 1', 'Ἀντίφωνον Αʹ'], [2, 'Antiphon 2', 'Ἀντίφωνον Βʹ'], [3, 'Small Entrance', 'Μικρὰ Εἴσοδος'], [4, 'Epistle Reading', 'Ἀπόστολος'], [5, 'Gospel Reading', 'Εὐαγγέλιον'], [6, 'Great Entrance', 'Μεγάλη Εἴσοδος'], [7, 'The Creed', 'Τὸ Σύμβολον τῆς Πίστεως'], [8, 'Lord’s Prayer', 'Κυριακὴ Προσευχή'], [9, 'Memorial Service (as allowed and needed)', 'Μνημόσυνον']],
    vl: [[1, 'Lord, I have cried', 'Κύριε, ἐκέκραξα'], [2, 'Entrance | Gladsome Light', 'Εἴσοδος | Φῶς ἱλαρόν'], [3, 'Readings', 'Ἀναγνώσματα'], [4, 'Epistle Reading', 'Ἀπόστολος'], [5, 'Gospel Reading', 'Εὐαγγέλιον'], [6, 'Great Entrance', 'Μεγάλη Εἴσοδος'], [7, 'The Creed', 'Τὸ Σύμβολον τῆς Πίστεως'], [8, 'Lord’s Prayer', 'Κυριακὴ Προσευχή']]
  };
  function kat(x) { return String(x == null ? '' : x).replace(/\bKatavasias\b/g, 'Katavasiae'); }
  var NICE = { Annunciation: ['Annunciation', 'Εὐαγγελισμός'], Blindman: ['Sunday of the Blind Man', 'Κυριακὴ τοῦ Τυφλοῦ'], Christmas1: ['Nativity of Christ · first canon', 'Χριστούγεννα · αʹ κανών'], Christmas2: ['Nativity of Christ · second canon', 'Χριστούγεννα · βʹ κανών'], Christmas12: ['Nativity of Christ · both canons', 'Χριστούγεννα · ἀμφότεροι οἱ κανόνες'], Cross: ['Exaltation of the Cross', 'Ὕψωσις τοῦ Σταυροῦ'], Dormition: ['Dormition of the Theotokos', 'Κοίμησις τῆς Θεοτόκου'], Epiphany1: ['Theophany · first canon', 'Θεοφάνεια · αʹ κανών'], Epiphany2: ['Theophany · second canon', 'Θεοφάνεια · βʹ κανών'], Epiphany12: ['Theophany · both canons', 'Θεοφάνεια · ἀμφότεροι οἱ κανόνες'], Lazarus: ['Lazarus Saturday', 'Σάββατον τοῦ Λαζάρου'], Lent1: ['Great Lent · 1', 'Μεγάλη Τεσσαρακοστή · 1'], Lent3: ['Great Lent · 3', 'Μεγάλη Τεσσαρακοστή · 3'], Meeting: ['Presentation of Christ', 'Ὑπαπαντή'], MidPentecost: ['Mid-Pentecost', 'Μεσοπεντηκοστή'], PalmSunday: ['Palm Sunday', 'Κυριακὴ τῶν Βαΐων'], Pascha: ['Pascha', 'Πάσχα'], PentSoulSaturday: ['Saturday of Souls before Pentecost', 'Ψυχοσάββατον τῆς Πεντηκοστῆς'], Pentecost1: ['Pentecost · first canon', 'Πεντηκοστή · αʹ κανών'], Pentecost2: ['Pentecost · second canon', 'Πεντηκοστή · βʹ κανών'], Pentecost12: ['Pentecost · both canons', 'Πεντηκοστή · ἀμφότεροι οἱ κανόνες'], Summer: ['Transfiguration · Summer', 'Μεταμόρφωσις · Θέρος'], Theotokos: ['Theotokos', 'Θεοτόκος'], TheotokosAkathist: ['Theotokos · Akathist', 'Θεοτόκος · Ἀκάθιστος'], TheotokosDormition: ['Theotokos · Dormition', 'Θεοτόκος · Κοίμησις'], TheotokosEntry: ['Entry of the Theotokos', 'Εἰσόδια τῆς Θεοτόκου'], Triodion14: ['Triodion · 1 and 4', 'Τριῴδιον · 1 καὶ 4'], Triodion2: ['Triodion · 2', 'Τριῴδιον · 2'], Triodion3: ['Triodion · 3', 'Τριῴδιον · 3'] };
  function nice(x) { var k = String(x == null ? '' : x).trim(); var n = NICE[k]; return n ? (n[0]) : kat(k); }
  function indexFamily(code) { if (/^ma([2-69])?$/.test(code)) return 'ma'; if (/^li([1469])?$/.test(code)) return 'li'; if (/^ve([24-69])?$/.test(code)) return 've'; if (/^vl2?$/.test(code)) return 'vl'; return null; }
  var MODE_EL = { 'Mode 1': 'Ἦχος αʹ', 'Mode 2': 'Ἦχος βʹ', 'Mode 3': 'Ἦχος γʹ', 'Mode 4': 'Ἦχος δʹ', 'Mode pl. 1': 'Ἦχος πλ. αʹ', 'Mode pl. 2': 'Ἦχος πλ. βʹ', 'Grave Mode': 'Ἦχος βαρύς', 'Mode pl. 4': 'Ἦχος πλ. δʹ' };
  var COVER = { 'Mode 1': 'first', 'Mode 2': 'second', 'Mode 3': 'third', 'Mode 4': 'fourth', 'Mode pl. 1': 'plagal-first', 'Mode pl. 2': 'plagal-second', 'Grave Mode': 'grave', 'Mode pl. 4': 'plagal-fourth' };
  var NAMES = { mo: 'Midnight Office', ma: 'Matins', li: 'Divine Liturgy', li2: 'Liturgy Variables / Antiphons', li3: 'Liturgy Variables / Typika and Beatitudes', h91: 'Readings for the Day', ve: 'Vespers' };
  var NAMES_EL = { mo: 'Μεσονυκτικόν', ma: 'Ὄρθρος', li: 'Θεία Λειτουργία', li2: 'Ἀντίφωνα', li3: 'Τυπικὰ καὶ Μακαρισμοί', h91: 'Ἀναγνώσματα', ve: 'Ἑσπερινός' };
  var CODES = { 'Midnight Office': 'mo', 'Matins': 'ma', 'Matins - Customizable': 'ma2', 'Divine Liturgy': 'li', 'Liturgy Variables / Antiphons': 'li2', 'Liturgy Variables / Typika and Beatitudes': 'li3', 'Readings for the Day': 'h91', 'Vespers': 've' };

  // ---------- preferences, remembered on the device ----------
  var KEY = 'dcs-new-ui';
  function browserLang() { var l = (navigator.language || '').toLowerCase(); return l.indexOf('el') === 0 ? 'el' : 'en'; }
  var defaults = { lang: 'both', size: 0, theme: 'auto', surface: 'parchment', face: 'serif', fontSerif: 'literata', fontSans: 'inter', fontEl: 'gentium', album: browserLang(), ui: 'new', parish: '', me: 'none', parishMetropolis: '', services: 'default', ordinary: 'include', printLang: 'both', meter: 'off', paper: 'letter', printFonts: 'dcs' };
  function load() { try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return Object.assign({}, defaults); } }
  // D213: a parish carried in a shared link or QR code (?parish=ID, digits only) shows that parish on this page only; saving any other preference keeps
  // the visitor's own parish (before, the link's parish was saved with the next preference change); choosing a parish in Settings or the Builder saves that choice
  function save(p) { try { var o = p; if (URL_PARISH && String(p.parish) === URL_PARISH) o = Object.assign({}, p, { parish: STORED_PARISH }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var prefs = load();
  var URL_PARISH = (function () { var m = /[?&]parish=(\d{1,7})(?:[&#]|$)/.exec(location.search); return m ? m[1] : null; })(), STORED_PARISH = String(prefs.parish || '');
  function sharedParish() { var v = String(prefs.parish || ''); return /^\d{1,7}$/.test(v) ? v : ''; } // the parish a share or QR code carries: the one this page shows
  // D150: the text fonts, from the DCS's own copies (css/dcs-new-look-fonts.css; the same list of names is in js/lib/alwb.js):
  // Greek text in the Greek font whatever the style; the English fonts apply to the English text. Coverage checked on 13 Nov 2026:
  // Gentium Plus, GFS Didot, Literata, Inter and Arimo carry polytonic Greek (greek-ext); Source Serif 4 has monotonic Greek only;
  // Atkinson Hyperlegible Next is Latin only. Licences: SIL Open Font License; Arimo Apache 2.0 (IT and Legal to confirm).
  var FONTS = {
    literata: { pdf: 'Literata', style: 'serif', name: 'Literata', css: "'DCS Literata','Literata',Georgia,serif" },
    sourceserif: { pdf: 'SourceSerif4', style: 'serif', name: 'Source Serif 4', css: "'DCS Source Serif',Georgia,serif" },
    inter: { pdf: 'Inter', style: 'sans', name: 'Inter', css: "'DCS Inter',system-ui,sans-serif" },
    atkinson: { pdf: 'Atkinson', style: 'sans', name: 'Atkinson Hyperlegible Next', css: "'DCS Atkinson',system-ui,sans-serif" },
    gentium: { pdf: 'GentiumPlus', style: 'serif', name: 'Gentium Plus', css: "'DCS Gentium','Gentium Plus','Gentium Book Plus',Georgia,serif" },
    didot: { pdf: 'GFSDidot', style: 'serif', name: 'GFS Didot', css: "'DCS Didot',Georgia,serif" }, // self-hosted with its bold and italic (the Greek Font Society's full family, OFL); Google Fonts has the regular only,
    arimo: { pdf: 'Arimo', style: 'sans', lic: 'apache', name: 'Arimo', css: "'DCS Arimo','Liberation Sans',Arial,sans-serif" }
  };
  // D165: one Greek font and one English font, each list offering serif and sans faces; the older Text style + fontSerif/fontSans preferences migrate once
  function fontKeys() { if (!FONTS[prefs.fontEn]) prefs.fontEn = /* no default: a missing value migrates the older keys */ prefs.face === 'sans' ? (FONTS[prefs.fontSans] ? prefs.fontSans : 'inter') : (FONTS[prefs.fontSerif] ? prefs.fontSerif : 'literata'); return { en: FONTS[view.fontEn] ? view.fontEn : prefs.fontEn, el: FONTS[view.fontEl] ? view.fontEl : (FONTS[prefs.fontEl] ? prefs.fontEl : 'gentium') }; } // D174: the Service Builder's fonts override for this service only
  function faceEn() { return FONTS[fontKeys().en].style; } // 'serif' or 'sans', from the English font: the printout's default style (D158)
  function serifEn() { var k = fontKeys().en; return FONTS[k].style === 'serif' ? k : 'literata'; }
  function applyPrefs() {
    var root = document.documentElement;
    var fk = fontKeys(); root.style.setProperty('--face', FONTS[fk.en].css); root.style.setProperty('--face-el', FONTS[fk.el].css); root.style.setProperty('--face-serif', FONTS[serifEn()].css);
    var dark = prefs.theme === 'dark' || (prefs.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.setAttribute('data-surface', prefs.surface); root.setAttribute('data-face', faceEn());
    var L = view.lang || prefs.lang; root.classList.toggle('lang-el', L === 'el'); root.classList.toggle('lang-en', L === 'en'); // D169: the Build sheet's Print in overrides the screen language of this service
    prefs.size = Math.min(2, Math.max(0, +prefs.size || 0)); root.style.setProperty('--fs', [20, 24, 30][prefs.size] + 'px'); root.setAttribute('data-size', ['normal', 'large', 'xl'][prefs.size]);
    root.setAttribute('data-me', view.me || prefs.me || 'none'); // D184: the Service Builder's choice for this service wins
    root.setAttribute('lang', 'en');
    root.setAttribute('data-meter', prefs.meter === 'on' ? 'on' : 'off'); // D212/D215: the metrical asterisks (Greek and English), hidden unless shown
  }
  var prefHooks = { before: null, after: null }; // the reading view keeps the reader's row through a preference change (D161)
  var view = { lang: null, fontEl: null, fontEn: null, me: null }; // D169, D184: what this page shows on top of the preferences (the Service Builder's Print in and Font), never saved as a preference
  function effLang() { return view.lang || prefs.lang; }
  function setView(k, v) { if (prefHooks.before) prefHooks.before(); view[k] = v; applyPrefs(); if (prefHooks.after) prefHooks.after(); try { document.dispatchEvent(new CustomEvent('dcs:view')); } catch (e) {} }
  function setPref(k, v) { if (k === 'parish') { URL_PARISH = null; STORED_PARISH = String(v || ''); } if (prefHooks.before) prefHooks.before(); if (k === 'lang') view.lang = null; prefs[k] = v; save(prefs); applyPrefs(); if (prefHooks.after) prefHooks.after(); if (k === 'lang') { try { document.dispatchEvent(new CustomEvent('dcs:view')); } catch (e) {} } }

  // ---------- helpers ----------
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'html') el.innerHTML = attrs[k]; else if (k === 'on') Object.keys(attrs.on).forEach(function (ev) { el.addEventListener(ev, attrs.on[ev]); }); else el.setAttribute(k, attrs[k]); });
    (children || []).forEach(function (c) { if (c == null) return; el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Google Analytics as on the rest of the DCS. TN's version also reported the visitor's
  // parish with every page (D213); that is left out: it needs a decision by the owner of
  // the site, IT and Legal, and a notice to visitors.
  function gaPlan() { return [['js'], ['config', 'G-LKDVHGGRVQ', {}]]; }
  // D115: the classic site's analytics tag, only on dcs.goarch.org (never on a Mac or in the harness)
  if (/dcs\.goarch\.org$/.test(location.hostname)) { var ga = document.createElement('script'); ga.async = true; ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-LKDVHGGRVQ'; document.head.appendChild(ga); window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; gaPlan().forEach(function (c) { if (c[0] === 'js') window.gtag('js', new Date()); else window.gtag.apply(null, c); }); }
  // ---------- data layer (D101): local copies first, the live site next ----------
  var mem = {};
  // TN's stored copies of services are not used: everything is read from the DCS
  function liveTable(iso, code, rel) { var p = iso.split('-'); return fetchText(rel || 'h/s/' + p[0] + '/' + p[1] + '/' + p[2] + '/' + code + '/gr-en/index.html').then(function (s) { var m = /<table id='biTable'[\s\S]*?<\/table>/.exec(s); if (!m) throw new Error('no table'); return m[0].replace(/href='js\/viewer\/web\/viewer\.html\?file=/g, "href='" + VIEWER).replace(/href='\/media\//g, "href='" + MEDIA + '/media/').replace(/href='\.\.\//g, "href='" + PROD); }); }
  function serviceHtml(iso, code) { return liveTable(iso, code); }
  function ordinaryHtml() { return fetchText('h/b/sb/mat/gr-en/index.html').catch(function () { return ''; }); }
  function parishesJson() { return Promise.resolve().then(function () { var EP = { goa_archdiocese: 'Archdiocesan District', goa_atlanta: 'Metropolis of Atlanta', goa_boston: 'Metropolis of Boston', goa_chicago: 'Metropolis of Chicago', goa_denver: 'Metropolis of Denver', goa_detroit: 'Metropolis of Detroit', goa_newjersey: 'Metropolis of New Jersey', goa_pittsburgh: 'Metropolis of Pittsburgh', goa_sanfrancisco: 'Metropolis of San Francisco' }; return Promise.all(Object.keys(EP).map(function (k) { return fetchJSON(PROD + 'js/sb/JSON/' + k + '.json').catch(function () { return []; }); })).then(function (lists) { var out = []; lists.forEach(function (l) { l.forEach(function (p) { var F = ['title', 'mode', 'melody', 'text'], g = {}, e = {}; F.forEach(function (f) { g[f] = p['client_gr_US_goa|cl.Apolytikion1.' + f] || ''; e[f] = p['client_en_US_goa|cl.Apolytikion1.' + f] || ''; }); out.push({ id: p.ID, ep: p.Eparchy, name: p.Name || '', city: p.City || '', state: p.State || '', label: p.label || '', apol: p.apolytikionID || '', feast: p.feastday || '', gr: g, en: e }); }); }); out.sort(function (a, b) { return (a.ep + a.label).localeCompare(b.ep + b.label); }); return { eparchies: EP, parishes: out }; }); }); }
  function calendarJson() { return liveCalendar(); }
  function liveCalendar() { if (mem.cal) return Promise.resolve(mem.cal); return fetchText('servicesindex.json').then(function (s) { return JSON.parse(s); }).then(function (idx) { var cal = {}; (idx.years || []).forEach(function (yr) { Object.keys(yr).forEach(function (yy) { yr[yy].forEach(function (mo) { Object.keys(mo).forEach(function (mname) { var key = yy + '-' + String(MONTHS.indexOf(mname) + 1).padStart(2, '0'); cal[key] = {}; mo[mname].forEach(function (day) { Object.keys(day).forEach(function (dname) { cal[key][String(+dname.split('-')[0])] = day[dname].map(function (sv) { var n = Object.keys(sv)[0], hh = {}; sv[n].forEach(function (l) { var k = Object.keys(l)[0]; hh[k] = l[k][0].href; }); return { n: n, h: hh }; }).filter(function (sv) { return /(^|\/)h\/s\//.test(sv.h['GR-EN'] || sv.h['EN'] || sv.h['GR'] || ''); }); /* HTML rows only: the index also lists PDF rows (p/s/…) for the iPad app (SB handover §9.1) */ }); }); }); }); }); }); mem.cal = cal; return cal; }); }
  function strip(x) { return String(x || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  // a day's saints, readings and mode from the covers of its generated pages (the port of build-data.py)
  function liveDay(iso, cal) { var list = (cal[iso.slice(0, 7)] || {})[String(+iso.slice(8))] || []; var codes = list.map(function (s) { var m = /\/([a-z0-9]+)\/(gr-en|en|gr)\/index\.html$/.exec(s.h['GR-EN'] || s.h['EN'] || s.h['GR'] || ''); return m ? m[1] : null; }).filter(Boolean); if (!codes.length) return Promise.resolve(null);
    var entry = { services: codes.map(function (c) { return { code: c, name: NAMES[c] || (list[codes.indexOf(c)] || {}).n || c, nameEl: NAMES_EL[c] || '', nameEn: NAMES[c] || (list[codes.indexOf(c)] || {}).n || c, local: true }; }) };
    var main = ['ma', 'li', 've'].filter(function (c) { return codes.indexOf(c) >= 0; })[0];
    function cells(s) { var out = []; var re = /<td class='(leftCell|rightCell)'>([\s\S]*?)<\/td>/g, m; while ((m = re.exec(s))) out.push([m[1], m[2]]); return out; }
    function per(cs, cls) { var o = { el: [], en: [] }; cs.forEach(function (c) { var re = new RegExp("<p class='" + cls + "'>([\\s\\S]*?)<\\/p>", 'g'), m; while ((m = re.exec(c[1]))) o[c[0] === 'leftCell' ? 'el' : 'en'].push(strip(m[1])); }); return o; }
    var jobs = [];
    function page(c) { var rel = 'h/s/' + iso.replace(/-/g, '/') + '/' + c + '/gr-en/index.html'; return fetchText(rel).catch(function () { return ''; }); }
    var coverCodes = [main].concat(codes).filter(function (c, i, arr) { return c && arr.indexOf(c) === i && c !== 'h91' && !/^(ve|em)/.test(c); }); // D249: never a Vespers cover, nor Holy Week's evening Matins (em): each is sung the evening before and names the next day (22 Apr 2027's Vespers: St George, 23 Apr)
    var srcPage = '', syn = null, maPage = '', modeFirst = false; function firstCover(i) { if (i >= coverCodes.length) return Promise.resolve(''); return page(coverCodes[i]).then(function (s) { if (coverCodes[i] === 'ma') maPage = s || ''; if (!srcPage && s && /class='servicesourcessection'/.test(s)) srcPage = s; return (s && /class='sb_cover4'/.test(s)) ? s : firstCover(i + 1); }); }
    // D249: a service with no cover (the Triodion and Pentecostarion seasons) still names the week's mode in its "Books - Sources" lines ("Octoechos - Grave Mode."); without
    // this the Sunday card fell back to "Mode 1"
    // D251: a day whose cover names no commemoration (or that has no cover) takes it from the service's "Books - Sources" lines ("Meatfare Sunday", "Palm Sunday",
    // "Sunday of the Samaritan Woman", "Memory of the Holy Martyr Glykeria"), without their service times, Midnight Office variants and service names; failing
    // those, from the first Menaion entry of the readings page's Synaxarion ("On November 29, we commemorate the contest of…" → "The contest of…")
    var SRC_SKIP = /^(On\b|Mode\b|Morning$|Evening$|The Great Hours$|For (a Weekday|Saturday|Sunday)$|Divine Liturgy$|Great Compline$|Small Compline$)/;
    function sourcesNames(s) { var en = [], el = [], seen = {}; if (!s) return { en: '', el: '' };
      (s.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || []).forEach(function (r) { var R = /<td class='rightCell'>([\s\S]*?)<\/td>/.exec(r), L = /<td class='leftCell'>([\s\S]*?)<\/td>/.exec(r), E = [], G = [], m, re; if (!R) return;
        re = /<p class='servicesourcessection'>([\s\S]*?)<\/p>/g; while ((m = re.exec(R[1]))) E.push(strip(m[1])); re = /<p class='servicesourcessection'>([\s\S]*?)<\/p>/g; while (L && (m = re.exec(L[1]))) G.push(strip(m[1]));
        E.forEach(function (x, i) { var es = x.split(' - '), gs = (G[i] || '').split(' - '), keep = es.map(function (q) { return !SRC_SKIP.test(q.trim()); }), e = es.filter(function (q, j) { return keep[j]; }).join(' - ').replace(/[ .]+$/, ''); if (!e || seen[e]) return; seen[e] = 1;
          var g = (gs.length === es.length ? gs.filter(function (q, j) { return keep[j]; }) : gs.filter(function (q) { return !/^Ἦχος|Πρω\S*$|Ἑσπέρας$|^Αἱ Μεγάλαι Ὧραι$/.test(q.trim()); })).join(' - ').replace(/[ .]+$/, ''); /* the Greek's own time words when its parts do not match the English */ en.push(e); if (g) el.push(g); }); });
      return { en: en.join(' · '), el: el.join(' · ') }; }
    function synTrim(x, el) { var y = el ? x.replace(/^Τ\S*\s+[^\s,]+\s+τ\S*\s+α\S*\s+μην\S*\s*,?\s*/, '') : x.replace(/^On (the )?[A-Z][a-z]+ \d{1,2},? (we )?(also )?(commemorate|commmemorate) /, ''); y = y.replace(/[ .]+$/, ''); return y.charAt(0).toUpperCase() + y.slice(1); }
    // D253: where neither the cover nor the Sources name the Octoechos mode, the Matins page shows it (requester, 13 Dec: "look at God is the Lord and the Lauds").
    // Pascha and Bright Week have no "God is the Lord": the mode is that of Lauds (Pascha Mode 1, Monday Mode 2 … Saturday Mode pl. 4, as the DCS has it). On another
    // Sunday, "God is the Lord" and Lauds must agree (Myrrh-bearers Mode 2 … Holy Fathers Mode pl. 2); where they differ the day is a feast with no mode of its own
    // (Palm Sunday, Thomas Sunday, Pentecost). On other weekdays "God is the Lord" follows the saint's apolytikion, so it is not read.
    function paschaOf(y) { var a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, n = d + e + 114, p = new Date(y, Math.floor(n / 31) - 1, n % 31 + 1); p.setDate(p.getDate() + 13); return p; } // Julian Pascha (Meeus), +13 days: 1900–2099
    function matinsMode(s, iso) { if (!s) return null; var day = dateParts(iso), off = Math.round((day - paschaOf(day.getFullYear())) / 864e5), bright = off >= 0 && off <= 6; if (!bright && day.getDay() !== 0) return null;
      var rows = s.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || [], gl = null, la = null, side = function (r, w) { var m = new RegExp("<td class='" + w + "'>([\\s\\S]*?)<\\/td>").exec(r); return m ? m[1] : ''; }, tidy = function (x) { return strip(x).replace(/[ .]+$/, ''); };
      rows.forEach(function (r, i) { var R = side(r, 'rightCell'); if (!gl && /<p class='hymn'>\s*(<[^>]+>\s*)*God is the Lord/.test(R)) { for (var j = i - 1; j >= Math.max(0, i - 5); j--) { var m = /<p class='mode'>([\s\S]*?)<\/p>/.exec(side(rows[j], 'rightCell')); if (m) { var ml = /<p class='mode'>([\s\S]*?)<\/p>/.exec(side(rows[j], 'leftCell')); gl = { en: tidy(m[1]), el: ml ? tidy(ml[1]) : '' }; break; } } }
        var d = /<p class='designation'>([\s\S]*?)<\/p>/.exec(R); if (!la && d && /^Lauds/.test(strip(d[1]))) { var me = /<span class='mode'>([\s\S]*?)<\/span>\s*<\/span>/.exec(d[1]), dl = /<p class='designation'>([\s\S]*?)<\/p>/.exec(side(r, 'leftCell')), mg = dl && /<span class='mode'>([\s\S]*?)<\/span>\s*<\/span>/.exec(dl[1]); if (me) la = { en: tidy(me[1]), el: mg ? tidy(mg[1]) : '' }; } });
      if (off === 0) return null; /* D253: Pascha shows no mode (requester, 13 Dec) */ if (bright) return !gl && la ? la : null; if (off === 7) return la; /* D253: Thomas Sunday takes the mode of its Lauds, Mode 1 (requester, 13 Dec), though its "God is the Lord" is the feast's Grave Mode */ /* Bright Week: each day its own mode (shown on Pascha only: weekdays show no mode, D181, D238) */ return gl && la && gl.en === la.en ? gl : null; }
    function sourcesMode(s) { if (!s) return; var src = per(cells(s), 'servicesources'), i = src.en.findIndex(function (x) { return /^Octoechos - /.test(x); }), en = src.en[i], el = / - /.test(src.el[i] || '') ? src.el[i] : ''; if (!en) return; /* the Greek line of the same row (its accents may be either Unicode form) */ entry.mode = en.split(' - ').slice(1).join(' - ').replace(/[ .]+$/, ''); entry.modeEl = el ? el.split(' - ').slice(1).join(' - ').replace(/[ .]+$/, '') : ''; }
    if (coverCodes.length) jobs.push(firstCover(0).then(function (s) { if (!s) { sourcesMode(srcPage); return; } var cs = cells(s), c1 = per(cs, 'sb_cover1'), c3 = per(cs, 'sb_cover3'), c4 = per(cs, 'sb_cover4'), c5 = per(cs, 'sb_cover5'); entry.services.forEach(function (sv) { if (sv.code === main) { if (c1.el[0]) sv.nameEl = c1.el[0]; if (c1.en[0]) sv.nameEn = c1.en[0]; } }); entry.labelEl = c3.el[0] || ''; entry.labelEn = c3.en[0] || ''; var skip = /^(on (Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b|on \S+ (Morning|Evening)|at (Matins|Vespers|the Liturgy)\b|(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)$|Eothinon|Katavasi|Mode\b)/ /* D249: the cover's service-time lines ("on Saturday, December 19", "on Thursday Morning", "at Matins") and a weekday alone ("Monday") are not the commemoration; a named Sunday ("Sunday of the Holy Forefathers", "Sunday Before Christmas") is */, idx = []; c4.en.forEach(function (x, i) { if (x && !skip.test(x)) idx.push(i); }); entry.saints = idx.map(function (i) { return c4.en[i].replace(/[ .]+$/, ''); }).join(' · '); entry.saintsEl = idx.map(function (i) { return (c4.el[i] || '').replace(/[ .]+$/, ''); }).filter(Boolean).join(' · '); var mi = c5.en.findIndex(function (x) { return /^Octoechos/.test(x); }); entry.mode = mi >= 0 ? c5.en[mi].split(' - ').slice(1).join(' - ').replace(/[ .]+$/, '') : ''; entry.modeEl = mi >= 0 && c5.el[mi] ? c5.el[mi].split(' - ').slice(1).join(' - ').replace(/[ .]+$/, '') : ''; if (!entry.mode) { modeFirst = true; var firstMode = function (side) { for (var i = 0; i < cs.length; i++) { if (cs[i][0] !== side) continue; var m = /<p class='mode'>([\s\S]*?)<\/p>/.exec(cs[i][1]); if (m) return strip(m[1]).replace(/[ .]+$/, ''); } return ''; }; entry.mode = firstMode('rightCell'); entry.modeEl = firstMode('leftCell'); } }));
    if (codes.indexOf('h91') >= 0) jobs.push(page('h91').then(function (s) { if (!s) return; var cs = cells(s); function refs(side) { var out = []; cs.forEach(function (c) { if (c[0] !== side) return; var m = /<p class='chapverse'>([\s\S]*?)<\/p>/.exec(c[1]); if (m) out.push(strip(m[1])); }); return out; } var en = refs('rightCell'), el = refs('leftCell'); entry.epistle = en[0] || ''; entry.gospel = en[1] || ''; entry.epistleEl = el[0] || ''; entry.gospelEl = el[1] || '';
      // D249: the page may open with the previous evening's Vespers readings (20 Dec 2026: Genesis, Deuteronomy), so the readings are the first under its own headings
      // "The Epistle" and "The Gospel", the Greek from the same row. A page with headings but neither of those (a Lenten weekday: prophecies and Vespers readings, no
      // Liturgy) has no Epistle or Gospel; only a page with no headings at all keeps the order above
      var want = null, got = {}, heads = false; (s.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || []).forEach(function (r) { var R = /<td class='rightCell'>([\s\S]*?)<\/td>/.exec(r), L = /<td class='leftCell'>([\s\S]*?)<\/td>/.exec(r); if (!R) return;
        var d = /<p class='designation'>([\s\S]*?)<\/p>/.exec(R[1]); if (d) { heads = true; var dt = strip(d[1]); if (/^The Epistle\b/i.test(dt)) want = 'epistle'; else if (/^The Gospel\b/i.test(dt)) want = 'gospel'; else if (/^(The Readings|Synaxarion)/i.test(dt)) want = null; }
        var c = /<p class='chapverse'>([\s\S]*?)<\/p>/.exec(R[1]); if (c && want && !got[want]) { var cl = L && /<p class='chapverse'>([\s\S]*?)<\/p>/.exec(L[1]); got[want] = { en: strip(c[1]), el: cl ? strip(cl[1]) : '' }; want = null; } });
      if (got.epistle || got.gospel || heads) { entry.epistle = got.epistle ? got.epistle.en : ''; entry.epistleEl = got.epistle ? got.epistle.el : ''; entry.gospel = got.gospel ? got.gospel.en : ''; entry.gospelEl = got.gospel ? got.gospel.el : ''; }
      var onSyn = false, part = ''; (s.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || []).forEach(function (r) { if (syn) return; var R = /<td class='rightCell'>([\s\S]*?)<\/td>/.exec(r), L = /<td class='leftCell'>([\s\S]*?)<\/td>/.exec(r); if (!R) return; // D251: the Synaxarion's first Menaion entry
        var d = /<p class='designation'>([\s\S]*?)<\/p>/.exec(R[1]); if (d) onSyn = /^Synaxarion/i.test(strip(d[1])); if (!onSyn) return; var c = /<p class='chapverse'>([\s\S]*?)<\/p>/.exec(R[1]); if (c) { part = strip(c[1]); return; }
        var m = /<p class='reading'>([\s\S]*?)<\/p>/.exec(R[1]), ml = L && /<p class='reading'>([\s\S]*?)<\/p>/.exec(L[1]); if (m && /Menaion/i.test(part)) syn = { en: synTrim(strip(m[1])), el: ml ? synTrim(strip(ml[1]), true) : '' }; }); }));
    return Promise.all(jobs).then(function () { if (!entry.mode || modeFirst) { var mm = matinsMode(maPage, iso); if (mm) { entry.mode = mm.en; entry.modeEl = mm.el; } } if (!entry.saints) { var sn = sourcesNames(srcPage); if (sn.en) { entry.saints = sn.en; entry.saintsEl = sn.el; } else if (syn && syn.en) { entry.saints = syn.en; entry.saintsEl = syn.el; } } return entry; });
  }
  function daysJson() { return Promise.resolve({}); } // filled in by liveDay
  function ensureDays(days, cal, isos) { if (!LIVE_MODE) return Promise.resolve(days); return Promise.all(isos.filter(function (i) { return !days[i]; }).map(function (i) { return mem['day:' + i] || (mem['day:' + i] = liveDay(i, cal).then(function (e) { if (e) days[i] = e; }).catch(function () {})); })).then(function () { return days; }); }
  function param(n, d) { var m = new RegExp('[?&]' + n + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : d; }
  function fetchJSON(u) { return fetch(u).then(function (r) { return r.json(); }); }
  function fetchFresh(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.json(); }); } // D194: the books' data (Ieratikon, For kids) is always revalidated, so a corrected rubric never stays behind in a browser's cache
  function dateParts(iso) { var p = iso.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function isoOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function longDate(iso) { var d = dateParts(iso); return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function monthName(m) { return MONTHS[m]; }
  function dayShort(d) { return DAYS[d].slice(0, 3); }
  function nextSunday(iso) { var d = dateParts(iso); var add = (7 - d.getDay()) % 7 || 7; d.setDate(d.getDate() + add); return isoOf(d); } // D147: on a Sunday, Today is that Sunday and "Prepare for this Sunday" looks to the following one
  function livePage(iso, code) { return PROD + 'h/s/' + iso.replace(/-/g, '/') + '/' + code + '/gr-en/index.html'; }
  // The DCS service page (always the bilingual file), with what it should do on opening:
  // 'pdf' makes the PDF, 'build' opens the Service Builder (see startNewLookPage() in js/lib/alwb.js)
  function servicePage(iso, code, action) { return livePage(iso, code) + (action ? '?' + action + '=1' : ''); }
  function loadFailed(err) { try { console.error('[new look]', err); } catch (e) {} $('main.page').appendChild(h('p', { class: 'note', role: 'alert', style: 'padding:20px 4px;font-size:17px' }, ['The calendar of services could not be loaded. ', h('a', { href: ORIGINAL }, [t('classic')])])); footer(); }
  function albumUrl(mode, lang) { return 'https://orthodoxpress.hearnow.com/sunday-orthros-in-' + (MODE_SLUG[mode] || 'first-mode') + (lang === 'el' ? '-greek' : ''); }

  // ---------- Announcements (D13, D21, D108; built in D207) ----------
  // The source is Fr. Seraphim's own page, the "DCS News and Notices" page (news.html, this site's copy): he writes there as today
  // and the new site reads it on every visit (D108), so there is no second place to author an announcement. Each dated entry (a heading
  // "MM-DD-YYYY", then an h5 title or the text alone) is one announcement. An entry is NEW for ANN_NEW_DAYS days after its date until this
  // device has seen it: the newest new one is the red banner on Home (D21), the bell in the header carries the count of new ones (D13),
  // and the bell lists them all. × on the banner marks that one seen; opening the bell's list marks every new one seen.
  var ANN_NEW_DAYS = 30, ANN_KEY = 'dcs-ann-seen', annP = null, annBells = [];
  var ICO_BELL = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>';
  try { localStorage.removeItem('dcs-ann-closed'); } catch (e) {} // the old example banner's key (D207)
  function annSeen() { try { var a = JSON.parse(localStorage.getItem(ANN_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function annMark(ids) { var s = annSeen(); ids.forEach(function (id) { if (s.indexOf(id) < 0) s.push(id); }); try { localStorage.setItem(ANN_KEY, JSON.stringify(s.slice(-300))); } catch (e) {} annDots(); }
  function annIsNew(a, seen) { return (dateParts(isoOf(new Date())) - dateParts(a.date)) / 864e5 <= ANN_NEW_DAYS && (seen || annSeen()).indexOf(a.id) < 0; }
  function annLoad() { // the classic site's page, revalidated on every visit (no-cache), from the first root that has it
    if (annP) return annP;
    var u = PROD + 'news.html';
    annP = fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (src) { return annParse(src, u); }).catch(function () { return null; });
    return annP;
  }
  function annTitleOf(s) { // an entry without a title is named by its first sentence (not cut at "St." or "Sep."), at most about 110 characters
    var re = /[.!?](?=\s|$)/g, m, end = s.length;
    while ((m = re.exec(s))) { if (!/(^|\s)(St|Sts|Fr|Mt|Mk|Lk|Jn|Rev|Dr|No|pl|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|vs|etc|e\.g|i\.e)$/i.test(s.slice(0, m.index))) { end = m.index + 1; break; } }
    var t1 = s.slice(0, end).trim(); return t1.length > 110 ? t1.slice(0, 106).replace(/\s+\S*$/, '') + '…' : t1;
  }
  function annParse(src, url) {
    var doc = new DOMParser().parseFromString(src, 'text/html'), list = [], n = 0;
    function txt(el) { return el.textContent.replace(/\s+/g, ' ').trim(); }
    $$('details', doc).forEach(function (d) {
      var sm = d.querySelector('summary'), sec = sm ? txt(sm) : '', box = d.querySelector('.details-content') || d, date = '', cur = null;
      Array.prototype.forEach.call(box.children, function (el) {
        if (el.tagName === 'SUMMARY') return;
        var tx = txt(el), hd = /^H\d$/.test(el.tagName), m = hd && /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(tx);
        if (m) { date = m[3] + '-' + ('0' + m[1]).slice(-2) + '-' + ('0' + m[2]).slice(-2); cur = null; return; }
        if (!date || !tx) return;
        if (hd) { cur = { date: date, sec: sec, title: tx, body: [], n: n++ }; list.push(cur); return; }
        if (!cur) { cur = { date: date, sec: sec, title: '', body: [], n: n++ }; list.push(cur); }
        cur.body.push(el);
      });
    });
    list.forEach(function (a) { var all = a.body.map(txt).join(' '); a.id = a.date + ' ' + (a.title || all).slice(0, 80); if (!a.title) a.title = annTitleOf(all); });
    list.sort(function (x, y) { return x.date < y.date ? 1 : x.date > y.date ? -1 : x.n - y.n; });
    return { list: list, status: $$('#status-header h4, #status-header p', doc).map(function (el) { return annClean(el, url, 'p'); }), url: url };
  }
  function annClean(el, base, as) { // a safe copy: text, paragraphs, lists, emphasis and http(s) links only; links open in a new tab
    var OK = { P: 'p', UL: 'ul', OL: 'ol', LI: 'li', B: 'b', STRONG: 'strong', I: 'i', EM: 'em', BR: 'br', SUP: 'sup', SUB: 'sub', A: 'a', H4: 'p', H5: 'p', H6: 'p', DIV: 'div', SPAN: 'span' };
    function copy(x) {
      if (x.nodeType === 3) return document.createTextNode(x.nodeValue);
      if (x.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|SELECT|TEXTAREA|TEMPLATE|SVG|IMG|VIDEO|AUDIO|LINK|META)$/.test(x.tagName)) return null;
      var tag = OK[x.tagName], out = tag ? document.createElement(x === el && as ? as : tag) : document.createDocumentFragment();
      if (tag === 'a') { var u = null; try { u = new URL(x.getAttribute('href') || '', base); } catch (e) {} if (u && /^https?:$/.test(u.protocol)) { out.href = u.href; out.target = '_blank'; out.rel = 'noopener'; } }
      if (tag && /^H\d$/.test(x.tagName) && x !== el) out.className = 'sub';
      Array.prototype.forEach.call(x.childNodes, function (c) { var k = copy(c); if (k) out.appendChild(k); });
      return out;
    }
    return copy(el);
  }
  function annDate(iso) { var d = dateParts(iso); return d.getDate() + ' ' + (MONTHS)[d.getMonth()] + ' ' + d.getFullYear(); }
  function annSec(s) { return /^notices?$/i.test(s) ? t('annSecNotice') : /^new features?$/i.test(s) ? t('annSecFeature') : /^new materials?$/i.test(s) ? t('annSecMaterial') : s; }
  function annBell() { // D13: always in the header, with the count of new announcements
    var b = h('button', { type: 'button', class: 'icb bell', 'aria-haspopup': 'dialog', 'aria-label': t('annTitle'), title: t('annTitle'), html: ICO_BELL + '<span class="dot" aria-hidden="true" hidden></span>' });
    b.addEventListener('click', function () { annShow(null, b); });
    annBells.push(b); annDots();
    return b;
  }
  function annDots() {
    annLoad().then(function (A) {
      var seen = annSeen(), k = A ? A.list.filter(function (a) { return annIsNew(a, seen); }).length : 0;
      annBells.forEach(function (b) { var d = b.querySelector('.dot'); d.hidden = !k; d.textContent = k > 9 ? '9+' : String(k); b.setAttribute('aria-label', k ? t('annTitle') + ', ' + t('annNewN').replace('{n}', k) : t('annTitle')); });
    });
  }
  function annShow(openId, opener) { // the list, newest first; the one the banner opened is expanded; Close, ×, Escape or a tap outside closes it
    annLoad().then(function (A) {
      var seen = annSeen(), target = null, list = h('div', { class: 'ann-list' });
      var close = function () { dlg.remove(); document.removeEventListener('keydown', onKey); var o = opener && opener.isConnected ? opener : $('.hdr .bell'); if (o && o.focus) { try { o.focus({ preventScroll: true }); } catch (e) { o.focus(); } } };
      var onKey = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
      if (!A) list.appendChild(h('p', { class: 'ann-msg' }, [t('annCantLoad')]));
      else {
        if (A.status.length) list.appendChild(h('div', { class: 'ann-status', lang: 'en' }, A.status));
        if (!A.list.length) list.appendChild(h('p', { class: 'ann-msg' }, [t('annNone')]));
        A.list.forEach(function (a) {
          var nw = annIsNew(a, seen), it = h('details', { class: 'ann-it' }, [
            h('summary', {}, [h('span', { class: 'meta' }, [h('span', {}, [annDate(a.date)]), a.sec ? h('span', { class: 'tag' }, [annSec(a.sec)]) : null, nw ? h('span', { class: 'tag nw' }, [t('annNew')]) : null]), h('span', { class: 'ti', lang: 'en' }, [a.title])]),
            h('div', { class: 'bd', lang: 'en' }, a.body.map(function (el) { return annClean(el, A.url); }).filter(Boolean))
          ]);
          if (a.id === openId) { it.open = true; target = it; }
          list.appendChild(it);
        });
      }
      var xb = h('button', { type: 'button', class: 'icb x', 'aria-label': t('close'), title: t('close'), html: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>', on: { click: close } });
      var dlg = h('div', { class: 'qr-dlg ann-dlg', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'annH', on: { click: function (e) { if (e.target === dlg) close(); } } }, [
        h('div', { class: 'ann-card' }, [
          h('div', { class: 'ann-top' }, [h('h2', { id: 'annH' }, [t('annTitle')]), xb]),
          list,
          h('div', { class: 'ann-foot' }, [h('a', { href: A ? A.url : PROD + 'news.html', target: '_blank', rel: 'noopener' }, [t('annAll')]), h('button', { type: 'button', class: 'btn sec', on: { click: close } }, [t('close')])])
        ])
      ]);
      document.body.appendChild(dlg); document.addEventListener('keydown', onKey);
      if (target) { target.scrollIntoView({ block: 'nearest' }); target.querySelector('summary').focus({ preventScroll: true }); } else xb.focus();
      if (A) { annMark(A.list.filter(function (a) { return annIsNew(a, seen); }).map(function (a) { return a.id; })); var bn = $('.ann'); if (bn) bn.remove(); }
    });
  }
  window.__dcsAnn = function () { return annLoad().then(function (A) { var seen = annSeen(); return A ? { count: A.list.length, fresh: A.list.filter(function (a) { return annIsNew(a, seen); }).map(function (a) { return a.id; }), url: A.url } : null; }); }; // test hook

  // ---------- header, bottom bar, footer ----------
  function navMark(k) { $$('[data-nav]').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-nav') === k ? 'page' : 'false'); }); } // D255: only the page the reader is on is marked; a page outside the five marks none
  function header(current, classicHref) {
    var ico = { home: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>', lib: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 21V5"/></svg>', music: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>', set: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/></svg>' };
    var links = [['index.html', t('home'), 'home'], ['library.html', t('services'), 'lib'], ['music.html', t('music'), 'music'], ['settings.html', t('settings'), 'set']];
    var more = []; // D208: Contact left the main menu (it stays in the footer and on the About page); 2026-12-18: About left it too, at Fr. Seraphim's request (it is in the footer of every page)
    var hd = h('header', { class: 'hdr' }, [
      h('img', { class: 'seal-l', src: 'img/new-look/seal-color.png', alt: 'Seal of the Greek Orthodox Archdiocese of America', width: 48, height: 47 }),
      h('img', { class: 'seal-d', src: 'img/new-look/seal-white.png', alt: '', width: 48, height: 47 }),
      // The link to the Original View (a separate website) right under the name, on every page
      h('div', { class: 'wm-box' }, [h('a', { class: 'wm', href: 'index.html' }, [h('b', {}, ['Digital Chant Stand'])]),
        h('a', { class: 'wm-orig', href: ORIGINAL, target: '_blank', rel: 'noopener' }, [t('classic')])]), // D216: Digital Chant Stand beside the GOA seal alone; the Archdiocese is named in the footer
      h('div', { class: 'grow' }),
      h('nav', { class: 'nav', 'aria-label': t('navMain') }, links.concat(more).map(function (l) { return h('a', { href: l[0], 'data-nav': l[2], class: 'nl' + (more.indexOf(l) >= 0 ? ' nl2' : ''), 'aria-current': l[2] === current ? 'page' : 'false' }, [l[1]]); })),
      annBell()
    ]);
    var bb = h('nav', { class: 'bbar', 'aria-label': t('navBottom') }, links.map(function (l) { return h('a', { href: l[0], 'data-nav': l[2], 'aria-current': l[2] === current ? 'page' : 'false', html: ico[l[2]] + l[1] }); }));
    var mainEl = $('main.page'); if (mainEl && !mainEl.id) mainEl.id = 'main';
    var skip = h('a', { class: 'skip', href: '#main' }, [t('skip')]), top = skip; document.body.insertBefore(skip, document.body.firstChild);
    if (EDITION >= 4) { top = h('div', { class: 'draft' }, [t('preview4')]); document.body.insertBefore(top, skip.nextSibling); } /* D279: the 3.x line has no bar above the header (Classic look is in Home's footer; Contact and Feedback in every footer); the private 4.0 preview keeps its label */
    document.body.insertBefore(hd, top.nextSibling);
    document.body.appendChild(bb);
  }
  var RANK_OPTS = [['hierarch', 'rkHierarch'], ['priest', 'rkPriest'], ['deacon', 'rkDeacon'], ['subdeacon', 'rkSubdeacon'], ['server', 'rkServer'], ['chanter', 'rkChanter']]; // D123
  var DCS_VERSION = '3.10'; // bumped by bump-version.sh together with the ?v= cache-buster and sw.js VERSION
  var EDITION = 3; // D227: 3 = the public line (3.x: no Kids, no Ieratikon, and publish-local.sh leaves their files out); publish-local.sh writes 4 into the private 4.0 preview copy only
  // D227: the two Microsoft Forms. FEEDBACK_FORM: the feedback form Fr. Seraphim reviews. FEEDBACK_Q: the r… name of its "About this page" question, read from the form's
  // "Get pre-filled URL" link; the app fills it with the page, the version, the text language and the screen size, nothing about the person. JOIN_FORM: the sign-up
  // form ("Be among the first"). Empty: Send feedback opens the Contact page, and the invitation shows only away from dcs.goarch.org, marked as a draft.
  var FEEDBACK_FORM = 'https://forms.cloud.microsoft/r/9vwh5tSdFp', FEEDBACK_Q = '', JOIN_FORM = 'https://forms.cloud.microsoft/r/04T6vS9qJk'; // D230: the mailing-list sign-up form (12 Dec); D252: the feedback form (13 Dec; FEEDBACK_Q waits for its pre-filled link)
  var TOOLKIT = 'https://www.goarch.org/toolkit?utm_source=dcs.goarch.org&utm_medium=referral&utm_campaign=dcs_footer'; // D236: the Ministry Toolkit, first in the footer (Theo, 12 Dec); the tags name the DCS footer in goarch.org's analytics
  // D237: after a jump (the Index), the row is held where it landed for 1.2 s. A flick of the wheel or trackpad keeps the page gliding after the
  // fingers lift, even when it looks stopped at the top; a jump made during that glide was carried back up by what was left of it (Theo, 12 Dec:
  // "the boomerang"). The hold ends at once when the reader clicks, touches, presses a key or starts a new scroll (a wheel after 150 ms of quiet;
  // the glide's own wheel events come every few ms). el: the row; null: the top of the page.
  var jumpHold = null;
  function holdJump(el) {
    if (jumpHold) jumpHold(); var want = el ? el.getBoundingClientRect().top : 0, until = Date.now() + 1200, lastWheel = Date.now(), ins = ['pointerdown', 'touchstart', 'keydown'];
    function stop() { window.removeEventListener('scroll', onScroll); window.removeEventListener('wheel', onWheel, true); ins.forEach(function (n) { window.removeEventListener(n, stop, true); }); if (jumpHold === stop) jumpHold = null; }
    function onWheel() { var now = Date.now(); if (now - lastWheel > 150) stop(); else lastWheel = now; }
    function onScroll() { if (Date.now() > until || (el && !el.isConnected)) return stop(); var d = el ? el.getBoundingClientRect().top - want : window.pageYOffset; if (Math.abs(d) > 1) window.scrollBy(0, d); }
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('wheel', onWheel, { capture: true, passive: true }); ins.forEach(function (n) { window.addEventListener(n, stop, true); });
    jumpHold = stop; setTimeout(stop, 1300);
  }
  function track(name, params) { if (window.gtag) window.gtag('event', name, params || {}); } // D227: the tag loads on dcs.goarch.org only (D115); nothing about the person is sent
  function pageName() { return location.pathname.split('/').pop() || 'index.html'; }
  function feedbackContext() { // the page as the reader sees it now (a shared link's parish number is left out)
    var q = location.search.replace(/([?&])parish=[^&]*&?/, '$1').replace(/[?&]$/, ''), inst = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    var st = document.getElementById('svcTitle'), title = (st && st.textContent.trim()) || document.title; // a service names itself (its title in the page), else the page's title
    return [title, pageName() + q, (EDITION >= 4 ? '4.0 preview ' : '') + DCS_VERSION, 'text ' + (prefs.lang || 'both'), 'screen ' + innerWidth + 'x' + innerHeight, inst ? 'installed' : 'browser'].join(' · ');
  }
  function feedbackHref() { if (!FEEDBACK_FORM) return 'about.html'; return FEEDBACK_Q ? FEEDBACK_FORM + (FEEDBACK_FORM.indexOf('?') < 0 ? '?' : '&') + FEEDBACK_Q + '=' + encodeURIComponent(feedbackContext()) : FEEDBACK_FORM; }
  function feedbackLink(cls, label) { // the form opens in a new tab, so the reader keeps the place; the address is made again on each tap, from the page as it is then
    var at = { href: feedbackHref(), on: { click: function () { a.href = feedbackHref(); track('dcs_feedback_open', { dcs_page: pageName() }); } } }; if (cls) at['class'] = cls; if (FEEDBACK_FORM) { at.target = '_blank'; at.rel = 'noopener'; }
    var a = h('a', at, [label || t('feedback')]); return a;
  }
  function joinLink() { return h('a', { href: JOIN_FORM, target: '_blank', rel: 'noopener', on: { click: function () { track('dcs_join_open', { dcs_place: 'footer' }); var s = joinState(); s.joined = true; joinSave(s); } } }, [t('joinList')]); } // D275: the footer's sign-up link (marks the device as joined, as the invitation's Join does)
  var JOIN_KEY = 'dcs-join'; // D227: { first: the first day this device used the new look, until: hidden until (ms), joined: true once Join was pressed }
  function joinState() { var s = null; try { s = JSON.parse(localStorage.getItem(JOIN_KEY) || 'null'); } catch (e) {} return s && typeof s === 'object' ? s : {}; }
  function joinSave(s) { try { localStorage.setItem(JOIN_KEY, JSON.stringify(s)); } catch (e) {} }
  function joinOffered() { return !!JOIN_FORM || !/dcs\.goarch\.org$/.test(location.hostname); } // without its form the invitation never shows on the live site
  function joinButton(place, note, after) {
    var at = { href: JOIN_FORM || '#join', class: 'btn sec', on: { click: function (e) { track('dcs_join_open', { dcs_place: place }); var s = joinState(); s.joined = true; joinSave(s); if (!JOIN_FORM) { e.preventDefault(); note.hidden = false; } else if (after) after(); } } };
    if (JOIN_FORM) { at.target = '_blank'; at.rel = 'noopener'; } return h('a', at, [t('joinBtn')]);
  }
  function joinCard() { // D227, D228 (the wording): Home, from the second day this device uses the new look (or with ?join=1), above the cards, never in a service; Not now hides it for 30 days, Join for good
    if (!joinOffered()) return null;
    var s = joinState(), today = isoOf(new Date()); if (!s.first) { s.first = today; joinSave(s); }
    if (!/[?&]join=1/.test(location.search) && (s.joined || s.first === today || (s.until && Date.now() < s.until))) return null;
    var note = h('p', { class: 'join-draft', hidden: '' }, [t('joinDraft')]), card;
    card = h('section', { class: 'join', 'aria-labelledby': 'joinH' }, [
      h('div', { class: 'tx' }, [h('h2', { id: 'joinH' }, [t('joinTitle')]), h('p', {}, [t('joinBody')])]),
      h('div', { class: 'act' }, [joinButton('home', note, function () { card.remove(); }), h('button', { type: 'button', class: 'btn sec', on: { click: function () { var st = joinState(); st.until = Date.now() + 30 * 864e5; joinSave(st); track('dcs_join_later', {}); card.remove(); } } }, [t('notNow')])]),
      note]);
    return card;
  }
  function shapeCard() { // D227: the end of Settings, always: Be among the first · Send feedback
    var note = h('p', { class: 'join-draft', hidden: '' }, [t('joinDraft')]);
    return h('section', { class: 'card shape', 'aria-labelledby': 'shapeH' }, [h('h2', { id: 'shapeH' }, [t('shapeTitle')]),
      joinOffered() ? h('div', { class: 'shape-row' }, [h('div', {}, [h('h3', {}, [t('joinTitle')]), h('p', {}, [t('joinBody')]), h('p', { class: 'note' }, [t('joinNote')]), note]), joinButton('settings', note)]) : null,
      h('div', { class: 'shape-row' }, [h('div', {}, [h('h3', {}, [t('feedback')]), h('p', {}, [t('feedbackNote')])]), feedbackLink('btn sec')])]);
  }
  function footer(classicHref) { /* D279: Home passes the classic look's address; no other page shows it */ document.body.appendChild(h('footer', { class: 'footer' }, [h('span', {}, [t('footer')]), h('nav', { class: 'fnav', 'aria-label': t('toolkit') + ' · ' + t('about') + ' · ' + t('contactFeedback') + ' · ' + t('joinList') + (classicHref ? ' · ' + t('classic') : '') }, [h('a', { href: TOOLKIT, target: '_blank', rel: 'noopener', on: { click: function () { track('dcs_toolkit_open', { dcs_page: pageName() }); } } }, [t('toolkit')]), h('a', { href: 'about.html' }, [t('about')]), feedbackLink('', t('contactFeedback')), joinLink(), classicHref ? h('a', { href: ORIGINAL, target: '_blank', rel: 'noopener' }, [t('classic')]) : null]), /* D275: the Contact page is gone; one link to the feedback form, and the mailing list */ h('span', { class: 'ver' }, [t('version') + ' ' + (EDITION >= 4 ? t('preview4Short') + ' · ' : '') + DCS_VERSION + ' | ' + t('grant') + ' ', h('a', { href: 'https://www.l100.org', target: '_blank', rel: 'noopener' }, ['Leadership 100'])])])); } // D159: the grant line after the version
  // D93: About, the current site's page word for word (data/about.html, from the Original View's site); D275: the Contact page is removed, and About's Email section with it
  function pageStatic(page) {
    header(page, PROD + page + '.html');
    var main = $('main.page'); var art = h('article', { class: 'card content-page', 'aria-label': t(page) });
    main.appendChild(h('h1', { style: 'margin:0 0 12px;font:600 26px var(--face);color:var(--red)' }, [t(page)])); main.appendChild(art);
    if (page === 'about') main.appendChild(shapeCard()); // D276: About now carries the Join and Send feedback descriptions the Contact page had (D254), under its text, as at the end of Settings
    fetch('data/' + page + '.html').then(function (r) { return r.text(); }).then(function (html) { art.innerHTML = html; $$('a[href^=http]', art).forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; }); footer(); }).catch(function () { art.textContent = t('notInProto'); footer(); });
  }
  function pageAbout() { pageStatic('about'); }

  // ---------- Home ----------
  // D209: the Daily Readings app beside the day's date and synaxarion on Home, one link chosen by the visitor's device: Apple (iPhone, iPad, iPod touch, Mac;
  // iPadOS calls itself a Mac) → the App Store, Android → Google Play, anything else (Windows, Linux) → both, as two small links. Addresses as Theo gave them (17 Nov 2026).
  var APP_APPLE = 'https://apps.apple.com/us/app/daily-readings/id516000464', APP_GOOGLE = 'https://play.google.com/store/apps/details?id=org.goarch.dailyreadings2'; // D214: straight to the paid Daily Readings app (Apple); on Google Play the developer lists one Daily Readings app
  function appPlatform() { var ua = navigator.userAgent || '', p = String((navigator.userAgentData && navigator.userAgentData.platform) || ''); if (/android/i.test(p + ' ' + ua)) return 'android'; if (p ? /^(macOS|iOS|iPadOS)$/i.test(p) : /iPhone|iPad|iPod|Macintosh/.test(ua)) return 'apple'; return 'other'; }
  var ICO_CROSS = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M10.9 10.9Q10.7 5.6 8.6 1.8H15.4Q13.3 5.6 13.1 10.9Q18.4 10.7 22.2 8.6V15.4Q18.4 13.3 13.1 13.1Q13.3 18.4 15.4 22.2H8.6Q10.7 18.4 10.9 13.1Q5.6 13.3 1.8 15.4V8.6Q5.6 10.7 10.9 10.9Z"/></svg>'; // D210: a Greek cross with flared arms (pattée), the ornament at a service's close
  var ICO_DL = '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>';
  function appTile() { // the word Download on a button-like label (Theo, 17 Nov), so the tile reads as an action and not as a picture
    var pf = appPlatform(), href = pf === 'apple' ? APP_APPLE : pf === 'android' ? APP_GOOGLE : null;
    var img = h('img', { class: 'ic', src: 'img/new-look/daily-readings-app.png', alt: '', width: '64', height: '64' }), ds = h('span', { class: 'ds' }, [t('appDesc')]);
    if (href) return h('a', { class: 'app-tile', 'data-store': pf, href: href, target: '_blank', rel: 'noopener', 'aria-label': t('appGet').replace('{d}', t('appDesc')).replace('{s}', t(pf === 'apple' ? 'appStoreA' : 'appStoreG')) }, [img, h('span', { class: 'tx' }, [ds, h('span', { class: 'dl', html: ICO_DL + '<span>' + esc(t('appDl')) + '</span>' })])]);
    return h('div', { class: 'app-tile', 'data-store': 'both' }, [img, h('span', { class: 'tx' }, [ds, h('span', { class: 'st' }, [h('span', { class: 'lbl' }, [t('appDl')])].concat([['App Store', APP_APPLE], ['Google Play', APP_GOOGLE]].map(function (x) { return h('a', { class: 'dl', href: x[1], target: '_blank', rel: 'noopener', 'aria-label': t('appDl') + ' ' + t('appName') + ' · ' + x[0], html: ICO_DL + '<span>' + x[0] + '</span>' }); })))])]);
  }
  // D212: the metrical asterisks of the hymns. Blind users report that screen readers read them aloud. A survey of 430 service pages (live and beta,
  // Nov–Dec 2026) found 24,951, every one inside the library text (span.kvp), in hymn, heirmos, reading (the verse prayers before Communion, canon odes) and
  // chant paragraphs, always one at a time with a space on at least one side: "adorned * in", "Christ,* the", "of* the", "blood *for", "pure *" (end).
  // Each such asterisk becomes <span class="mtr" data-l="en|gr" aria-hidden="true">: never read aloud; none is shown, Greek or English, unless Preferences ›
  // Metered Markings is on (html[data-meter=on]), in Greek and in English alike (D215: an accessibility and inclusion ruling). The span takes the space before
  // the asterisk when spaces stand on both sides, so hiding it leaves one space. The text itself is unchanged (textContent), so placement, search and the
  // Builder still match. Left alone: a lone "*" (misc.separator.asterisk, a section separator: kept, but hidden from screen readers as decoration), the
  // music menus, links, and any pattern the survey did not find (counted in window.__dcsMeter).
  var METER_P = /\b(hymn|heirmos|reading|chant)\b/, METER = { en: 0, gr: 0, sep: 0, left: 0 }; window.__dcsMeter = METER;
  function meterMark(root, defLang) {
    if (!root || !document.createTreeWalker) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), list = [], n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf('*') >= 0) list.push(n);
    function ws(c) { return c === ' ' || c === '\u00A0' || c === '\n' || c === '\t' || c === '\r'; }
    list.forEach(function (n) {
      var el = n.parentNode; if (!el || !el.closest || el.closest('.mtr, script, style, a, button, li, select, .media-group, .jqm-dropdown, [class*=mediaMenu], .next-svc, .idx-top')) return;
      var s = n.nodeValue, kEl = el.closest('[data-key]'), key = kEl ? kEl.getAttribute('data-key') || '' : '';
      if (/^\s*\*\s*$/.test(s)) { if (!el.closest('p') || el !== el.closest('p')) el.setAttribute('aria-hidden', 'true'); else el.replaceChild(h('span', { 'aria-hidden': 'true' }, [s]), n); METER.sep++; return; }
      var para = el.closest('p'); if (!para || !METER_P.test(para.className)) { METER.left += s.split('*').length - 1; return; }
      var lm = /_(en|gr)_[A-Za-z]{2}_/.exec(key.split('|')[0]), td = el.closest('td'), lang = lm ? lm[1] : td && td.classList.contains('rightCell') ? 'en' : td && td.classList.contains('leftCell') ? 'gr' : defLang || null;
      if (!lang) { METER.left += s.split('*').length - 1; return; }
      var frag = document.createDocumentFragment(), last = 0, done = false, re = /\*/g, m;
      while ((m = re.exec(s))) {
        var i = m.index, L = s.charAt(i - 1), R = s.charAt(i + 1);
        if (i === 0 || L === '*' || R === '*' || (!ws(L) && !ws(R))) { METER.left++; continue; }
        var from = ws(L) && (ws(R) || R === '') ? i - 1 : i; // spaces on both sides (or the end): the span takes the space before
        if (from < last) { METER.left++; continue; }
        frag.appendChild(document.createTextNode(s.slice(last, from))); frag.appendChild(h('span', { class: 'mtr', 'data-l': lang, 'aria-hidden': 'true' }, [s.slice(from, i + 1)])); last = i + 1; done = true; METER[lang]++;
      }
      if (!done) return; frag.appendChild(document.createTextNode(s.slice(last))); el.replaceChild(frag, n);
    });
  }
  function meterWatch(root) { // content the page adds later (the Service Builder's swaps, the parish's apolytikion, the children's layer) is marked as it arrives
    if (!window.MutationObserver) return; var busy = false;
    new MutationObserver(function (recs) { if (busy) return; busy = true; try { recs.forEach(function (r) { if (r.type === 'characterData') { if (r.target.parentNode) meterMark(r.target.parentNode); return; } r.addedNodes.forEach(function (a) { if (a.nodeType === 1) meterMark(a); else if (a.nodeType === 3 && a.parentNode) meterMark(a.parentNode); }); }); } finally { busy = false; } }).observe(root, { childList: true, subtree: true, characterData: true });
  }
  function appRow() { // D211: the same app under every service's closing (Theo, 17 Nov 2026), one link by device as on Home (D209)
    var pf = appPlatform(), href = pf === 'apple' ? APP_APPLE : pf === 'android' ? APP_GOOGLE : null;
    var img = h('img', { class: 'ic', src: 'img/new-look/daily-readings-app.png', alt: '', width: '48', height: '48' }), tx = h('span', { class: 'tx' }, [h('b', {}, [t('appCta')]), ' ' + t('appCtaRest')]);
    if (href) return h('a', { class: 'app-row', 'data-store': pf, href: href, target: '_blank', rel: 'noopener', 'aria-label': t('appCta') + ' ' + t('appCtaRest') + ' ' + t('appOpens').replace('{s}', t(pf === 'apple' ? 'appStoreA' : 'appStoreG')) }, [img, tx]);
    tx.appendChild(h('span', { class: 'st' }, [['App Store', APP_APPLE], ['Google Play', APP_GOOGLE]].map(function (x) { return h('a', { class: 'dl', href: x[1], target: '_blank', rel: 'noopener', 'aria-label': t('appDl') + ' ' + t('appName') + ' · ' + x[0], html: ICO_DL + '<span>' + x[0] + '</span>' }); })));
    return h('div', { class: 'app-row', 'data-store': 'both' }, [img, tx]);
  }
  function pageHome() {
    var today = param('date', DEMO_TODAY), sunday = nextSunday(today);
    header(today === DEMO_TODAY ? 'home' : '', PROD); // D255
    var main = $('main.page');
    Promise.all([daysJson(), calendarJson()]).then(function (r) { return ensureDays(r[0], r[1], [today, sunday]).then(function (d) { return [d, r[1]]; }); }).then(function (r) {
      var days = r[0], cal = r[1], T = days[today] || {}, SU = days[sunday] || {};
      // D21, D207: the newest new announcement from Fr. Seraphim's page (D108), in a slot above the cards; tap opens it in the list, × closes it and takes it off the bell's count
      var annSlot = h('div', { class: 'ann-slot' }); main.appendChild(annSlot); var jc = joinCard(); if (jc) main.appendChild(jc); // D227
      annLoad().then(function (A) {
        var seen = annSeen(), a = A && A.list.filter(function (x) { return annIsNew(x, seen); })[0]; if (!a) return;
        var open = h('button', { type: 'button', class: 'open', 'aria-haspopup': 'dialog', on: { click: function () { annShow(a.id, open); } } }, [h('b', {}, [t('announcement')]), h('span', { class: 'ti', lang: 'en' }, [a.title])]);
        var ann = h('div', { class: 'ann', role: 'note', 'aria-label': t('announcement') }, [open, h('button', { type: 'button', class: 'x', 'aria-label': t('closeAnn'), title: t('closeAnn'), on: { click: function () { annMark([a.id]); ann.remove(); } } }, ['×'])]);
        annSlot.appendChild(ann);
      });
      var grid = h('div', { class: 'home' }); main.appendChild(grid);
      // The day card: today by default; a calendar tap re-renders it in place for that day (D53)
      var tc = h('section', { class: 'card', style: 'padding:20px 24px;display:flex;flex-direction:column;gap:12px', 'aria-labelledby': 'todayH', 'aria-live': 'polite' });
      grid.appendChild(tc);
      var picked = today;
      function renderDay(iso, loading) {
        var Tx = days[iso] || {}, isToday = iso === DEMO_TODAY, list = (cal[iso.slice(0, 7)] || {})[String(+iso.slice(8))] || [];
        tc.innerHTML = '';
        var dm = h('div', { class: 'day-main' }); tc.appendChild(h('div', { class: 'day-top' }, [dm, appTile()])); // D209: the date, synaxarion and readings, the app at their right
        dm.appendChild(h('div', { style: 'display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-start' }, [
          h('div', {}, [h('div', { class: 'k' }, [isToday ? t('today') : t('selectedDay')]), h('h1', { class: 'date', id: 'todayH' }, [longDate(iso)]), !Tx.labelEl ? null : h('p', { class: 'gr', lang: 'el' }, [Tx.labelEl.replace(/^τῇ /, '')])]),
          isToday ? null : h('button', { type: 'button', class: 'btn sec', on: { click: function () { pick(DEMO_TODAY); } } }, [t('backToToday')])
        ]));
        dm.appendChild(h('p', { class: 'saints', lang: 'en' }, [(Tx.saints) || Tx.saints || (loading ? t('readingDay') : list.length ? t((Tx.services || []).some(function (x) { return x.local; }) ? 'noCover' : 'otherDays') : t('noServices'))]));
        var info = infoList(Tx, iso, '', !isSunday(iso)); if (info) dm.appendChild(info); // D181: Home's day card shows the mode of the week on Sundays only
        // D167: on a Sunday the day card reads like "Prepare for this Sunday": date, saints, readings, mode of the week, then the Learn to Chant album, then the services
        if (isSunday(iso) && Tx.mode && iso !== sunday) { var lbd = learnBlock(Tx, false); lbd.style.cssText += ';border-top:1px solid var(--rule);padding-top:10px'; tc.appendChild(lbd); }
        var local = {}; (Tx.services || []).forEach(function (sv) { local[sv.code] = sv; });
        var rows = h('div', {}), all = prefs.services === 'all';
        if (all || !Tx.services) {
          list.forEach(function (entry) {
            var name = typeof entry === 'string' ? entry : entry.n, hrefs = typeof entry === 'string' ? null : entry.h;
            var code = CODES[name] || (hrefs && hrefs['GR-EN'] ? hrefs['GR-EN'].split('/')[5] : name.toLowerCase().replace(/[^a-z0-9]/g, ''));
            if (code === 'h91' && Tx.epistle) return;
            rows.appendChild(serviceRow(iso, code, name, (local[code] || {}).nameEl));
          });
          if (Tx.services) rows.appendChild(h('div', { style: 'border-top:1px solid var(--rule)' }, [betaNote()])); // D266: the same note under the full list
        } else {
          (Tx.services || []).filter(function (sv) { return homeMain(sv.code); }).forEach(function (sv) { rows.appendChild(serviceRow(iso, sv.code, sv.nameEn || sv.name, sv.nameEl)); }); /* D280: every service of the day once, in the site's order, with the site's name (D267's fixed four left out the Great Hours, the Vesperal Liturgy, the Presanctified, Compline and Holy Week's services) */
          rows.appendChild(h('div', { style: 'border-top:1px solid var(--rule);padding-top:4px' }, [betaNote(), h('a', { href: 'day.html?date=' + iso, class: 'btn ghost', style: 'padding:0' }, [t('allServices') + ' (' + (list.length || (Tx.services || []).length) + ') ›'])]));
        }
        tc.appendChild(rows);
      }
      function pick(iso) { picked = iso; navMark(iso === DEMO_TODAY ? 'home' : ''); /* D255 */ if (calBox && calBox.select) calBox.select(iso); if (!days[iso] && LIVE_MODE) { renderDay(iso, true); ensureDays(days, cal, [iso]).then(function (d) { days = d || days; if (picked === iso) renderDay(iso); }); } else renderDay(iso); try { history.replaceState(null, '', iso === DEMO_TODAY ? location.pathname : '?date=' + iso); } catch (e) {} tc.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      renderDay(today);
      // right column
      var right = h('div', { style: 'display:flex;flex-direction:column;gap:14px;min-height:0' });
      var sc = h('section', { style: 'background:var(--tint);border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:6px', 'aria-labelledby': 'sunH' });
      sc.appendChild(h('div', { class: 'k' }, [t(isSunday(today) ? 'nextSundayT' : 'thisSunday')])); // D173: on a Sunday, next Sunday
      sc.appendChild(h('h2', { id: 'sunH', style: 'margin:0;font:500 21px/26px var(--face)' }, [longDate(sunday)]));
      sc.appendChild(h('p', { style: 'margin:0;font:400 16px/22px var(--face)', lang: 'en' }, [(SU.saints) || '']));
      var sinfo = infoList(SU, sunday, 'font-size:15px;line-height:21px'); if (sinfo) sc.appendChild(sinfo);
      sc.appendChild(h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:6px' }, [h('a', { href: 'day.html?date=' + sunday, class: 'btn sec', style: 'min-height:40px' }, [t('viewSunday')]), liturgyOf(SU) ? h('a', { href: servicePage(sunday, liturgyOf(SU), 'build'), class: 'btn sec beta', style: 'min-height:40px', 'aria-label': t('build') + ', ' + t('betaSay'), html: esc(t('build')) + betaTab() }) : null]));
      if (SU.mode) { var lb = learnBlock(SU, false); lb.style.cssText += ';border-top:1px solid var(--rule);margin-top:8px;padding-top:8px'; sc.appendChild(lb); } // D251: no "Learn to Chant" on a Sunday with no mode in its sources (Palm Sunday, Pascha, Pentecost…), where it fell back to Mode 1
      right.appendChild(sc);
      var calBox = calendar(cal, today, sunday, pick); right.appendChild(calBox);
      grid.appendChild(right);
      footer(); /* D279: Classic look, on Home only */
    }).catch(loadFailed);
  }
  // “Learn to Chant 〈mode〉”: the mode of the week with the Psaltic Art Library album; Sundays only (D42, D56)
  function learnBlock(D, compact) {
    var mode = D.mode || 'Mode 1', shown = mode;
    return h('div', { style: 'display:flex;flex-direction:column;gap:6px' + (compact ? ';min-width:280px' : '') }, [
      h('h3', { style: 'margin:0;font:700 16px/20px var(--ui)' }, [t('learn') + ' ' + shown]),
      h('div', { class: 'alb' }, [
        h('a', { href: albumUrl(mode, prefs.album), target: '_blank', rel: 'noopener', class: 'cov', 'aria-label': 'Sunday Orthros in the ' + mode + ', Psaltic Art Library. Opens the album page in a new tab.' }, [h('img', { src: 'img/new-look/orthros-' + (COVER[mode] || 'first') + '-' + (prefs.album === 'el' ? 'gr' : 'en') + '.jpg', alt: 'Album cover: Sunday Orthros, ' + mode, width: 72, height: 72 })]),
        h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [h('p', { class: 'note' }, [t('album')]), h('div', { style: 'display:flex;gap:6px' }, [h('a', { href: albumUrl(mode, 'en'), target: '_blank', rel: 'noopener', class: 'btn sec sm' }, [t('albumEn')]), h('a', { href: albumUrl(mode, 'el'), target: '_blank', rel: 'noopener', class: 'btn sec sm' }, [t('albumEl')])])])
      ])
    ]);
  }
  function infoList(Dx, iso, size, noMode) {
    var dl = h('dl', { class: 'rd', style: size || '' });
    if (Dx.epistle) dl.appendChild(h('div', {}, [h('dt', {}, [t('epistle')]), h('dd', {}, [h('a', { href: servicePage(iso, 'h91') + '#epistle' }, [Dx.epistle])])]));
    if (Dx.gospel) dl.appendChild(h('div', {}, [h('dt', {}, [t('gospel')]), h('dd', {}, [h('a', { href: servicePage(iso, 'h91') + '#gospel' }, [Dx.gospel])])]));
    if (Dx.mode && !noMode) dl.appendChild(h('div', {}, [h('dt', {}, [t('modeOfWeek')]), h('dd', {}, [Dx.mode])]));
    return dl.children.length ? dl : null;
  }
  function isSunday(iso) { return dateParts(iso).getDay() === 0; }
  function langSeg(compact) {
    var seg = h('div', { class: 'seg lang' + (compact ? ' compact' : ''), role: 'group', 'aria-label': t('textLang') });
    [['el', 'Greek', 'ΕΛ', t('langGreek')], ['both', t('both'), 'ΕΛ+EN', t('langBoth')], ['en', 'English', 'EN', t('langEnglish')]].forEach(function (o) {
      var b = h('button', { type: 'button', 'aria-pressed': String(effLang() === o[0]), 'aria-label': o[3], title: o[3], on: { click: function () { setPref('lang', o[0]); } } }, [h('span', { class: 'long' }, [o[1]]), h('span', { class: 'short', 'aria-hidden': 'true' }, [o[2]])]);
      b.setAttribute('data-lang', o[0]); seg.appendChild(b);
    });
    function syncSeg() { $$('button', seg).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-lang') === effLang())); }); }
    document.addEventListener('dcs:view', syncSeg); syncSeg();
    return seg;
  }

  var ICO_SHARE = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
  var ICO_QR = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14h1M14 20h1M18 18h3v3h-3z"/></svg>';
  function qrLib() { if (window.qrcode) return Promise.resolve(); return new Promise(function (res, rej) { var sc = document.createElement('script'); sc.src = 'js/lib/qrcode.min.js?v=' + DCS_VERSION; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); }); }
  // D170: the service as a QR code, large, for another person to scan; Close, × or Escape returns to the page as it was (the page never moves under the dialog)
  function showQr(title, url, opener) {
    return qrLib().then(function () {
      var qr = qrcode(0, 'M'); qr.addData(url); qr.make(); var svg = qr.createSvgTag(4, 2).replace(/\swidth="[^"]*"/, '').replace(/\sheight="[^"]*"/, '');
      var close = function () { dlg.remove(); document.removeEventListener('keydown', onKey); if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); } } }; // preventScroll: the page stays where it was even when the button is off screen
      var onKey = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
      var xb = h('button', { type: 'button', class: 'icb x', 'aria-label': t('close'), title: t('close'), html: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>', on: { click: close } });
      var cb = h('button', { type: 'button', class: 'btn sec', on: { click: close } }, [t('close')]);
      var dlg = h('div', { class: 'qr-dlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, on: { click: function (e) { if (e.target === dlg) close(); } } }, [
        h('div', { class: 'qr-card' }, [xb, h('p', { class: 'ti' }, [title]), h('div', { class: 'qr', html: svg, role: 'img', 'aria-label': 'QR: ' + url }), h('p', { class: 'u' }, [url]), h('p', { class: 'hint' }, [t('qrHint')]), cb])
      ]);
      document.body.appendChild(dlg); document.addEventListener('keydown', onKey); cb.focus();
    }).catch(function (e) { try { console.error('QR', e); } catch (x) {} if (opener && opener.insertAdjacentElement) { var tip = h('span', { class: 'shared', role: 'status' }, [url]); opener.insertAdjacentElement('afterend', tip); setTimeout(function () { tip.remove(); }, 4000); } });
  }
  function qrBtn(titleOf, urlOf, cls, withLabel) { // withLabel: the glyph with the words "Show QR" (the index card, D171)
    var b = h('button', { type: 'button', class: cls || 'icb share', 'aria-label': t('showQr'), title: t('showQr'), html: ICO_QR + (withLabel ? '<span>' + esc(t('showQr')) + '</span>' : '') });
    b.addEventListener('click', function () { showQr(typeof titleOf === 'function' ? titleOf() : titleOf, (typeof urlOf === 'function' ? urlOf() : urlOf) || location.href, b); });
    return b;
  }
  function shareBtn(titleOf, urlOf, cls) { // the standard share icon; the system share sheet where the browser offers one, else the link is copied
    var b = h('button', { type: 'button', class: cls || 'icb share', 'aria-label': t('share'), title: t('share'), html: ICO_SHARE });
    b.addEventListener('click', function () {
      var u = (typeof urlOf === 'function' ? urlOf() : urlOf) || location.href, ti = typeof titleOf === 'function' ? titleOf() : titleOf;
      function told(msg) { var tip = h('span', { class: 'shared', role: 'status' }, [msg]); b.insertAdjacentElement('afterend', tip); setTimeout(function () { tip.remove(); }, 2200); }
      if (navigator.share) { navigator.share({ title: ti, url: u }).catch(function () {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { told(t('linkCopied')); }).catch(function () { window.prompt(t('share'), u); });
      else window.prompt(t('share'), u);
    });
    return b;
  }
  function betaTab() { return '<span class="tb" aria-hidden="true">' + esc(t('betaTag')) + '</span>'; } // D247 (Tutor), D248 (Builder): the small BETA tab over the button's top-right corner; the spoken name ends ", beta"
  var TUTOR_READY = true; // the Music Tutor (file 21, D135): the row's first button, with a note icon; tutor.html
  var ICO_DOWN = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>';
  var ICO_PRINT = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>';
  // the Service Builder's panels per service (moved up from the service page so the day's rows can tell which services make their own PDF, D202)
  // The same list as BUILD_PANELS in alwb.js (first panel only matters here: 'export' = print only). Keep the two in step.
  var PANEL_IDS = { li: ['li'], li4: ['li'], li6: ['li'], ma: ['ma'], ma3: ['ma'], ma4: ['ma'], ma5: ['ma'], ma6: ['ma'], em: ['ma'], ve: ['ve'], ve2: ['ve'], ve4: ['ve'], ve5: ['ve'], ve6: ['ve'], pl1: ['pl1'], vl: ['vl'], vl2: ['vl'], h1: ['other'], h36: ['other'], h6: ['other'], h9: ['other'], h92: ['other'], li2: ['other'], li3: ['other'], li5: ['other'], li7: ['other'], sv: ['other'], sv3: ['other'], ma8: ['other'], h91: ['export'], pl2: ['export'], li9: ['export'], em3: ['export'] };
  function panelIds(c) { if (PANEL_IDS[c]) return PANEL_IDS[c]; if (/^mo\d*$/.test(c) || /^co\d*$/.test(c)) return ['other']; return null; }
  function hasBuilder(c) { var ids = panelIds(c); return !!ids && ids[0] !== 'export'; }
  function liturgyOf(D) { return ['li', 'li4', 'li6', 'vl'].filter(function (c) { return ((D || {}).services || []).some(function (s) { return s.code === c; }); })[0]; } // the Sunday's Liturgy, if any
  // D266: what the two beta buttons do, in the requester's words; {T} and {B} are the tools' names, in bold
  function betaNote() { var p = h('p', { class: 'note beta-note' }); t('betaIntro').split(/(\{[TB]\})/).forEach(function (x) { p.appendChild(x === '{T}' ? h('b', {}, [t('musicTutor')]) : x === '{B}' ? h('b', {}, ['Service Builder']) : document.createTextNode(x)); }); return p; }
  function homeMain(code) { /* D280, D281: Home's "Main services": not the Readings, the daily Hours (the Great Hours stay), the Special Ceremony or the Presanctified's Variable Parts, and never a version of a service (Customizable, Unabridged, Variables, Alternative or Additional Commemoration, Hierarchical, Seminary Chapel, Full, Complete Text: a numbered mo, ma, li, ve, vl or em); the versions stay on the day's page, and in time move into the Service Builder. The numbered co, pl and h services (Vigil, Paschal Compline, Pre-Resurrection, Presanctified, Holy Unction, Typika) are services of their own and stay */
    return !/^(h91|h92|h1|h36|h9|h13|pl2)$/.test(code) && !/^(mo|ma|li|ve|vl|em)\d+$/.test(code);
  }
  // One row: the service's name, then its buttons in this order (Fr. Seraphim, 16 Dec 2026): View, PDF, Service Builder, Tutor.
  // They begin at the same point in every row; where a service lacks one, the rest close the gap.
  function serviceRow(iso, code, nameEn, nameEl) {
    var en = nameEn || NAMES[code] || code, el = nameEl || NAMES_EL[code] || '', acts = h('div', { class: 'acts' }), of = ' · ' + en;
    acts.appendChild(h('a', { href: servicePage(iso, code), class: 'btn sec view', 'aria-label': t('view') + of }, [t('view')]));
    // Matins – Customizable is meant for choosing options on its page first, so it has no PDF button; its Builder is that of Matins (D265)
    if (code !== 'ma2') acts.appendChild(h('a', { href: servicePage(iso, code, 'pdf'), class: 'btn sec ico pdf', target: '_blank', rel: 'noopener', 'aria-label': t('pdf') + of, html: ICO_PRINT + '<span>PDF</span>' }));
    if (code === 'ma2') acts.appendChild(h('a', { href: servicePage(iso, 'ma', 'build'), class: 'btn sec beta', 'aria-label': t('useSB') + ', ' + t('betaSay'), title: t('useSBTitle'), html: esc(t('useSB')) + betaTab() }));
    else if (hasBuilder(code)) acts.appendChild(h('a', { href: servicePage(iso, code, 'build'), class: 'btn sec beta', 'aria-label': t('build') + of + ', ' + t('betaSay'), title: t('build'), html: esc(t('builderShort')) + betaTab() }));
    if (TUTOR_READY && code !== 'h91') acts.appendChild(h('a', { href: 'tutor.html?date=' + iso + '&svc=' + code, class: 'btn sec ico beta', 'aria-label': t('musicTutor') + of + ', ' + t('betaSay'), title: t('musicTutor'), html: ICO_NOTE + '<span>' + esc(t('tutorShort')) + '</span>' + betaTab() }));
    return h('div', { class: 'row svc-row has-beta' }, [h('div', { class: 'nm' }, [h('p', { class: 'sn' }, [en]), el ? h('p', { class: 'gr', lang: 'el' }, [el]) : null]), acts]);
  }
  function calendar(cal, today, sunday, onPick) {
    var keys = Object.keys(cal).sort(); var cur = today.slice(0, 7); if (keys.indexOf(cur) < 0) cur = keys[0];
    var selected = today, realToday = DEMO_TODAY;
    var box = h('section', { class: 'card cal', 'aria-labelledby': 'calH', style: 'flex-grow:1' });
    function render() {
      box.innerHTML = '';
      var i = keys.indexOf(cur), y = +cur.slice(0, 4), m = +cur.slice(5, 7) - 1;
      box.appendChild(h('div', { class: 'mh' }, [
        h('button', { class: 'icb', 'aria-label': i > 0 ? t('prevMonth') : t('archive'), on: { click: function () { if (i > 0) { cur = keys[i - 1]; render(); } else location.href = ARCHIVE; } }, html: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 6l-6 6 6 6"/></svg>' }),
        h('h2', { id: 'calH', 'aria-live': 'polite' }, [monthName(m) + ' ' + y]),
        h('button', { class: 'icb', 'aria-label': t('nextMonth'), style: i < keys.length - 1 ? '' : 'opacity:.35', on: { click: function () { if (i < keys.length - 1) { cur = keys[i + 1]; render(); } } }, html: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 6l6 6-6 6"/></svg>' })
      ]));
      box.appendChild(h('div', { class: 'wd', 'aria-hidden': 'true' }, t('wd').split('').map(function (c) { return h('span', {}, [c]); })));
      var grid = h('div', { class: 'days' }), first = new Date(y, m, 1).getDay(), count = new Date(y, m + 1, 0).getDate();
      for (var b = 0; b < first; b++) grid.appendChild(h('span', { class: b === 0 ? 'sun off' : 'off' }));
      for (var d = 1; d <= count; d++) (function (d) {
        var wd = (first + d - 1) % 7, iso = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'), has = !!(cal[cur] || {})[String(d)];
        var cls = (wd === 0 ? 'sun ' : '') + (iso === selected ? 'sel ' : '') + (iso === realToday ? 'today' : '');
        grid.appendChild(has ? h('a', { href: 'day.html?date=' + iso, class: cls, on: { click: function (e) { if (onPick) { e.preventDefault(); onPick(iso); } } }, 'aria-label': (DAYS[wd] + ', ' + d + ' ' + MONTHS[m]) + (iso === realToday ? (', today') : '') + (iso === selected ? (', selected') : ''), 'aria-current': iso === selected ? 'date' : 'false' }, [h('span', { class: 'n' }, [String(d)])]) : h('span', { class: cls + ' off' }, [String(d)]));
      })(d);
      box.appendChild(grid);
      box.select = function (iso) { selected = iso; var mo = iso.slice(0, 7); if (keys.indexOf(mo) >= 0 && mo !== cur) cur = mo; render(); };
    }
    render(); return box;
  }

  // ---------- Day ----------
  function pageDay() {
    var iso = param('date', DEMO_TODAY);
    header('', PROD + 'indexes/' + iso.replace(/-/g, '') + '.html'); // D255
    var main = $('main.page');
    Promise.all([daysJson(), calendarJson()]).then(function (r) { return ensureDays(r[0], r[1], [iso]).then(function (d) { return [d, r[1]]; }); }).then(function (r) {
      var days = r[0], cal = r[1], T = days[iso], key = iso.slice(0, 7), list = (cal[key] || {})[String(+iso.slice(8))] || [];
      var d = dateParts(iso), prev = new Date(d), next = new Date(d); prev.setDate(d.getDate() - 1); next.setDate(d.getDate() + 1);
      var headL = h('div', { style: 'display:flex;flex-direction:column;gap:8px;min-width:0;flex:1 1 420px' }, [
        h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap' }, [
          h('h1', { class: 'date', style: 'margin:0' }, [longDate(iso) + ' ' + iso.slice(0, 4)]),
          h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-left:6px' }, [
            h('a', { href: 'day.html?date=' + isoOf(prev), class: 'btn sec', style: 'min-width:44px;padding:0 10px', 'aria-label': ('Previous day, ') + longDate(isoOf(prev)), title: longDate(isoOf(prev)), html: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' }),
            h('a', { href: 'day.html?date=' + isoOf(next), class: 'btn sec', style: 'min-width:44px;padding:0 10px', 'aria-label': ('Next day, ') + longDate(isoOf(next)), title: longDate(isoOf(next)), html: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>' }),
            iso === DEMO_TODAY ? null : h('a', { href: 'day.html?date=' + DEMO_TODAY, class: 'btn sec', style: 'margin-left:4px' }, [t('goToday')]),
            (function () { var b = shareBtn(function () { return longDate(iso) + ' ' + iso.slice(0, 4) + ' · ' + ('Digital Chant Stand'); }, function () { return location.origin + location.pathname + '?date=' + iso; }, 'btn sec ico share'); b.innerHTML = ICO_SHARE + '<span>' + esc(t('share')) + '</span>'; b.style.marginLeft = '4px'; return b; })()
          ])
        ]),
        T && T.labelEl ? h('p', { class: 'gr', lang: 'el' }, [T.labelEl.replace(/^τῇ /, '')]) : null,
        h('p', { class: 'saints', lang: 'en' }, [T ? ((T.saints) || T.saints || t('noCover')) : t('otherDays')]),
        T ? infoList(T, iso, '', !isSunday(iso)) : null // D238: the mode of the week on Sundays only, as on Home (D181; Theo, 12 Dec: a Saturday showed Mode 1)
      ]);
      var head = h('section', { class: 'day-head', style: 'background:var(--tint);border-radius:14px;padding:18px 24px;display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start;margin-bottom:16px' }, [headL, T && T.mode && isSunday(iso) ? learnBlock(T, true) : null, appTile()]); // D235: the Daily Readings app on the day's page too, at the right as on Home (Theo, 12 Dec)
      main.appendChild(head);
      var card = h('div', { class: 'card', style: 'padding:0 22px' });
      var local = {}; (T ? T.services : []).forEach(function (s) { local[s.code] = s; });
      list.forEach(function (entry) {
        var name = typeof entry === 'string' ? entry : entry.n, hrefs = typeof entry === 'string' ? null : entry.h;
        var code = CODES[name] || (hrefs && hrefs['GR-EN'] ? hrefs['GR-EN'].split('/')[5] : name.toLowerCase().replace(/[^a-z0-9]/g, ''));
        if (code === 'h91' && T) return; // readings are the links above
        card.appendChild(serviceRow(iso, code, name, (local[code] || {}).nameEl));
      });
      if (!list.length) card.appendChild(h('p', { class: 'note', style: 'padding:14px 0' }, [t('noServices')]));
      // TN's Ieratikon and children's rows stay hidden: their data does not exist yet
      if (list.length && T && T.services) card.appendChild(h('div', { style: 'border-top:1px solid var(--rule);padding-bottom:10px' }, [betaNote()])); // D270: the beta note (D266/D269) under the day's full list too
      main.appendChild(card);
      footer();
    }).catch(loadFailed);
  }

  function pickHint(k) { return h('p', { class: 'note pick-hint', style: 'margin:10px' }, [t(k)]); } // D257: shown where nothing is chosen yet
  function stepper(grid) {
    var step = 0;
    function set(n, push) { step = n; grid.setAttribute('data-step', String(n)); var mn = grid.closest('main'); if (mn) mn.classList.toggle('lib-deep', n > 0); if (push) { try { history.pushState({ step: n }, ''); } catch (e) {} } if (n > 0 && window.innerWidth < 900) { var back = grid.children[n].querySelector('.stepback'); window.scrollTo(0, 0); if (back) back.focus(); } }
    window.addEventListener('popstate', function (e) { set(e.state && e.state.step ? e.state.step : 0, false); });
    try { history.replaceState({ step: 0 }, ''); } catch (e) {} // D261: a reload kept the last step in this entry, so ‹ Books went back to it, not to the books
    set(0, false);
    return { set: set, back: function (label, n) { return h('button', { type: 'button', class: 'stepback', on: { click: function () { // D261: back in history only when this step is the one the history holds; else straight to the step before
      if (step > 0 && history.state && history.state.step === step) history.back(); else set(typeof n === 'number' ? n : Math.max(0, step - 1), false); } } }, ['‹ ' + label]); } };
  }

  // ---------- the DCS's own list of sacraments, services and music ----------
  // Read from booksindex.html as it stands, so that a change there appears here at
  // once. (TN's stored copies, data/library.json and music.json, are not used.)
  // Each entry: { n: name, note: rubric, who: contributor, href: link, kids: [entries] }
  function booksIndex() {
    if (mem.books) return mem.books;
    function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
    function readList(list, into) {
      $$(':scope > *', list).forEach(function (child) {
        if (child.matches('li')) into.kids.push(readItem(child));
        else if (child.matches('.treerubric')) into.note = clean(into.note + ' ' + child.textContent);
        else if (child.matches('ul')) readList(child, into);
      });
    }
    function readItem(li) {
      var item = { n: '', note: '', who: '', href: clean(li.getAttribute('dcslink')), kids: [] };
      Array.prototype.forEach.call(li.childNodes, function (child) {
        if (child.nodeType === 3) item.n += child.nodeValue;
        if (child.nodeType !== 1) return;
        if (child.matches('ul')) readList(child, item);
        else if (child.matches('.contributor')) item.who = clean(child.textContent);
        else if (child.matches('.treerubric')) item.note = clean(item.note + ' ' + child.textContent);
        else item.n += child.textContent;
      });
      item.n = clean(item.n);
      return item;
    }
    // A link that leads nowhere (an empty or misspelled address) is left out, and an entry left with nothing
    function usable(item) {
      item.kids = item.kids.filter(usable);
      if (!item.href) return item.kids.length > 0;
      if (/^\/?media\//.test(item.href)) item.href = MEDIA + '/' + item.href.replace(/^\//, '');
      return !/^https?:/.test(item.href) || /^https:\/\/dcs\.goarch\.org\/./.test(item.href);
    }
    mem.books = fetchText('booksindex.html').then(function (text) {
      var page = new DOMParser().parseFromString(text, 'text/html'), parts = {};
      ['music_list_english', 'music_list_greek', 'other_media'].forEach(function (id) {
        parts[id] = { note: '', kids: [] };
        $$('#' + id + ' > ul', page).forEach(function (list) { readList(list, parts[id]); });
        parts[id].kids = parts[id].kids.filter(usable);
      });
      if (!parts.other_media.kids.length) throw new Error('booksindex.html: no list found');
      return parts;
    });
    mem.books.catch(function () { mem.books = null; });
    return mem.books;
  }

  // The two music lists, as the Music page and the Tutor use them:
  // book > division (month, mode, feast) > [day] > service > hymn > links
  function musicLists() {
    function link(x) { return { t: x.n, c: x.who, href: x.href }; }
    function hymn(x) { return { n: x.n, l: x.kids.map(link) }; }
    function service(x) { return { n: x.n, h: x.kids.map(hymn) }; }
    function levels(x) { return x.kids.length ? 1 + levels(x.kids[0]) : 0; }
    function books(part) {
      return ((part.kids[0] || {}).kids || []).map(function (book) {
        return { n: book.n, divs: book.kids.map(function (div) {
          var deep = levels(div);
          if (deep === 1) return { n: div.n, s: [{ n: book.n, h: [hymn(div)] }] };
          if (deep === 3) return { n: div.n, s: div.kids.map(service) };
          return { n: div.n, days: div.kids.map(function (d) { return { n: d.n, s: d.kids.map(service) }; }) };
        }) };
      });
    }
    return booksIndex().then(function (parts) { return { en: books(parts.music_list_english), gr: books(parts.music_list_greek) }; });
  }

  // What an entry offers. Its text: the bilingual page of the DCS (h/b/.../gr-en),
  // which gives every language and the PDF; a ready-made PDF is offered only for a
  // text that has no such page. Its scores and recordings, and the entries below it.
  var FORMAT_NAME = /^(view|print\b.*|pdf\b.*|dcs text|letter size.*)$/i;
  function offers(item) {
    var out = { page: null, pdfs: [], music: [], notes: item.note ? [item.note] : [], groups: [] };
    (function collect(kids) {
      kids.forEach(function (x) {
        if (!x.href) {
          if (!FORMAT_NAME.test(x.n)) { out.groups.push(x); return; }
          if (x.note) out.notes.push(x.note);
          collect(x.kids);
          return;
        }
        var page = /(?:^|\/)h\/b\/(.+)\/(?:gr-en|en|gr)\/index\.html/.exec(x.href), pdf = /(?:^|\/)p\/b\/(.+)\/(gr-en|en|gr)\/[^\/]+\.pdf$/.exec(x.href);
        if (page) out.page = page[1];
        else if (pdf) out.pdfs.push({ lang: pdf[2], book: pdf[1], href: /^https?:/.test(x.href) ? x.href : ORIGINAL + x.href }); // the stored PDFs are in the Original View's site
        else out.music.push(x);
      });
    })(item.kids);
    return out;
  }
  function bookPage(book, action) { return PROD + 'h/b/' + book + '/gr-en/index.html' + (action ? '?' + action + '=1' : ''); }
  var bookChecks = {};
  // A test copy may not have every book: those open on the live server
  function bookExists(book) {
    if (LIVE_SERVER) return Promise.resolve(true);
    if (!bookChecks[book]) bookChecks[book] = fetch(bookPage(book), { method: 'HEAD' }).then(function (r) { return r.ok; }).catch(function () { return false; });
    return bookChecks[book];
  }
  // D4: whether this site has the page of a text the index offers only as stored PDFs
  // (asked of the server here too, unlike bookExists)
  var pageChecks = {};
  function pageHere(book) {
    if (!pageChecks[book]) pageChecks[book] = fetch(bookPage(book), { method: 'HEAD' }).then(function (r) { return r.ok; }).catch(function () { return false; });
    return pageChecks[book];
  }

  // ---------- Library ----------
  function pageLibrary() {
    header('lib', PROD + 'booksindex.html');
    var main = $('main.page'), LANG_ORDER = ['gr', 'gr-en', 'en'], LANG_NAME = { gr: t('langGR'), 'gr-en': t('langGE'), en: t('langEN') };

    // The buttons of one entry: View and PDF, or the ready-made PDFs; then its music
    function buttons(name, has) {
      var box = h('div', { class: 'lb-acts' }), of = ' · ' + name;
      if (has.page) {
        var view = h('a', { class: 'btn pri', href: bookPage(has.page), 'aria-label': t('view') + of }, [t('view')]);
        var pdf = h('a', { class: 'btn sec ico', href: bookPage(has.page, 'pdf'), target: '_blank', rel: 'noopener', 'aria-label': t('pdf') + of, html: ICO_PRINT + '<span>PDF</span>' });
        box.appendChild(view); box.appendChild(pdf);
        bookExists(has.page).then(function (here) {
          if (here) return;
          view.href = PROD + 'h/b/' + has.page + '/gr-en/index.html'; view.target = '_blank'; view.rel = 'noopener';
          var ready = has.pdfs.filter(function (p) { return p.lang === 'gr-en'; })[0] || has.pdfs[0];
          if (ready) pdf.href = ready.href; else pdf.remove();
        });
      } else {
        var stored = has.pdfs.slice().sort(function (a, b) { return LANG_ORDER.indexOf(a.lang) - LANG_ORDER.indexOf(b.lang); }).map(function (p) {
          return box.appendChild(h('a', { class: 'btn sec ico', href: p.href, target: '_blank', rel: 'noopener', 'aria-label': 'PDF · ' + LANG_NAME[p.lang] + of, html: ICO_PRINT + '<span>' + esc(LANG_NAME[p.lang]) + '</span>' }));
        });
        // D4: when this site has the text's page, View it and make its PDF in the browser,
        // like every other text, in place of the stored PDFs (which are in the Original View's site)
        var pdfBook = has.pdfs.length ? has.pdfs[0].book : null;
        if (pdfBook) pageHere(pdfBook).then(function (here) {
          if (!here || !stored.length) return;
          box.insertBefore(h('a', { class: 'btn pri', href: bookPage(pdfBook), 'aria-label': t('view') + of }, [t('view')]), stored[0]);
          box.insertBefore(h('a', { class: 'btn sec ico', href: bookPage(pdfBook, 'pdf'), target: '_blank', rel: 'noopener', 'aria-label': t('pdf') + of, html: ICO_PRINT + '<span>PDF</span>' }), stored[0]);
          stored.forEach(function (a) { a.remove(); });
        });
      }
      has.music.forEach(function (x) {
        var label = x.n.replace(/^Scores?: ?/, '') + (x.who ? ' · ' + x.who : '');
        box.appendChild(h('a', { class: 'sc' + (/audio/i.test(x.n) || /\.mp3$/i.test(x.href) ? ' au' : ''), href: x.href, target: '_blank', rel: 'noopener', 'aria-label': label + of }, [label]));
      });
      return box;
    }
    function notes(has) { return has.notes.map(function (n) { return h('p', { class: 'note', style: 'margin:0' }, [n]); }); }
    // An entry with nothing below it: one line. With entries below: a card that opens and closes
    function entry(item, folded) {
      var has = offers(item);
      if (!has.groups.length) return h('div', { class: 'lb-row' }, [h('div', { class: 'lb-name' }, [h('span', {}, [item.n])].concat(notes(has))), buttons(item.n, has)]);
      var body = h('div', { class: 'lb-body' }, notes(has));
      if (has.page || has.pdfs.length || has.music.length) body.appendChild(h('div', { class: 'lb-row' }, [h('div', { class: 'lb-name' }, [h('span', {}, [t('text')])]), buttons(item.n, has)]));
      has.groups.forEach(function (g) { body.appendChild(entry(g, false)); });
      var card = h('details', { class: 'card lb-card' }, [h('summary', {}, [h('h3', {}, [item.n]), h('span', { class: 'n' }, [String(has.groups.length)])]), body]);
      if (!folded) card.setAttribute('open', '');
      return card;
    }

    booksIndex().then(function (parts) {
      var secs = parts.other_media.kids.map(function (s) { // a section with links of its own (DCS Archives) is its own single entry
        return s.kids.some(function (x) { return x.href; }) ? { n: s.n, note: '', items: [s] } : { n: s.n, note: s.note, items: s.kids };
      });
      var sec = -1, item = -1; // D257: nothing is chosen until the reader chooses
      // Back from a book's page (library.html?book=eu/wedding): at the entry it belongs to
      var asked = param('book', '');
      function holds(x) { return x.kids.some(function (k) { return k.href ? k.href.indexOf('h/b/' + asked + '/') >= 0 : holds(k); }); }
      if (asked) secs.some(function (s, i) { return s.items.some(function (x, j) { if (holds(x)) { sec = i; item = j; return true; } return false; }); });

      main.appendChild(h('div', { class: 'lb-top' }, [h('h1', {}, [t('booksTitle')]), langSeg(false)]));
      var grid = h('div', { class: 'lib' }); main.appendChild(grid); var st = stepper(grid);
      var c1 = h('nav', { class: 'card list', 'aria-label': t('selectServices'), style: 'padding:8px' }), c2 = h('div', { class: 'card list', style: 'padding:8px' }), c3 = h('section', { class: 'card lb-item' });
      grid.appendChild(c1); grid.appendChild(c2); grid.appendChild(c3);
      function single(s) { return s.items.length === 1 ? 0 : -1; }
      function render() {
        c1.innerHTML = ''; c2.innerHTML = ''; c3.innerHTML = '';
        secs.forEach(function (s, i) { c1.appendChild(h('button', { type: 'button', 'aria-current': String(i === sec), on: { click: function () { sec = i; item = single(s); render(); st.set(item === 0 ? 2 : 1, true); } } }, [s.n, h('span', { class: 'n' }, [String(s.items.length)])])); });
        if (sec < 0) { c2.appendChild(pickHint('pickType')); c3.appendChild(pickHint('pickType')); return; }
        var S = secs[sec];
        c2.appendChild(st.back(t('selectServices'))); c2.appendChild(h('h2', { style: 'margin:6px 10px;font:700 18px var(--ui)' }, [S.n]));
        if (S.note) c2.appendChild(h('p', { class: 'note', style: 'margin:0 10px 8px' }, [S.note]));
        S.items.forEach(function (it, i) { c2.appendChild(h('button', { type: 'button', 'aria-current': String(i === item), on: { click: function () { item = i; render(); st.set(2, true); } } }, [it.n, h('span', { class: 'n' }, ['›'])])); });
        if (item < 0) { c3.appendChild(pickHint('pickSvc')); return; }
        var I = S.items[item], has = offers(I);
        c3.appendChild(st.back(S.n));
        c3.appendChild(h('div', {}, [S.n === I.n ? null : h('span', { class: 'k' }, [S.n]), h('h2', { class: 'lb-title' }, [I.n])]));
        notes(has).forEach(function (n) { c3.appendChild(n); });
        if (has.page || has.pdfs.length || has.music.length) c3.appendChild(buttons(I.n, has));
        // Many long groups (Holy Week, Automela): closed, so that the list can be seen at a glance
        var deep = has.groups.filter(function (g) { return offers(g).groups.length; }).length, rows = null;
        has.groups.forEach(function (g) {
          var el = entry(g, deep > 3);
          if (el.tagName === 'DETAILS') { c3.appendChild(el); rows = null; return; }
          if (!rows) { rows = h('div', { class: 'lb-rows' }); c3.appendChild(rows); }
          rows.appendChild(el);
        });
      }
      render(); if (item >= 0) st.set(2, false);
      footer();
    }).catch(function (err) {
      try { console.error('[new look]', err); } catch (e) {}
      main.appendChild(h('p', { class: 'note', role: 'alert', style: 'padding:20px 4px;font-size:17px' }, [t('listFailed') + ' ', h('a', { href: ORIGINAL + 'booksindex.html' }, [t('classic')])])); footer();
    });
  }

  // ---------- Music Library ----------
  function pageMusic() {
    header('music', PROD + 'booksindex.html');
    var main = $('main.page');
    musicLists().then(function (M) {
      var filter = prefs.musicLang || 'all', b = -1, dv = null, day = null, shut = {}; // D257; D258: every section open on arrival, a tap closes one: nothing is chosen until the reader chooses
      // D91: one filter for the whole page (albums and library): English · Ελληνικά · All
      var pageTop = h('div', { style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px' }, [h('h1', { style: 'margin:0;font:600 26px var(--face);color:var(--red)' }, [t('musicTitle')]), h('div', { class: 'grow' })]);
      var fseg = h('div', { class: 'seg', role: 'group', 'aria-label': t('show') }); pageTop.appendChild(fseg); main.appendChild(pageTop);
      function renderFilter() { fseg.innerHTML = ''; [['en', 'English'], ['gr', 'Ελληνικά'], ['all', t('all')]].forEach(function (o) { fseg.appendChild(h('button', { type: 'button', 'aria-pressed': String(filter === o[0]), on: { click: function () { filter = o[0]; setPref('musicLang', filter); renderFilter(); renderAlbums(); b = -1; dv = null; day = null; shut = {}; st.set(0, false); render(); } } }, [o[1]])); }); }
      function booksFor() { var tag = function (L) { return function (bk) { var c = Object.create(bk); c.lang = L; return c; }; }; if (filter === 'all') return M.en.map(tag('en')).concat(M.gr.map(tag('gr'))); return M[filter].map(tag(filter)); }
      renderFilter();
      var top = h('div', { class: 'lib-top', style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px' }, [h('h1', { style: 'margin:0;font:600 26px var(--face);color:var(--red)' }, [t('musicLib')]), h('div', { class: 'grow' }), h('p', { class: 'note', style: 'margin:0;flex-basis:100%' }, [t('audioNote')])]);
      var albums = h('section', { class: 'card albums-sec', style: 'padding:16px 20px 18px;margin-bottom:18px', 'aria-labelledby': 'albumsH' }, [h('h1', { id: 'albumsH', style: 'margin:0 0 2px;font:600 26px var(--face);color:var(--red)' }, [t('learn') + ' · ' + ('Sunday Orthros')])]);
      var albGrid = h('div', { class: 'albums' }); albums.appendChild(albGrid); main.appendChild(albums); main.appendChild(top);
      function renderAlbums() {
        albGrid.innerHTML = '';
        Object.keys(COVER).forEach(function (mode) {
          var cov = filter === 'gr' ? 'gr' : 'en';
          var links = filter === 'all' ? [['en', t('albumEn')], ['el', t('albumEl')]] : filter === 'gr' ? [['el', t('albumEl')]] : [['en', t('albumEn')]];
          var card = h('div', { class: 'alb-card' }, [
            h('a', { href: albumUrl(mode, cov === 'gr' ? 'el' : 'en'), target: '_blank', rel: 'noopener', class: 'cov', 'aria-label': t('albumOf') + ' ' + mode + ' (' + (cov === 'gr' ? t('albumEl') : t('albumEn')) + ')' }, [h('img', { src: 'img/new-look/orthros-' + COVER[mode] + '-' + cov + '.jpg', alt: '', width: 64, height: 64 })]),
            h('div', { class: 'alb-name' }, [h('b', {}, [mode]), h('span', {}, [MODE_EL[mode]])]),
            h('div', { class: 'alb-links' }, links.map(function (l) { return h('a', { href: albumUrl(mode, l[0]), target: '_blank', rel: 'noopener', class: 'btn sec sm', 'aria-label': l[1] + ' · ' + mode }, [l[1]]); }))
          ]);
          albGrid.appendChild(card);
        });
      }
      renderAlbums();
      var grid = h('div', { class: 'lib' }); main.appendChild(grid); var st = stepper(grid);
      var c1 = h('nav', { class: 'card list', style: 'padding:8px', 'aria-label': t('books') }), c2 = h('div', { class: 'card list', style: 'padding:8px' }), c3 = h('section', { class: 'card', style: 'padding:16px 22px;display:flex;flex-direction:column;gap:12px' });
      grid.appendChild(c1); grid.appendChild(c2); grid.appendChild(c3);
      // D259: a Greek book is named in Greek, its English name after it in parentheses: Καταβασίαι (Katavasiae); English books keep "· English" (under All)
      var BOOK_EL = { Katavasias: 'Καταβασίαι', Menaion: 'Μηναῖον', Octoechos: 'Ὀκτώηχος', Pentecostarion: 'Πεντηκοστάριον', Triodion: 'Τριῴδιον' };
      function bookName(bk, tagEn) { return bk.lang === 'gr' && BOOK_EL[bk.n] ? [h('span', { lang: 'el' }, [BOOK_EL[bk.n]]), ' (' + kat(bk.n) + ')'] : [kat(bk.n) + (tagEn ? ' · English' : '')]; }
      function bookText(bk) { return bk.lang === 'gr' && BOOK_EL[bk.n] ? BOOK_EL[bk.n] + ' (' + kat(bk.n) + ')' : kat(bk.n); }
      // D260: the Katavasiae in two cycles (the requester's order, 13 Dec): 1. fixed, September – August; 2. moveable, Triodion and Pentecostarion. Each with the
      // period it is chanted in, read from the DCS's own rules: dcs-templates a-templates/Blocks/KA.atem (the Matins block, Section _title), checked against
      // INKA.atem (the Typikon) and the live Matins pages (file 37). DRAFT: Fr. Seraphim to confirm; Greek is a draft. [key, English period, Greek period]
      var KAT_ORDER = [['f', [['Cross', '1–21 September; 1 August; 6–13 August; 24–30 August', '1–21 Σεπτεμβρίου· 1 Αὐγούστου· 6–13 Αὐγούστου· 24–30 Αὐγούστου'], ['Theotokos', '22 September – 7 November; 10 February until the Triodion; 2nd, 4th and 5th Sundays of Lent; All Saints – 26 July; 31 August', '22 Σεπτεμβρίου – 7 Νοεμβρίου· 10 Φεβρουαρίου ἕως τοῦ Τριῳδίου· Βʹ, Δʹ καὶ Εʹ Κυριακαὶ τῶν Νηστειῶν· Ἁγίων Πάντων – 26 Ἰουλίου· 31 Αὐγούστου'], ['TheotokosEntry', '8–20 November', '8–20 Νοεμβρίου'], ['Christmas1', '21 November – 24 December', '21 Νοεμβρίου – 24 Δεκεμβρίου'], ['Christmas2', '26–30 December', '26–30 Δεκεμβρίου'], ['Christmas12', '25 and 31 December', '25 καὶ 31 Δεκεμβρίου'], ['Epiphany1', '2–5 January', '2–5 Ἰανουαρίου'], ['Epiphany2', '7–13 January', '7–13 Ἰανουαρίου'], ['Epiphany12', '1, 6 and 14 January', '1, 6 καὶ 14 Ἰανουαρίου'], ['Meeting', '15 January – 9 February, shorter once the Triodion has begun', '15 Ἰανουαρίου – 9 Φεβρουαρίου, βραχύτερον ὅταν ἔχῃ ἀρχίσει τὸ Τριῴδιον'], ['Annunciation', '25–26 March', '25–26 Μαρτίου'], ['Summer', '27–31 July; 2–5 August', '27–31 Ἰουλίου· 2–5 Αὐγούστου'], ['TheotokosDormition', '14 August', '14 Αὐγούστου'], ['Dormition', '15–23 August', '15–23 Αὐγούστου']]],
        ['m', [['Triodion14', 'Sundays of the Publican and Pharisee and of Cheesefare', 'Κυριακαὶ τοῦ Τελώνου καὶ Φαρισαίου καὶ τῆς Τυρινῆς'], ['Triodion2', 'Sunday of the Prodigal Son', 'Κυριακὴ τοῦ Ἀσώτου'], ['Triodion3', 'Meatfare Sunday', 'Κυριακὴ τῆς Ἀπόκρεω'], ['TheotokosAkathist', 'the Saturday before the Sunday of Orthodoxy', 'τὸ Σάββατον πρὸ τῆς Κυριακῆς τῆς Ὀρθοδοξίας'], ['Lent1', 'Sunday of Orthodoxy', 'Κυριακὴ τῆς Ὀρθοδοξίας'], ['Lent3', 'Sunday of the Holy Cross', 'Κυριακὴ τῆς Σταυροπροσκυνήσεως'], ['Lazarus', 'the Saturday before Palm Sunday', 'τὸ Σάββατον πρὸ τῶν Βαΐων'], ['PalmSunday', 'the Sunday before Pascha', 'ἡ Κυριακὴ πρὸ τοῦ Πάσχα'], ['Pascha', 'Pascha to its Leave-taking, except the days of Mid-Pentecost and of the Blind Man', 'ἀπὸ τοῦ Πάσχα ἕως τῆς ἀποδόσεως αὐτοῦ, πλὴν τῶν ἡμερῶν τῆς Μεσοπεντηκοστῆς καὶ τοῦ Τυφλοῦ'], ['MidPentecost', 'Mid-Pentecost to its Leave-taking, except the Sunday of the Samaritan Woman', 'ἀπὸ τῆς Μεσοπεντηκοστῆς ἕως τῆς ἀποδόσεως αὐτῆς, πλὴν τῆς Κυριακῆς τῆς Σαμαρείτιδος'], ['Blindman', 'Sunday of the Blind Man to the Tuesday after', 'ἀπὸ τῆς Κυριακῆς τοῦ Τυφλοῦ ἕως τῆς Τρίτης'], ['Pentecost2', 'the Ascension to the Friday before the Saturday of Souls; Monday to Friday after Pentecost', 'ἀπὸ τῆς Ἀναλήψεως ἕως τῆς Παρασκευῆς πρὸ τοῦ Ψυχοσαββάτου· Δευτέρα ἕως Παρασκευὴ μετὰ τὴν Πεντηκοστήν'], ['PentSoulSaturday', 'the Saturday of Souls before Pentecost', 'τὸ Ψυχοσάββατον πρὸ τῆς Πεντηκοστῆς'], ['Pentecost12', 'Pentecost and its Leave-taking', 'ἡ Πεντηκοστὴ καὶ ἡ ἀπόδοσις αὐτῆς'], ['Pentecost1', 'not appointed in the DCS', 'δεν ορίζεται στο DCS']]]];
      var KAT_AT = {}; KAT_ORDER.forEach(function (g, gi) { g[1].forEach(function (x, i) { KAT_AT[x[0]] = { g: g[0], o: gi * 100 + i, en: x[1], el: x[2] }; }); });
      function katSorted(divs) { return divs.slice().sort(function (a, b) { return (KAT_AT[a.n] ? KAT_AT[a.n].o : 999) - (KAT_AT[b.n] ? KAT_AT[b.n].o : 999); }); }
      function katPer(k) { var x = KAT_AT[k]; return x ? '(' + (x.en) + ')' : ''; }
      function short(c) { return (c || '').split(/\s*[|·]\s*/).map(function (p) { return p.replace(/\s+-\s+(.+)$/, ' · $1').replace(/^[A-ZΑ-Ω]\s*(?=[A-ZΑ-Ω][a-zα-ω])/, ''); }).filter(Boolean).join(' · '); }
      function render() {
        var books = booksFor(); b = Math.min(b, books.length - 1); c1.innerHTML = ''; c2.innerHTML = ''; c3.innerHTML = '';
        c1.appendChild(h('div', { class: 'k', style: 'padding:6px 10px' }, [(filter === 'all' ? t('all') : filter === 'en' ? 'English' : 'Ελληνικά') + ' · ' + books.length + ' ' + ('books')]));
        books.forEach(function (bk, i) { c1.appendChild(h('button', { type: 'button', 'aria-current': String(i === b), on: { click: function () { b = i; dv = bk.divs.length === 1 ? bk.divs[0].n : null; day = null; shut = {}; render(); st.set(bk.divs.length === 1 ? 2 : 1, true); } } }, [h('span', {}, bookName(bk, filter === 'all'))].concat([h('span', { class: 'n' }, [bk.divs.length + ' ' + (bk.n === 'Menaion' ? 'months' : bk.n === 'Octoechos' ? 'modes' : bk.n === 'Katavasias' ? 'feasts' : 'days')])]))); });
        if (b < 0) { c2.appendChild(pickHint('pickBook')); c3.appendChild(pickHint('pickBook')); return; }
        var B = books[b]; var D = B.divs.filter(function (x) { return x.n === dv; })[0] || (B.divs.length === 1 ? B.divs[0] : null); // D258: a single part is chosen for the reader dv = D ? D.n : null;
        c2.appendChild(st.back(t('books'))); c2.appendChild(h('h2', { style: 'margin:6px 10px;font:700 18px var(--ui)' }, bookName(B, false))); c3.appendChild(st.back(bookText(B)));
        var isKat = B.n === 'Katavasias', lastG = null;
        (isKat ? katSorted(B.divs) : B.divs).forEach(function (x) {
          if (isKat && KAT_AT[x.n] && KAT_AT[x.n].g !== lastG) { lastG = KAT_AT[x.n].g; c2.appendChild(h('h3', { class: 'kat-cyc', style: 'margin:' + (lastG === 'f' ? '4px' : '18px') + ' 0 0;padding:10px 10px 8px;border-top:2px solid var(--rule);font:700 13px/17px var(--ui);letter-spacing:.06em;text-transform:uppercase;color:var(--ink)' }, [t(lastG === 'm' ? 'katMove' : 'katFixed')])); } // D260
          c2.appendChild(h('button', { type: 'button', 'aria-current': String(x.n === dv), style: isKat ? 'padding-top:8px;padding-bottom:8px' : '', on: { click: function () { dv = x.n; day = null; shut = {}; render(); st.set(2, true); } } }, [isKat ? h('span', {}, [nice(x.n), h('span', { class: 'kat-per', style: 'display:block;margin-top:2px;font:400 13px/17px var(--ui);color:var(--muted)' }, [katPer(x.n)])]) : nice(x.n), h('span', { class: 'n' }, [x.days ? x.days.length + (x.days.length === 1 ? ' day' : ' days') : ''])])); });
        if (!D) { c3.appendChild(pickHint('pickPart')); return; }
        var svcs = D.s || [];
        if (D.days) { var DD = D.days.filter(function (x) { return x.n === day; })[0] || (D.days.length === 1 ? D.days[0] : null); /* D258: so is a single day */ day = DD ? DD.n : null; svcs = DD ? DD.s : [];
          c3.appendChild(h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' }, D.days.map(function (x) { return h('button', { type: 'button', class: 'chip', 'aria-pressed': String(x.n === day), 'aria-label': x.n, on: { click: function () { day = x.n; shut = {}; render(); } } }, [/^[A-Z][a-z]{2} \d+$/.test(x.n) ? x.n.split(' ')[1] : x.n]); })));
          if (!DD) c3.appendChild(pickHint('pickDay')); // D257: the day chips first, then the hint
          if (B.n === 'Menaion') c3.appendChild(h('p', { class: 'note', style: 'margin:2px 0 0' }, [t('daysWithMusic')])); // D262: only the days with music are listed
        }
        c3.insertBefore(h('div', {}, [h('span', { class: 'k' }, B.lang === 'en' ? [kat(B.n) + ' · English'] : bookName(B, false)), h('h2', { style: 'margin:2px 0 0;font:500 26px/32px var(--face)' }, [D.days && day ? (B.n === 'Menaion' ? day.replace(/^(\w+) (\d+)$/, '$2 ' + D.n) : nice(D.n) + ' · ' + day) : nice(D.n)]), B.n === 'Katavasias' && KAT_AT[D.n] ? h('p', { class: 'note', style: 'margin:4px 0 0' }, [katPer(D.n)]) : null]), c3.firstChild); // D260: the period under the heading
        svcs.forEach(function (sv, gi) {
          var box = h('div', { style: 'display:flex;flex-direction:column;gap:2px' });
          box.appendChild(h('button', { type: 'button', class: 'svch', 'aria-expanded': String(!shut[gi]), on: { click: function () { shut[gi] = !shut[gi]; render(); } } }, [kat(sv.n) + ' ', h('span', { style: 'font-weight:400;color:var(--muted);font-size:13px' }, [sv.h.length + (sv.h.length === 1 ? ' hymn' : ' hymns')]), h('span', { class: 'grow' }), h('span', { 'aria-hidden': 'true' }, [!shut[gi] ? '▾' : '▸'])]));
          if (!shut[gi]) {
            // D82: one row per hymn, the title then a wrapping row of chips (DCS icon + contributor); no fixed columns, so no clipping at any width
            var tbl = h('div', { style: 'padding:0 4px' });
            var IC = window.DCS_ICONS || {}; var KIND = { staff: IC.west || '', byz: IC.byz || '', audio: IC.audio || '' };
            sv.h.forEach(function (hy) {
              var staff = hy.l.filter(function (l) { return /Staff/.test(l.t); }), byz = hy.l.filter(function (l) { return /Byzantine/.test(l.t); }), aud = hy.l.filter(function (l) { return /Audio/.test(l.t); });
              var chips = h('div', { class: 'chips' });
              function add(arr, kind, lab) { arr.forEach(function (l) { chips.appendChild(h('a', { href: l.href, target: '_blank', rel: 'noopener', class: 'mchip ' + kind, title: lab + (l.c ? ' · ' + l.c : ''), 'aria-label': lab + ', ' + hy.n + (l.c ? ', ' + l.c : ''), html: '<span class="ic">' + KIND[kind] + '</span><span class="nm">' + (short(l.c) || lab).replace(/</g, '&lt;') + '</span>' })); }); }
              add(staff, 'staff', 'Staff score'); add(byz, 'byz', 'Byzantine score'); add(aud, 'audio', 'Audio');
              tbl.appendChild(h('div', { class: 'hy' }, [h('span', { class: 'hn' }, [nice(hy.n)]), chips]));
            });
            box.appendChild(tbl);
          }
          c3.appendChild(box);
        });
      }
      render(); footer();
    }).catch(function (err) {
      try { console.error('[new look]', err); } catch (e) {}
      main.appendChild(h('p', { class: 'note', role: 'alert', style: 'padding:20px 4px;font-size:17px' }, [t('listFailed') + ' ', h('a', { href: ORIGINAL + 'booksindex.html' }, [t('classic')])])); footer();
    });
  }

  // ---------- Settings ----------
  function pageSettings() {
    header('set', PROD + 'preferences.html');
    var main = $('main.page');
    function segFor(label, key, opts, after) {
      var seg = h('div', { class: 'seg', role: 'group', 'aria-label': label });
      opts.forEach(function (o) { seg.appendChild(h('button', { type: 'button', 'aria-pressed': String(String(prefs[key]) === String(o[0])), on: { click: function () { setPref(key, o[0]); $$('button', seg).forEach(function (x, i) { x.setAttribute('aria-pressed', String(String(opts[i][0]) === String(o[0]))); }); if (after) after(); } } }, [o[1]])); });
      return h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [h('div', { class: 'seg-label', style: 'font:700 14px var(--ui)' }, [label]), seg]);
    }
    function fontRow(label, key, groups) { // D165: one preference, its faces in serif and sans groups; the pressed state spans the groups
      var all = [], sampleLang = key === 'fontEl' ? 'el' : 'en', sampleWord = key === 'fontEl' ? 'Κύριε, ἐλέησον.' : 'Lord, have mercy.';
      function press(v) { all.forEach(function (b) { b.setAttribute('aria-pressed', String(b.value === String(v))); }); }
      var row = h('div', { class: 'fontrow', role: 'group', 'aria-label': label }, groups.map(function (g) {
        var seg = h('div', { class: 'seg', role: 'group', 'aria-label': label + ' · ' + g[0] });
        g[1].forEach(function (o) { var mark = FONTS[o[0]].lic === 'apache' ? '**' : '*', fn = FONTS[o[0]].lic === 'apache' ? 'fnote2' : 'fnote1'; // D168: the licence mark links to the footnote at the foot of the preferences
          var b = h('button', { type: 'button', value: o[0], 'aria-pressed': String(String(prefs[key]) === String(o[0])), on: { click: function (e) { if (e.target.classList && e.target.classList.contains('fn')) { e.preventDefault(); var el = document.getElementById(fn); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } return; } setPref(key, o[0]); press(o[0]); } } }, [h('span', {}, [o[1], h('sup', { class: 'fn', title: t('licNote') + ' ' + mark }, [mark])]), h('span', { class: 'smp', lang: sampleLang, style: 'font-family:' + FONTS[o[0]].css }, [sampleWord])]); all.push(b); seg.appendChild(b); }); // D166: the sample word in the face itself
        return h('div', { class: 'grp' }, [h('span', { class: 'cap' }, [g[0]]), seg]);
      }));
      return h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [h('div', { class: 'seg-label', style: 'font:700 14px var(--ui)' }, [label]), row]);
    }
    function multiFor(label, key, opts) { // several choices at once (D123); the preference holds the chosen values, absent = all
      var cur = Array.isArray(prefs[key]) ? prefs[key].slice() : opts.map(function (o) { return o[0]; });
      var seg = h('div', { class: 'seg multi', role: 'group', 'aria-label': label });
      opts.forEach(function (o) { seg.appendChild(h('button', { type: 'button', 'aria-pressed': String(cur.indexOf(o[0]) >= 0), on: { click: function (e) { var i = cur.indexOf(o[0]); if (i >= 0) cur.splice(i, 1); else cur.push(o[0]); e.currentTarget.setAttribute('aria-pressed', String(cur.indexOf(o[0]) >= 0)); setPref(key, cur.slice()); } } }, [o[1]])); });
      return h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [h('div', { class: 'seg-label', style: 'font:700 14px var(--ui)' }, [label]), seg]);
    }
    // the reading surface (parchment, vellum, linen, paper) is a light-appearance choice; at night the ground is one dark tone
    var surfaceBlock = segFor(t('surface'), 'surface', [['parchment', t('parchment')], ['vellum', t('vellum')], ['linen', t('linen')], ['paper', t('paper')]]);
    function syncSurface() {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      var seg = $('.seg', surfaceBlock); seg.classList.toggle('off', dark); seg.setAttribute('aria-disabled', String(dark));
      $$('button', seg).forEach(function (b) { b.disabled = dark; });
      $('.seg-label', surfaceBlock).textContent = t('surface') + (dark ? ' · ' + t('lightOnly') : '');
    }
    syncSurface();
    // The text size of the service pages: the same memory as their A- / A+ buttons
    function sizeBlock() {
      var KEY_SIZE = 'dcsNewLook.size', now = 0; try { now = parseInt(localStorage.getItem(KEY_SIZE), 10); } catch (e) {} if (!now) now = window.innerWidth < 600 ? 16 : 20;
      var sample = h('div', { class: 'card svc-text', style: 'padding:12px 18px;font-size:' + now + 'px' }, [h('p', { class: 'actor' }, ['CHOIR']), h('p', { class: 'dialog', lang: 'en' }, ['Lord, have mercy. Lord, have mercy. Lord, have mercy.'])]);
      var seg = h('div', { class: 'seg', role: 'group', 'aria-label': t('svcSize') });
      [[16, t('sizeSmall')], [20, t('sizeNormal')], [24, t('sizeLarge')], [30, t('sizeXL')]].forEach(function (o) {
        seg.appendChild(h('button', { type: 'button', 'aria-pressed': String(now === o[0]), on: { click: function (e) { try { localStorage.setItem(KEY_SIZE, String(o[0])); } catch (x) {} sample.style.fontSize = o[0] + 'px'; $$('button', seg).forEach(function (b) { b.setAttribute('aria-pressed', String(b === e.currentTarget)); }); } } }, [o[1]]));
      });
      return h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [h('div', { class: 'seg-label', style: 'font:700 14px var(--ui)' }, [t('svcSize')]), seg, sample, h('p', { class: 'note', style: 'margin:0' }, [t('svcSizeNote')])]);
    }
    // Web app: installing it, and the coming services on the device (js/lib/dcs-web-app.js)
    function appBlock() {
      var app = window.dcsWebApp; if (!app) return null; // switched off
      var label = function (text) { return h('div', { class: 'seg-label', style: 'font:700 14px var(--ui)' }, [text]); }, note = function (text) { return h('p', { class: 'note', style: 'margin:0' }, [text]); };
      var install = h('div', { style: 'display:flex;flex-direction:column;gap:6px' });
      function drawInstall() {
        install.innerHTML = ''; install.appendChild(label(t('appInstall')));
        if (app.isInstalled()) install.appendChild(note(t('appInstalled')));
        else if (app.canInstall()) { install.appendChild(h('div', {}, [h('button', { type: 'button', class: 'btn sec', on: { click: function () { app.install(); } } }, [t('appInstallBtn')])])); install.appendChild(note(t('appInstallNote'))); }
        else install.appendChild(note(appPlatform() === 'apple' ? t('appHowApple') : t('appHowOther')));
      }
      drawInstall(); app.onChange(drawInstall);
      if (!app.possible) return h('div', { style: 'display:flex;flex-direction:column;gap:16px' }, [install, h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [label(t('offline')), note(t('offlineNone'))])]);

      var OPTS = [['off', t('keepOff')], ['texts', t('keepTexts')], ['scores', t('keepScores')]], status = h('p', { class: 'note', role: 'status', style: 'margin:0' });
      var seg = h('div', { class: 'seg', role: 'group', 'aria-label': t('offline') }, OPTS.map(function (o) { return h('button', { type: 'button', on: { click: function () { if (app.keeping() !== o[0]) work(app.setKeep(o[0], progress)); } } }, [o[1]]); }));
      var update = h('button', { type: 'button', class: 'btn sec', on: { click: function () { work(app.renew(progress)); } } }, [t('offlineUpdate')]);
      function progress(p) { status.textContent = t('keepWorking') + ' ' + p.done + ' / ' + p.total; }
      function work(job) { draw(); job.then(function (p) { draw(); refresh(p); }, function () { draw(); status.textContent = t('keepFailed'); }); }
      function draw() { $$('button', seg).forEach(function (b, i) { b.setAttribute('aria-pressed', String(OPTS[i][0] === app.keeping())); }); update.disabled = app.isRunning(); update.hidden = app.keeping() === 'off'; }
      function refresh(p) {
        if (app.isRunning()) return;
        app.status().then(function (s) {
          if (app.isRunning()) return;
          if (app.keeping() === 'off') { status.textContent = ''; return; }
          var parts = [s.services + ' ' + t('offlineViews'), s.books + ' ' + t('keepBooks')]; if (app.keeping() === 'scores') parts.push(s.scores + ' ' + t('offlineScores'));
          status.textContent = t('offlineStatus') + ' ' + parts.join(' · ') + '.' + (s.renewed ? ' ' + t('keepRenewed') + ' ' + new Date(s.renewed).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) + '.' : '') + (p && p.full ? ' ' + t('keepFull') : p && p.failed ? ' ' + t('keepSome') : app.keeping() === 'scores' && !s.scores ? ' ' + t('keepNoScores') : '');
        });
      }
      draw(); refresh(); app.onChange(function () { draw(); refresh(); });
      return h('div', { style: 'display:flex;flex-direction:column;gap:16px' }, [install, h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [label(t('offline')), seg, note(t('offlineNote')), h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, [update, status])])]);
    }
    // D75: home parish, Metropolis first then parish (native selects: long lists, keyboard and screen-reader friendly)
    function parishBlock() {
      var epSel = h('select', { class: 'sel', 'aria-label': t('metropolis') }), pSel = h('select', { class: 'sel', 'aria-label': t('parish') }), prev = h('div', { class: 'svc-text card', style: 'padding:10px 16px;display:none' });
      var wrap = h('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [h('div', { class: 'seg-label', style: 'font:700 14px var(--ui)' }, [t('homeParish')]), h('div', { class: 'selgrid' }, [epSel, pSel]), prev, h('p', { class: 'note' }, [t('parishNote')])]);
      parishesJson().then(function (P) {
        var cur = P.parishes.filter(function (x) { return String(x.id) === String(prefs.parish); })[0];
        epSel.appendChild(h('option', { value: '' }, [t('chooseMetropolis')])); Object.keys(P.eparchies).sort(function (a, b) { return P.eparchies[a].localeCompare(P.eparchies[b]); }).forEach(function (k) { epSel.appendChild(h('option', { value: k }, [P.eparchies[k]])); });
        function fillParishes(ep) { pSel.innerHTML = ''; pSel.appendChild(h('option', { value: '' }, [t('noParish')])); P.parishes.filter(function (x) { return x.ep === ep; }).forEach(function (x) { pSel.appendChild(h('option', { value: String(x.id) }, [x.label || x.name])); }); }
        function show(x) { prev.innerHTML = ''; if (!x) { prev.style.display = 'none'; return; } setTimeout(function () { meterMark(prev, 'en'); }, 0); var L = x.en; prev.style.display = 'block'; prev.appendChild(h('p', { class: 'k', style: 'margin:0 0 4px' }, [t('parishApol')])); prev.appendChild(h('p', { class: 'designation' }, [L.title])); prev.appendChild(h('p', { class: 'mode' }, [L.mode + (L.melody ? ' ' + L.melody : '')])); prev.appendChild(h('p', { class: 'hymn' }, [L.text])); }
        if (cur) { epSel.value = cur.ep; fillParishes(cur.ep); pSel.value = String(cur.id); show(cur); } else fillParishes('');
        epSel.addEventListener('change', function () { fillParishes(epSel.value); setPref('parish', ''); show(null); });
        pSel.addEventListener('change', function () { setPref('parish', pSel.value); setPref('parishMetropolis', pSel.value ? epSel.value : ''); show(P.parishes.filter(function (x) { return String(x.id) === pSel.value; })[0]); });
      });
      return wrap;
    }
    // D137: ranked contributor preferences for recordings and, separately, for scores; seeded from the Music Library's contributors in the site's
    // own order of first appearance (booksindex.html), the names as the site lists them; move up / move down on 44 px targets; saved on this device
    var seed = contributorsSeed().catch(function () { return { audio: [], score: [] }; });
    function rankBlock(label, key, kind) {
      var wrap = h('div', { style: 'display:flex;flex-direction:column;gap:6px' }), head = h('div', { class: 'seg-label', style: 'font:700 14px var(--ui)' }, [label]);
      var sum = h('button', { type: 'button', class: 'svch', 'aria-expanded': 'false' }, ['…']), body = h('ol', { class: 'rank', hidden: 'hidden' });
      wrap.appendChild(head); wrap.appendChild(sum); wrap.appendChild(body);
      seed.then(function (S) {
        var names = {}; S[kind].forEach(function (c) { names[c.id] = c.name; });
        var order = (Array.isArray(prefs[key]) ? prefs[key] : []).filter(function (id) { return names[id]; }); S[kind].forEach(function (c) { if (order.indexOf(c.id) < 0) order.push(c.id); });
        function draw() {
          var top = order.slice(0, 3).map(function (id) { return names[id]; }).join(', ');
          sum.innerHTML = ''; sum.appendChild(h('span', {}, [top + (order.length > 3 ? ' …' : '')])); sum.appendChild(h('span', { class: 'grow' })); sum.appendChild(h('span', { 'aria-hidden': 'true' }, [body.hasAttribute('hidden') ? '▸' : '▾']));
          body.innerHTML = '';
          order.forEach(function (id, i) {
            var up = h('button', { type: 'button', class: 'icb', 'aria-label': t('moveUp') + ': ' + names[id], title: t('moveUp'), on: { click: function () { move(i, -1); } } }, ['▲']);
            var dn = h('button', { type: 'button', class: 'icb', 'aria-label': t('moveDown') + ': ' + names[id], title: t('moveDown'), on: { click: function () { move(i, 1); } } }, ['▼']);
            if (i === 0) up.disabled = true; if (i === order.length - 1) dn.disabled = true;
            body.appendChild(h('li', { class: 'rk' }, [h('span', { class: 'rn' }, [String(i + 1)]), h('span', { class: 'rname' }, [names[id]]), up, dn]));
          });
          body.appendChild(h('li', { class: 'rk acts' }, [h('button', { type: 'button', class: 'btn sec', on: { click: function () { order = S[kind].map(function (c) { return c.id; }); setPref(key, []); draw(); } } }, [t('resetOrder')])]));
        }
        function move(i, d) { var j = i + d; if (j < 0 || j >= order.length) return; var x = order[i]; order[i] = order[j]; order[j] = x; setPref(key, order.slice()); draw(); var li = body.children[j]; if (li) { var b = li.querySelectorAll('button')[d < 0 ? 0 : 1]; if (b && !b.disabled) b.focus(); else li.querySelectorAll('button')[d < 0 ? 1 : 0].focus(); } }
        sum.addEventListener('click', function () { var open = body.hasAttribute('hidden'); if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', 'hidden'); sum.setAttribute('aria-expanded', String(open)); draw(); });
        draw();
      });
      return wrap;
    }
    // the way back: to the service I was reading, or to the page I came from
    var last = null; try { last = JSON.parse(localStorage.getItem('dcs-last-service') || 'null'); } catch (e) {}
    var cameFrom = document.referrer && document.referrer.indexOf(location.origin) === 0 && document.referrer.indexOf('settings.html') < 0 ? document.referrer : null;
    main.appendChild(h('div', { style: 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px' }, [
      cameFrom ? h('a', { href: cameFrom, class: 'btn sec' }, ['‹ ' + t('back')]) : null,
      h('h1', { style: 'margin:0;font:700 24px var(--ui);flex-grow:1' }, [t('settingsTitle')]),
      last && last.url ? h('a', { href: last.url, class: 'btn sec' }, [t('backTo') + ' ' + last.title + ' ›']) : null
    ]));
    var card = h('section', { class: 'card', style: 'padding:16px 18px;display:flex;flex-direction:column;gap:16px;max-width:640px' }, [
    ].concat(LATER.roles ? [
      segFor(t('iam'), 'me', [['clergy', t('clergy')], ['chanter', t('chanter')], ['none', t('noEmph')]]),
      h('p', { class: 'note', style: 'margin-top:-8px' }, [t('iamNote')]),
      h('div', { class: 'svc-text card', style: 'padding:12px 16px;font-size:17px;margin-top:-8px' }, [
        h('p', { class: 'actor', 'data-roles': 'pr' }, ['PRIEST']),
        h('p', { class: 'dialog', 'data-roles': 'pr' }, ['Blessed is the kingdom of the Father and the Son and the Holy Spirit, now and ever and to the ages of ages.']),
        h('p', { class: 'dialogwithactor', 'data-roles': 'ch' }, [h('span', { class: 'actorwithdialog' }, ['CHOIR:']), ' ' + ('Amen.')]),
        h('p', { class: 'actor', 'data-roles': 're' }, ['READER']),
        h('p', { class: 'dialog', 'data-roles': 're' }, ['Lord, have mercy. (3)']),
        h('p', { class: 'actor', 'data-roles': 'de' }, ['DEACON']),
        h('p', { class: 'dialog', 'data-roles': 'de' }, ['In peace let us pray to the Lord.'])
      ]),
      EDITION >= 4 ? multiFor(t('ranksLabel'), 'ranks', RANK_OPTS.map(function (r) { return [r[0], t(r[1])]; })) : null, // D227: the Ieratikon's setting, the 4.0 preview only
      EDITION >= 4 ? h('p', { class: 'note', style: 'margin-top:-8px' }, [t('ranksNote')]) : null,
    ] : []).concat([
      segFor(t('textLang'), 'lang', [['el', 'Greek'], ['both', t('both')], ['en', 'English']]),
      !LATER.printLang ? null : segFor(t('printIn'), 'printLang', [['el', 'Greek'], ['both', t('both')], ['en', 'English']]),
    ]).concat(LATER.textSize ? [
      segFor(t('textSize'), 'size', [[0, t('sizeNormal')], [1, t('sizeLarge')], [2, t('sizeXL')]], function () { applyPrefs(); }),
      h('div', { class: 'card svc-text', style: 'padding:12px 18px;font-size:var(--fs)' }, [h('p', { class: 'actor' }, ['CHOIR']), h('p', { class: 'hymn' }, ['Lord, have mercy. Lord, have mercy. Lord, have mercy.'])]),
      h('p', { class: 'note', style: 'margin-top:-8px' }, [t('sizeNote')]),
    ] : []).concat(LATER.meter ? [
      segFor(t('meterLabel'), 'meter', [['off', t('meterOff')], ['on', t('meterOn')]]), // D212
      (function () { // D215: the example shows both languages, as the setting governs both; the texts are the Nativity iambic canon's first heirmos exactly as the
        // pages carry it (heHE.EsoseLaon.text: Greek gr_GR_cog, English en_US_goadedes, without the [GOASD] version tag)
        var g = h('p', { class: 'hymn', lang: 'el' }, ['Ἔσωσε λαόν, θαυματουργῶν Δεσπότης * Ὑγρὸν θαλάσσης, κῦμα χερσώσας πάλαι. * Ἑκὼν δὲ τεχθεὶς ἐκ Κόρης, τρίβον βατὴν * Πόλου τίθησιν ἡμῖν· ὃν κατ οὐσίαν * Ἴσόν τε Πατρί, καὶ βροτοῖς δοξάζομεν.']), e = h('p', { class: 'hymn', lang: 'en' }, ['Working signs of old, the Master saved the people * In the wilderness, by turning the sea into dry land. * Today, being willingly born of a Virgin, * He lays a path to heaven for us, who therefore * Praise Him, equal in essence to the Father and to humanity.']);
        meterMark(g, 'gr'); meterMark(e, 'en');
        return h('div', { class: 'card svc-text meter-ex', style: 'padding:12px 18px;font-size:var(--fs)' }, [h('p', { class: 'k', style: 'margin:0 0 4px' }, [t('meterEx')]), g, e]); })(),
      h('p', { class: 'note', style: 'margin-top:-8px' }, [t('meterNote')]),
    ] : []).concat([
      LATER.parish ? parishBlock() : null,
      h('div', { class: 'seg-label', style: 'font:700 15px var(--ui);margin-top:4px;color:var(--red)' }, [t('musicTutor')]),
      rankBlock(t('recPref'), 'recPref', 'audio'),
      rankBlock(t('scorePref'), 'scorePref', 'score'),
      h('p', { class: 'note', style: 'margin-top:-8px' }, [t('prefNote')]),
      !LATER.ordinary ? null : segFor(t('ordinary'), 'ordinary', [['include', t('include')], ['omit', t('omit')]]),
      LATER.ordinary ? h('p', { class: 'note', style: 'margin-top:-8px' }, [t('ordinaryNote')]) : null,
      segFor(t('showServices'), 'services', [['default', t('showDefault')], ['all', t('showAll')]]),
      h('p', { class: 'note', style: 'margin-top:-8px' }, [t('showNote')]),
      segFor(t('appearance'), 'theme', [['light', t('light')], ['dark', t('dark')], ['auto', t('match')]], syncSurface),
      // D150, D165: a Greek font and an English font, each offered as serif and sans faces; the sample below follows them at once
    ]).concat(LATER.fonts ? [
      h('div', { class: 'seg-label', style: 'font:700 15px var(--ui);margin-top:4px;color:var(--red)' }, [t('fontsHead')]),
      fontRow(t('fontEl'), 'fontEl', [[t('serifShort'), [['gentium', 'Gentium Plus'], ['didot', 'GFS Didot']]], [t('sansShort'), [['arimo', 'Arimo · ' + t('currentSite')]]]]),
      fontRow(t('fontEn'), 'fontEn', [[t('serifShort'), [['literata', 'Literata'], ['sourceserif', 'Source Serif 4']]], [t('sansShort'), [['inter', 'Inter'], ['atkinson', 'Atkinson Hyperlegible Next']]]]),
      h('div', { class: 'card svc-text', style: 'padding:12px 18px;font-size:var(--fs)' }, [h('p', { class: 'designation' }, ['Ἦχος δʹ. Ταχὺ προκατάλαβε.']), h('p', { class: 'hymn', lang: 'el' }, ['Χαρὰν προμνηστεύεται, σήμερον Ἄννα ἡμῖν, τῆς λύπης ἀντίθετον, καρπὸν βλαστήσασα, τὴν μόνην Ἀειπάρθενον.']), h('p', { class: 'hymn', lang: 'en' }, ['Today righteous Anna solicits joy for us all, the opposite of pain and sorrow, having brought forth her fruit, the only ever-virgin Maid.'])]),
    ] : []).concat([
      sizeBlock(),
      LATER.surface ? surfaceBlock : null,
      LATER.offline && window.dcsWebApp ? h('div', { class: 'seg-label', id: 'app', style: 'font:700 15px var(--ui);margin-top:4px;color:var(--red)' }, [t('appHead')]) : null,
      LATER.offline ? appBlock() : null,
      h('div', { class: 'seg-label', style: 'font:700 15px var(--ui);margin-top:4px;color:var(--red)' }, [t('printHead')]),
      segFor(t('paperFor'), 'paper', [['letter', t('paperLetter')], ['lbook', t('paperLbook')], ['lgbook', t('paperLgbook')]]),
      h('p', { class: 'note', style: 'margin-top:-8px' }, [t('paperNote')]),
      segFor(t('printFonts'), 'printFonts', [['dcs', t('printFontsDcs')], ['own', t('printFontsOwn')]]),
      segFor(t('albumLang'), 'album', [['en', t('albumEn')], ['el', t('albumEl')]]),
      LATER.fonts ? h('p', { class: 'note', id: 'fnote1', tabindex: '-1' }, ['* ' + t('fnote1')]) : null,
      LATER.fonts ? h('p', { class: 'note', id: 'fnote2', tabindex: '-1', style: 'margin-top:-8px' }, ['** ' + t('fnote2')]) : null,
      h('p', { class: 'note' }, ['Saved on this device.'])
    ]));
    main.appendChild(card); main.appendChild(shapeCard()); footer(); // D227
  }

  // ---------- shared by the reading view and the Music Tutor ----------
  // model melodies: the default persons of the classic site's generateDynamicLinks (alwb_4sb.js PERSON_MAP)
  var PERSON = { en: { audio: 'dedes', w: 'dedes', b: 'theodoridis' }, gr: { audio: 'dedes', w: 'dedes', b: 'theodoridis' } };
  // The Matins Ordinary (the fixed opening) is not in the generated page: the DCS fetches h/b/sb/mat/gr-en/index.html and swaps the rows between
  // the brc_/erc_ boundaries of five sections into the page (alwb.js fetchMatinsHTML → executeContentSwap). Applies to ma, ma1, ma3–ma7, ma9
  // (not ma2, ma8); the “Matins Ordinary” preference can omit it. The reading view and the Tutor insert it the same way.
  var ORD_KEYS = ['section1_paschal', 'section1_ascension', 'section1_normal', 'section2_prayers', 'section3_psalms_litany'];
  function rowsBetween(root, key) { var b = root.querySelector('.brc_ma_matins_ordinary_' + key), e = root.querySelector('.erc_ma_matins_ordinary_' + key); if (!b || !e) return null; var tb = b.closest('tr'), te = e.closest('tr'); if (!tb || !te) return null; var out = []; for (var r = tb.nextElementSibling; r && r !== te; r = r.nextElementSibling) out.push(r); return { start: tb, end: te, rows: out }; }
  function wantsOrdinary(code) { return /^ma([013-79])?$/.test(code) && prefs.ordinary !== 'omit'; }
  function insertOrdinaryInto(root, code, pre) {
    if (!wantsOrdinary(code)) return Promise.resolve();
    return (pre || ordinaryHtml()).then(function (src) {
      if (!src) return; var doc = new DOMParser().parseFromString(src, 'text/html');
      ORD_KEYS.forEach(function (k) { var from = rowsBetween(doc, k), to = rowsBetween(root, k); if (!from || !to) return; to.rows.forEach(function (r) { r.remove(); }); var at = to.start; from.rows.forEach(function (r) { var c = document.importNode(r, true); at.parentNode.insertBefore(c, at.nextSibling); at = c; }); });
    }).catch(function () {});
  }
  // ---------- Music Tutor (file 21; D135–D140): the service's hymns with their recordings and scores as a practice list, the list being the playlist ----------
  // Reads the same generated page as the reading view (serviceHtml, with the Matins Ordinary as the reading view inserts it) and lists every block
  // that carries music (D136) in page order under the page's own part headings. Nothing is invented: hymn names, modes and the model-hymn line come
  // from the page's own designation and mode lines (D139); the model's files follow the classic site's rule (melodyLinks) and are checked before
  // they are offered. DRAFT for review; to be reviewed and tested by IT before production use.
  var ICO_NOTE = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
  var ICO_PLAY = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg>';
  var ICO_PAUSE = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  var ICO_PREV = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM19 5v14l-10-7z"/></svg>';
  var ICO_NEXT = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM5 5v14l10-7z"/></svg>';
  var ICO_BACK10 = '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 5V1l-5 5 5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6h-2c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/><text x="12" y="15.4" text-anchor="middle" font-size="6.2" font-weight="700" font-family="Source Sans 3,system-ui,sans-serif">10</text></svg>';
  var ICO_FWD10 = '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M18 13c0 3.31-2.69 6-6 6s-6-2.69-6-6 2.69-6 6-6v4l5-5-5-5v4c-4.42 0-8 3.58-8 8s3.58 8 8 8 8-3.58 8-8h-2z"/><text x="12" y="15.4" text-anchor="middle" font-size="6.2" font-weight="700" font-family="Source Sans 3,system-ui,sans-serif">10</text></svg>';
  var ICO_LOOP = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>';
  var MODE_SITE = { en: ['', 'Mode 1', 'Mode 2', 'Mode 3', 'Mode 4', 'Mode pl. 1', 'Mode pl. 2', 'Grave Mode', 'Mode pl. 4'], gr: ['', 'Ἦχος αʹ', 'Ἦχος βʹ', 'Ἦχος γʹ', 'Ἦχος δʹ', 'Ἦχος πλ. αʹ', 'Ἦχος πλ. βʹ', 'Ἦχος βαρύς', 'Ἦχος πλ. δʹ'] }; // the site's own designations (D139); used only for a mode the page's own mode lines never name
  var PERSON_LABEL = { dedes: 'SDedes', theodoridis: 'GTheodoridis' }; // the contributor names as the pages print them, for the model files' default persons
  // the model melodies (automela, heirmoi): the classic site's generateDynamicLinks rule (alwb_4sb.js), shared by the reading view's wireMelodies and the Tutor
  function melodyLinks(key, lg) {
    var parts = key.split('|'), pre = parts[0].split('.'), book = pre[0], seg = pre[1], mode = (pre[2] || 'm0').split('_')[0];
    var file = parts[parts.length - 1]; file = file.slice(0, file.lastIndexOf('.') > -1 ? file.lastIndexOf('.') : file.length).replace(/^heAU\./, '');
    var base = book + '/' + seg + '/' + mode + '/';
    return { mode: mode, file: file, base: base,
      w: '/media/scores/' + PERSON[lg].w + '/' + lg + '/' + base + 'w/' + file + '.pdf', wWho: PERSON_LABEL[PERSON[lg].w] || PERSON[lg].w,
      b: '/media/scores/' + PERSON[lg].b + '/' + lg + '/' + base + 'b/' + file + '.pdf', bWho: PERSON_LABEL[PERSON[lg].b] || PERSON[lg].b,
      audio: '/media/recordings/' + PERSON[lg].audio + '/' + lg + '/' + base + file + '.mp3', audioWho: PERSON_LABEL[PERSON[lg].audio] || PERSON[lg].audio };
  }
  function viewerUrl(path) { return VIEWER + path; }
  // Contributors (D137): the pages name a version's people in their own way ("SDedes/", "Mode 2 | GTheodoridis/", "Σακελλαρίδης | SApostolou/"); the
  // ranked preference matches on the names once the mode and melody-variant words are set aside, spacing and case ignored ("R Barrett" = "RBarrett").
  var VARIANT = /^(mode\b|grave\b|ἦχος|concise|stich|sticheraric|long\b|short\b|heirmologic|asmatic|all modes|psalm|ps\.? ?\d|polyeleos|from (ni|ga|zo)|ni ?=|ga ?=|canon of|receive me|pascha canon|trisimos|μεγάλη|byzantine$|staff$|great doxology|hard chromatic|soft chromatic|incomplete|ode [0-9ivx]+|idiomelon|complete( -)?$|sample( -)?$|two\|?choirs|\*$|\(.*\)$|automelon$)/i;
  function whoParts(label) { return String(label || '').replace(/\/$/, '').split(/\s*\|\s*|\s+-\s+|\s*\/\s*/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function whoName(label) { var p = whoParts(label).filter(function (x) { return !VARIANT.test(x); }); return p.join(' | '); }
  function whoShown(label) { return whoName(label) || whoParts(label).join(' | ') || String(label || '').trim(); }
  function whoId(label) { return whoName(label).replace(/\s+/g, '').toLowerCase(); }
  function rankOf(kind, label) { var arr = (kind === 'audio' ? prefs.recPref : prefs.scorePref) || [], i = arr.indexOf(whoId(label)); return i < 0 ? 1e6 : i; }
  function ranked(list, kind) { return list.map(function (l, i) { return { l: l, i: i, r: rankOf(kind, l.who) }; }).sort(function (a, b) { return a.r - b.r || a.i - b.i; }).map(function (x) { return x.l; }); }
  // the contributors the Music Library knows (booksindex.html), in the site's own order of first appearance, for recordings and for scores separately
  function contributorsSeed() {
    return musicLists().then(function (M) {
      var out = { audio: [], score: [] }, seen = { audio: {}, score: {} };
      ['en', 'gr'].forEach(function (L) { (M[L] || []).forEach(function (bk) { (bk.divs || []).forEach(function (d) { var svcs = (d.s || []).slice(); (d.days || []).forEach(function (dd) { svcs = svcs.concat(dd.s || []); }); svcs.forEach(function (sv) { (sv.h || []).forEach(function (hy) { (hy.l || []).forEach(function (l) { var kind = /Audio/.test(l.t) ? 'audio' : 'score', id = whoId(l.c), nm = whoName(l.c); if (!id) return; if (!seen[kind][id]) { seen[kind][id] = { id: id, name: nm, n: 0 }; out[kind].push(seen[kind][id]); } seen[kind][id].n++; }); }); }); }); }); });
      // the site's own weight: the contributors with the most versions in the Library first (ties by first appearance)
      // D156: the requester's default order at the head of both lists; the rest by the site's own weight
      var PIN = ['gtheodoridis', 'sdedes', 'sdedes(oldversion)', 'sdorrance'];
      ['audio', 'score'].forEach(function (k) { out[k] = out[k].map(function (c, i) { c.i = i; return c; }).sort(function (a, b) { var pa = PIN.indexOf(a.id), pb = PIN.indexOf(b.id); if (pa < 0) pa = 99; if (pb < 0) pb = 99; return pa - pb || b.n - a.n || a.i - b.i; }); });
      return out;
    });
  }
  // whether a file exists on the media host: online a HEAD request on the same origin (D139: missing model files are dropped); on a local copy the
  // media host is another origin, so a recording is probed through an audio element (its metadata) and a score cannot be checked (null = unknown)
  var headCache = {}, probeQueue = [], probing = 0;
  function exists(path) {
    var url = MEDIA + path; if (headCache[url]) return headCache[url];
    var same = url.indexOf(location.origin + '/') === 0;
    headCache[url] = same ? fetch(url, { method: 'HEAD' }).then(function (r) { return r.ok; }).catch(function () { return false; })
      : /\.mp3$/i.test(url) ? new Promise(function (res) { probeQueue.push(function (done) { var a = new Audio(), fin = false; function end(v) { if (fin) return; fin = true; res(v); done(); try { a.removeAttribute('src'); a.load(); } catch (e) {} } a.preload = 'metadata'; a.addEventListener('loadedmetadata', function () { end(true); }); a.addEventListener('error', function () { end(false); }); setTimeout(function () { end(null); }, 12000); a.src = url; }); pumpProbes(); })
      : Promise.resolve(null);
    return headCache[url];
  }
  function pumpProbes() { while (probing < 4 && probeQueue.length) { probing++; probeQueue.shift()(function () { probing--; pumpProbes(); }); } }
  // the hymn list: one entry per table row that carries a media group, with the Greek (left cell) and English (right cell) sides read separately
  function tutorHymns(root, code) {
    var fam = indexFamily(code), idx = {}; (fam ? INDEX[fam] : []).forEach(function (it) { idx[it[0]] = it; });
    var modeText = { en: {}, gr: {} }, state = { en: fresh(), gr: fresh() }, items = [], secs = { en: [], gr: [] };
    function fresh() { return { sec: '', secKey: '', head: '', mode: '', modeN: 0, mel: null, melGr: '', actor: '', bk: false }; }
    function isSection(txt) { return txt.length >= 4 && !/^_+$/.test(txt) && /[A-ZΑ-Ω]/.test(txt) && txt === txt.toUpperCase(); }
    function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
    function section(L, S) { if (!S.sec) return; var last = secs[L][secs[L].length - 1]; if (!last || last.key !== S.secKey) secs[L].push({ key: S.secKey, name: S.sec, n: 0 }); }
    function links(g) {
      var out = { byz: [], west: [], audio: [] };
      $$('a[data-jqm-dropdown]', g).forEach(function (a) {
        var i = a.querySelector('i'); var kind = i && /byznote/.test(i.className) ? 'byz' : (i && /volume/.test(i.className) ? 'audio' : 'west');
        var dd = $(a.getAttribute('data-jqm-dropdown'), g) || a.nextElementSibling; if (!dd) return;
        $$('li a', dd).forEach(function (l) { var href = l.getAttribute('href') || ''; if (!href) return; var file = /[?&]file=([^&]+)/.exec(href); out[kind].push({ href: href, path: file ? decodeURIComponent(file[1]) : href.replace(MEDIA, ''), who: clean((l.querySelector('.mediaMenuItemPeople') || {}).textContent || '').replace(/\/$/, ''), id: clean((l.querySelector('.mediaMenuItemId') || {}).textContent || ''), kind: kind }); });
      });
      return out;
    }
    var rows = $$('tr', root).filter(function (tr) { return !tr.querySelector('tr'); });
    rows.forEach(function (tr, ri) {
      var found = { gr: [], en: [] };
      ['gr', 'en'].forEach(function (L) {
        var td = tr.querySelector(L === 'gr' ? 'td.leftCell' : 'td.rightCell'); if (!td) return; var S = state[L];
        $$('p, div.media-group', td).forEach(function (el) {
          if (el.classList.contains('media-group')) {
            if (el.parentElement && el.parentElement.closest('.media-group')) return;
            section(L, S); var sec = secs[L][secs[L].length - 1]; if (sec) sec.n++;
            found[L].push({ has: true, sec: sec ? sec.name : '', secKey: sec ? sec.key : '', head: S.head, actor: S.actor, mode: S.mode, modeN: S.modeN, mel: S.mel, melGr: S.melGr, first: '', links: links(el), el: el, model: null });
            return;
          }
          if (el.closest('.media-group')) return;
          var cls = el.className || '', m = /\bbkmrk(\d+)\b/.exec(cls);
          if (m) { var n = +m[1], it = idx[n]; if (it) { state.gr.sec = it[2]; state.en.sec = kat(it[1]); state.gr.secKey = state.en.secKey = 'b' + n; state.gr.bk = state.en.bk = true; } return; }
          var txt = clean(el.textContent);
          if (/\bmixed\b/.test(cls)) { if (!txt) return; if (isSection(txt) && !S.bk) { S.sec = txt; S.secKey = 'h' + ri; S.head = ''; S.mode = ''; S.modeN = 0; S.mel = null; S.melGr = ''; } else { S.head = txt; S.mode = ''; S.modeN = 0; S.mel = null; S.melGr = ''; } return; }
          if (/\bdesignation\b/.test(cls)) { if (txt) { S.head = txt; S.mode = ''; S.modeN = 0; S.mel = null; S.melGr = ''; } return; }
          if (/\bmode\b/.test(cls)) { var ms = el.querySelector('[data-key*="|misc.Mode"]'); S.mode = ms ? clean(ms.textContent).replace(/\.$/, '') : clean(txt.split('.')[0]); var mk = ms && /misc\.Mode(\d)/.exec(ms.getAttribute('data-key')); S.modeN = mk ? +mk[1] : 0; if (mk) modeText[L][+mk[1]] = S.mode; var mel = el.querySelector('span.melody [data-key]'); S.mel = mel && !mel.classList.contains('dummy') && clean(mel.textContent) ? { key: mel.getAttribute('data-key'), name: clean(mel.textContent).replace(/\.$/, '') } : null; S.melGr = ''; return; }
          if (/\bgreekmelody\b/.test(cls)) { if (txt) S.melGr = txt.replace(/\.$/, ''); return; }
          if (/\bactor\b/.test(cls)) { S.actor = txt; S.head = ''; return; }
        });
      });
      // the Greek and English groups of one row are the same hymn, paired by position (a cell may hold two: a verse and the hymn);
      // a side without a group still names the hymn in its language (its heading, mode and model) and carries no links of its own
      var n = Math.max(found.gr.length, found.en.length);
      function shadow(L) { var td = tr.querySelector(L === 'gr' ? 'td.leftCell' : 'td.rightCell'), S = state[L]; if (!td) return null; section(L, S); var sec = secs[L][secs[L].length - 1]; return { has: false, sec: sec ? sec.name : '', secKey: sec ? sec.key : '', head: S.head, actor: S.actor, mode: S.mode, modeN: S.modeN, mel: S.mel, melGr: S.melGr, first: '', links: { byz: [], west: [], audio: [] }, el: td.firstElementChild, model: null }; }
      for (var k = 0; k < n; k++) items.push({ id: 'h' + items.length, gr: found.gr[k] || (n === 1 ? shadow('gr') : null), en: found.en[k] || (n === 1 ? shadow('en') : null) });
    });
    // the first words of what is sung: the first text paragraph after the group, in the same cell or the following rows of that side
    var TEXT = /\b(hymn|chant|verse|dialog|dialogwithactor|heirmos|hymnlinefirst|reading|prayer|dialogzero)\b/, STOP = /\b(designation|mixed|actor|actorinaudible|bkmrk\d+)\b/;
    function firstText(side, L) {
      var el = side.el, p = side.has ? el.nextElementSibling : el, td = el.closest('td'), tr = td && td.closest('tr'), guard = 0, lenient = !side.has;
      function scan(node) { while (node) { if (node.classList && node.classList.contains('media-group')) return 'stop'; if (node.tagName === 'P') { var c = node.className || ''; if (STOP.test(c) && !lenient) return 'stop'; if (TEXT.test(c)) return clean(node.textContent); } node = node.nextElementSibling; } return null; }
      var r = scan(p); if (r && r !== 'stop') return r; if (r === 'stop') return '';
      var next = tr && tr.nextElementSibling;
      while (next && guard++ < 6) { var cell = next.querySelector(L === 'gr' ? 'td.leftCell' : 'td.rightCell'); if (cell) { var f = cell.querySelector('p, .media-group'); r = scan(f); if (r && r !== 'stop') return r; if (r === 'stop') return ''; } next = next.nextElementSibling; }
      return '';
    }
    items.forEach(function (it) {
      ['gr', 'en'].forEach(function (L) {
        var s = it[L]; if (!s) return; s.first = s.el ? firstText(s, L) : '';
        if (s.mel && s.mel.key) { var ml = melodyLinks(s.mel.key, L), mn = /^m(\d)$/.exec(ml.mode); s.model = ml; s.mel.mode = mn ? (modeText[L][+mn[1]] || MODE_SITE[L][+mn[1]] || '') : ''; }
        s.el = null;
      });
    });
    return { items: items, secs: secs, idx: idx };
  }
  function pageTutor() {
    var iso = param('date', DEMO_TODAY), code = param('svc', 'ma');
    header('', livePage(iso, code)); // D255
    var main = $('main.page'); main.className = ''; main.style.cssText = 'display:flex;flex-direction:column;flex-grow:1';
    var wrap = h('div', { class: 'tutor-wrap' }), col = h('div', { class: 'tutor', id: 'main' }), score = h('aside', { class: 'score', 'aria-label': t('score') });
    var svcName = NAMES[code] || code;
    var live = h('div', { class: 'sr-only', 'aria-live': 'polite', 'aria-atomic': 'true' }); document.body.appendChild(live);
    // the score pane, as in the reading view: full screen or a fixed full-viewport pane where the browser has no element full screen
    function inFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement) || document.documentElement.classList.contains('score-full'); }
    function exitFull() { document.documentElement.classList.remove('score-full'); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen(); }
    var ICO_FULL = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    var ICO_SPLIT = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
    var ICO_X = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    var fullBtn = h('button', { type: 'button', class: 'icb', 'aria-pressed': 'false', 'aria-label': t('scoreFull'), title: t('scoreFull'), html: ICO_FULL, on: { click: function () { if (inFull()) exitFull(); else if (score.requestFullscreen) score.requestFullscreen(); else if (score.webkitRequestFullscreen) score.webkitRequestFullscreen(); else { document.documentElement.classList.toggle('score-full'); syncFull(); } } } });
    var closeBtn = h('button', { type: 'button', class: 'icb', 'aria-label': t('scoreClose'), title: t('scoreClose'), html: ICO_X, on: { click: closeScore } });
    function closeScore() { if (inFull()) exitFull(); document.documentElement.classList.remove('score-open'); $('#scoreFrame').src = 'about:blank'; }
    function syncFull() { var f = inFull(); fullBtn.innerHTML = f ? ICO_SPLIT : ICO_FULL; fullBtn.setAttribute('aria-label', f ? t('scoreSplit') : t('scoreFull')); fullBtn.setAttribute('title', f ? t('scoreSplit') : t('scoreFull')); fullBtn.setAttribute('aria-pressed', String(f)); }
    document.addEventListener('fullscreenchange', syncFull); document.addEventListener('webkitfullscreenchange', syncFull);
    score.appendChild(h('div', { class: 'sh' }, [h('b', { id: 'scoreTitle' }, [t('score')]), fullBtn, closeBtn])); score.appendChild(h('iframe', { id: 'scoreFrame', title: t('score'), src: 'about:blank' }));
    function openScore(link, title) { $('#scoreTitle').textContent = title; $('#scoreFrame').src = link.href || viewerUrl(link.path); document.documentElement.classList.add('score-open'); keepOn(); }
    wrap.appendChild(col); wrap.appendChild(score); main.appendChild(wrap);
    // ---- the head: back to the day, the title, the invitation (D140), the Sunday Orthros album on Sundays (D140) ----
    var head = h('div', { class: 'thead' }, [
      h('a', { href: 'day.html?date=' + iso, class: 'back', 'aria-label': t('backTo2') + ' ' + longDate(iso) }, [h('span', { class: 'chev', 'aria-hidden': 'true' }, ['‹']), h('span', { class: 'txt' }, [longDate(iso) + ' ' + iso.slice(0, 4)])]),
      h('div', { class: 'tt' }, [h('span', { class: 'k' }, [t('musicTutor')]), h('div', { class: 'trow1' }, [h('h1', { id: 'tutorTitle' }, [svcName]), shareBtn(function () { return t('musicTutor') + ' · ' + svcName + ' · ' + longDate(iso); }, function () { return location.origin + location.pathname + '?date=' + iso + '&svc=' + code; })])])
    ]);
    col.appendChild(head);
    col.appendChild(h('p', { class: 'sbm', lang: 'en' }, [h('span', { class: 'ic', 'aria-hidden': 'true', html: ICO_NOTE }), h('span', { class: 'txt' }, [t('sbmInvite') + ' ', h('a', { href: 'https://sbm.goarch.org', target: '_blank', rel: 'noopener' }, [t('sbmLink')]), '.'])]));
    var sundayBox = h('div', { class: 'card tsunday', hidden: 'hidden' }); col.appendChild(sundayBox);
    // ---- the bar: language, Play all, the two "hide" toggles, the count ----
    var lang = prefs.tutorLang || prefs.lang || 'both'; if (['el', 'both', 'en'].indexOf(lang) < 0) lang = 'both';
    var hide = { audio: false, scores: false };
    var seg = h('div', { class: 'seg lang compact', role: 'group', 'aria-label': t('language') });
    [['el', 'Greek', 'ΕΛ', t('langGreek')], ['both', t('both'), 'ΕΛ+EN', t('langBoth')], ['en', 'English', 'EN', t('langEnglish')]].forEach(function (o) {
      var b = h('button', { type: 'button', 'aria-pressed': String(lang === o[0]), 'aria-label': o[3], title: o[3], 'data-lang': o[0], on: { click: function () { lang = o[0]; setPref('tutorLang', lang); $$('button', seg).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-lang') === lang)); }); render(); } } }, [h('span', { class: 'long' }, [o[1]]), h('span', { class: 'short', 'aria-hidden': 'true' }, [o[2]])]);
      seg.appendChild(b);
    });
    var playAllBtn = h('button', { type: 'button', class: 'btn sec playall', html: ICO_PLAY + '<span>' + esc(t('playAll')) + '</span>', on: { click: function (e) { e.stopPropagation(); playAll(); } } });
    var hideAudio = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', on: { click: function () { hide.audio = !hide.audio; hideAudio.setAttribute('aria-pressed', String(hide.audio)); render(); } } }, [t('audio')]);
    var hideScores = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', on: { click: function () { hide.scores = !hide.scores; hideScores.setAttribute('aria-pressed', String(hide.scores)); render(); } } }, [t('scores')]);
    var count = h('p', { class: 'note tcount', 'aria-live': 'polite' }, [t('readingDay')]);
    var bar = h('div', { class: 'tbar' }, [seg, playAllBtn, h('div', { class: 'thide', role: 'group', 'aria-label': t('hideWithout') }, [h('span', { class: 'lbl' }, [t('hideWithout')]), hideAudio, hideScores])]);
    col.appendChild(bar); col.appendChild(count);
    var list = h('div', { class: 'tlist' }); col.appendChild(list);
    var menuHost = null; function closeMenu() { if (menuHost) { menuHost.remove(); menuHost = null; } }
    document.addEventListener('click', function (e) { if (menuHost && !menuHost.contains(e.target)) closeMenu(); });
    // ---- the player: the list is the queue (D140) ----
    var au = h('audio', { id: 'tutorAudio', preload: 'none' }); try { au.preservesPitch = true; au.webkitPreservesPitch = true; au.mozPreservesPitch = true; } catch (e) {}
    var P = { q: [], i: -1, loop: false, slow: false, lang: null, skipped: 0, pendingSeek: 0 };
    window.__tutorP = P; // test hook for the harnesses (file 21): the queue and the position
    var pTitle = h('b', { class: 'ptitle' }, ['']), pSub = h('span', { class: 'psub' }, ['']), pSkip = h('span', { class: 'pskip' }, ['']);
    var prog = h('input', { type: 'range', class: 'tprog', min: '0', max: '1000', value: '0', 'aria-label': t('position'), on: { input: function () { if (au.duration) au.currentTime = au.duration * (+prog.value / 1000); } } });
    var tCur = h('span', { class: 'tm' }, ['0:00']), tDur = h('span', { class: 'tm' }, ['0:00']);
    var bPlay = h('button', { type: 'button', class: 'pb big', 'aria-label': t('play'), title: t('play'), html: ICO_PLAY, on: { click: toggle } });
    var bPrev = h('button', { type: 'button', class: 'pb', 'aria-label': t('prevHymn'), title: t('prevHymn'), html: ICO_PREV, on: { click: prev } });
    var bNext = h('button', { type: 'button', class: 'pb', 'aria-label': t('nextHymn'), title: t('nextHymn'), html: ICO_NEXT, on: { click: next } });
    var bBack = h('button', { type: 'button', class: 'pb', 'aria-label': t('back10'), title: t('back10'), html: ICO_BACK10, on: { click: function () { seek(-10); } } });
    var bFwd = h('button', { type: 'button', class: 'pb', 'aria-label': t('fwd10'), title: t('fwd10'), html: ICO_FWD10, on: { click: function () { seek(10); } } });
    var bLoop = h('button', { type: 'button', class: 'pb tog', 'aria-pressed': 'false', 'aria-label': t('loopHymn'), title: t('loopHymn'), html: ICO_LOOP, on: { click: function () { P.loop = !P.loop; au.loop = P.loop; bLoop.setAttribute('aria-pressed', String(P.loop)); } } });
    var bSlow = h('button', { type: 'button', class: 'pb tog txt', 'aria-pressed': 'false', 'aria-label': t('slower'), title: t('slower'), on: { click: function () { P.slow = !P.slow; au.playbackRate = P.slow ? 0.75 : 1; try { au.preservesPitch = true; au.webkitPreservesPitch = true; } catch (e) {} bSlow.setAttribute('aria-pressed', String(P.slow)); } } }, ['0.75×']);
    var bClose = h('button', { type: 'button', class: 'pb', 'aria-label': t('closeAudio'), title: t('closeAudio'), html: ICO_X, on: { click: closePlayer } });
    var player = h('div', { class: 'tplayer', role: 'region', 'aria-label': t('audio') }, [
      h('div', { class: 'prow1' }, [h('div', { class: 'pmeta' }, [pTitle, pSub]), bClose]),
      h('div', { class: 'prow2' }, [tCur, prog, tDur]),
      h('div', { class: 'prow3' }, [bLoop, bPrev, bBack, bPlay, bFwd, bNext, bSlow]),
      h('p', { class: 'note pnote' }, [t('audioNote')])
    ]);
    document.body.appendChild(player); document.body.appendChild(au);
    function fmt(s) { if (!isFinite(s)) return '–:––'; s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
    function playerHeight() { var r = player.getBoundingClientRect(); document.documentElement.style.setProperty('--player-h', Math.round(r.height) + 'px'); }
    au.addEventListener('timeupdate', function () { if (au.duration) { prog.value = String(Math.round(au.currentTime / au.duration * 1000)); tCur.textContent = fmt(au.currentTime); } if (Math.floor(au.currentTime) % 5 === 0) remember(); });
    au.addEventListener('loadedmetadata', function () { tDur.textContent = fmt(au.duration); if (P.pendingSeek) { try { au.currentTime = P.pendingSeek; } catch (e) {} P.pendingSeek = 0; } });
    au.addEventListener('durationchange', function () { tDur.textContent = fmt(au.duration); });
    au.addEventListener('play', function () { bPlay.innerHTML = ICO_PAUSE; bPlay.setAttribute('aria-label', t('pause')); bPlay.title = t('pause'); keepOn(); markPlaying(true); try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing'; } catch (e) {} });
    au.addEventListener('pause', function () { bPlay.innerHTML = ICO_PLAY; bPlay.setAttribute('aria-label', t('play')); bPlay.title = t('play'); letGo(); remember(); markPlaying(false); try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused'; } catch (e) {} });
    au.addEventListener('ended', function () { if (!P.loop) next(true); });
    au.addEventListener('error', function () { var e = P.q[P.i]; if (!e) return; e.bad = true; P.skipped++; e.item['bad' + e.L] = true; paintRow(e.item); showSkipped(); next(true); });
    function entry() { return P.q[P.i] || null; }
    function toggle() { if (!entry()) { playAll(); return; } if (au.paused) au.play().catch(function () {}); else au.pause(); }
    function seek(d) { if (!au.duration) return; au.currentTime = Math.min(au.duration, Math.max(0, au.currentTime + d)); }
    function prev() { if (!entry()) return; if (au.currentTime > 3) { au.currentTime = 0; return; } var k = P.i - 1; while (k >= 0 && (!P.q[k].src || P.q[k].bad)) k--; if (k >= 0) playAt(k, true); else au.currentTime = 0; }
    function next(auto) { var k = P.i + 1; while (k < P.q.length && (!P.q[k].src || P.q[k].bad)) k++; if (k < P.q.length) playAt(k, true); else if (auto) { au.pause(); announce(t('endOfList')); } }
    function playAt(k, go) {
      var e = P.q[k]; if (!e || !e.src) return; var was = P.i; P.i = k;
      if (au.getAttribute('src') !== e.src) { au.src = e.src; au.load(); }
      au.playbackRate = P.slow ? 0.75 : 1; au.loop = P.loop;
      pTitle.textContent = e.title; pSub.textContent = (e.part ? e.part + ' · ' : '') + e.who + (e.model ? ' · ' + t('modelRec') : '');
      document.documentElement.classList.add('tplayer-open'); playerHeight();
      $$('.trow[aria-current]', list).forEach(function (r) { r.removeAttribute('aria-current'); }); var row = $('#' + e.item.id, list); if (row) { row.setAttribute('aria-current', 'true'); if (was !== k && go) row.scrollIntoView({ block: 'nearest' }); }
      session(e); announce(t('nowPlaying') + ': ' + e.title + (e.part ? ', ' + e.part : '') + ', ' + e.who);
      if (go) au.play().catch(function () {});
      showSkipped();
    }
    function markPlaying(on) { var e = entry(); $$('.trow.playing', list).forEach(function (r) { r.classList.remove('playing'); }); if (on && e) { var row = $('#' + e.item.id, list); if (row) row.classList.add('playing'); } }
    function closePlayer() { au.pause(); document.documentElement.classList.remove('tplayer-open'); $$('.trow[aria-current]', list).forEach(function (r) { r.removeAttribute('aria-current'); }); }
    function showSkipped() { } // D153: the skipped count is no longer shown (it is kept in P.skipped for the harness)
    function announce(s) { live.textContent = ''; setTimeout(function () { live.textContent = s; }, 50); }
    function session(e) { if (!('mediaSession' in navigator)) return; try { navigator.mediaSession.metadata = new MediaMetadata({ title: e.title, artist: e.who, album: svcName + ' · ' + longDate(iso) }); } catch (x) {} }
    if ('mediaSession' in navigator) { var ms = navigator.mediaSession; [['play', function () { au.play().catch(function () {}); }], ['pause', function () { au.pause(); }], ['previoustrack', prev], ['nexttrack', function () { next(false); }], ['seekbackward', function () { seek(-10); }], ['seekforward', function () { seek(10); }], ['seekto', function (d) { if (d && typeof d.seekTime === 'number' && au.duration) au.currentTime = d.seekTime; }]].forEach(function (p) { try { ms.setActionHandler(p[0], p[1]); } catch (e) {} }); }
    // the screen stays on while a recording plays (as the score pane keeps it on)
    var lock = null; function keepOn() { if (navigator.wakeLock && navigator.wakeLock.request && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () {}); } function letGo() { if (lock) { lock.release().catch(function () {}); lock = null; } }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && !au.paused) keepOn(); });
    // keyboard: space play/pause, the arrows previous/next hymn, J and L ten seconds back and forward
    document.addEventListener('keydown', function (e) { if (!document.documentElement.classList.contains('tplayer-open')) return; var tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) && tg.type !== 'range') return; if (e.key === ' ' && tg && tg.tagName === 'BUTTON') return; if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowLeft' && !(tg && tg.type === 'range')) { e.preventDefault(); prev(); } else if (e.key === 'ArrowRight' && !(tg && tg.type === 'range')) { e.preventDefault(); next(false); } else if (e.key === 'j' || e.key === 'J') seek(-10); else if (e.key === 'l' || e.key === 'L') seek(10); });
    // the last hymn and position, per service, for a week
    var POSKEY = 'dcs-tutor:' + iso + ':' + code;
    function remember() { var e = entry(); if (!e) return; try { localStorage.setItem(POSKEY, JSON.stringify({ id: e.item.id, L: e.L, t: Math.floor(au.currentTime || 0), at: Date.now() })); } catch (x) {} }
    function recall() { try { var s = JSON.parse(localStorage.getItem(POSKEY) || 'null'); if (s && Date.now() - s.at < 7 * 864e5) return s; } catch (x) {} return null; }
    // ---- the data ----
    var H = null, D = null;
    function sideFor(item, L) { return item[L === 'el' ? 'gr' : 'en']; }
    function dispL() { return lang === 'both' ? 'en' : lang; }
    function audioOf(item, L) { // the version that plays (D137, D139): the direct recording by preference (or the one picked on this hymn), else the model's when it exists
      var s = sideFor(item, L); if (!s) return null;
      if (s.links.audio.length) { var r = ranked(s.links.audio, 'audio'); var p = item.pick && item.pick[L]; var pk = p ? s.links.audio.filter(function (x) { return x.href === p; })[0] : null; return { link: pk || r[0], model: false }; }
      if (s.model && s.modelAudio !== false) return s.modelAudio === true ? { link: { href: MEDIA + s.model.audio, path: s.model.audio, who: s.model.audioWho, kind: 'audio' }, model: true } : null;
      return null;
    }
    function scoresOf(item, L) { var s = sideFor(item, L); if (!s) return { byz: [], west: [] }; var o = { byz: ranked(s.links.byz, 'score'), west: ranked(s.links.west, 'score') }; if (s.model) { if (!o.byz.length && s.modelB === true) o.byz = [{ href: viewerUrl(s.model.b), path: s.model.b, who: s.model.bWho, kind: 'byz', model: true }]; if (!o.west.length && s.modelW === true) o.west = [{ href: viewerUrl(s.model.w), path: s.model.w, who: s.model.wWho, kind: 'west', model: true }]; } return o; }
    function hasScores(item, L) { var o = scoresOf(item, L); return !!(o.byz.length || o.west.length); }
    function langsShown() { return lang === 'both' ? ['el', 'en'] : [lang]; }
    function visible(item) { var Ls = langsShown(); var anyAudio = Ls.some(function (L) { return !!audioOf(item, L); }), anyScore = Ls.some(function (L) { return hasScores(item, L); }); if (hide.audio && !anyAudio) return false; if (hide.scores && !anyScore) return false; return true; }
    function titleOf(item, L) { var s = sideFor(item, L) || sideFor(item, L === 'el' ? 'en' : 'el'); if (!s) return ''; var head = s.head || ''; var first = s.first ? s.first.split(/[.;·!?]/)[0].replace(/\*/g, '').trim() : ''; if (!head && !first) head = s.actor || ''; if (first.length > 64) first = first.slice(0, 60).replace(/\s+\S*$/, '') + '…'; return head && first ? head.replace(/\.$/, '') + ' · ' + first : (head.replace(/\.$/, '') || first); }
    function partOf(item, L) { var s = sideFor(item, L) || sideFor(item, L === 'el' ? 'en' : 'el'); return s ? s.sec : ''; }
    function partName(item, L) { var s = sideFor(item, L) || sideFor(item, L === 'el' ? 'en' : 'el'); if (!s) return ''; var bk = /^b(\d+)$/.exec(s.secKey); if (bk && H.idx[+bk[1]]) return L === 'el' ? H.idx[+bk[1]][2] : kat(H.idx[+bk[1]][1]); var own = H.secs[L === 'el' ? 'gr' : 'en'].filter(function (x) { return x.key === s.secKey; })[0]; return own ? own.name : s.sec; }
    function modelLine(s, L) { if (!s || !s.mel) return ''; return (L === 'el' ? t('prosomoion') : t('follows')) + ' ' + s.mel.name + (s.mel.mode ? ', ' + s.mel.mode : ''); }
    function buildQueue(L) { P.q = []; P.skipped = 0; P.lang = L; H.items.forEach(function (item) { if (!visible(item)) return; var a = audioOf(item, L); var e = { item: item, L: L, src: a ? a.link.href : null, who: a ? whoShown(a.link.who) : '', model: !!(a && a.model), title: titleOf(item, L), part: partName(item, L), bad: !!item['bad' + L] }; if (!e.src) P.skipped++; P.q.push(e); }); showSkipped(); }
    function playItem(item, L) { buildQueue(L); var k = P.q.findIndex(function (e) { return e.item === item; }); if (k < 0 || !P.q[k].src) return; playAt(k, true); }
    function playAll() { closeMenu(); if (!H) return; startAll(lang === 'both' ? 'en' : lang); }
    function startAll(L) { buildQueue(L); var k = 0; while (k < P.q.length && !P.q[k].src) k++; if (k >= P.q.length) { announce(t('noHymns')); return; } if (P.i === k && au.getAttribute('src') === P.q[k].src) { au.currentTime = 0; } playAt(k, true); }
    // ---- rendering ----
    function render() {
      if (!H) return; list.innerHTML = ''; var dl = dispL(), side = dl === 'el' ? 'gr' : 'en';
      var secs = {}, order = [], names = {}; H.secs[side === 'gr' ? 'en' : 'gr'].forEach(function (x) { names[x.key] = x.name; }); H.secs[side].forEach(function (x) { names[x.key] = x.name; }); Object.keys(H.idx).forEach(function (n) { names['b' + n] = side === 'gr' ? H.idx[n][2] : kat(H.idx[n][1]); });
      H.items.forEach(function (item) { if (!visible(item)) return; var key = (sideFor(item, dl) || sideFor(item, dl === 'el' ? 'en' : 'el') || {}).secKey || ''; if (!secs[key]) { secs[key] = { key: key, name: names[key] || partOf(item, dl), items: [] }; order.push(key); } secs[key].items.push(item); });
      var n = 0, nA = 0, nS = 0;
      order.forEach(function (key, si) {
        var sec = secs[key], id = 'sec' + si;
        var box = h('section', { class: 'tsec', 'aria-labelledby': id });
        box.appendChild(h('h2', { id: id, class: 'tsech' }, [sec.name || svcName]));
        sec.items.forEach(function (item) { var r = rowFor(item); box.appendChild(r); n++; var Ls = langsShown(); if (Ls.some(function (L) { return !!audioOf(item, L); })) nA++; if (Ls.some(function (L) { return hasScores(item, L); })) nS++; });
        list.appendChild(box);
      });
      count.textContent = n + ' ' + t('hymns') + ' · ' + nA + ' ' + t('withAudio') + ' · ' + nS + ' ' + t('withScores');
      if (!n) list.appendChild(h('p', { class: 'note', style: 'padding:16px 4px' }, [t('noHymns')]));
      measure();
    }
    function rowFor(item) {
      var dl = dispL(), s = sideFor(item, dl) || sideFor(item, dl === 'el' ? 'en' : 'el');
      var row = h('div', { class: 'trow', id: item.id });
      var cur = entry(); if (cur && cur.item === item) { row.setAttribute('aria-current', 'true'); if (!au.paused) row.classList.add('playing'); }
      paintRow(item, row);
      return row;
    }
    function paintRow(item, row) {
      row = row || $('#' + item.id, list); if (!row) return; row.innerHTML = '';
      var dl = dispL(), s = sideFor(item, dl) || sideFor(item, dl === 'el' ? 'en' : 'el'), Ls = langsShown();
      var anyAudio = Ls.some(function (L) { return !!audioOf(item, L); });
      row.classList.toggle('off', !anyAudio);
      var det = []; if (s && s.mode) det.push(s.mode); var ml = modelLine(s, dl); if (ml) det.push(ml);
      var a0 = audioOf(item, dl); if (a0) det.push(whoShown(a0.link.who) + (a0.model ? ' · ' + t('modelRec') : '')); else det.push(t('noAudioLang'));
      row.appendChild(h('div', { class: 'tti' }, [h('p', { class: 'tn', lang: dl === 'el' ? 'el' : 'en' }, [titleOf(item, dl)]), h('p', { class: 'tdet' }, det.map(function (d, i) { return h('span', {}, [(i ? ' · ' : '') + d]); }))]));
      Ls.forEach(function (L) {
        var side = sideFor(item, L), a = audioOf(item, L), sc = scoresOf(item, L), line = h('div', { class: 'tb' });
        if (Ls.length > 1) line.appendChild(h('span', { class: 'lt', 'aria-hidden': 'true' }, [L === 'el' ? 'ΕΛ' : 'EN']));
        var lname = L === 'el' ? t('langGreek') : t('langEnglish');
        if (a && !item['bad' + L]) line.appendChild(h('button', { type: 'button', class: 'btn sec sm tplay', 'aria-label': t('play') + ' · ' + lname + ' · ' + whoShown(a.link.who), html: ICO_PLAY + '<span>' + esc(a.model ? t('modelRec') : t('play')) + '</span>', on: { click: function () { playItem(item, L); } } }));
        else if (side && side.model && side.modelAudio === undefined && !side.links.audio.length) line.appendChild(h('span', { class: 'note chk' }, [t('checking')]));
        else line.appendChild(h('span', { class: 'none' }, [t('noAudio')]));
        var IC = window.DCS_ICONS || {};
        if (sc.byz.length) line.appendChild(h('button', { type: 'button', class: 'btn sec sm ico', 'aria-label': t('byzScore') + ' · ' + lname + ' · ' + whoShown(sc.byz[0].who), title: whoShown(sc.byz[0].who), html: '<span class="ic">' + (IC.byz || '') + '</span><span>' + esc(t('byzantine')) + '</span>', on: { click: function () { openScore(sc.byz[0], titleOf(item, L) + ' · ' + t('byzantine') + ' · ' + whoShown(sc.byz[0].who)); } } }));
        if (sc.west.length) line.appendChild(h('button', { type: 'button', class: 'btn sec sm ico', 'aria-label': t('staffScore') + ' · ' + lname + ' · ' + whoShown(sc.west[0].who), title: whoShown(sc.west[0].who), html: '<span class="ic">' + (IC.west || '') + '</span><span>' + esc(t('staff')) + '</span>', on: { click: function () { openScore(sc.west[0], titleOf(item, L) + ' · ' + t('staff') + ' · ' + whoShown(sc.west[0].who)); } } }));
        if (!sc.byz.length && !sc.west.length) line.appendChild(h('span', { class: 'none' }, [t('noScores')]));
        var more = (side ? side.links.audio.length : 0) + sc.byz.length + sc.west.length;
        if (side && (side.links.audio.length > 1 || sc.byz.length > 1 || sc.west.length > 1)) line.appendChild(h('button', { type: 'button', class: 'btn sec sm vers', 'aria-haspopup': 'menu', 'aria-label': t('versions') + ' · ' + lname + ' (' + more + ')', on: { click: function (e) { e.stopPropagation(); versionsMenu(item, L, line); } } }, [t('versions') + ' ▾']));
        row.appendChild(line);
      });
    }
    function versionsMenu(item, L, at) { // pick another version once, for this hymn only (D137)
      closeMenu(); var side = sideFor(item, L), sc = scoresOf(item, L);
      menuHost = h('div', { class: 'menu tmenu', role: 'menu', 'aria-label': t('versions') });
      function grp(label, arr, f) { if (!arr.length) return; menuHost.appendChild(h('p', { class: 'k' }, [label])); arr.forEach(function (l) { menuHost.appendChild(h('button', { type: 'button', role: 'menuitem', on: { click: function () { closeMenu(); f(l); } } }, [whoShown(l.who) + (l.model ? ' · ' + t('modelRec') : '')])); }); }
      grp(t('audio'), ranked(side.links.audio, 'audio'), function (l) { item.pick = item.pick || {}; item.pick[L] = l.href; paintRow(item); playItem(item, L); });
      grp(t('byzScore'), sc.byz, function (l) { openScore(l, titleOf(item, L) + ' · ' + t('byzantine') + ' · ' + whoShown(l.who)); });
      grp(t('staffScore'), sc.west, function (l) { openScore(l, titleOf(item, L) + ' · ' + t('staff') + ' · ' + whoShown(l.who)); });
      menuHost.appendChild(h('p', { class: 'note', style: 'padding:4px 12px 6px' }, [t('onceNote')]));
      at.appendChild(menuHost); var f = menuHost.querySelector('button'); if (f) f.focus();
    }
    function measure() { var hd = $('.hdr'), hh = hd && getComputedStyle(hd).position === 'sticky' ? hd.getBoundingClientRect().height : 0, bh = getComputedStyle(bar).position === 'sticky' ? bar.getBoundingClientRect().height : 0; document.documentElement.style.setProperty('--tools-h', Math.round(hh) + 'px'); document.documentElement.style.setProperty('--tbar-h', Math.round(hh + bh) + 'px'); playerHeight(); }
    window.addEventListener('resize', measure);
    // ---- load: the page, the day (for the Sunday album), then the model files' checks ----
    var days = Promise.all([daysJson(), calendarJson()]).then(function (r) { return ensureDays(r[0], r[1], [iso]); }).then(function (d) { D = d[iso] || null; return D; }).catch(function () { return null; });
    // A service without a cover page (Great Hours, Matins - Customizable) takes its name from the calendar
    calendarJson().then(function (cal) {
      var row = ((cal[iso.slice(0, 7)] || {})[String(+iso.slice(8))] || []).filter(function (s) { return String(s.h['GR-EN'] || '').indexOf('/' + code + '/') >= 0; })[0];
      if (row && svcName === code) { svcName = row.n; $('#tutorTitle').textContent = svcName; }
    }).catch(function () {}).then(function () { return serviceHtml(iso, code); }).then(function (html) {
      var root = h('div', { class: 'svc-text', hidden: 'hidden' }); root.innerHTML = html;
      return insertOrdinaryInto(root, code).then(function () { return root; });
    }).then(function (root) {
      var c1 = $$('td.rightCell p.sb_cover1', root); if (!c1.length) c1 = $$('p.sb_cover1', root); if (c1.length) svcName = c1[c1.length - 1].textContent.trim();
      $('#tutorTitle').textContent = svcName; document.title = t('musicTutor') + ' · ' + svcName + ' · ' + longDate(iso);
      H = tutorHymns(root, code); window.__tutor = H; render();
      // the model files: checked only where a hymn has no direct version of that kind (D137); rows repaint as the answers arrive
      H.items.forEach(function (item) { ['gr', 'en'].forEach(function (S) { var s = item[S]; if (!s || !s.model) return; var jobs = []; if (!s.links.audio.length) jobs.push(exists(s.model.audio).then(function (ok) { s.modelAudio = ok !== false; })); if (!s.links.byz.length) jobs.push(exists(s.model.b).then(function (ok) { s.modelB = ok !== false; })); if (!s.links.west.length) jobs.push(exists(s.model.w).then(function (ok) { s.modelW = ok !== false; })); if (jobs.length) Promise.all(jobs).then(function () { paintRow(item); refreshCount(); }); }); });
      var saved = recall(); if (saved) { var it = H.items.filter(function (x) { return x.id === saved.id; })[0]; if (it) { buildQueue(saved.L); var k = P.q.findIndex(function (e) { return e.item === it; }); if (k >= 0 && P.q[k].src) { P.pendingSeek = saved.t; playAt(k, false); if (saved.t) { prog.value = '0'; tCur.textContent = fmt(saved.t); } } } }
      return days;
    }).then(function () {
      if (D && D.mode && isSunday(iso)) { sundayBox.innerHTML = ''; sundayBox.appendChild(learnBlock(D, true)); sundayBox.removeAttribute('hidden'); }
      footer(); measure();
    }).catch(function () { list.innerHTML = ''; list.appendChild(h('p', { class: 'note', style: 'padding:20px 4px' }, [(LIVE_MODE ? t('notLoaded') : t('notInProto')) + ' ', h('a', { href: livePage(iso, code) }, [t('openClassic')])])); count.textContent = ''; footer(); });
    function refreshCount() { if (!H) return; var n = 0, nA = 0, nS = 0, Ls = langsShown(); H.items.forEach(function (item) { if (!visible(item)) return; n++; if (Ls.some(function (L) { return !!audioOf(item, L); })) nA++; if (Ls.some(function (L) { return hasScores(item, L); })) nS++; }); count.textContent = n + ' ' + t('hymns') + ' · ' + nA + ' ' + t('withAudio') + ' · ' + nS + ' ' + t('withScores'); }
  }

  // ---------- boot ----------
  applyPrefs();
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPrefs);
  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body.getAttribute('data-page');
    ({ home: pageHome, day: pageDay, library: pageLibrary, music: pageMusic, settings: pageSettings, about: pageAbout, tutor: pageTutor })[page]();
  });
})();
