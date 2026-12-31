(function () {
  "use strict";

  var themeToggleBtn = document.getElementById("themeToggleBtn");

  // ---------- الثيمات: فاتح / دارك من نفس الهوية الزمردية ----------
  var THEMES = [
    { id: "noor",      name: "فاتح", cls: "theme-noor",           themeColor: "#0B5D43",
      accents: ["emerald"], defaultAccent: "emerald" },
    { id: "noor-dark", name: "دارك", cls: "theme-noor noor-dark", themeColor: "#071A12",
      accents: ["emerald"], defaultAccent: "emerald" }
  ];
  var MOON_ICON = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
  var SUN_ICON = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

  function getTheme(id) {
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return THEMES[i];
    }
    return THEMES[0];
  }

  function updateThemeIcon(theme) {
    if (!themeToggleBtn) return;
    var content = themeToggleBtn.querySelector(".btn-content");
    if (!content) return;
    var isLightTheme = theme.id === "noor";
    content.innerHTML = (isLightTheme ? SUN_ICON : MOON_ICON) +
      '<span class="theme-name-label">' + theme.name + '</span>';
    themeToggleBtn.title = "الثيم الحالي: " + theme.name + " — اضغط للتبديل";
  }

  function applyTheme(id) {
    var theme = getTheme(id);
    document.body.classList.remove("light-theme", "theme-green", "theme-sand", "sand-dark", "theme-noor", "noor-dark");
    theme.cls.split(" ").forEach(function(c){ if(c) document.body.classList.add(c); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.themeColor);
    try { localStorage.setItem("site_theme", theme.id); } catch (e) {}
    updateThemeIcon(theme);
    syncAccentWithTheme(theme);
    return theme;
  }

  function initTheme() {
    var saved = null;
    try {
      // ترحيل مرة واحدة: الهوية الجديدة بقت الافتراضية باختيار المطوّر
      if (!localStorage.getItem("site_theme_noor_default")) {
        localStorage.setItem("site_theme_noor_default", "1");
        localStorage.setItem("site_theme", "noor");
      }
      saved = localStorage.getItem("site_theme");
    } catch (e) {}
    applyTheme(saved || "noor");
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      var current = null;
      try { current = localStorage.getItem("site_theme"); } catch (e) {}
      var idx = 0;
      for (var i = 0; i < THEMES.length; i++) {
        if (THEMES[i].id === current) { idx = i; break; }
      }
      applyTheme(THEMES[(idx + 1) % THEMES.length].id);
    });
  }
  initTheme();

  // ---------- لون التمييز: ذهبي / زمردي / فيروزي / وردي / أزرق / بنفسجي / أبيض ----------
  var ACCENTS = [
    { id: "gold",    name: "ذهبي",   main: "#C9A227", bright: "#E9CB6E" },
    { id: "emerald", name: "زمردي",  main: "#2FA97C", bright: "#5ED3A5" },
    { id: "teal",    name: "فيروزي", main: "#2AA5A0", bright: "#6ED3CE" },
    { id: "rose",    name: "وردي",   main: "#C25E7E", bright: "#E89AAF" },
    { id: "blue",    name: "أزرق",   main: "#4A7FD6", bright: "#7FA8E8" },
    { id: "violet",  name: "بنفسجي", main: "#8A63D2", bright: "#B18FE8" },
    { id: "white",   name: "أبيض",   main: "#EDEDED", bright: "#FFFFFF" }
  ];
  var DROP_ICON = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>';

  function currentTheme() {
    var saved = null;
    try { saved = localStorage.getItem("site_theme"); } catch (e) {}
    return getTheme(saved || "noor");
  }

  function themeAccents(theme) {
    return (theme && theme.accents) ? theme.accents
      : ["gold", "emerald", "teal", "rose", "blue", "violet"];
  }

  function themeDefaultAccent(theme) {
    return (theme && theme.defaultAccent) ? theme.defaultAccent : "gold";
  }

  // لما الثيم يتغير: نعيد بناء نقط اختيار اللون عشان تظهر ألوان الثيم بس،
  // ولو لون التمييز الحالي مش متناسق مع الثيم الجديد نرجّعه للون الافتراضي بتاعه
  function renderAccentDots(theme) {
    var panel = document.getElementById("accentPanel");
    if (!panel) return;
    theme = theme || currentTheme();
    var allowed = themeAccents(theme);
    var html = "";
    for (var i = 0; i < ACCENTS.length; i++) {
      if (allowed.indexOf(ACCENTS[i].id) === -1) continue;
      html += '<button type="button" class="accent-dot" data-accent="' + ACCENTS[i].id +
        '" title="' + ACCENTS[i].name + '" aria-label="لون ' + ACCENTS[i].name + '"' +
        ' style="background: linear-gradient(135deg, ' + ACCENTS[i].bright + ', ' + ACCENTS[i].main + ')"></button>';
    }
    panel.innerHTML = html;
  }

  function syncAccentWithTheme(theme) {
    theme = theme || currentTheme();
    var saved = null;
    try { saved = localStorage.getItem("site_accent"); } catch (e) {}
    renderAccentDots(theme);
    applyAccent(saved || themeDefaultAccent(theme));
  }

  function applyAccent(id) {
    var theme = currentTheme();
    var allowed = themeAccents(theme);
    if (allowed.indexOf(id) === -1) id = themeDefaultAccent(theme);
    document.body.setAttribute("data-accent", id);
    try { localStorage.setItem("site_accent", id); } catch (e) {}
    var panel = document.getElementById("accentPanel");
    if (panel) {
      var dots = panel.querySelectorAll(".accent-dot");
      for (var j = 0; j < dots.length; j++) {
        if (dots[j].dataset.accent === id) dots[j].classList.add("active");
        else dots[j].classList.remove("active");
      }
    }
  }

  function initAccentPicker() {
    var tools = document.querySelector(".top-bar-tools");
    if (!tools || !themeToggleBtn) return;
    var group = document.createElement("div");
    group.className = "top-bar-group";
    tools.insertBefore(group, themeToggleBtn);
    group.appendChild(themeToggleBtn);
    var picker = document.createElement("div");
    picker.className = "accent-picker";
    picker.innerHTML = '<button type="button" class="accent-btn" id="accentToggleBtn" title="لون التمييز" aria-label="لون التمييز">' +
      '<span class="btn-content">' + DROP_ICON + '</span></button>' +
      '<div class="accent-panel" id="accentPanel"></div>';
    group.appendChild(picker);
    renderAccentDots();
    var toggleBtn = document.getElementById("accentToggleBtn");
    var panel = document.getElementById("accentPanel");
    toggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      panel.classList.toggle("open");
    });
    panel.addEventListener("click", function (e) {
      var dot = e.target.closest ? e.target.closest(".accent-dot") : null;
      if (dot) { applyAccent(dot.dataset.accent); panel.classList.remove("open"); }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest(".accent-picker")) panel.classList.remove("open");
    });
    var saved = null;
    try { saved = localStorage.getItem("site_accent"); } catch (err) {}
    applyAccent(saved || "gold");
  }
  // منتقي ألوان التمييز اتشال: الهوية ثابتة بثيمين بس

  var developerBtn = document.getElementById("developerBtn") || document.getElementById("developerCard");
  var devModalOverlay = document.getElementById("devModalOverlay");
  var closeDevModal = document.getElementById("closeDevModal");

  if (developerBtn && devModalOverlay) {
    developerBtn.addEventListener("click", function () {
      devModalOverlay.classList.add("open");
    });
    if (closeDevModal) {
      closeDevModal.addEventListener("click", function () {
        devModalOverlay.classList.remove("open");
      });
    }
    devModalOverlay.addEventListener("click", function (e) {
      if (e.target === devModalOverlay) devModalOverlay.classList.remove("open");
    });
  }

  // كارت المطور (Uiverse): الضغط على الكارت في الموبايل = تأثير الـ hover
  var devUiverseCard = document.getElementById("devUiverseCard");
  if (devUiverseCard) {
    devUiverseCard.addEventListener("click", function (e) {
      if (e.target.closest("a, button")) return;
      devUiverseCard.classList.toggle("tapped");
    });
  }


  // ---------- القائمة الجانبية (كل الصفحات) ----------
  var DRAWER_LINKS = [
    ["index.html", "الرئيسية", "الصفحة الرئيسية"],
    ["quran.html", "القرآن الكريم", "قراءة وتلاوة صوتية"],
    ["tafsir.html", "تفسير القرآن الكريم", "تفسير صوتي من عشرات المفسرين"],
    ["hadith.html", "الأحاديث النبوية", "موسوعة الدرر السنية"],
    ["zikr.html?cat=morning", "أذكار الصباح", "من الفجر إلى الشروق"],
    ["zikr.html?cat=evening", "أذكار المساء", "من العصر إلى الغروب"],
    ["zikr.html?cat=afterPrayer", "بعد الصلاة", "أذكار تُقال عقب كل صلاة"],
    ["zikr.html?cat=sleep", "أذكار النوم", "أذكار تُقال عند النوم"],
    ["zikr.html?cat=daily", "الحياة اليومية", "أذكار من حصن المسلم"],
    ["zikr.html?cat=misc", "أدعية متنوعة", "أدعية لمواقف مختلفة"],
    ["tasbih.html", "المسبحة", "مسبحة إلكترونية للأذكار"],
    ["index.html#prayerSection", "مواقيت الصلاة", "مواقيت محافظتك والعدّاد"],
    ["ramadan.html", "رمضان والعيدان", "أدعية رمضان وتكبيرات العيدين"]
  ];
  function ensureDrawer() {
    var drawer = document.getElementById("sideDrawer");
    var overlay = document.getElementById("drawerOverlay");
    if (drawer && overlay) return { drawer: drawer, overlay: overlay };
    overlay = document.createElement("div");
    overlay.className = "drawer-overlay"; overlay.id = "drawerOverlay";
    drawer = document.createElement("nav");
    drawer.className = "side-drawer"; drawer.id = "sideDrawer";
    drawer.setAttribute("aria-label", "أقسام الموقع");
    var current = (location.pathname.split("/").pop() || "index.html");
    var html = '<div class="drawer-head"><span class="drawer-title">أقسام الموقع</span>' +
      '<button class="drawer-close" id="drawerCloseBtn" type="button" aria-label="إغلاق القائمة">' +
      '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="drawer-links">';
    for (var i = 0; i < DRAWER_LINKS.length; i++) {
      var href = DRAWER_LINKS[i][0];
      var active = href.split("?")[0].split("#")[0] === current && href.indexOf("?") === -1 && href.indexOf("#") === -1;
      html += '<a class="drawer-link' + (active ? " active" : "") + '" href="' + href + '">' +
        '<span class="drawer-link-text"><span>' + DRAWER_LINKS[i][1] + '</span>' +
        '<span class="drawer-link-desc">' + DRAWER_LINKS[i][2] + '</span></span></a>';
    }
    html += '<a class="drawer-link" href="index.html#developer"><span class="drawer-link-text"><span>عن المطور</span>' +
      '<span class="drawer-link-desc">تواصل مع مطوّر التطبيق</span></span></a></div>';
    drawer.innerHTML = html;
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);
    return { drawer: drawer, overlay: overlay };
  }
  function openDrawer() {
    var d = ensureDrawer();
    d.drawer.classList.add("open");
    d.overlay.classList.add("open");
    document.body.classList.add("drawer-open");
  }
  function closeDrawer() {
    var drawer = document.getElementById("sideDrawer");
    var overlay = document.getElementById("drawerOverlay");
    if (drawer) drawer.classList.remove("open");
    if (overlay) overlay.classList.remove("open");
    document.body.classList.remove("drawer-open");
  }
  (function initDrawer() {
    var d = ensureDrawer();
    var menuBtn = document.getElementById("menuBtn");
    if (menuBtn) menuBtn.addEventListener("click", openDrawer);
    d.overlay.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
    d.drawer.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".drawer-close, a.drawer-link, #developerBtn")) closeDrawer();
    });
    if (location.hash === "#developer" && devModalOverlay) devModalOverlay.classList.add("open");
  })();

  // ---------- شريط التنقل السفلي (ثابت في كل الصفحات) ----------
  (function initBottomNav() {
    if (document.querySelector(".bottom-nav")) return;
    var items = [
      { href: "index.html", label: "الرئيسية", page: "index.html",
        icon: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>' },
      { href: "index.html#prayerSection", label: "المواقيت", page: "",
        icon: '<circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15.5 14"></polyline>' },
      { href: "quran.html", label: "المصحف", page: "quran.html",
        icon: '<path d="M12 6.5C10.8 5.5 9.2 5 7.5 5S4.2 5.5 3 6.5v13C4.2 18.5 5.8 18 7.5 18s3.3.5 4.5 1.5c1.2-1 2.8-1.5 4.5-1.5s3.3.5 4.5 1.5v-13C19.8 5.5 18.2 5 16.5 5S13.2 5.5 12 6.5z"></path><path d="M12 6.5v13"></path>' },
      { href: "zikr.html", label: "الأذكار", page: "zikr.html",
        icon: '<circle cx="12" cy="11" r="7.5" stroke-width="2.6" stroke-dasharray="0.1 3.9"></circle><path d="M12 18.5v3"></path>' },
      { href: "#", label: "المزيد", page: "", more: true,
        icon: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"></circle><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"></circle><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"></circle>' }
    ];
    var current = (location.pathname.split("/").pop() || "index.html").split("?")[0];
    var nav = document.createElement("nav");
    nav.className = "bottom-nav";
    nav.setAttribute("aria-label", "التنقل الرئيسي");
    var html = "";
    for (var i = 0; i < items.length; i++) {
      var secondary = ["tafsir.html","hadith.html","tasbih.html","ramadan.html"];
      var isActive = current === items[i].page || (items[i].more && secondary.indexOf(current) !== -1);
      html += '<a class="bottom-nav-item' + (isActive ? " active" : "") + '" href="' + items[i].href + '"' +
        (isActive ? ' aria-current="page"' : "") + (items[i].more ? ' data-more="1"' : "") + '>' +
        '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + items[i].icon + '</svg>' +
        "<span>" + items[i].label + "</span></a>";
    }
    nav.innerHTML = html;
    document.body.appendChild(nav);
    var moreBtn = nav.querySelector("[data-more]");
    if (moreBtn) moreBtn.addEventListener("click", function (e) {
      e.preventDefault();
      openDrawer();
    });
  })();

  // الخلفية نظيفة بلا كلمات عائمة

  // IndexedDB — تحديث الإصدار والمخازن
  var DB_NAME = "noor_al_iman_db";
  var DB_VERSION = 3;
  var dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error("IndexedDB Not Supported")); return; }
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains("fonts")) db.createObjectStore("fonts");
        if (!db.objectStoreNames.contains("customAzkar")) db.createObjectStore("customAzkar", { keyPath: "id" });
        if (!db.objectStoreNames.contains("reciters")) db.createObjectStore("reciters");
        if (!db.objectStoreNames.contains("hadithFavs")) db.createObjectStore("hadithFavs", { keyPath: "id" });
        if (!db.objectStoreNames.contains("hadithHistory")) db.createObjectStore("hadithHistory", { keyPath: "query" });
        // مخازن قسم التفسير
        if (!db.objectStoreNames.contains("tafasirList")) db.createObjectStore("tafasirList");
        if (!db.objectStoreNames.contains("tafsirFavs")) db.createObjectStore("tafsirFavs", { keyPath: "id" });
        if (!db.objectStoreNames.contains("tafsirHistory")) db.createObjectStore("tafsirHistory", { keyPath: "id" });
        if (!db.objectStoreNames.contains("tafsirState")) db.createObjectStore("tafsirState");
        if (!db.objectStoreNames.contains("tafsirCache")) db.createObjectStore("tafsirCache", { keyPath: "id" });
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbPromise;
  }

  function idbGet(store, key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, "readonly");
        var req = tx.objectStore(store).get(key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function idbSet(store, key, value) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, "readwrite");
        var req = key === null ? tx.objectStore(store).put(value) : tx.objectStore(store).put(value, key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function idbDelete(store, key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, "readwrite");
        var req = tx.objectStore(store).delete(key);
        req.onsuccess = function () { resolve(); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function idbGetAll(store) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, "readonly");
        var req = tx.objectStore(store).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  window.NoorDB = { get: idbGet, set: idbSet, del: idbDelete, getAll: idbGetAll };

  window.noorConfirm = function (message, onYes) {
    if (confirm(message)) onYes();
  };
})();

