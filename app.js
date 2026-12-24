(function () {
  var P = window.PrayerCalc;
  var HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس',
    'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var METHODS = {
    egypt: { f: 19.5, i: 17.5, name: 'طريقة المساحة المصرية' },
    mwl: { f: 18, i: 17, name: 'طريقة رابطة العالم الإسلامي' },
    isna: { f: 15, i: 15, name: 'طريقة أمريكا الشمالية' }
  };
  var NAMES = ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'];

  var DUAS = [
    ['ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', 'دعاء الإفطار · رواه أبو داود، حسنه الألباني'],
    ['اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', 'دعاء ليلة القدر · رواه الترمذي، صححه الألباني'],
    ['اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْأَمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ', 'دعاء رؤية الهلال · رواه الترمذي وحسنه'],
    ['اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', 'رواه أبو داود والنسائي، صححه الألباني'],
    ['يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ', 'رواه الترمذي وقال حسن صحيح'],
    ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ', 'رواه البخاري'],
    ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ، وَمِنْ قَلْبٍ لَا يَخْشَعُ، وَمِنْ نَفْسٍ لَا تَشْبَعُ، وَمِنْ دَعْوَةٍ لَا يُسْتَجَابُ لَهَا', 'رواه مسلم'],
    ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', 'سورة البقرة ٢٠١'],
    ['رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', 'سورة الإسراء ٢٤ · دعاء للوالدين'],
    ['اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي', 'رواه ابن ماجه'],
    ['اللَّهُمَّ تَقَبَّلْ مِنَّا صِيَامَنَا وَقِيَامَنَا وَرُكُوعَنَا وَسُجُودَنَا', 'دعاء عام'],
    ['اللَّهُمَّ بَلِّغْنَا رَمَضَانَ، وَأَعِنَّا عَلَى صِيَامِهِ وَقِيَامِهِ، وَتَقَبَّلْهُ مِنَّا', 'دعاء عام'],
    ['اللَّهُمَّ أَعْتِقْ رَقَبَتِي مِنَ النَّارِ، وَاجْعَلْنِي مِنْ عُتَقَائِكَ فِي هَذَا الشَّهْرِ', 'دعاء عام'],
    ['اللَّهُمَّ اجْعَلْ خَيْرَ عُمُرِي آخِرَهُ، وَخَيْرَ عَمَلِي خَاتِمَتَهُ، وَخَيْرَ أَيَّامِي يَوْمَ أَلْقَاكَ', 'دعاء عام']
  ];

  var DEFAULT = {
    lat: 31.35, lon: 31.75, place: 'فارسكور', method: 'egypt', adhan: 'adhan', theme: 'night',
    suhoor: { on: false, h: 3, m: 30, snd: 'mesa' },
    khatma: '000000000000000000000000000000', seen: false
  };

  var S = load();
  var duaIdx = dayOfYear(Date.now()) % DUAS.length;
  var fired = {};
  var suhoorFired = '';
  var drumPlaying = false;

  function load() {
    var d = JSON.parse(JSON.stringify(DEFAULT));
    try {
      var raw = localStorage.getItem('nour');
      if (raw) {
        var o = JSON.parse(raw);
        for (var k in o) if (o.hasOwnProperty(k)) d[k] = o[k];
      }
    } catch (e) {}
    return d;
  }
  function save() { try { localStorage.setItem('nour', JSON.stringify(S)); } catch (e) {} }

  // ---- time zone handling: times belong to the chosen place, not to the phone ----
  var zoneCache = {};
  function zoneName() {
    if (S.place === 'فارسكور') return 'Africa/Cairo';
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo'; }
    catch (e) { return 'Africa/Cairo'; }
  }
  function zoneOffset(tz, instant) {
    if (!zoneCache) zoneCache = {};
    var key = tz + '|' + Math.floor(instant / 900000);
    if (zoneCache[key] !== undefined) return zoneCache[key];
    var off = 0;
    try {
      var dtf = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit' });
      var p = {};
      dtf.formatToParts(new Date(instant)).forEach(function (x) { p[x.type] = x.value; });
      var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second);
      off = asUTC - Math.floor(instant / 1000) * 1000;
    } catch (e) { off = 0; }
    zoneCache[key] = off;
    return off;
  }
  function wall(instant) {
    var sh = new Date(instant + zoneOffset(zoneName(), instant));
    return { y: sh.getUTCFullYear(), mo: sh.getUTCMonth(), d: sh.getUTCDate(),
             H: sh.getUTCHours(), M: sh.getUTCMinutes() };
  }
  /** a Date whose local calendar fields are the chosen place's date (safe for date maths) */
  function zdate(instant) {
    var w = wall(instant);
    return new Date(w.y, w.mo, w.d, 12);
  }
  function dayOfYear(instant) {
    var w = wall(instant);
    var start = new Date(w.y, 0, 0);
    return Math.floor((new Date(w.y, w.mo, w.d, 12) - start) / 86400000);
  }
  function ceilMin(ms) { return Math.ceil(ms / 60000) * 60000; }
  function fmt(instant) {
    var w = wall(instant), h = w.H, m = w.M;
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + (m < 10 ? '0' + m : m) + ' ' + (h < 12 ? 'ص' : 'م');
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(instant) { var w = wall(instant); return w.y + '-' + (w.mo + 1) + '-' + w.d; }

  function timesOf(instant) {
    var m = METHODS[S.method] || METHODS.egypt;
    var w = wall(instant);
    return P.compute(w.y, w.mo + 1, w.d, S.lat, S.lon, m.f, m.i);
  }
  function todayTimes() { return timesOf(Date.now()); }
  function tomorrowTimes() { return timesOf(Date.now() + 86400000); }
  function sixTimes(t) {
    return [ceilMin(t.fajr), ceilMin(t.sunrise), ceilMin(t.dhuhr), ceilMin(t.asr), ceilMin(t.maghrib), ceilMin(t.isha)];
  }

  function hijriOf(instant) { return P.hijri(zdate(instant)); }
  function hijriText(instant) {
    var h = hijriOf(instant);
    return h[2] + ' ' + HIJRI_MONTHS[h[1] - 1] + ' ' + h[0] + ' هـ';
  }
  function gregorianText(instant) {
    var w = wall(instant);
    return w.d + ' ' + MONTHS[w.mo] + ' ' + w.y;
  }

  function updateLastTen() {
    var el = document.getElementById('ltText');
    if (!el) return;
    var now = new Date();
    var day = ramadanDay(now.getTime());
    var out = '';
    if (day > 0) {
      out = 'احنا في يوم ' + day + ' من رمضان.';
      if (day >= 21) out += ' دي من العشر الأواخر — التماس ليلة القدر في الليالي الوترية.';
    } else {
      out = 'إحنا مش في رمضان دلوقتي — التنبيهات بترجع مع رمضان.';
    }
    var odd = [21,23,25,27,29,30], next = null;
    for (var k = 0; k < 90 && !next; k++) {
      var d = new Date(now.getTime() + k * 86400000);
      var h = hijriOf(d.getTime());
      if (h[1] === 9 && odd.indexOf(h[2]) >= 0) next = d;
    }
    if (next) out += ' أقرب ليلة وترية: ' + next.getDate() + '/' + (next.getMonth() + 1) + '.';
    el.textContent = out;
  }

  function ramadanDay(instant) { var h = hijriOf(instant); return h[1] === 9 ? h[2] : 0; }
  function daysToRamadan(instant) {
    if (ramadanDay(instant) > 0) return 0;
    var d = zdate(instant);
    for (var i = 1; i <= 400; i++) {
      d.setDate(d.getDate() + 1);
      var h = P.hijri(d);
      if (h[1] === 9 && h[2] === 1) return i;
    }
    return -1;
  }
  function statusLine(instant) {
    var rd = ramadanDay(instant);
    if (rd > 0) return 'اليوم ' + rd + ' من رمضان';
    var n = daysToRamadan(instant);
    return n > 0 ? 'فاضل ' + n + ' يوم على رمضان' : '';
  }

  function countdown() {
    var now = Date.now();
    var t = todayTimes();
    var fajr = ceilMin(t.fajr), maghrib = ceilMin(t.maghrib), imsaak = ceilMin(t.imsaak);
    var c = { label: '', target: 0, nextName: '', nextAt: 0 };
    if (now < imsaak) { c.label = 'باقي على الإمساك'; c.target = imsaak; }
    else if (now < maghrib) { c.label = 'باقي على الفطار'; c.target = maghrib; }
    else { c.label = 'باقي على الإمساك'; c.target = ceilMin(tomorrowTimes().imsaak); }
    var at = sixTimes(t);
    for (var i = 0; i < at.length; i++) {
      if (at[i] > now + 30000) { c.nextName = NAMES[i]; c.nextAt = at[i]; break; }
    }
    if (!c.nextName) { c.nextName = 'الفجر'; c.nextAt = ceilMin(tomorrowTimes().fajr); }
    return c;
  }

  // ---------- audio ----------
  var au = {
    chime1: document.getElementById('auChime1'),
    chime2: document.getElementById('auChime2'),
    adhan: document.getElementById('auAdhan'),
    drum: document.getElementById('auDrum')
  };
  function playSound(which) {
    if (which === 'silent' || !au[which]) return;
    try { au[which].currentTime = 0; au[which].play().catch(function () {}); } catch (e) {}
  }
  function unlockAudio() {
    try {
      var a = au.chime1;
      var p = a.play();
      if (p && p.then) p.then(function () { a.pause(); a.currentTime = 0; }).catch(function () {});
    } catch (e) {}
  }
  function notify(title, body) {
    try {
      if (window.Notification && Notification.permission === 'granted') {
        new Notification(title, { body: body, icon: 'icon-192.png', dir: 'rtl', lang: 'ar' });
      }
    } catch (e) {}
  }

  function startAlarm() {
    var which = (S.suhoor && S.suhoor.snd) || 'mesa';
    drumPlaying = true;
    if (which !== 'silent') {
      var el = which === 'mesa' ? au.drum : au[which];
      if (el) {
        try { el.loop = true; el.currentTime = 0; el.play().catch(function () {}); } catch (e) {}
      }
    }
    if (navigator.vibrate) navigator.vibrate([600, 400, 600, 400, 900]);
    notify('وقت السحور', 'اصحى يا نايم… ادعي ربك');
    document.getElementById('alarmBar').hidden = false;
  }
  function stopAlarm() {
    drumPlaying = false;
    [au.drum, au.chime1, au.chime2].forEach(function (el) {
      if (!el) return;
      try {
        el.pause(); el.currentTime = 0;
        if (el !== au.drum) el.loop = false;
      } catch (e) {}
    });
    if (navigator.vibrate) navigator.vibrate(0);
    document.getElementById('alarmBar').hidden = true;
  }

  // ---------- render ----------
  function two(v) { return v < 10 ? "0" + v : String(v); }

  function renderStatic() {
    var now = Date.now();
    document.getElementById('sub').innerHTML = hijriText(now) + '، ' + gregorianText(now) +
      (statusLine(now) ? '<br>' + statusLine(now) : '');
    document.getElementById('placeName').textContent = S.place;
    document.getElementById('methodNote').textContent =
      (METHODS[S.method] || METHODS.egypt).name + ' · محسوبة على جهازك بدون إنترنت';

    var t = todayTimes();
    var at = sixTimes(t);
    var next = countdown().nextAt;
    var ul = document.getElementById('prayers');
    ul.innerHTML = '';
    for (var i = 0; i < NAMES.length; i++) {
      var li = document.createElement('li');
      if (at[i] === next) li.className = 'on';
      li.innerHTML = '<span>' + NAMES[i] + '</span><span>' + fmt(at[i]) + '</span>';
      ul.appendChild(li);
    }
    var liIms = document.createElement('li');
    liIms.innerHTML = '<span>الإمساك</span><span>' + fmt(ceilMin(t.imsaak)) + '</span>';
    ul.appendChild(liIms);
    var liSh = document.createElement('li');
    liSh.innerHTML = '<span>السحور (وقت المنبه)</span><span>' + pad(S.suhoor.h) + ':' + pad(S.suhoor.m) + '</span>';
    ul.appendChild(liSh);
    document.getElementById('imsak').textContent =
      'الإمساك هو لحظة وقف الأكل، وهي قبل الفجر بعشر دقايق. وقت السحور اللي فوق هو وقت المنبه اللي إنت ظبطه. • التاريخ الهجري تقريبي وقد يختلف يوم عن الرؤية';

    renderKhatma();
    renderDua();
    renderSettings();
  }

  function renderDua() {
    updateLastTen();
    var d = DUAS[duaIdx % DUAS.length];
    document.getElementById('duaText').textContent = d[0];
    document.getElementById('duaSrc').textContent = d[1];
  }

  function khatmaDone() {
    var n = 0;
    for (var i = 0; i < S.khatma.length; i++) if (S.khatma.charAt(i) === '1') n++;
    return n;
  }

  function renderKhatma() {
    var done = khatmaDone();
    document.getElementById('khatmaInfo').textContent = 'خلصت ' + done + ' من 30 جزء  •  فاضل ' +
      (30 - done) + ' جزء' + (done > 0 ? '  •  حوالي ' + (done * 20) + ' صفحة' : '');
    document.getElementById('khatmaBar').style.width = (done / 30 * 100) + '%';
    var g = document.getElementById('juzGrid');
    if (g.children.length !== 30) {
      g.innerHTML = '';
      for (var i = 0; i < 30; i++) {
        (function (idx) {
          var b = document.createElement('button');
          b.textContent = idx + 1;
          b.onclick = function () {
            var a = S.khatma.split('');
            a[idx] = a[idx] === '1' ? '0' : '1';
            S.khatma = a.join('');
            save();
            renderKhatma();
          };
          g.appendChild(b);
        })(i);
      }
    }
    for (var k = 0; k < 30; k++) {
      g.children[k].className = S.khatma.charAt(k) === '1' ? 'on' : '';
    }
  }

  function applyTheme() {
    document.body.className = 'theme-' + (S.theme || 'night');
    var row = document.getElementById('themeRow');
    if (row) {
      for (var i = 0; i < row.children.length; i++) {
        var b = row.children[i];
        b.className = 'pill' + (b.getAttribute('data-theme') === (S.theme || 'night') ? ' on' : '');
      }
    }
  }

  function renderSettings() {
    applyTheme();
    document.getElementById('method').value = S.method;
    document.getElementById('adhan').value = S.adhan;
    document.getElementById('suhoorTime').value = pad(S.suhoor.h) + ':' + pad(S.suhoor.m);
    document.getElementById('suhoorSnd').value = S.suhoor.snd || 'mesa';
    var b = document.getElementById('btnSuhoor');
    b.textContent = S.suhoor.on ? 'المنبه: شغال' : 'المنبه: مقفول';
    b.className = 'pill' + (S.suhoor.on ? ' on' : '');
    document.getElementById('locNote').textContent = S.place === 'فارسكور'
      ? 'الإحداثيات: 31.35 شمال، 31.75 شرق'
      : 'الإحداثيات: ' + S.lat.toFixed(3) + ' شمال، ' + S.lon.toFixed(3) + ' شرق';
  }

  // ---- current temperature (Open-Meteo, no key) and battery ----
  var wxTemp = null;
  var wxBatt = null;

  function loadTemp() {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + S.lat + '&longitude=' + S.lon +
      '&current=temperature_2m&timezone=auto';
    fetch(url).then(function (r) { return r.json(); }).then(function (j) {
      var v = j && j.current && j.current.temperature_2m;
      wxTemp = (typeof v === 'number') ? Math.round(v) : null;
      renderWx();
    }).catch(function () { wxTemp = null; renderWx(); });
  }

  function loadBattery() {
    if (!navigator.getBattery) return;
    navigator.getBattery().then(function (b) {
      var upd = function () { wxBatt = Math.round(b.level * 100); renderWx(); };
      upd();
      b.addEventListener('levelchange', upd);
    }).catch(function () {});
  }

  function renderWx() {
    var el = document.getElementById('wx');
    if (!el) return;
    var parts = [];
    parts.push(wxTemp === null ? '—' : wxTemp + '°');
    if (wxBatt !== null) parts.push('بطارية ' + wxBatt + '%');
    el.textContent = parts.join('  ·  ');
  }

  function tick() {
    var now = Date.now();
    var c = countdown();
    var remain = Math.max(0, c.target - now);
    var s = Math.floor(remain / 1000);
    var txt = Math.floor(s / 3600) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60);
    document.getElementById('count').textContent = txt;
    document.getElementById('cdLabel').textContent = c.label;
    document.getElementById('cdTarget').textContent = 'الساعة ' + fmt(c.target);
    document.getElementById('cdNext').textContent = c.nextName + ' ' + fmt(c.nextAt);
    checkPrayers(now);
    checkSuhoor(now);
  }

  function checkPrayers(now) {
    var at = sixTimes(todayTimes());
    var key0 = dayKey(now);
    for (var i = 0; i < at.length; i++) {
      if (i === 1) continue;
      var key = key0 + '|' + i;
      if (!fired[key] && now >= at[i] && now - at[i] < 120000) {
        fired[key] = 1;
        playSound(S.adhan);
        notify('حان وقت ' + NAMES[i], S.place + ' · ' + fmt(at[i]));
      }
    }
  }

  function checkSuhoor(now) {
    if (!S.suhoor.on) return;
    var w = wall(now);
    var key = dayKey(now) + '|' + S.suhoor.h + ':' + S.suhoor.m;
    if (suhoorFired === key) return;
    if (w.H === S.suhoor.h && w.M === S.suhoor.m) {
      suhoorFired = key;
      startAlarm();
    }
  }

  // ---------- events ----------
  document.getElementById('nextDua').onclick = function () { duaIdx++; renderDua(); };
  document.getElementById('btnFaraskour').onclick = function () {
    S.lat = 31.35; S.lon = 31.75; S.place = 'فارسكور'; save(); renderStatic(); tick(); loadTemp();
  };
  document.getElementById('btnHere').onclick = function () {
    if (!navigator.geolocation) { alert('المتصفح ده مش بيدعم تحديد الموقع'); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      useCoords(pos.coords.latitude, pos.coords.longitude);
    }, function () {
      alert('مقدرتش أجيب موقعك. ممكن تفضل على فارسكور.');
    }, { timeout: 10000, maximumAge: 600000 });
  };
  function useCoords(lat, lon) {
    S.lat = lat; S.lon = lon; S.place = 'موقعك الحالي';
    var inEgypt = lat > 22 && lat < 32 && lon > 24 && lon < 36.5;
    if (!inEgypt && S.method === 'egypt') S.method = 'mwl';
    save(); renderStatic(); tick(); loadTemp();
  }
  document.getElementById('method').onchange = function () { S.method = this.value; save(); renderStatic(); tick(); };
  (function () {
    var row = document.getElementById('themeRow');
    for (var i = 0; i < row.children.length; i++) {
      (function (btn) {
        btn.onclick = function () {
          S.theme = btn.getAttribute('data-theme');
          save();
          applyTheme();
        };
      })(row.children[i]);
    }
  })();
  document.getElementById('adhan').onchange = function () { S.adhan = this.value; save(); playSound(S.adhan); };
  document.getElementById('btnTestAdhan').onclick = function () {
    if (S.adhan === 'silent') { playSound('chime1'); return; }
    playSound(S.adhan);
  };
  document.getElementById('btnNotify').onclick = function () {
    if (!window.Notification) { alert('المتصفح ده مش بيدعم الإشعارات'); return; }
    Notification.requestPermission();
  };
  document.getElementById('suhoorTime').onchange = function () {
    var p = this.value.split(':');
    S.suhoor.h = parseInt(p[0], 10); S.suhoor.m = parseInt(p[1], 10); save();
  };
  document.getElementById('suhoorSnd').onchange = function () {
    S.suhoor.snd = this.value; save(); unlockAudio();
    if (this.value !== 'silent') playSound(this.value === 'mesa' ? 'drum' : this.value);
  };
  document.getElementById('btnSuhoor').onclick = function () {
    S.suhoor.on = !S.suhoor.on; save(); renderSettings(); unlockAudio();
  };
  document.getElementById('btnTestDrum').onclick = function () {
    unlockAudio();
    startAlarm();
    setTimeout(function () { if (drumPlaying) stopAlarm(); }, 12000);
  };
  document.getElementById('btnAutoSuhoor').onclick = function () {
    var d = new Date(ceilMin(todayTimes().imsaak) - 30 * 60000);
    S.suhoor.h = d.getHours(); S.suhoor.m = d.getMinutes(); S.suhoor.on = true;
    save(); renderSettings();
    alert('المنبه اتظبط على ' + fmt(d.getTime()));
  };
  document.getElementById('btnStopAlarm').onclick = stopAlarm;

  document.addEventListener('click', function once() {
    unlockAudio();
    document.removeEventListener('click', once);
  });

  // first visit: try the visitor's own location once, silently fall back to Faraskour
  if (!S.seen) {
    S.seen = true; save();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function (pos) {
        if (S.place === 'فارسكور') useCoords(pos.coords.latitude, pos.coords.longitude);
      }, function () {}, { timeout: 6000, maximumAge: 600000 });
    }
  }

  applyTheme();
  renderStatic();
  tick();
  loadTemp();
  loadBattery();
  setInterval(tick, 1000);
  setInterval(loadTemp, 15 * 60 * 1000);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
