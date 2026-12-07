# Colombo Bakery – Website Rebuild Experiments

A personal experiment in using AI to rebuild a working website and then improve it, one version at a time.

The starting point is the public website of [Colombo Bakery](https://www.colombobakery.com/index.php), a Sri Lankan bakery in Ajman, UAE.

## Versions

Versions are grouped into **series**. Each series (`v1.x`, `v2.x`, …) is a different idea or approach, and each version inside a series (`v1.0`, `v1.1`, …) refines that idea.

| Series | Version | Status | Description |
|---|---|---|---|
| v1.x – Original site | [v1.0](v1.x/v1.0/index.html) | Done | Baseline clone. The original PHP (Joomla) site converted to static HTML/JS, with the same pages, text, photos and file names. |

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
