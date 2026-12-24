#!/usr/bin/env python3
"""Genera el sitio estático de iGlobal Solution (rediseño).
Uso: python3 src/build.py   → escribe los .html en la raíz del proyecto."""
import json, re, html, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from sv import tr as sv_tr
from en import tr as en_tr

ROOT = pathlib.Path(__file__).resolve().parent.parent

def ver(rel):
    """Cache-busting: hash corto del archivo (GitHub Pages cachea 10 min)."""
    import hashlib
    return hashlib.md5((ROOT / rel).read_bytes()).hexdigest()[:8]
PRICES = json.loads(re.search(r'window\.IG_PRICES=(.*);', (ROOT / 'assets/js/prices.js').read_text()).group(1))
esc = html.escape

PHONE, PHONE_TEL = '0300-472328', 'tel:0300472328'
MOBILE, MOBILE_TEL = '044 721 0032', 'tel:+358447210032'
EMAIL = 'info@iglobal.fi'
ADDR, CITY = 'Isokatu 18', '68600 Pietarsaari'
MAPS = 'https://g.page/iGlobalService?share'
FB = 'https://www.facebook.com/iGlobalService/'
SHOP = 'https://www.iglobalshop.fi/'
SV = 'https://www.iglobal.fi/sv/'
ORDER = ['apple', 'samsung', 'oneplus', 'huawei', 'google', 'xiaomi', 'asus', 'sony', 'nokia', 'motorola']
BRAND_IMG = {
  'apple': 'iphoneservicebild3-1024x1024.jpg', 'samsung': 'samsunggalaxys22ultrablack-768x768.jpg',
  'oneplus': 'oneplus9problack-768x768.jpg', 'huawei': 'Huawei-iglobal-1.webp',
  'google': 'iGlobal-google-696-x-954.webp', 'asus': 'Iglobal-Asus-puhelinkorjaus.webp',
  'nokia': 'Iglobal-puhelinhuolto-Nokia.webp', 'sony': 'Iglobal-sony-puhelinkorjaus.jpg',
  'motorola': 'motorola-bild.webp', 'xiaomi': None}
DISCOUNT = {'apple': {'type': 'combo', 'amount': 20, 'label': 'Combohinta (2+ korjausta)'}, 'xiaomi': None}
DEF_DISC = {'type': 'battery', 'amount': 10, 'label': 'Akku −10 € näytön yhteydessä'}
def nmodels(b): return sum(len(g['models']) for g in PRICES[b]['groups'])

# ---------- Icons (Lucide-style, inline) ----------
I = {
 'phone': '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
 'pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 'mail': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
 'arrow': '<path d="M5 12h14M13 5l7 7-7 7"/>',
 'ext': '<path d="M7 17 17 7M7 7h10v10"/>',
 'down': '<path d="m6 9 6 6 6-6"/>',
 'menu': '<path d="M4 7h16M4 12h16M4 17h10"/>',
 'x': '<path d="M18 6 6 18M6 6l12 12"/>',
 'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
 'zap': '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
 'heart': '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
 'tool': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8z"/>',
 'box': '<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
 'store': '<path d="m2 7 4.4-4.4A2 2 0 0 1 7.8 2h8.4a2 2 0 0 1 1.4.6L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20v3a3 3 0 0 1-5 2 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-2z"/>',
 'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 'check': '<path d="M20 6 9 17l-5-5"/>',
 'battery': '<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2M6 11v2M10 11v2"/>',
 'smart': '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
 'laptop': '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.3 2.6a1 1 0 0 1-.9 1.4H3.6a1 1 0 0 1-.9-1.4L4 16"/>',
 'cart': '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
 'star': '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="currentColor"/>',
 'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
 'copy': '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 'cookie': '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5h.01M16 15.5h.01M12 12h.01M11 17h.01M7 14h.01"/>',
 'cpu': '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
 'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 'chat': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 'fb': '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
}
def ic(n, cls=''):
    return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{I[n]}</svg>'
ARR = ic('arrow', 'arr')

# ---------- Layout ----------
THEME_BTN = ('<button class="theme-btn" type="button" data-theme-toggle aria-label="Vaihda teema" title="Vaihda teema">'
  '<span class="t-a"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/></svg> Auto</span>'
  '<span class="t-l"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg> Vaalea</span>'
  '<span class="t-d"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg> Tumma</span></button>')
THEME_JS = "<script>(function(){var t;try{t=localStorage.getItem('ig_theme')}catch(e){}var d=document.documentElement;d.setAttribute('data-theme-pref',t||'auto');if(t==='light'||t==='dark')d.setAttribute('data-theme',t)})()</script>"
NAV = [('index.html', 'Etusivu'), ('huolto.html', 'Huolto'), ('tietokoneiden-huolto.html', 'PC/MAC huolto'),
       ('postipalvelu.html', 'Postipalvelu'), ('kauppa.html', 'Verkkokauppa'), ('tietoa-meista.html', 'Tietoa meistä'), ('ota-yhteytta.html', 'Ota yhteyttä')]

def header(cur):
    def cls(h): return ' aria-current="page"' if h == cur else ''
    brands = ''.join(f'<a href="huolto-{b}.html">{PRICES[b]["name"]}<span>{nmodels(b)} mallia</span></a>' for b in ORDER)
    huolto_cur = ' is-current' if cur.startswith('huolto') or cur == 'tietokoneiden-huolto.html' else ''
    drawer_brands = ''.join(f'<a href="huolto-{b}.html">{PRICES[b]["name"]}</a>' for b in ORDER)
    return f'''<a class="skip" href="#main">Siirry sisältöön</a>
<div class="topbar"><div class="container">
  <div class="topbar__info">
    <a href="{PHONE_TEL}">{ic('phone')}Huolto {PHONE}</a>
    <a class="hide-m" href="{MAPS}" target="_blank" rel="noopener">{ic('pin')}{ADDR}, Pietarsaari</a>
    <span class="hide-m">{ic('clock')}ma–pe 10–17</span>
  </div>
  <div class="topbar__right">
    <span class="status" data-status><i></i><span>ma–pe 10–17</span></span>
    <a class="fb" href="{FB}" target="_blank" rel="noopener" aria-label="Facebook">{ic('fb')}</a>
    {THEME_BTN}
    __LANGS__
  </div>
</div></div>
<header class="header"><div class="container">
  <a class="logo" href="index.html" aria-label="iGlobal Solution – etusivu"><img class="logo-l" src="assets/img/logo.png" alt="iGlobal Solution" width="160" height="40"><img class="logo-d" src="assets/img/logo-white.png" alt="iGlobal Solution" width="160" height="40"></a>
  <nav class="nav" aria-label="Päävalikko">
    <a href="index.html"{cls('index.html')}>Etusivu</a>
    <div class="nav__drop{huolto_cur}">
      <button aria-haspopup="true">Huolto {ic('down')}</button>
      <div class="mega">
        <div><h4>Puhelinhuolto merkeittäin</h4><div class="mega__brands">{brands}</div></div>
        <div class="mega__side">
          <a class="item" href="huolto.html"><b>Kaikki puhelinhuollot →</b><small>Hae mallisi ja katso hinta</small></a>
          <a class="item" href="tietokoneiden-huolto.html"><b>PC/MAC huolto →</b><small>Ilmainen vianetsintä</small></a>
          <a class="item" href="postipalvelu.html"><b>Postipalvelu →</b><small>Lähetä laite ilmaiseksi</small></a>
        </div>
      </div>
    </div>
    <a href="postipalvelu.html"{cls('postipalvelu.html')}>Postipalvelu</a>
    <a href="kauppa.html"{' aria-current="page"' if cur in SHOP_PAGES else ''}>Verkkokauppa</a>
    <a href="tietoa-meista.html"{cls('tietoa-meista.html')}>Tietoa meistä</a>
    <a href="ota-yhteytta.html"{cls('ota-yhteytta.html')}>Ota yhteyttä</a>
  </nav>
  <div class="header__cta">
    <a class="icon-btn" href="{PHONE_TEL}" aria-label="Soita {PHONE}">{ic('phone')}</a>
    <a class="icon-btn cart-btn" href="kassa.html" data-cart-open aria-label="Ostoskori">{ic('cart')}<span class="cart-count" hidden>0</span></a>
    <a class="btn" href="postipalvelu.html">Lähetä laite korjattavaksi {ARR}</a>
    <button class="icon-btn burger" data-drawer-open aria-controls="drawer" aria-expanded="false" aria-label="Avaa valikko">{ic('menu')}</button>
  </div>
</div></header>
<div class="drawer" id="drawer" aria-hidden="false">
  <div class="drawer__bg" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Valikko">
    <div class="drawer__head"><img class="logo-l" src="assets/img/logo.png" alt="iGlobal Solution"><img class="logo-d" src="assets/img/logo-white.png" alt="iGlobal Solution"><button class="icon-btn" data-drawer-close aria-label="Sulje valikko">{ic('x')}</button></div>
    <nav>
      <a href="index.html">Etusivu</a>
      <details><summary>Huolto {ic('down')}</summary><div><a href="huolto.html"><b>Kaikki</b></a>{drawer_brands}<a href="tietokoneiden-huolto.html">PC/MAC huolto</a></div></details>
      <a href="postipalvelu.html">Postipalvelu</a>
      <a href="kauppa.html">Verkkokauppa</a>
      <a href="tietoa-meista.html">Tietoa meistä</a>
      <a href="ota-yhteytta.html">Ota yhteyttä</a>
    </nav>
    <div class="drawer__foot">
      <a class="btn" href="postipalvelu.html">Lähetä laite korjattavaksi {ARR}</a>
      <a class="btn btn--ghost-dark" href="{MOBILE_TEL}">{ic('phone')} {MOBILE}</a>
      <a class="btn btn--ghost-dark" href="mailto:{EMAIL}">{ic('mail')} {EMAIL}</a>
      <a class="btn btn--ghost-dark" href="{MAPS}" target="_blank" rel="noopener">{ic('pin')} Vieraile meillä</a>
      {THEME_BTN}
    </div>
  </div>
</div>'''

