/* Prayer time astronomy — same equations as the Android build. */
(function (root) {
  var DEG = Math.PI / 180;

  function mod360(x) { var r = x % 360; return r < 0 ? r + 360 : r; }

  function julianDay(y, m, d) { return Date.UTC(y, m - 1, d) / 86400000 + 2440587.5; }

  function sunPos(jd) {
    var n = jd - 2451545.0;
    var L = mod360(280.460 + 0.9856474 * n);
    var g = mod360(357.528 + 0.9856003 * n) * DEG;
    var lambda = mod360(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * DEG;
    var eps = (23.439 - 0.0000004 * n) * DEG;
    var decl = Math.asin(Math.sin(eps) * Math.sin(lambda));
    var ra = mod360(Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)) / DEG);
    var eq = 4 * (L - ra);
    while (eq > 20) eq -= 1440;
    while (eq < -20) eq += 1440;
    return [decl, eq];
  }

  function dhuhrUtc(jd0, lon) {
    var t = 12 - lon / 15;
    for (var i = 0; i < 3; i++) {
      var sp = sunPos(jd0 + t / 24);
      t = 12 - lon / 15 - sp[1] / 60;
    }
    return t;
  }

  function hourAngle(lat, decl, alt) {
    var c = (Math.sin(alt * DEG) - Math.sin(lat * DEG) * Math.sin(decl)) /
            (Math.cos(lat * DEG) * Math.cos(decl));
    if (c > 1 || c < -1) return NaN;
    return Math.acos(c) / DEG;
  }

  function toMs(jd0, hours) { return Math.round((jd0 - 2440587.5) * 86400000 + hours * 3600000); }

  function eventTime(jd0, lon, lat, noon, alt, morning) {
    var h = noon, ms = toMs(jd0, noon);
    for (var i = 0; i < 3; i++) {
      var sp = sunPos(jd0 + h / 24);
      var ha = hourAngle(lat, sp[0], alt);
      if (isNaN(ha)) return null;
      h = morning ? noon - ha / 15 : noon + ha / 15;
      ms = toMs(jd0, h);
    }
    return ms;
  }

  function compute(y, m, d, lat, lon, fajrAngle, ishaAngle) {
    var jd0 = julianDay(y, m, d);
    var noon = dhuhrUtc(jd0, lon);
    var sp = sunPos(jd0 + noon / 24);
    var declDeg = sp[0] / DEG;
    var asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat - declDeg) * DEG))) / DEG;
    var t = {};
    t.dhuhr = toMs(jd0, noon);
    t.sunrise = eventTime(jd0, lon, lat, noon, -0.833, true);
    t.maghrib = eventTime(jd0, lon, lat, noon, -0.833, false);
    t.fajr = eventTime(jd0, lon, lat, noon, -fajrAngle, true);
    t.isha = eventTime(jd0, lon, lat, noon, -ishaAngle, false);
    t.asr = eventTime(jd0, lon, lat, noon, asrAlt, false);
    t.imsaak = t.fajr - 10 * 60000;
    return t;
  }

  function toHijriTabular(gy, gm, gd) {
    var a = Math.floor((14 - gm) / 12), y2 = gy + 4800 - a, m2 = gm + 12 * a - 3;
    var jd = gd + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) -
             Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
    var l = jd - 1948440 + 10632;
    var n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    var j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
            Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
        Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    var m = Math.floor((24 * l) / 709);
    var dd = l - Math.floor((709 * m) / 24);
    var yy = 30 * n + j - 30;
    return [yy, m, dd];
  }

  var fmtCache = null;
  function hijri(date) {
    try {
      if (!fmtCache) fmtCache = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',
        { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
      var parts = fmtCache.formatToParts(new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12)));
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var y = parseInt(String(o.year).replace(/[^0-9]/g, ''), 10);
      return [y, parseInt(o.month, 10), parseInt(o.day, 10)];
    } catch (e) {
      return toHijriTabular(date.getFullYear(), date.getMonth() + 1, date.getDate());
    }
  }

  var api = { compute: compute, hijri: hijri, toHijriTabular: toHijriTabular };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PrayerCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
