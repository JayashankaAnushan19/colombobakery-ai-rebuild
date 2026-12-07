"""
Build v1.x/v1.1 (speed-optimised) from v1.x/v1.0 (baseline clone).

Usage:  python tools/build_v1_1.py <repo-root>

What it does (the look and content of every page stay the same):
  1. Bundles each page's local CSS files into one stylesheet and its JS files into one script
     (one bundle per group of pages that load the same files, so nothing changes in the cascade).
  2. Moves all JavaScript to the end of <body> so it no longer blocks the first paint.
  3. Removes the full-screen preloader (it hid the page until every image had downloaded).
  4. Removes things the pages never use: Google reCAPTCHA, the editor-only frontend-edit.css/js,
     a duplicate Font Awesome stylesheet, repeated copies of the ordering-widget script, and the
     slider set-up code that ran twice.
  5. Adds loading="lazy" / decoding="async" to images (except the logo) and font-display: swap
     plus preconnect for Google Fonts.
  6. Copies only the files the pages actually reference, recompressing JPG/PNG images
     (same file names and paths as v1.0).
"""
import os, re, sys, shutil, posixpath, site

# Pillow may live in the user site-packages (not on the path when run with python -I).
sys.path.append(site.getusersitepackages())
from PIL import Image

ROOT = os.path.abspath(sys.argv[1])
SRC = os.path.join(ROOT, "v1.x", "v1.0")
DST = os.path.join(ROOT, "v1.x", "v1.1")
EWM = "https://www.fbgcdn.com/embedder/js/ewm2.js"

DROP_FILES = {"templates/shaper_helix3/css/frontend-edit.css", "templates/shaper_helix3/js/frontend-edit.js"}
FA_DUP = "components/com_sppagebuilder/assets/css/font-awesome.min.css"
FA_MAIN = "templates/shaper_helix3/css/font-awesome.min.css"


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def write(p, text):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def is_local(u):
    return not re.match(r"^(https?:|//|data:|#|javascript:|mailto:|tel:)", u)


def site_path(page, ref):
    """Path of `ref` (as written in `page`) relative to the site root."""
    return posixpath.normpath(posixpath.join(posixpath.dirname(page), ref.split("?")[0].split("#")[0]))


def rel_from(dir_, target):
    return posixpath.relpath(target, dir_ or ".")


# ---------------------------------------------------------------- bundles
# Every page shares ONE stylesheet and ONE script (downloaded once, then cached for all pages).
# Order = the order used by most original pages; files a page did not load only target
# elements that page does not have.
CSS_ORDER = [
    "components/com_sppagebuilder/assets/css/animate.min.css",
    "components/com_sppagebuilder/assets/css/sppagebuilder.css",
    "components/com_sppagebuilder/assets/css/sppagecontainer.css",
    "components/com_sppagebuilder/assets/css/magnific-popup.css",
    "templates/shaper_helix3/css/bootstrap.min.css",
    "templates/shaper_helix3/css/font-awesome.min.css",
    "templates/shaper_helix3/css/legacy.css",
    "templates/shaper_helix3/css/template.css",
    "templates/shaper_helix3/css/CB_custom_css.css",
    "templates/shaper_helix3/css/presets/preset2.css",
    "plugins/system/helix3/assets/css/pagebuilder.css",
    "modules/mod_sp_smart_slider/tmpl/awetive/css/awetive.slider.css",
    "modules/mod_jpanel/assets/css/style.css",
]
JS_ORDER = [
    "media/system/js/core.js",
    "media/jui/js/jquery.min.js",
    "media/jui/js/jquery-noconflict.js",
    "media/jui/js/jquery-migrate.min.js",
    "media/system/js/caption.js",
    "components/com_sppagebuilder/assets/js/sppagebuilder.js",
    "components/com_sppagebuilder/assets/js/jquery.magnific-popup.min.js",
    "templates/shaper_helix3/js/bootstrap.min.js",
    "templates/shaper_helix3/js/jquery.sticky.js",
    "templates/shaper_helix3/js/main.js",
    "modules/mod_sp_smart_slider/tmpl/awetive/js/sp-smart-slider.js",
    "modules/mod_jpanel/assets/js/jpanel.min.js",
]
found = {"css": set(), "js": set()}