def footer():
    lst = lambda items: '<ul>' + ''.join(f'<li><a href="{h}"{" target=_blank rel=noopener" if h.startswith("http") else ""}>{t}</a></li>' for h, t in items) + '</ul>'
    return f'''<footer class="footer"><div class="container">
  <div class="footer__top">
    <div class="footer__brand">
      <img class="logo-w" src="assets/img/logo-white.png" alt="iGlobal Solution" width="168" height="42">
      <p>Älypuhelin- ja tietokonehuoltoa Pietarsaaressa vuodesta 2012. Ilman ajanvarausta – tai lähetä laitteesi meille ilmaiseksi postitse.</p>
      <ul>
        <li><a href="{PHONE_TEL}">Huolto {PHONE}</a></li>
        <li><a href="mailto:{EMAIL}">{EMAIL}</a></li>
        <li><a href="{MAPS}" target="_blank" rel="noopener">{ADDR}, {CITY}</a></li>
        <li>ma–pe 10–17</li>
      </ul>
      <div class="socials"><a href="{FB}" target="_blank" rel="noopener" aria-label="Facebook">{ic('fb')}</a><a href="{MAPS}" target="_blank" rel="noopener" aria-label="Google Maps">{ic('pin')}</a><a href="mailto:{EMAIL}" aria-label="Sähköposti">{ic('mail')}</a></div>
      <a class="nsys" href="#" aria-label="NSYS Certified"><img src="assets/img/NSYSlogo2.jpg" alt="NSYS Certified" width="100" height="38" loading="lazy"></a>
    </div>
    <div><h4>Huolto</h4>{lst([(f'huolto-{b}.html', PRICES[b]['name']) for b in sorted(ORDER)])}</div>
    <div><h4>Linkit</h4>{lst([('index.html','Etusivu'),('huolto.html','Puhelinhuolto'),('tietokoneiden-huolto.html','PC/MAC huolto'),('kauppa.html','Verkkokauppa'),('postipalvelu.html','Postipalvelu'),('tietoa-meista.html','Tietoa meistä'),('ota-yhteytta.html','Ota yhteyttä')])}</div>
    <div><h4>Käytetyt puhelimet</h4>{lst([('kauppa.html?c=apple','Apple'),('kauppa.html?c=samsung','Samsung'),('kauppa.html?c=puhelimet','Kaikki puhelimet'),('kauppa.html?c=panssarilasit','Panssarilasit'),('kauppa.html?c=suojakuoret','Suojakuoret'),('kauppa.html?c=laturit','Laturit')])}</div>
    <div><h4>Käytetyt tietokoneet</h4>{lst([('kauppa.html?c=kannettavat','Kannettavat'),('kauppa.html?c=pelikoneet','Pelikoneet'),('kauppa.html?c=poytatietokoneet','Pöytätietokoneet'),('kauppa.html?c=tietokoneet','Kaikki tietokoneet')])}</div>
  </div>
  <div class="footer__bar">
    <span>© <span data-year>2026</span> iGlobal Solution Oy · Kaikki oikeudet pidätetään</span>
    <nav><a href="https://www.iglobal.fi/tietosuojaseloste/" target="_blank" rel="noopener">Tietosuoja</a><a href="https://www.iglobal.fi/evastekaytanto-eu/" target="_blank" rel="noopener">Evästekäytäntö</a></nav>
  </div>
</div></footer>
<div class="mbar"><a class="btn btn--light" href="{PHONE_TEL}">{ic('phone')} Soita</a><a class="btn" href="postipalvelu.html">{ic('box')} Lähetä laite</a></div>'''

def page(fname, title, desc, body, cur=None, extra_js=''):
    schema = {"@context": "https://schema.org", "@type": "MobilePhoneStore", "name": "iGlobal Solution Oy",
              "image": "assets/img/logo.png", "telephone": "+358300472328", "email": EMAIL,
              "address": {"@type": "PostalAddress", "streetAddress": ADDR, "postalCode": "68600", "addressLocality": "Pietarsaari", "addressCountry": "FI"},
              "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"], "opens": "10:00", "closes": "17:00"}],
              "aggregateRating": {"@type": "AggregateRating", "ratingValue": "4.9", "reviewCount": "80"},
              "sameAs": [FB]}
    out = f'''<!DOCTYPE html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#E03824">
<meta name="color-scheme" content="light dark">
{THEME_JS}
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:type" content="website"><meta property="og:image" content="assets/img/iGlobal-Solution-yritys-1.jpg">
__ALTERNATES__
<link rel="icon" href="assets/img/cropped-favicon2-192x192.png" sizes="192x192">
<link rel="apple-touch-icon" href="assets/img/cropped-favicon2-192x192.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/style.css?v={ver('assets/css/style.css')}">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False)}</script>
</head>
<body>
<div class="demo-bar">Uudistusehdotus · demo – ei virallinen iglobal.fi-sivusto</div>
{header(cur or fname)}
<main id="main">
{body}
</main>
{footer()}
<script src="assets/js/prices.js?v={ver('assets/js/prices.js')}"></script>
<script src="assets/js/main.js?v={ver('assets/js/main.js')}" defer></script>
<script src="assets/js/shop.js?v={ver('assets/js/shop.js')}" defer></script>
{extra_js}
</body>
</html>
'''
    (ROOT / fname).write_text(lang_chrome(out, fname, 'fi'))
    for lg in ('sv', 'en'):
        (ROOT / lg).mkdir(exist_ok=True)
        (ROOT / lg / fname).write_text(lang_chrome(to_lang(out, fname, lg), fname, lg))
    print('✓', fname, '+ sv/ + en/')

# ---------- Shared blocks ----------
REVIEWS = [
 ('Janica Sundell', 'Janica-Sundell-iGlobal-review.jpg', 'Erinomainen palvelu! Pyysin korjaamaan puhelimen näytön mahdollisimman pian, ja vaikka ensi alkuun oli tilattava puhelimeen sopiva näyttö, se oli valmis alle 24 tunnissa! Super tyytyväinen! 😌👌🏼'),
 ('Vidar Hästbacka', None, 'Nopea ja hyvä palvelu. Jätin puhelimeni teille näytön vaihtoa varten klo 10.00, ja sain noutaa sen 3 tuntia myöhemmin. Jos olisin lähettänyt sen korjattavaksi, se olisi vielä lojunut postissa silloin kun sain noutaa omani huollosta, ja olisin joutunut odottamaan palautusta 2–3 viikkoa.'),
 ('Ellinor Ahlvik-Fors', 'Ellinor-Ahlvik-Fors-iGlobal-review.jpg', 'Erittäin hyvä palvelu. Jätin teille kannettavan tietokoneeni näytön korjausta varten ja tuskin ehdin kotiin, ennen kuin sain tekstiviestin että se oli valmis. 😀'),
 ('Glen Cederberg', None, 'Loistavaa palvelua hyvään hintaan! Jätin huoltoon kannettavan HP tietokoneen jonka näyttö oli rikkoutunut ja heti seuraavana päivänä se oli korjattu! Jos olisin lähettänyt sen HP:n omaan huoltoon, se olisi lähetetty Viroon kuukauden mittaiselle ulkomaanmatkalle!'),
 ('Cajsa Östman', 'Cajsa-Ostman-iGlobal-review.jpg', 'Tosi hyvä asiakaspalvelu ja supernopea toimitus. Hyviä neuvoja ja auttava käsi, kun en itse kovin ymmärrä tekniikan päälle. Suosittelen!'),
 ('Lotta Forsbacka', None, 'Sain todella hyvää palvelua ja apua teiltä. Kaikki toimi nopeasti ja hyvin. Voi lämpimästi suositella teitä. Tulen pian uudelleen! 😊'),
]
def reviews_block(dark=False):
    cards = ''
    for n, img, t in REVIEWS:
        av = f'<img src="assets/img/{img}" alt="" width="46" height="46">' if img else f'<span class="avatar">{n[0]}</span>'
        cards += f'<article class="review"><span class="stars" aria-label="5 tähteä">★★★★★</span><p>{t}</p><div class="review__who">{av}<div><b>{n}</b><small>Asiakas</small></div></div></article>'
    return f'''<section class="section" id="arvostelut"><div class="container" data-carousel>
  <div class="sec-head sec-head--row reveal">
    <div><span class="eyebrow">Mitä asiakkaat kertovat?</span><h2>Asiakkaamme kiittävät.</h2>
      <div class="rating-cards">
        <div class="rating"><b>4,9</b><div><span class="stars">★★★★★</span><small>Perustuu 80+ arvosteluun</small></div></div>
        <div class="rating"><b>5,0</b><div><span class="stars">★★★★★</span><small>Perustuu 40+ arvosteluun</small></div></div>
      </div></div>
    <div class="car-nav"><button data-dir="-1" aria-label="Edellinen">{ic('arrow')}</button><button data-dir="1" aria-label="Seuraava">{ic('arrow')}</button></div>
  </div>
  <div class="reviews reveal">{cards}</div>
</div></section>'''.replace('data-dir="-1" aria-label="Edellinen"><svg class=""', 'data-dir="-1" aria-label="Edellinen"><svg style="transform:scaleX(-1)"')

def brand_grid():
    return '<div class="brands">' + ''.join(
        f'<a class="brand reveal" href="huolto-{b}.html"><b>{PRICES[b]["name"]}</b><small>{nmodels(b)} mallia hinnastossa</small><span class="link">Katso korjaushinnat {ic("arrow")}</span></a>'
        for b in ORDER) + '</div>'

def cta_band():
    return f'''<section class="section" style="padding-top:0"><div class="container"><div class="cta-band reveal">
  <div><span class="eyebrow">Puhelinongelmia?</span><h2>Lähetä laitteesi meille korjattavaksi tai etsi itsellesi uusi luuri.</h2><p class="muted" style="margin:0">Valikoimassamme on laadukkaita käytettyjä puhelimia – tai korjaamme vanhasi kuin uudeksi.</p></div>
  <div class="cta-band__btns"><a class="btn btn--lg" href="postipalvelu.html">{ic('box')} Postipalvelu</a><a class="btn btn--lg btn--dark" href="kauppa.html">{ic('cart')} iGlobal Shop</a></div>
</div></div></section>'''

HOURS = ''.join(f'<tr data-d="{d}"><td>{n}</td><td>{h}</td></tr>' for d, n, h in [(1,'Maanantai','10–17'),(2,'Tiistai','10–17'),(3,'Keskiviikko','10–17'),(4,'Torstai','10–17'),(5,'Perjantai','10–17'),(6,'Lauantai','Suljettu'),(0,'Sunnuntai','Suljettu')])
def visit_block(title='Vieraile meillä'):
    return f'''<section class="section" id="vieraile"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">Älypuhelinhuolto lähelläsi</span><h2>{title} – ilman ajanvarausta.</h2></div>
  <div class="visit reveal">
    <div class="visit__info">
      <div class="info-row"><span class="ic">{ic('pin')}</span><div><small>Osoite</small><a href="{MAPS}" target="_blank" rel="noopener">{ADDR}, {CITY}</a></div></div>
      <div class="info-row"><span class="ic">{ic('phone')}</span><div><small>Huolto</small><a href="{PHONE_TEL}">{PHONE}</a></div></div>
      <div class="info-row"><span class="ic">{ic('mail')}</span><div><small>Sähköposti</small><a href="mailto:{EMAIL}">{EMAIL}</a></div></div>
      <div class="info-row"><span class="ic">{ic('clock')}</span><div style="flex:1"><small>Aukioloajat · <span class="status" data-status style="color:inherit;font-size:.8rem;text-transform:none;letter-spacing:0"><i></i><span></span></span></small><table class="hours">{HOURS}</table></div></div>
      <a class="btn btn--dark" href="{MAPS}" target="_blank" rel="noopener" style="align-self:flex-start">Reittiohjeet {ic('ext')}</a>
    </div>
    <div class="map" id="map"><div class="map__ph"><div><p><b>Isokatu 18, Pietarsaari</b><br><span class="muted">Kartta ladataan Google Mapsista.</span></p><button class="btn btn--sm" data-loadmap>Näytä kartta</button></div></div></div>
  </div>
</div></section>'''
MAP_JS = '''<script>
(()=>{const m=document.getElementById('map');if(!m)return;const load=()=>{m.innerHTML='<iframe title="iGlobal Solution kartalla" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Isokatu+18,+68600+Pietarsaari&z=16&output=embed"></iframe>'};
m.querySelector('[data-loadmap]').onclick=load;try{const c=JSON.parse(localStorage.getItem('ig_consent'));if(c&&c.marketing)load()}catch(e){}
addEventListener('ig:consent',e=>{if(e.detail.marketing)load()})})();
</script>'''

