/* iGlobal Shop – demo-verkkokauppa: tuotelistaus, tuotesivu, ostoskori ja kassa.
   Maksu ei ole käytössä: tilaus näytetään vain vahvistusnäkymänä. */
/* Tuotteet luetaan Supabasesta (hallintapaneelista päivittyvät). Jos yhteys ei toimi, käytetään tallennettua kopiota. */
const IG_SB = { url: 'https://owymajwaojfxtewmqstb.supabase.co', key: 'sb_publishable_xL3Bf4JlOhQWNULqzzpPGw_qnOQZlXN' };
async function igLoadLive() {
  const lang = ['sv', 'en'].includes(document.documentElement.lang) ? document.documentElement.lang : 'fi';
  const COND = { new: ['Uusi', 'Ny', 'New'], unopened: ['Avaamaton', 'Oöppnad', 'Unopened'], like_new: ['Uudenveroinen', 'Som ny', 'Like new'], excellent: ['Erinomainen', 'Utmärkt', 'Excellent'], good: ['Hyvä', 'Bra', 'Good'], fair: ['Kelvollinen', 'Godtagbar', 'Fair'] };
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 6000);
  const get = path => fetch(IG_SB.url + '/rest/v1/' + path, { headers: { apikey: IG_SB.key }, signal: ctl.signal }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  try {
    const [cats, prods] = await Promise.all([
      get('categories?select=id,slug,name,name_sv,parent_id,sort_order&order=sort_order,name'),
      get('products?select=id,slug,name,name_sv,description,description_sv,price,sale_price,stock,condition,category_id,specs,specs_sv,created_at,product_images(url,sort_order)&is_active=eq.true&order=created_at.desc'),
    ]);
    clearTimeout(tm);
    const byId = Object.fromEntries(cats.map(c => [c.id, c]));
    const tops = cats.filter(c => !c.parent_id).map(c => ({ slug: c.slug, fi: c.name, sv: c.name_sv || c.name, sub: cats.filter(x => x.parent_id === c.id).map(x => ({ slug: x.slug, fi: x.name, sv: x.name_sv || x.name })) }));
    const lines = t => (t || '').split('\n').map(x => x.trim()).filter(Boolean);
    const items = prods.map((p, i) => {
      const c = byId[p.category_id], top = c ? (c.parent_id ? byId[c.parent_id] : c) : null;
      const im = (p.product_images || []).sort((a, b) => a.sort_order - b.sort_order)[0];
      const cond = COND[p.condition] || ['', ''];
      return { id: p.id, slug: p.slug, top: top ? top.slug : '', cat: c && c.parent_id ? c.slug : '', price: +(p.sale_price ?? p.price), reg: +p.price,
        img: im ? (/^https?:/.test(im.url) ? im.url : IG_SB.url + '/storage/v1/object/public/product-images/' + im.url) : '', stock: p.stock, single: false, ord: i, live: true,
        fi: { n: p.name, c: cond[0], a: p.specs || [], s: lines(p.description) },
        sv: { n: p.name_sv || p.name, c: cond[1], a: (p.specs_sv && p.specs_sv.length ? p.specs_sv : p.specs) || [], s: lines(p.description_sv || p.description) } };
    });
    return { live: true, cats: tops, items, all: items };
  } catch (e) { clearTimeout(tm); console.warn('iGlobal Shop: Supabase ei vastaa, käytetään kopiota.', e); return null; }
}

