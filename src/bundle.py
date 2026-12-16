#!/usr/bin/env python3
"""Empaqueta todo el sitio en un único HTML autónomo: vista-previa.html.

Funciona en dos modos:
- Sin JavaScript (visores que lo bloquean): las 16 páginas están en el HTML y se
  muestran con CSS :target. Todo el contenido, menús, tablas e imágenes son visibles.
- Con JavaScript: además funcionan el cotizador, la calculadora, el buscador y los formularios.
"""
import re, base64, pathlib, mimetypes, html as H

ROOT = pathlib.Path(__file__).resolve().parent.parent
mimetypes.add_type('image/webp', '.webp')
pages = sorted(p.stem for p in ROOT.glob('*.html') if p.stem != 'vista-previa')
pages.remove('index'); pages.append('index')          # index al final (selector CSS ~)
NAMES = {'index': 'Etusivu', 'huolto': 'Huolto', 'tietokoneiden-huolto': 'PC/MAC huolto', 'postipalvelu': 'Postipalvelu',
         'tietoa-meista': 'Tietoa meistä', 'ota-yhteytta': 'Ota yhteyttä'}

_cache = {}
def data_uri(path):
    if path not in _cache:
        f = ROOT / path
        _cache[path] = f'data:{mimetypes.guess_type(f.name)[0]};base64,' + base64.b64encode(f.read_bytes()).decode()
    return _cache[path]
def inline_imgs(s): return re.sub(r'assets/img/[\w.\-]+', lambda m: data_uri(m.group(0)), s)
def page_links(s):
    # foo.html(?q) -> #p-foo(?q)
    return re.sub(r'href="([a-z0-9\-]+)\.html(\?[^"#]*)?(#[^"]*)?"', lambda m: f'href="#p-{m.group(1)}{m.group(2) or ""}"', s)
def prefix_ids(s, name):
    """Hace únicos los id de cada página (p-<page>--id) para el modo sin JS."""
    ids = set(re.findall(r'\bid="([^"]+)"', s))
    pre = f'p-{name}--'
    s = re.sub(r'\b(id|for|aria-controls|aria-labelledby)="([^"]+)"', lambda m: f'{m.group(1)}="{pre}{m.group(2)}"' if m.group(2) in ids else m.group(0), s)
    s = re.sub(r'href="#([^"?]+)"', lambda m: f'href="#{pre}{m.group(1)}"' if m.group(1) in ids else m.group(0), s)
    return s

titles, sections, shell_top, shell_bottom = {}, [], None, None
for name in pages:
    h = (ROOT / f'{name}.html').read_text()
    titles[name] = H.unescape(re.search(r'<title>(.*?)</title>', h).group(1))
    body = re.search(r'<body>(.*?)<script src="assets/js/prices.js">', h, re.S).group(1)
    top, rest = body.split('<main id="main">', 1)
    main, bottom = rest.split('</main>', 1)
    if name == 'index':
        top = re.sub(r'<div class="demo-bar">.*?</div>', '', top)
        top = top.replace(' aria-current="page"', '')
        bottom = re.sub(r'<div class="cookie" id="cookie".*$', '', bottom, flags=re.S)
        shell_top, shell_bottom = inline_imgs(page_links(top)), inline_imgs(page_links(bottom))
    main = inline_imgs(page_links(prefix_ids(main, name)))
    sections.append(f'<section class="pg" id="p-{name}" data-title="{H.escape(titles[name])}">\n{main}\n</section>')

js = (ROOT / 'assets/js/main.js').read_text()
for a, b in [("new URLSearchParams(location.search)", "new URLSearchParams(window.__Q || '')"),
             ("'postipalvelu.html' + (sel.model ? `?", "'#p-postipalvelu' + (sel.model ? `?"),
             ("`huolto-${b}.html` : 'huolto.html'", "`#p-huolto-${b}` : '#p-huolto'"),
             ('href="huolto-${x.k}.html?malli=', 'href="#p-huolto-${x.k}?malli='),
             ('href="ota-yhteytta.html"', 'href="#p-ota-yhteytta"')]:
    assert a in js, a
    js = js.replace(a, b)
assert '.html' not in js
css = inline_imgs((ROOT / 'assets/css/style.css').read_text())
prices = (ROOT / 'assets/js/prices.js').read_text()

order = ['index', 'huolto'] + [p for p in pages if p.startswith('huolto-')] + ['tietokoneiden-huolto', 'postipalvelu', 'tietoa-meista', 'ota-yhteytta']
label = lambda p: NAMES.get(p) or titles[p].split(' puhelinkorjaus')[0]
pv_links = ' '.join(f'<a href="#p-{p}">{label(p)}</a>' for p in order)