def phero(crumbs, eyebrow, title, lead, img=None, chips=(), extra=''):
    cr = '<a href="index.html">Etusivu</a>' + ''.join(f'<span>/</span>{"<a href=%s>%s</a>" % (h, t) if h else t}' for h, t in crumbs)
    ch = ''.join(f'<span class="chip">{ic(i)}{t}</span>' for i, t in chips)
    vis = f'<div class="phero__img">{img}</div>' if img else ''
    return f'''<section class="phero"><div class="container">
  <div><nav class="crumbs" aria-label="Murupolku">{cr}</nav><span class="eyebrow" style="color:#ff8f7f">{eyebrow}</span><h1>{title}</h1><p class="lead">{lead}</p>{('<div class="chips-row">'+ch+'</div>') if ch else ''}{extra}</div>
  {vis}
</div></section>'''

# =====================================================================
# INDEX
# =====================================================================
SHOPDATA = json.loads((ROOT / 'src/shop.json').read_text()) if (ROOT / 'src/shop.json').exists() else {'date': '', 'items': []}
def eur0(v): return (f'{v:.0f}' if v == int(v) else f'{v:.2f}'.replace('.', ',')) + ' €'
def shop_block():
    it = SHOPDATA['items']
    if not it: return ''
    cards = ''.join(f'''<a class="prod" href="tuote.html?p={p['id']}">
      <div class="prod__img"><img src="{p['img']}" alt="{html.escape(p['name'])}" loading="lazy" width="480" height="480">{f'<span class="prod__cond">{p["cond"]}</span>' if p['cond'] else ''}</div>
      <h3>{html.escape(p['name'])}</h3><div class="prod__foot"><b>{eur0(p['price'])}</b><span>Katso tuote {ARR}</span></div></a>''' for p in it)
    perks = [('cart', 'Jopa 50 % edullisempi', 'kuin uusi puhelin'), ('shield', '12 kk takuu', 'kaikille käytetyille laitteille'),
             ('check', '14 päivän palautusoikeus', 'verkkokaupan tilauksille'), ('box', 'Laturi & SIM-työkalu', 'mukana jokaisessa puhelimessa')]
    perk = ''.join(f'<div class="perk">{ic(a)}<div><b>{t}</b><span>{u}</span></div></div>' for a, t, u in perks)
    return f'''<section class="section section--white" id="kauppa"><div class="container">
  <div class="sec-head sec-head--row reveal"><div><span class="eyebrow">iGlobal Shop · Säästä jopa puolet hinnasta</span><h2>Uusimmat puhelimet verkkokaupassa.</h2></div><a class="btn btn--ghost-dark" href="kauppa.html?c=puhelimet">Kaikki puhelimet {ARR}</a></div>
  <div class="prods reveal">{cards}</div>
  <div class="perks reveal">{perk}</div>
  <div class="pay reveal"><div><b>Maksutavat</b><span class="pay__chips"><span>Klarna</span><span>Visa</span><span>Mastercard</span><span>Lasku</span><span>Osamaksu</span></span></div><div><b>Toimitus</b><span class="pay__chips"><span>Posti</span><span>Matkahuolto</span><span>Nouto myymälästä</span></span></div></div>
</div></section>'''

SHOP_PAGES = ('kauppa.html', 'tuote.html', 'kassa.html')
NOJS = '<noscript><p class="cempty">Verkkokauppa vaatii JavaScriptin.</p></noscript>'
def build_shop():
    n = len(json.loads((ROOT / 'assets/js/shop-data.js').read_text()[len('window.IG_SHOP='):-2])['items'])
    hero = f'''<section class="phero phero--shop"><div class="container">
  <div><nav class="crumbs" aria-label="Murupolku"><a href="index.html">Etusivu</a><span>/</span>Verkkokauppa</nav><span class="eyebrow" style="color:#ff8f7f">iGlobal Shop</span><h1>Tarkastetut laitteet – jopa puolet edullisemmin.</h1>
  <p class="lead">Käytetyt puhelimet, tietokoneet ja lisävarusteet Pietarsaaresta. Klo 14 mennessä tilatut lähtevät samana päivänä.</p>
  <div class="chips-row"><span class="chip">{ic('shield')}12 kk takuu</span><span class="chip">{ic('check')}14 päivän palautusoikeus</span><span class="chip">{ic('box')}Lähetys samana päivänä</span><span class="chip">{ic('store')}Nouto myymälästä</span></div></div>
  <div class="phero__stat"><b>{n}</b><span>tuotetta varastossa</span></div>
</div></section>'''
    page('kauppa.html', 'Verkkokauppa – käytetyt puhelimet ja tietokoneet | iGlobal Shop',
         'Tarkastetut käytetyt puhelimet, tietokoneet ja lisävarusteet. 12 kk takuu, 14 päivän palautusoikeus ja maksu Klarnalla.',
         hero + f'<section class="section section--white shop-sec"><div class="container"><div id="shop-app" data-view="list">{NOJS}</div></div></section>')
    page('tuote.html', 'Tuote | iGlobal Shop', 'Tarkastettu käytetty laite iGlobal Shopista – 12 kk takuu ja 14 päivän palautusoikeus.',
         f'<section class="section section--white shop-sec shop-sec--pdp"><div class="container"><div id="shop-app" data-view="product">{NOJS}</div></div></section>', cur='kauppa.html')
    page('kassa.html', 'Kassa | iGlobal Shop', 'Kassa – iGlobal Shop.',
         f'''<section class="section shop-sec"><div class="container"><div class="co-head"><h1>Kassa</h1><p class="demo-note">{ic('info')}<span><b>Esittelyversio:</b> tilauksia ei lähetetä eikä maksuja veloiteta.</span></p></div><div id="shop-app" data-view="checkout">{NOJS}</div></div></section>''', cur='kauppa.html')

LAPTOP_ANIM = (f'<div class="anim anim--laptop" data-anim role="img" aria-label="Kannettavan tietokoneen korjaus">'
  '<div class="lap"><div class="lap__lid"><div class="lap__screen">'
  '<img src="assets/img/logo-white.png" alt="" width="120" height="30">'
  '<span class="lap__txt lap__txt--run">Vianetsintä käynnissä…</span><span class="lap__txt lap__txt--ok">Korjattu</span>'
  '<div class="lap__bar"><i></i></div><span class="lap__check">✓</span></div></div>'
  '<div class="lap__base"><i></i></div></div>'
  '<span class="anim__chip anim__chip--a">Ilmainen vianetsintä</span><span class="anim__chip anim__chip--b">12 kk takuu</span></div>')
POST_ANIM = (f'<div class="anim anim--post" data-anim role="img" aria-label="Paketti matkaa korjattavaksi ja takaisin">'
  '<div class="post__track"><span class="post__line"></span>'
  f'<div class="post__node post__node--a">{ic("pin")}<b>Sinä</b></div>'
  f'<div class="post__node post__node--b">{ic("box")}<b>Posti</b></div>'
  f'<div class="post__node post__node--c">{ic("store")}<b>iGlobal</b></div>'
  f'<div class="post__mover"><span class="post__pkg">{ic("box")}</span></div>'
  f'<span class="post__done">{ic("check")}Korjattu</span>'
  '<span class="post__hearts">' + ''.join(f'<i style="--x:{x}px;--d:{d}s;--s:{sc}">{ic("heart")}</i>' for x, d, sc in [(-14, 0, 1), (10, .18, .8), (-2, .36, 1.15), (18, .55, .7), (-20, .72, .85)]) + '</span></div>'
  '<div class="post__legend"><span><i class="out"></i>1–3 arkipäivää</span><span><i class="back"></i>Palautus samana päivänä</span></div></div>')

BA_PHONE = ('<div class="ba-wrap ba-wrap--page"><div class="ba" style="--pos:50%">'
  '<img src="assets/img/front1-512x1024.webp" alt="Rikkinäinen puhelimen näyttö" width="512" height="1024">'
  '<img class="ba__after" src="assets/img/front2-512x1024.webp" alt="Korjattu puhelimen näyttö" width="512" height="1024">'
  '<span class="ba__sheen" aria-hidden="true"><i></i></span><div class="ba__handle"></div><span class="ba__lbl ba__lbl--l">Ennen</span><span class="ba__lbl ba__lbl--r">Jälkeen</span>'
  '<input type="range" min="0" max="100" value="50" aria-label="Vertaa ennen ja jälkeen"></div></div>')

