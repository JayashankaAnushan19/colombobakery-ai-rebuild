/* Colombo Bakery v2.1 – app-style ordering. No libraries; state is kept on this device (localStorage). */
(function () {
  "use strict";
  var D = window.CB_DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var IMG = "assets/img/products/";

  /* ---------- Data ---------- */
  var slug = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  D.items.forEach(function (it) { it.id = slug(it.en); });
  var byId = {}; D.items.forEach(function (it) { byId[it.id] = it; });
  var catById = {}; D.categories.forEach(function (c) { catById[c.id] = c; });

  /* ---------- Saved state ---------- */
  var KEY = "cb21.";
  function load(k, def) { try { var v = JSON.parse(localStorage.getItem(KEY + k)); return v == null ? def : v; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} }
  var S = {
    basket: load("basket", {}),        // { itemId: qty }
    favs: load("favs", []),            // [itemId]
    last: load("last", null),          // { items: {id: qty}, at: ISO date }
    mode: load("mode", "delivery"),    // "delivery" | "pickup"
    name: load("name", ""),
    note: load("note", ""),
    si: load("si", false)              // show Sinhala names first
  };
  // forget items that no longer exist
  Object.keys(S.basket).forEach(function (id) { if (!byId[id]) delete S.basket[id]; });
  S.favs = S.favs.filter(function (id) { return byId[id]; });

  /* ---------- Helpers ---------- */
  function names(it) {
    var main = S.si && it.si ? it.si : it.en;
    var alt = S.si && it.si ? it.en : it.si;
    return { main: main, alt: alt };
  }
  function thumb(it, cls) {
    return it.img
      ? '<img class="' + (cls || "") + '" src="' + IMG + it.img + '" alt="" loading="lazy" decoding="async" width="540" height="360">'
      : '<div class="noimg ' + (cls || "") + '" aria-hidden="true">' + esc(it.en.charAt(0)) + "</div>";
  }
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
  function qtyControl(id) {
    var q = S.basket[id] || 0, n = esc(byId[id].en);
    return q
      ? '<span class="stepper"><button type="button" data-dec="' + id + '" aria-label="Remove one ' + n + '">−</button><span aria-live="polite">' + q + '</span><button type="button" data-inc="' + id + '" aria-label="Add one more ' + n + '">+</button></span>'
      : '<button class="add" type="button" data-inc="' + id + '" aria-label="Add ' + n + ' to basket">+</button>';
  }
  function heart(id) {
    var on = S.favs.indexOf(id) > -1;
    return '<button class="heart" type="button" data-fav="' + id + '" aria-pressed="' + on + '" aria-label="' + (on ? "Remove from" : "Save to") + ' favourites">' + HEART + "</button>";
  }
  function row(it) {
    var n = names(it);
    return '<div class="row" data-row="' + it.id + '">' +
      '<span data-open="' + it.id + '">' + thumb(it, "thumb") + "</span>" +
      '<div class="meta" data-open="' + it.id + '"><div class="name">' + esc(n.main) + '</div>' + (n.alt ? '<div class="alt">' + esc(n.alt) + "</div>" : "") + "</div>" +
      '<div class="actions">' + heart(it.id) + '<span data-qty="' + it.id + '">' + qtyControl(it.id) + "</span></div></div>";
  }
  function mini(it, sub) {
    return '<button class="mini" type="button" data-open="' + it.id + '">' + thumb(it) + "<b>" + esc(names(it).main) + "</b><small>" + esc(sub) + "</small></button>";
  }
  function count() { return Object.keys(S.basket).reduce(function (a, k) { return a + S.basket[k]; }, 0); }

  var toastTimer;
  function toast(msg) {
    var t = $("[data-toast]"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 1800);
  }

  /* ---------- Basket actions ---------- */
  function setQty(id, q) {
    if (q > 0) S.basket[id] = Math.min(q, 99); else delete S.basket[id];
    save("basket", S.basket);
    refreshQty(id); renderBasket(); renderBadges();
  }
  function refreshQty(id) {
    $$('[data-qty="' + id + '"]').forEach(function (el) { el.innerHTML = qtyControl(id); });
  }
  function toggleFav(id) {
    var i = S.favs.indexOf(id);
    if (i > -1) S.favs.splice(i, 1); else S.favs.unshift(id);
    save("favs", S.favs);
    $$('[data-fav="' + id + '"]').forEach(function (b) {
      var on = S.favs.indexOf(id) > -1;
      b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Remove from" : "Save to") + " favourites");
    });
    toast(i > -1 ? "Removed from favourites" : "Saved to favourites ♥");
    renderSaved(); renderHomeRows();
  }

  /* ---------- Rendering ---------- */
  function renderCats() {
    $("[data-cats]").innerHTML = D.categories.map(function (c) {
      return '<a class="cat" href="#menu/' + c.id + '"><img src="' + IMG + c.cover + '" alt="" loading="lazy" width="540" height="360"><span>' +
        esc(S.si && c.si ? c.si : c.en) + "</span></a>";
    }).join("");
  }
  function renderGallery() {
    var h = "";
    for (var i = 1; i <= 10; i++) {
      h += '<button type="button" data-photo="assets/img/featured_dishes/cb_dish' + i + '.jpg"><img src="assets/img/featured_dishes/cb_dish' + i +
        '.jpg" alt="Featured dish ' + i + '" loading="lazy" width="600" height="400"></button>';
    }
    $("[data-gallery]").innerHTML = h;
  }
  function renderHomeRows() {
    var last = S.last && S.last.items ? Object.keys(S.last.items).filter(function (id) { return byId[id]; }) : [];
    $("[data-again-wrap]").hidden = !last.length;
    $("[data-again]").innerHTML = last.map(function (id) { return mini(byId[id], S.last.items[id] + " × last time"); }).join("");
    $("[data-saved-wrap]").hidden = !S.favs.length;
    $("[data-saved-row]").innerHTML = S.favs.slice(0, 12).map(function (id) { return mini(byId[id], catById[byId[id].cat].en); }).join("");
  }
  function renderMenu() {
    $("[data-chips]").innerHTML = '<button class="chip" type="button" data-chip="" aria-pressed="true">All</button>' +
      D.categories.map(function (c) { return '<button class="chip" type="button" data-chip="' + c.id + '" aria-pressed="false">' + esc(S.si && c.si ? c.si : c.en) + "</button>"; }).join("");
    $("[data-menu-list]").innerHTML = D.categories.map(function (c) {
      var items = D.items.filter(function (i) { return i.cat === c.id; });
      return '<div class="group" id="cat-' + c.id + '" data-group="' + c.id + '"><h2>' + esc(c.en) + (c.si ? " <small>" + esc(c.si) + "</small>" : "") +
        '</h2><div class="list">' + items.map(row).join("") + "</div></div>";
    }).join("");
    filterMenu();
  }
  function filterMenu() {
    var q = ($("[data-search]").value || "").trim().toLowerCase(), total = 0;
    var chip = ($('[data-chip][aria-pressed="true"]') || {}).getAttribute ? $('[data-chip][aria-pressed="true"]').getAttribute("data-chip") : "";
    $$("[data-group]").forEach(function (g) {
      var shown = 0, inCat = !chip || g.getAttribute("data-group") === chip;
      $$("[data-row]", g).forEach(function (r) {
        var it = byId[r.getAttribute("data-row")];
        var hit = inCat && (!q || (it.en + " " + it.si).toLowerCase().indexOf(q) > -1);
        r.hidden = !hit; if (hit) shown++;
      });
      g.hidden = !shown; total += shown;
    });
    $("[data-menu-empty]").hidden = total > 0;
  }
  function renderSaved() {
    var items = S.favs.map(function (id) { return byId[id]; });
    $("[data-saved-list]").innerHTML = items.length ? '<div class="list">' + items.map(row).join("") + "</div>" : "";
    $("[data-saved-empty]").hidden = items.length > 0;
  }
  function orderText() {
    var lines = Object.keys(S.basket).map(function (id) { return "• " + S.basket[id] + " × " + byId[id].en; });
    var t = "Hello Colombo Bakery, I would like to order:\n" + lines.join("\n") + "\n\n" +
      (S.mode === "pickup" ? "I will pick up from the shop." : "Please deliver to me.");
    if (S.name) t += "\nName: " + S.name;
    if (S.note) t += "\n" + (S.mode === "pickup" ? "Note: " : "Address / note: ") + S.note;
    return t;
  }
  function renderBasket() {
    var ids = Object.keys(S.basket);
    var orderAttrs = 'data-glf-cuid="' + D.order.cuid + '" data-glf-ruid="' + D.order.ruid + '"';
    var html;
    if (!ids.length) {
      html = '<div class="basket-empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg>' +
        "<p>Your basket is empty.<br>Tap <b>+</b> on any item to add it.</p>" +
        (S.last ? '<button class="btn btn-outline" type="button" data-reorder>Order again</button>' : '<a class="btn btn-primary" href="#menu">Browse the menu</a>') + "</div>";
    } else {
      html = '<div class="b-wrap"><ul class="b-items">' + ids.map(function (id) {
        var it = byId[id];
        return "<li>" + thumb(it) + '<span class="nm">' + esc(names(it).main) + '</span><span data-qty="' + id + '">' + qtyControl(id) + "</span></li>";
      }).join("") + "</ul>" +
        '<div class="seg" role="group" aria-label="Delivery or pick-up">' +
        '<button type="button" data-mode="delivery" aria-pressed="' + (S.mode === "delivery") + '">Delivery</button>' +
        '<button type="button" data-mode="pickup" aria-pressed="' + (S.mode === "pickup") + '">Pick-up</button></div>' +
        '<label class="field"><span>Your name (optional)</span><input data-name value="' + esc(S.name) + '" autocomplete="name"></label>' +
        '<label class="field"><span>' + (S.mode === "pickup" ? "Note (optional)" : "Delivery address / note") + '</span><textarea data-note rows="2" placeholder="' +
        (S.mode === "pickup" ? "e.g. I will come at 6 PM" : "Area, building, flat number…") + '">' + esc(S.note) + "</textarea></label>" +
        '<div class="checkout">' +
        (D.whatsapp ? '<a class="btn btn-green btn-block" data-send="whatsapp" target="_blank" rel="noopener" href="https://wa.me/' + D.whatsapp + "?text=" + encodeURIComponent(orderText()) + '">Send order on WhatsApp</a>' : "") +
        '<span class="btn btn-primary btn-block" role="button" tabindex="0" ' + orderAttrs + ' data-send="online">Order online (prices &amp; payment)</span>' +
        '<a class="btn btn-blue btn-block" href="tel:' + D.phone + '" data-send="call">Call to order · ' + esc(D.phoneLabel) + "</a>" +
        '<button class="btn btn-outline btn-block" type="button" data-send="copy">Copy my order</button>' +
        "</div>" +
        '<p class="note">Prices and delivery times are confirmed by the bakery when you order. Your basket stays on this device, so you can follow it while ordering online or on the phone.</p>' +
        '<button class="link b-clear" type="button" data-clear>Clear basket</button></div>';
    }
    $$("[data-basket-host]").forEach(function (h) { h.innerHTML = html; });
    if (window.glfBindButtons) window.glfBindButtons();
  }
  function renderBadges() {
    var n = count();
    $$("[data-basket-count]").forEach(function (el) { el.textContent = n + (n === 1 ? " item" : " items"); });
    var b = $("[data-tab-badge]"); b.hidden = !n; b.textContent = n;
    $("[data-basket-bar]").hidden = !n || current === "basket";
  }
  function renderAll() { renderCats(); renderHomeRows(); renderMenu(); renderSaved(); renderBasket(); renderBadges(); }

  /* ---------- Item sheet ---------- */
  var sheet = $("[data-sheet]");
  function openItem(id) {
    var it = byId[id], n = names(it);
    $("[data-sheet-body]").innerHTML = thumb(it) + '<div class="sh-body"><div class="cat-name">' + esc(catById[it.cat].en) + '</div><h3 id="sheet-title">' + esc(n.main) + "</h3>" +
      (n.alt ? '<div class="alt">' + esc(n.alt) + "</div>" : "") +
      (it.img ? "" : '<p class="muted">Photo coming soon.</p>') +
      '<div class="sh-actions">' + heart(id) + '<span data-qty="' + id + '">' + qtyControl(id) + '</span><a class="btn btn-outline" href="#basket" data-sheet-close>View basket</a></div></div>';
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
  }

  /* ---------- Router ---------- */
  var current = "home";
  function route() {
    var h = (location.hash || "#home").slice(1).split("/"), view = h[0] || "home";
    if (!$('[data-view="' + view + '"]')) view = "home";
    if (view === "basket" && window.matchMedia("(min-width: 980px)").matches) view = "menu";  // basket is always visible on desktop
    current = view;
    $$("[data-view]").forEach(function (s) { s.hidden = s.getAttribute("data-view") !== view; });
    $$("[data-nav]").forEach(function (a) { if (a.getAttribute("data-nav") === view) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    renderBadges();
    if (view === "menu" && h[1]) {
      setChip(h[1]);
    } else {
      window.scrollTo(0, 0);
    }
    if (sheet.open) sheet.close();
  }
  function setChip(id) {
    $$("[data-chip]").forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-chip") === id); });
    filterMenu();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  /* ---------- Events (delegated) ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, a, [data-open], [data-send]");
    if (!t) return;
    var a;
    if ((a = t.getAttribute("data-inc"))) { setQty(a, (S.basket[a] || 0) + 1); if (S.basket[a] === 1) toast("Added to basket"); return; }
    if ((a = t.getAttribute("data-dec"))) { setQty(a, (S.basket[a] || 0) - 1); return; }
    if ((a = t.getAttribute("data-fav"))) { toggleFav(a); return; }
    if ((a = t.getAttribute("data-open"))) { openItem(a); return; }
    if (t.hasAttribute("data-chip")) { setChip(t.getAttribute("data-chip")); return; }
    if ((a = t.getAttribute("data-mode"))) { S.mode = a; save("mode", a); renderBasket(); return; }
    if ((a = t.getAttribute("data-photo"))) { var v = $("[data-viewer]"); $("img", v).src = a; $("img", v).alt = "Featured dish"; v.showModal(); return; }
    if (t.hasAttribute("data-viewer-close")) { $("[data-viewer]").close(); return; }
    if (t.hasAttribute("data-sheet-close")) { sheet.close(); return; }
    if (t.hasAttribute("data-goto-search")) { location.hash = "#menu"; setTimeout(function () { $("[data-search]").focus(); }, 50); return; }
    if (t.hasAttribute("data-clear")) { if (confirm("Remove everything from your basket?")) { S.basket = {}; save("basket", S.basket); renderAll(); } return; }
    if (t.hasAttribute("data-reorder") && S.last) {
      Object.keys(S.last.items).forEach(function (id) { if (byId[id]) S.basket[id] = S.last.items[id]; });
      save("basket", S.basket); renderAll(); toast("Your last order is back in the basket"); return;
    }
    if ((a = t.getAttribute("data-send"))) {
      S.last = { items: JSON.parse(JSON.stringify(S.basket)), at: new Date().toISOString() }; save("last", S.last);
      if (a === "copy") {
        var txt = orderText();
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast("Order copied – paste it in a message"); }, function () { prompt("Copy your order:", txt); });
      }
      renderHomeRows();
    }
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if ((e.key === "Enter" || e.key === " ") && t.hasAttribute && t.hasAttribute("data-glf-cuid")) { e.preventDefault(); t.click(); }
  });
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.hasAttribute("data-search")) filterMenu();
    if (t.hasAttribute("data-name")) { S.name = t.value; save("name", S.name); syncFields(t, "data-name"); updateWhatsApp(); }
    if (t.hasAttribute("data-note")) { S.note = t.value; save("note", S.note); syncFields(t, "data-note"); updateWhatsApp(); }
  });
  function syncFields(src, attr) { $$("[" + attr + "]").forEach(function (el) { if (el !== src) el.value = src.value; }); }
  function updateWhatsApp() { $$('[data-send="whatsapp"]').forEach(function (a) { a.href = "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(orderText()); }); }
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });

  /* ---------- Language toggle ---------- */
  var langBtn = $("[data-lang]");
  function applyLang() {
    langBtn.setAttribute("aria-pressed", S.si); langBtn.textContent = S.si ? "EN" : "සිං";
    langBtn.title = S.si ? "Show names in English" : "Show names in Sinhala";
  }
  langBtn.addEventListener("click", function () {
    S.si = !S.si; save("si", S.si); applyLang();
    var chip = ($('[data-chip][aria-pressed="true"]') || { getAttribute: function () { return ""; } }).getAttribute("data-chip");
    renderAll(); if (chip) setChip(chip);
  });

  /* ---------- Opening hours (UAE time, UTC+4) ---------- */
  function uae() { var d = new Date(Date.now() + 4 * 36e5); return { day: d.getUTCDay(), m: d.getUTCHours() * 60 + d.getUTCMinutes() }; }
  function mins(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function fmt(t) { var p = t.split(":"), h = +p[0]; return ((h + 11) % 12 + 1) + (p[1] === "00" ? "" : ":" + p[1]) + " " + (h < 12 ? "AM" : "PM"); }
  function hoursOn(day) { return D.hours.filter(function (h) { return h.days.indexOf(day) > -1; })[0]; }
  function status() {
    var n = uae(), h = hoursOn(n.day), open = h && n.m >= mins(h.open) && n.m < mins(h.close), txt, short;
    if (open) { txt = "Open · until " + fmt(h.close); short = "Open now"; }
    else if (h && n.m < mins(h.open)) { txt = "Opens " + fmt(h.open); short = "Closed · opens " + fmt(h.open); }
    else { var t = hoursOn((n.day + 1) % 7); txt = "Closed · opens " + fmt(t.open); short = "Closed · opens tomorrow " + fmt(t.open); }
    $$("[data-status]").forEach(function (el) { el.classList.toggle("open", !!open); el.classList.toggle("closed", !open); $(".status-text", el).textContent = txt; });
    $("[data-today-hours]").textContent = h ? "Today " + fmt(h.open) + " – " + fmt(h.close) : "Today";
    $("[data-status-short]").textContent = short;
    $("[data-hours]").innerHTML = D.hours.map(function (x) {
      return '<li class="' + (x.days.indexOf(n.day) > -1 ? "today" : "") + '"><span>' + x.label + "</span><span>" + fmt(x.open) + " – " + fmt(x.close) + "</span></li>";
    }).join("");
  }
  status(); setInterval(status, 60000);

  /* ---------- Static links ---------- */
  $("[data-map]").href = D.mapUrl;
  $("[data-play]").href = D.playUrl;
  $("[data-facebook]").href = D.facebook;
  $("[data-year]").textContent = new Date().getFullYear();

  /* ---------- Install as an app (PWA) ---------- */
  var deferred = null;
  var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (standalone) $("[data-app-card]").hidden = true;
  if (isIOS && !standalone) $("[data-install-text]").textContent = "On iPhone: tap Share, then “Add to Home Screen”.";
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; $("[data-install]").hidden = false; });
  function install() {
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; $("[data-install]").hidden = true; }); }
    else if (isIOS) toast("Tap Share, then “Add to Home Screen”");
    else toast("Use your browser menu → “Install app” or “Add to Home screen”");
  }
  $("[data-install]").addEventListener("click", install);
  $("[data-install-card]").addEventListener("click", install);
  window.addEventListener("appinstalled", function () { $("[data-app-card]").hidden = true; toast("Installed – find Colombo Bakery on your home screen"); });
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }

  /* ---------- Start ---------- */
  applyLang();
  renderGallery();
  renderAll();
  route();
})();