out = f'''<!DOCTYPE html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>iGlobal Solution – uudistusehdotus (demo)</title>
<link rel="icon" href="{data_uri("assets/img/cropped-favicon2-192x192.png")}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap" rel="stylesheet">
<style>{css}
/* --- vista previa en un solo archivo --- */
.pg{{display:none}}
.pg:target,.pg:has(:target){{display:block}}
#p-index{{display:block}}
.pg:target~#p-index,.pg:has(:target)~#p-index{{display:none}}
html.js #app>.pg{{display:block}}
html:not(.js) .finder,html:not(.js) .calc,html:not(.js) .tabs,html:not(.js) .car-nav,html:not(.js) .gsearch,html:not(.js) .pricebox__bar,html:not(.js) .ba input,html:not(.js) .burger,html:not(.js) .mega{{display:none}}
html:not(.js) .ba__after{{clip-path:inset(0 0 0 50%)}}
html:not(.js) .steps[hidden]{{display:grid}}
html:not(.js) .layout-side{{grid-template-columns:1fr}}
html:not(.js) .nav{{display:flex;flex-wrap:wrap}}
html:not(.js) .header{{position:static}}
html:not(.js) .header .container{{flex-wrap:wrap;height:auto;padding-block:12px}}
.pv-bar{{background:#231F20;color:#fff;font:600 13px/1.3 Inter,system-ui,sans-serif;padding:10px 16px;display:flex;gap:6px 14px;align-items:center;justify-content:center;flex-wrap:wrap}}
.pv-bar b{{color:#ff8f7f}}.pv-bar a{{opacity:.85;text-decoration:underline;text-underline-offset:3px}}.pv-bar a:hover{{opacity:1;color:#ff8f7f}}
</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<div class="pv-bar"><b>Uudistusehdotus · demo</b>{pv_links}</div>
{shell_top}
<main id="main"><div id="app"></div>
{"".join(sections)}
</main>
{shell_bottom}
<script>{prices}</script>
<script>
function initMain(){{
{js}
}}
function initMap(){{
  const m=document.getElementById('map'); if(!m) return;
  const b=m.querySelector('[data-loadmap]'); if(b) b.onclick=()=>{{m.innerHTML='<iframe title="iGlobal Solution kartalla" loading="lazy" src="https://www.google.com/maps?q=Isokatu+18,+68600+Pietarsaari&z=16&output=embed"></iframe>'}};
}}
(function(){{
  const SRC = {{}};
  document.querySelectorAll('section.pg').forEach(s => {{
    const name = s.id.slice(2);
    SRC[name] = {{title: s.dataset.title, html: s.outerHTML.split('p-' + name + '--').join('')}};
    s.remove();
  }});
  const app = document.getElementById('app');
  function go(name, q){{
    if (!SRC[name]) name = 'index';
    window.__Q = q || '';
    app.innerHTML = SRC[name].html;
    document.title = SRC[name].title;
    document.querySelectorAll('.nav [aria-current]').forEach(a => a.removeAttribute('aria-current'));
    document.querySelectorAll('.nav > a[href="#p-' + name + '"]').forEach(a => a.setAttribute('aria-current', 'page'));
    const d = document.getElementById('drawer'); if (d) d.classList.remove('is-open');
    document.body.style.overflow = '';
    try {{ history.replaceState(null, '', '#p-' + name + (q ? '?' + q : '')); }} catch (e) {{}}
    window.scrollTo(0, 0);
    initMain(); initMap();
  }}
  document.addEventListener('click', e => {{
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault();
    const [id, q] = a.getAttribute('href').slice(1).split('?');
    if (id.startsWith('p-') && SRC[id.slice(2)]) return go(id.slice(2), q);
    if (!id) return window.scrollTo({{top: 0, behavior: 'smooth'}});
    const t = document.getElementById(id); if (t) t.scrollIntoView({{behavior: 'smooth'}});
  }}, true);
  let h = ''; try {{ h = location.hash.slice(1); }} catch (e) {{}}
  const [id, q] = h.split('?');
  go(id && id.startsWith('p-') ? id.slice(2) : 'index', q);
}})();
</script>
</body>
</html>
'''
(ROOT / 'vista-previa.html').write_text(out)
print('vista-previa.html', round(len(out) / 1e6, 2), 'MB,', len(pages), 'páginas')
