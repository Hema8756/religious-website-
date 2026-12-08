(function () {
  "use strict";

  // ---------- العد التنازلي لأقرب مناسبة: رمضان / عيد الفطر / عيد الأضحى ----------
  // التواريخ المتوقعة حسب تقويم أم القرى (قد تختلف يومًا حسب رؤية الهلال)
  var EVENTS = [
    { label: "المتبقي على بداية رمضان", date: new Date("2027-02-08T00:00:00+02:00") },
    { label: "المتبقي على عيد الفطر", date: new Date("2027-03-09T00:00:00+02:00") },
    { label: "المتبقي على عيد الأضحى", date: new Date("2027-05-16T00:00:00+02:00") }
  ];

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function tick() {
    var now = new Date();
    var ev = null;
    for (var i = 0; i < EVENTS.length; i++) {
      if (EVENTS[i].date > now) { ev = EVENTS[i]; break; }
    }
    var label = document.getElementById("countdownLabel");
    if (!ev) {
      if (label) label.textContent = "تقبّل الله منا ومنكم";
      setText("cdDays", "0");
      setText("cdHours", "00");
      setText("cdMins", "00");
      setText("cdSecs", "00");
      return;
    }
    if (label) label.textContent = ev.label;
    var diff = ev.date - now;
    setText("cdDays", String(Math.floor(diff / 86400000)));
    setText("cdHours", pad(Math.floor(diff % 86400000 / 3600000)));
    setText("cdMins", pad(Math.floor(diff % 3600000 / 60000)));
    setText("cdSecs", pad(Math.floor(diff % 60000 / 1000)));
  }
  tick();
  setInterval(tick, 1000);

  // ---------- التبويبات: رمضان / عيد الفطر / عيد الأضحى ----------
  var tabs = document.querySelectorAll("#ramadanTabs .tab-btn");
  function showTab(name) {
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].dataset.tab === name) tabs[i].classList.add("active");
      else tabs[i].classList.remove("active");
    }
    var panels = document.querySelectorAll(".ramadan-panel");
    for (var j = 0; j < panels.length; j++) {
      panels[j].hidden = panels[j].id !== "panel-" + name;
    }
  }
  for (var k = 0; k < tabs.length; k++) {
    tabs[k].addEventListener("click", function () {
      showTab(this.dataset.tab);
    });
  }

  // ---------- نسخ ومشاركة واتساب ----------
  function copyText(text, btn) {
    function done() {
      var old = btn.textContent;
      btn.textContent = "تم النسخ ✓";
      setTimeout(function () { btn.textContent = old; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-copy]") : null;
    if (t) {
      copyText(t.getAttribute("data-copy"), t);
      return;
    }
    var s = e.target && e.target.closest ? e.target.closest("[data-share]") : null;
    if (s) {
      var text = s.getAttribute("data-share") +
        "\n\n— من موقع نور الإيمان\nhttps://hema8756.github.io/religious-website-/ramadan.html";
      window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
    }
  });
})();
