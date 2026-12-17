"""Generates the modern phone images used in the before/after animation.
Run: python3 src/phone_svg.py  -> assets/img/phone-broken.svg, assets/img/phone-fixed.svg (512x1024)."""
import math, random, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H = 512, 1024
# frame / screen geometry
FX, FY, FW, FH, FR = 22, 6, 468, 1012, 82          # outer titanium frame
BX, BY, BW, BH, BR = 30, 14, 452, 996, 74          # black bezel
SX, SY, SW, SH, SR = 38, 22, 436, 980, 66          # screen

def frame(screen_inner):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>
  <linearGradient id="ti" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#8d9299"/><stop offset=".25" stop-color="#d9dce0"/><stop offset=".5" stop-color="#7c8188"/>
    <stop offset=".75" stop-color="#c3c7cc"/><stop offset="1" stop-color="#666b72"/>
  </linearGradient>
  <linearGradient id="btn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5f646b"/><stop offset="1" stop-color="#b9bdc2"/></linearGradient>
  <clipPath id="scr"><rect x="{SX}" y="{SY}" width="{SW}" height="{SH}" rx="{SR}"/></clipPath>
  {screen_inner[0]}
</defs>
<!-- side buttons -->
<rect x="14" y="196" width="10" height="44" rx="4" fill="url(#btn)"/>
<rect x="14" y="270" width="10" height="78" rx="4" fill="url(#btn)"/>
<rect x="14" y="362" width="10" height="78" rx="4" fill="url(#btn)"/>
<rect x="488" y="300" width="10" height="120" rx="4" fill="url(#btn)"/>
<rect x="488" y="560" width="10" height="70" rx="4" fill="url(#btn)"/>
<!-- titanium frame + bezel -->
<rect x="{FX}" y="{FY}" width="{FW}" height="{FH}" rx="{FR}" fill="url(#ti)"/>
<rect x="{FX+3}" y="{FY+3}" width="{FW-6}" height="{FH-6}" rx="{FR-3}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/>
<rect x="{BX}" y="{BY}" width="{BW}" height="{BH}" rx="{BR}" fill="#050506"/>
<!-- screen -->
<g clip-path="url(#scr)">{screen_inner[1]}</g>
<!-- dynamic island -->
<rect x="{W/2-66}" y="44" width="132" height="38" rx="19" fill="#000"/>
<circle cx="{W/2+44}" cy="63" r="7" fill="#0d1420"/><circle cx="{W/2+44}" cy="63" r="3" fill="#1d2a40"/>
</svg>'''

def wallpaper(dim=False):
    d = '''<linearGradient id="wp" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b1a4a"/><stop offset=".35" stop-color="#2346b8"/><stop offset=".62" stop-color="#7b3fd1"/>
    <stop offset=".82" stop-color="#ff5a3c"/><stop offset="1" stop-color="#ffb066"/></linearGradient>
  <radialGradient id="glow" cx=".3" cy=".75" r=".6"><stop offset="0" stop-color="#ffd2a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd2a0" stop-opacity="0"/></radialGradient>
  <linearGradient id="wave" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'''
    body = f'''<rect x="{SX}" y="{SY}" width="{SW}" height="{SH}" fill="url(#wp)"/>
