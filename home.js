(function () {
  "use strict";

  var FAVORITES_KEY = "noor_home_favorites_v1";
  var RECENT_KEY = "noor_home_recent_v1";
  var cards = Array.prototype.slice.call(document.querySelectorAll(".feature-card"));
  var searchInput = document.getElementById("sectionSearch");
  var clearSearch = document.getElementById("clearSearch");
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-tab"));
  var resultsCount = document.getElementById("resultsCount");
  var favoriteCount = document.getElementById("favoriteCount");
  var noResults = document.getElementById("noResults");
  var activeFilter = "all";

  function readList(key) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value.filter(function (item) { return typeof item === "string"; }) : [];
    } catch (error) {
      return [];
    }
  }

  function saveList(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* التخزين المحلي اختياري */ }
  }

  var favorites = readList(FAVORITES_KEY);
  var recent = readList(RECENT_KEY).filter(function (key, index, list) {
    return index === list.indexOf(key) && cards.some(function (card) { return card.dataset.key === key; });
  }).slice(0, 5);

  function normalize(value) {
    return value.toLocaleLowerCase("ar").replace(/[ًٌٍَُِّْـ]/g, "").trim();
  }

  function updateFavorites() {
    cards.forEach(function (card) {
      var key = card.dataset.key;
      var button = card.querySelector(".favorite-toggle");
      var isFavorite = favorites.indexOf(key) !== -1;
      button.setAttribute("aria-pressed", String(isFavorite));
      button.setAttribute("aria-label", (isFavorite ? "أزل " : "أضف ") + card.querySelector(".feature-copy strong").textContent + " " + (isFavorite ? "من" : "إلى") + " المفضلة");
      button.textContent = isFavorite ? "★" : "☆";
      card.classList.toggle("is-favorite", isFavorite);
    });
    favoriteCount.textContent = new Intl.NumberFormat("ar").format(favorites.length);
  }

  function renderRecent() {
    var section = document.getElementById("recentSection");
    var list = document.getElementById("recentList");
    list.replaceChildren();
    recent.forEach(function (key) {
      var card = cards.find(function (item) { return item.dataset.key === key; });
      if (!card) return;
      var originalLink = card.querySelector(".feature-link");
      var link = document.createElement("a");
      link.className = "recent-link";
      link.href = originalLink.href;
      link.dataset.key = key;
      link.innerHTML = "<span aria-hidden=\"true\">↶</span>";
      var title = document.createElement("span");
      title.textContent = originalLink.dataset.title;
      link.appendChild(title);
      list.appendChild(link);
    });
    section.hidden = recent.length === 0;
  }

  function applyFilters() {
    var query = normalize(searchInput.value);
    var visibleCount = 0;
    cards.forEach(function (card) {
      var matchesSearch = !query || normalize(card.textContent + " " + card.dataset.search).indexOf(query) !== -1;
      var matchesFilter = activeFilter !== "favorites" || favorites.indexOf(card.dataset.key) !== -1;
      var visible = matchesSearch && matchesFilter;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    noResults.hidden = visibleCount !== 0;
    resultsCount.textContent = new Intl.NumberFormat("ar").format(visibleCount) + " أقسام";
    clearSearch.hidden = searchInput.value.length === 0;
  }

  cards.forEach(function (card) {
    card.querySelector(".favorite-toggle").addEventListener("click", function () {
      var key = card.dataset.key;
      favorites = favorites.indexOf(key) === -1
        ? favorites.concat(key)
        : favorites.filter(function (item) { return item !== key; });
      saveList(FAVORITES_KEY, favorites);
      updateFavorites();
      applyFilters();
    });
    card.querySelector(".feature-link").addEventListener("click", function () {
      recent = [card.dataset.key].concat(recent.filter(function (key) { return key !== card.dataset.key; })).slice(0, 5);
      saveList(RECENT_KEY, recent);
    });
  });

  document.getElementById("recentList").addEventListener("click", function (event) {
    var link = event.target.closest("a[data-key]");
    if (!link) return;
    recent = [link.dataset.key].concat(recent.filter(function (key) { return key !== link.dataset.key; })).slice(0, 5);
    saveList(RECENT_KEY, recent);
  });
  document.getElementById("clearRecent").addEventListener("click", function () {
    recent = [];
    saveList(RECENT_KEY, recent);
    renderRecent();
  });
  searchInput.addEventListener("input", applyFilters);
  clearSearch.addEventListener("click", function () {
    searchInput.value = "";
    searchInput.focus();
    applyFilters();
  });
  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.dataset.filter;
      filterButtons.forEach(function (item) {
        var selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      applyFilters();
    });
  });

  updateFavorites();
  renderRecent();
  applyFilters();
})();