def build_index():
    body = f'''
<section class="hero"><div class="hero__grid-bg"></div><div class="container">
  <div>
    <span class="eyebrow">Pietarsaari · Ilman ajanvarausta</span>
    <h1>Huolla älypuhelimesi <em>tunnissa.</em></h1>
    <p class="hero__lead">Näytön tai akun vaihto jopa tunnissa. Tuo puhelin myymälään tai lähetä se meille ilmaiseksi postitse.</p>
    <div class="hero__ctas">
      <a class="btn btn--lg" href="huolto.html">Siirry huoltoon {ARR}</a>
      <a class="btn btn--lg btn--ghost" href="postipalvelu.html">{ic('box')} Lähetä postitse</a>
    </div>
    <div class="hero__trust">
      <div><b><span data-count="4.9">4,9</span><span style="font-size:.6em;color:#b2aaa7"> / 5</span></b><span><span class="stars">★★★★★</span> 80+ arvostelua</span></div>
      <div><b>12–36 kk</b><span>käyttötakuu korjauksille</span></div>
      <div><b>0 €</b><span>vianselvitys</span></div>
    </div>
  </div>
  <div class="ba-wrap">
    <div class="ba" style="--pos:50%">
      <img src="assets/img/front1-512x1024.webp" alt="Rikkinäinen puhelimen näyttö" width="512" height="1024">
      <img class="ba__after" src="assets/img/front2-512x1024.webp" alt="Korjattu puhelimen näyttö" width="512" height="1024">
      <span class="ba__sheen" aria-hidden="true"><i></i></span>
      <div class="ba__handle"></div>
      <span class="ba__lbl ba__lbl--l">Ennen</span><span class="ba__lbl ba__lbl--r">Jälkeen</span>
      <input type="range" min="0" max="100" value="50" aria-label="Vertaa ennen ja jälkeen">
    </div>
    <div class="float-card float-card--1"><span class="ic">{ic('zap')}</span><div><b>Valmis ~1 h</b>Drop-off korjaukset</div></div>
    <div class="float-card float-card--2"><span class="ic">{ic('shield')}</span><div><b>12 kk takuu</b>Laatuvaraosat</div></div>
  </div>
</div></section>


<section class="finder" id="finder"><div class="container"><div class="finder__card reveal">
  <div class="finder__title"><h3>Mitä korjaus maksaa?</h3><p>Valitse laite – näet hinnan heti.</p></div>
  <div class="field"><label for="f-brand">Merkki</label><select class="select" id="f-brand"></select></div>
  <div class="field"><label for="f-model">Malli</label><select class="select" id="f-model" disabled><option>Valitse malli</option></select></div>
  <div class="field"><label for="f-rep">Korjaus</label><select class="select" id="f-rep" disabled><option>Valitse korjaus</option></select></div>
  <div class="finder__result" aria-live="polite"><small>Hinta-arvio</small><b id="f-out">—</b><a id="f-link" href="huolto.html">Koko hinnasto →</a></div>
</div></div></section>
<div class="marquee" aria-label="Huollettavat merkit"><div class="marquee__track">{''.join(f'<a href="huolto-{b}.html">{PRICES[b]["name"]}</a>' for b in ORDER*2)}</div></div>

<section class="section"><div class="container grid-2">
  <div class="reveal">
    <span class="eyebrow">iGlobal Solution</span>
    <h2>Älypuhelinhuolto suosituimmille puhelinmerkeille.</h2>
    <p class="prose">Huollamme mm. <a class="red" href="huolto-apple.html">Apple</a>-, <a class="red" href="huolto-huawei.html">Huawei</a>-, <a class="red" href="huolto-samsung.html">Samsung</a>- ja <a class="red" href="huolto-oneplus.html">OnePlus</a>-puhelimet. <b>Näytön tai akun vaihto tunnissa.</b></p>
    <p class="prose">Tarvitseeko puhelimesi korjausta? Tuo se liikkeeseemme tai lähetä se meille ilmaiseksi postitse, ja asiantuntijamme korjaavat ongelman nopeasti ja turvallisesti! Pyrimme aina siihen, että asiakkaamme saavat täysin toimivan matkapuhelimen.</p>
    <p class="prose">Korjauksemme sisältää 12 kuukauden käyttötakuun. Vian selvitys on ilmaista myös niissä tapauksissa, joissa vika ei kuulu takuun piiriin, kuten kosteusvaurioissa.</p>
    <a class="btn btn--dark" href="huolto.html" style="margin-top:8px">Katso kaikki huollot {ARR}</a>
  </div>
  <div class="stack">
    <div class="card reveal"><span class="card__num">01</span><div class="card__ic">{ic('zap')}</div><h3>Älypuhelinhuolto kaikille merkeille</h3><p>Puhelinhuolto ja korjaus nopeasti ja helposti ilman ajanvarausta. Drop-off korjaukset jopa tunnissa. Postitse lähetetyt puhelimet palautetaan saman päivän aikana.</p></div>
    <div class="card reveal reveal-d1"><span class="card__num">02</span><div class="card__ic">{ic('shield')}</div><h3>Luotettavat takuukorjaukset</h3><p>Annamme tekemillemme huolloille 12–36 kuukauden käyttötakuun. Vahingon arviointi on maksutonta myös tapauksissa, joissa vaurio ei kuulu takuun piiriin (esim. kosteusvaurio).</p></div>
    <div class="card reveal reveal-d2"><span class="card__num">03</span><div class="card__ic">{ic('heart')}</div><h3>Asiakkaamme kiittävät</h3><p>Kokeneet ja koulutetut teknikkomme varmistavat, että olet aina tyytyväinen. Meille hyvä asiakaspalvelu on itsestäänselvyys. Pidämme lupauksemme.</p></div>
  </div>
</div></section>

<section class="section section--white"><div class="container">
  <div class="sec-head sec-head--row reveal"><div><span class="eyebrow">Miten voimme auttaa?</span><h2>Valitse laitteen merkki ja katso hinta-arvio.</h2></div><a class="btn btn--ghost-dark" href="huolto.html">Hae mallilla {ic('search')}</a></div>
  {brand_grid()}
</div></section>

<section class="section" style="padding-bottom:0"><div class="container">
  <div class="offer reveal">
    <div class="offer__big">−10€<small>akun vaihdosta</small></div>
    <div><h3>Puhelimen akun vaihto 10 €:n alennuksella näytön korjauksen yhteydessä.</h3><p>Tarjous koskee seuraavia laitteita:</p><div class="chips"><span>iPhone</span><span>Samsung</span><span>Huawei / Honor</span><span>OnePlus</span></div></div>
    <a class="btn btn--light btn--lg" href="huolto.html">Katso hinnat {ARR}</a>
  </div>
</div></section>

<section class="section"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">Näin se toimii</span><h2>Kaksi helppoa tapaa korjauttaa puhelimesi.</h2></div>
  <div class="tabs reveal" role="tablist" aria-label="Huoltotapa">
    <button role="tab" aria-selected="true" aria-controls="t-store" id="tb-store">{ic('store')} Myymälässä</button>
    <button role="tab" aria-selected="false" aria-controls="t-post" id="tb-post">{ic('box')} Postitse</button>
  </div>
  <div class="steps reveal" id="t-store" role="tabpanel" aria-labelledby="tb-store">
    <div class="step"><h3>Tule käymään</h3><p>Ei ajanvarausta – poikkea Isokatu 18:ssa ma–pe 10–17.</p></div>
    <div class="step"><h3>Ilmainen vianselvitys</h3><p>Teknikko tarkistaa laitteen ja kertoo hinnan ennen korjausta.</p></div>
    <div class="step"><h3>Korjaus jopa tunnissa</h3><p>Laadukkaat, sertifioidut varaosat. Saat tekstiviestin, kun laite on valmis.</p></div>
    <div class="step"><h3>Nouda & nauti</h3><p>Korjauksella on 12 kuukauden käyttötakuu.</p></div>
  </div>
  <div class="steps" id="t-post" role="tabpanel" aria-labelledby="tb-post" hidden>
    <div class="step"><h3>Täytä huoltolomake</h3><p>Kerro laitteesi tiedot ja vian kuvaus verkossa.</p></div>
    <div class="step"><h3>Lähetä ilmaiseksi</h3><p>Ilmoita postissa rahtikoodi <b>655074</b> – paketti tulee suoraan meille.</p></div>
    <div class="step"><h3>Korjaus 1–3 arkipäivässä</h3><p>Otamme aina yhteyttä ennen mahdollisia lisäkuluja.</p></div>
    <div class="step"><h3>Maksu & palautus</h3><p>Maksu Klarnalla – laite palautetaan postitse samana päivänä.</p></div>
  </div>
</div></section>

<section class="section section--dark" style="padding-block:72px"><div class="container">
  <div class="stats reveal">
    <div class="stat"><b data-count="2012">2012</b><small>Perustettu Pietarsaaressa</small></div>
    <div class="stat"><b><span data-count="4.9">4,9</span><span>★</span></b><small>Keskiarvo 80+ arvostelusta</small></div>
    <div class="stat"><b>~1<span> h</span></b><small>Tyypillinen näytönvaihto</small></div>
    <div class="stat"><b><span data-count="36">36</span><span> kk</span></b><small>Käyttötakuu enimmillään</small></div>
  </div>
</div></section>

{reviews_block()}

<section class="section" style="padding-top:0"><div class="container">
  <div class="shop reveal">
    <div class="shop__txt">
      <span class="eyebrow" style="color:#ff8f7f">iGlobal Shop</span>
      <h2>Osta käytetty puhelin.</h2>
      <p>Tilaa ennen klo 14.00 – toimitus samana päivänä. Tarkastetut käytetyt puhelimet ja tietokoneet sekä lisävarusteet.</p>
      <div class="shop__chips">
        <a href="kauppa.html?c=apple">Apple</a><a href="kauppa.html?c=samsung">Samsung</a><a href="kauppa.html?c=kannettavat">Kannettavat</a><a href="kauppa.html?c=pelikoneet">Pelikoneet</a><a href="kauppa.html?c=panssarilasit">Panssarilasit</a><a href="kauppa.html?c=suojakuoret">Suojakuoret</a><a href="kauppa.html?c=laturit">Laturit</a>
      </div>
      <a class="btn btn--lg" href="kauppa.html">Siirry kauppaan {ARR}</a>
    </div>
    <div class="shop__vis">
      <div class="ribbon"><b>Klo 14 mennessä</b><br>lähtee samana päivänä</div>
      <img src="assets/img/front2-512x1024.webp" alt="" loading="lazy" width="512" height="1024"><img src="assets/img/front2-512x1024.webp" alt="" loading="lazy" width="512" height="1024">
    </div>
  </div>
</div></section>

{shop_block()}

<section class="section section--white"><div class="container grid-2">
  <div class="photo reveal"><img src="assets/img/iGlobal-Solution-yritys-1.jpg" alt="iGlobal Solutionin myymälä Pietarsaaressa" loading="lazy" width="960" height="881"><div class="photo__badge"><b>2012</b><span>Suomalainen<br>perheyritys</span></div></div>
  <div class="reveal">
    <span class="eyebrow">iGlobal Solution Oy</span>
    <h2>Paikallinen asiantuntija yli kymmenen vuoden kokemuksella.</h2>
    <ol class="timeline">
      <li><b>2012</b><span>Kenneth Johansson perustaa iGlobal Solutionin – IT-tukea ja tietokoneiden huoltoa.</span></li>
      <li><b>2014</b><span>Liiketoiminta laajenee käytettyjen leasing-tietokoneiden myyntiin.</span></li>
      <li><b>2016</b><span>Pääpaino siirtyy älypuhelinten huoltoon ja myyntiin.</span></li>
      <li><b>2018</b><span>Verkkokauppa iglobalshop.fi avataan.</span></li>
    </ol>
    <a class="btn btn--dark" href="tietoa-meista.html">Lue lisää meistä {ARR}</a>
  </div>
</div></section>

{visit_block()}
{cta_band()}
'''
    page('index.html', 'Älypuhelinhuolto suosituimmille puhelinmerkeille | iGlobal Solution',
         'Puhelinhuolto Pietarsaaressa ilman ajanvarausta. Näytön tai akun vaihto tunnissa, 12 kk takuu ja ilmainen vianselvitys. Lähetä puhelin myös ilmaiseksi postitse.',
         body, extra_js=MAP_JS)

