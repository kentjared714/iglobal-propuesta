"""Hakee iglobalshop.fi:n uusimmat puhelimet (FI + SV) -> src/shop.json + kuvat.
Aja: python3 src/shop_snapshot.py"""
import json, io, pathlib, urllib.request
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
API = 'https://www.iglobalshop.fi/wp-json/wc/store/v1/products?per_page=40&orderby=date&order=desc&category=52&stock_status=instock'
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40) as r:
        return r.read()
fi = json.loads(get(API)); sv = {p['id']: p for p in json.loads(get(API + '&lang=sv'))}
def attr(p, *names):
    for a in p.get('attributes', []):
        if a['name'] in names and a['terms']: return a['terms'][0]['name']
    return ''
out, seen = [], set()
for p in fi:
    if not p['images'] or p['name'] in seen: continue
    seen.add(p['name'])
    img = f"assets/img/shop/{p['id']}.webp"
    im = Image.open(io.BytesIO(get(p['images'][0]['src']))).convert('RGB'); im.thumbnail((480, 480))
    im.save(ROOT / img, 'WEBP', quality=82)
    s = sv.get(p.get('translation_id', -1)) or next((x for x in sv.values() if x['images'] and x['images'][0]['src'] == p['images'][0]['src']), None)
    out.append({'name': p['name'], 'price': int(p['prices']['price']) / 100, 'regular': int(p['prices']['regular_price']) / 100,
                'cond': attr(p, 'Kuntoluokka'), 'url': p['permalink'], 'img': img,
                'name_sv': s['name'] if s else '', 'url_sv': s['permalink'] if s else '', 'cond_sv': attr(s, 'Konditionsklass') if s else ''})
    if len(out) == 8: break
import datetime
(ROOT / 'src/shop.json').write_text(json.dumps({'date': datetime.date.today().isoformat(), 'items': out}, ensure_ascii=False, indent=1))
for o in out: print(o['name'], o['price'], o['cond'], '|', o['name_sv'])
