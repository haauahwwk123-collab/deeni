/* Deeni web shim - makes the APK pages run in a plain browser (PWA). */
window.__WEBSHIM = 1;
window.__REC = {"alafasy": "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/%03d.mp3", "abdulbasit": "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/%03d.mp3", "husary": "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/%03d.mp3", "minshawi": "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/%03d.mp3", "maher": "https://cdn.mp3quran.net/audio/maher-muaiqly/r1/%03d.mp3", "ghamdi": "https://cdn.mp3quran.net/audio/saad-ghamdi/r1/%03d.mp3", "sudais": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/%03d.mp3", "shuraim": "https://cdn.mp3quran.net/audio/saud-shuraim/r1/%03d.mp3", "ajmi": "https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/%03d.mp3", "abbad": "https://cdn.mp3quran.net/audio/fares-abbad/r1/%03d.mp3", "yasser": "https://cdn.mp3quran.net/audio/yasser-dosari/r1/%03d.mp3", "_legacy": "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/%03d.mp3"};
window.__audsrc = function (u) {
  try {
    var m = /^\/audio-src\/(?:(\w+)\/)?(\d+)\.mp3/.exec(u);
    if (m) {
      var t = window.__REC[m[1] || '_legacy'] || window.__REC._legacy;
      var n3 = ('00' + m[2]).slice(-3);
      return t.replace('%03d', n3).replace('%d', String(parseInt(m[2], 10)));
    }
    if (u === '/radio-src/egy') return 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad';
    if (u === '/radio-src/ksa') return 'https://backup.qurango.net/radio/maher';
  } catch (e) {}
  return u;
};
(function () {
  var of = window.fetch;
  window.fetch = function (u, o) { return of(window.__audsrc(String(u && u.url ? u.url : u)) === (u && u.url ? u.url : u) ? u : window.__audsrc(String(u && u.url ? u.url : u)), o); };
  try {
    var d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
    Object.defineProperty(HTMLMediaElement.prototype, 'src', {
      configurable: true,
      get: d.get,
      set: function (v) { d.set.call(this, window.__audsrc(v)); }
    });
  } catch (e) {}
})();
if (!window.DeeniNative) window.DeeniNative = {
  status: function () { return 'web'; },
  missing: function () { return ''; },
  enable: function () {
    var n = document.getElementById('notifNote');
    if (n) n.textContent = 'الأذان بصوت كامل والموبايل مقفول بيشتغل في تطبيق ديني على أندرويد — نسخة الويب فيها كل المحتوى للقراءة والاستماع.';
  },
  setVoices: function () {}, setSalVoice: function () {},
  previewSalVoice: function (v) {
    try { new Audio(v === 'sal_voice2' ? '/sal_voice2.mp3' : '/sal_voice1.mp3').play().catch(function () {}); } catch (e) {}
  },
  versionCode: function () { return String(parseInt(window.DEEN_VERSION, 10) || 0); },
  testFajr: function () { window.DeeniNative.enable(); },
  test: function () { window.DeeniNative.enable(); },
  sync: function () {}, syncA: function () {}, syncB: function () {}, syncC: function () {},
  share: function (t) {
    if (navigator.share) { navigator.share({ text: t }).catch(function () {}); return; }
    try {
      var ta = document.createElement('textarea');
      ta.value = t; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
      alert('اتنسخت 🤍');
    } catch (e) {}
  }
};