# =====================================================================
# HUOLTO (hub)
# =====================================================================
FAQ = [
 ('Kuinka kauan puhelimen näytön korjaaminen kestää?', 'Ylivoimaisesti yleisin puhelinongelma on rikkinäinen näyttö. Lasissa on halkeamia, kosketus ei toimi tai kuvaan alkaa ilmestyä laikkuja. Näihin oireisiin on yksi hoito, näytön vaihto. Toimenpiteen vaatima aika vaihtelee hieman puhelinmallista riippuen. Suurin osa näytönvaihdoista hoituu tunnissa. Se sisältää vianmäärityksen, vioittuneiden osien vaihdon sekä jälkitestauksen. Annamme huoltotyöllemme 12 kuukauden takuun asiakkaan turvaksi.'),
 ('Tarvitsenko ajanvarauksen?', 'Et tarvitse. Tule käymään myymälässämme Isokatu 18:ssa ma–pe klo 10–17. Jos varaosa pitää tilata, ilmoitamme arvioidun valmistumisajan heti.'),
 ('Paljonko vianselvitys maksaa?', 'Vianselvitys on ilmaista – myös niissä tapauksissa, joissa vika ei kuulu takuun piiriin, kuten kosteusvaurioissa.'),
 ('Suojaa puhelimesi ennen onnettomuutta!', 'Moni ei huomioi puhelimen suojausta ennen kuin on myöhäistä. Nykypuhelimet ovat isoja ja painavia, ja kun niissä samalla on liukkaat pinnat, puhelimen tippuminen on hyvin yleistä. Suosittelemme aina puhelimen suojausta etu- ja takapuolelta. Premium-luokan näytönsuoja maksaa 25 euroa ja silikonisuoja 20 euroa. Kun ostat meiltä, tarjoamme asennuksen kaupan päälle!'),
 ('Entä jos lähelläni ei ole liikettä?', 'Ei hätää – voit lähettää puhelimen korjattavaksi postitse ilmaiseksi. Korjaamme sen normaalisti 1–3 arkipäivässä ja palautamme samana päivänä.'),
]
def faq_block():
    items = ''.join(f'<details><summary>{q}<span class="plus">+</span></summary><p>{a}</p></details>' for q, a in FAQ)
    return f'''<section class="section section--white"><div class="container grid-2" style="align-items:start">
  <div class="reveal"><span class="eyebrow">Usein kysyttyä</span><h2>iGlobal Solution korjaa puhelimesi!</h2><p class="prose">Kaipaako puhelimesi huoltoa? Onko näytössä halkeama, temppuileeko lataus? Poikkea meillä ja anna yhden koulutetuista teknikoistamme vilkaista puhelintasi. Meillä on pitkä kokemus alalta ja kouluttaudumme jatkuvasti pysyäksemme teknisen kehityksen kärjessä. Oli sitten kyse rikkinäisestä näytöstä tai ongelmista softapuolella, olet tervetullut käymään.</p><a class="btn" href="ota-yhteytta.html">Kysy meiltä {ARR}</a></div>
  <div class="acc reveal">{items}</div>
</div></section>'''

def build_huolto():
    total = sum(nmodels(b) for b in ORDER)
    search = f'''<div class="gsearch" style="margin-top:26px">{ic('search')}<label class="sr" for="gsearch">Hae puhelinmallia</label><input class="input" id="gsearch" type="search" placeholder="Hae mallia, esim. iPhone 15 tai Galaxy S24" autocomplete="off"><div id="gresults" hidden></div></div>'''
    body = phero([(None, 'Huolto')], 'Puhelinhuolto', 'Puhelin rikki? Korjataan se – nopeasti.',
                 f'Hinnasto yli {total} puhelin- ja tablettimallille. Hae mallisi ja näe korjaushinta heti.',
                 chips=[('zap', 'Näytönvaihto ~1 h'), ('shield', '12 kk takuu'), ('search', 'Ilmainen vianselvitys'), ('store', 'Ei ajanvarausta')], extra=search, img=BA_PHONE)
    body += f'''<section class="section"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">Miten voimme auttaa?</span><h2>Valitse laitteen merkki.</h2><p>Jokaiselta merkkisivulta löydät mallikohtaisen hinnaston ja hintalaskurin.</p></div>
  {brand_grid()}
  <div class="cols-2" style="margin-top:22px">
    <a class="card reveal" href="tietokoneiden-huolto.html"><div class="card__ic">{ic('laptop')}</div><h3>PC/MAC huolto</h3><p>Kaikki tietokonehuollot – ilmainen vianetsintä merkistä riippumatta.</p><span class="link" style="margin-top:14px">Lue lisää {ic('arrow')}</span></a>
    <a class="card reveal reveal-d1" href="postipalvelu.html"><div class="card__ic">{ic('box')}</div><h3>Lähetä puhelin korjattavaksi</h3><p>Eikö läheltäsi löydy liikettä? Ei hätää, voit lähettää puhelimen korjattavaksi postitse – korjaamme sen hetkessä!</p><span class="link" style="margin-top:14px">Postipalvelu {ic('arrow')}</span></a>
  </div>
</div></section>'''
    body += faq_block() + cta_band()
    page('huolto.html', 'Puhelimenhuolto | Korjaa puhelimesi iGlobal Solutionissa',
         'Puhelinhuolto kaikille merkeille: Apple, Samsung, OnePlus, Huawei, Google, Xiaomi, Asus, Sony, Nokia ja Motorola. Hae mallisi ja katso korjaushinta.', body)

# =====================================================================
# BRAND PAGES
# =====================================================================
def build_brand(b):
    d = PRICES[b]; name = d['name']
    disc = DISCOUNT.get(b, DEF_DISC)
    imgf = BRAND_IMG[b]
    img = f'<img src="assets/img/{imgf}" alt="{name} puhelinkorjaus iGlobal Solutionissa" width="600" height="600">' if imgf else f'<div class="brand-ph">{name}</div>'
    multi = len(d['groups']) > 1
    seg = ''
    if multi:
        seg = '<div class="seg" role="group" aria-label="Sarja"><button aria-pressed="true" data-g="all">Kaikki</button>' + ''.join(f'<button aria-pressed="false" data-g="{i}">{esc(g["name"])}</button>' for i, g in enumerate(d['groups'])) + '</div>'
    # unified header: union of cols in order
    cols = []
    for g in d['groups']:
        for c in g['cols']:
            if c not in cols: cols.append(c)
    thead = '<tr><th scope="col">Malli</th>' + ''.join(f'<th scope="col">{c}</th>' for c in cols) + '</tr>'
    rows = ''
    for gi, g in enumerate(d['groups']):
        if multi: rows += f'<tr class="grp" data-g="{gi}"><td colspan="{len(cols)+1}">{esc(g["name"])}</td></tr>'
        for m in g['models']:
            cells = ''
            for c in cols:
                v = m[g['cols'].index(c) + 1] if c in g['cols'] else None
                cells += f'<td class="p"><button data-col="{c}" data-v="{v}" aria-label="{esc(m[0])} {c} {v} €">{v} €</button></td>' if v is not None else '<td class="na" aria-label="ei saatavilla">—</td>'
            rows += f'<tr data-g="{gi}" data-name="{esc(m[0])}" data-m="{esc(m[0].lower())}"><td>{esc(m[0])}</td>{cells}</tr>'
    note = ''
    if disc and disc['type'] == 'combo':
        note = f'<div class="note reveal">{ic("info")}<span><b>Combohinta −20 €</b> – kun teetät samalla kertaa kaksi tai useampia korjauksia.</span></div>'
    elif disc:
        note = f'<div class="note reveal">{ic("info")}<span><b>Puhelimen akun vaihto 10 € alennuksella</b> näytön korjauksen yhteydessä.</span></div>'
    feats = [('shield', f'{name.upper()} PUHELINKORJAUS', 'Varmistaaksemme parhaan mahdollisen lopputuloksen, käytämme aina laadukkaita ja sertifioituja varaosia, riippumatta siitä, onko kyseessä näytön tai kameran korjaus tai akun vaihto.'),
             ('zap', 'Nopea ja tehokas palvelu', 'Nykyään älypuhelin on asia, jota ilman ei halua olla erityisen pitkän aikaa. Pyrimme palvelemaan asiakkaitamme aina mahdollisimman nopeasti ja tehokkaasti, lyhyellä odotusajalla – jopa ilman ennakkovarausta.'),
             ('search', 'Jatkuva markkinoiden seuraus', 'Seuraamme jatkuvasti alan kehitystä: tulevia puhelinmalleja, eri mallien tyypillisiä ongelma-alueita ja korkealaatuisten varaosien saatavuutta.')]
    fcards = ''.join(f'<div class="card reveal reveal-d{i}"><div class="card__ic">{ic(icn)}</div><h3>{t.capitalize() if t.isupper() else t}</h3><p>{p}</p></div>' for i, (icn, t, p) in enumerate(feats))
    others = ''.join(f'<a class="chip" style="background:var(--surface);border:1px solid var(--line)" href="huolto-{o}.html">{PRICES[o]["name"]}</a>' for o in ORDER if o != b)
    body = phero([('huolto.html', 'Huolto'), (None, name)], 'Huolto ja korjaus', f'{name} huolto ja korjaus Pietarsaaressa',
                 f'Laadukkaat varaosat, 12 kk takuu ja korjaus usein jo saman päivän aikana – ilman ajanvarausta. {nmodels(b)} mallia hinnastossa.',
                 img=img, chips=[('zap', 'Usein valmis tunnissa'), ('shield', '12 kk takuu'), ('search', 'Ilmainen vianselvitys')],
                 extra=f'<div class="hero__ctas" style="margin:26px 0 0"><a class="btn btn--lg" href="#hinnasto">Katso hinnasto {ARR}</a><a class="btn btn--lg btn--ghost" href="postipalvelu.html">{ic("box")} Lähetä postitse</a></div>')
    body += f'''<section class="section" id="hinnasto"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">Korjaushinnat</span><h2>{name} – hinnasto.</h2><p>Klikkaa hintaa lisätäksesi korjauksen hinta-arvioon. Hinnat sisältävät varaosan, työn ja 12 kk takuun.</p></div>
  {note}
  <div class="layout-side" style="margin-top:20px">
    <div class="pricebox reveal" id="pricebox" data-brand="{b}" data-discount='{json.dumps(disc, ensure_ascii=False) if disc else "null"}'>
      <div class="pricebox__bar"><div class="search">{ic('search')}<label class="sr" for="q">Hae mallia</label><input class="input" id="q" type="search" placeholder="Hae mallia…" autocomplete="off"></div>{seg}</div>
      <div class="table-wrap"><table class="prices"><thead>{thead}</thead><tbody>{rows}</tbody></table><div class="empty" hidden>Mallia ei löytynyt. <a class="link" href="ota-yhteytta.html">Kysy meiltä →</a></div></div>
    </div>
    <aside class="calc reveal" id="calc" aria-live="polite">
      <h3>Hinta-arvio <button class="btn btn--sm btn--ghost" data-calc-reset style="color:#fff">Tyhjennä</button></h3>
      <div class="calc__model"></div>
      <ul></ul>
      <div class="calc__total"><span>Yhteensä</span><b>0 €</b></div>
      <a class="btn" data-calc-cta href="postipalvelu.html">{ic('box')} Lähetä korjattavaksi</a>
      <a class="btn btn--ghost" href="{PHONE_TEL}" style="margin-top:10px">{ic('phone')} {PHONE}</a>
      <small class="fine">Arvio on suuntaa-antava. Lopullinen hinta vahvistetaan ilmaisen vianselvityksen jälkeen. Mallia ei listalla? Kysy meiltä.</small>
    </aside>
  </div>
</div></section>
<section class="section section--white"><div class="container"><div class="grid-3">{fcards}</div>
  <div style="margin-top:48px" class="reveal"><h4 style="font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;color:var(--gray);font-family:var(--f-body)">Muut merkit</h4><div class="chips-row" style="margin-top:8px">{others}</div></div>
</div></section>
{reviews_block()}
{cta_band()}'''
    page(f'huolto-{b}.html', f'{name} puhelinkorjaus & huolto Pietarsaaressa | iGlobal Solution',
         f'{name} puhelimen näytön vaihto, akun vaihto ja muut korjaukset Pietarsaaressa ilman ajanvarausta. Katso hinnasto – 12 kk takuu.', body, cur='huolto.html')