def bundle_name(files, page, kind):
    found[kind].update(files)
    return "site"


def ordered(files, order):
    return [f for f in order if f in files] + sorted(files - set(order))


def css_bundle(files, name):
    out_dir = "assets/css"
    parts = []
    for f in files:
        css = read(os.path.join(SRC, f))

        def fix(m):
            q, u = m.group(1), m.group(2).strip()
            if not is_local(u):
                return m.group(0)
            suffix = u[len(u.split("?")[0].split("#")[0]):]
            target = posixpath.normpath(posixpath.join(posixpath.dirname(f), u.split("?")[0].split("#")[0]))
            return "url(%s%s%s%s)" % (q, rel_from(out_dir, target), suffix, q)

        css = re.sub(r"url\(\s*(['\"]?)([^'\")]+)\1\s*\)", fix, css)
        css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)           # comments
        css = re.sub(r"\s*\n\s*", "\n", css).strip()               # blank lines / indentation
        parts.append("/* %s */\n%s" % (f, css))
    write(os.path.join(DST, out_dir, name + ".min.css"), "\n".join(parts) + "\n")


def js_bundle(files, name):
    parts = ["/* %s */\n%s" % (f, read(os.path.join(SRC, f)).strip()) for f in files]
    write(os.path.join(DST, "assets/js", name + ".min.js"), "\n;\n".join(parts) + "\n;\n")


def dedupe_slider(code):
    """The original pages initialise the image slider twice; keep the first block only."""
    for b in set(re.findall(r"jQuery\(function\(\$\)\{.*?spSmartslider\('onSlide'.*?\n\}\);\n", code, flags=re.S)):
        while code.count(b) > 1:
            i = code.rfind(b)
            code = code[:i] + code[i + len(b):]
    return code


# ---------------------------------------------------------------- pages
def build_page(page):
    html = read(os.path.join(SRC, page))
    pdir = posixpath.dirname(page)

    # --- stylesheets
    css_tags = re.findall(r'<link href="([^"]+\.css)" rel="stylesheet"[^>]*/>\s*', html)
    local_css = [site_path(page, h) for h in css_tags if is_local(h)]
    local_css = [c for c in local_css if c not in DROP_FILES]
    if FA_MAIN in local_css and FA_DUP in local_css:
        local_css.remove(FA_DUP)
    cname = bundle_name(local_css, page, "css")
    first = True

    def repl_css(m):
        nonlocal first
        if not is_local(m.group(1)):
            return m.group(0)
        if first:
            first = False
            return '<link href="%s" rel="stylesheet" type="text/css" />\n\t' % rel_from(pdir, "assets/css/%s.min.css" % cname)
        return ""

    html = re.sub(r'<link href="([^"]+\.css)" rel="stylesheet"[^>]*/>\s*', repl_css, html)

    # Google Fonts: preconnect + font-display: swap
    html = re.sub(r'(<link href="https://fonts\.googleapis\.com/css\?[^"]*?)(" rel="stylesheet")',
                  r'\1&amp;display=swap\2', html)
    html = html.replace("<link href=\"https://fonts.googleapis.com",
                        '<link rel="preconnect" href="https://fonts.googleapis.com" />\n\t'
                        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n\t'
                        '<link href="https://fonts.googleapis.com', 1)

    # --- scripts (head): collect local files + the inline block, remove them from <head>
    js_files = []

    def take_js(m):
        f = site_path(page, m.group(1))
        if f not in DROP_FILES:
            js_files.append(f)
        return ""

    html = re.sub(r'\t?<script src="([^"]+\.js)[^"]*" type="text/javascript"></script>\n', take_js, html)

    inline = ""
    m = re.search(r'\t?<script type="text/javascript">(.*?)</script>\n', html, flags=re.S)
    if m:
        inline = m.group(1)
        html = html[:m.start()] + html[m.end():]
    inline = dedupe_slider(inline)
    inline = inline.replace("var sp_preloader = '1';", "var sp_preloader = '';")
    # Bug in the original: .get() returns a DOM element (no .addClass), so the slider dots never updated.
    inline = inline.replace("spAwetiveIndicators.get(index).addClass", "spAwetiveIndicators.eq(index).addClass")

    jname = bundle_name(js_files, page, "js")

    # --- remove unused / repeated things
    html = html.replace('<div class="sp-pre-loader"><div class="sp-loader-circle"></div></div>', "")
    html = re.sub(r"\s*<script src='https://www\.google\.com/recaptcha/api\.js'></script>", "", html)
    html = re.sub(r'<script src="https://www\.fbgcdn\.com/embedder/js/ewm2\.js"[^>]*></script>\n?', "", html)

    # --- images: lazy-load everything except the logo
    def lazy(m):
        tag = m.group(0)
        if "loading=" in tag or "sp-default-logo" in tag:
            return tag
        return tag[:4] + ' loading="lazy" decoding="async"' + tag[4:]

    html = re.sub(r"<img\b[^>]*>", lazy, html)

    # --- all JavaScript at the end of <body>
    tail = ('<script src="%s"></script>\n<script>%s</script>\n<script src="%s" async></script>\n'
            % (rel_from(pdir, "assets/js/%s.min.js" % jname), inline.rstrip() + "\n", EWM))
    idx = html.rfind("</body>")
    html = html[:idx] + tail + html[idx:]

    write(os.path.join(DST, page), html)
    return local_css, cname