/* أنيميشن خفيف: ظهور تدريجي عند التمرير + نبضة أرقام العدّ */
(function () {
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* نبضة رقم العدّ في الأذكار */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".count-btn") : null;
    if (!btn || reduced) return;
    var badge = btn.querySelector(".count-badge");
    if (!badge) return;
    badge.classList.remove("pop");
    void badge.offsetWidth;
    badge.classList.add("pop");
  });

  /* نبضة رقم المسبحة عند تغيّره */
  var counter = document.getElementById("counterNumber");
  if (counter && !reduced && "MutationObserver" in window) {
    new MutationObserver(function () {
      counter.classList.remove("pop");
      void counter.offsetWidth;
      counter.classList.add("pop");
    }).observe(counter, { childList: true, characterData: true, subtree: true });
  }

  /* ظهور الكروت والأقسام عند دخولها الشاشة (مرة واحدة) */
  if (reduced || !("IntersectionObserver" in window)) return;
  var els = document.querySelectorAll(
    ".home-section, .prayer-card, .verse-card, .preview-zikr-card, .dua-card," +
    " .ramadan-countdown, .countdown-cell, .zikr-card, .quran-select-card," +
    " .surah-view-card, .tasbih-left, .tasbih-right, .home-top-strip"
  );
  if (!els.length) return;
  document.body.classList.add("js-anim");
  var vh = window.innerHeight || 800;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, i) {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = Math.min(i * 60, 240) + "ms";
      entry.target.classList.add("in");
      io.unobserve(entry.target);
      setTimeout(function () { entry.target.style.transitionDelay = ""; }, 800);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
  els.forEach(function (el) {
    /* ما هو ظاهر أصلًا يبقى ظاهرًا بدون وميض */
    if (el.getBoundingClientRect().top < vh * 0.92) return;
    el.classList.add("reveal");
    io.observe(el);
  });
})();