# =====================================================================
# POSTIPALVELU
# =====================================================================
def build_posti():
    def f(id, label, typ='text', req=True, ph='', full=False, prefill=None, ac=''):
        r = ' required' if req else ''
        pf = f' data-prefill="{prefill}"' if prefill else ''
        star = ' <span class="req">*</span>' if req else ''
        ctl = f'<textarea class="textarea" id="{id}" name="{id}" data-label="{label}" placeholder="{esc(ph)}"{r}{pf}></textarea>' if typ == 'textarea' else f'<input class="input" id="{id}" name="{id}" type="{typ}" data-label="{label}" placeholder="{ph}" autocomplete="{ac}"{r}{pf}>'
        return f'<div class="field{" full" if full else ""}"><label for="{id}">{label}{star}</label>{ctl}<span class="err">Tarkista tämä kenttä.</span></div>'
    form = f'''<form class="form-grid" data-mail="Huoltolomake – postipalvelu" novalidate>
  {f('nimi','Etu- ja sukunimi', ac='name')}
  {f('puhelin','Puhelinnumero','tel', ac='tel')}
  {f('osoite','Osoite (katu, postinumero ja paikkakunta)', full=True, ac='street-address')}
  {f('email','Sähköposti','email', full=True, ac='email')}
  {f('laite','Puhelimen merkki ja malli', ph='Esim. OnePlus 8 Pro', prefill='laite')}
  {f('vari','Puhelimen väri', req=False)}
  {f('kuvaus','Vian kuvaus','textarea', ph='Esim. "Hei, puhelimeni putosi lattialle ja näyttö halkesi."', full=True, prefill='kuvaus')}
  <label class="check full"><input type="checkbox" required> <span>Hyväksyn, että tietojani käytetään huoltotilauksen käsittelyyn (<a class="link" href="https://www.iglobal.fi/tietosuojaseloste/" target="_blank" rel="noopener">tietosuojaseloste</a>).</span></label>
  <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="full"><button class="btn btn--lg" type="submit">Lähetä huoltolomake {ARR}</button></div>
</form>
<div class="form-ok"><div class="ic">{ic('check')}</div><div class="ok-api"><h3>Kiitos! Huoltolomake on lähetetty.</h3><p class="muted">Pakkaa nyt laite ja vie se postiin rahtikoodilla <b>655074</b>. Ilmoitamme, kun korjaus on valmis.</p></div><div class="ok-mail"><h3>Kiitos! Lomake on valmis lähetettäväksi.</h3><p class="muted">Sähköpostiohjelmasi avautui valmiilla viestillä – paina siellä <b>Lähetä</b>. Pakkaa sitten laite ja vie se postiin rahtikoodilla <b>655074</b>.</p></div></div>'''
    body = phero([(None, 'Postipalvelu')], 'Postipalvelu', 'Lähetä puhelimesi korjattavaksi – ilmaiseksi.',
                 'Nopeasti ja helposti maksuttoman postipalvelumme kautta! Korjaamme puhelimesi normaalisti 1–3 arkipäivässä.',
                 img=POST_ANIM,
                 chips=[('box', 'Ilmainen rahti'), ('clock', '1–3 arkipäivää'), ('shield', '12 kk takuu'), ('check', 'Maksu Klarnalla')],
                 extra=f'<div class="hero__ctas" style="margin:26px 0 0"><a class="btn btn--lg" href="#lomake">Täytä huoltolomake {ARR}</a></div>')
    body += f'''<section class="section"><div class="container">
  <div class="sec-head reveal"><span class="eyebrow">Näin se toimii</span><h2>Neljä askelta korjattuun puhelimeen.</h2></div>
  <div class="steps">
    <div class="step reveal"><h3>Täytä lomake</h3><p>Täytä huoltolomake huolellisesti ja anna selkeä kuvaus ongelmasta.</p></div>
    <div class="step reveal reveal-d1"><h3>Pakkaa huolella</h3><p>Pakkaa laite esim. alkuperäiseen pakkaukseen tai kuplamuovilla suojattuun kirjekuoreen. Merkitse paketti selvästi etu- ja sukunimelläsi.</p></div>
    <div class="step reveal reveal-d2"><h3>Vie postiin</h3><p>Kerro postin virkailijalle rahtikoodi <b>655074</b>. Säilytä kuitti.</p></div>
    <div class="step reveal reveal-d3"><h3>Maksa & vastaanota</h3><p>Kun korjaus on valmis, lähetämme maksuohjeet sähköpostitse. Maksu Klarnalla.</p></div>
  </div>
</div></section>
<section class="section section--white" id="lomake"><div class="container grid-2" style="align-items:start">
  <div class="reveal">
    <span class="eyebrow">Huoltolomake</span>
    <h2>Täytä lomake ja lähetä puhelimesi postitse.</h2>
    <div class="code-box"><div><small>Rahtikoodi – kerro tämä postissa</small><b>655074</b></div><button class="copy" data-copy="655074">{ic('copy')} Kopioi</button></div>
    <p class="prose">Paketin päälle ei tarvitse kirjoittaa muuta kuin oma nimesi. Rahtikoodin avulla paketti ohjautuu automaattisesti oikealle vastaanottajalle:</p>
    <p class="prose"><b>Postipalvelu iGlobal Provider Solution Ab Oy</b><br>Isokatu 18, 68600 Pietarsaari</p>
    <div class="acc" style="margin-top:26px">
      <details open><summary>Korjaammeko juuri sinun mallisi?<span class="plus">+</span></summary><p>Jos olet epävarma, ota yhteyttä puhelimitse <a class="red" href="{PHONE_TEL}">{PHONE}</a> tai sähköpostitse <a class="red" href="mailto:{EMAIL}">{EMAIL}</a>. Voit myös tarkistaa hinnan <a class="red" href="huolto.html">hinnastosta</a>.</p></details>
      <details><summary>Entä jos löytyy muita vikoja?<span class="plus">+</span></summary><p>Poikkeavista, ilmoittamattomista vioista otamme aina yhteyttä asiakkaaseen ennen korjauksen jatkamista mahdollisten lisäkustannusten vuoksi.</p></details>
      <details><summary>Miten maksan?<span class="plus">+</span></summary><p>Maksu Klarnan kautta. Kun korjaus on valmis, lähetämme sinulle sähköpostitse maksuohjeet.</p></details>
      <details><summary>Takuu<span class="plus">+</span></summary><p>iGlobal Solution antaa aina 12 kuukauden takuun puhelinkorjauksille.</p></details>
    </div>
  </div>
  <div class="form-card reveal">{form}</div>
</div></section>
{reviews_block()}'''
    page('postipalvelu.html', 'Postipalvelu – lähetä puhelin korjattavaksi | iGlobal Solution',
         'Lähetä puhelimesi korjattavaksi ilmaiseksi postitse rahtikoodilla 655074. Korjaus 1–3 arkipäivässä, 12 kk takuu, maksu Klarnalla.', body)

