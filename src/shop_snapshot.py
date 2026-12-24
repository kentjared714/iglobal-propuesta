"""Hakee iglobalshop.fi:n koko tuotevalikoiman (FI + SV) -> assets/js/shop-data.js, src/shop.json + kuvat.
Aja: python3 src/shop_snapshot.py"""
import json, io, re, html, pathlib, datetime, urllib.request
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://www.iglobalshop.fi/wp-json/wc/store/v1/products?per_page=100&orderby=date&order=desc'
IMG = ROOT / 'assets/img/shop'; IMG.mkdir(parents=True, exist_ok=True)
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r:
        return r.read()
def allp(q=''):
    out, pg = [], 1
    while True:
        d = json.loads(get(f'{BASE}&page={pg}{q}'))
        out += d
        if len(d) < 100: return out
        pg += 1
fi, sv = allp(), allp('&lang=sv')
CAT_SV = {'puhelimet': 'Telefoner', 'tietokoneet': 'Datorer', 'kannettavat': 'Laptops', 'pelikoneet': 'Gamingdatorer',
          'poytatietokoneet': 'Stationära datorer', 'tabletit': 'Surfplattor', 'lisavarusteet': 'Tillbehör',
          'panssarilasit': 'Skyddsglas', 'suojakuoret': 'Skyddsskal', 'laturit': 'Laddare', 'oheislaitteet': 'Tilläggsutrustning'}
TOP = {'puhelimet': 'Puhelimet', 'tietokoneet': 'Tietokoneet', 'lisavarusteet': 'Lisävarusteet'}
def text(h):
    h = re.sub(r'<br\s*/?>|</p>|</li>', '\n', h or '')
    lines = [re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', l))).strip(' •-–​') for l in h.split('\n')]
    return [l for l in lines if len(l) > 2]
def attrs(p): return [[a['name'], html.unescape(', '.join(t['name'] for t in a['terms']))] for a in p.get('attributes', []) if a['terms']]
def cond(p): return next((v for k, v in attrs(p) if k in ('Kuntoluokka', 'Konditionsklass')), '')
def model(n): return re.findall(r'\w+', re.sub(r'(?i)panssarilasi|suojakuori|skydds?\w*', '', html.unescape(n)))
def svmatch(p):
    src = p['images'][0]['src'] if p['images'] else None
    c = [s for s in sv if s['images'] and s['images'][0]['src'] == src and s['prices']['price'] == p['prices']['price']]
    # sama kuva ja hinta monella mallilla -> valitaan sama malli nimen perusteella
    return next((s for s in c if model(s['name']) == model(p['name'])), c[0] if len(c) == 1 else None)
cats, items = {}, []
for i, p in enumerate(fi):
    if not p['is_in_stock'] or not p['images']: continue
    slugs = [c['slug'] for c in p['categories']]
    top = next((s for s in slugs if s in TOP), 'lisavarusteet')
    leaf = next((c for c in p['categories'] if c['slug'] not in TOP), None)
    if leaf:
        cats.setdefault(top, {}); cats[top][leaf['slug']] = [html.unescape(leaf['name']), CAT_SV.get(leaf['slug'], html.unescape(leaf['name']))]
    else: cats.setdefault(top, {})
    f = IMG / f"{p['id']}.webp"
    if not f.exists():
        im = Image.open(io.BytesIO(get(p['images'][0]['src']))).convert('RGB'); im.thumbnail((640, 640)); im.save(f, 'WEBP', quality=80)
    s = svmatch(p)
    pr = p['prices']
    items.append({'id': p['id'], 'top': top, 'cat': leaf['slug'] if leaf else '', 'price': int(pr['price']) / 100, 'reg': int(pr['regular_price']) / 100,
        'img': f'assets/img/shop/{p["id"]}.webp', 'stock': p['low_stock_remaining'], 'single': p['sold_individually'], 'ord': i,
        'fi': {'n': html.unescape(p['name']), 'c': cond(p), 'a': attrs(p), 's': text(p['short_description']), 'u': p['permalink']},
        'sv': {'n': html.unescape(s['name']), 'c': cond(s), 'a': attrs(s), 's': text(s['short_description']), 'u': s['permalink']} if s else None})
today = datetime.date.today().isoformat()
catlist = [{'slug': t, 'fi': TOP[t], 'sv': CAT_SV[t], 'sub': [{'slug': k, 'fi': v[0], 'sv': v[1]} for k, v in sorted(cats.get(t, {}).items())]} for t in TOP]
(ROOT / 'assets/js/shop-data.js').write_text('window.IG_SHOP=' + json.dumps({'date': today, 'cats': catlist, 'items': items}, ensure_ascii=False, separators=(',', ':')) + ';\n')
# etusivun nosto: 8 uusinta puhelinta
home = [{'id': x['id'], 'name': x['fi']['n'], 'price': x['price'], 'regular': x['reg'], 'cond': x['fi']['c'], 'img': x['img'],
         'name_sv': (x['sv'] or {}).get('n', ''), 'cond_sv': (x['sv'] or {}).get('c', '')} for x in items if x['top'] == 'puhelimet'][:8]
(ROOT / 'src/shop.json').write_text(json.dumps({'date': today, 'items': home}, ensure_ascii=False, indent=1))
used = {f'{x["id"]}.webp' for x in items}
for f in IMG.glob('*.webp'):
    if f.name not in used: f.unlink()
print(len(items), 'tuotetta;', sum(1 for x in items if not x['sv']), 'ilman SV-käännöstä;', catlist)
