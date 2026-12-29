/* ===== ديني v19 — القشرة المشتركة ===== */
(function () {
  var s = document.currentScript || (function () { var a = document.getElementsByTagName('script'); return a[a.length - 1]; })();
  var ROOT = (s && s.src) ? s.src.replace(/[^\/]*$/, '') : '/';
  window.__ROOT = ROOT;
  window.__abs = function (p) {
    if (!p) return p;
    if (p.charAt(0) !== '/') return p;
    return ROOT.replace(/\/$/, '') + p;
  };

  /* --- v19: links that end in a trailing slash must resolve to the flat asset names
         (inside the APK "/adhkar-morning/" would be looked up as "adhkar-morning__").
         Rewrite them through __abs so the APK and the web build agree. --- */
  try {
    var RP = ROOT.replace(/^https?:\/\/[^\/]+/, '');
    var toSitePath = function (p) {
      if (RP && RP !== '/' && p.indexOf(RP) === 0) return '/' + p.slice(RP.length);
      return p;
    };
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      if (a.target && a.target !== '' && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      var h = a.getAttribute('href');
      if (!h || /^(?:[a-z][a-z0-9+.\-]*:|\/\/|#)/i.test(h)) return;
      var u;
      try { u = new URL(h, location.href); } catch (x) { return; }
      if (u.origin !== location.origin) return;
      var p = u.pathname;
      if (p.length <= 1 || p.charAt(p.length - 1) !== '/') return;
      var sp = toSitePath(p).replace(/\/+$/, '');
      if (!sp) sp = '/';
      e.preventDefault();
      location.href = window.__abs(sp) + u.search + u.hash;
    }, true);
  } catch (e) {}
  window.__path = function () {
    var p = location.pathname.replace(ROOT.replace(/^https?:\/\/[^\/]+/, ''), '/');
    return p;
  };
  window.__host = location.hostname;
  window.__isApp = /railway\.app$/.test(location.hostname);

  /* --- إصلاح المسارات على نسخة الويب --- */
  try {
    var of = window.fetch;
    if (of) {
      window.fetch = function (u, o) {
        try { if (typeof u === 'string' && u.charAt(0) === '/') u = window.__abs(u); } catch (e) {}
        return of.call(this, u, o);
      };
    }
    if (navigator.serviceWorker && navigator.serviceWorker.register) {
      var reg = navigator.serviceWorker.register.bind(navigator.serviceWorker);
      navigator.serviceWorker.register = function (u, o) { return reg(window.__abs(u), o); };
    }
  } catch (e) {}

  /* --- أدوات --- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* --- مواقيت الصلاة (نفس طريقة صفحة المواقيت) --- */
  var DR = Math.PI / 180;
  function dsin(x) { return Math.sin(x * DR); }
  function dcos(x) { return Math.cos(x * DR); }
  function dtan(x) { return Math.tan(x * DR); }
  function jday(y, m, d) { if (m <= 2) { y--; m += 12; } var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
  function sunPos(jd) {
    var d = jd - 2451545.0, g = 357.529 + 0.98560028 * d, q = 280.459 + 0.98564736 * d;
    var L = q + 1.915 * dsin(g) + 0.020 * dsin(2 * g), e = 23.439 - 0.00000036 * d;
    var RA = Math.atan2(dcos(e) * dsin(L), dcos(L)) / DR / 15; RA = ((RA % 24) + 24) % 24;
    var decl = Math.asin(dsin(e) * dsin(L)) / DR, eqt = q / 15 - RA;
    eqt = ((eqt % 24) + 24) % 24; if (eqt > 12) eqt -= 24;
    return { decl: decl, eqt: eqt };
  }
  function fixH(x) { x %= 24; return x < 0 ? x + 24 : x; }
  function computeTimes(lat, lng, tz, y, m, d) {
    var jd = jday(y, m, d) - lng / (15 * 24);
    function midDay(t) { return fixH(12 - sunPos(jd + t).eqt); }
    function ha(alt, t) { var sp = sunPos(jd + t); var c = (-dsin(alt) - dsin(sp.decl) * dsin(lat)) / (dcos(sp.decl) * dcos(lat)); if (c < -1) c = -1; if (c > 1) c = 1; return Math.acos(c) / DR / 15; }
    function asrHA(t) { var sp = sunPos(jd + t); var alt = Math.atan(1 / (1 + dtan(Math.abs(lat - sp.decl)))) / DR; var c = (dsin(alt) - dsin(sp.decl) * dsin(lat)) / (dcos(sp.decl) * dcos(lat)); if (c < -1) c = -1; if (c > 1) c = 1; return Math.acos(c) / DR / 15; }
    var off = tz - lng / 15;
    return {
      Fajr: fixH(midDay(5 / 24) - ha(19.5, 5 / 24) + off), Sunrise: fixH(midDay(6 / 24) - ha(0.833, 6 / 24) + off),
      Dhuhr: fixH(midDay(12 / 24) + off), Asr: fixH(midDay(15 / 24) + asrHA(15 / 24) + off),
      Maghrib: fixH(midDay(18 / 24) + ha(0.833, 18 / 24) + off), Isha: fixH(midDay(19 / 24) + ha(17.5, 19 / 24) + off)
    };
  }
  var PN = { Fajr: 'الفجر', Sunrise: 'الشروق', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
  var PMAIN = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  function getLoc() {
    try { var v = JSON.parse(ls('deen_loc', 'null')); if (v && v.lat) return v; } catch (e) {}
    return { lat: 30.0444, lng: 31.2357, city: 'القاهرة', country: 'مصر' };
  }
  function nextPrayer() {
    var loc = getLoc(), now = new Date(), tz = -now.getTimezoneOffset() / 60;
    var t = computeTimes(loc.lat, loc.lng, tz, now.getFullYear(), now.getMonth() + 1, now.getDate());
    var nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    for (var i = 0; i < PMAIN.length; i++) {
      var k = PMAIN[i], v = t[k], mm = Math.floor(v) * 60 + Math.round((v - Math.floor(v)) * 60);
      if (mm > nowMin) return { key: k, name: PN[k], min: mm, left: mm - nowMin, loc: loc, times: t };
    }
    var v2 = t.Fajr + 24, mm2 = Math.floor(v2) * 60 + Math.round((v2 - Math.floor(v2)) * 60);
    return { key: 'Fajr', name: 'الفجر', min: mm2, left: mm2 - nowMin, loc: loc, times: t, tomorrow: true };
  }
  window.__nextPrayer = nextPrayer;

  function fmtLeft(mins) {
    var m = Math.max(0, Math.round(mins));
    var h = Math.floor(m / 60), r = m % 60;
    if (h > 0) return h + ':' + (r < 10 ? '0' : '') + r;
    return '0:' + (r < 10 ? '0' : '') + r;
  }
  function fmtClock(mins) {
    var h = Math.floor(mins / 60) % 24, m = mins % 60;
    var ap = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  function hijriToday() {
    try { return new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) { return ''; }
  }

  /* --- التبويبات --- */
  var TABS = [
    { href: '/', ic: '🏠', t: 'الرئيسية', m: ['/', ''] },
    { href: '/quran', ic: '📖', t: 'القرآن', m: ['/quran'] },
    { href: '/prayer', ic: '🕌', t: 'الصلاة', m: ['/prayer', '/qibla', '/tracker', '/salah-adhkar'] },
    { href: '/adhkar', ic: '📿', t: 'الأذكار', m: ['/adhkar', '/tasbih', '/duas', '/hisn', '/salawat', '/ruqyah'] },
    { href: '#more', ic: '☰', t: 'المزيد', m: [] }
  ];
  var MORE = [
    ['/mushaf', '📖', 'المصحف'], ['/quran', '📖', 'القرآن الكريم'], ['/hadith', '📜', 'مكتبة الحديث'], ['/prayer', '🕌', 'مواقيت الصلاة'],
    ['/salah-adhkar', '🕋', 'أذكار بعد الصلاة'], ['/adhkar', '📿', 'الأذكار'], ['/hisn', '🏰', 'حصن المسلم'],
    ['/duas', '🤲', 'الأدعية'], ['/tasbih', '☝️', 'السبحة'], ['/salawat', '💚', 'الصلاة على النبي'],
    ['/hifz', '🧠', 'الحفظ والمراجعة'], ['/adhkar-live', '📿', 'جلسة أذكار'], ['/assistant', '🔎', 'بحث في المحتوى'], ['/wird', '🌿', 'وردي اليومي'], ['/siyam', '🌙', 'عداد الصيام'], ['/tracker', '✅', 'متتبع الصلوات'],
    ['/report', '📊', 'تقريري الأسبوعي'], ['/badges', '🏅', 'إنجازاتي'], ['/khatma', '📚', 'متتبع الختمة'],
    ['/qibla', '🧭', 'اتجاه القبلة'], ['/munasabat', '📅', 'مناسبات السنة'], ['/names', '✨', 'أسماء الله الحسنى'],
    ['/stories', '🌟', 'قصص الأنبياء'], ['/dreams', '💭', 'تفسير الأحلام'], ['/ruqyah', '🛡️', 'الرقية الشرعية'],
    ['/zakat', '💰', 'حاسبة الزكاة'], ['/radio', '📻', 'إذاعة القرآن'], ['/wudu', '💧', 'الطهارة والصلاة'],
    ['/date', '🗓️', 'محوّل التاريخ'], ['/quiz', '🧠', 'اختبر معلوماتك'], ['/search', '🔍', 'بحث شامل']
  ];

  function currentPath() {
    var p = location.pathname;
    var rp = ROOT.replace(/^https?:\/\/[^\/]+/, '');
    if (rp && rp !== '/' && p.indexOf(rp) === 0) p = p.slice(rp.length - 1);
    p = p.replace(/index\.html$/, '');
    return p || '/';
  }

  function buildTabbar() {
    if (document.getElementById('v19Tabs')) return;
    var cur = currentPath();
    var bar = document.createElement('nav');
    bar.className = 'tabbar'; bar.id = 'v19Tabs';
    var html = '';
    TABS.forEach(function (tb) {
      var on = false;
      if (tb.href === '#more') on = false;
      else if (tb.href === '/') on = (cur === '/' || cur === '');
      else on = cur.indexOf(tb.href) === 0;
      html += '<a href="' + (tb.href === '#more' ? '#' : window.__abs(tb.href)) + '" data-more="' + (tb.href === '#more' ? '1' : '') + '"' + (on ? ' class="on"' : '') + '><b>' + tb.ic + '</b><span>' + tb.t + '</span></a>';
    });
    bar.innerHTML = html;
    document.body.appendChild(bar);
    var ov = document.createElement('div');
    ov.className = 'sheetov'; ov.id = 'v19More';
    var autoNight = ls('deen_auto_night', '0') === '1';
    var sg = MORE.map(function (m) { return '<a href="' + window.__abs(m[0]) + '"><b>' + m[1] + '</b><span>' + m[2] + '</span></a>'; }).join('');
    ov.innerHTML = '<div class="sheet"><div class="sh"><b>كل الأقسام</b><button id="v19MoreX">✕</button></div>' +
      '<div class="sgrid">' + sg + '</div>' +
      '<div class="sec-title" style="margin-top:16px"><b>إعدادات سريعة</b><i></i></div>' +
      '<div class="list" style="padding-bottom:0">' +
      '<div class="row" id="v19AutoNight" style="cursor:pointer"><div class="num">🌙</div><div class="meta"><b style="font-family:Tajawal">وضع ليلي تلقائي</b><span>يشتغل لوحده بعد المغرب لحد الصبح</span></div><div class="tag" id="v19AutoNightV">' + (autoNight ? 'مفعّل' : 'مقفول') + '</div></div>' +
      '<div class="row" id="v19Share" style="cursor:pointer"><div class="num">📤</div><div class="meta"><b style="font-family:Tajawal">شارك التطبيق</b><span>ابعت اللينك لأصحابك</span></div><div class="tag">شير</div></div>' +
      '<div class="row" id="v19Night" style="cursor:pointer"><div class="num">🌗</div><div class="meta"><b style="font-family:Tajawal">الوضع الليلي</b><span>تخفيف الإضاءة دلوقتي</span></div><div class="tag" id="v19NightV">' + (document.body.classList.contains('night') ? 'مفعّل' : 'مقفول') + '</div></div>' +
      '</div></div>';
    document.body.appendChild(ov);
    bar.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && a.getAttribute('data-more')) { e.preventDefault(); ov.classList.add('on'); }
    });
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.id === 'v19MoreX') ov.classList.remove('on');
    });
    var an = document.getElementById('v19AutoNight');
    an.onclick = function () {
      var on = ls('deen_auto_night', '0') === '1';
      lsSet('deen_auto_night', on ? '0' : '1');
      document.getElementById('v19AutoNightV').textContent = on ? 'مقفول' : 'مفعّل';
      if (!on) applyAutoNight(true);
    };
    document.getElementById('v19Share').onclick = function () { shareApp(); };
    var nb = document.getElementById('v19Night');
    nb.onclick = function () {
      var on = document.body.classList.toggle('night');
      lsSet('deen_night', on ? '1' : '0');
      document.getElementById('v19NightV').textContent = on ? 'مفعّل' : 'مقفول';
    };
  }

  function shareApp() {
    var txt = 'جرّب تطبيق ديني — قرآن وحديث ومواقيت الصلاة وأذكار، شغال بدون نت 🤍\nhttps://haauahwwk123-collab.github.io/deeni/';
    try { if (window.DeeniNative && DeeniNative.share) { DeeniNative.share(txt); return; } } catch (e) {}
    if (navigator.share) { navigator.share({ text: txt }).catch(function () {}); return; }
    try {
      var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove(); alert('اتنسخ اللينك، ابعته لأصحابك 🤍');
    } catch (e) {}
  }
  window.__shareApp = shareApp;

  /* --- الوضع الليلي التلقائي --- */
  function applyAutoNight(force) {
    if (ls('deen_auto_night', '0') !== '1' && !force) return;
    var h = new Date().getHours();
    var want = (h >= 19 || h < 6);
    if (want && !document.body.classList.contains('night')) document.body.classList.add('night');
    if (!want && document.body.classList.contains('night') && ls('deen_night', '') === '1') document.body.classList.remove('night');
  }

  /* --- بحث عبر الصفحة (?q=) --- */
  function applyQuery() {
    var q = '';
    try { q = new URLSearchParams(location.search).get('q') || ''; } catch (e) {}
    if (!q) return;
    var inp = document.getElementById('hs') || document.getElementById('nq') || document.querySelector('.search input');
    if (inp) { inp.value = q; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus && inp.focus(); return; }
    var items = $$('.dhikr, .hcard, .row');
    var shown = 0;
    items.forEach(function (el) {
      var hit = (el.textContent || '').indexOf(q) > -1;
      el.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
  }

  function moonPhase() {
    var ref = new Date(2000, 0, 6, 18, 14), syn = 29.530588853;
    var days = (new Date() - ref) / 86400000;
    var p = ((days % syn) + syn) % syn;
    return p / syn;
  }
  /* --- الرئيسية --- */
  /* --- سماء الرئيسية: تتغيّر مع مواقيت الصلاة --- */
  var skyLast = '';
  function toMin(h) { return Math.floor(h) * 60 + Math.round((h - Math.floor(h)) * 60); }
  function updateSky(np) {
    var sky = document.getElementById('v19Sky');
    if (!sky) return;
    var t = np.times, now = new Date();
    var cur = now.getHours() * 60 + now.getMinutes();
    var fajr = toMin(t.Fajr), sunrise = toMin(t.Sunrise), dhuhr = toMin(t.Dhuhr),
        asr = toMin(t.Asr), maghrib = toMin(t.Maghrib), isha = toMin(t.Isha);
    var phase = 'night';
    if (cur >= fajr && cur < sunrise) phase = 'dawn';
    else if (cur >= sunrise && cur < dhuhr) phase = 'day';
    else if (cur >= dhuhr && cur < asr) phase = 'noon';
    else if (cur >= asr && cur < maghrib) phase = 'golden';
    else if (cur >= maghrib && cur < isha) phase = 'dusk';
    var override = '';
    try { override = new URLSearchParams(location.search).get('sky') || ''; } catch (e) {}
    if (override) phase = override;
    var sx = 50, sy = 40, isNight = (phase === 'night' || phase === 'dusk');
    if (phase === 'night') {
      var sinceIsha = cur >= isha ? cur - isha : cur + 1440 - isha;
      var tillFajr = cur >= isha ? (1440 - cur) + fajr : fajr - cur;
      var f = tillFajr > 0 ? Math.min(1, sinceIsha / Math.max(1, sinceIsha + tillFajr)) : 0.5;
      sx = 74 - 52 * f; sy = 14 + 12 * Math.sin(Math.PI * f);
    } else {
      var a = Math.max(0, sunrise), b = Math.max(a + 1, maghrib);
      var g = Math.min(1, Math.max(0, (cur - a) / (b - a)));
      if (phase === 'dawn') { g = Math.max(0, (cur - fajr) / Math.max(1, sunrise - fajr)) * 0.18; }
      if (phase === 'dusk') { g = 0.92 + 0.08 * Math.min(1, (cur - maghrib) / Math.max(1, isha - maghrib)); }
      sx = 70 - 46 * g;
      sy = 12 + 17 * Math.sin(Math.PI * Math.min(1, Math.max(0.02, g)));
    }
    var key = phase + '|' + Math.round(sx) + '|' + Math.round(sy);
    if (key === skyLast) return;
    skyLast = key;
    sky.className = 'sky ' + phase;
    sky.style.setProperty('--sx', sx.toFixed(1) + '%');
    sky.style.setProperty('--sy', sy.toFixed(1) + '%');
    var sun = document.getElementById('v19Sun');
    var moon = document.getElementById('v19Moon');
    if (sun) sun.style.display = isNight ? 'none' : 'block';
    if (moon) moon.style.display = isNight ? 'block' : 'none';
    sky.style.setProperty('--gx', (phase === 'dawn' || phase === 'golden' || phase === 'dusk') ? (100 - sx).toFixed(1) + '%' : '50%');
    sky.style.setProperty('--mx', (100 - sx).toFixed(1) + '%');
    sky.style.setProperty('--my', sy.toFixed(1) + '%');
    var sh = document.getElementById('v19MoonSh');
    if (sh) {
      var mp = moonPhase(), illum = (1 - Math.cos(2 * Math.PI * mp)) / 2;
      var d = 54 * (1 - illum);
      sh.setAttribute('cx', (50 + (mp < 0.5 ? -1 : 1) * d).toFixed(1));
      sh.setAttribute('opacity', illum > 0.965 ? '0' : '0.96');
    }
  }

  function isHome() { var p = currentPath(); return p === '/' || p === ''; }

  function buildHome() {
    if (!isHome() || document.getElementById('v19Hero')) return;
    var head = document.querySelector('.site-head');
    if (!head) return;
    var np = nextPrayer();
    var hero = document.createElement('div');
    hero.className = 'hero sky-on'; hero.id = 'v19Hero';
    var SP = [[8,14,2,1],[18,26,1.5,0],[27,10,2.5,1],[36,30,1.5,0],[46,16,2,0],[55,34,1.5,0],[63,12,2.5,1],[72,28,2,0],[80,18,1.5,0],[88,36,2,0],[13,44,1.5,0],[31,48,2,1],[52,46,1.5,0],[68,46,2,0],[24,20,1.5,0],[78,8,2,1]];
    var starsHtml = '';
    for (var si = 0; si < SP.length; si++) {
      var sp = SP[si];
      starsHtml += '<i class="' + (sp[3] ? 'big' : '') + '" style="right:' + sp[0] + '%;top:' + sp[1] + '%;width:' + sp[2] + 'px;height:' + sp[2] + 'px"></i>';
    }
    hero.innerHTML =
      '<div class="sky" id="v19Sky">' +
      '<div class="stars" id="v19Stars">' + starsHtml + '</div>' +
      '<div class="sun" id="v19Sun"></div>' +
      '<div class="moonwrap" id="v19Moon" style="display:none">' +
        '<svg viewBox="0 0 100 100" aria-hidden="true">' +
          '<defs><radialGradient id="mgrad" cx="36%" cy="30%" r="78%">' +
            '<stop offset="0%" stop-color="#fffdf7"/><stop offset="55%" stop-color="#eceff3"/><stop offset="100%" stop-color="#bfc8d3"/>' +
          '</radialGradient></defs>' +
          '<circle cx="50" cy="50" r="27" fill="url(#mgrad)"/>' +
          '<circle cx="41" cy="41" r="4.6" fill="#c6ced8" opacity=".5"/>' +
          '<circle cx="58" cy="52" r="3.2" fill="#c6ced8" opacity=".42"/>' +
          '<circle cx="47" cy="62" r="2.3" fill="#c6ced8" opacity=".38"/>' +
          '<circle cx="60" cy="37" r="1.9" fill="#c6ced8" opacity=".32"/>' +
          '<circle id="v19MoonSh" cx="50" cy="50" r="27" fill="#04070f" opacity=".95"/>' +
        '</svg>' +
      '</div>' +
      '<div class="clouds"><i></i><i></i><i></i></div>' +
      '<div class="grain"></div>' +
      '</div>' +
      '<div class="hrow">' +
      '<div><div class="hlab">الصلاة القادمة</div><div class="hname" id="v19HName">' + np.name + '</div>' +
      '<div class="hmeta" id="v19HMeta">' + fmtClock(np.min) + ' · ' + (np.loc.city || 'القاهرة') + '</div></div>' +
      '<div class="hcount"><div class="hclock" id="v19HClock">' + fmtLeft(np.left) + '</div><div class="hsub">فاضل</div></div>' +
      '</div>' +
      '<div class="hbar"><i id="v19HBar"></i></div>' +
      '<div class="hfoot"><span id="v19HHijri">' + hijriToday() + '</span><a href="' + window.__abs('/prayer') + '" style="color:var(--gold2);font-size:11.5px">المواقيت ›</a></div>';
    head.parentNode.insertBefore(hero, head.nextSibling);

    var quick = document.createElement('div');
    quick.className = 'quick';
    [['/quran', '📖', 'اقرأ'], ['/adhkar', '📿', 'أذكار'], ['/tasbih', '☝️', 'سبحة'], ['/wird', '🌿', 'وردي']].forEach(function (q) {
      quick.innerHTML += '<a href="' + window.__abs(q[0]) + '"><b>' + q[1] + '</b><span>' + q[2] + '</span></a>';
    });
    hero.parentNode.insertBefore(quick, hero.nextSibling);

    /* ورد اليوم */
    var w = null;
    try { w = JSON.parse(ls('deen_wird_' + todayKey(), 'null')); } catch (e) {}
    var doneN = 0, totalN = 4;
    if (w) { ['quran', 'morning', 'evening', 'tasbih'].forEach(function (k) { if (w[k]) doneN++; }); }
    var pct = Math.round(doneN / totalN * 100);
    var card = document.createElement('a');
    card.className = 'wird-card'; card.href = window.__abs('/wird');
    card.innerHTML = '<div class="ring"><svg viewBox="0 0 100 100"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e3c07a"/><stop offset="100%" stop-color="#4ec79b"/></linearGradient></defs>' +
      '<circle class="bgc" cx="50" cy="50" r="42" fill="none" stroke-width="9"/>' +
      '<circle class="fgc" cx="50" cy="50" r="42" fill="none" stroke-width="9" stroke-dasharray="263.9" stroke-dashoffset="' + (263.9 - 263.9 * pct / 100).toFixed(1) + '"/></svg>' +
      '<div class="val">' + pct + '%<small>النهاردة</small></div></div>' +
      '<div class="wt"><b>وردي اليومي</b><span>' + doneN + ' من ' + totalN + ' مهام خلصتها' + (doneN === totalN ? ' — تقبل الله 🤍' : '') + '</span><a href="' + window.__abs('/wird') + '">افتح الورد ›</a></div>';
    quick.parentNode.insertBefore(card, quick.nextSibling);

    /* جديد v19 */
    var secT = document.createElement('div');
    secT.className = 'sec-title';
    var __vc = (typeof window.__verCode === 'function') ? window.__verCode() : 0;
    var __vn = __vc ? ' ' + String(__vc).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }) : '';
    secT.innerHTML = '<b>جديد في النسخة' + __vn + '</b><i></i><small>كل حاجة شغالة أوفلاين</small>';
    card.parentNode.insertBefore(secT, card.nextSibling);
    var ng = document.createElement('div');
    ng.className = 'grid';
    [['/mushaf', '📖', 'المصحف', 'صفحات على ترتيب مصحف المدينة، ٦٠٤ صفحة'],
    ['/salah-adhkar', '🕋', 'أذكار بعد الصلاة', 'الذكر اللي بعد كل فريضة، مرتب وواضح'],
    ['/wird', '🌿', 'وردي اليومي', 'قرآن وأذكار وسبحة في خطة واحدة'],
    ['/siyam', '🌙', 'عداد الصيام', 'علّم أيام صيامك وشوف السلسلة'],
    ['/report', '📊', 'تقريري الأسبوعي', 'صلواتك وأذكارك آخر ٧ أيام'],
    ['/badges', '🏅', 'إنجازاتي', 'شارات على التزامك اليومي'],
    ['/munasabat', '📅', 'مناسبات السنة', 'الأيام الفضيلة القادمة بالهجري'],
    ['/hifz', '🧠', 'الحفظ والمراجعة', 'اختبر نفسك وراجع اللي حفظته'],
    ['/assistant', '🔎', 'بحث في المحتوى', 'من القرآن والحديث بمراجع']].forEach(function (c) {
      ng.innerHTML += '<a class="card" href="' + window.__abs(c[0]) + '"><div class="ic">' + c[1] + '</div><h3>' + c[2] + '</h3><p>' + c[3] + '</p></a>';
    });
    secT.parentNode.insertBefore(ng, secT.nextSibling);

    var old = document.querySelector('.grid:not(:first-of-type)');
    var grids = $$('.grid');
    var orig = null;
    grids.forEach(function (g) { if (g !== ng) orig = g; });
    if (orig) {
      var t2 = document.createElement('div');
      t2.className = 'sec-title';
      t2.innerHTML = '<b>كل الأقسام</b><i></i>';
      orig.parentNode.insertBefore(t2, orig);
    }

    /* العدّاد */
    function tick() {
      var n = nextPrayer();
      var a = document.getElementById('v19HClock'); if (!a) return;
      updateSky(n);
      a.textContent = fmtLeft(n.left);
      document.getElementById('v19HName').textContent = n.name;
      document.getElementById('v19HMeta').textContent = fmtClock(n.min) + ' · ' + (n.loc.city || 'القاهرة');
      var bar = document.getElementById('v19HBar');
      if (bar) {
        var total = 0;
        var keys = PMAIN, idx = keys.indexOf(n.key);
        var prev = keys[(idx - 1 + keys.length) % keys.length];
        var prevMin = Math.floor(n.times[prev]) * 60 + Math.round((n.times[prev] - Math.floor(n.times[prev])) * 60);
        if (prevMin > n.min) prevMin -= 24 * 60;
        total = n.min - prevMin;
        var p2 = total > 0 ? Math.min(100, Math.max(0, (1 - n.left / total) * 100)) : 0;
        bar.style.width = p2.toFixed(1) + '%';
      }
    }
    tick(); setInterval(tick, 1000);
  }


  /* --- شريط المشغل --- */
  var PKEY = 'deen_player';
  function pState() { try { return JSON.parse(ls(PKEY, 'null')) || null; } catch (e) { return null; } }
  function pSave(o) { lsSet(PKEY, JSON.stringify(o)); }
  function pName(n) { var nm = (window.__SURAH_NAMES && window.__SURAH_NAMES[n - 1]) || ''; if (!nm && window.SURAH_NAME && window.SURAH_N === n) nm = String(window.SURAH_NAME).replace(/^سُورَةُ\s*/, ''); return nm || ('سورة ' + n); }
  function fmtT(s) { s = Math.max(0, Math.floor(s || 0)); var m = Math.floor(s / 60); return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function buildPlayer() {
    var bar = document.getElementById('v19Player');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.className = 'pbar'; bar.id = 'v19Player';
    bar.innerHTML = '<button class="pb-x" id="pbClose" title="إخفاء">✕</button>' +
      '<button id="pbNext" title="السورة اللي بعدها">⏭</button>' +
      '<button class="pb-main" id="pbPlay" title="تشغيل">▶</button>' +
      '<button id="pbPrev" title="السورة اللي قبلها">⏮</button>' +
      '<div class="pb-t"><b id="pbName">—</b><span id="pbSub">—</span></div>';
    document.body.appendChild(bar);
    return bar;
  }
  function pRender() {
    var st = pState(), bar = document.getElementById('v19Player');
    if (!st || !st.s) { if (bar) bar.classList.remove('on'); document.body.classList.remove('has-player'); return; }
    bar = buildPlayer();
    bar.classList.add('on');
    document.body.classList.add('has-player');
    document.getElementById('pbName').textContent = pName(st.s);
    var aud = document.getElementById('aud');
    var playing = aud ? !aud.paused : !!st.playing;
    document.getElementById('pbSub').textContent = (playing ? 'شغال دلوقتي' : 'متوقف') + ' · ' + fmtT(aud ? aud.currentTime : st.t) + (aud ? '' : ' · اضغط تشغيل');
    document.getElementById('pbPlay').textContent = playing ? '⏸' : '▶';
  }
  function initPlayer() {
    var aud = document.getElementById('aud');
    var st = pState();
    if (aud) {
      var sn = window.SURAH_N || parseInt((location.pathname.match(/quran\/(\d+)/) || [])[1], 10) || 0;
      if (sn) {
        if (!st || st.s !== sn) st = { s: sn, t: 0, playing: false };
        pSave(st);
        var wantPlay = false, seek = 0;
        try {
          var uq = new URLSearchParams(location.search);
          wantPlay = uq.get('play') === '1';
          seek = parseFloat(uq.get('t')) || 0;
        } catch (e) {}
        var resume = seek || st.t || 0;
        if (resume > 2) { try { aud.currentTime = resume; } catch (e) {} }
        if (st.playing || wantPlay) {
          aud.play().then(function () { pRender(); }).catch(function () { var c = pState() || {}; c.playing = false; pSave(c); pRender(); });
        }
        aud.addEventListener('timeupdate', function () { var c = pState() || {}; c.t = aud.currentTime; c.playing = !aud.paused; c.s = sn; pSave(c); pRender(); });
        aud.addEventListener('play', function () { var c = pState() || {}; c.playing = true; c.s = sn; pSave(c); pRender(); });
        aud.addEventListener('pause', function () { var c = pState() || {}; c.playing = false; c.s = sn; pSave(c); pRender(); });
        aud.addEventListener('ended', function () {
          pSave({ s: sn, t: 0, playing: true });
          location.href = window.__abs('/quran/' + Math.min(114, sn + 1) + '?play=1');
        });
      }
    }
    pRender();
    var bar = document.getElementById('v19Player');
    if (!bar) return;
    document.getElementById('pbPlay').onclick = function () {
      var a = document.getElementById('aud');
      if (a) { if (a.paused) a.play().catch(function () {}); else a.pause(); return; }
      var s2 = pState(); if (!s2 || !s2.s) return;
      location.href = window.__abs('/quran/' + s2.s + '?play=1&t=' + Math.floor(s2.t || 0));
    };
    document.getElementById('pbNext').onclick = function () { var s2 = pState(); if (!s2) return; location.href = window.__abs('/quran/' + Math.min(114, s2.s + 1) + '?play=1'); };
    document.getElementById('pbPrev').onclick = function () { var s2 = pState(); if (!s2) return; location.href = window.__abs('/quran/' + Math.max(1, s2.s - 1) + '?play=1'); };
    document.getElementById('pbClose').onclick = function () { lsSet(PKEY, 'null'); var b = document.getElementById('v19Player'); if (b) b.classList.remove('on'); document.body.classList.remove('has-player'); };
  }

  /* --- انتقالات ناعمة بين الصفحات --- */
  function initTransitions() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (document.startViewTransition) return;
      e.preventDefault();
      document.body.classList.add('v19-exit');
      setTimeout(function () { location.href = a.href; }, 140);
    }, true);
  }

  /* --- تشغيل --- */
  function init() {
    try { if (ls('deen_night', '') === '1') document.body.classList.add('night'); } catch (e) {}
    applyAutoNight(false);
    buildTabbar();
    buildHome();
    applyQuery();
    initTransitions();
    initPlayer();
    document.documentElement.classList.add('v19');
    /* في التطبيق: صوت المعاينة مش مضمّن، فبنوجّه المستخدم لزرار التجربة بدل زرار ميت */
    try {
      if (window.__isApp) {
        var pb = document.getElementById('adhPlayBtn');
        if (pb) {
          pb.style.display = 'none';
          var note = document.createElement('div');
          note.className = 'aud-note';
          note.textContent = 'معاينة صوت الأذان من زرار «جرّب أذان الفجر» تحت — بيشتغل بصوت كامل بعد دقيقتين.';
          pb.parentNode.parentNode.insertBefore(note, pb.parentNode.nextSibling);
        }
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
