"""
Generate the HTML pages of v2.x/v2.0 (shared header/footer + page content).

Usage:  python tools/build_v2_0.py <repo-root>

The output is plain HTML. Edit page content here and re-run, so the header and footer
stay identical on every page. Styles: v2.x/v2.0/assets/css/style.css,
behaviour: assets/js/main.js, menu & hours data: assets/js/data.js.
"""
import os, sys

OUT = os.path.join(os.path.abspath(sys.argv[1]), "v2.x", "v2.0")
CUID, RUID = "63b492b7-8318-4056-ba9e-a2343ce8375d", "f2e3e549-0cf4-4054-a9a8-be88bb5f03c7"
ORDER = 'data-glf-cuid="%s" data-glf-ruid="%s"' % (CUID, RUID)
PLAY = "https://play.google.com/store/apps/details?id=com.traksyslanka.webview_cb"
FB = "https://www.facebook.com/colombobakery/"
MAP = ("https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d14419.613673418553!2d55.481316!3d25.3745532!3m2!1i1024!2i768"
       "!4f13.1!3m3!1m2!1s0x0%3A0x906b0ff905f2939!2sColombo+Bakery!5e0!3m2!1sen!2slk!4v1534011147550")
DESC = ("Lokka's Colombo Bakery, Ajman for Authentic Sri Lankan food and snacks. "
        "One of the largest suppliers of Sri Lankan bakery products in the world")

def svg(d, extra=""):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
            'stroke-linejoin="round" aria-hidden="true"%s>%s</svg>' % (extra, d))

