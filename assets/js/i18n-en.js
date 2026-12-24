/* Englanninkieliset tuotetiedot (kauppa + hallintapaneeli). Tietokannan name_en / description_en ohittaa nämä;
   jos ne puuttuvat, teksti käännetään automaattisesti suomesta. Uudet sanat lisätään tähän. */
window.IG_EN = (() => {
  // Fraasit ensin (pisin ensin), sitten yksittäiset sanat
  const PHRASES = {
    'kolmoiskamera (ultralaaja- ja laajakulma, tele)': 'triple camera (ultra-wide, wide, telephoto)', 'kolmoiskamera (laaja-, tele-, ultralaajakulma)': 'triple camera (wide, telephoto, ultra-wide)',
    'kaksoiskamera (laaja- ja ultralaajakulma)': 'dual camera (wide and ultra-wide)', 'kolmoiskamerajärjestelmä': 'triple camera system', 'kolmoiskamera': 'triple camera', 'kaksoiskamera': 'dual camera',
    '-videokuvaus': 'video recording', 'ei kuulokeporttia': 'no headphone jack', 'Kasvojen tunnistus': 'Face recognition', 'Sormenjälkilukija': 'Fingerprint reader', '-toimisto-ohjelmisto': 'office software', 'toimisto-ohjelmisto': 'office software',
    'Suojakuori Clear': 'Clear case',
  };
  const WORDS = {
    Mustansininen: 'Deep Blue', Vaaleanpunainen: 'Light Pink', Vaaleansininen: 'Light Blue', Tummansininen: 'Dark Blue', 'Vaaleanvihreä': 'Light Green', 'Tummanvihreä': 'Dark Green', Tummanharmaa: 'Dark Grey', Vaaleanharmaa: 'Light Grey',
    Valkoinen: 'White', Musta: 'Black', Pinkki: 'Pink', Grafiitti: 'Graphite', Kulta: 'Gold', Sininen: 'Blue', Punainen: 'Red', 'Vihreä': 'Green', Violetti: 'Purple', Hopea: 'Silver', Harmaa: 'Grey', Keltainen: 'Yellow', Oranssi: 'Orange', Liila: 'Lilac',
    Ruskea: 'Brown', Beige: 'Beige', Turkoosi: 'Turquoise', Titaani: 'Titanium', 'Läpinäkyvä': 'Transparent', Kirkas: 'Clear', Panssarilasi: 'Screen protector', Suojakuori: 'Case', Latauskaapeli: 'Charging cable', Teholaturi: 'Fast charger', Laturi: 'Charger',
    Pelitietokone: 'Gaming PC', 'Pöytätietokone': 'Desktop computer', Tietokone: 'Computer', Kannettava: 'Laptop', Tabletti: 'Tablet', Puhelin: 'Phone', Kuulokkeet: 'Headphones', 'Näppäimistö': 'Keyboard', Hiiri: 'Mouse', 'Näyttö': 'Display', Akku: 'Battery', Kotelo: 'Case', Ja: 'and', 'Kyllä': 'Yes', Ei: 'No',
  };
  const COND = { Erinomainen: 'Excellent', 'Hyvä': 'Good', Avaamaton: 'Unopened', Uudenveroinen: 'Like new', Uusi: 'New', Kelvollinen: 'Fair' };
  const SPEC = { Malli: 'Model', Muisti: 'Storage', Verkkoyhteydet: 'Connectivity', 'Näyttö': 'Display', Prosessori: 'Processor', Takakamera: 'Rear camera', Etukamera: 'Front camera', Liittimet: 'Connectors', Tunnistin: 'Biometrics', Bluetooth: 'Bluetooth', 'Langaton lataus': 'Wireless charging', 'SIM-kortti': 'SIM card', Akku: 'Battery', Ram: 'RAM', Tallennustila: 'Storage', 'Näytönohjain': 'Graphics card', Kotelo: 'Case', Teho: 'Power', 'Liitäntä': 'Connector', 'Käyttöjärjestelmä': 'Operating system', 'Väri': 'Colour', Valmistaja: 'Manufacturer', Paino: 'Weight', Koko: 'Size', Pituus: 'Length', 'Näppäimistö': 'Keyboard' };
  const LINES = {
    'Latauskaapeli ja SIM-korttipaikan avaaja sisältyy jokaiseen ostoon.': 'A charging cable and SIM tray tool are included with every purchase.', 'Kaikkien puhelimien akuilla on erittäin hyvä, vähintään 80%, kapasiteetti.': 'All phone batteries have very good capacity, at least 80%.',
    'iGlobal tarjoaa maksuttoman 12 kuukauden takuun puhelimien, tietokoneiden ja tablettien ostoissa.': 'iGlobal offers a free 12-month warranty on phones, computers and tablets.', 'iGlobal tarjoaa maksuttoman 12 kuukauden takuun kaikkiin tietokoneisiin.': 'iGlobal offers a free 12-month warranty on all computers.',
    '1-3 arkipäivän toimitus lähimmälle noutopisteellesi.': '1–3 working day delivery to your nearest pickup point.', '1-3 arkipäivän toimitus lähimmälle noutopisteeseen.': '1–3 working day delivery to your nearest pickup point.',
    'Sinulla on aina 14 päivän ilmainen vaihto- ja palautusoikeus puhelimeesi.': 'You always have a free 14-day exchange and return right on your purchase.', 'Kaikissa tietokoneissa akku on erittäin hyvä (akkutakuu 3kk)': 'All laptop batteries are in very good condition (3-month battery warranty)',
    'Kaikissa tietokoneissa on Windows-lisenssi.': 'All computers come with a Windows licence.', 'Laitteeseen kuuluu laturi/virtajohto.': 'A charger/power cable is included.', 'Sähköinen lisenssi ja latauslinkki .': 'Digital licence and download link.',
    'Kirkas 3D Premium': 'Clear 3D Premium', 'Asennus ilman ilmakuplia': 'Bubble-free installation', 'Heijastamaton pinnoite': 'Anti-glare coating', 'Erittäin kova lasi – 9H': 'Very hard glass – 9H',
    'Suojaa puhelinta, ei heikennä käytettävyyttä.': 'Protects the phone without affecting usability.', 'Suojaa tabletin, ei heikennä käytettävyyttä.': 'Protects the tablet without affecting usability.',
    'Kuoret ovat kevyitä, kestäviä ja mukavia': 'The cases are light, durable and comfortable', 'Läpinäkyvä ja vahvistettu suoja puhelimeesi.': 'Transparent, reinforced protection for your phone.', 'Pitää iPhonen uudenveroisena': 'Keeps your iPhone like new', 'Suoja eivät vaikuta langattomaan lataukseen': 'The case does not affect wireless charging',
  };
  const RX = Object.entries(WORDS).map(([k, v]) => [new RegExp('(^|[^\\p{L}])' + k + '(?![\\p{L}])', 'gu'), '$1' + v]);
  const text = t => { let s = t || ''; for (const [k, v] of Object.entries(PHRASES)) s = s.split(k).join(v); return RX.reduce((a, [r, v]) => a.replace(r, v), s); };
  const clean = s => s.replace(/[\u200b\u00a0]/g, ' ').trim();
  return { text, cond: c => COND[c] || c, spec: k => SPEC[k] || k, line: l => LINES[clean(l)] || text(l) };
})();