# =====================================================================
# PC/MAC
# =====================================================================
def build_pc():
    items = [('tool', 'Kaikki PC- ja MAC-huollot', 'Teemme käytännössä kaikenlaiset PC- ja Mac-tietokoneiden korjaukset. Vaihdamme ja päivitämme komponentteja – kiintolevyn, näytön, näppäimistön, emolevyn – sekä korjaamme verkko-ongelmat. Autamme myös ohjelmisto-ongelmissa, asennamme ohjelmat ja määritämme tarvittavat asetukset puolestasi.'),
             ('search', 'Ilmainen vianetsintä ja neuvonta', 'Teemme aina ilmaisen vianetsinnän jokaiselle tietokoneelle merkistä riippumatta (Dell – HP – Fujitsu – Sony – Lenovo ym.). Diagnoosin jälkeen neuvomme, mitä voidaan tehdä, ja annamme kustannusarvion. Ilmoitamme aina, jos korjauksessa ilmenee piileviä vikoja. Tarvittaessa saatavilla on myös lainakone – esimerkiksi jos yrityksesi tietokone lakkaa yllättäen toimimasta!'),
             ('cpu', 'Apua komponenttien asennukseen', 'Ostitko tietokoneen osat, mutta kokoaminen mietityttää? Tuo kaikki osat meille, niin hoidamme kokoamisen, yhteensopivuuden ja testauksen – kaikki samassa paketissa! Normaalisti kone on valmis samana päivänä.'),
             ('shield', 'Laatutakuu', 'Annamme aina 12 kuukauden takuun huoltotöille, tietokoneille, puhelimille ja tableteille. Varaosille tarjoamme samat takuut kuin toimittajamme, eli 12–60 kuukautta! Vesivahingot tai sähkökatkon aiheuttamat vauriot eivät kuulu takuun piiriin, mutta ne voidaan korjata maksua vastaan.')]
    cards = ''.join(f'<div class="card reveal reveal-d{i%2}"><span class="card__num">0{i+1}</span><div class="card__ic">{ic(a)}</div><h3>{t}</h3><p>{p}</p></div>' for i, (a, t, p) in enumerate(items))
    body = phero([('huolto.html', 'Huolto'), (None, 'PC/MAC huolto')], 'Tietokoneiden huolto', 'Tietokonehuolto ja korjaus Pietarsaaressa.',
                 'PC tai Mac, kannettava tai pöytäkone – ilmainen vianetsintä, selkeä kustannusarvio ja 12 kk takuu.',
                 img=LAPTOP_ANIM,
                 chips=[('search', 'Ilmainen vianetsintä'), ('laptop', 'Lainakone tarvittaessa'), ('shield', '12 kk takuu')],
                 extra=f'<div class="hero__ctas" style="margin:26px 0 0"><a class="btn btn--lg" href="ota-yhteytta.html">Ota yhteyttä {ARR}</a><a class="btn btn--lg btn--ghost" href="{MAPS}" target="_blank" rel="noopener">{ic("pin")} Vieraile meillä</a></div>')
    body += f'<section class="section"><div class="container"><div class="cols-2">{cards}</div></div></section>'
    body += f'''<section class="section" style="padding-top:0"><div class="container"><div class="shop reveal">
  <div class="shop__txt"><span class="eyebrow" style="color:#ff8f7f">iGlobal Shop</span><h2>Tarvitsetko uuden koneen?</h2><p>Laadukkaita käytettyjä kannettavia, pelikoneita, pöytätietokoneita ja tabletteja verkkokaupassamme.</p>
  <div class="shop__chips"><a href="kauppa.html?c=kannettavat">Kannettavat</a><a href="kauppa.html?c=pelikoneet">Pelikoneet</a><a href="kauppa.html?c=poytatietokoneet">Pöytätietokoneet</a><a href="kauppa.html?c=tietokoneet">Kaikki tietokoneet</a></div>
  <a class="btn btn--lg" href="kauppa.html?c=tietokoneet">Siirry kauppaan {ARR}</a></div>
  <div class="photo" style="border-radius:0;box-shadow:none"><img src="assets/img/iGlobal-telefonservice-1024x829.jpg" alt="" loading="lazy" width="1024" height="829"></div>
</div></div></section>'''
    body += reviews_block() + visit_block()
    page('tietokoneiden-huolto.html', 'Tietokoneiden huolto ja korjaus Pietarsaaressa | iGlobal Solution',
         'PC- ja Mac-tietokoneiden huolto ja korjaus Pietarsaaressa. Ilmainen vianetsintä, komponenttien asennus ja 12 kk takuu.', body, extra_js=MAP_JS)

# =====================================================================
# TIETOA MEISTÄ
# =====================================================================
def build_about():
    body = phero([(None, 'Tietoa meistä')], 'Tietoa meistä', 'Suomalainen perheyritys Pietarsaaresta.',
                 'Vuodesta 2012 olemme auttaneet yksityishenkilöitä ja yrityksiä pitämään laitteensa toiminnassa.',
                 img='<img src="assets/img/iGlobal-Solution-yritys-1.jpg" alt="Kenneth Johansson iGlobal Solutionin myymälässä" width="960" height="881">')
    body += f'''<section class="section"><div class="container grid-2" style="align-items:start">
  <div class="reveal"><span class="eyebrow">Tarinamme</span><h2>Suomalainen perheyritys.</h2>
    <p class="prose">Kenneth Johansson perusti iGlobal Solutionin vuonna 2012 Pietarsaaressa tarkoituksenaan tarjota IT-tukea ja PC-korjauksia yksityishenkilöille ja yrityksille. Liiketoimintaa laajennettiin 2014, ja yritys alkoi myydä entisiä vuokratietokoneita asiakkailleen.</p>
    <h3>Älypuhelimien huolto</h3>
    <p class="prose">Vuonna 2017 iGlobal Solutionin pääliiketoiminta-alue oli älypuhelinten huolto ja korjaus. Käytettyjen puhelinten jatkuvasti kasvavan kysynnän vuoksi verkkokauppa iglobalshop.fi perustettiin vuonna 2018 ja näin alkoi käytettyjen älypuhelimien myynti!</p>
    <h3>Nykyään</h3>
    <p class="prose">Käytettyjen älypuhelimien myynti ja huolto on edelleen yrityksen pääliiketoiminta-alue. Keskitymme pääasiassa tunnettuihin tuotemerkkeihin, kuten Apple, Samsung, OnePlus, Huawei ja Google. Käytettyjen puhelimien lisäksi valikoimastamme löytyy myös uusia tuotteita, esim. erilaisia lisävarusteita puhelimille.</p>
  </div>
  <div class="reveal">
    <ol class="timeline" style="margin-top:0">
      <li><b>2012</b><span>iGlobal Solution perustetaan Pietarsaaressa – IT-tukea ja PC-korjauksia.</span></li>
      <li><b>2014</b><span>Myyntiin entiset vuokratietokoneet.</span></li>
      <li><b>2017</b><span>Älypuhelinten huolto ja korjaus pääliiketoiminnaksi.</span></li>
      <li><b>2018</b><span>Verkkokauppa iglobalshop.fi avataan – käytettyjen älypuhelimien myynti alkaa.</span></li>
      <li><b>Tänään</b><span>Huolto 10 puhelinmerkille, PC/MAC-huolto ja verkkokauppa.</span></li>
    </ol>
    <div class="cols-2 keep" style="gap:14px;margin-top:20px">
      <div class="photo"><img src="assets/img/iGlobal-telefonservice-2-1024x932.jpg" alt="Puhelinhuoltoa" loading="lazy" width="1024" height="932"></div>
      <div class="photo"><img src="assets/img/iGlobal-telefonservice-1024x829.jpg" alt="iGlobal Solutionin myymälä" loading="lazy" width="1024" height="829"></div>
    </div>
  </div>
</div></section>
<section class="section section--dark" style="padding-block:72px"><div class="container"><div class="stats reveal">
  <div class="stat"><b data-count="2012">2012</b><small>Perustettu</small></div>
  <div class="stat"><b data-count="10">10</b><small>Puhelinmerkkiä huollossa</small></div>
  <div class="stat"><b><span data-count="4.9">4,9</span><span>★</span></b><small>Asiakasarvio</small></div>
  <div class="stat"><b><span data-count="36">36</span><span> kk</span></b><small>Käyttötakuu enimmillään</small></div>
</div></div></section>
<section class="section"><div class="container"><div class="grid-3">
  <div class="card reveal"><div class="card__ic">{ic('users')}</div><h3>Koulutetut teknikot</h3><p>Pitkä kokemus alalta ja jatkuva kouluttautuminen pitävät meidät teknisen kehityksen kärjessä.</p></div>
  <div class="card reveal reveal-d1"><div class="card__ic">{ic('shield')}</div><h3>Sertifioidut varaosat</h3><p>Käytämme aina laadukkaita ja sertifioituja varaosia parhaan lopputuloksen varmistamiseksi.</p></div>
  <div class="card reveal reveal-d2"><div class="card__ic">{ic('heart')}</div><h3>Pidämme lupauksemme</h3><p>Meille hyvä asiakaspalvelu on itsestäänselvyys – pyrimme aina täyttämään odotuksesi.</p></div>
</div></div></section>
{reviews_block()}
{cta_band()}'''
    page('tietoa-meista.html', 'Tietoa meistä | iGlobal Solution', 'iGlobal Solution on vuonna 2012 perustettu suomalainen perheyritys Pietarsaaresta: älypuhelinten ja tietokoneiden huolto sekä käytettyjen laitteiden myynti.', body)

# =====================================================================
# OTA YHTEYTTÄ
# =====================================================================
def build_contact():
    form = f'''<form class="form-grid" data-mail="Yhteydenotto verkkosivuilta" novalidate>
  <div class="field"><label for="c-nimi">Nimi <span class="req">*</span></label><input class="input" id="c-nimi" name="nimi" data-label="Nimi" autocomplete="name" required><span class="err">Kirjoita nimesi.</span></div>
  <div class="field"><label for="c-email">Sähköposti <span class="req">*</span></label><input class="input" id="c-email" name="email" type="email" data-label="Sähköposti" autocomplete="email" required><span class="err">Tarkista sähköposti.</span></div>
  <div class="field full"><label for="c-puh">Puhelinnumero</label><input class="input" id="c-puh" name="puhelin" type="tel" data-label="Puhelin" autocomplete="tel" placeholder="Mikäli haluat että soitamme sinulle takaisin"></div>
  <div class="field full"><label for="c-viesti">Viesti <span class="req">*</span></label><textarea class="textarea" id="c-viesti" name="viesti" data-label="Viesti" required></textarea><span class="err">Kirjoita viesti.</span></div>
  <label class="check full"><input type="checkbox" required> <span>Hyväksyn tietojeni käsittelyn yhteydenottoa varten (<a class="link" href="https://www.iglobal.fi/tietosuojaseloste/" target="_blank" rel="noopener">tietosuojaseloste</a>).</span></label>
  <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="full"><button class="btn btn--lg" type="submit">Lähetä {ARR}</button></div>
</form>
<div class="form-ok"><div class="ic">{ic('check')}</div><div class="ok-api"><h3>Kiitos viestistäsi!</h3><p class="muted">Viestisi on lähetetty. Vastaamme arkisin mahdollisimman pian.</p></div><div class="ok-mail"><h3>Kiitos viestistäsi!</h3><p class="muted">Sähköpostiohjelmasi avautui valmiilla viestillä – paina siellä <b>Lähetä</b>. Vastaamme arkisin mahdollisimman pian.</p></div></div>'''
    cards = [('phone', 'Soita huoltoon', PHONE, PHONE_TEL), ('mail', 'Sähköposti', EMAIL, f'mailto:{EMAIL}'), ('pin', 'Osoite', f'{ADDR}, {CITY}', MAPS), ('clock', 'Aukioloajat', 'Ma–pe 10–17', None)]
    cc = ''.join(f'<{"a" if h else "div"} class="card reveal reveal-d{i}" {f"href={h}" if h else ""}{" target=_blank rel=noopener" if h and h.startswith("http") else ""}><div class="card__ic">{ic(a)}</div><small class="muted" style="font-weight:600;text-transform:uppercase;letter-spacing:.08em;font-size:.78rem">{t}</small><h3 style="margin-top:4px">{v}</h3></{"a" if h else "div"}>' for i, (a, t, v, h) in enumerate(cards))
    body = phero([(None, 'Ota yhteyttä')], 'Ota yhteyttä', 'Miten voimme auttaa?',
                 'Soita, kirjoita tai tule käymään – ilman ajanvarausta. Vastaamme arkisin nopeasti.',
                 chips=[('phone', PHONE), ('mail', EMAIL), ('pin', 'Isokatu 18, Pietarsaari')])
    body += f'''<section class="section"><div class="container">
  <div class="grid-4" style="margin-top:-110px;position:relative;z-index:3">{cc}</div>
</div></section>
<section class="section" style="padding-top:0"><div class="container grid-2" style="align-items:start">
  <div class="reveal"><span class="eyebrow">Kirjoita meille</span><h2>Lähetä viesti – palaamme asiaan pian.</h2><p class="prose">Kysy korjauksesta, hinnasta tai saatavuudesta. Jos haluat, että soitamme takaisin, jätä puhelinnumerosi.</p>
    <div class="note" style="margin-top:20px">{ic('info')}<span>Haluatko lähettää laitteen korjattavaksi? Käytä <a href="postipalvelu.html" style="text-decoration:underline">postipalvelun huoltolomaketta</a>.</span></div></div>
  <div class="form-card reveal">{form}</div>
</div></section>
{visit_block()}'''
    page('ota-yhteytta.html', 'Ota yhteyttä | iGlobal Solution', 'Ota yhteyttä iGlobal Solutioniin: puh. 0300-472328, info@iglobal.fi, Isokatu 18, 68600 Pietarsaari. Avoinna ma–pe 10–17.', body, extra_js=MAP_JS)