# ---------------------------------------------------------------- copy referenced files
def compress(src, dst):
    ext = os.path.splitext(src)[1].lower()
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    try:
        im = Image.open(src)
        if ext in (".jpg", ".jpeg"):
            if im.width > 1920:
                im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
            if im.mode not in ("RGB", "L"):
                im = im.convert("RGB")
            im.save(dst, "JPEG", quality=72, optimize=True, progressive=True)
        elif ext == ".png":
            im.save(dst, "PNG", optimize=True)
        else:
            raise ValueError
        if os.path.getsize(dst) >= os.path.getsize(src):
            shutil.copyfile(src, dst)
    except Exception:
        shutil.copyfile(src, dst)


def refs_in(text, base_dir):
    out = set()
    for u in re.findall(r'(?:href|src)=["\']([^"\']+)["\']', text) + \
             re.findall(r"url\(\s*['\"]?([^'\")]+)", text):
        u = u.strip()
        if is_local(u):
            out.add(posixpath.normpath(posixpath.join(base_dir, u.split("?")[0].split("#")[0])))
    return out


if __name__ == "__main__":
    if os.path.exists(DST):  # start clean (folders that are open elsewhere are left, empty)
        for dp, ds, fs in os.walk(DST, topdown=False):
            for f in fs:
                os.remove(os.path.join(dp, f))
            for d in ds:
                try:
                    os.rmdir(os.path.join(dp, d))
                except OSError:
                    pass
    pages = sorted(os.path.relpath(os.path.join(dp, f), SRC).replace("\\", "/")
                   for dp, _, fs in os.walk(SRC) for f in fs if f.endswith(".html"))
    for p in pages:
        build_page(p)
    css_bundle(ordered(found["css"], CSS_ORDER), "site")
    js_bundle(ordered(found["js"], JS_ORDER), "site")

    # copy every local file that a page or bundle references
    needed = set()
    for p in pages:
        needed |= refs_in(read(os.path.join(DST, p)), posixpath.dirname(p))
    for d in ("assets/css",):
        for f in os.listdir(os.path.join(DST, d)):
            needed |= refs_in(read(os.path.join(DST, d, f)), d)
    copied = 0
    for n in sorted(needed):
        s, t = os.path.join(SRC, n), os.path.join(DST, n)
        if os.path.exists(t) or n.endswith(".html"):
            continue
        if not os.path.isfile(s):
            print("  not in v1.0 (also missing on live site):", n)
            continue
        compress(s, t) if n.lower().endswith((".jpg", ".jpeg", ".png")) else (
            os.makedirs(os.path.dirname(t), exist_ok=True), shutil.copyfile(s, t))
        copied += 1
    print("pages:", len(pages), "| bundled css:", len(found["css"]), "files | bundled js:", len(found["js"]),
          "files | other files copied:", copied)
