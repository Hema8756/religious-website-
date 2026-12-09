// ============================================================
// home.js — الصفحة الرئيسية: مواقيت الصلاة (القاهرة) + آية اليوم
// + معاينة أذكار + الشريط العلوي (التاريخ الهجري والصلاة القادمة)
// مواقيت الصلاة من Aladhan API — القاهرة، طريقة الهيئة المصرية
// العامة للمساحة (method=5) — وتُحفظ في localStorage لليوم نفسه
// ============================================================
(function () {
  "use strict";

  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  var AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var AR_WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var CACHE_KEY = "noor_prayer_v1";
  var API_URL = "https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5";

  // ترتيب الصلوات كما تظهر في الشبكة (الشروق للعرض فقط)
  var PRAYERS = [
    { key: "Fajr",    name: "الفجر" },
    { key: "Sunrise", name: "الشروق" },
    { key: "Dhuhr",   name: "الظهر" },
    { key: "Asr",     name: "العصر" },
    { key: "Maghrib", name: "المغرب" },
    { key: "Isha",    name: "العشاء" }
  ];

  function toArDigits(str) {
    return String(str).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }

  function $(id) { return document.getElementById(id); }

  // "05:07" (24h) ← "٥:٠٧ ص"
  function formatTime12(hhmm) {
    if (!hhmm) return "—";
    var parts = hhmm.split(":");
    var h = parseInt(parts[0], 10);
    var m = parts[1] || "00";
    var suffix = h < 12 ? "ص" : "م";
    var h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return toArDigits(h12 + ":" + m) + " " + suffix;
  }

  function toMinutes(hhmm) {
    var parts = hhmm.split(":");
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  }

  function todayKey(d) {
    var dd = d.getDate();
    var mm = d.getMonth() + 1;
    var yyyy = d.getFullYear();
    return (dd < 10 ? "0" + dd : dd) + "-" + (mm < 10 ? "0" + mm : mm) + "-" + yyyy;
  }

  function gregDateAr(d) {
    return AR_WEEKDAYS[d.getDay()] + " " + toArDigits(d.getDate()) + " " + AR_MONTHS[d.getMonth()] + " " + toArDigits(d.getFullYear());
  }

  // ---------- آية اليوم (تتغير كل يوم) ----------
  var VERSES = [
    { text: "﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾", ref: "سورة الشرح — الآيتان ٥ و ٦" },
    { text: "﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾", ref: "سورة الرعد — الآية ٢٨" },
    { text: "﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا﴾", ref: "سورة الطلاق — الآية ٢" },
    { text: "﴿إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾", ref: "سورة البقرة — الآية ١٥٣" },
    { text: "﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾", ref: "سورة طه — الآية ١١٤" },
    { text: "﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾", ref: "سورة البقرة — الآية ٢٠١" },
    { text: "﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾", ref: "سورة البقرة — الآية ١٥٢" }
  ];

  function initVerseOfDay() {
    var textEl = $("verseText");
    var refEl = $("verseRef");
    if (!textEl || !refEl) return;
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    var dayOfYear = Math.floor((now - start) / 86400000);
    var v = VERSES[dayOfYear % VERSES.length];
    textEl.textContent = v.text;
    refEl.textContent = v.ref;
  }

  // ---------- معاينة أذكار (أول ٣ أذكار قصيرة من أذكار الصباح) ----------
  function initAdhkarPreview() {
    var listEl = $("adhkarPreviewList");
    if (!listEl) return;
    try {
      if (typeof azkarStaticData === "undefined" || !azkarStaticData.morning || !azkarStaticData.morning.items) return;
      var items = azkarStaticData.morning.items;
      var shown = 0;
      var html = "";
      for (var i = 0; i < items.length && shown < 3; i++) {
        var it = items[i];
        if (!it.text || it.text.length > 160) continue;
        shown++;
        html += '<div class="preview-zikr-card">' +
          '<p class="preview-zikr-text">' + it.text + "</p>" +
          '<span class="preview-zikr-count">× ' + toArDigits(it.count || 1) + "</span>" +
          "</div>";
      }
      if (html) listEl.innerHTML = html;
    } catch (e) { /* يفضل إخفاء القسم بهدوء بدل كسر الصفحة */ }
  }

  // ---------- مواقيت الصلاة ----------
  var cachedData = null;

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (data && data.date === todayKey(new Date())) return data;
    } catch (e) {}
    return null;
  }

  function saveCache(data) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function renderPrayerGrid(timings, nextKey) {
    var grid = $("prayerGrid");
    if (!grid || !timings) return;
    var html = "";
    for (var i = 0; i < PRAYERS.length; i++) {
      var p = PRAYERS[i];
      var t = timings[p.key];
      var isNext = p.key === nextKey;
      html += '<div class="prayer-card' + (isNext ? " next" : "") + '">' +
        '<span class="prayer-name">' + p.name + "</span>" +
        '<span class="prayer-time">' + formatTime12(t) + "</span>" +
        (isNext ? '<span class="prayer-next-badge">القادمة</span>' : "") +
        "</div>";
    }
    grid.innerHTML = html;
  }

  function renderTopStrip(data) {
    var hijriEl = $("hijriDate");
    var gregEl = $("gregDate");
    if (!hijriEl || !gregEl) return;
    var now = new Date();
    gregEl.textContent = gregDateAr(now);
    if (data && data.hijri) {
      hijriEl.textContent = toArDigits(data.hijri.day) + " " + data.hijri.month + " " + toArDigits(data.hijri.year) + "هـ";
    } else {
      hijriEl.textContent = "";
    }
  }

  // الصلاة القادمة (بدون الشروق) + العد التنازلي بالثواني
  var lastNextKey = null;

  function nextPrayer(timings) {
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var order = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
    for (var i = 0; i < order.length; i++) {
      var t = timings[order[i]];
      if (t && toMinutes(t) > nowMin) {
        return { key: order[i], minutesLeft: toMinutes(t) - nowMin, tomorrow: false };
      }
    }
    // بعد العشاء: الفجر غدًا (بنفس توقيت فجر اليوم تقريبًا)
    var fajr = timings.Fajr ? toMinutes(timings.Fajr) : 5 * 60 + 7;
    return { key: "Fajr", minutesLeft: (24 * 60 - nowMin) + fajr, tomorrow: true };
  }

  function prayerName(key) {
    for (var i = 0; i < PRAYERS.length; i++) {
      if (PRAYERS[i].key === key) return PRAYERS[i].name;
    }
    return "";
  }

  function tickCountdown() {
    var labelEl = $("nextPrayerLabel");
    var timeEl = $("nextPrayerTime");
    if (!labelEl || !timeEl) return;
    if (!cachedData || !cachedData.timings) {
      labelEl.textContent = "مواقيت الصلاة";
      timeEl.textContent = "جارٍ التحميل…";
      return;
    }
    var np = nextPrayer(cachedData.timings);
    var now = new Date();
    var totalSec = np.minutesLeft * 60 - now.getSeconds();
    if (totalSec < 0) totalSec = 0;
    var h = Math.floor(totalSec / 3600);
    var m = Math.floor((totalSec % 3600) / 60);
    var s = totalSec % 60;
    var countdown = h > 0
      ? toArDigits(h) + ":" + toArDigits(m < 10 ? "0" + m : m) + ":" + toArDigits(s < 10 ? "0" + s : s)
      : toArDigits(m) + ":" + toArDigits(s < 10 ? "0" + s : s);
    labelEl.textContent = "الصلاة القادمة: " + prayerName(np.key) + (np.tomorrow ? " (غدًا)" : "");
    timeEl.textContent = "بعد " + countdown;
    // إعادة رسم الشبكة فقط عند تغيّر الصلاة القادمة
    if (np.key !== lastNextKey) {
      lastNextKey = np.key;
      renderPrayerGrid(cachedData.timings, np.key);
    }
  }

  function applyPrayerData(data) {
    cachedData = data;
    renderTopStrip(data);
    var note = $("prayerNote");
    if (note) {
      note.textContent = data && data.hijri
        ? "مواقيت القاهرة — الهيئة المصرية العامة للمساحة"
        : "مواقيت القاهرة — تحقق من الاتصال لتحديثها";
    }
    tickCountdown();
  }

  function loadPrayerTimes() {
    var cached = readCache();
    if (cached) {
      applyPrayerData(cached);
      return; // مواقيت اليوم محفوظة — لا حاجة للشبكة
    }
    // محاولة الجلب من الشبكة
    if (typeof fetch === "undefined") { applyPrayerData(null); return; }
    fetch(API_URL)
      .then(function (res) { return res.json(); })
      .then(function (json) {
        if (!json || json.status !== "OK" || !json.data || !json.data.timings) throw new Error("bad response");
        var d = json.data;
        var data = {
          date: d.date.gregorian.date, // DD-MM-YYYY
          timings: d.timings,
          hijri: d.date.hijri ? {
            day: d.date.hijri.day,
            month: d.date.hijri.month.ar,
            year: d.date.hijri.year
          } : null
        };
        saveCache(data);
        applyPrayerData(data);
      })
      .catch(function () {
        // بلا شبكة وبلا كاش: اعرض التاريخ الميلادي فقط ورسالة لطيفة
        applyPrayerData(null);
        var note = $("prayerNote");
        if (note) note.textContent = "تعذّر تحميل مواقيت اليوم — تحقق من الاتصال بالإنترنت";
      });
  }

  // ---------- القائمة الجانبية (الأقسام + المطور) ----------
  function initDrawer() {
    var menuBtn = $("menuBtn");
    var drawer = $("sideDrawer");
    var overlay = $("drawerOverlay");
    var closeBtn = $("drawerCloseBtn");
    var devBtn = $("developerBtn");
    if (!menuBtn || !drawer || !overlay) return;
    function openDrawer() {
      drawer.classList.add("open");
      overlay.classList.add("open");
      document.body.classList.add("drawer-open");
    }
    function closeDrawer() {
      drawer.classList.remove("open");
      overlay.classList.remove("open");
      document.body.classList.remove("drawer-open");
    }
    menuBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeDrawer();
    });
    var links = drawer.querySelectorAll("a.drawer-link");
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", closeDrawer);
    }
    // زر المطور يفتح النافذة المنبثقة (يوصلها common.js) ويقفل الدرج
    if (devBtn) devBtn.addEventListener("click", closeDrawer);
  }

  // ---------- تشغيل ----------
  initVerseOfDay();
  initAdhkarPreview();
  initDrawer();
  loadPrayerTimes();
  renderTopStrip(null); // التاريخ الميلادي فورًا حتى قبل وصول الهجري
  setInterval(tickCountdown, 1000);
})();
