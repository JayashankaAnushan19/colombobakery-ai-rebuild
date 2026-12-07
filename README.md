# Colombo Bakery – Website Rebuild Experiments

A personal experiment in using AI to rebuild a working website and then improve it, one version at a time.

The starting point is the public website of [Colombo Bakery](https://www.colombobakery.com/index.php), a Sri Lankan bakery in Ajman, UAE.

## Versions

Versions are grouped into **series**. Each series (`v1.x`, `v2.x`, …) is a different idea or approach, and each version inside a series (`v1.0`, `v1.1`, …) refines that idea.

| Series | Version | Status | Description |
|---|---|---|---|
| v1.x – Original site | [v1.0](v1.x/v1.0/index.html) | Done | Baseline clone. The original PHP (Joomla) site converted to static HTML/JS, with the same pages, text, photos and file names. |
| v1.x – Original site | [v1.1](v1.x/v1.1/index.html) | Done | Same look as v1.0, but faster (see below). |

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
tools/
  build_v1_1.py         Builds v1.1 from v1.0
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
