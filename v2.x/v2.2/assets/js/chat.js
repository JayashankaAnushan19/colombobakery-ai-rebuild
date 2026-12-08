/* Colombo Bakery v2.2 – chat-to-order.
   A simple rule-based assistant (no AI, no server): it matches keywords and menu names,
   and only answers with details from the original site. The basket is kept on this device. */
(function () {
  "use strict";
  var D = window.CB_DATA;
  var IMG = "../v2.0/assets/img/";          // photos are shared with v2.0 (same files)
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var thread = $("[data-thread]"), input = $("[data-input]");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Data ---------- */
  var slug = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  D.items.forEach(function (it) { it.id = slug(it.en); });
  var byId = {}; D.items.forEach(function (it) { byId[it.id] = it; });
  var catById = {}; D.categories.forEach(function (c) { catById[c.id] = c; });
  var CAT_WORDS = {
    "bakery-products": ["bakery", "bread", "breads", "paan", "pan", "baked"],
    "shorts-eats": ["short eats", "shorteats", "short eat", "snack", "snacks", "ෂෝට්"],
    "koththu": ["koththu", "kotthu", "kottu", "kothu", "කොත්තු"],
    "fried-rice": ["fried rice", "rice", "ෆ්‍රයිඩ්"],
    "lokka-s-mixture": ["mixture", "mixtures", "murukku", "lokka", "lokkas", "මික්ස්චර්"],
    "bites": ["bites", "bite", "devilled", "devil"]
  };

  /* ---------- State (saved on this device) ---------- */
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem("cb22." + k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem("cb22." + k, JSON.stringify(v)); } catch (e) {} }
  var basket = load("basket", {}); Object.keys(basket).forEach(function (id) { if (!byId[id]) delete basket[id]; });
  var S = { mode: "", note: "", awaiting: null, toldAdd: false };
  var count = function () { return Object.keys(basket).reduce(function (a, k) { return a + basket[k]; }, 0); };

  /* ---------- Opening hours (UAE time, UTC+4) ---------- */
  function uae() { var d = new Date(Date.now() + 4 * 36e5); return { day: d.getUTCDay(), m: d.getUTCHours() * 60 + d.getUTCMinutes() }; }
  function mins(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function fmt(t) { var p = t.split(":"), h = +p[0]; return ((h + 11) % 12 + 1) + (p[1] === "00" ? "" : ":" + p[1]) + " " + (h < 12 ? "AM" : "PM"); }
  function hoursOn(day) { return D.hours.filter(function (h) { return h.days.indexOf(day) > -1; })[0]; }
  function openState() {
    var n = uae(), h = hoursOn(n.day);
    if (h && n.m >= mins(h.open) && n.m < mins(h.close)) return { open: true, text: "Open now · until " + fmt(h.close) };
    if (h && n.m < mins(h.open)) return { open: false, text: "Closed · opens today at " + fmt(h.open) };
    return { open: false, text: "Closed · opens tomorrow at " + fmt(hoursOn((n.day + 1) % 7).open) };
  }
  function paintStatus() {
    var s = openState(), el = $("[data-status]");
    el.classList.toggle("open", s.open); el.classList.toggle("closed", !s.open);
    $(".status-text", el).textContent = s.text;
  }
  paintStatus(); setInterval(paintStatus, 60000);

  /* ---------- Thread helpers ---------- */
  function now() { var d = new Date(); return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
  function scrollDown() { thread.scrollTop = thread.scrollHeight; }
  function addMe(text) {
    var m = document.createElement("div");
    m.className = "msg me"; m.innerHTML = "<p>" + esc(text) + "</p><time>" + now() + "</time>";
    thread.appendChild(m); scrollDown();
  }
  var queue = Promise.resolve();
  function bot(html, opts) {
    opts = opts || {};
    queue = queue.then(function () {
      return new Promise(function (resolve) {
        var t = document.createElement("div"); t.className = "typing"; t.innerHTML = "<span></span><span></span><span></span>";
        t.setAttribute("aria-hidden", "true");
        thread.appendChild(t); scrollDown();
        setTimeout(function () {
          t.remove();
          var m = document.createElement("div");
          m.className = "msg bot" + (opts.wide ? " wide" : "");
          m.innerHTML = html + (opts.wide ? "" : "<time>" + now() + "</time>");
          thread.appendChild(m); scrollDown();
          if (window.glfBindButtons) window.glfBindButtons();
          resolve();
        }, reduced ? 0 : (opts.fast ? 250 : 550));
      });
    });
    return queue;
  }
  function p(t) { return "<p>" + t + "</p>"; }
  function acts(list) {
    return '<div class="actions">' + list.map(function (a) {
      if (a.href) return '<a class="act ' + (a.cls || "") + '" href="' + a.href + '"' + (a.blank ? ' target="_blank" rel="noopener"' : "") + (a.act ? ' data-act="' + a.act + '"' : "") + ">" + a.label + "</a>";
      if (a.order) return '<span class="act primary" role="button" tabindex="0" data-glf-cuid="' + D.order.cuid + '" data-glf-ruid="' + D.order.ruid + '">' + a.label + "</span>";
      return '<button class="act ' + (a.cls || "") + '" type="button" data-act="' + a.act + '" data-say="' + esc(a.say || a.label) + '">' + a.label + "</button>";
    }).join("") + "</div>";
  }

  /* ---------- Quick replies ---------- */
  function quick() {
    var n = count(), list = [
      { label: "Menu", act: "menu" },
      { label: "Basket" + (n ? " (" + n + ")" : ""), act: "basket", hl: n > 0 },
      { label: "Are you open?", act: "hours" },
      { label: "Location", act: "where" },
      { label: "Catering", act: "catering" },
      { label: "Call us", act: "contact" },
      { label: "Photos", act: "photos" },
      { label: "About us", act: "about" }
    ];
    $("[data-quick]").innerHTML = list.map(function (q) {
      return '<button class="chip' + (q.hl ? " hl" : "") + '" type="button" data-act="' + q.act + '" data-say="' + esc(q.label.replace(/ \(\d+\)$/, "")) + '">' + q.label + "</button>";
    }).join("");
  }

  /* ---------- Cards ---------- */
  function itemCard(it) {
    var q = basket[it.id] || 0;
    var pic = it.img
      ? '<img src="' + IMG + "products/" + it.img + '" alt="' + esc(it.en) + '" loading="lazy" width="540" height="360" data-zoom>'
      : '<div class="noimg" aria-hidden="true">' + esc(it.en.charAt(0)) + "</div>";
    return '<div class="card">' + pic + '<div class="body"><b>' + esc(it.en) + "</b>" + (it.si ? "<small>" + esc(it.si) + "</small>" : "") +
      '<button class="add' + (q ? " in" : "") + '" type="button" data-add="' + it.id + '">' + (q ? "✓ " + q + " in basket · add 1" : "+ Add") + "</button></div></div>";
  }
  function showItems(items, intro) {
    var shown = items.slice(0, 16);
    bot(p(intro));
    return bot('<div class="cards">' + shown.map(itemCard).join("") + "</div>", { wide: true, fast: true });
  }
  function showCategory(id) {
    var c = catById[id], items = D.items.filter(function (i) { return i.cat === id; });
    showItems(items, "Here are our <b>" + esc(c.en) + "</b>" + (c.si ? " (" + esc(c.si) + ")" : "") + " – " + items.length + " items. Tap <b>+ Add</b> to put them in your basket.");
  }
  function showMenu() {
    bot(p("Here's our menu. Pick a category, or just type what you're craving (e.g. <i>fish bun</i>, <i>කොත්තු</i>)."));
    bot('<div class="cards">' + D.categories.map(function (c) {
      var n = D.items.filter(function (i) { return i.cat === c.id; }).length;
      return '<button class="card cat" type="button" data-act="cat:' + c.id + '" data-say="' + esc(c.en) + '"><img src="' + IMG + "products/" + c.cover + '" alt="" loading="lazy" width="540" height="360"><div class="body"><b>' +
        esc(c.en) + "</b><small>" + (c.si ? esc(c.si) + " · " : "") + n + " items</small></div></button>";
    }).join("") + "</div>", { wide: true, fast: true });
  }

  /* ---------- Basket ---------- */
  function basketHTML() {
    var ids = Object.keys(basket);
    if (!ids.length) return '<div class="basket" data-basket-card><h3>Your basket is empty</h3><p class="note">Tap <b>Menu</b> or type an item name to start.</p></div>';
    return '<div class="basket" data-basket-card><h3>Your basket · ' + count() + " item" + (count() === 1 ? "" : "s") + "</h3><ul>" + ids.map(function (id) {
      return "<li><span>" + esc(byId[id].en) + '</span><span class="step"><button type="button" data-dec="' + id + '" aria-label="Remove one">−</button><em>' + basket[id] +
        '</em><button type="button" data-inc="' + id + '" aria-label="Add one">+</button></span></li>';
    }).join("") + "</ul>" +
      acts([{ label: "Delivery", act: "mode:delivery", cls: "dark" }, { label: "Pick-up", act: "mode:pickup", cls: "dark" }, { label: "Clear", act: "clear" }]) +
      '<p class="note">Prices and timing are confirmed by the bakery when you order.</p></div>';
  }
  function refreshBaskets() {
    save("basket", basket);
    var html = basketHTML();
    $$("[data-basket-card]").forEach(function (el) { el.outerHTML = html; });
    $$("[data-add]").forEach(function (b) {
      var q = basket[b.getAttribute("data-add")] || 0;
      b.classList.toggle("in", q > 0); b.textContent = q ? "✓ " + q + " in basket · add 1" : "+ Add";
    });
    quick();
  }
  function orderText() {
    var t = "Hello Colombo Bakery, I would like to order:\n" + Object.keys(basket).map(function (id) { return "• " + basket[id] + " × " + byId[id].en; }).join("\n") +
      "\n\n" + (S.mode === "pickup" ? "I will pick up from the shop." : "Please deliver to me.");
    if (S.note) t += "\n" + (S.mode === "pickup" ? "Note: " : "Address / note: ") + S.note;
    return t;
  }
  function checkout() {
    var list = [];
    if (D.whatsapp) list.push({ label: "Send on WhatsApp", href: "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(orderText()), blank: true, cls: "wa" });
    list.push({ label: "Order online (prices & payment)", order: true });
    list.push({ label: "Call 050 386 4249", href: "tel:" + D.phone, cls: "dark" });
    list.push({ label: "Copy my order", act: "copy" });
    bot(p("Here's your order:") + "<p style=\"white-space:pre-line;background:#f3f4f6;border-radius:10px;padding:8px 10px\">" + esc(orderText()) + "</p>" +
      p("How would you like to send it?") + acts(list) +
      '<p style="font-size:.78rem;color:#6b7280;margin:6px 0 0">Online ordering opens the bakery\'s own ordering page, where you pick the items with prices and pay.</p>');
  }

  /* ---------- Replies ---------- */
  var R = {
    greet: function () {
      bot(p("Ayubowan! 👋 Welcome to <b>Colombo Bakery</b>, Ajman – specialist in Sri Lankan bakery products since 2000."));
      bot(p("I can show you our menu, opening hours and location, and help you put an order together. What would you like?"));
      if (count()) bot(p("You still have <b>" + count() + " item" + (count() === 1 ? "" : "s") + "</b> in your basket from last time.") + acts([{ label: "View basket", act: "basket" }]));
    },
    menu: showMenu,
    hours: function () {
      var s = openState(), n = uae();
      bot(p((s.open ? "✅ " : "🕒 ") + "<b>" + s.text + "</b> (UAE time).") +
        '<ul class="hours">' + D.hours.map(function (h) { return '<li class="' + (h.days.indexOf(n.day) > -1 ? "today" : "") + '"><span>' + h.label + "</span><span>" + fmt(h.open) + " – " + fmt(h.close) + "</span></li>"; }).join("") + "</ul>" +
        (s.open ? acts([{ label: "Order online", order: true }, { label: "See the menu", act: "menu" }]) : acts([{ label: "See the menu", act: "menu" }])));
    },
    where: function () {
      bot('<img class="photo" src="' + IMG + 'colombo_bakery_photo.jpg" alt="Colombo Bakery shop front" width="1082" height="726" data-zoom>' +
        p("📍 <b>Colombo Bakery</b><br>Shop #1,2,3, Ajman Industrial Area 1<br>Ajman, United Arab Emirates.") +
        acts([{ label: "Open in Google Maps", href: D.mapUrl, blank: true, cls: "primary" }, { label: "Call 050 386 4249", href: "tel:" + D.phone }]));
    },
    delivery: function () {
      bot(p("🚚 Our fleet of vehicles delivers our products all over <b>Ajman, Sharjah and Dubai</b>. You can also pick up from our shop in Ajman Industrial Area 1.") +
        acts([{ label: "Order online", order: true }, { label: "See the menu", act: "menu" }]));
    },
    catering: function () {
      bot('<img class="photo" src="' + IMG + 'outdoor_catering/outdoor_catering_1.jpg" alt="Live koththu station at an event" width="1280" height="960" data-zoom>' +
        p("🎉 <b>Lokka's Colombo Catering</b> – outdoor catering for parties and events.") +
        p("We cater all sorts of cakes, breads and buns, and short eats for any size of party or event orders, and provide live station <b>Kotthu and Hopper stalls</b>. We also cater to multinational companies and staff accommodations all over Dubai, Sharjah and Ajman.") +
        acts([{ label: "Call for catering", href: "tel:" + D.phone, cls: "primary" }, { label: "Short eats menu", act: "cat:shorts-eats" }]));
    },
    contact: function () {
      bot(p("📞 Talk to us today for your office, residence parties or individual orders.") +
        acts([{ label: "Hotline 050 386 4249", href: "tel:" + D.phone, cls: "dark" }, { label: "+971 6 743 9186", href: "tel:" + D.phone2 }, { label: "Facebook", href: D.facebook, blank: true }].concat(
          D.whatsapp ? [{ label: "WhatsApp", href: "https://wa.me/" + D.whatsapp, blank: true, cls: "wa" }] : [])));
    },
    about: function () {
      bot('<img class="photo" src="' + IMG + 'about_staff.jpg" alt="The Colombo Bakery team" width="1024" height="751" data-zoom>' +
        p("Colombo Bakery, a subsidiary of Lokkas group, was founded in 1998 to cater to the demand of the Sri Lankan community. It started in the year 2000 in Ajman as the first fully operational Sri Lankan bakery in the UAE.") +
        p("Our bakery operates 12 to 14 hours a day, and our bake department also makes Sri Lankan biscuit products for local and export markets."));
    },
    photos: function () {
      bot(p("📸 Some of the Sri Lankans' favourites from our kitchen:"));
      var h = ""; for (var i = 1; i <= 10; i++) h += '<div class="card"><img src="' + IMG + "featured_dishes/cb_dish" + i + '.jpg" alt="Featured dish ' + i + '" loading="lazy" width="600" height="400" data-zoom></div>';
      bot('<div class="cards">' + h + "</div>", { wide: true, fast: true });
    },
    app: function () {
      bot(p("📱 Download our online ordering app for Android:") + acts([{ label: "Google Play", href: D.playUrl, blank: true, cls: "primary" }]));
    },
    price: function () {
      bot(p("Prices are shown when you order online, or our team will tell you on the phone. Add what you'd like to your basket and choose how to send the order.") +
        acts([{ label: "Order online", order: true }, { label: "Call 050 386 4249", href: "tel:" + D.phone }]));
    },
    thanks: function () { bot(p("You're welcome! 🙏 Anything else? You can tap a button below or type an item name.")); },
    basket: function () { bot(basketHTML(), {}); },
    fallback: function (q) {
      bot(p("Sorry, I couldn't find <b>" + esc(q) + "</b>. 🤔 Try an item name like <i>fish bun</i>, <i>cutlet</i> or <i>kotthu</i>, or tap one of the buttons below.") +
        acts([{ label: "Show the menu", act: "menu" }, { label: "Call us", act: "contact" }]));
    }
  };

  /* ---------- Understanding what was typed ---------- */
  var FILLER = /\b(i|i'd|id|would|like|want|need|some|please|pls|give|me|get|can|could|have|a|an|the|to|order|buy|do|you|any|show|is|there)\b/g;
  function findItems(q) {
    var words = q.replace(FILLER, " ").split(/[\s,.!?]+/).filter(function (w) { return w.length > 1; });
    if (!words.length) return [];
    return D.items.filter(function (it) {
      var hay = (it.en + " " + it.si).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) > -1 || hay.indexOf(w.replace(/s$/, "")) > -1; });
    });
  }
  function findCategory(q) {
    for (var id in CAT_WORDS) if (CAT_WORDS[id].some(function (w) { return q.indexOf(w) > -1; })) return id;
    return null;
  }
  function understand(raw) {
    var q = raw.toLowerCase().trim();
    if (S.awaiting === "note") {
      S.awaiting = null;
      if (!/^(skip|no|none|nothing)$/.test(q)) S.note = raw.trim();
      return checkout();
    }
    if (/^(hi|hii+|hello|hey|ayubowan|salam|assalam|good (morning|afternoon|evening))\b/.test(q)) return R.greet();
    if (/\b(thank|thanks|thx|bohoma|sthuthi)\b/.test(q)) return R.thanks();
    if (/\b(price|prices|cost|how much|rate|aed|dhs)\b/.test(q)) return R.price();
    if (/\b(open|opening|hours?|time|close|closing|today|now)\b/.test(q) && !findItems(q).length) return R.hours();
    if (/\b(where|location|address|map|directions?|find you|shop)\b/.test(q)) return R.where();
    if (/\b(cater|catering|party|parties|event|function|wedding|office lunch)\b/.test(q)) return R.catering();
    if (/\b(deliver|delivery|area|areas|sharjah|dubai)\b/.test(q)) return R.delivery();
    if (/\b(phone|call|number|contact|whatsapp|talk)\b/.test(q)) return R.contact();
    if (/\b(basket|cart|checkout|my order)\b/.test(q)) return R.basket();
    if (/\b(about|history|story|since|who are you|lokkas group)\b/.test(q)) return R.about();
    if (/\b(app|android|download|play store)\b/.test(q)) return R.app();
    if (/\b(photo|photos|picture|pictures|gallery)\b/.test(q)) return R.photos();
    var items = findItems(q);
    if (items.length) return showItems(items, items.length === 1 ? "Here you go:" : "I found <b>" + items.length + "</b> items for “" + esc(raw.trim()) + "”:");
    var cat = findCategory(q);
    if (cat) return showCategory(cat);
    if (/\b(menu|items|products|food|eat|hungry|list|what do)\b/.test(q)) return R.menu();
    R.fallback(raw.trim());
  }

  /* ---------- Actions from buttons ---------- */
  function act(a) {
    if (a.indexOf("mode:") !== 0) S.awaiting = null;      // any other button cancels the address question
    if (a.indexOf("cat:") === 0) return showCategory(a.slice(4));
    if (a.indexOf("mode:") === 0) {
      if (!count()) return R.basket();
      S.mode = a.slice(5);
      S.awaiting = "note";
      return bot(p(S.mode === "pickup"
        ? "Great, pick-up from our shop in Ajman Industrial Area 1. Any note for us, e.g. the time you'll come? Type it below, or tap <b>Skip</b>."
        : "Great, delivery it is. Please type your <b>delivery area / building</b> below, or tap <b>Skip</b>.") + acts([{ label: "Skip", act: "skip" }]));
    }
    if (a === "skip") { S.awaiting = null; return checkout(); }
    if (a === "clear") { basket = {}; refreshBaskets(); return bot(p("Your basket is now empty.")); }
    if (a === "copy") {
      var txt = orderText();
      var done = function () { bot(p("✅ Copied! Paste it into a message to us.")); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { prompt("Copy your order:", txt); });
      else prompt("Copy your order:", txt);
      return;
    }
    if (R[a]) return R[a]();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act],[data-add],[data-inc],[data-dec],[data-zoom],[data-viewer-close],[data-info-toggle]");
    if (!t) return;
    var a;
    if ((a = t.getAttribute("data-add")) || (a = t.getAttribute("data-inc"))) {
      basket[a] = Math.min((basket[a] || 0) + 1, 99); refreshBaskets();
      if (t.hasAttribute("data-add") && !S.toldAdd) { S.toldAdd = true; bot(p("Added <b>" + esc(byId[a].en) + "</b> to your basket 👍 Keep adding, then tap <b>Basket</b> when you're ready."), { fast: true }); }
      return;
    }
    if ((a = t.getAttribute("data-dec"))) { basket[a] = (basket[a] || 0) - 1; if (basket[a] <= 0) delete basket[a]; refreshBaskets(); return; }
    if (t.hasAttribute("data-zoom")) { var v = $("[data-viewer]"); $("img", v).src = t.src; $("img", v).alt = t.alt; v.showModal(); return; }
    if (t.hasAttribute("data-viewer-close")) { $("[data-viewer]").close(); return; }
    if (t.hasAttribute("data-info-toggle")) {
      var pr = $(".profile"), open = pr.classList.toggle("open"); t.setAttribute("aria-expanded", open); return;
    }
    if ((a = t.getAttribute("data-act"))) {
      if (t.tagName === "A") return;                    // links (call, maps) just open
      addMe(t.getAttribute("data-say") || t.textContent.trim());
      act(a);
    }
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if ((e.key === "Enter" || e.key === " ") && t.hasAttribute && t.hasAttribute("data-glf-cuid")) { e.preventDefault(); t.click(); }
  });
  $("[data-viewer]").addEventListener("click", function (e) { if (e.target === this) this.close(); });
  $("[data-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value.trim(); if (!v) return;
    input.value = ""; addMe(v); understand(v);
  });

  /* ---------- Static links & start ---------- */
  $("[data-map]").href = D.mapUrl; $("[data-facebook]").href = D.facebook;
  $("[data-year]").textContent = new Date().getFullYear();
  thread.innerHTML = '<div class="day">Today</div>';
  quick();
  R.greet();
})();
