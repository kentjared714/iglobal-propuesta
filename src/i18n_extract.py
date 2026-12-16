"""Lista los textos traducibles de las páginas FI generadas (texto + atributos)."""
import re, pathlib, sys
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parent.parent
ATTRS = ('placeholder', 'aria-label', 'alt', 'title', 'data-label', 'data-mail', 'content')
SKIP_TAGS = {'script', 'style'}
def has_letters(s): return re.search(r'[A-Za-zÅÄÖåäö]', s) is not None
class X(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.stack = []; s.out = []; s.skip = 0
    def handle_starttag(s, t, a):
        a = dict(a)
        cls = a.get('class') or ''
        sk = t in SKIP_TAGS or (t == 'tbody' and s.in_prices) or 'marquee' in cls
        if t == 'table' and 'prices' in cls: s.in_prices = True
        if t not in ('br', 'img', 'input', 'meta', 'link', 'source', 'hr'):
            s.stack.append((t, sk)); s.skip += sk
        if s.skip: return
        for k in ATTRS:
            v = a.get(k)
            if v and has_letters(v) and not (k == 'content' and a.get('name') not in ('description',) and a.get('property') not in ('og:title', 'og:description')):
                s.out.append(v.strip())
    in_prices = False
    def handle_endtag(s, t):
        while s.stack:
            tt, sk = s.stack.pop(); s.skip -= sk
            if tt == 'table': s.in_prices = False
            if tt == t: break
    def handle_data(s, d):
        if s.skip: return
        d = re.sub(r'\s+', ' ', d).strip()
        if d and has_letters(d): s.out.append(d)
def extract(html):
    x = X(); x.feed(html); return x.out
if __name__ == '__main__':
    seen = {}
    for f in sorted(ROOT.glob('*.html')):
        for s in extract(f.read_text()): seen.setdefault(s, f.name)
    for s in seen: print(s)
    print(len(seen), file=sys.stderr)