const igLoadStatic = () => new Promise(res => {
  if (window.IG_SHOP) return res(window.IG_SHOP);
  const sc = document.createElement('script');
  sc.src = (['sv', 'en'].includes(document.documentElement.lang) ? '../' : '') + 'assets/js/shop-data.js';
  sc.onload = () => res(window.IG_SHOP); sc.onerror = () => res(null); document.head.append(sc);
});
(async () => {
  // Tuotetiedot ladataan vain sivuilla, jotka niitä tarvitsevat (kauppa, etusivun nosto tai ei-tyhjä ostoskori)
  let cartLen = 0; try { cartLen = (JSON.parse(localStorage.getItem('ig_cart')) || []).length; } catch {}
  const needs = document.querySelector('#shop-app, #kauppa') || cartLen;
  const LIVE = needs ? await igLoadLive() : null;
  const D = LIVE || (needs ? await igLoadStatic() : { cats: [], items: [], all: [] }); if (!D) return;
  if (!D.all) D.all = D.items;
  if (LIVE) D.items = D.all.filter(p => p.stock > 0);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LANG = ['sv', 'en'].includes(document.documentElement.lang) ? document.documentElement.lang : 'fi';
  const BASE = LANG === 'fi' ? '' : '../';
  const EN = {"Ostoskori": "Shopping cart", "Ostoskorisi on tyhjä.": "Your cart is empty.", "Selaa tuotteita": "Browse products", "Välisumma": "Subtotal", "Toimitus": "Delivery", "Yhteensä": "Total", "Kassalle": "Checkout", "Jatka ostoksia": "Continue shopping", "sis. ALV 25,5 %": "incl. VAT 25.5%", "Poista": "Remove", "Lisää koriin": "Add to cart", "Lisätty ostoskoriin": "Added to cart", "Kaikki tuotteet": "All products", "tuotetta": "products", "tuote": "product", "Hae tuotteita": "Search products", "Kunto": "Condition", "Kategoriat": "Categories", "Järjestä": "Sort", "Uusimmat": "Newest", "Halvin ensin": "Lowest price", "Kallein ensin": "Highest price", "Nimi A–Ö": "Name A–Z", "Ei hakutuloksia.": "No results.", "Tyhjennä suodattimet": "Clear filters", "Vain 1 kpl jäljellä": "Only 1 left", "Varastossa": "In stock", "Tuotetta ei löytynyt.": "Product not found.", "Takaisin kauppaan": "Back to the shop", "Verkkokauppa": "Online shop", "Etusivu": "Home", "Tekniset tiedot": "Specifications", "Samankaltaisia tuotteita": "Similar products", "12 kk takuu": "12-month warranty", "14 päivän palautusoikeus": "14-day return policy", "Maksa Klarnalla": "Pay with Klarna", "kortti, lasku tai osamaksu": "card, invoice or instalments", "Nouto myymälästä": "Pick up in store", "Isokatu 18, Pietarsaari": "Isokatu 18, Pietarsaari", "Tilaa": "Order within", "kuluessa – lähtee tänään": "– ships today", "Klo 14 mennessä tilatut lähtevät samana päivänä": "Orders placed by 2 pm ship the same day", "Määrä": "Quantity", "Säästät": "You save", "Kassa": "Checkout", "Yhteystiedot": "Contact details", "Etunimi": "First name", "Sukunimi": "Last name", "Sähköposti": "Email", "Puhelin": "Phone", "Toimitustapa": "Delivery method", "Osoite": "Address", "Postinumero": "Postcode", "Postitoimipaikka": "Town", "Maksutapa": "Payment method", "Lisätietoja tilaukseen (valinnainen)": "Note for the order (optional)", "Tee tilaus": "Place order", "Hyväksyn": "I accept the", "osto- ja toimitusehdot": "terms of purchase and delivery", "Tarkista tämä kenttä.": "Check this field.", "Tilauksesi": "Your order", "Ilmainen": "Free", "Ilmoitamme, kun tilaus on noudettavissa.": "We will let you know when the order is ready for pickup.", "Posti – Smart XXS / noutopiste": "Posti – Smart XXS / pickup point", "Posti – kotiinkuljetus": "Posti – home delivery", "Matkahuolto – noutopiste": "Matkahuolto – pickup point", "Matkahuolto – kotiinkuljetus": "Matkahuolto – home delivery", "1–3 arkipäivää": "1–3 working days", "Kortti": "Card", "Lasku": "Invoice", "Osamaksu": "Instalments", "Visa, Mastercard": "Visa, Mastercard", "Maksa 14 päivän kuluessa": "Pay within 14 days", "Jaa maksu osiin": "Split the payment", "Esittely: tähän avautuu Klarna Checkout, kun maksu kytketään käyttöön. Mitään ei veloiteta.": "Demo: Klarna Checkout will open here once payments are connected. Nothing is charged.", "Kiitos tilauksestasi": "Thank you for your order", "Tilausnumero": "Order number", "Tämä oli esittely – tilausta ei lähetetty eikä maksua veloitettu.": "This was a demo – no order was sent and no payment was charged.", "Valmiissa versiossa tilaus tallentuu kauppaan, asiakas saa vahvistuksen sähköpostiin ja maksu hoidetaan Klarnalla.": "In the finished version the order is saved in the shop, the customer gets an email confirmation and payment is handled by Klarna.", "Vahvistus lähetettäisiin osoitteeseen": "The confirmation would be sent to", "Toimitus:": "Delivery:", "Maksu:": "Payment:", "Demo: tuotteet ja hinnat haettu iglobalshop.fi:stä": "Demo: products and prices taken from iglobalshop.fi", "Ostoskorissa on jo kaikki varastossa olevat.": "All items in stock are already in your cart.", "Sulje": "Close", "Vähennä": "Decrease", "Lisää": "Increase", "Loppuunmyyty": "Sold out", "Tuote on juuri myyty loppuun": "The product has just sold out", "Tuote ei ole enää saatavilla.": "The product is no longer available.", "Tilausta ei voitu tallentaa. Yritä uudelleen.": "The order could not be saved. Please try again.", "Liian monta tilausta lyhyessä ajassa. Yritä hetken kuluttua uudelleen.": "Too many orders in a short time. Please try again in a moment.", "Tilaus tallentui kauppaan – maksua ei veloitettu (demo).": "The order was saved in the shop – no payment was charged (demo).", "Tilaus näkyy hallintapaneelissa ja tuotteet vähennettiin varastosta. Valmiissa versiossa maksu hoidetaan Klarnalla ja asiakas saa vahvistuksen sähköpostiin.": "The order appears in the admin panel and the products were deducted from stock. In the finished version payment is handled by Klarna and the customer gets an email confirmation.", "Tuotteet": "Products", "Lähetys samana päivänä": "Same-day dispatch", "Kuvaus": "Description", "Muokkaa koria": "Edit cart"};
  /* Englanninkielinen tuotenimi, kunto, tekniset tiedot ja kuvaus (tietokannassa vain fi/sv) */
  const EN_WORDS = { Valkoinen: 'White', Mustansininen: 'Deep Blue', Musta: 'Black', Pinkki: 'Pink', Grafiitti: 'Graphite', Kulta: 'Gold', Sininen: 'Blue', Punainen: 'Red', 'Vihreä': 'Green', Violetti: 'Purple', Hopea: 'Silver', Harmaa: 'Grey', Keltainen: 'Yellow', Liila: 'Lilac', Panssarilasi: 'Screen protector', Suojakuori: 'Case', Latauskaapeli: 'Charging cable', Laturi: 'Charger', Pelitietokone: 'Gaming PC', Kannettava: 'Laptop', Kirkas: 'Clear', 'toimisto-ohjelmisto': 'office software' };
  const EN_COND = { Erinomainen: 'Excellent', 'Hyvä': 'Good', Avaamaton: 'Unopened', Uudenveroinen: 'Like new', Uusi: 'New', Kelvollinen: 'Fair' };
  const EN_SPEC = { Malli: 'Model', Muisti: 'Storage', Verkkoyhteydet: 'Connectivity', 'Näyttö': 'Display', Prosessori: 'Processor', Takakamera: 'Rear camera', Etukamera: 'Front camera', Liittimet: 'Connectors', Tunnistin: 'Biometrics', Bluetooth: 'Bluetooth', 'Langaton lataus': 'Wireless charging', 'SIM-kortti': 'SIM card', Akku: 'Battery', Ram: 'RAM', Tallennustila: 'Storage', 'Näytönohjain': 'Graphics card', Kotelo: 'Case', 'Käyttöjärjestelmä': 'Operating system', 'Väri': 'Colour', Valmistaja: 'Manufacturer' };
  const EN_VAL = { 'Kyllä': 'Yes', 'Ei': 'No', 'Kasvojen tunnistus': 'Face recognition', 'Sormenjälkilukija': 'Fingerprint reader' };
  const EN_LINES = { 'Latauskaapeli ja SIM-korttipaikan avaaja sisältyy jokaiseen ostoon.': 'A charging cable and SIM tray tool are included with every purchase.', 'Kaikkien puhelimien akuilla on erittäin hyvä, vähintään 80%, kapasiteetti.': 'All phone batteries have very good capacity, at least 80%.', 'iGlobal tarjoaa maksuttoman 12 kuukauden takuun puhelimien, tietokoneiden ja tablettien ostoissa.': 'iGlobal offers a free 12-month warranty on phones, computers and tablets.', '1-3 arkipäivän toimitus lähimmälle noutopisteellesi.': '1–3 working day delivery to your nearest pickup point.', 'Sinulla on aina 14 päivän ilmainen vaihto- ja palautusoikeus puhelimeesi.': 'You always have a free 14-day exchange and return right on your phone.', 'Kirkas 3D Premium': 'Clear 3D Premium', 'Asennus ilman ilmakuplia': 'Bubble-free installation', 'Heijastamaton pinnoite': 'Anti-glare coating', 'Suojaa puhelinta, ei heikennä käytettävyyttä.': 'Protects the phone without affecting usability.', 'Erittäin kova lasi – 9H': 'Very hard glass – 9H' };
  const enWords = t => Object.entries(EN_WORDS).reduce((a, [k, v]) => a.replace(new RegExp('(^|[^\\p{L}])' + k + '(?![\\p{L}])', 'gu'), '$1' + v), t || '');
  const enOf = x => x._en || (x._en = { n: enWords(x.n), c: EN_COND[x.c] || x.c, a: (x.a || []).map(([k, v]) => [EN_SPEC[k] || k, EN_VAL[v] || enWords(v)]), s: (x.s || []).map(l => EN_LINES[l] || l) });
  const CAT_EN = { puhelimet: 'Phones', tietokoneet: 'Computers', lisavarusteet: 'Accessories', kannettavat: 'Laptops', pelikoneet: 'Gaming PCs', poytatietokoneet: 'Desktop computers', tabletit: 'Tablets', laturit: 'Chargers', panssarilasit: 'Screen protectors', suojakuoret: 'Cases', oheislaitteet: 'Peripherals' };
  const cn = t => LANG === 'en' ? (CAT_EN[t.slug] || t.fi) : t[LANG];
  const SV = {
    'Ostoskori': 'Varukorg', 'Ostoskorisi on tyhjä.': 'Din varukorg är tom.', 'Selaa tuotteita': 'Bläddra bland produkter',
    'Välisumma': 'Delsumma', 'Toimitus': 'Leverans', 'Yhteensä': 'Totalt', 'Kassalle': 'Till kassan', 'Jatka ostoksia': 'Fortsätt handla',
    'sis. ALV 25,5 %': 'inkl. moms 25,5 %', 'Poista': 'Ta bort', 'Lisää koriin': 'Lägg i varukorgen', 'Lisätty ostoskoriin': 'Tillagd i varukorgen',
    'Kaikki tuotteet': 'Alla produkter', 'tuotetta': 'produkter', 'tuote': 'produkt', 'Hae tuotteita': 'Sök produkter', 'Kunto': 'Skick',
    'Kategoriat': 'Kategorier', 'Järjestä': 'Sortera', 'Uusimmat': 'Nyaste', 'Halvin ensin': 'Billigast först', 'Kallein ensin': 'Dyrast först',
    'Nimi A–Ö': 'Namn A–Ö', 'Ei hakutuloksia.': 'Inga sökträffar.', 'Tyhjennä suodattimet': 'Rensa filter', 'Vain 1 kpl jäljellä': 'Endast 1 st kvar',
    'Varastossa': 'I lager', 'Tuotetta ei löytynyt.': 'Produkten hittades inte.', 'Takaisin kauppaan': 'Tillbaka till butiken',
    'Verkkokauppa': 'Webbutik', 'Etusivu': 'Startsida', 'Tekniset tiedot': 'Tekniska detaljer', 'Samankaltaisia tuotteita': 'Liknande produkter',
    '12 kk takuu': '12 mån garanti', '14 päivän palautusoikeus': '14 dagars returrätt', 'Maksa Klarnalla': 'Betala med Klarna',
    'kortti, lasku tai osamaksu': 'kort, faktura eller delbetalning', 'Nouto myymälästä': 'Hämta i butiken', 'Isokatu 18, Pietarsaari': 'Storgatan 18, Jakobstad',
    'Tilaa': 'Beställ inom', 'kuluessa – lähtee tänään': '– skickas i dag', 'Klo 14 mennessä tilatut lähtevät samana päivänä': 'Beställningar före kl. 14 skickas samma dag',
    'Määrä': 'Antal', 'Säästät': 'Du sparar', 'Kassa': 'Kassa', 'Yhteystiedot': 'Kontaktuppgifter', 'Etunimi': 'Förnamn', 'Sukunimi': 'Efternamn',
    'Sähköposti': 'E-post', 'Puhelin': 'Telefon', 'Toimitustapa': 'Leveranssätt', 'Osoite': 'Adress', 'Postinumero': 'Postnummer', 'Postitoimipaikka': 'Postort',
    'Maksutapa': 'Betalningssätt', 'Lisätietoja tilaukseen (valinnainen)': 'Meddelande till butiken (valfritt)', 'Tee tilaus': 'Lägg beställning',
    'Hyväksyn': 'Jag godkänner', 'osto- ja toimitusehdot': 'köp- och leveransvillkoren', 'Tarkista tämä kenttä.': 'Kontrollera detta fält.',
    'Tilauksesi': 'Din beställning', 'Ilmainen': 'Gratis', 'Ilmoitamme, kun tilaus on noudettavissa.': 'Vi meddelar när beställningen kan hämtas.',
    'Posti – Smart XXS / noutopiste': 'Posti – Smart XXS / utlämningsställe', 'Posti – kotiinkuljetus': 'Posti – hemleverans',
    'Matkahuolto – noutopiste': 'Matkahuolto – utlämningsställe', 'Matkahuolto – kotiinkuljetus': 'Matkahuolto – hemleverans',
    '1–3 arkipäivää': '1–3 vardagar', 'Kortti': 'Kort', 'Lasku': 'Faktura', 'Osamaksu': 'Delbetalning', 'Visa, Mastercard': 'Visa, Mastercard',
    'Maksa 14 päivän kuluessa': 'Betala inom 14 dagar', 'Jaa maksu osiin': 'Dela upp betalningen',
    'Esittely: tähän avautuu Klarna Checkout, kun maksu kytketään käyttöön. Mitään ei veloiteta.': 'Demo: här öppnas Klarna Checkout när betalningen kopplas in. Inget debiteras.',
    'Kiitos tilauksestasi': 'Tack för din beställning', 'Tilausnumero': 'Ordernummer',
    'Tämä oli esittely – tilausta ei lähetetty eikä maksua veloitettu.': 'Detta var en demo – beställningen skickades inte och ingen betalning debiterades.',
    'Valmiissa versiossa tilaus tallentuu kauppaan, asiakas saa vahvistuksen sähköpostiin ja maksu hoidetaan Klarnalla.': 'I den färdiga versionen sparas beställningen i butiken, kunden får en bekräftelse per e-post och betalningen sköts av Klarna.',
    'Vahvistus lähetettäisiin osoitteeseen': 'Bekräftelsen skulle skickas till', 'Toimitus:': 'Leverans:', 'Maksu:': 'Betalning:',
    'Demo: tuotteet ja hinnat haettu iglobalshop.fi:stä': 'Demo: produkter och priser hämtade från iglobalshop.fi',
    'Ostoskorissa on jo kaikki varastossa olevat.': 'Alla i lager finns redan i varukorgen.', 'Sulje': 'Stäng', 'Vähennä': 'Minska', 'Lisää': 'Öka',
    'Loppuunmyyty': 'Slutsåld', 'Tuote on juuri myyty loppuun': 'Produkten har just sålts slut', 'Tuote ei ole enää saatavilla.': 'Produkten är inte längre tillgänglig.',
    'Tilausta ei voitu tallentaa. Yritä uudelleen.': 'Beställningen kunde inte sparas. Försök igen.',
    'Liian monta tilausta lyhyessä ajassa. Yritä hetken kuluttua uudelleen.': 'För många beställningar på kort tid. Försök igen om en stund.',
    'Tilaus tallentui kauppaan – maksua ei veloitettu (demo).': 'Beställningen sparades i butiken – ingen betalning debiterades (demo).',
    'Tilaus näkyy hallintapaneelissa ja tuotteet vähennettiin varastosta. Valmiissa versiossa maksu hoidetaan Klarnalla ja asiakas saa vahvistuksen sähköpostiin.': 'Beställningen syns i administrationspanelen och produkterna drogs av från lagret. I den färdiga versionen sköts betalningen av Klarna och kunden får en bekräftelse per e-post.',
    'Tuotteet': 'Produkter', 'Lähetys samana päivänä': 'Skickas samma dag', 'Kuvaus': 'Beskrivning', 'Muokkaa koria': 'Ändra varukorgen',
  };
  const T = s => LANG === 'sv' ? (SV[s] || s) : LANG === 'en' ? (EN[s] || s) : s;
  const L = p => LANG === 'en' ? enOf(p.fi) : (LANG === 'sv' && p.sv) ? p.sv : p.fi;
  const eur = n => n.toLocaleString('fi-FI', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const IC = {
    cart: '<path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', ret: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    truck: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    store: '<path d="M3 9l1-5h16l1 5"/><path d="M5 9v11h14V9"/><path d="M3 9h18"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  };
  const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
  const byId = Object.fromEntries(D.all.map(p => [String(p.id), p]));
  const bySlug = Object.fromEntries(D.all.filter(p => p.slug).map(p => [p.slug, p]));
  const purl = p => `tuote.html?p=${p.slug || p.id}`;
  const img = p => /^https?:/.test(p.img) ? p.img : BASE + p.img;
  const maxQ = p => p.live ? p.stock : p.single ? 1 : (p.stock || 99);
  const toast = msg => { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400); };

  /* ---------- Ostoskori ---------- */
  const KEY = 'ig_cart';
  let cart = (() => { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(l => byId[l.id] && maxQ(byId[l.id]) > 0).map(l => ({ ...l, q: Math.min(l.q, maxQ(byId[l.id])) })); } catch { return []; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} render(); };
  const count = () => cart.reduce((a, l) => a + l.q, 0);
  const subtotal = () => cart.reduce((a, l) => a + byId[l.id].price * l.q, 0);
  const add = (id, q = 1) => {
    id = String(id); const p = byId[id]; const l = cart.find(x => x.id === id);
    if (l) { if (l.q >= maxQ(p)) { toast(T('Ostoskorissa on jo kaikki varastossa olevat.')); openCart(); return; } l.q = Math.min(maxQ(p), l.q + q); }
    else cart.push({ id, q: Math.min(maxQ(p), q) });
    save(); toast(T('Lisätty ostoskoriin')); bump(); openCart();
  };
  const setQ = (id, q) => { const l = cart.find(x => x.id === id); if (!l) return; l.q = Math.max(0, Math.min(maxQ(byId[id]), q)); cart = cart.filter(x => x.q > 0); save(); };
  const bump = () => $$('.cart-btn').forEach(b => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });

  const drawer = document.createElement('div');
  drawer.className = 'cartd'; drawer.id = 'cartd'; drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `<div class="cartd__bg" data-cart-close></div><aside class="cartd__panel" role="dialog" aria-modal="true" aria-label="${T('Ostoskori')}">
    <div class="cartd__head"><h2>${T('Ostoskori')} <span data-cart-n></span></h2><button class="icon-btn" data-cart-close aria-label="${T('Sulje')}">${ic('x')}</button></div>
    <div class="cartd__body" data-cart-lines></div><div class="cartd__foot" data-cart-foot></div></aside>`;
  document.body.append(drawer);
  let lastFocus = null;
  function openCart() { lastFocus = document.activeElement; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; setTimeout(() => $('.cartd__head .icon-btn', drawer).focus(), 50); }
  function closeCart() { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-cart-open]'); if (o) { e.preventDefault(); openCart(); return; }
    if (e.target.closest('[data-cart-close]')) { closeCart(); return; }
    const a = e.target.closest('[data-add]'); if (a) { e.preventDefault(); add(a.dataset.add, +(a.dataset.q || 1)); return; }
    const q = e.target.closest('[data-q]'); if (q) { const l = cart.find(x => x.id === q.dataset.id); l && setQ(q.dataset.id, l.q + +q.dataset.q); return; }
    const r = e.target.closest('[data-rm]'); if (r) setQ(r.dataset.rm, 0);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeCart(); });

  const lineHTML = (l, ctl = true) => {
    const p = byId[l.id], x = L(p);
    return `<div class="cline"><a class="cline__img" href="${purl(p)}"><img src="${img(p)}" alt="" width="64" height="64"></a>
      <div class="cline__txt"><a href="${purl(p)}">${esc(x.n)}</a>${x.c ? `<small>${esc(x.c)}</small>` : ''}
      ${ctl ? `<div class="qty"><button data-q="-1" data-id="${l.id}" aria-label="${T('Vähennä')}">${ic('minus')}</button><span>${l.q}</span><button data-q="1" data-id="${l.id}" aria-label="${T('Lisää')}" ${l.q >= maxQ(p) ? 'disabled' : ''}>${ic('plus')}</button></div>` : `<small>${T('Määrä')}: ${l.q}</small>`}</div>
      <div class="cline__p"><b>${eur(p.price * l.q)}</b>${ctl ? `<button class="cline__rm" data-rm="${l.id}">${T('Poista')}</button>` : ''}</div></div>`;
  };
  function render() {
    const n = count();
    $$('.cart-count').forEach(b => { b.textContent = n; b.hidden = !n; });
    $('[data-cart-n]', drawer).textContent = n ? `(${n})` : '';
    $('[data-cart-lines]', drawer).innerHTML = cart.length ? cart.map(l => lineHTML(l)).join('')
      : `<div class="cempty">${ic('cart')}<p>${T('Ostoskorisi on tyhjä.')}</p><a class="btn" href="kauppa.html">${T('Selaa tuotteita')}</a></div>`;
    $('[data-cart-foot]', drawer).innerHTML = cart.length ? `<div class="sumrow"><span>${T('Välisumma')}</span><b>${eur(subtotal())}</b></div>
      <p class="vat">${T('sis. ALV 25,5 %')}</p><a class="btn btn--lg" href="kassa.html">${ic('lock')} ${T('Kassalle')}</a>
      <button class="btn btn--ghost-dark" data-cart-close>${T('Jatka ostoksia')}</button>` : '';
    if (view === 'checkout') renderCheckout();
  }

  /* ---------- Tuotekortti ---------- */
  const card = p => {
    const x = L(p), sale = p.reg > p.price;
    return `<article class="prod">
      <a class="prod__img" href="${purl(p)}"><img src="${img(p)}" alt="${esc(x.n)}" loading="lazy" width="480" height="480">
        ${x.c ? `<span class="prod__cond">${esc(x.c)}</span>` : ''}${sale ? `<span class="prod__sale">−${Math.round((1 - p.price / p.reg) * 100)} %</span>` : ''}</a>
      <h3><a href="${purl(p)}">${esc(x.n)}</a></h3>
      <div class="prod__foot"><div><b>${eur(p.price)}</b>${sale ? `<s>${eur(p.reg)}</s>` : ''}</div>
        <button class="prod__add" data-add="${p.id}" aria-label="${T('Lisää koriin')}: ${esc(x.n)}">${ic('cart')}<span>${T('Lisää koriin')}</span></button></div>
    </article>`;
  };
  const date = D.date ? (() => { const [y, m, d] = D.date.split('-'); return `${+d}.${+m}.${y}`; })() : '';
  const catName = slug => { for (const t of D.cats) { if (t.slug === slug) return cn(t); const s = t.sub.find(s => s.slug === slug); if (s) return cn(s); } return ''; };

  /* ---------- Tuotelistaus ---------- */
  const app = $('#shop-app'); const view = app ? app.dataset.view : '';
  if (view === 'list') {
    const qs = new URLSearchParams(location.search);
    const st = { c: qs.get('c') || '', q: qs.get('q') || '', cond: new Set(), sort: 'new' };
    const inCat = (p, c) => !c || p.top === c || p.cat === c;
    const conds = [...new Set(D.items.map(p => L(p).c).filter(Boolean))];
    const cnt = c => D.items.filter(p => inCat(p, c)).length;
    app.innerHTML = `<div class="shopx">
      <aside class="shopx__side">
        <div class="gsearch shopx__search">${ic('search')}<label class="sr" for="shop-q">${T('Hae tuotteita')}</label><input class="input" id="shop-q" type="search" placeholder="${T('Hae tuotteita')}…" value="${esc(st.q)}" autocomplete="off"></div>
        <div class="shopx__group"><h3>${T('Kategoriat')}</h3><nav class="catnav">
          <button data-c="">${T('Kaikki tuotteet')}<span>${D.items.length}</span></button>
          ${D.cats.filter(t => cnt(t.slug)).map(t => `<button data-c="${t.slug}" class="top">${cn(t)}<span>${cnt(t.slug)}</span></button>${t.sub.filter(s => cnt(s.slug)).map(s => `<button data-c="${s.slug}" class="sub">${cn(s)}<span>${cnt(s.slug)}</span></button>`).join('')}`).join('')}
        </nav></div>
        <div class="shopx__group"><h3>${T('Kunto')}</h3><div class="condf">${conds.map(c => `<label class="check"><input type="checkbox" value="${esc(c)}"> ${esc(c)}</label>`).join('')}</div></div>
      </aside>
      <div class="shopx__main">
        <div class="shopx__bar"><div><h2 data-title></h2><span data-n></span></div>
          <label class="shopx__sort"><span>${T('Järjestä')}</span><select class="select" id="shop-sort"><option value="new">${T('Uusimmat')}</option><option value="asc">${T('Halvin ensin')}</option><option value="desc">${T('Kallein ensin')}</option><option value="name">${T('Nimi A–Ö')}</option></select></label></div>
        <div class="prods prods--shop" data-grid></div>
        ${D.live ? '' : `<p class="prods__note">${T('Demo: tuotteet ja hinnat haettu iglobalshop.fi:stä')} ${date}.</p>`}
      </div></div>`;
    const grid = $('[data-grid]', app);
    const draw = () => {
      const q = st.q.trim().toLowerCase();
      let list = D.items.filter(p => inCat(p, st.c) && (!st.cond.size || st.cond.has(L(p).c)) && (!q || (L(p).n + ' ' + catName(p.cat)).toLowerCase().includes(q)));
      list = list.sort({ new: (a, b) => a.ord - b.ord, asc: (a, b) => a.price - b.price, desc: (a, b) => b.price - a.price, name: (a, b) => L(a).n.localeCompare(L(b).n, LANG) }[st.sort]);
      $('[data-title]', app).textContent = st.c ? catName(st.c) : T('Kaikki tuotteet');
      $('[data-n]', app).textContent = `${list.length} ${list.length === 1 ? T('tuote') : T('tuotetta')}`;
      $$('.catnav button', app).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st.c));
      grid.innerHTML = list.length ? list.map(card).join('') : `<div class="cempty">${ic('search')}<p>${T('Ei hakutuloksia.')}</p><button class="btn btn--ghost-dark" data-reset>${T('Tyhjennä suodattimet')}</button></div>`;
      const u = new URL(location.href); st.c ? u.searchParams.set('c', st.c) : u.searchParams.delete('c'); st.q ? u.searchParams.set('q', st.q) : u.searchParams.delete('q');
      history.replaceState(null, '', u);
    };
    app.addEventListener('click', e => {
      const b = e.target.closest('.catnav button'); if (b) { st.c = b.dataset.c; draw(); if (innerWidth < 900) $('.shopx__main', app).scrollIntoView({ behavior: 'smooth' }); }
      if (e.target.closest('[data-reset]')) { st.c = ''; st.q = ''; st.cond.clear(); $('#shop-q').value = ''; $$('.condf input', app).forEach(i => i.checked = false); draw(); }
    });
    $('#shop-q').addEventListener('input', e => { st.q = e.target.value; draw(); });
    $('#shop-sort').addEventListener('change', e => { st.sort = e.target.value; draw(); });
    $$('.condf input', app).forEach(i => i.addEventListener('change', () => { i.checked ? st.cond.add(i.value) : st.cond.delete(i.value); draw(); }));
    draw();
  }

  /* ---------- Lähtölaskenta: klo 14 mennessä tilatut lähtevät samana päivänä ---------- */
  const shipLeft = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    if (['Sat', 'Sun'].includes(p.weekday)) return null;
    const left = 14 * 60 - (+p.hour * 60 + +p.minute); return left > 0 ? left : null;
  };

  /* ---------- Tuotesivu ---------- */
  if (view === 'product') {
    const pid = new URLSearchParams(location.search).get('p'); const p = bySlug[pid] || byId[pid];
    if (!p) app.innerHTML = `<div class="cempty">${ic('search')}<p>${T('Tuotetta ei löytynyt.')}</p><a class="btn" href="kauppa.html">${T('Takaisin kauppaan')}</a></div>`;
    else {
      const x = L(p), sale = p.reg > p.price, top = D.cats.find(t => t.slug === p.top);
      document.title = `${x.n} | iGlobal Shop`;
      const left = shipLeft();
      const specs = x.a.filter(([k]) => !/^(Kuntoluokka|Konditionsklass)$/.test(k));
      const rel = D.items.filter(o => o.id !== p.id && (o.cat === p.cat || o.top === p.top)).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 4);
      app.innerHTML = `<nav class="crumbs crumbs--dark" aria-label="Breadcrumb"><a href="index.html">${T('Etusivu')}</a><span>/</span><a href="kauppa.html">${T('Verkkokauppa')}</a><span>/</span><a href="kauppa.html?c=${p.top}">${top ? cn(top) : ''}</a>${p.cat ? `<span>/</span><a href="kauppa.html?c=${p.cat}">${catName(p.cat)}</a>` : ''}</nav>
      <div class="pdp">
        <div class="pdp__gal"><div class="pdp__zoom"><img src="${img(p)}" alt="${esc(x.n)}" width="640" height="640"></div>${x.c ? `<span class="prod__cond">${esc(x.c)}</span>` : ''}</div>
        <div class="pdp__info">
          <h1>${esc(x.n)}</h1>
          <div class="pdp__price"><b>${eur(p.price)}</b>${sale ? `<s>${eur(p.reg)}</s><span class="pdp__save">${T('Säästät')} ${eur(p.reg - p.price)}</span>` : ''}</div>
          <p class="vat">${T('sis. ALV 25,5 %')}</p>
          ${maxQ(p) > 0 ? `<p class="pdp__stock"><i></i>${p.stock === 1 ? T('Vain 1 kpl jäljellä') : T('Varastossa')}</p>
          <div class="pdp__buy"><button class="btn btn--lg" data-add="${p.id}">${ic('cart')} ${T('Lisää koriin')}</button></div>` : `<p class="pdp__stock pdp__stock--out"><i></i>${T('Loppuunmyyty')}</p>`}
          <p class="pdp__ship">${ic('clock')} <span>${left ? `${T('Tilaa')} <b>${Math.floor(left / 60)} h ${left % 60} min</b> ${T('kuluessa – lähtee tänään')}` : T('Klo 14 mennessä tilatut lähtevät samana päivänä')}</span></p>
          ${x.s.length ? `<ul class="pdp__bul">${x.s.map(s => `<li>${ic('check')}<span>${esc(s)}</span></li>`).join('')}</ul>` : ''}
          <div class="pdp__perks">
            <div>${ic('shield')}<b>${T('12 kk takuu')}</b></div><div>${ic('ret')}<b>${T('14 päivän palautusoikeus')}</b></div>
            <div>${ic('card')}<b>${T('Maksa Klarnalla')}</b><small>${T('kortti, lasku tai osamaksu')}</small></div><div>${ic('store')}<b>${T('Nouto myymälästä')}</b><small>${T('Isokatu 18, Pietarsaari')}</small></div>
          </div>
        </div>
      </div>
      ${specs.length ? `<div class="specs"><h2>${T('Tekniset tiedot')}</h2><dl>${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>` : ''}
      ${rel.length ? `<div class="rel"><h2>${T('Samankaltaisia tuotteita')}</h2><div class="prods prods--shop">${rel.map(card).join('')}</div></div>` : ''}`;
      const z = $('.pdp__zoom', app), zi = $('img', z);
      z.addEventListener('mousemove', e => { const r = z.getBoundingClientRect(); zi.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; z.classList.add('on'); });
      z.addEventListener('mouseleave', () => z.classList.remove('on'));
    }
  }

  /* ---------- Kassa ---------- */
  const SHIP = [
    { k: 'nouto', n: 'Nouto myymälästä', d: 'Ilmoitamme, kun tilaus on noudettavissa.', p: 0, icon: 'store' },
    { k: 'posti', n: 'Posti – Smart XXS / noutopiste', d: '1–3 arkipäivää', p: 5.2, icon: 'truck' },
    { k: 'posti-koti', n: 'Posti – kotiinkuljetus', d: '1–3 arkipäivää', p: 15, icon: 'truck' },
    { k: 'mh', n: 'Matkahuolto – noutopiste', d: '1–3 arkipäivää', p: 7.95, icon: 'truck' },
    { k: 'mh-koti', n: 'Matkahuolto – kotiinkuljetus', d: '1–3 arkipäivää', p: 14.95, icon: 'truck' },
  ];
  const PAY = [{ k: 'kortti', n: 'Kortti', d: 'Visa, Mastercard' }, { k: 'lasku', n: 'Lasku', d: 'Maksa 14 päivän kuluessa' }, { k: 'osamaksu', n: 'Osamaksu', d: 'Jaa maksu osiin' }];
  const co = { ship: 'nouto', pay: 'kortti', done: null };
  const fld = (id, label, attrs = '', full = '') => `<div class="field${full}"><label for="k-${id}">${T(label)} <span class="req">*</span></label><input class="input" id="k-${id}" name="${id}" ${attrs} required><span class="err">${T('Tarkista tämä kenttä.')}</span></div>`;
  const summary = () => {
    const s = SHIP.find(x => x.k === co.ship), tot = subtotal() + s.p;
    return `<div class="cosum__lines">${cart.map(l => lineHTML(l, false)).join('')}</div>
      <div class="sumrow"><span>${T('Välisumma')}</span><span>${eur(subtotal())}</span></div>
      <div class="sumrow"><span>${T('Toimitus')}</span><span>${s.p ? eur(s.p) : T('Ilmainen')}</span></div>
      <div class="sumrow sumrow--tot"><span>${T('Yhteensä')}</span><b>${eur(tot)}</b></div>
      <p class="vat">${T('sis. ALV 25,5 %')}: ${eur(Math.round(tot * 0.255 / 1.255 * 100) / 100)}</p>`;
  };
  function renderCheckout() {
    if (co.done) return;
    if (!cart.length) { app.innerHTML = `<div class="cempty cempty--lg">${ic('cart')}<h2>${T('Ostoskorisi on tyhjä.')}</h2><a class="btn btn--lg" href="kauppa.html">${T('Selaa tuotteita')} ${ic('arrow')}</a></div>`; return; }
    if ($('#coform', app)) { $('.cosum__body', app).innerHTML = summary(); return; }
    app.innerHTML = `<form class="co" id="coform" novalidate>
      <div class="co__main">
        <section class="co__step"><h2><span>1</span>${T('Yhteystiedot')}</h2><div class="form-grid">
          ${fld('etunimi', 'Etunimi', 'autocomplete="given-name"')}${fld('sukunimi', 'Sukunimi', 'autocomplete="family-name"')}
          ${fld('email', 'Sähköposti', 'type="email" autocomplete="email"')}${fld('puhelin', 'Puhelin', 'type="tel" autocomplete="tel" pattern="\\+?[\\d\\s\\-]{6,}"')}</div></section>
        <section class="co__step"><h2><span>2</span>${T('Toimitustapa')}</h2>
          <div class="opts">${SHIP.map(s => `<label class="opt"><input type="radio" name="ship" value="${s.k}" ${s.k === co.ship ? 'checked' : ''}>${ic(s.icon)}<span><b>${T(s.n)}</b><small>${T(s.d)}</small></span><em>${s.p ? eur(s.p) : T('Ilmainen')}</em></label>`).join('')}</div>
          <div class="form-grid co__addr" ${co.ship === 'nouto' ? 'hidden' : ''}>${fld('osoite', 'Osoite', 'autocomplete="street-address"', ' full')}${fld('postinumero', 'Postinumero', 'inputmode="numeric" pattern="[0-9]{5}" autocomplete="postal-code"')}${fld('kaupunki', 'Postitoimipaikka', 'autocomplete="address-level2"')}</div></section>
        <section class="co__step"><h2><span>3</span>${T('Maksutapa')}</h2>
          <div class="klarna"><div class="klarna__head"><span class="klarna__logo">Klarna.</span>${ic('lock')}</div>
            <div class="opts opts--pay">${PAY.map(s => `<label class="opt"><input type="radio" name="pay" value="${s.k}" ${s.k === co.pay ? 'checked' : ''}><span><b>${T(s.n)}</b><small>${T(s.d)}</small></span></label>`).join('')}</div>
            <p class="klarna__demo">${T('Esittely: tähän avautuu Klarna Checkout, kun maksu kytketään käyttöön. Mitään ei veloiteta.')}</p></div>
          <div class="field full" style="margin-top:18px"><label for="k-viesti">${T('Lisätietoja tilaukseen (valinnainen)')}</label><textarea class="textarea" id="k-viesti" rows="3"></textarea></div>
          <label class="check" style="margin-top:16px"><input type="checkbox" id="k-ehdot" required> <span>${T('Hyväksyn')} <a class="red" href="https://www.iglobalshop.fi/osto-toimitusehdot/" target="_blank" rel="noopener">${T('osto- ja toimitusehdot')}</a>.</span></label>
        </section>
      </div>
      <aside class="cosum"><div class="cosum__in"><h2>${T('Tilauksesi')}</h2><div class="cosum__body">${summary()}</div>
        <button class="btn btn--lg co__go" type="submit">${ic('lock')} ${T('Tee tilaus')}</button>
        <button class="btn btn--ghost-dark co__edit" type="button" data-cart-open>${T('Muokkaa koria')}</button></div></aside>
    </form>`;
    const f = $('#coform', app);
    f.addEventListener('change', e => {
      if (e.target.name === 'ship') { co.ship = e.target.value; const a = $('.co__addr', f); a.hidden = co.ship === 'nouto'; $$('input', a).forEach(i => i.required = !a.hidden); $('.cosum__body', f).innerHTML = summary(); }
      if (e.target.name === 'pay') co.pay = e.target.value;
    });
    $$('.co__addr input', f).forEach(i => i.required = co.ship !== 'nouto');
    f.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));
    f.addEventListener('submit', async e => {
      e.preventDefault(); let first = null;
      $$('.field input[required]', f).forEach(i => { const ok = i.checkValidity() && i.value.trim(); i.closest('.field').classList.toggle('invalid', !ok); if (!ok && !first) first = i; });
      const terms = $('#k-ehdot', f); terms.closest('.check').classList.toggle('invalid', !terms.checked); if (!terms.checked && !first) first = terms;
      if (first) { first.focus(); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const s = SHIP.find(x => x.k === co.ship), pay = PAY.find(x => x.k === co.pay), lines = cart.slice();
      let tot = subtotal() + s.p, no = 'DEMO-' + Math.floor(100000 + Math.random() * 900000);
      if (D.live) {
        const btn = $('.co__go', f); btn.disabled = true; $('.co__err', f)?.remove();
        const v = id => $('#k-' + id).value.trim();
        try {
          const r = await fetch(IG_SB.url + '/rest/v1/rpc/place_order', { method: 'POST', headers: { apikey: IG_SB.key, 'Content-Type': 'application/json' },
            body: JSON.stringify({ p_items: cart.map(l => ({ id: l.id, qty: l.q })), p_shipping: co.ship, p_payment: co.pay, p_notes: $('#k-viesti').value,
              p_customer: { name: v('etunimi') + ' ' + v('sukunimi'), email: v('email'), phone: v('puhelin'), street: co.ship === 'nouto' ? '' : v('osoite'), zip: co.ship === 'nouto' ? '' : v('postinumero'), city: co.ship === 'nouto' ? '' : v('kaupunki') } }) });
          const j = await r.json();
          if (!r.ok) throw new Error(j.message || r.status);
          no = j.order_number; tot = +j.total;
          // Sähköposti-ilmoitus (kauppa + asiakas kun domain on vahvistettu); ei estä tilausta, jos epäonnistuu.
          fetch(IG_SB.url + '/functions/v1/send-mail', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
            body: JSON.stringify({ type: 'order', order_number: no, email: v('email'), lang: LANG }) }).catch(() => {});
        } catch (err) {
          btn.disabled = false;
          const m = String(err.message || err), out = m.startsWith('OUT_OF_STOCK:') ? `${T('Tuote on juuri myyty loppuun')}: ${m.slice(13)}` : m === 'NOT_AVAILABLE' ? T('Tuote ei ole enää saatavilla.') : m === 'RATE_LIMIT' ? T('Liian monta tilausta lyhyessä ajassa. Yritä hetken kuluttua uudelleen.') : T('Tilausta ei voitu tallentaa. Yritä uudelleen.');
          btn.insertAdjacentHTML('beforebegin', `<p class="co__err">${esc(out)}</p>`); return;
        }
      }
      co.done = true;
      app.innerHTML = `<div class="done">
        <div class="done__ic">${ic('check')}</div><h2>${T('Kiitos tilauksestasi')}, ${esc($('#k-etunimi').value.trim())}!</h2>
        <p class="done__no">${T('Tilausnumero')}: <b>${no}</b></p>
        <div class="done__demo">${D.live ? `<b>${T('Tilaus tallentui kauppaan – maksua ei veloitettu (demo).')}</b><br>${T('Tilaus näkyy hallintapaneelissa ja tuotteet vähennettiin varastosta. Valmiissa versiossa maksu hoidetaan Klarnalla ja asiakas saa vahvistuksen sähköpostiin.')}` : `<b>${T('Tämä oli esittely – tilausta ei lähetetty eikä maksua veloitettu.')}</b><br>${T('Valmiissa versiossa tilaus tallentuu kauppaan, asiakas saa vahvistuksen sähköpostiin ja maksu hoidetaan Klarnalla.')}`}</div>
        <div class="done__sum"><div class="cosum__lines">${lines.map(l => lineHTML(l, false)).join('')}</div>
          <div class="sumrow"><span>${T('Toimitus:')} ${T(s.n)}</span><span>${s.p ? eur(s.p) : T('Ilmainen')}</span></div>
          <div class="sumrow"><span>${T('Maksu:')} Klarna – ${T(pay.n)}</span><span></span></div>
          <div class="sumrow sumrow--tot"><span>${T('Yhteensä')}</span><b>${eur(tot)}</b></div>
          <p class="vat">${T('Vahvistus lähetettäisiin osoitteeseen')} ${esc($('#k-email').value.trim())}</p></div>
        <a class="btn btn--lg" href="kauppa.html">${T('Jatka ostoksia')} ${ic('arrow')}</a></div>`;
      cart = []; save(); scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  if (app) $$('a.lang').forEach(a => { a.href = a.getAttribute('href').split('?')[0] + location.search; });
  if (view === 'checkout') { document.title = `${T('Kassa')} | iGlobal Shop`; }
  /* Etusivun nosto: uusimmat puhelimet suoraan tietokannasta */
  const home = $('#kauppa .prods');
  if (home && D.live) { const ph = D.items.filter(p => p.top === 'puhelimet').slice(0, 8); if (ph.length) home.innerHTML = ph.map(card).join(''); }
  render();
})();
