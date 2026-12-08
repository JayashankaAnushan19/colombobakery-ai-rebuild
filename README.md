# Colombo Bakery – Website Rebuild Experiments

A personal experiment in using AI to rebuild a working website and then improve it, one version at a time.

The starting point is the public website of [Colombo Bakery](https://www.colombobakery.com/index.php), a Sri Lankan bakery in Ajman, UAE.

## Versions

Versions are grouped into **series**. Each series (`v1.x`, `v2.x`, …) is a different idea or approach, and each version inside a series (`v1.0`, `v1.1`, …) refines that idea.

| Series | Version | Status | Description |
|---|---|---|---|
| v1.x – Original site | [v1.0](v1.x/v1.0/index.html) | Done | Baseline clone. The original PHP (Joomla) site converted to static HTML/JS, with the same pages, text, photos and file names. |
| v1.x – Original site | [v1.1](v1.x/v1.1/index.html) | Done | Same look as v1.0, but faster (see below). |
| v2.x – Modern redesign | [v2.0](v2.x/v2.0/index.html) | Done | A completely new, mobile-friendly website with the same photos, text and details (see below). |
| v2.x – Modern redesign | [v2.1](v2.x/v2.1/index.html) | Done | An app-style ordering experience modelled on popular UAE food and bakery apps (see below). |
| v2.x – Modern redesign | [v2.2](v2.x/v2.2/index.html) | Done (not fully tested yet) | Chat to order: the whole site is a chat with the bakery (see below). |

### v1.1 – What changed for speed

The pages look the same as v1.0. Only how they load has changed.

| | v1.0 | v1.1 |
|---|---|---|
| Full-screen loading overlay | Hides the page until **every** image has downloaded | Removed. The page shows straight away |
| Local CSS + JS files per page | 19–27 | **2** (`assets/css/site.min.css`, `assets/js/site.min.js`), shared and cached by all pages |
| JavaScript position | In `<head>`, blocks the first paint | At the end of `<body>` |
| Images (home page) | 1914 KB, all loaded at once | 1514 KB, recompressed and lazy-loaded (`loading="lazy"`) |
| Unused scripts | Google reCAPTCHA (no forms on the site), editor-only files, a second copy of Font Awesome, the ordering widget loaded 3 times | Removed / loaded once |
| Google Fonts | Blocking | `preconnect` + `font-display: swap` |
| Slider | Set up twice, and the indicator dots threw a JS error and never updated | Set up once, and the dots work |

v1.1 is generated from v1.0 by [tools/build_v1_1.py](tools/build_v1_1.py) (`python tools/build_v1_1.py .`). The script needs [Pillow](https://pypi.org/project/pillow/).

### v2.0 – Modern redesign

A new website built from scratch with plain HTML, CSS and JavaScript, with no Joomla, no PHP and no libraries. The photos, text, menu, phone numbers, opening hours and ordering service are the same as the original. Only the website itself changes.

- **Pages:** Home, About Us, Menu, Outdoor Catering, Contact Us. These are the same page names as before.
- **One menu page:** the six old menu pages are now one page with category tabs and a search box that accepts English or Sinhala. The old addresses (`menu/koththu.html` and so on) still work and jump to the right category.
- **Ordering:** every "Order Now" / "Order Online" button opens the same GloriaFood online-ordering service as the original site, so orders go to the bakery.
- **Live status:** the top bar shows "Open now" or "Closed" in UAE time, and today's opening hours are highlighted.
- **Mobile-friendly:** collapsible navigation, a two-column menu on phones and a floating Order button.
- **Fast:** one stylesheet, two small scripts, lazy-loaded images and no jQuery.
- **Copyright year:** updates automatically.

| File | What it holds |
|---|---|
| `assets/js/data.js` | Menu items, categories and opening hours. Edit this file to change the menu |
| `assets/css/style.css` | All styles (colours are at the top) |
| `assets/js/main.js` | Open/closed status, mobile menu, menu page, gallery |
| [tools/build_v2_0.py](tools/build_v2_0.py) | Generates the HTML pages, so the header and footer stay the same on every page |

To change page text, edit `tools/build_v2_0.py` and run `python tools/build_v2_0.py .`.

### v2.1 – App-style ordering

v2.1 takes a completely different approach. It studies why food and bakery apps are popular in the UAE and Ajman, and applies the same techniques using the bakery's real menu and details.

| What makes popular apps work | Example | How v2.1 applies it |
|---|---|---|
| Feels like an app: quick to open, easy one-handed use | Talabat, Careem | Bottom tab bar on phones (Home, Menu, Saved, Basket, Visit). Installable on the home screen (PWA) and works offline once opened. Uses system fonts, so nothing extra to download |
| Search first, then categories | Talabat | A search bar on the home screen (English or Sinhala) and category chips on the menu |
| Fast add-to-basket | Talabat, Careem | **+ / −** on every item, a sticky "View basket" bar, and a basket badge on the tab bar |
| Favourites and reorder | Talabat ("reorder your favorites") | ♥ to save items, a **Saved** tab, and an **Order again** row that restores your last basket in one tap |
| Delivery or pick-up | All delivery apps | A delivery / pick-up switch, with an address or note field |
| Order on WhatsApp | Common way to order in Ajman | The basket is turned into a ready-to-send WhatsApp message (see below) |
| Freshness and local area | Diamond Bakeries ("Freshly Baked Everyday, Ajman & Sharjah") | "Freshly baked every day in Ajman" and "Delivery & pick-up: Ajman, Sharjah & Dubai" |
| Loyalty and rewards | Paul Arabia, Al Mallah | **Not added.** Points need a server and a real rewards scheme from the bakery |

**Checkout options:**
- **Order online:** opens the bakery's existing GloriaFood ordering, with prices and payment.
- **Call to order.**
- **Copy my order:** copies the basket as text to paste into any message.
- **Send on WhatsApp:** hidden until the bakery confirms a WhatsApp number. To turn it on, set `whatsapp` in `v2.x/v2.1/assets/js/data.js`.

The basket, favourites, last order and language choice are saved on the device (localStorage). Nothing is sent anywhere until the customer chooses a checkout option.

No prices, deals or delivery times are invented, because the original site has none. The bakery confirms them when an order is placed.

Files: `index.html` (all screens), `assets/css/app.css`, `assets/js/app.js`, `assets/js/data.js`, `manifest.webmanifest` and `sw.js` (offline support). Install and offline mode only work when the site is served over http(s), for example on GitHub Pages, not when the file is opened directly.

### v2.2 – Chat to order

In Ajman many people order food on WhatsApp, so v2.2 turns the whole website into a chat with the bakery.

- **Ask by tapping or typing:** customers tap quick replies (Menu, Basket, Are you open?, Location, Catering, Call us, Photos, About us) or type freely, e.g. "fish bun", "කොත්තු", "are you open?", "where are you", "catering", "how much".
- **Replies:** the bakery replies with photo cards (with **+ Add**), opening hours with today highlighted, the shop photo with a Google Maps button, catering details, and the team and history.
- **Ordering:** add items in the chat, choose Delivery or Pick-up, type an address or note (or Skip), then send the order using the bakery's online ordering, a phone call, copying it, or WhatsApp. WhatsApp appears once `whatsapp` is set in `assets/js/data.js`.
- **How it works:** simple keyword matching runs on the page, with no AI and no server. Every answer uses details from the original site, and no prices are invented.
- **Photos:** v2.2 uses the photos in `v2.x/v2.0/assets/img` (the same files) instead of keeping its own copy.

Files: `index.html`, `assets/css/chat.css`, `assets/js/chat.js` (replies and keyword matching), `assets/js/data.js`.

The root [index.html](index.html) is a landing page that lists every version.

### Adding a new version

1. Create the folder, e.g. `v1.x/v1.1/` (it must contain an `index.html`).
2. Add one entry to the `SERIES` list at the bottom of the root `index.html`.
3. For a new series, also add a `vN.x/index.html` that redirects to `../index.html#vN.x` (copy `v1.x/index.html`).

## Structure

```
index.html              Landing page that lists all versions
README.md
v1.x/
  index.html            Redirects to the version list
  v1.0/
    index.html          Home
    about-us.html
    outdoor-catering.html
    contact-us.html
    menu/               bakery-products, shorts-eats, koththu, fried-rice, lokka-s-mixture, bites
    images/             Original photos (same paths as the live site)
    templates/ components/ modules/ media/ plugins/   Original CSS / JS / fonts
  v1.1/
    (same pages and image paths as v1.0)
    assets/css/site.min.css   All stylesheets in one file
    assets/js/site.min.js     All scripts in one file
v2.x/
  index.html            Redirects to the version list
  v2.0/
    index.html  about-us.html  menu.html  outdoor-catering.html  contact-us.html
    menu/                Old menu page names, redirecting to menu.html#<category>
    assets/css/style.css
    assets/js/data.js  assets/js/main.js
    assets/img/          Original photos (products/, featured_dishes/, outdoor_catering/)
  v2.1/
    index.html           App with all screens (Home, Menu, Saved, Basket, Visit)
    manifest.webmanifest, sw.js   Install on the home screen and offline support
    assets/css/app.css  assets/js/app.js  assets/js/data.js
    assets/img/          Original photos and app icons
  v2.2/
    index.html           Chat page (bakery profile + conversation)
    assets/css/chat.css  assets/js/chat.js  assets/js/data.js
                         Photos come from ../v2.0/assets/img, so keep v2.0 in place
tools/
  build_v1_1.py         Builds v1.1 from v1.0
  build_v2_0.py         Generates the v2.0 HTML pages
```

## Running it

No build step is needed. Open `index.html` in a browser, or start a local server:

```
python -m http.server 8000
```

Then open http://localhost:8000.

Google Fonts, the online-ordering widget and the social links load from the internet, so those parts need a connection.

## Disclaimer

This project is an **experiment with AI** to see whether an existing website can be rebuilt and made better.
It is **not** commercial, and it does not claim any copyright or ownership.

All brand names, logos, photos and text belong to their respective owners. This project does not collect, share or disclose any private data.
Everything here is taken from the public website.

If you are the owner and have any concern, please contact me at **jayasankaanushan199@gmail.com**.
All related content and data will be removed on request.