I = {
    "phone": svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
    "mobile": svg('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
    "pin": svg('<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
    "clock": svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    "bag": svg('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>'),
    "truck": svg('<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>'),
    "chef": svg('<path d="M6 13.9A4 4 0 0 1 7.2 6a5 5 0 0 1 9.6 0A4 4 0 0 1 18 13.9V21H6z"/><path d="M6 17h12"/>'),
    "users": svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
    "star": svg('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'),
    "shield": svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    "fire": svg('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.4 2.8 2.5 2.8z"/>'),
    "building": svg('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>'),
    "arrow": svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    "menu": svg('<path d="M3 6h18M3 12h18M3 18h18"/>'),
    "search": svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
    "facebook": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8V6.1c0-.9.2-1.4 1.6-1.4H18V1.2C17.6 1.1 16.3 1 14.9 1 11.9 1 10 2.8 10 6.1V8H7v4h3v11h4V12h3.3l.5-4z"/></svg>',
    "play": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 2.5v19c0 .5.6.8 1 .5l16-9.5c.4-.3.4-.9 0-1.1L5 2c-.4-.3-1 0-1 .5z"/></svg>',
}

NAV = [("index.html", "Home"), ("about-us.html", "About Us"), ("menu.html", "Menu"),
       ("outdoor-catering.html", "Outdoor Catering"), ("contact-us.html", "Contact Us")]

HOURS_LIST = """<ul class="hours">
  <li data-days="6,0,1,2,3"><span>Saturday – Wednesday</span><span>11:00 AM – 10:00 PM</span></li>
  <li data-days="4,5"><span>Thursday &amp; Friday</span><span>11:00 AM – 11:00 PM</span></li>
</ul>"""

ADDRESS = "Shop #1,2,3, Ajman Industrial Area 1, Ajman, United Arab Emirates"


def head(title, page):
    return f"""<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{DESC}">
<meta name="keywords" content="Colombo Bakery, Sri lankan Food &amp; Beverages Dine in and delivery in Ajman, Sri Lankan Bakery UAE, pol rotti, malu paan, මස් රොටි, චයිනීස් රෝල්, කට්ලට්, මාළු පාන්, පොල් රොටි, Vegetable Rotti, එලවළු රොටි">
<meta name="theme-color" content="#0b2a55">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{DESC}">
<meta property="og:type" content="website">
<meta property="og:image" content="assets/img/baker.jpg">
<link rel="icon" href="assets/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&amp;family=Inter:wght@400;500;600;700&amp;family=Noto+Sans+Sinhala:wght@400;500&amp;display=swap">
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body data-page="{page}">
<a class="skip" href="#main">Skip to content</a>
"""


def header(page):
    links = "".join('<a href="%s"%s>%s</a>' % (h, ' aria-current="page"' if h == page else "", t) for h, t in NAV)
    return f"""<div class="topbar">
  <div class="container">
    <span class="status" data-status><span class="status-dot"></span><span class="status-text">Opening hours: 11:00 AM – 10:00 PM</span></span>
    <div class="topbar-links">
      <a href="tel:+97167439186" class="hide-sm">+971 6 743 9186</a>
      <a href="tel:+971503864249">+971 50 386 4249</a>
      <a href="{FB}" target="_blank" rel="noopener" aria-label="Colombo Bakery on Facebook" class="hide-sm">Facebook</a>
    </div>
  </div>
</div>
<header class="site-header">
  <div class="container">
    <a class="brand" href="index.html"><img src="assets/img/Colombo-Bakery-Logo_small2.png" alt="Colombo Bakery – Specialist in Sri Lankan bakery products" width="246" height="124"></a>
    <nav class="nav" id="site-nav" aria-label="Main">{links}</nav>
    <div class="header-actions">
      <a class="btn btn-outline btn-sm call-btn" href="tel:+971503864249">{I["phone"]}Call</a>
      <span class="btn btn-primary btn-sm" role="button" tabindex="0" {ORDER}>{I["bag"]}Order Online</span>
      <button class="menu-toggle" type="button" aria-controls="site-nav" aria-expanded="false"><span class="sr-only">Menu</span>{I["menu"]}</button>
    </div>
  </div>
</header>
<main id="main">
"""


def footer():
    links = "".join('<li><a href="%s">%s</a></li>' % (h, t) for h, t in NAV)
    return f"""</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <a class="footer-logo" href="index.html"><img src="assets/img/Colombo-Bakery-Logo_small2.png" alt="Colombo Bakery" width="246" height="124" loading="lazy"></a>
        <p>Colombo Bakery, a subsidiary of Lokkas group, was founded in 1998 to cater to the demand of the Sri Lankan community. Within a short span of time it became a household name, not only among Sri Lankans but also among other communities living in the United Arab Emirates.</p>
        <div class="socials"><a href="{FB}" target="_blank" rel="noopener" aria-label="Facebook">{I["facebook"]}</a></div>
      </div>
      <div>
        <h4>Explore</h4>
        <ul class="footer-links">{links}</ul>
      </div>
      <div>
        <h4>Visit us</h4>
        <p>Colombo Bakery<br>Shop #1,2,3,<br>Ajman Industrial Area 1<br>Ajman, United Arab Emirates.</p>
        <p>Hotline: <a href="tel:+971503864249">050 386 4249</a><br>Phone: <a href="tel:+97167439186">+971 6 743 9186</a></p>
        <p>Sat – Wed: 11:00 AM – 10:00 PM<br>Thu &amp; Fri: 11:00 AM – 11:00 PM</p>
      </div>
      <div>
        <h4>Order on the app</h4>
        <p>Scan or click the image below to download our online ordering app.</p>
        <a href="{PLAY}" target="_blank" rel="noopener"><img class="footer-qr" src="assets/img/CB_android_QR.png" alt="QR code: download the Colombo Bakery ordering app on Google Play" width="110" height="110" loading="lazy"></a>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2018 – <span data-year>2026</span> Colombo Bakery, Ajman, United Arab Emirates. All Rights Reserved.</span>
      <span>Experimental AI rebuild, not the official site · <a href="../../index.html">All versions</a></span>
    </div>
  </div>
</footer>
<span class="btn btn-primary fab" role="button" tabindex="0" {ORDER}>{I["bag"]}Order Online</span>
<script src="assets/js/data.js"></script>
<script src="assets/js/main.js"></script>
<script src="https://www.fbgcdn.com/embedder/js/ewm2.js" async></script>
</body>
</html>
"""


def gallery(title="Sri Lankans' Favorite", eyebrow="Featured dishes", alt_bg=False):
    btns = "".join(
        '<button type="button" data-full="assets/img/featured_dishes/cb_dish%d.jpg"><img src="assets/img/featured_dishes/cb_dish%d.jpg" '
        'alt="Featured dish %d" loading="lazy" decoding="async" width="600" height="400"></button>' % (i, i, i)
        for i in range(1, 11))
    return f"""<section class="section{' section-alt' if alt_bg else ''}">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
    <div class="gallery reveal">{btns}</div>
  </div>
</section>
<dialog class="lightbox" id="lightbox"><button class="close" type="button" aria-label="Close">×</button><img src="" alt=""></dialog>
"""


def page_hero(title, text, img, crumb):
    return f"""<section class="page-hero" style="background-image:url('{img}')">
  <div class="container">
    <div class="crumbs"><a href="index.html">Home</a> / {crumb}</div>
    <h1>{title}</h1>
    <p>{text}</p>
  </div>
</section>
"""


def cta(title, text):
    return f"""<section class="section" style="padding-top:0">
  <div class="container">
    <div class="cta reveal">
      <div><h2>{title}</h2><p>{text}</p></div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <a class="btn btn-light" href="tel:+971503864249">{I["phone"]}050 386 4249</a>
        <span class="btn btn-light" role="button" tabindex="0" {ORDER}>{I["bag"]}Order Online</span>
      </div>
    </div>
  </div>
</section>
"""


def visit_section():
    return f"""<section class="section" id="visit">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Visit us</span><h2>Find us in Ajman</h2></div>
    <div class="grid grid-2">
      <div class="card visit-card reveal">
        <h3>{I["clock"].replace('<svg', '<svg style="width:22px;height:22px;vertical-align:-4px;margin-right:8px;color:#d9720a"')}Opening hours</h3>
        {HOURS_LIST}
        <ul class="info-list" style="margin-top:24px">
          <li><span class="ico">{I["pin"]}</span><span><b>Colombo Bakery</b>{ADDRESS}</span></li>
          <li><span class="ico">{I["phone"]}</span><span><b>Hotline</b><a href="tel:+971503864249">050 386 4249</a> · <a href="tel:+97167439186">+971 6 743 9186</a></span></li>
        </ul>
      </div>
      <div class="reveal"><iframe class="map" src="{MAP}" title="Map: Colombo Bakery, Ajman" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
    </div>
  </div>
</section>
"""


# ------------------------------------------------------------------ pages
def home():
    cats = [("bakery-products", "Bakery Products", "", "Bakery_Products.jpg"),
            ("shorts-eats", "Short Eats", "ෂෝට් ඊට්ස්", "Short_Eats.jpg"),
            ("koththu", "Koththu", "කොත්තු", "Mixed_Kothu.jpg"),
            ("fried-rice", "Fried Rice", "ෆ්‍රයිඩ් රයිස්", "Mixed_Fried_Rice.jpg"),
            ("lokka-s-mixture", "Lokka's Products", "මික්ස්චර් වර්ග", "mixtures.jpg"),
            ("bites", "Bites", "", "Develled_Chicken.jpg")]
    cards = "".join(f"""<a class="cat-card reveal" href="menu.html#{cid}">
        <img src="assets/img/products/{img}" alt="{name}" loading="lazy" decoding="async" width="540" height="360">
        <div class="body"><div><h3>{name}</h3>{'<span class="si">%s</span>' % si if si else ''}<span class="count" data-count-for="{cid}"></span></div><span class="arrow">{I["arrow"]}</span></div>
      </a>""" for cid, name, si, img in cats)
    return head("Colombo Bakery – Authentic Sri Lankan Bakery in Ajman", "index.html") + header("index.html") + f"""
<section class="hero">
  <div class="container">
    <div>
      <span class="eyebrow">Lokka's Colombo Bakery · Ajman, UAE</span>
      <h1>Authentic Sri Lankan Cuisine to <span>tickle your taste buds!</span></h1>
      <p class="lead">Oven fresh bakery products that make you feel like home, and short eats made to perfection with just the right amount of spices.</p>
      <div class="hero-actions">
        <span class="btn btn-primary" role="button" tabindex="0" {ORDER}>{I["bag"]}See Menu &amp; Order</span>
        <a class="btn btn-outline" href="menu.html">Browse the menu {I["arrow"]}</a>
      </div>
      <ul class="hero-facts">
        <li><strong>Since 2000</strong><span>Serving the UAE from Ajman</span></li>
        <li><strong>12–14 hrs</strong><span>Baking every day</span></li>
        <li><strong>3 Emirates</strong><span>Ajman, Sharjah &amp; Dubai</span></li>
      </ul>
    </div>
    <div class="hero-media">
      <img class="main" src="assets/img/baker.jpg" alt="A Colombo Bakery baker with a tray of fresh buns" width="1024" height="751" fetchpriority="high">
      <img class="float a" src="assets/img/products/Short_Eats.jpg" alt="Short eats" width="540" height="360">
      <img class="float b" src="assets/img/products/Bakery_Products.jpg" alt="Bakery products" width="540" height="360">
      <div class="hero-badge"><span class="ico">{I["fire"]}</span><span><b>Oven fresh</b>Baked daily in Ajman</span></div>
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="container split">
    <div class="split-media reveal"><img src="assets/img/nazeer.jpg" alt="At the Colombo Bakery counter" width="735" height="668" loading="lazy"></div>
    <div class="reveal">
      <span class="eyebrow">Welcome</span>
      <h2>Welcome to Colombo Bakery</h2>
      <p class="lead">We are Colombo Bakery with a passion for offering fresh &amp; delicious food at an affordable price. As the name implies, our first love is bakery products.</p>
      <p>Colombo Bakery, the first fully operational Sri Lankan bakery, started in the year 2000 in the Emirate of Ajman to cater to the Sri Lankans living in the UAE. As a result of our commitment to provide the best products, our customer base has continued to grow throughout the past two decades.</p>
      <ul class="ticks"><li>Sri Lankan food</li><li>Bakery products</li><li>Snacks, short eats &amp; Lokka's mixtures</li></ul>
      <a class="btn btn-outline" href="about-us.html">More about us {I["arrow"]}</a>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Our menu</span><h2>Our Products Range</h2><p>From oven-fresh buns to koththu and devilled bites, there's something for every craving.</p></div>
    <div class="grid grid-3">{cards}</div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="container">
    <div class="order-band reveal" style="background-image:url('assets/img/order_taking.jpg')">
      <div class="inner">
        <div>
          <span class="eyebrow">Online ordering</span>
          <h2>Your order confirmed in REAL-TIME</h2>
          <p>Online ordering NOW enabled for pick-up or delivery. Just tell us what you want and we'll prepare it as fast as we can. All orders are manually confirmed by us directly. Find out in real-time when your food is ready. Watch on-screen when your food is ready for pickup or when it gets delivered.</p>
          <span class="btn btn-primary" role="button" tabindex="0" {ORDER}>{I["bag"]}See MENU &amp; Order</span>
        </div>
        <div class="app-box">
          <a href="{PLAY}" target="_blank" rel="noopener"><img src="assets/img/CB_android_QR.png" alt="QR code for the Colombo Bakery app" width="110" height="110" loading="lazy"></a>
          <div><b>Get our ordering app</b><p>Scan or click to download our online ordering app for Android.</p>
            <a class="btn btn-outline btn-sm" href="{PLAY}" target="_blank" rel="noopener">{I["play"]}Google Play</a></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section section-navy">
  <div class="container split reverse">
    <div class="split-media reveal">
      <img src="assets/img/outdoor_catering/outdoor_catering_1.jpg" alt="Live koththu station at an event" width="1280" height="960" loading="lazy">
      <img class="stack" src="assets/img/outdoor_catering/outdoor_catering_2.jpg" alt="Hoppers served at an event" width="1280" height="960" loading="lazy">
    </div>
    <div class="reveal">
      <span class="eyebrow">Lokka's Colombo Catering</span>
      <h2>Catering for parties &amp; events</h2>
      <p>We specialize in outdoor catering service for parties and events. We cater all sorts of cakes, breads and buns and short eats for any size of party or event orders.</p>
      <ul class="ticks" style="color:#fff"><li>Live station Kotthu and Hopper stalls</li><li>Corporate, private and event catering</li><li>Delivery all over Ajman, Sharjah and Dubai</li></ul>
      <a class="btn btn-primary" href="outdoor-catering.html">Outdoor Catering {I["arrow"]}</a>
    </div>
  </div>
</section>
""" + gallery(alt_bg=True) + visit_section() + footer()


def about():
    return head("About Us – Colombo Bakery", "about-us.html") + header("about-us.html") + page_hero(
        "About Us",
        "Colombo Bakery, a subsidiary of Lokkas group, was founded in 1998 to cater to the demand of the Sri Lankan community.",
        "assets/img/about_staff.jpg", "About Us") + f"""
<section class="section">
  <div class="container split">
    <div class="split-media reveal"><img src="assets/img/cb_work.jpg" alt="Our team preparing catering orders" width="1275" height="850" loading="lazy"></div>
    <div class="reveal">
      <span class="eyebrow">Our story</span>
      <h2>The first fully operational Sri Lankan bakery in the UAE</h2>
      <p>Colombo Bakery, the first fully operational Sri Lankan bakery, started in the year 2000 in the Emirate of Ajman to cater to the Sri Lankans living in the UAE. As a result of our commitment to provide the best products, our customer base has continued to grow throughout the past two decades.</p>
      <p>Ever since the opening of the bakery we have catered to a number of Sri Lankan events, functions and gatherings all over the UAE.</p>
      <p>Within a short span of time Colombo Bakery became a household name, not only among Sri Lankans but also among other communities living in the United Arab Emirates.</p>
    </div>
  </div>
</section>

<section class="section section-navy">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Why Colombo Bakery</span><h2>The key to our success is simple</h2>
      <p>Providing quality, consistent food that tastes great every single time.</p></div>
    <div class="grid grid-4">
      <div class="feature reveal"><span class="ico">{I["star"]}</span><h3>Excellent quality</h3><p>At Colombo Bakery we offer meals of excellent quality and invite you to try our delicious food.</p></div>
      <div class="feature reveal"><span class="ico">{I["chef"]}</span><h3>Authentic taste</h3><p>Our clients recognise our valuable services, best prices and authentic taste in our products.</p></div>
      <div class="feature reveal"><span class="ico">{I["shield"]}</span><h3>Hygienic kitchen</h3><p>Quality food prepared at very hygienic levels from our bakery, operated 12 to 14 hours a day.</p></div>
      <div class="feature reveal"><span class="ico">{I["truck"]}</span><h3>We deliver</h3><p>Our fleet of vehicles delivers our products all over Ajman, Sharjah and Dubai.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container split reverse">
    <div class="split-media reveal"><img src="assets/img/baker.jpg" alt="Baker with fresh buns" width="1024" height="751" loading="lazy">
      <img class="stack" src="assets/img/about_staff.jpg" alt="The Colombo Bakery team" width="1024" height="751" loading="lazy"></div>
    <div class="reveal">
      <span class="eyebrow">What we do</span>
      <h2>Bakery, catering &amp; export</h2>
      <p>We cater all sorts of cakes, breads and buns, and short eats for any size of party or event orders. We also provide live station Kotthu and Hopper stalls for such events.</p>
      <p>Our bake department manufactures a wide variety of Sri Lankan biscuit products, which are distributed to local and export markets.</p>
      <p>Our production department cum showroom is located in the Ajman New Industrial Area, from which our fleet of vehicles delivers our products all over Ajman, Sharjah and Dubai to cater to our valued clients.</p>
      <a class="btn btn-outline" href="menu.html">Discover our menu {I["arrow"]}</a>
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="container split">
    <div class="reveal">
      <span class="eyebrow">Our clients</span>
      <h2>Trusted by companies across the UAE</h2>
      <p class="lead">We take pride in catering to a number of multinational companies and staff accommodations all over Dubai, Sharjah and Ajman.</p>
      <p>It is in our best interest to serve all our clients with quality food prepared at very hygienic levels from our bakery, operated 12 to 14 hours a day!</p>
      <a class="btn btn-primary" href="outdoor-catering.html">Outdoor Catering {I["arrow"]}</a>
    </div>
    <div class="split-media reveal"><img src="assets/img/home_slide5.jpg" alt="Catering trays ready for delivery" width="1600" height="700" loading="lazy" style="aspect-ratio:4/3"></div>
  </div>
</section>
""" + gallery() + cta("Talk to us today",
    "For your office, residence parties or individual orders. We deliver to all major locations in Dubai and the northern Emirates.") + footer()


def menu():
    return head("Menu – Colombo Bakery", "menu.html") + header("menu.html") + page_hero(
        "Our Menu",
        "Bakery products, short eats, koththu, fried rice, Lokka's mixtures and bites. Tap <b>Order Now</b> to order online for pick-up or delivery.",
        "assets/img/products/Mixed_Kothu.jpg", "Menu") + f"""
<div class="menu-tools">
  <div class="container">
    <div class="tabs" role="toolbar" aria-label="Menu categories"></div>
    <label class="search"><span class="sr-only">Search the menu</span>{I["search"]}<input id="menu-search" type="search" placeholder="Search e.g. rotti, කොත්තු" autocomplete="off"></label>
  </div>
</div>
<div class="container" style="padding-bottom:80px">
  <div id="menu-root"><noscript><p style="padding:40px 0">Please enable JavaScript to see the menu, or call us on <a href="tel:+971503864249">050 386 4249</a>.</p></noscript></div>
  <div class="no-results" role="status">No items match your search. Try another name, or call us on <a href="tel:+971503864249">050 386 4249</a>.</div>
</div>
""" + cta("Planning a party or event?", "We cater for any size of party or event, with live Kotthu and Hopper stations.") + footer()


def catering():
    return head("Outdoor Catering – Colombo Bakery", "outdoor-catering.html") + header("outdoor-catering.html") + page_hero(
        "Colombo Catering",
        "We specialize in outdoor catering service for parties and events.",
        "assets/img/home_slide6.jpg", "Outdoor Catering") + f"""
<section class="section">
  <div class="container split">
    <div class="split-media reveal"><img src="assets/img/outdoor_catering/outdoor_catering_1.jpg" alt="Live koththu station" width="1280" height="960" loading="lazy"></div>
    <div class="reveal">
      <span class="eyebrow">Colombo Catering</span>
      <h2>Leading the way</h2>
      <p class="lead">Colombo Bakery's Catering service is regarded as one of the UAE's leading caterers specializing in corporate, private and event catering.</p>
      <p>We start each day with the freshest and the most unique ingredients to transform them into deliciously inspired cuisine cooked to perfection.</p>
      <a class="btn btn-primary" href="tel:+971503864249">{I["phone"]}Call for a quote</a>
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="container split reverse">
    <div class="split-media reveal"><img src="assets/img/outdoor_catering/outdoor_catering_2.jpg" alt="Fresh hoppers at an event" width="1280" height="960" loading="lazy"></div>
    <div class="reveal">
      <span class="eyebrow">Colombo Catering</span>
      <h2>Menu</h2>
      <p class="lead">Our dishes are brought to life with an absolute passion for detail, creativity and freshness.</p>
      <p>Our menus range from traditional local cuisines to the world's finest.</p>
      <a class="btn btn-outline" href="menu.html">Discover our menu {I["arrow"]}</a>
    </div>
  </div>
</section>

<section class="section section-navy">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">What we offer</span><h2>Catering for every occasion</h2></div>
    <div class="grid grid-4">
      <div class="feature reveal"><span class="ico">{I["building"]}</span><h3>Corporate</h3><p>Multinational companies and staff accommodations all over Dubai, Sharjah and Ajman.</p></div>
      <div class="feature reveal"><span class="ico">{I["users"]}</span><h3>Private &amp; events</h3><p>Sri Lankan events, functions and gatherings all over the UAE.</p></div>
      <div class="feature reveal"><span class="ico">{I["fire"]}</span><h3>Live stations</h3><p>Live station Kotthu and Hopper stalls for your event.</p></div>
      <div class="feature reveal"><span class="ico">{I["chef"]}</span><h3>Cakes &amp; short eats</h3><p>All sorts of cakes, breads, buns and short eats for any size of party.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container grid grid-2">
    <img class="reveal" src="assets/img/home_slide7.jpg" alt="Colombo Bakery stall at an outdoor event" width="1600" height="700" loading="lazy" style="border-radius:20px;box-shadow:var(--shadow);aspect-ratio:16/9;object-fit:cover">
    <img class="reveal" src="assets/img/home_slide5.jpg" alt="Catering trays prepared for an event" width="1600" height="700" loading="lazy" style="border-radius:20px;box-shadow:var(--shadow);aspect-ratio:16/9;object-fit:cover">
  </div>
</section>
""" + gallery(alt_bg=True) + cta("Talk to us today",
    "For your office, residence parties or individual orders. Call us today for your inquiry!") + footer()


def contact():
    return head("Contact Us – Colombo Bakery", "contact-us.html") + header("contact-us.html") + page_hero(
        "Contact Us",
        "Visit our shop in Ajman, call us for orders and inquiries, or order online for pick-up or delivery.",
        "assets/img/colombo_bakery_photo.jpg", "Contact Us") + f"""
<section class="section">
  <div class="container grid grid-2">
    <div class="card visit-card reveal">
      <h2 style="font-size:1.8rem">Get in touch</h2>
      <ul class="info-list">
        <li><span class="ico">{I["pin"]}</span><span><b>Colombo Bakery</b>Shop #1,2,3,<br>Ajman Industrial Area 1<br>Ajman, United Arab Emirates.</span></li>
        <li><span class="ico">{I["phone"]}</span><span><b>Hotline</b><a href="tel:+971503864249">050 386 4249</a></span></li>
        <li><span class="ico">{I["mobile"]}</span><span><b>Phone</b><a href="tel:+97167439186">+971 6 743 9186</a> · <a href="tel:+971503864249">+971 50 386 4249</a></span></li>
        <li><span class="ico">{I["facebook"]}</span><span><b>Facebook</b><a href="{FB}" target="_blank" rel="noopener">facebook.com/colombobakery</a></span></li>
      </ul>
      <h3 style="margin-top:28px">Opening hours</h3>
      {HOURS_LIST}
    </div>
    <div class="reveal"><iframe class="map" src="{MAP}" title="Map: Colombo Bakery, Ajman" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen style="min-height:100%"></iframe></div>
  </div>
</section>

<section class="section section-alt">
  <div class="container grid grid-3">
    <div class="card visit-card reveal" style="text-align:center">
      <img src="assets/img/Colombo_Bakery_QR.png" alt="QR code with our address and hotline" width="150" height="180" loading="lazy" style="margin:0 auto 14px;width:150px">
      <h3>Save our details</h3><p style="color:var(--muted);margin:0">Scan to save our address &amp; hotline on your phone.</p>
    </div>
    <div class="card visit-card reveal" style="text-align:center">
      <a href="{PLAY}" target="_blank" rel="noopener"><img src="assets/img/CB_android_QR.png" alt="QR code: Colombo Bakery app on Google Play" width="150" height="150" loading="lazy" style="margin:0 auto 14px;width:150px"></a>
      <h3>Order on the app</h3><p style="color:var(--muted);margin:0">Scan or click to download our online ordering app.</p>
    </div>
    <div class="card reveal" style="overflow:hidden"><img src="assets/img/colombo_bakery_photo.jpg" alt="The Colombo Bakery shop front" width="1082" height="726" loading="lazy" style="height:100%;object-fit:cover"></div>
  </div>
</section>
""" + cta("Hungry already?", "Order online for pick-up or delivery, or call our hotline.") + footer()


def redirect(cat):
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Menu – Colombo Bakery</title>
<link rel="canonical" href="../menu.html#{cat}">
<meta http-equiv="refresh" content="0; url=../menu.html#{cat}">
</head><body><p>This page has moved to <a href="../menu.html#{cat}">our menu</a>.</p></body></html>
"""


if __name__ == "__main__":
    pages = {"index.html": home(), "about-us.html": about(), "menu.html": menu(),
             "outdoor-catering.html": catering(), "contact-us.html": contact()}
    # Old menu pages (same names as v1.0) now point to the matching menu section.
    for cat in ["bakery-products", "shorts-eats", "koththu", "fried-rice", "lokka-s-mixture", "bites"]:
        pages["menu/%s.html" % cat] = redirect(cat)
    for name, html in pages.items():
        path = os.path.join(OUT, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(html)
    print("wrote", len(pages), "files to", OUT)
