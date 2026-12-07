(function () {
  "use strict";

  var TOTAL_MUSHAF_PAGES = 604;
  var MP3QURAN_API = "https://mp3quran.net/api/v3/reciters?language=ar";
  var LAST_SURAH_KEY = "noor_last_surah";
  var SITE_URL = "https://hema8756.github.io/religious-website-/";

  var recitersList = [];
  var filteredReciters = [];
  var surahs = null;
  var currentSurah = null;
  var surahPages = [];
  var currentPage = 0;
  var totalPages = 0;

  var els = {};

  function getLastSurah() {
    try {
      var saved = JSON.parse(localStorage.getItem(LAST_SURAH_KEY) || "null");
      if (saved && typeof saved.number === "number" && typeof saved.page === "number") return saved;
    } catch (e) {}
    return null;
  }

  function saveLastSurah() {
    if (!currentSurah || !surahPages.length) return;
    try {
      localStorage.setItem(LAST_SURAH_KEY, JSON.stringify({ number: currentSurah.number, page: surahPages[currentPage] }));
    } catch (e) {}
  }

  function surahPageList(surah) {
    var pages = [];
    surah.ayahs.forEach(function (a) {
      if (pages.indexOf(a.page) === -1) pages.push(a.page);
    });
    return pages;
  }

  function showResumeBanner() {
    var banner = document.getElementById("resumeSurahBanner");
    var saved = getLastSurah();
    if (!banner || !saved || !surahs || !surahs[saved.number - 1]) { if (banner) banner.style.display = "none"; return; }
    var s = surahs[saved.number - 1];
    var pages = surahPageList(s);
    var page = pages.indexOf(saved.page) !== -1 ? saved.page : pages[0];
    document.getElementById("resumeSurahText").textContent =
      "كنت في " + s.name + " — صفحة " + page + " من " + TOTAL_MUSHAF_PAGES;
    banner.style.display = "";
    document.getElementById("resumeSurahBtn").onclick = function () {
      banner.style.display = "none";
      openSurah(saved.number, page);
      document.getElementById("surahViewCard").scrollIntoView({ behavior: "smooth" });
    };
  }

  function cleanAyahText(t) {
    return (t || "").replace(/^[\uFEFF•\s]+/, "").replace(/[\uFEFF]+/g, "");
  }

  // رقم الآية بأرقام عربية مشرقية (٥ بدل 5) عشان يظهر داخل علامة ۝
  function toArabicIndic(n) {
    return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; });
  }

  function shareAyahPage() {
    if (!currentSurah || !surahPages.length) return;
    var mushafPage = surahPages[currentPage];
    var pageAyahs = currentSurah.ayahs.filter(function (a) { return a.page === mushafPage; });
    var lines = pageAyahs.map(function (ayah) {
      return cleanAyahText(ayah.text) + " ۝" + toArabicIndic(ayah.numberInSurah);
    });
    var text = currentSurah.name + " — صفحة " + mushafPage + " من " + TOTAL_MUSHAF_PAGES +
      "\n\n" + lines.join("\n") +
      "\n\n— من موقع نُورُ الْإِيمَانِ\n" + SITE_URL + "quran.html";
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  }

  function pad3(n) {
    n = String(n);
    while (n.length < 3) n = "0" + n;
    return n;
  }

  // ---------- المشغل الصوتي المخصص ----------
  var PLAY_ICON = '<svg class="icon-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  var PAUSE_ICON = '<svg class="icon-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  var VOLUME_ICON = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';
  var MUTE_ICON = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';

  function formatTime(s) {
    if (!isFinite(s) || s === null || s === undefined) return "0:00";
    s = Math.floor(s);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    var mm = h ? String(m).padStart(2, "0") : String(m);
    var ss = String(sec).padStart(2, "0");
    return h ? h + ":" + mm + ":" + ss : mm + ":" + ss;
  }

  function updatePlayIcon() {
    if (!els.audioPlayBtn) return;
    var playing = els.audio && !els.audio.paused && !els.audio.ended;
    els.audioPlayBtn.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
    els.audioPlayBtn.setAttribute("aria-label", playing ? "إيقاف مؤقت" : "تشغيل");
  }

  function updateProgress() {
    if (!els.audioProgress || !els.audio) return;
    var dur = els.audio.duration;
    var cur = els.audio.currentTime || 0;
    var pct = (dur && isFinite(dur) && dur > 0) ? (cur / dur) * 100 : 0;
    els.audioProgress.style.width = pct + "%";
    if (els.audioThumb) els.audioThumb.style.left = pct + "%";
    if (els.audioTime) els.audioTime.textContent = formatTime(cur) + " / " + formatTime(dur);
  }

  function seekFromEvent(e) {
    if (!els.audio || !els.audio.duration || !isFinite(els.audio.duration)) return;
    var rect = els.audioTrack.getBoundingClientRect();
    var ratio = (e.clientX - rect.left) / rect.width;
    ratio = Math.max(0, Math.min(1, ratio));
    els.audio.currentTime = ratio * els.audio.duration;
    updateProgress();
  }

  function setupAudioPlayer() {
    if (!els.audioPlayBtn || !els.audio) return;
    els.audioPlayBtn.addEventListener("click", function () {
      if (!els.audio.getAttribute("src")) return;
      if (els.audio.paused) { els.audio.play().catch(function () {}); }
      else { els.audio.pause(); }
    });
    els.audio.addEventListener("play", updatePlayIcon);
    els.audio.addEventListener("pause", updatePlayIcon);
    els.audio.addEventListener("ended", updatePlayIcon);
    els.audio.addEventListener("timeupdate", updateProgress);
    els.audio.addEventListener("loadedmetadata", updateProgress);
    if (els.audioMuteBtn) {
      els.audioMuteBtn.addEventListener("click", function () {
        els.audio.muted = !els.audio.muted;
        els.audioMuteBtn.innerHTML = els.audio.muted ? MUTE_ICON : VOLUME_ICON;
        els.audioMuteBtn.setAttribute("aria-label", els.audio.muted ? "إلغاء الكتم" : "كتم الصوت");
      });
    }
    if (els.audioTrack) {
      var scrubbing = false;
      els.audioTrack.addEventListener("pointerdown", function (e) {
        scrubbing = true;
        if (els.audioTrack.setPointerCapture) { try { els.audioTrack.setPointerCapture(e.pointerId); } catch (err) {} }
        seekFromEvent(e);
      });
      els.audioTrack.addEventListener("pointermove", function (e) { if (scrubbing) seekFromEvent(e); });
      els.audioTrack.addEventListener("pointerup", function () { scrubbing = false; });
      els.audioTrack.addEventListener("pointercancel", function () { scrubbing = false; });
    }
    updatePlayIcon();
    updateProgress();
  }

  function fetchReciters() {
    els.reciterStatus.textContent = "جاري جلب قائمة القراء...";
    
    // محاولة الجلب من IndexedDB أولاً
    if (window.NoorDB) {
      window.NoorDB.get("reciters", "all").then(function (cached) {
        if (cached && cached.length) {
          recitersList = cached;
          filteredReciters = cached;
          populateReciters();
          els.reciterStatus.textContent = "";
        }
        loadFromAPI();
      }).catch(function() {
        loadFromAPI();
      });
    } else {
      loadFromAPI();
    }
  }

  function loadFromAPI() {
    fetch(MP3QURAN_API)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.reciters) {
          recitersList = data.reciters.map(function(r) {
            var moshaf = r.moshaf && r.moshaf.length ? r.moshaf[0] : {};
            return {
              id: r.id,
              name: r.name,
              server: moshaf.server || "",
              surahList: moshaf.surah_list ? moshaf.surah_list.split(",") : [],
              rewaya: moshaf.name || ""
            };
          }).filter(function(r) { return r.server !== ""; });

          // ترتيب القراء أبجدياً
          recitersList.sort(function(a, b) {
            return a.name.localeCompare(b.name, 'ar');
          });

          filteredReciters = recitersList;
          populateReciters();
          els.reciterStatus.textContent = "";

          if (window.NoorDB) {
            window.NoorDB.set("reciters", "all", recitersList).catch(function(){});
          }
        }
      })
      .catch(function (err) {
        if (!recitersList.length) {
          els.reciterStatus.innerHTML = 'فشل الاتصال بالأوفلاين. <button id="retryReciters" class="pager-btn">إعادة المحاولة</button>';
          var btn = document.getElementById("retryReciters");
          if(btn) btn.onclick = loadFromAPI;
        }
      });
  }

  function populateReciters() {
    els.reciterSelect.innerHTML = "";
    if(!filteredReciters.length) {
      var opt = document.createElement("option");
      opt.textContent = "لم يتم العثور على قراء";
      els.reciterSelect.appendChild(opt);
      return;
    }
    filteredReciters.forEach(function (r) {
      var opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = r.name + (r.rewaya ? " (" + r.rewaya + ")" : "");
      els.reciterSelect.appendChild(opt);
    });
    updateAudioSrc();
  }

  function filterReciters(q) {
    q = (q || "").trim().toLowerCase();
    if (!q) {
      filteredReciters = recitersList;
    } else {
      filteredReciters = recitersList.filter(function(r) {
        return r.name.toLowerCase().indexOf(q) !== -1;
      });
    }
    populateReciters();
  }

  function renderSurahList(filter) {
    var q = (filter || "").trim();
    els.list.innerHTML = "";
    surahs.forEach(function (s) {
      if (q && s.name.indexOf(q) === -1 && s.englishName.toLowerCase().indexOf(q.toLowerCase()) === -1) return;
      var item = document.createElement("div");
      item.className = "surah-dropdown-item";
      item.innerHTML = "<span>" + s.name + "</span><span class=\"num\">" + s.number + "</span>";
      item.addEventListener("click", function () {
        closeList();
        openSurah(s.number);
      });
      els.list.appendChild(item);
    });
  }

  function openList() { els.list.classList.add("open"); els.toggle.classList.add("open"); }
  function closeList() { els.list.classList.remove("open"); els.toggle.classList.remove("open"); }
  function toggleList() { if (els.list.classList.contains("open")) closeList(); else openList(); }

  function currentReciter() {
    var id = parseInt(els.reciterSelect.value, 10);
    for (var i = 0; i < recitersList.length; i++) {
      if (recitersList[i].id === id) return recitersList[i];
    }
    return recitersList[0];
  }

  function updateAudioSrc() {
    if (!currentSurah) return;
    var reciter = currentReciter();
    if (!reciter) return;

    var surahNumStr = String(currentSurah.number);
    // التحقق من توفر السورة لدى القارئ
    if (reciter.surahList.length && reciter.surahList.indexOf(surahNumStr) === -1) {
      els.reciterStatus.textContent = "عذراً: السورة غير متوفرة بصوت هذا القارئ";
      els.audio.pause();
      els.audio.removeAttribute("src");
      return;
    }

    els.reciterStatus.textContent = "جاري تشغيل: " + currentSurah.name + " - " + reciter.name;
    var src = reciter.server + pad3(currentSurah.number) + ".mp3";
    if (els.audio.getAttribute("src") !== src) {
      els.audio.pause();
      els.audio.setAttribute("src", src);
    }
  }

  function openSurah(number, startPage) {
    currentSurah = surahs[number - 1];
    surahPages = surahPageList(currentSurah);
    totalPages = surahPages.length;
    currentPage = 0;
    if (typeof startPage === "number") {
      var idx = surahPages.indexOf(startPage);
      if (idx !== -1) currentPage = idx;
    }

    els.surahCurrentName.textContent = currentSurah.name;
    els.surahCurrentInfo.textContent = (currentSurah.revelationType === "Meccan" ? "مكية" : "مدنية") + " — " + currentSurah.ayahs.length + " آية";
    els.surahTitle.textContent = currentSurah.name;

    els.selectCard.style.display = "none";
    els.emptyState.style.display = "none";
    els.viewCard.style.display = "";

    updateAudioSrc();
    renderAyahPage();
  }

  function renderAyahPage() {
    var mushafPage = surahPages[currentPage];
    var pageAyahs = currentSurah.ayahs.filter(function (a) { return a.page === mushafPage; });
    var html = "";
    pageAyahs.forEach(function (ayah) {
      html += '<span class="ayah-text">' + cleanAyahText(ayah.text) + '</span> ' +
        '<span class="ayah-end">۝' + toArabicIndic(ayah.numberInSurah) + '</span> ';
    });
    els.ayahPage.innerHTML = html;

    var startsSurah = pageAyahs.length > 0 && pageAyahs[0].numberInSurah === 1;
    var header = document.getElementById("mushafSurahHeader");
    if (header) {
      header.style.display = startsSurah ? "" : "none";
      if (startsSurah) {
        document.getElementById("mushafSurahName").textContent = currentSurah.name;
        document.getElementById("mushafSurahMeta").textContent =
          (currentSurah.revelationType === "Meccan" ? "مكية" : "مدنية") + " • " + currentSurah.ayahs.length + " آية";
      }
    }
    var basmala = document.getElementById("mushafBasmala");
    if (basmala) {
      basmala.style.display = (currentPage === 0 && currentSurah.number !== 1 && currentSurah.number !== 9) ? "" : "none";
    }
    var juzEl = document.getElementById("mushafJuzLabel");
    var pageEl = document.getElementById("mushafPageLabel");
    if (juzEl && pageAyahs.length) juzEl.textContent = "الجزء " + pageAyahs[0].juz;
    if (pageEl) pageEl.textContent = "صفحة " + mushafPage + " من " + TOTAL_MUSHAF_PAGES;

    els.ayahPageInfo.textContent = "صفحة " + mushafPage + " من " + TOTAL_MUSHAF_PAGES;
    els.ayahPrevBtn.disabled = currentPage <= 0;
    els.ayahNextBtn.disabled = currentPage >= totalPages - 1;
    saveLastSurah();
  }

  function backToIndex() {
    els.audio.pause();
    els.viewCard.style.display = "none";
    els.selectCard.style.display = "";
    els.emptyState.style.display = "";
    currentSurah = null;
  }

  function init() {
    if (typeof quranData === "undefined" || !quranData.data || !quranData.data.surahs) return;
    surahs = quranData.data.surahs;

    els.toggle = document.getElementById("surahToggle");
    els.surahCurrentName = document.getElementById("surahCurrentName");
    els.surahCurrentInfo = document.getElementById("surahCurrentInfo");
    els.search = document.getElementById("quranSearch");
    els.list = document.getElementById("surahDropdownList");
    els.reciterSelect = document.getElementById("reciterSelect");
    els.reciterSearchInput = document.getElementById("reciterSearchInput");
    els.reciterStatus = document.getElementById("reciterStatus");
    els.audio = document.getElementById("quranAudio");
    els.audioPlayBtn = document.getElementById("audioPlayBtn");
    els.audioTrack = document.getElementById("audioTrack");
    els.audioProgress = document.getElementById("audioProgress");
    els.audioThumb = document.getElementById("audioThumb");
    els.audioTime = document.getElementById("audioTime");
    els.audioMuteBtn = document.getElementById("audioMuteBtn");
    els.selectCard = document.querySelector(".quran-select-card");
    els.viewCard = document.getElementById("surahViewCard");
    els.surahTitle = document.getElementById("surahTitle");
    els.ayahPage = document.getElementById("ayahPage");
    els.ayahPrevBtn = document.getElementById("ayahPrevBtn");
    els.ayahNextBtn = document.getElementById("ayahNextBtn");
    els.ayahPageInfo = document.getElementById("ayahPageInfo");
    els.backToIndexBtn = document.getElementById("backToIndexBtn");
    els.shareAyahBtn = document.getElementById("shareAyahBtn");
    els.reloadAudioBtn = document.getElementById("reloadAudioBtn");
    els.emptyState = document.getElementById("quranEmptyState");

    renderSurahList();
    fetchReciters();
    showResumeBanner();
    setupAudioPlayer();

    els.toggle.addEventListener("click", function (e) { e.stopPropagation(); toggleList(); });
    els.search.addEventListener("focus", openList);
    els.search.addEventListener("input", function () { renderSurahList(els.search.value); openList(); });
    els.reciterSearchInput.addEventListener("input", function() { filterReciters(this.value); });

    document.addEventListener("click", function (e) {
      if (!els.list.contains(e.target) && e.target !== els.toggle && !els.toggle.contains(e.target)) {
        closeList();
      }
    });

    els.reciterSelect.addEventListener("change", updateAudioSrc);
    els.ayahPrevBtn.addEventListener("click", function () { if (currentPage > 0) { currentPage--; renderAyahPage(); } });
    els.ayahNextBtn.addEventListener("click", function () { if (currentPage < totalPages - 1) { currentPage++; renderAyahPage(); } });
    els.backToIndexBtn.addEventListener("click", backToIndex);
    els.shareAyahBtn.addEventListener("click", shareAyahPage);
    els.reloadAudioBtn.addEventListener("click", function () { els.audio.load(); els.audio.play().catch(function () {}); });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
