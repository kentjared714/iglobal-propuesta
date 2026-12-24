/* iGlobal Solution — interacciones del sitio */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EMAIL = 'info@iglobal.fi';
  const MAIL_FN = 'https://owymajwaojfxtewmqstb.supabase.co/functions/v1/send-mail', T0 = Date.now();
  const P = window.IG_PRICES || {};
  const eur = n => n.toLocaleString('fi-FI') + ' €';
  /* i18n: sivu on suomeksi tai ruotsiksi (html lang) */
  const LANG = ['sv', 'en'].includes(document.documentElement.lang) ? document.documentElement.lang : 'fi';
  const END = {
    'Näytön vaihto':'Screen replacement','Akun vaihto':'Battery replacement','Kameralinssi':'Camera lens','Rungon vaihto':'Frame replacement','Takalasi':'Back glass','Takakamera':'Rear camera','Etukamera':'Front camera','Voluuminappi':'Volume button','Kaiutin':'Speaker','Korvakaiutin':'Earpiece speaker','Latauspää':'Charging port',
    'Avoinna nyt · sulkeutuu klo 17':'Open now · closes at 17','Suljettu · avataan klo 10':'Closed · opens at 10','Suljettu · avataan huomenna klo 10':'Closed · opens tomorrow at 10','Suljettu · avataan ma klo 10':'Closed · opens Mon at 10','Suljettu · pyhäpäivä':'Closed · public holiday',
    'Kopioitu: ':'Copied: ','Valitse merkki':'Choose brand','Valitse malli':'Choose model','Valitse korjaus':'Choose repair',' – ei saatavilla':' – not available',
    'Valitse malli taulukosta':'Choose a model in the table','Poista':'Remove','Klikkaa hintaa taulukossa lisätäksesi korjauksen arvioon.':'Click a price in the table to add the repair to the estimate.',
    'Combohinta (2+ korjausta)':'Combo price (2+ repairs)','Akku −10 € näytön yhteydessä':'Battery −10 € with screen repair',
    'Hei! Haluaisin korjauttaa laitteen':'Hi! I would like to repair','Hinta-arvio':'Price estimate','Näyttö ':'Screen ','Akku ':'Battery ','Ei tuloksia.':'No results.','Kysy meiltä →':'Ask us →'
  };
  const SVD = {
    'Näytön vaihto':'Skärmbyte','Akun vaihto':'Batteribyte','Kameralinssi':'Kameralins','Rungon vaihto':'Rambyte','Takalasi':'Bakglas','Takakamera':'Bakre kamera','Etukamera':'Främre kamera','Voluuminappi':'Volymknapp','Kaiutin':'Högtalare','Korvakaiutin':'Samtalshögtalare','Latauspää':'Laddningsport',
    'Avoinna nyt · sulkeutuu klo 17':'Öppet nu · stänger kl. 17','Suljettu · avataan klo 10':'Stängt · öppnar kl. 10','Suljettu · avataan huomenna klo 10':'Stängt · öppnar i morgon kl. 10','Suljettu · avataan ma klo 10':'Stängt · öppnar mån kl. 10','Suljettu · pyhäpäivä':'Stängt · helgdag',
    'Kopioitu: ':'Kopierat: ','Valitse merkki':'Välj märke','Valitse malli':'Välj modell','Valitse korjaus':'Välj reparation',' – ei saatavilla':' – finns inte',
    'Valitse malli taulukosta':'Välj modell i tabellen','Poista':'Ta bort','Klikkaa hintaa taulukossa lisätäksesi korjauksen arvioon.':'Klicka på ett pris i tabellen för att lägga till reparationen i uppskattningen.',
    'Combohinta (2+ korjausta)':'Kombipris (2+ reparationer)','Akku −10 € näytön yhteydessä':'Batteri −10 € med skärmbyte',
    'Hei! Haluaisin korjauttaa laitteen':'Hej! Jag vill reparera','Hinta-arvio':'Prisuppskattning','Näyttö ':'Skärm ','Akku ':'Batteri ','Ei tuloksia.':'Inga träffar.','Kysy meiltä →':'Fråga oss →'
  };
  const T = s => LANG === 'sv' ? (SVD[s] || String(s).replace(/-sarja$/, '-serien')) : LANG === 'en' ? (END[s] || String(s).replace(/-sarja$/, ' series')) : s;

  /* Kosketusnäytöt (puhelin, tabletti): kortti korostuu näytön keskellä ja napautettaessa */
  if (matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
    const SEL = '.card,.brand,.prod,.review';
    // Yksittäinen kortti (esim. 01–03) palaa niin kauan kuin se on keskellä.
    // Rivissä olevat kortit (merkit, tuotteet, arvostelut) syttyvät yksi kerrallaan kuin vesiputous.
    const rowMates = el => [...el.parentElement.children].filter(x => x.matches(SEL) && Math.abs(x.offsetTop - el.offsetTop) < 4);
    const queue = []; let busy = false;
    const pump = () => {
      if (busy) return;
      let el; while ((el = queue.shift()) && !el._inBand) el._queued = false;
      if (!el) return;
      el._queued = false; busy = true;
      el.classList.add('is-lit');
      setTimeout(() => el.classList.remove('is-lit'), 950);
      setTimeout(() => { busy = false; pump(); }, 480);
    };
    const io = new IntersectionObserver(es => {
      es.map(en => (en.target._inBand = en.isIntersecting, en))
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach(en => {
          const el = en.target;
          if (rowMates(el).length < 2) { el.classList.toggle('is-lit', en.isIntersecting); return; }
          if (en.isIntersecting && !el._queued) { el._queued = true; queue.push(el); }
        });
      pump();
    }, { rootMargin: '-40% 0px -40% 0px' });
    const scan = () => document.querySelectorAll(SEL).forEach(el => { if (!el.dataset.lit) { el.dataset.lit = 1; io.observe(el); } });
    scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('touchstart', e => {
      const c = e.target.closest(SEL); if (!c) return;
      document.querySelectorAll('.is-tap').forEach(x => x !== c && x.classList.remove('is-tap'));
      c.classList.add('is-tap'); clearTimeout(c._tap); c._tap = setTimeout(() => c.classList.remove('is-tap'), 1600);
    }, { passive: true });
  }

  /* Teema: automaattinen (laitteen mukaan) → vaalea → tumma */
  const THEMES = ['auto', 'light', 'dark'];
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-theme-toggle]')) return;
    const root = document.documentElement, cur = root.getAttribute('data-theme-pref') || 'auto';
    const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    root.setAttribute('data-theme-pref', next);
    if (next === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', next);
    try { next === 'auto' ? localStorage.removeItem('ig_theme') : localStorage.setItem('ig_theme', next); } catch {}
  });

  /* Header shadow */
  const header = $('.header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Drawer */
  const drawer = $('#drawer');
  const setDrawer = open => {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    $$('[data-drawer-open]').forEach(b => b.setAttribute('aria-expanded', open));
    if (open) $('.drawer__panel button', drawer)?.focus();
  };
  $$('[data-drawer-open]').forEach(b => b.addEventListener('click', () => setDrawer(true)));
  $$('[data-drawer-close]').forEach(b => b.addEventListener('click', () => setDrawer(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setDrawer(false));

  /* Suomen pyhäpäivät, jolloin liike on kiinni (viikonloput ovat aina kiinni) */
  const isHoliday = (y, m, d) => {
    if (['1-1', '1-6', '5-1', '12-6', '12-24', '12-25', '12-26'].includes(`${m}-${d}`)) return true;
    if (m === 6 && d >= 19 && d <= 25 && new Date(Date.UTC(y, 5, d)).getUTCDay() === 5) return true; // juhannusaatto
    // Pääsiäinen (gregoriaaninen algoritmi) → pitkäperjantai, 2. pääsiäispäivä, helatorstai
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    const off = (Date.UTC(y, m - 1, d) - Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1)) / 864e5;
    return [-2, 1, 39].includes(off);
  };
  /* Nykyhetki Suomessa; isOpen(i) = onko liike auki i päivän päästä */
  const hel = () => {
    const g = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, +p.value]));
    const at = i => new Date(Date.UTC(g.year, g.month - 1, g.day + i));
    return { min: g.hour * 60 + g.minute, dow: i => at(i).getUTCDay(), isOpen: i => { const t = at(i), w = t.getUTCDay(); return w > 0 && w < 6 && !isHoliday(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); } };
  };
  window.IG_NOW = hel; // käytössä myös shop.js:ssä (lähtölaskenta)

  /* Open-now status (Europe/Helsinki, ma–pe 10–17, pyhät kiinni) */
  const { min, dow, isOpen } = hel(), day = dow(0), openDay = isOpen(0);
  const open = openDay && min >= 600 && min < 1020;
  $$('[data-status]').forEach(el => {
    el.classList.toggle('is-open', open);
    let txt;
    if (open) txt = T('Avoinna nyt · sulkeutuu klo 17');
    else if (openDay && min < 600) txt = T('Suljettu · avataan klo 10');
    else if (isOpen(1)) txt = T('Suljettu · avataan huomenna klo 10');
    else {
      let i = 2; while (!isOpen(i)) i++;
      const DN = { fi: ['su', 'ma', 'ti', 'ke', 'to', 'pe', 'la'], sv: ['sön', 'mån', 'tis', 'ons', 'tors', 'fre', 'lör'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }[LANG];
      txt = T('Suljettu · avataan ma klo 10').replace(DN[1], DN[dow(i)]);
    }
    el.querySelector('span').textContent = txt;
  });
  $$('.hours tr').forEach(tr => {
    if (+tr.dataset.d !== day) return;
    tr.classList.add('today');
    if (day > 0 && day < 6 && !openDay) tr.lastElementChild.textContent = T('Suljettu · pyhäpäivä');
  });

  /* Puhelimen alapalkki: piilossa niin kauan kuin otsikon omat painikkeet näkyvät */
  const mbar = $('.mbar'), heroCtas = $('.hero .hero__ctas');
  if (mbar && heroCtas && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => mbar.classList.toggle('mbar--off', e.isIntersecting)).observe(heroCtas);

  /* Reveal on scroll */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px' }) : null;
  $$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* Count-up */
  const cio = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1400), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec).replace('.', ','); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio && cio.observe(el));

  /* Before / after slider */
  $$('.ba').forEach(ba => {
    const r = $('input', ba);
    const set = v => ba.style.setProperty('--pos', v + '%');
    r.addEventListener('input', () => set(r.value));
    let auto = true, t = 0, vis = true, raf = 0;
    let odd = false;
    const loop = () => { raf = 0; if (!auto || !vis) return; t += .012; odd = !odd; if (odd) { const v = 50 + Math.sin(t) * 28; r.value = v; set(v.toFixed(1)); } raf = requestAnimationFrame(loop); };
    // Puhelimella ja tabletilla animaatio pyörii aina, eikä sitä voi pysäyttää koskettamalla
    const touch = matchMedia('(hover: none)').matches;
    if (touch) { r.tabIndex = -1; r.setAttribute('aria-hidden', 'true'); }
    else ['pointerdown', 'focus', 'keydown'].forEach(ev => r.addEventListener(ev, () => auto = false));
    // Animaatio pysähtyy, kun puhelin ei ole näkyvissä (kevyempi sivu)
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && auto && !raf) raf = requestAnimationFrame(loop); }).observe(ba);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => { if (!raf) raf = requestAnimationFrame(loop); }, 800);
  });

  /* Kielivalikko (puhelin): sulkeutuu, kun napautetaan muualle */
  document.addEventListener('click', e => { $$('.langs-m[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }); });

  /* Kertaluonteiset animaatiot: käynnistyvät kerran, kun ne tulevat näkyviin */
  const anims = $$('[data-anim]');
  if (anims.length) {
    if (!('IntersectionObserver' in window)) anims.forEach(el => el.classList.add('play'));
    else { const aio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('play'); aio.unobserve(e.target); } }), { threshold: .35 }); anims.forEach(el => aio.observe(el)); }
  }

  /* Puhelinvalikko: nykyinen sivu korostetaan */
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('.drawer nav > a').forEach(a => { if (a.getAttribute('href') === here) a.classList.add('is-here'); });

  /* Carousel */
  $$('[data-carousel]').forEach(wrap => {
    const track = $('.reviews', wrap);
    $$('[data-dir]', wrap).forEach(b => b.addEventListener('click', () => {
      const card = track.firstElementChild; const w = card ? card.getBoundingClientRect().width + 20 : 400;
      track.scrollBy({ left: w * +b.dataset.dir, behavior: 'smooth' });
    }));
  });

  /* Tabs */
  $$('[role=tablist]').forEach(tl => {
    const tabs = $$('[role=tab]', tl);
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    }));
  });

  /* Toast */
  const toast = msg => { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400); };

  /* Copy */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast(T('Kopioitu: ') + b.dataset.copy); } catch { toast(b.dataset.copy); }
  }));

  /* ---------- Quick price finder (home) ---------- */
  const finder = $('#finder');
  if (finder && P.apple) {
    const sb = $('#f-brand', finder), sm = $('#f-model', finder), sr = $('#f-rep', finder), out = $('#f-out', finder), link = $('#f-link', finder);
    sb.innerHTML = `<option value="">${T('Valitse merkki')}</option>` + Object.entries(P).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
    const models = b => P[b].groups.flatMap(g => g.models.map(m => ({ g, m })));
    sb.addEventListener('change', () => {
      const b = sb.value; sm.disabled = !b; sr.disabled = true;
      sm.innerHTML = `<option value="">${T('Valitse malli')}</option>` + (b ? P[b].groups.map((g, gi) => `<optgroup label="${T(g.name)}">` + g.models.map((m, mi) => `<option value="${gi}:${mi}">${m[0]}</option>`).join('') + '</optgroup>').join('') : '');
      sr.innerHTML = `<option>${T('Valitse korjaus')}</option>`; show();
      link.href = b ? `huolto-${b}.html` : 'huolto.html';
    });
    sm.addEventListener('change', () => {
      const b = sb.value; if (!sm.value) { sr.disabled = true; return show(); }
      const [gi, mi] = sm.value.split(':').map(Number), g = P[b].groups[gi], m = g.models[mi];
      sr.disabled = false;
      sr.innerHTML = g.cols.map((c, i) => `<option value="${i}" ${m[i + 1] == null ? 'disabled' : ''}>${T(c)}${m[i + 1] == null ? T(' – ei saatavilla') : ''}</option>`).join('');
      show();
    });
    sr.addEventListener('change', show);
    function show() {
      const b = sb.value; let price = null;
      if (b && sm.value && !sr.disabled) { const [gi, mi] = sm.value.split(':').map(Number); price = P[b].groups[gi].models[mi][+sr.value + 1]; }
      out.textContent = price != null ? eur(price) : '—';
    }
  }

  /* ---------- Brand page: table, filter, calculator ---------- */
  const pb = $('#pricebox');
  if (pb) {
    const brand = pb.dataset.brand, data = P[brand];
    const q = $('#q', pb), tbody = $('tbody', pb), segs = $$('.seg button', pb);
    let grpFilter = 'all';
    const filter = () => {
      const s = q.value.trim().toLowerCase(); let shown = 0;
      $$('tr', tbody).forEach(tr => {
        const g = tr.dataset.g;
        if (tr.classList.contains('grp')) { tr.hidden = grpFilter !== 'all' && grpFilter !== g; return; }
        const ok = (grpFilter === 'all' || grpFilter === g) && (!s || tr.dataset.m.includes(s));
        tr.hidden = !ok; if (ok) shown++;
      });
      $('.empty', pb).hidden = shown > 0;
      $$('tr.grp', tbody).forEach(tr => { if (!tr.hidden) tr.hidden = !$$(`tr[data-g="${tr.dataset.g}"]:not(.grp)`, tbody).some(r => !r.hidden); });
    };
    q.addEventListener('input', filter);
    segs.forEach(b => b.addEventListener('click', () => { segs.forEach(x => x.setAttribute('aria-pressed', x === b)); grpFilter = b.dataset.g; filter(); }));

    // calculator
    const calc = $('#calc'); const sel = { model: null, items: new Map() };
    const rule = JSON.parse(pb.dataset.discount || 'null');
    const render = () => {
      $('.calc__model', calc).textContent = sel.model || T('Valitse malli taulukosta');
      const ul = $('ul', calc); ul.innerHTML = '';
      let total = 0;
      sel.items.forEach((v, k) => { total += v; ul.insertAdjacentHTML('beforeend', `<li><span>${T(k)}</span><span>${eur(v)}<button aria-label="${T('Poista')} ${T(k)}" data-rm="${k}">✕</button></span></li>`); });
      let disc = 0;
      if (rule) {
        if (rule.type === 'combo' && sel.items.size >= 2) disc = rule.amount;
        if (rule.type === 'battery' && sel.items.has('Näytön vaihto') && sel.items.has('Akun vaihto')) disc = rule.amount;
        if (disc) ul.insertAdjacentHTML('beforeend', `<li class="disc"><span>${T(rule.label)}</span><span>−${eur(disc)}</span></li>`);
      }
      if (!sel.items.size) ul.innerHTML = `<li class="calc__empty" style="background:none;padding:0">${T('Klikkaa hintaa taulukossa lisätäksesi korjauksen arvioon.')}</li>`;
      $('.calc__total b', calc).textContent = eur(Math.max(0, total - disc));
      const full = sel.model ? (sel.model.toLowerCase().startsWith(data.name.toLowerCase()) ? sel.model : data.name + ' ' + sel.model) : '';
      const body = sel.model ? `${T('Hei! Haluaisin korjauttaa laitteen')} ${full}: ${[...sel.items.keys()].map(T).join(', ') || '-'}. ${T('Hinta-arvio')} ${eur(Math.max(0, total - disc))}.` : '';
      $('[data-calc-cta]', calc).href = 'postipalvelu.html' + (sel.model ? `?laite=${encodeURIComponent(full)}&kuvaus=${encodeURIComponent(body)}` : '');
      $$('td.p button', tbody).forEach(b => b.classList.toggle('sel', b.closest('tr').dataset.name === sel.model && sel.items.has(b.dataset.col)));
    };
    tbody.addEventListener('click', e => {
      const b = e.target.closest('td.p button'); if (!b) return;
      const tr = b.closest('tr'), name = tr.dataset.name;
      if (sel.model !== name) { sel.model = name; sel.items.clear(); }
      sel.items.has(b.dataset.col) ? sel.items.delete(b.dataset.col) : sel.items.set(b.dataset.col, +b.dataset.v);
      render();
      if (innerWidth < 1100 && sel.items.size === 1) calc.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    calc.addEventListener('click', e => { const k = e.target.dataset.rm; if (k) { sel.items.delete(k); render(); } });
    $('[data-calc-reset]', calc).addEventListener('click', () => { sel.model = null; sel.items.clear(); render(); });
    render();
  }

  /* ---------- Global search (huolto page) ---------- */
  const gs = $('#gsearch');
  if (gs && P.apple) {
    const res = $('#gresults'), all = [];
    Object.entries(P).forEach(([k, b]) => b.groups.forEach(g => g.models.forEach(m => all.push({ k, b, g, m }))));
    gs.addEventListener('input', () => {
      const s = gs.value.trim().toLowerCase();
      if (s.length < 2) { res.hidden = true; return; }
      const hits = all.filter(x => (x.m[0] + ' ' + x.b.name).toLowerCase().includes(s)).slice(0, 8);
      res.hidden = false;
      res.innerHTML = hits.length ? hits.map(x => {
        const sc = x.m[1], bt = x.m[2];
        return `<a href="huolto-${x.k}.html?malli=${encodeURIComponent(x.m[0])}" class="gres"><span><b>${x.m[0]}</b><small>${x.b.name} · ${T(x.g.name)}</small></span><span class="gp">${sc != null ? T('Näyttö ') + eur(sc) : ''}${bt != null ? '<br>' + T('Akku ') + eur(bt) : ''}</span></a>`;
      }).join('') : `<div class="gres"><span>${T('Ei tuloksia.')} <a class="link" href="ota-yhteytta.html">${T('Kysy meiltä →')}</a></span></div>`;
    });
  }
  /* Prefill search from ?malli= */
  const prm = new URLSearchParams(location.search);
  if (pb && prm.get('malli')) { const q = $('#q'); q.value = prm.get('malli'); q.dispatchEvent(new Event('input')); pb.scrollIntoView({ block: 'start' }); }

  /* ---------- Forms → valid + mailto ---------- */
  $$('form[data-mail]').forEach(form => {
    // prefill from query
    $$('[data-prefill]', form).forEach(el => { const v = prm.get(el.dataset.prefill); if (v) el.value = v; });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      let ok = true;
      $$('[required]', form).forEach(el => {
        const f = el.closest('.field'), bad = !el.checkValidity();
        f && f.classList.toggle('invalid', bad); if (bad && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      const els = $$('[name]', form).filter(el => el.type !== 'checkbox' && el.name !== 'website' && el.value.trim());
      const lines = els.map(el => `${el.dataset.label || el.name}: ${el.value}`);
      const subj = form.dataset.mail, val = n => (form.elements[n]?.value || '').trim();
      const btn = $('button[type=submit]', form); btn.disabled = true;
      let sent = false;
      try { // Lähetys palvelimen kautta (Supabase Edge Function → sähköposti). Jos se ei onnistu, avataan sähköpostiohjelma.
        const r = await fetch(MAIL_FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          type: 'contact', subject: subj, name: val('nimi'), email: val('email'), phone: val('puhelin'), hp: val('website'), elapsed: Date.now() - T0,
          fields: els.map(el => ({ label: el.dataset.label || el.name, value: el.value })) }) });
        sent = r.ok && (await r.json()).ok;
      } catch {}
      btn.disabled = false;
      if (!sent) location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(lines.join('\n'))}`;
      form.nextElementSibling?.classList.toggle('via-mail', !sent);
      form.classList.add('sent');
      form.nextElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $$('input,textarea', form).forEach(el => el.addEventListener('input', () => el.closest('.field')?.classList.remove('invalid')));
  });

  /* ---------- Cookie consent ---------- */
  const ck = $('#cookie');
  if (ck) {
    const KEY = 'ig_consent';
    const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } })();
    const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} ck.classList.remove('show'); window.dispatchEvent(new CustomEvent('ig:consent', { detail: v })); };
    if (!saved) setTimeout(() => ck.classList.add('show'), 900);
    $('[data-ck=accept]', ck).onclick = () => save({ stats: true, marketing: true, prefs: true });
    $('[data-ck=deny]', ck).onclick = () => save({ stats: false, marketing: false, prefs: false });
    $('[data-ck=more]', ck).onclick = e => {
      if (!ck.classList.contains('expanded')) { ck.classList.add('expanded'); e.target.textContent = 'Tallenna asetukset'; return; }
      save({ prefs: $('#ck-prefs').checked, stats: $('#ck-stats').checked, marketing: $('#ck-mkt').checked });
    };
    $$('[data-cookie-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); ck.classList.add('show', 'expanded'); }));
  }

  /* Year */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();