# ---------- Kielet ----------
LANGS = [('fi', 'FI', 'Suomeksi'), ('sv', 'SV', 'På svenska'), ('en', 'EN', 'In English')]
def lang_chrome(s, fname, cur):
    up = '' if cur == 'fi' else '../'
    href = lambda lg: f'{up}{fname}' if lg == 'fi' else (fname if lg == cur else f'{up}{lg}/{fname}')
    links = ''.join(f'<a class="lang{" is-cur" if lg == cur else ""}" href="{href(lg)}" hreflang="{lg}" lang="{lg}" title="{name}"{" aria-current=true" if lg == cur else ""}>{code}</a>' for lg, code, name in LANGS)
    cur_code = next(c for lg, c, _ in LANGS if lg == cur)
    menu = ''.join(f'<a class="lang{" is-cur" if lg == cur else ""}" href="{href(lg)}" hreflang="{lg}" lang="{lg}"{" aria-current=true" if lg == cur else ""}><b>{code}</b>{name}</a>' for lg, code, name in LANGS)
    s = s.replace('__LANGS__', f'<span class="langs" role="group" aria-label="Kieli / Språk / Language">{links}</span>'
                  f'<details class="langs-m"><summary aria-label="Kieli / Språk / Language">{cur_code}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div class="langs-m__menu">{menu}</div></details>')
    s = s.replace('__ALTERNATES__', ''.join(f'<link rel="alternate" hreflang="{lg}" href="{href(lg)}">' for lg, _, _ in LANGS))
    return s

# ---------- Svenska ----------
SV_ATTRS = ('placeholder', 'aria-label', 'alt', 'title', 'data-label', 'data-mail', 'content')
REPAIRS_SV = {'Näytön vaihto': 'Skärmbyte', 'Akun vaihto': 'Batteribyte', 'Kameralinssi': 'Kameralins', 'Rungon vaihto': 'Rambyte', 'Takalasi': 'Bakglas', 'Takakamera': 'Bakre kamera', 'Etukamera': 'Främre kamera', 'Voluuminappi': 'Volymknapp', 'Kaiutin': 'Högtalare', 'Korvakaiutin': 'Samtalshögtalare', 'Latauspää': 'Laddningsport'}
SV_MISSING = set()
SV_PASS = set()
EN_MISSING = set()
EN_PASS = set()
REPAIRS_EN = {'Näytön vaihto': 'Screen replacement', 'Akun vaihto': 'Battery replacement', 'Kameralinssi': 'Camera lens', 'Rungon vaihto': 'Frame replacement', 'Takalasi': 'Back glass', 'Takakamera': 'Rear camera', 'Etukamera': 'Front camera', 'Voluuminappi': 'Volume button', 'Kaiutin': 'Speaker', 'Korvakaiutin': 'Earpiece speaker', 'Latauspää': 'Charging port'}
COLORS_EN = {'Vaaleanpunainen': 'Light Pink', 'Valkoinen': 'White', 'Mustansininen': 'Deep Blue', 'Musta': 'Black', 'Pinkki': 'Pink', 'Grafiitti': 'Graphite', 'Kulta': 'Gold', 'Sininen': 'Blue', 'Punainen': 'Red', 'Vihreä': 'Green', 'Violetti': 'Purple', 'Hopea': 'Silver', 'Harmaa': 'Grey', 'Keltainen': 'Yellow', 'Liila': 'Lilac', 'Panssarilasi': 'Screen protector', 'Suojakuori': 'Case', 'Latauskaapeli': 'Charging cable', 'Laturi': 'Charger', 'Pelitietokone': 'Gaming PC', 'Kannettava': 'Laptop'}
COND_EN = {'Erinomainen': 'Excellent', 'Hyvä': 'Good', 'Avaamaton': 'Unopened', 'Uudenveroinen': 'Like new', 'Uusi': 'New'}
def en_name(n):
    for a, c in COLORS_EN.items(): n = re.sub(r'\b' + a + r'\b', c, n)
    return n
def to_sv(out, fname): return to_lang(out, fname, 'sv')
def to_lang(out, fname, lang):
    tr_ = sv_tr if lang == 'sv' else en_tr
    MISSING, PASS = (SV_MISSING, SV_PASS) if lang == 'sv' else (EN_MISSING, EN_PASS)
    REP = REPAIRS_SV if lang == 'sv' else REPAIRS_EN
    scripts = []
    def keep(m): scripts.append(m.group(0)); return f'\x00{len(scripts)-1}\x00'
    s = re.sub(r'<script\b.*?</script>', keep, out, flags=re.S)
    # erikoistapaus: merkkilista etusivulla
    if lang == 'sv':
        s = re.sub(r'<p class="prose">Huollamme mm\. (.*?)<b>Näytön tai akun vaihto tunnissa\.</b></p>',
                   lambda m: '<p class="prose">Vi reparerar bl.a. ' + re.sub(r'</a>-?,? ?(ja )?', lambda k: '</a>' + (' och ' if k.group(1) else ', '), m.group(1)).replace('</a>-puhelimet. ', '</a>. ').rstrip() + ' <b>Skärm- eller batteribyte på en timme.</b></p>', s, flags=re.S)
        s = s.replace('</a>, och <a', '</a> och <a').replace('</a>, puhelimet. <b>Skärm', '</a>. <b>Skärm')
    else:
        s = re.sub(r'<p class="prose">Huollamme mm\. (.*?)<b>Näytön tai akun vaihto tunnissa\.</b></p>',
                   lambda m: '<p class="prose">We repair e.g. ' + re.sub(r'</a>-?,? ?(ja )?', lambda k: '</a>' + (' and ' if k.group(1) else ', '), m.group(1)).replace('</a>-puhelimet. ', '</a> phones. ').rstrip() + ' <b>Screen or battery replacement in an hour.</b></p>', s, flags=re.S)
        s = s.replace('</a>, and <a', '</a> and <a').replace('</a>, puhelimet. <b>Screen', '</a> phones. <b>Screen')
    def text(m):
        raw = m.group(1); t = html.unescape(raw); st = re.sub(r'\s+', ' ', t).strip()
        if not st or not re.search(r'[A-Za-zÄÖäö]', st): return m.group(0)
        v = st if st in PASS else tr_(st)
        if v is None: MISSING.add(st); return m.group(0)
        lead = raw[:len(raw) - len(raw.lstrip())]; trail = raw[len(raw.rstrip()):]
        return '>' + lead + html.escape(v, quote=False) + trail + '<'
    for p in SHOPDATA['items']:
        nm = p['name_sv'] if lang == 'sv' else en_name(p['name'])
        cd = p['cond_sv'] if lang == 'sv' else COND_EN.get(p['cond'], p['cond'])
        if nm:
            s = s.replace(f'>{html.escape(p["name"])}<', f'>{html.escape(nm)}<').replace(f'alt="{html.escape(p["name"])}"', f'alt="{html.escape(nm)}"')
            PASS.add(nm)
        if p['cond'] and cd: s = s.replace(f'<span class="prod__cond">{p["cond"]}<', f'<span class="prod__cond">{cd}<')
        PASS.add(cd)
    s = re.sub(r'>([^<>\x00]+)<', text, s)
    def attr(m):
        k, v = m.group(1), html.unescape(m.group(2))
        t = v.strip() if v.strip() in PASS else tr_(v.strip())
        if t is None and k == 'aria-label':
            t2 = v
            for a, b in REP.items(): t2 = t2.replace(a, b)
            t = t2 if t2 != v else None
        return f'{k}="{html.escape(t)}"' if t is not None else m.group(0)
    s = re.sub(r'\b(' + '|'.join(SV_ATTRS) + r')="([^"]*)"', attr, s)
    s = s.replace('<html lang="fi">', f'<html lang="{lang}">')
    s = re.sub(r'(src|href|content)="assets/', r'\1="../assets/', s)
    s = s.replace('href="https://fonts', 'href="https://fonts')
    def back(m):
        sc = scripts[int(m.group(1))]
        if lang == 'en' and 'assets/js/shop.js' in sc: sc = f'<script src="assets/js/i18n-en.js?v={ver("assets/js/i18n-en.js")}" defer></script>\n' + sc
        sc = sc.replace('src="assets/', 'src="../assets/').replace('iGlobal Solution kartalla', 'iGlobal Solution på kartan' if lang == 'sv' else 'iGlobal Solution on the map')
        return sc
    s = re.sub(r'\x00(\d+)\x00', back, s)
    return s

if __name__ == '__main__':
    build_index(); build_shop(); build_huolto(); build_posti(); build_pc(); build_about(); build_contact()
    for b in ORDER: build_brand(b)
    adm = ROOT / 'admin/index.html'  # paneelin CSS/JS: sama ?v=hash
    adm.write_text(re.sub(r'(href|src)="(\.\./assets/js/i18n-en\.js|admin\.css|admin\.js|supabase\.js)(?:\?v=\w+)?"', lambda m: f'{m[1]}="{m[2]}?v={ver((ROOT / "admin" / m[2]).resolve().relative_to(ROOT))}"', adm.read_text()))
    if SV_MISSING: print('SV puuttuu:', *sorted(SV_MISSING), sep='\n  ')
    if EN_MISSING: print('EN missing:', *sorted(EN_MISSING), sep='\n  ')
