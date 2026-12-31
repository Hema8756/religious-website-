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
  var CACHE_KEY = "noor_prayer_v2";
  var GOVS = {
    "القاهرة":"Cairo","الجيزة":"Giza","الإسكندرية":"Alexandria","الدقهلية":"Mansoura",
    "البحر الأحمر":"Hurghada","البحيرة":"Damanhur","الفيوم":"Faiyum","الغربية":"Tanta",
    "الإسماعيلية":"Ismailia","المنوفية":"Shibin El Kom","القليوبية":"Banha","الشرقية":"Zagazig",
    "أسوان":"Aswan","أسيوط":"Asyut","بني سويف":"Beni Suef","بورسعيد":"Port Said",
    "دمياط":"Damietta","جنوب سيناء":"Sharm El Sheikh","المنيا":"Minya","قنا":"Qena",
    "سوهاج":"Sohag","الأقصر":"Luxor","السويس":"Suez","كفر الشيخ":"Kafr El Sheikh",
    "مطروح":"Marsa Matruh","شمال سيناء":"Arish","الوادي الجديد":"Kharga"
  };
  function currentGov() {
    var g = null;
    try { g = localStorage.getItem("noor_gov"); } catch (e) {}
    return (g && GOVS[g]) ? g : "القاهرة";
  }
  function apiUrl() {
    return "https://api.aladhan.com/v1/timingsByCity?city=" +
      encodeURIComponent(GOVS[currentGov()]) + "&country=Egypt&method=5";
  }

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
    var g = $("greetingTitle");
    if (g) g.textContent = new Date().getHours() < 12 ? "صباح النور والطمأنينة" : "مساء النور والطمأنينة";
    var shareBtn = $("verseShareBtn"), saveBtn = $("verseSaveBtn");
    if (shareBtn) shareBtn.addEventListener("click", function () {
      var msg = v.text + "\n" + v.ref + "\nمن موقع نور الإيمان";
      if (navigator.share) navigator.share({ text: msg }).catch(function () {});
      else window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
    });
    if (saveBtn) saveBtn.addEventListener("click", function () {
      try { localStorage.setItem("noor_saved_verse", JSON.stringify(v)); } catch (e) {}
      saveBtn.style.color = "#0B7A55"; saveBtn.title = "تم حفظ الآية";
    });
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
      if (data && data.date === todayKey(new Date()) && data.gov === currentGov()) return data;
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
        '<span class="prayer-icon">' + prayerIcon(p.key) + "</span>" +
        '<span class="prayer-name">' + p.name + "</span>" +
        '<span class="prayer-time">' + formatTime12(t) + "</span>" +
        (isNext ? '<span class="prayer-next-badge">القادمة</span>' : "") +
        "</div>";
    }
    grid.innerHTML = html;
  }

  function prayerIcon(key) {
    var sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    var rise = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 17a6 6 0 0 1 12 0"/><path d="M12 5V2M4.5 8.5L3 7M19.5 8.5L21 7M2 21h20M2 17h2M20 17h2"/></svg>';
    var moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    var cloud = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M2.5 8H4M4.2 4.2l1 1"/><path d="M10 20h8.5a3.5 3.5 0 0 0 .6-6.95A5 5 0 0 0 9.6 15 3 3 0 0 0 10 20z"/></svg>';
    return { Fajr: moon, Sunrise: rise, Dhuhr: sun, Asr: cloud, Maghrib: rise, Isha: moon }[key] || sun;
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
    labelEl.textContent = "صلاة " + prayerName(np.key) + (np.tomorrow ? " (غدًا)" : "");
    timeEl.textContent = "متبقي على الأذان";
    var pad = function (n) { return toArDigits(n < 10 ? "0" + n : n); };
    if ($("cdH")) $("cdH").textContent = pad(h);
    if ($("cdM")) $("cdM").textContent = pad(m);
    if ($("cdS")) $("cdS").textContent = pad(s);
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
        ? "مواقيت " + currentGov() + " — الهيئة المصرية العامة للمساحة"
        : "مواقيت " + currentGov() + " — تحقق من الاتصال لتحديثها";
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
    fetch(apiUrl())
      .then(function (res) { return res.json(); })
      .then(function (json) {
        if (!json || json.status !== "OK" || !json.data || !json.data.timings) throw new Error("bad response");
        var d = json.data;
        var data = {
          gov: currentGov(),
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

  function initGovSelect() {
    var sel = $("govSelect");
    var loc = $("prayerLocationName");
    if (loc) loc.textContent = currentGov() + "، مصر";
    if (!sel) return;
    sel.value = currentGov();
    sel.addEventListener("change", function () {
      try { localStorage.setItem("noor_gov", sel.value); } catch (e) {}
      if (loc) loc.textContent = sel.value + "، مصر";
      cachedData = null; lastNextKey = null;
      loadPrayerTimes();
    });
  }

  function initDevOpenButtons() {
    var btns = document.querySelectorAll(".dev-open-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var b = $("developerBtn");
        if (b) b.click();
      });
    }
  }

  // ---------- تشغيل ----------
  initVerseOfDay();
  initAdhkarPreview();
  // القائمة الجانبية بقت في common.js لكل الصفحات
  initGovSelect();
  initDevOpenButtons();
  loadPrayerTimes();
  renderTopStrip(null); // التاريخ الميلادي فورًا حتى قبل وصول الهجري
  setInterval(tickCountdown, 1000);
})();
