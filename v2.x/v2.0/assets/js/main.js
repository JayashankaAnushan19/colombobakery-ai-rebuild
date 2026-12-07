/* Colombo Bakery v2.0 – site behaviour (no libraries). */
(function () {
  "use strict";
  var D = window.CB_DATA || {};
  var ORDER = { cuid: "63b492b7-8318-4056-ba9e-a2343ce8375d", ruid: "f2e3e549-0cf4-4054-a9a8-be88bb5f03c7" };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  document.documentElement.classList.remove("no-js");

  /* ---------- Opening hours (UAE time, UTC+4) ---------- */
  function uaeNow() {
    var d = new Date(Date.now() + 4 * 3600 * 1000);
    return { day: d.getUTCDay(), mins: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function toMins(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function fmt(t) {
    var p = t.split(":"), h = +p[0], m = p[1];
    return ((h + 11) % 12 + 1) + (m === "00" ? "" : ":" + m) + " " + (h < 12 ? "AM" : "PM");
  }
  function hoursFor(day) {
    for (var i = 0; i < (D.hours || []).length; i++) if (D.hours[i].days.indexOf(day) > -1) return D.hours[i];
    return null;
  }
  function updateStatus() {
    var now = uaeNow(), h = hoursFor(now.day), open = false, text;
    if (h && now.mins >= toMins(h.open) && now.mins < toMins(h.close)) {
      open = true; text = "Open now · until " + fmt(h.close);
    } else if (h && now.mins < toMins(h.open)) {
      text = "Closed · opens today at " + fmt(h.open);
    } else {
      var t = hoursFor((now.day + 1) % 7);
      text = "Closed · opens tomorrow at " + fmt(t ? t.open : "11:00");
    }
    $$("[data-status]").forEach(function (el) {
      el.classList.toggle("open", open);
      el.classList.toggle("closed", !open);
      var label = $(".status-text", el);
      if (label) label.textContent = text;
    });
    $$(".hours li[data-days]").forEach(function (li) {
      var days = li.getAttribute("data-days").split(",").map(Number);
      li.classList.toggle("today", days.indexOf(now.day) > -1);
    });
  }
  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  /* ---------- Mobile navigation ---------- */
  var toggle = $(".menu-toggle"), nav = $(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") nav.classList.remove("open"); });
  }

  /* ---------- Footer year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Order buttons: keyboard support ---------- */
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if ((e.key === "Enter" || e.key === " ") && t && t.hasAttribute && t.hasAttribute("data-glf-cuid")) { e.preventDefault(); t.click(); }
  });

  /* ---------- Reveal on scroll ---------- */
  function observeReveal(els) {
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }
  observeReveal($$(".reveal"));

  /* ---------- Gallery lightbox ---------- */
  var box = $("#lightbox");
  if (box && box.showModal) {
    var big = $("img", box);
    $$("[data-full]").forEach(function (b) {
      b.addEventListener("click", function () { big.src = b.getAttribute("data-full"); big.alt = $("img", b).alt; box.showModal(); });
    });
    $(".close", box).addEventListener("click", function () { box.close(); });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  }

  /* ---------- Category counts (home page) ---------- */
  $$("[data-count-for]").forEach(function (el) {
    var id = el.getAttribute("data-count-for");
    var n = (D.items || []).filter(function (i) { return i.cat === id; }).length;
    el.textContent = n + " items";
  });

  /* ---------- Menu page ---------- */
  var root = $("#menu-root");
  if (root && D.items) {
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var orderAttrs = 'data-glf-cuid="' + ORDER.cuid + '" data-glf-ruid="' + ORDER.ruid + '"';
    var placeholder = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11h18M5 11a7 7 0 0 1 14 0"/><path d="M4 15h16l-1.5 5h-13z"/></svg>';
    var html = "";
    D.categories.forEach(function (c) {
      var items = D.items.filter(function (i) { return i.cat === c.id; });
      html += '<section class="menu-cat" id="' + c.id + '" data-cat="' + c.id + '">' +
        '<div class="menu-cat-head"><h2>' + esc(c.en) + (c.si ? '<span class="si">' + esc(c.si) + '</span>' : '') + '</h2>' +
        '<span class="count"><span data-visible>' + items.length + '</span> items</span></div><div class="items">';
      items.forEach(function (it) {
        var name = it.en + " " + (it.si || "");
        html += '<article class="item" data-name="' + esc(name.toLowerCase()) + '">' +
          (it.img
            ? '<div class="ph"><img src="assets/img/products/' + it.img + '" alt="' + esc(it.en) + '" loading="lazy" decoding="async" width="540" height="360"></div>'
            : '<div class="ph empty" title="Photo coming soon">' + placeholder + '</div>') +
          '<div class="body"><h3>' + esc(it.en) + (it.si ? '<span class="si">' + esc(it.si) + '</span>' : '') + '</h3>' +
          '<span class="btn btn-primary btn-sm" role="button" tabindex="0" ' + orderAttrs + '>Order Now</span></div></article>';
      });
      html += "</div></section>";
    });
    root.innerHTML = html;
    if (window.glfBindButtons) window.glfBindButtons();   // let the ordering widget pick up the new buttons

    // Tabs
    var tabs = $(".tabs");
    tabs.innerHTML = D.categories.map(function (c) {
      return '<button class="tab" type="button" data-target="' + c.id + '" aria-pressed="false">' + esc(c.en) + "</button>";
    }).join("");
    var setActive = function (id) {
      $$(".tab", tabs).forEach(function (t) {
        var on = t.getAttribute("data-target") === id;
        t.setAttribute("aria-pressed", on ? "true" : "false");
        if (on && t.scrollIntoView && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = t.offsetLeft - 20;
      });
    };
    $$(".tab", tabs).forEach(function (t) {
      t.addEventListener("click", function () {
        var id = t.getAttribute("data-target");
        var sec = document.getElementById(id);
        if (sec) {
          var y = sec.getBoundingClientRect().top + window.pageYOffset - ($(".site-header").offsetHeight + $(".menu-tools").offsetHeight + 8);
          window.scrollTo({ top: y, behavior: "smooth" });
          history.replaceState(null, "", "#" + id);
        }
        setActive(id);
      });
    });
    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
      }, { rootMargin: "-40% 0px -55% 0px" });
      $$(".menu-cat", root).forEach(function (s) { spy.observe(s); });
    }

    // Search (English or Sinhala)
    var input = $("#menu-search"), none = $(".no-results");
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase(), total = 0;
      $$(".menu-cat", root).forEach(function (sec) {
        var shown = 0;
        $$(".item", sec).forEach(function (it) {
          var hit = !q || it.getAttribute("data-name").indexOf(q) > -1;
          it.hidden = !hit; if (hit) shown++;
        });
        sec.hidden = shown === 0;
        $("[data-visible]", sec).textContent = shown;
        total += shown;
      });
      none.classList.toggle("show", total === 0);
    });

    // Jump to a category from the URL (e.g. menu.html#koththu)
    var hash = location.hash.slice(1);
    if (hash && document.getElementById(hash)) {
      setActive(hash);
      setTimeout(function () {
        var sec = document.getElementById(hash);
        var y = sec.getBoundingClientRect().top + window.pageYOffset - ($(".site-header").offsetHeight + $(".menu-tools").offsetHeight + 8);
        window.scrollTo(0, y);
      }, 50);
    } else {
      setActive(D.categories[0].id);
    }
  }
})();
