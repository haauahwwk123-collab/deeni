(function () {
  try {
    if (!window.DeeniNative) return;
    if (!window.__dn) {
      window.__dn = 1;
      window.notifUI = function () {
        var b = document.getElementById('notifBtn'), n = document.getElementById('notifNote');
        if (!b) return;
        var s = 'off';
        try { s = window.DeeniNative.status(); } catch (e) {}
        b.disabled = false;
        if (s === 'on') {
          b.textContent = '✅ الأذان مفعّل';
          if (n) n.textContent = 'الأذان شغال في معاده بصوت كامل حتى والتطبيق مقفول. اختار الصلوات من فوق.';
        } else if (s === 'partial') {
          b.textContent = '🔔 كمّل تفعيل الأذان';
          var ms = ''; try { ms = window.DeeniNative.missing(); } catch (e) {}
          if (n) n.textContent = ms ? ('ناقص إذن: ' + ms + '. اضغط الزرار وفعّله من الشاشة اللي تفتح.') : 'فاضل إذن واحد. اضغط الزرار وكمّله.';
        } else if (s === 'web') {
          b.textContent = '📱 الأذان الكامل في تطبيق الأندرويد';
          if (n) n.textContent = 'نسخة الويب فيها كل المحتوى. الأذان بالتنبيهات والموبايل مقفول بيشتغل في تطبيق ديني على أندرويد.';
        } else {
          b.textContent = '🔔 فعّل الأذان';
          if (n) n.textContent = 'اضغط مرة واحدة والأذان يشتغل بصوت كامل في معاده حتى والتطبيق مقفول.';
        }
      };
      window.enableNotif = function () {
        try { window.DeeniNative.enable(); } catch (e) {}
        setTimeout(window.notifUI, 1500);
      };
      window.__dnNotifUI = window.notifUI;
      window.__dnEnableNotif = window.enableNotif;
      window.remSave = async function () {
        var n = document.getElementById('remNote');
        var t = { morning: document.getElementById('remM').value, evening: document.getElementById('remE').value };
        var ra = document.getElementById('remA'); if (ra) t.ayah = ra.value;
        var rq = document.getElementById('remQ'); if (rq) t.qiyam = rq.value;
        var rj = document.getElementById('remJ'); if (rj) t.jumuah = rj.value;
        var rk = document.getElementById('remK'); if (rk) t.mulk = rk.value;
        var rd = document.getElementById('remD'); if (rd) t.duha = rd.value;
        var s = parseInt(document.getElementById('salSel').value, 10) || 0;
        try { localStorage.setItem('deen_adhkar_rem', JSON.stringify(t)); localStorage.setItem('deen_salawat', String(s)); } catch (e) {}
        window.__sig = '';
        if (n) n.textContent = '✅ التنبيهات اتفعّلت — أذكار الصباح ' + t.morning + ' والمساء ' + t.evening +
          (t.ayah ? ' + آية اليوم ' + t.ayah : '') +
          (s ? ' + تذكير الصلاة على النبي كل ' + (s >= 60 ? (s / 60) + ' ساعة' : s + ' دقيقة') : '') +
        (window.__WEBSHIM ? ' — تنبيهات الخلفية بتشتغل في تطبيق الأندرويد بس.' : '');
      };
      if (document.getElementById('notifBtn')) window.notifUI();
      // ---- install counter (once per device) + hidden stats page ----
      window.__CNT = { hit: 'https://abacus.jasoncameron.dev/hit/deeni/installs', get: 'https://abacus.jasoncameron.dev/get/deeni/installs' };
      try {
        var iid = localStorage.getItem('dn_install_id');
        if (!iid) {
          try { iid = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : ('d' + Date.now() + Math.floor(Math.random() * 1e9)); } catch (e) { iid = 'd' + Date.now(); }
          localStorage.setItem('dn_install_id', iid);
        }
        if (!localStorage.getItem('dn_install_sent') && navigator.onLine !== false) {
          localStorage.setItem('dn_install_sent', '1');
          try { fetch(window.__CNT.hit + '?d=' + encodeURIComponent(iid), { cache: 'no-store' }).catch(function () {}); } catch (e) {}
        }
      } catch (e) {}
      window.__stats = function () {
        var o = document.createElement('div');
        o.id = 'dnStatsOv';
        o.style.cssText = 'position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:22px;direction:rtl';
        var b = document.createElement('div');
        b.style.cssText = 'width:100%;max-width:360px;background:linear-gradient(145deg,#17352a,#0e1d17);border:1px solid rgba(232,201,135,.35);border-radius:24px;padding:22px 20px;color:#e9f2ec;font-family:inherit;box-shadow:0 20px 50px rgba(0,0,0,.6)';
        var code = 0; try { code = window.DeeniNative.versionCode(); } catch (e) {}
        b.innerHTML = '<div style="font-size:19px;font-weight:700;color:#e8c987;margin-bottom:14px;text-align:center">📊 إحصائيات ديني</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 4px;border-bottom:1px solid rgba(232,201,135,.18)"><span style="font-size:14.5px">عدد التثبيتات (أجهزة فريدة)</span><b id="dnStatN" style="font-size:20px;color:#e8c987">…</b></div>' +
          '<div style="display:flex;justify-content:space-between;padding:12px 4px;border-bottom:1px solid rgba(232,201,135,.18)"><span style="font-size:14px;color:#cfe3d8">إصدار التطبيق</span><span style="font-size:14px;color:#cfe3d8">' + code + '</span></div>' +
          '<div id="dnStatMsg" style="font-size:12.5px;color:#9fb3a8;text-align:center;margin:10px 0 0"></div>' +
          '<button id="dnStatR" style="width:100%;padding:12px;border:0;border-radius:16px;background:linear-gradient(145deg,#e8c987,#b8934f);color:#1a1305;font-family:inherit;font-size:15px;font-weight:700;margin-top:14px">تحديث</button>' +
          '<button id="dnStatC" style="width:100%;padding:10px;border:1px solid rgba(232,201,135,.3);border-radius:16px;background:transparent;color:#cfe3d8;font-family:inherit;font-size:14px;margin-top:8px">إغلاق</button>';
        o.appendChild(b); document.body.appendChild(o);
        var num = document.getElementById('dnStatN'), msg = document.getElementById('dnStatMsg');
        var load = function () {
          num.textContent = '…'; msg.textContent = '';
          try {
            fetch(window.__CNT.get + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
              if (r.status === 404) return { value: 0 };
              return r.json();
            }).then(function (d) {
              if (d && typeof d.value === 'number') { num.textContent = String(d.value); }
              else if (d && d.error) { num.textContent = '0'; msg.textContent = 'لسه مفيش أجهزة متسجلة.'; }
              else { num.textContent = '?'; msg.textContent = 'مش قادر أقرأ الرقم دلوقتي.'; }
            }).catch(function () { num.textContent = '?'; msg.textContent = 'محتاج نت عشان تعرف الرقم.'; });
          } catch (e) { num.textContent = '?'; msg.textContent = 'محتاج نت عشان تعرف الرقم.'; }
        };
        document.getElementById('dnStatR').onclick = load;
        document.getElementById('dnStatC').onclick = function () { o.remove(); };
        load();
      };
      window.__statTaps = [];
      document.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        var f = t.closest('.foot');
        if (!f || (f.textContent || '').indexOf('صدقة') < 0) return;
        var now = Date.now();
        window.__statTaps = window.__statTaps.filter(function (x) { return now - x < 6000; });
        window.__statTaps.push(now);
        if (window.__statTaps.length >= 10) { window.__statTaps = []; window.__stats(); }
      }, true);
      window.__kw = ['المتصفح', 'شاشة الرئيسية', 'سفاري', 'آيفون', 'ايفون', 'iOS', 'iPhone', 'ويب'];
      window.__has = function (v) {
        if (!v) return false;
        for (var i = 0; i < window.__kw.length; i++) if (v.indexOf(window.__kw[i]) > -1) return true;
        return false;
      };
      window.__fix = function (t) {
        if (!t || t.length < 12) return null;
        if (t.indexOf('المتصفح مش بيقدر') > -1) return 'الأذان بيشتغل بصوت كامل في معاده حتى والتطبيق مقفول. اختار الصلوات اللي عايزها من فوق.';
        if (t.indexOf('تحديد الموقع') > -1 && t.indexOf('المتصفح') > -1) return 'تحديد الموقع مش شغال. اسمح للتطبيق بالموقع من إعدادات الموبايل أو اكتب مدينتك.';
        if (t.indexOf('إعدادات المتصفح') > -1) return 'فعّل الإشعارات للتطبيق من إعدادات الموبايل.';
        if (t.indexOf('الشاشة الرئيسية') > -1 || t.indexOf('سفاري') > -1) return 'حصلت مشكلة، جرّب تاني.';
        var parts = t.split(/(?<=[.؟!])\s+/), keep = [];
        for (var i = 0; i < parts.length; i++) if (!window.__has(parts[i])) keep.push(parts[i]);
        if (keep.length === parts.length) return null;
        return keep.length ? keep.join(' ') : 'حصلت مشكلة، جرّب تاني.';
      };
      window.__scan = function (root) {
        try {
          var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
          while ((n = w.nextNode())) {
            var v = n.nodeValue;
            if (window.__has(v)) list.push(n);
          }
          list.forEach(function (x) { var r = window.__fix(x.nodeValue.trim()); if (r) x.nodeValue = r; });
        } catch (e) {}
      };
      try {
        window.__ver = function () {
          var v = document.getElementById('verNum'), d = document.getElementById('dnVer');
          var code = '';
          try { var c = parseInt(window.DeeniNative.versionCode(), 10); if (c > 0) code = String(c); } catch (e) {}
          if (v) {
            if (d) d.remove();
            if (code && !v.getAttribute('data-dn')) { v.setAttribute('data-dn', '1'); v.textContent = code + ' (تطبيق ' + code + ')'; }
          } else if (!d && code) {
            var vd = document.createElement('div');
            vd.id = 'dnVer';
            vd.style.cssText = 'text-align:center;font-size:11px;padding:14px 0 90px;color:rgba(232,224,207,.4)';
            vd.textContent = 'ديني للأندرويد · نسخة ' + code;
            document.body.appendChild(vd);
          }
        };
        if (false) {
          var vd = document.createElement('div');
          vd.id = 'dnVer';
          vd.style.cssText = 'text-align:center;font-size:11px;padding:14px 0 90px;color:rgba(232,224,207,.4)';
          vd.textContent = 'ديني للأندرويد · نسخة 10';
          document.body.appendChild(vd);
        }
      } catch (e) {}

      window.__glass = function () {
        if (document.getElementById('dnGlass')) return;
        var st = document.createElement('style'); st.id = 'dnGlass';
        st.textContent = "body{background:radial-gradient(900px 520px at 85% -5%,rgba(59,163,125,.35),transparent 60%),radial-gradient(700px 500px at 5% 35%,rgba(212,175,106,.16),transparent 60%),linear-gradient(180deg,#0b1512,#081210) !important}\n.card{background:linear-gradient(145deg,rgba(255,255,255,.10),rgba(255,255,255,.035)) !important;border:1px solid rgba(232,201,135,.22) !important;border-radius:24px !important;box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.14),inset 0 0 22px rgba(59,163,125,.06)}\n.card .ic{width:54px;height:54px;line-height:54px;margin:0 auto 10px;border-radius:18px;background:linear-gradient(145deg,rgba(232,201,135,.28),rgba(46,139,106,.20));border:1px solid rgba(232,201,135,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 4px 14px rgba(0,0,0,.3);font-size:27px}\n.pbtn,.btn{border:0 !important;border-radius:16px !important;box-shadow:0 6px 18px rgba(212,175,106,.25),inset 0 1px 0 rgba(255,255,255,.45)}\n.pbtn{background:linear-gradient(145deg,rgba(232,201,135,.95),rgba(184,147,79,.92)) !important;padding:11px 20px !important}\n.ayah-day,.adh-card{background:linear-gradient(145deg,rgba(255,255,255,.09),rgba(255,255,255,.03)) !important;border:1px solid rgba(232,201,135,.2) !important;border-radius:22px !important;box-shadow:0 8px 24px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.12)}\n.moon{filter:drop-shadow(0 0 22px rgba(232,201,135,.6))}\n#adhDlBtn,#adhBarWrap,#adhStatus{display:none !important}#notifNote + .aud-note{display:none !important}.dhikr .count{position:static !important;display:inline-block;margin:0 0 8px}\n#dnSet{margin-top:14px;padding-top:12px;border-top:1px solid rgba(232,201,135,.18)}\n#dnSet label{display:block;font-size:13px;color:#9db8a8;margin:10px 0 6px}\n#dnSet select{width:100%;padding:10px;border-radius:12px;background:rgba(255,255,255,.08);color:#e9f2ec;border:1px solid rgba(232,201,135,.3);font-family:inherit;font-size:14px}\n#dnSet .rw{display:flex;gap:8px;align-items:center}\n#dnSet .rw button{flex:0 0 46px;height:42px;border-radius:14px;border:0;background:linear-gradient(145deg,#e8c987,#b8934f);font-size:16px}\n#dnSet input[type=range]{width:100%;accent-color:#d4af6a}\n#dnSet .tb{width:100%;margin-top:12px;padding:12px;border:0;border-radius:16px;background:linear-gradient(145deg,rgba(59,163,125,.9),rgba(46,139,106,.9));color:#fff;font-family:inherit;font-size:14.5px;font-weight:700}\n";

        st.textContent += 'html,body{-webkit-tap-highlight-color:transparent}a,button,.card,.pbtn,.btn,.pill,select,input,label{touch-action:manipulation;-webkit-tap-highlight-color:transparent}a,button,.card,.pbtn,.btn,.pill{transition:transform .12s ease,opacity .12s ease,filter .12s ease}.card:active,.pbtn:active,.btn:active,.pill:active,button:active{transform:scale(.96);filter:brightness(1.15)}@keyframes dnIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}.wrap{animation:dnIn .28s ease-out}';
        document.head.appendChild(st);
      };
      window.__V = {fakhry:'صباح فخري', azeez:'عاقب عزيز', qatami:'ناصر القطامي', hamathani:'ماجد الهمذاني', imadi:'أحمد العمادي', hadjslimane:'مختار حاج سليمان', aishatu:'أذان (تسجيل مفتوح)', synagda:'أذان هادي (تسجيل مفتوح)', andrewler:'أذان مسجد (تسجيل مفتوح)', mahfoud:'أذان المغرب (تسجيل مفتوح)'};
      window.__VL = {fakhry:'ملكية عامة — ويكيميديا كومنز', azeez:'CC BY-SA 4.0 — ويكيميديا كومنز', qatami:'ملكية عامة — إنترنت أرشيف', hamathani:'ملكية عامة — إنترنت أرشيف', imadi:'ملكية عامة — إنترنت أرشيف', hadjslimane:'ملكية عامة — إنترنت أرشيف', dohafajr:'ملكية عامة — ويكيميديا كومنز', afasyfajr:'ملكية عامة — ويكيميديا كومنز', aishatu:'CC0 — ويكيميديا كومنز (Aishatu98)', synagda:'CC0 — ويكيميديا كومنز (Adam-synagda)', andrewler:'CC BY-SA 4.0 — ويكيميديا كومنز (Andrewler)', mahfoud:'CC BY-SA 4.0 — ويكيميديا كومنز (Mahfoudou)'};
      window.__F = {dohafajr:'أذان الفجر - الدوحة (الافتراضي)', afasyfajr:'أذان الفجر - مشاري العفاسي'};
      window.__fp = null;
      window.__voiceUI = function () {
        try {
          var sel = document.getElementById('adhVoice');
          if (!sel) return;
          try { if (window.ADHAN_SRC) for (var k in window.__V) if (!window.ADHAN_SRC[k]) window.ADHAN_SRC[k] = { name: window.__V[k], license: 'ملكية عامة (Public Domain) - Internet Archive' }; } catch (e) {}
          for (var k2 in window.__V) {
            var has = false;
            for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === k2) has = true;
            if (!has) { var o = document.createElement('option'); o.value = k2; o.textContent = '🎙 ' + window.__V[k2]; sel.appendChild(o); }
          }
          if (document.getElementById('dnSet')) return;
          try {
            var lic = document.getElementById('dnLic');
            if (!lic) {
              lic = document.createElement('div'); lic.id = 'dnLic'; lic.className = 'aud-note';
              lic.style.cssText = 'margin-top:6px';
              sel.parentNode.parentNode.insertBefore(lic, sel.parentNode.nextSibling);
              var upd = function () { var k = sel.value; lic.textContent = 'الترخيص: ' + ((window.__VL && window.__VL[k]) || 'غير محدد') + ' — الأصوات مضمّنة في التطبيق وتشتغل بدون نت.'; };
              sel.addEventListener('change', upd); upd();
            }
          } catch (e) {}
          var box = document.createElement('div'); box.id = 'dnSet';
          var fv = localStorage.getItem('deen_adhan_fvoice') || 'dohafajr';
          var vol = localStorage.getItem('deen_adhan_vol') || '100';
          var h = '<label>صوت أذان الفجر (فيه «الصلاة خير من النوم»)</label><div class="rw"><select id="dnF">';
          for (var f in window.__F) h += '<option value="' + f + '"' + (f === fv ? ' selected' : '') + '>' + window.__F[f] + '</option>';
          h += '</select><button id="dnFp" type="button">▶</button></div>';
          h += '<div class="aud-note" style="margin-top:6px">اسمع الأذان للآخر. بعد «حي على الفلاح» لازم تسمع «الصلاة خير من النوم» مرتين.</div>';
          h += '<label>مستوى صوت الأذان: <span id="dnVolN">' + vol + '</span>%</label><input id="dnVol" type="range" min="10" max="100" step="5" value="' + vol + '">';
          h += '<button class="tb" id="dnTF" type="button">🔊 جرّب أذان الفجر بعد دقيقتين</button>';
          box.innerHTML = h;
          var card = sel.closest('.adh-card') || sel.parentNode.parentNode;
          var pills = document.getElementById('adhPills');
          if (pills && pills.parentNode) pills.parentNode.insertBefore(box, pills.nextSibling); else card.appendChild(box);
          document.getElementById('dnF').onchange = function () { localStorage.setItem('deen_adhan_fvoice', this.value); window.__sig = ''; if (window.__fp) { window.__fp.pause(); window.__fp = null; document.getElementById('dnFp').textContent = '▶'; } };
          document.getElementById('dnVol').oninput = function () { document.getElementById('dnVolN').textContent = this.value; localStorage.setItem('deen_adhan_vol', this.value); window.__sig = ''; };
          document.getElementById('dnFp').onclick = function () {
            if (window.__fp) { window.__fp.pause(); window.__fp = null; this.textContent = '▶'; return; }
            var b = (window.__isApp ? '/adhan-src/' : '/adhan-src/'); var a = new Audio((window.__abs ? window.__abs(b) : b) + document.getElementById('dnF').value + '.mp3');
            a.volume = (parseInt(document.getElementById('dnVol').value, 10) || 100) / 100;
            var b = this; a.onended = function () { window.__fp = null; b.textContent = '▶'; };
            window.__fp = a; b.textContent = '⏹'; a.play().catch(function () {});
          };
          document.getElementById('dnTF').onclick = function () { try { window.__sig = ''; window.__run && window.__run(); window.DeeniNative.testFajr(); } catch (e) {} };
        } catch (e) {}
      };

      window.__salUI = function () {
        try {
          var sel = document.getElementById('salSel');
          if (sel && localStorage.getItem('deen_salawat') === '60' && localStorage.getItem('dn_sal_def') === '1' && !sel.getAttribute('data-d')) { sel.setAttribute('data-d', '1'); sel.value = '60'; }
          if (!sel || document.getElementById('dnSal')) return;
          var d = document.createElement('div'); d.id = 'dnSal';
          d.style.cssText = 'margin-top:10px;font-size:13px;color:#9db8a8';
          var cur = parseInt(localStorage.getItem('dn_sal_sec') || '0', 10);
          d.innerHTML = 'أو حدد وقت مخصص: <input id="dnSalN" type="number" min="1" style="width:70px;background:#142b1e;color:#e8e0cf;border:1px solid #234a34;border-radius:8px;padding:4px 6px" value="' + (cur ? (cur % 60 === 0 ? cur / 60 : cur) : '') + '"> <select id="dnSalU" style="background:#142b1e;color:#e8e0cf;border:1px solid #234a34;border-radius:8px;padding:4px 6px"><option value="m"' + (cur && cur % 60 === 0 ? ' selected' : '') + (!cur ? ' selected' : '') + '>دقيقة</option><option value="s"' + (cur && cur % 60 !== 0 ? ' selected' : '') + '>ثانية</option></select> <button class="pbtn" id="dnSalB" type="button" style="padding:6px 14px !important">حفظ</button><div style="margin-top:8px">صوت «صلّي على محمد»: <select id="dnSalV" style="background:#142b1e;color:#e8e0cf;border:1px solid #234a34;border-radius:8px;padding:4px 6px"><option value="sal_voice1">صوت رجل</option><option value="sal_voice2">صوت هادي (امرأة)</option></select> <button class="pbtn" id="dnSalVp" type="button" style="padding:6px 14px !important">▶</button></div><div id="dnSalNote" style="margin-top:6px;font-size:12px;opacity:.85">أقل وقت 60 ثانية. لما الموبايل يكون ساكن بيأخر أندرويد التنبيهات القصيرة وممكن توصل كل 9 دقايق تقريبا.</div>';
          sel.closest('label').parentNode.appendChild(d);
          var sv = document.getElementById('dnSalV'); sv.value = localStorage.getItem('dn_salv') || 'sal_voice1';
          try { window.DeeniNative.setSalVoice(sv.value); } catch (e) {}
          sv.onchange = function () { localStorage.setItem('dn_salv', sv.value); try { window.DeeniNative.setSalVoice(sv.value); window.DeeniNative.previewSalVoice(sv.value); } catch (e) {} };
          document.getElementById('dnSalVp').onclick = function () { try { window.DeeniNative.previewSalVoice(sv.value); } catch (e) {} };
          document.getElementById('dnSalB').onclick = function () {
            var n = parseInt(document.getElementById('dnSalN').value, 10) || 0;
            var u = document.getElementById('dnSalU').value;
            var sec = u === 'm' ? n * 60 : n;
            var note = document.getElementById('dnSalNote');
            if (sec <= 0) { localStorage.removeItem('dn_sal_sec'); note.textContent = 'اتلغى الوقت المخصص.'; window.__sig = ''; return; }
            if (sec < 60) { sec = 60; note.textContent = 'أقل وقت 60 ثانية، اتظبط على دقيقة.'; document.getElementById('dnSalN').value = 60; document.getElementById('dnSalU').value = 's'; }
            else note.textContent = 'اتحفظ: التنبيه كل ' + (sec % 60 === 0 ? (sec / 60) + ' دقيقة' : sec + ' ثانية') + '. اضغط «فعّل التنبيهات» عشان يتطبق.';
            localStorage.setItem('dn_sal_sec', String(sec));
            localStorage.setItem('deen_salawat', String(Math.max(1, Math.round(sec / 60))));
            window.__sig = '';
          };
        } catch (e) {}
      };

      window.__NOTES = {"19": ["🎨 شكل جديد خالص: واجهة أهدى وأوضح، وشريط تحت للتنقل بين الأقسام.", "🕌 كارت الصلاة القادمة في الرئيسية بالعد التنازلي.", "🕋 أذكار بعد الصلاة بعدّاد لكل ذكر.", "🌿 وردي اليومي: قرآن وأذكار وسبحة في خطة واحدة.", "🌙 عداد الصيام وسلسلة أيامك.", "📊 تقرير أسبوعي لصلواتك ووردك.", "🏅 إنجازاتي: شارات على التزامك.", "📅 مناسبات السنة الهجرية الجاية.", "🔍 بحث شامل في القرآن والأذكار والأدعية والأسماء.", "🛠️ إصلاحات: صفحات نسخة الآيفون بقت تفتح، وصوت معاينة الأذان رجع يشتغل في التطبيق."],
        18: ['تحسينات وإصلاحات في التطبيق'],
        17: ['تحسينات وإصلاحات في التطبيق'],
        16: ['🔔 التطبيق بقى بيحدّث نفسه بنفسه: أول ما تنزل نسخة جديدة هيظهرلك تنبيه، واضغط «حمّل النسخة الجديدة» فينزل التحديث ويتثبّت من غير ما تسيب التطبيق', 'إصلاح صوت باب من أبواب حصن المسلم كان مش بيشتغل'],
        15: ['إصلاح تشغيل إذاعة القرآن الكريم على الموبايل', '🕌 متتبع الصلوات: علّم صلواتك كل يوم وتابع سلسلة التزامك', '🌙 تذكير سورة الملك قبل النوم و☀️ تذكير صلاة الضحى — من صفحة الأذكار', '💧 صفحة الطهارة والصلاة: خطوات الوضوء والغُسل وصفة الصلاة بالترتيب', '📖 التفسير الميسّر مع كل آية في المصحف — دوس «إظهار التفسير» في أي سورة', '🔊 اسمع الأذكار صوت في صفحة حصن المسلم — زرار 🔊 جنب كل باب (محتاجة نت)', '📅 محوّل التاريخ من هجري لميلادي والعكس', '🧠 لعبة اختبر معلوماتك: أسئلة دينية بجولة جديدة كل مرة'],
        14: ['إصلاح رقم النسخة تحت الصفحة الرئيسية وإخفاء شريط التحديث وانت على آخر نسخة'],
        13: ['📻 إذاعة القرآن الكريم بث مباشر: من القاهرة ومن مكة المكرمة (محتاجة نت)', '✅ متتبع الختمة: علّم وصلت فين في القرآن وهيحسبلك خطتك', '🏰 حصن المسلم كامل بدون نت', '🌟 قصص الأنبياء مختصرة', '💚 عداد الصلاة على النبي ﷺ', '🤍 إشعار آية اليوم كل صباح + 📤 مشاركتها كارت', '🌌 منبه قيام الليل و🕌 تنبيه الجمعة — من صفحة الأذكار'],
        12: ['إصلاح مشكلة صفحة «مفيش اتصال بالنت» اللي كانت بتظهر عند فتح التطبيق', 'التطبيق بيفتح صفحاته من جواه مباشرة حتى لو النت فصل أو السيرفر واقع'],
        11: ['التطبيق بقى شغال من غير إنترنت: الأذكار والأدعية والتسبيح والقرآن والأحاديث جوه التطبيق نفسه', 'سماع التلاوات ومواقيت الصلاة بالمدينة محتاجة إنترنت', 'أذان الفجر فيه «الصلاة خير من النوم» وتذكير «صلّي على محمد» بصوت هادي'],
        10: ['أذان الفجر فيه «الصلاة خير من النوم» وتقدر تختار صوته', 'شيوخ جداد للأذان: ناصر القطامي، ماجد الهمذاني، أحمد العمادي، مختار حاج سليمان', 'التحكم في مستوى صوت الأذان', 'تذكير الصلاة على النبي كل ساعة بصوت هادي «صلّي على محمد» (تقدر تغيّر الوقت أو توقفه)', 'شكل جديد وحركة أسلس عند اللمس']
      };
      window.__modal = function (title, notes, btn, cb) {
        var o = document.createElement('div');
        o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:22px;direction:rtl';
        var b = document.createElement('div');
        b.style.cssText = 'width:100%;max-width:380px;background:linear-gradient(145deg,#17352a,#0e1d17);border:1px solid rgba(232,201,135,.35);border-radius:24px;padding:22px 20px;color:#e9f2ec;font-family:inherit;box-shadow:0 20px 50px rgba(0,0,0,.6)';
        var h = '<div style="font-size:19px;font-weight:700;color:#e8c987;margin-bottom:12px;text-align:center">' + title + '</div><ul style="margin:0 18px 16px 0;padding:0;line-height:2;font-size:14.5px">';
        for (var i = 0; i < notes.length; i++) h += '<li>' + String(notes[i]).replace(/</g, '&lt;') + '</li>';
        h += '</ul><button id="dnModalB" style="width:100%;padding:13px;border:0;border-radius:16px;background:linear-gradient(145deg,#e8c987,#b8934f);color:#1a1305;font-family:inherit;font-size:15px;font-weight:700">' + btn + '</button>';
        b.innerHTML = h; o.appendChild(b); document.body.appendChild(o);
        document.getElementById('dnModalB').onclick = function () { o.remove(); try { cb && cb(); } catch (e) {} };
      };
      window.__updModal = function (d) {
        var o = document.createElement('div');
        o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:22px;direction:rtl';
        var b = document.createElement('div');
        b.style.cssText = 'width:100%;max-width:380px;background:linear-gradient(145deg,#17352a,#0e1d17);border:1px solid rgba(232,201,135,.35);border-radius:24px;padding:22px 20px;color:#e9f2ec;font-family:inherit;box-shadow:0 20px 50px rgba(0,0,0,.6)';
        var h = '<div style="font-size:19px;font-weight:700;color:#e8c987;margin-bottom:10px;text-align:center">🔔 فيه نسخة جديدة من ديني</div>';
        h += '<div style="font-size:14px;text-align:center;margin-bottom:12px;color:#cfe3d8">نسخة ' + String(d.code).replace(/</g,'') + ' جاهزة — التحديث بينزل فوق الحالي من غير ما تفقد أي حاجة.</div>';
        var notes = d.notes || [];
        if (notes.length) {
          h += '<ul style="margin:0 18px 14px 0;padding:0;line-height:2;font-size:14.5px">';
          for (var i = 0; i < notes.length; i++) h += '<li>' + String(notes[i]).replace(/</g, '&lt;') + '</li>';
          h += '</ul>';
        }
        h += '<button id="dnUpdDl" style="width:100%;padding:13px;border:0;border-radius:16px;background:linear-gradient(145deg,#e8c987,#b8934f);color:#1a1305;font-family:inherit;font-size:15px;font-weight:700;margin-bottom:10px">حمّل النسخة الجديدة</button>';
        h += '<button id="dnUpdLater" style="width:100%;padding:11px;border:1px solid rgba(232,201,135,.3);border-radius:16px;background:transparent;color:#cfe3d8;font-family:inherit;font-size:14px">لاحقًا</button>';
        b.innerHTML = h; o.appendChild(b); document.body.appendChild(o);
        var done = function () { try { localStorage.setItem('dn_upd_seen', String(d.code)); } catch (e) {} o.remove(); };
        document.getElementById('dnUpdDl').onclick = function () {
          var btn = this;
          if (window.DeeniNative.downloadUpdate) {
            btn.disabled = true;
            btn.textContent = '⏳ بيحمّل... 0%';
            window.__updProgress = function (p) { try { btn.textContent = '⏳ بيحمّل... ' + p + '%'; if (p >= 100) btn.textContent = '✅ اضغط «تثبيت» في الشاشة اللي فتحت'; } catch (e) {} };
            window.__updDone = function () { done(); };
            window.__updFail = function () {
              try { window.DeeniNative.openUrl(String(d.apk || '')); } catch (e) { try { window.open(String(d.apk || ''), '_blank'); } catch (e2) {} }
              done();
            };
            try { window.DeeniNative.downloadUpdate(String(d.apk || '')); } catch (e) { window.__updFail(); }
          } else {
            try { window.DeeniNative.openUrl(String(d.apk || '')); } catch (e) { try { window.open(String(d.apk || ''), '_blank'); } catch (e2) {} }
            done();
          }
        };
        document.getElementById('dnUpdLater').onclick = done;
      };
      window.__upd = function () {
        if (window.__updDone) return;
        window.__updDone = 1;
        var code = 0; try { code = parseInt(window.DeeniNative.versionCode(), 10) || 0; } catch (e) {}
        var seen = parseInt(localStorage.getItem('dn_seen_code') || '0', 10);
        if (code > seen && window.__NOTES[code]) {
          window.__modal('🎉 الجديد في نسخة ' + code, window.__NOTES[code], 'تمام', function () { localStorage.setItem('dn_seen_code', String(code)); });
        } else if (code > seen) localStorage.setItem('dn_seen_code', String(code));
        try {
          fetch('https://haauahwwk123-collab.github.io/deeni/app-version.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
            if (d && window.DeeniNative && window.DeeniNative.versionCode && d.code > code && localStorage.getItem('dn_upd_seen') !== String(d.code) && !document.getElementById('dnUpdDl') && !document.getElementById('dnModalB')) {
              window.__updModal(d);
            }
          }).catch(function () {});
        } catch (e) {}
      };
      setTimeout(window.__upd, 1500);
      document.addEventListener('DOMContentLoaded', function () { try { window.__voiceUI(); window.__salUI(); } catch (e) {} });
      window.__glass(); window.__voiceUI(); window.__salUI(); window.__run = function () { try { window.DeeniNative.setVoices(localStorage.getItem('deen_adhan_voice') || 'fakhry', localStorage.getItem('deen_adhan_fvoice') || 'dohafajr', localStorage.getItem('deen_adhan_vol') || '100'); } catch (e) {} };
      window.__scan(); window.__ver();
      try {
        new MutationObserver(function () { window.__scan(); window.__ver(); window.__voiceUI(); window.__salUI(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
      } catch (e) {}
    }
    if (document.getElementById('notifBtn') && window.notifUI) window.notifUI();
    var loc = localStorage.getItem('deen_loc') || '';
    var pr = localStorage.getItem('deen_adhan_prayers') || '';
    var rem = {};
    try { rem = JSON.parse(localStorage.getItem('deen_adhkar_rem') || '{}') || {}; } catch (e) {}
    var dnDef = false;
    if (rem.ayah === undefined && !localStorage.getItem('dn_ayah_def')) { rem.ayah = '08:00'; dnDef = true; }
    if (rem.jumuah === undefined && !localStorage.getItem('dn_jum_def')) { rem.jumuah = '10:00'; dnDef = true; }
    if (rem.mulk === undefined && !localStorage.getItem('dn_mulk_def')) { rem.mulk = '21:30'; dnDef = true; localStorage.setItem('dn_mulk_def', '1'); }
    if (rem.duha === undefined && !localStorage.getItem('dn_duha_def')) { rem.duha = '09:30'; dnDef = true; localStorage.setItem('dn_duha_def', '1'); }
    if (dnDef) { localStorage.setItem('deen_adhkar_rem', JSON.stringify(rem)); localStorage.setItem('dn_ayah_def', '1'); localStorage.setItem('dn_jum_def', '1'); }
    var m = rem.morning || '', ev = rem.evening || '', ay = rem.ayah || '', qy = rem.qiyam || '', ju = rem.jumuah || '', mk = rem.mulk || '', dh = rem.duha || '';
    if (localStorage.getItem('deen_salawat') === null && !localStorage.getItem('dn_sal_def')) { localStorage.setItem('deen_salawat', '60'); localStorage.setItem('dn_sal_def', '1'); }
    var sal = localStorage.getItem('deen_salawat') || '0';
    var salS = localStorage.getItem('dn_sal_sec'); if (salS && parseInt(salS, 10) >= 60) sal = 's' + parseInt(salS, 10);
    var av = localStorage.getItem('deen_adhan_voice') || 'fakhry', afv = localStorage.getItem('deen_adhan_fvoice') || 'dohafajr', avol = localStorage.getItem('deen_adhan_vol') || '100';
    var sig = [loc, pr, m, ev, ay, qy, ju, mk, dh, sal, av, afv, avol].join('|');
    if (sig !== window.__sig) {
      window.__sig = sig;
      try { window.DeeniNative.setVoices(av, afv, avol); } catch (e) {}
      try {
        if (window.DeeniNative.syncC) window.DeeniNative.syncC(loc, pr, m, ev, sal, ay, qy, ju, mk, dh);
        else window.DeeniNative.syncB(loc, pr, m, ev, sal, ay, qy, ju);
      } catch (e) {}
    }
  } catch (e) {}
})();