<rect x="{SX}" y="{SY}" width="{SW}" height="{SH}" fill="url(#glow)"/>
<path d="M{SX} 640 C 150 560, 300 720, {SX+SW} 610 L {SX+SW} 700 C 330 800, 170 650, {SX} 740 Z" fill="url(#wave)"/>
<path d="M{SX} 520 C 180 470, 320 600, {SX+SW} 500 L {SX+SW} 540 C 330 640, 170 520, {SX} 570 Z" fill="url(#wave)" opacity=".6"/>
<text x="{W/2}" y="250" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-size="120" font-weight="600" fill="#fff" fill-opacity=".92" letter-spacing="-4">12:30</text>
<rect x="{W/2-70}" y="275" width="140" height="10" rx="5" fill="#fff" fill-opacity=".55"/>
<rect x="96" y="860" width="56" height="56" rx="28" fill="#fff" fill-opacity=".18"/>
<rect x="360" y="860" width="56" height="56" rx="28" fill="#fff" fill-opacity=".18"/>
<rect x="{W/2-70}" y="975" width="140" height="8" rx="4" fill="#fff" fill-opacity=".85"/>'''
    if dim:
        body += f'<rect x="{SX}" y="{SY}" width="{SW}" height="{SH}" fill="#000" fill-opacity=".55"/>'
    return d, body

def cracks():
    rnd = random.Random(7)
    cx, cy = 300, 600            # impact point
    lines = []
    # radial cracks with jagged segments
    for i in range(26):
        a = i / 26 * 2 * math.pi + rnd.uniform(-.12, .12)
        x, y = cx, cy; pts = [(x, y)]
        length = rnd.uniform(220, 720)
        step = 0
        while step < length:
            seg = rnd.uniform(18, 46); step += seg
            a += rnd.uniform(-.22, .22)
            x += math.cos(a) * seg; y += math.sin(a) * seg
            pts.append((x, y))
        w = rnd.uniform(.8, 2.4)
        lines.append(f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="#fff" stroke-opacity="{rnd.uniform(.55, .95):.2f}" stroke-width="{w:.1f}" stroke-linejoin="round"/>')
    # concentric rings around impact
    for r in (34, 70, 120):
        pts = []
        for k in range(28):
            t = k / 28 * 2 * math.pi
            rr = r * rnd.uniform(.8, 1.2)
            pts.append((cx + math.cos(t) * rr, cy + math.sin(t) * rr * 1.1))
        lines.append(f'<polygon points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.1"/>')
    # shattered shards near impact
    shards = []
    for k in range(16):
        t = rnd.uniform(0, 2 * math.pi); r1 = rnd.uniform(8, 60); r2 = r1 + rnd.uniform(18, 50)
        p = [(cx + math.cos(t) * r1, cy + math.sin(t) * r1), (cx + math.cos(t + .35) * r2, cy + math.sin(t + .35) * r2), (cx + math.cos(t - .2) * r2, cy + math.sin(t - .2) * r2)]
        shards.append(f'<polygon points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in p)}" fill="#fff" fill-opacity="{rnd.uniform(.05, .22):.2f}"/>')
    impact = f'<circle cx="{cx}" cy="{cy}" r="16" fill="#fff" fill-opacity=".85"/><circle cx="{cx}" cy="{cy}" r="34" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>'
    # dead pixels / glitch bars
    glitch = ''.join(f'<rect x="{SX}" y="{y}" width="{SW}" height="{h}" fill="{c}" fill-opacity="{o}"/>' for y, h, c, o in [(760, 6, "#00ffd5", .55), (772, 3, "#ff2bd6", .6), (790, 10, "#ffffff", .25), (812, 4, "#39ff6a", .5)])
    blot = f'<radialGradient id="ink" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".95"/><stop offset=".7" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'
    blots = f'<ellipse cx="{cx-10}" cy="{cy+10}" rx="150" ry="190" fill="url(#ink)"/><ellipse cx="120" cy="880" rx="120" ry="90" fill="url(#ink)" opacity=".8"/>'
    return blot, blots + glitch + ''.join(shards) + ''.join(lines) + impact

def write():
    d, body = wallpaper()
    shine_d = '<linearGradient id="shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    shine = f'<rect x="{SX}" y="{SY}" width="{SW}" height="{SH}" fill="url(#shine)"/>'
    (ROOT / 'assets/img/phone-fixed.svg').write_text(frame((d + shine_d, body + shine)))
    d2, body2 = wallpaper(dim=True)
    bd, cr = cracks()
    (ROOT / 'assets/img/phone-broken.svg').write_text(frame((d2 + bd, body2 + cr)))
    for n in ('phone-fixed.svg', 'phone-broken.svg'):
        print(n, (ROOT / 'assets/img' / n).stat().st_size, 'bytes')

if __name__ == '__main__':
    write()
