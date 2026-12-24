/* iGlobal Admin – yksinkertainen hallintapaneeli (Supabase).
   Näkymät: Tuotteet, Kategoriat & merkit, Varasto, Tilaukset. Kielet: suomi / ruotsi. */
(() => {
  const SB_URL = 'https://owymajwaojfxtewmqstb.supabase.co';
  const SB_KEY = 'sb_publishable_xL3Bf4JlOhQWNULqzzpPGw_qnOQZlXN'; // julkinen avain – oikeudet rajataan RLS:llä
  const BUCKET = 'product-images';
  const sb = supabase.createClient(SB_URL, SB_KEY);

  /* ---------- Kieli ---------- */
  const SV = {
    'Kirjaudu sisään': 'Logga in', 'Sähköposti': 'E-post', 'Salasana': 'Lösenord', 'Kirjaudu': 'Logga in', 'Hallintapaneeli': 'Administrationspanel',
    'Väärä sähköposti tai salasana.': 'Fel e-post eller lösenord.', 'Kirjaudu ulos': 'Logga ut', 'Ei käyttöoikeutta': 'Ingen behörighet',
    'Tililläsi ei ole oikeuksia hallintapaneeliin. Pyydä omistajaa lisäämään sinut.': 'Ditt konto har inte behörighet till panelen. Be ägaren lägga till dig.',
    'Tuotteet': 'Produkter', 'Kategoriat & merkit': 'Kategorier & märken', 'Varasto': 'Lager', 'Tilaukset': 'Beställningar',
    'Uusi tuote': 'Ny produkt', 'Hae tuotteita…': 'Sök produkter…', 'Kaikki kategoriat': 'Alla kategorier', 'Kaikki': 'Alla', 'Näkyvissä': 'Synliga', 'Piilotettu': 'Dold',
    'Nimi': 'Namn', 'Kategoria': 'Kategori', 'Merkki': 'Märke', 'Hinta': 'Pris', 'Tila': 'Status', 'Muokkaa': 'Redigera', 'Poista': 'Ta bort',
    'Ei vielä tuotteita.': 'Inga produkter ännu.', 'Lisää ensimmäinen tuote': 'Lägg till den första produkten', 'Ei hakutuloksia.': 'Inga sökträffar.',
    'Muokkaa tuotetta': 'Redigera produkt', 'Nimi (suomi)': 'Namn (finska)', 'Nimi (ruotsi)': 'Namn (svenska)', 'Osoite (slug)': 'Adress (slug)', 'SKU': 'SKU',
    'Kunto': 'Skick', 'Ei valittu': 'Inte vald', 'Normaalihinta (€)': 'Ordinarie pris (€)', 'Tarjoushinta (€)': 'Kampanjpris (€)', 'ALV %': 'Moms %',
    'Varastossa (kpl)': 'I lager (st)', 'Näkyy verkkokaupassa': 'Synlig i webbutiken', 'Kuvaus (suomi)': 'Beskrivning (finska)', 'Kuvaus (ruotsi)': 'Beskrivning (svenska)',
    'Kuvat': 'Bilder', 'Lisää kuvia': 'Lägg till bilder', 'JPG, PNG tai WebP, enintään 5 Mt.': 'JPG, PNG eller WebP, högst 5 MB.', 'Tallenna': 'Spara', 'Peruuta': 'Avbryt',
    'Tallennettu': 'Sparat', 'Poistettu': 'Borttaget', 'Täytä pakolliset kentät.': 'Fyll i de obligatoriska fälten.', 'Poistetaanko': 'Ta bort',
    'Kategoriat': 'Kategorier', 'Merkit': 'Märken', 'Lisää kategoria': 'Lägg till kategori', 'Lisää merkki': 'Lägg till märke', 'Yläkategoria': 'Huvudkategori',
    'Ei yläkategoriaa': 'Ingen huvudkategori', 'Järjestys': 'Ordning', 'Ei vielä kategorioita.': 'Inga kategorier ännu.', 'Ei vielä merkkejä.': 'Inga märken ännu.',
    'Poistetaanko kategoria? Sen tuotteet ja alakategoriat jäävät ilman yläkategoriaa.': 'Ta bort kategorin? Dess produkter och underkategorier blir utan kategori.',
    'Poistetaanko merkki? Sen tuotteet jäävät ilman merkkiä.': 'Ta bort märket? Dess produkter blir utan märke.',
    'Poistetaanko tuote? Aiemmat tilaukset säilyvät.': 'Ta bort produkten? Tidigare beställningar sparas.',
    'Muokkaa kategoriaa': 'Redigera kategori', 'Muokkaa merkkiä': 'Redigera märke', 'Näkyvä': 'Synlig',
    'Vähissä': 'Få kvar', 'Loppu': 'Slut', 'OK': 'OK', 'Näytä vain vähissä olevat': 'Visa bara de som håller på att ta slut', 'Varastoarvo': 'Lagervärde',
    'tuotetta': 'produkter', 'kpl': 'st', 'Varasto päivitetty': 'Lagret uppdaterat',
    'Tilaus': 'Beställning', 'Päivä': 'Datum', 'Asiakas': 'Kund', 'Toimitus': 'Leverans', 'Summa': 'Summa', 'Puhelin': 'Telefon', 'Osoite': 'Adress',
    'Ei vielä tilauksia.': 'Inga beställningar ännu.', 'Tilaukset näkyvät täällä, kun verkkokauppa on kytketty tietokantaan.': 'Beställningarna syns här när webbutiken kopplats till databasen.',
    'Tuotteet tilauksessa': 'Produkter i beställningen', 'Lisätiedot': 'Meddelande', 'Maksu': 'Betalning', 'Päivitä tila': 'Uppdatera status', 'Yhteensä': 'Totalt',
    'pending': 'Ny', 'paid': 'Betald', 'processing': 'Behandlas', 'shipped': 'Skickad', 'completed': 'Klar', 'cancelled': 'Avbruten',
    'new': 'Ny', 'unopened': 'Oöppnad', 'like_new': 'Som ny', 'excellent': 'Utmärkt', 'good': 'Bra', 'fair': 'Godtagbar',
    'Tekniset tiedot (suomi)': 'Tekniska detaljer (finska)', 'Tekniset tiedot (ruotsi)': 'Tekniska detaljer (svenska)', 'Muisti: 128 GB': 'Muisti: 128 GB', 'Minne: 128 GB': 'Minne: 128 GB',
    'Yksi tieto per rivi, muodossa Nimi: arvo.': 'En uppgift per rad, i formen Namn: värde.',
    'Valitse kaikki': 'Välj alla', 'Valitse': 'Välj', 'valittu': 'valda', 'Arvo': 'Värde', 'Käytä': 'Verkställ', 'Tyhjennä valinta': 'Rensa urval',
    'Aseta varasto': 'Ange lagersaldo', 'Lisää / vähennä varastoa': 'Öka / minska lagret', 'Muuta hintaa': 'Ändra priset', 'Aseta alennus': 'Ange rabatt',
    'Poista alennus': 'Ta bort rabatt', 'Näytä verkkokaupassa': 'Visa i webbutiken', 'Piilota verkkokaupasta': 'Dölj från webbutiken', 'Anna arvo.': 'Ange ett värde.',
    'Arvo ei kelpaa tähän toimintoon.': 'Värdet passar inte för den här åtgärden.', 'tuotetta päivitetty': 'produkter uppdaterade',
    'Muutoshistoria': 'Ändringslogg', 'Kuka muutti mitä ja milloin.': 'Vem ändrade vad och när.', 'Hae nimellä tai käyttäjällä…': 'Sök på namn eller användare…',
    'Ei vielä muutoksia.': 'Inga ändringar ännu.', 'Verkkokauppa (asiakas)': 'Webbutiken (kund)', 'lisäsi': 'lade till', 'poisti': 'tog bort', 'muutti': 'ändrade',
    'Tuote': 'Produkt', 'Tilaus': 'Beställning', 'Näkyvyys': 'Synlighet', 'Logo': 'Logo',
    'Teema': 'Tema', 'Automaattinen': 'Automatiskt', 'Vaalea': 'Ljust', 'Tumma': 'Mörkt',
    'Kaksivaiheinen tunnistus': 'Tvåstegsverifiering', 'Syötä todennussovelluksen 6-numeroinen koodi.': 'Ange den 6-siffriga koden från autentiseringsappen.',
    'Koodi': 'Kod', 'Vahvista': 'Bekräfta', 'Väärä koodi. Yritä uudelleen.': 'Fel kod. Försök igen.',
    'Ota kaksivaiheinen tunnistus käyttöön': 'Aktivera tvåstegsverifiering', 'Hallintapaneeli vaatii kaksivaiheisen tunnistuksen.': 'Panelen kräver tvåstegsverifiering.',
    'Skannaa QR-koodi todennussovelluksella (esim. Google Authenticator tai Microsoft Authenticator) ja syötä sen näyttämä koodi.': 'Skanna QR-koden med en autentiseringsapp (t.ex. Google Authenticator eller Microsoft Authenticator) och ange koden som visas.',
    'Etkö voi skannata? Syötä tämä avain sovellukseen:': 'Kan du inte skanna? Ange den här nyckeln i appen:',
    'Pakollinen': 'Obligatorisk', 'Avaa verkkokauppa': 'Öppna webbutiken', 'Ladataan…': 'Laddar…', 'Kuvan lataus epäonnistui': 'Bilduppladdningen misslyckades',
  };
  const FI = { pending: 'Uusi', paid: 'Maksettu', processing: 'Käsittelyssä', shipped: 'Lähetetty', completed: 'Valmis', cancelled: 'Peruttu',
    new: 'Uusi', unopened: 'Avaamaton', like_new: 'Uudenveroinen', excellent: 'Erinomainen', good: 'Hyvä', fair: 'Kelvollinen' };
  let lang = localStorage.getItem('ig_admin_lang') || 'fi';
  const EN = {"Kirjaudu sisään": "Sign in", "Sähköposti": "Email", "Salasana": "Password", "Kirjaudu": "Sign in", "Hallintapaneeli": "Admin panel", "Väärä sähköposti tai salasana.": "Wrong email or password.", "Kirjaudu ulos": "Sign out", "Ei käyttöoikeutta": "No access", "Tililläsi ei ole oikeuksia hallintapaneeliin. Pyydä omistajaa lisäämään sinut.": "Your account has no access to the admin panel. Ask the owner to add you.", "Tuotteet": "Products", "Kategoriat & merkit": "Categories & brands", "Varasto": "Stock", "Tilaukset": "Orders", "Uusi tuote": "New product", "Hae tuotteita…": "Search products…", "Kaikki kategoriat": "All categories", "Kaikki": "All", "Näkyvissä": "Visible", "Piilotettu": "Hidden", "Nimi": "Name", "Kategoria": "Category", "Merkki": "Brand", "Hinta": "Price", "Tila": "Status", "Muokkaa": "Edit", "Poista": "Delete", "Ei vielä tuotteita.": "No products yet.", "Lisää ensimmäinen tuote": "Add the first product", "Ei hakutuloksia.": "No results.", "Muokkaa tuotetta": "Edit product", "Nimi (suomi)": "Name (Finnish)", "Nimi (ruotsi)": "Name (Swedish)", "Osoite (slug)": "URL (slug)", "SKU": "SKU", "Kunto": "Condition", "Ei valittu": "Not selected", "Normaalihinta (€)": "Regular price (€)", "Tarjoushinta (€)": "Sale price (€)", "ALV %": "VAT %", "Varastossa (kpl)": "In stock (pcs)", "Näkyy verkkokaupassa": "Visible in the online shop", "Kuvaus (suomi)": "Description (Finnish)", "Kuvaus (ruotsi)": "Description (Swedish)", "Kuvat": "Images", "Lisää kuvia": "Add images", "JPG, PNG tai WebP, enintään 5 Mt.": "JPG, PNG or WebP, max 5 MB.", "Tallenna": "Save", "Peruuta": "Cancel", "Tallennettu": "Saved", "Poistettu": "Deleted", "Täytä pakolliset kentät.": "Fill in the required fields.", "Poistetaanko": "Delete", "Kategoriat": "Categories", "Merkit": "Brands", "Lisää kategoria": "Add category", "Lisää merkki": "Add brand", "Yläkategoria": "Parent category", "Ei yläkategoriaa": "No parent category", "Järjestys": "Order", "Ei vielä kategorioita.": "No categories yet.", "Ei vielä merkkejä.": "No brands yet.", "Poistetaanko kategoria? Sen tuotteet ja alakategoriat jäävät ilman yläkategoriaa.": "Delete the category? Its products and subcategories will be left without a category.", "Poistetaanko merkki? Sen tuotteet jäävät ilman merkkiä.": "Delete the brand? Its products will be left without a brand.", "Poistetaanko tuote? Aiemmat tilaukset säilyvät.": "Delete the product? Past orders are kept.", "Muokkaa kategoriaa": "Edit category", "Muokkaa merkkiä": "Edit brand", "Näkyvä": "Visible", "Vähissä": "Low", "Loppu": "Sold out", "OK": "OK", "Näytä vain vähissä olevat": "Show only low stock", "Varastoarvo": "Stock value", "tuotetta": "products", "kpl": "pcs", "Varasto päivitetty": "Stock updated", "Tilaus": "Order", "Päivä": "Date", "Asiakas": "Customer", "Toimitus": "Delivery", "Summa": "Amount", "Puhelin": "Phone", "Osoite": "Address", "Ei vielä tilauksia.": "No orders yet.", "Tilaukset näkyvät täällä, kun verkkokauppa on kytketty tietokantaan.": "Orders appear here once the online shop is connected to the database.", "Tuotteet tilauksessa": "Products in the order", "Lisätiedot": "Notes", "Maksu": "Payment", "Päivitä tila": "Update status", "Yhteensä": "Total", "pending": "New", "paid": "Paid", "processing": "Processing", "shipped": "Shipped", "completed": "Completed", "cancelled": "Cancelled", "new": "New", "unopened": "Unopened", "like_new": "Like new", "excellent": "Excellent", "good": "Good", "fair": "Fair", "Tekniset tiedot (suomi)": "Specifications (Finnish)", "Tekniset tiedot (ruotsi)": "Specifications (Swedish)", "Muisti: 128 GB": "Muisti: 128 GB", "Minne: 128 GB": "Minne: 128 GB", "Yksi tieto per rivi, muodossa Nimi: arvo.": "One item per line, in the form Name: value.", "Valitse kaikki": "Select all", "Valitse": "Select", "valittu": "selected", "Arvo": "Value", "Käytä": "Apply", "Tyhjennä valinta": "Clear selection", "Aseta varasto": "Set stock", "Lisää / vähennä varastoa": "Add / remove stock", "Muuta hintaa": "Change price", "Aseta alennus": "Set discount", "Poista alennus": "Remove discount", "Näytä verkkokaupassa": "Show in the online shop", "Piilota verkkokaupasta": "Hide from the online shop", "Anna arvo.": "Enter a value.", "Arvo ei kelpaa tähän toimintoon.": "The value is not valid for this action.", "tuotetta päivitetty": "products updated", "Muutoshistoria": "Change history", "Kuka muutti mitä ja milloin.": "Who changed what and when.", "Hae nimellä tai käyttäjällä…": "Search by name or user…", "Ei vielä muutoksia.": "No changes yet.", "Verkkokauppa (asiakas)": "Online shop (customer)", "lisäsi": "added", "poisti": "deleted", "muutti": "changed", "Tuote": "Product", "Näkyvyys": "Visibility", "Logo": "Logo", "Teema": "Theme", "Automaattinen": "Automatic", "Vaalea": "Light", "Tumma": "Dark", "Pakollinen": "Required", "Avaa verkkokauppa": "Open the online shop", "Ladataan…": "Loading…", "Kuvan lataus epäonnistui": "Image upload failed", "Kaksivaiheinen tunnistus": "Two-step verification", "Syötä todennussovelluksen 6-numeroinen koodi.": "Enter the 6-digit code from your authenticator app.", "Koodi": "Code", "Vahvista": "Verify", "Väärä koodi. Yritä uudelleen.": "Wrong code. Try again.", "Ota kaksivaiheinen tunnistus käyttöön": "Turn on two-step verification", "Hallintapaneeli vaatii kaksivaiheisen tunnistuksen.": "The admin panel requires two-step verification.", "Skannaa QR-koodi todennussovelluksella (esim. Google Authenticator tai Microsoft Authenticator) ja syötä sen näyttämä koodi.": "Scan the QR code with an authenticator app (e.g. Google Authenticator or Microsoft Authenticator) and enter the code it shows.", "Etkö voi skannata? Syötä tämä avain sovellukseen:": "Can't scan? Enter this key in the app:"};
  Object.assign(SV, { 'Yleiskatsaus': 'Översikt', 'Viestit': 'Meddelanden', 'Myynti tänään': 'Försäljning i dag', 'Myynti tässä kuussa': 'Försäljning denna månad', 'Viime kuussa': 'Förra månaden', 'Avoimet tilaukset': 'Öppna beställningar', 'odottaa käsittelyä': 'väntar på hantering', 'Uudet viestit': 'Nya meddelanden', 'vastaamatta': 'obesvarade', 'tilausta': 'beställningar', 'tilaus': 'beställning', 'Myynti, viimeiset 30 päivää': 'Försäljning, senaste 30 dagarna', 'Perutut tilaukset eivät ole mukana.': 'Avbrutna beställningar räknas inte med.', 'Näytä taulukkona': 'Visa som tabell', 'Viimeisimmät tilaukset': 'Senaste beställningarna', 'Myydyimmät, 30 päivää': 'Mest sålda, 30 dagar', 'Täydennettävä varasto': 'Lager att fylla på', 'Varasto kunnossa.': 'Lagret är i ordning.', 'Ei myyntiä tällä jaksolla.': 'Ingen försäljning under perioden.', 'Näytä kaikki': 'Visa alla', 'Käsittelemättömät': 'Ohanterade', 'Käsitellyt': 'Hanterade', 'Merkitse käsitellyksi': 'Markera som hanterad', 'Palauta käsittelemättömiin': 'Markera som ohanterad', 'Vastaa': 'Svara', 'Sähköposti-ilmoitus ei lähtenyt': 'E-postaviseringen skickades inte', 'Ei viestejä.': 'Inga meddelanden.', 'Yhteydenotot ja huoltopyynnöt verkkosivuilta.': 'Kontakter och servicebegäranden från webbplatsen.' });
  Object.assign(EN, { 'Yleiskatsaus': 'Overview', 'Viestit': 'Messages', 'Myynti tänään': 'Sales today', 'Myynti tässä kuussa': 'Sales this month', 'Viime kuussa': 'Last month', 'Avoimet tilaukset': 'Open orders', 'odottaa käsittelyä': 'waiting to be handled', 'Uudet viestit': 'New messages', 'vastaamatta': 'unanswered', 'tilausta': 'orders', 'tilaus': 'order', 'Myynti, viimeiset 30 päivää': 'Sales, last 30 days', 'Perutut tilaukset eivät ole mukana.': 'Cancelled orders are not included.', 'Näytä taulukkona': 'Show as table', 'Viimeisimmät tilaukset': 'Latest orders', 'Myydyimmät, 30 päivää': 'Best sellers, 30 days', 'Täydennettävä varasto': 'Stock to refill', 'Varasto kunnossa.': 'Stock is fine.', 'Ei myyntiä tällä jaksolla.': 'No sales in this period.', 'Näytä kaikki': 'Show all', 'Käsittelemättömät': 'Unhandled', 'Käsitellyt': 'Handled', 'Merkitse käsitellyksi': 'Mark as handled', 'Palauta käsittelemättömiin': 'Mark as unhandled', 'Vastaa': 'Reply', 'Sähköposti-ilmoitus ei lähtenyt': 'Email notification was not sent', 'Ei viestejä.': 'No messages.', 'Yhteydenotot ja huoltopyynnöt verkkosivuilta.': 'Contact and repair requests from the website.' });
  Object.assign(SV, { 'Kategorian kentät': 'Kategorins fält', 'Muut tiedot (suomi)': 'Övriga uppgifter (finska)', 'Muut tiedot (ruotsi)': 'Övriga uppgifter (svenska)', 'Suomeksi': 'På finska', 'Ruotsiksi': 'På svenska', 'sama kuin suomeksi': 'samma som på finska', 'Valitse kategoria, niin sen omat kentät tulevat näkyviin.': 'Välj en kategori så visas dess egna fält.', 'Tyhjiä kenttiä ei näytetä verkkokaupassa.': 'Tomma fält visas inte i webbutiken.', 'Tuotekentät': 'Produktfält', 'Nämä kentät kysytään, kun kategoriaan lisätään tuote.': 'De här fälten efterfrågas när en produkt läggs till i kategorin.', 'Yläkategoriasta': 'Från huvudkategorin', 'Lisää kenttä': 'Lägg till fält', 'Siirrä ylös': 'Flytta upp', 'Kentän nimen muuttaminen ei muuta jo tallennettuja tuotteita.': 'Att byta namn på ett fält ändrar inte redan sparade produkter.', 'Kentät': 'Fält' });
  Object.assign(EN, { 'Kategorian kentät': 'Category fields', 'Muut tiedot (suomi)': 'Other details (Finnish)', 'Muut tiedot (ruotsi)': 'Other details (Swedish)', 'Suomeksi': 'In Finnish', 'Ruotsiksi': 'In Swedish', 'sama kuin suomeksi': 'same as Finnish', 'Valitse kategoria, niin sen omat kentät tulevat näkyviin.': 'Choose a category to see its own fields.', 'Tyhjiä kenttiä ei näytetä verkkokaupassa.': 'Empty fields are not shown in the shop.', 'Tuotekentät': 'Product fields', 'Nämä kentät kysytään, kun kategoriaan lisätään tuote.': 'These fields are asked for when a product is added to the category.', 'Yläkategoriasta': 'From the parent category', 'Lisää kenttä': 'Add field', 'Siirrä ylös': 'Move up', 'Kentän nimen muuttaminen ei muuta jo tallennettuja tuotteita.': 'Renaming a field does not change products already saved.', 'Kentät': 'Fields' });
  Object.assign(SV, { 'Nimi (englanti)': 'Namn (engelska)', 'Kuvaus (englanti)': 'Beskrivning (engelska)', 'Automaattinen käännös, jos tyhjä': 'Översätts automatiskt om fältet är tomt', 'Nouto myymälästä': 'Hämta i butiken', 'Posti – Smart XXS / noutopiste': 'Posti – Smart XXS / utlämningsställe', 'Posti – kotiinkuljetus': 'Posti – hemleverans', 'Matkahuolto – noutopiste': 'Matkahuolto – utlämningsställe', 'Matkahuolto – kotiinkuljetus': 'Matkahuolto – hemleverans', 'kortti': 'kort', 'lasku': 'faktura', 'osamaksu': 'delbetalning' });
  Object.assign(EN, { 'Nimi (englanti)': 'Name (English)', 'Kuvaus (englanti)': 'Description (English)', 'Automaattinen käännös, jos tyhjä': 'Translated automatically if empty', 'Nouto myymälästä': 'Pick up in store', 'Posti – Smart XXS / noutopiste': 'Posti – Smart XXS / pickup point', 'Posti – kotiinkuljetus': 'Posti – home delivery', 'Matkahuolto – noutopiste': 'Matkahuolto – pickup point', 'Matkahuolto – kotiinkuljetus': 'Matkahuolto – home delivery', 'kortti': 'card', 'lasku': 'invoice', 'osamaksu': 'instalments' });
  const T = s => lang === 'sv' ? (SV[s] || FI[s] || s) : lang === 'en' ? (EN[s] || FI[s] || s) : (FI[s] || s);
  const STATUSES = ['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled'];
  const CONDS = ['new', 'unopened', 'like_new', 'excellent', 'good', 'fair'];

  /* ---------- Apurit ---------- */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eur = n => n == null || n === '' ? '–' : Number(n).toLocaleString('fi-FI', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const date = d => new Date(d).toLocaleString(lang === 'sv' ? 'sv-FI' : lang === 'en' ? 'en-GB' : 'fi-FI', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const slugify = s => s.toLowerCase().replace(/[åä]/g, 'a').replace(/ö/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const num = v => v === '' || v == null ? null : Number(String(v).replace(',', '.'));
  const toast = (m, bad) => { const t = $('.toast'); t.textContent = m; t.classList.toggle('bad', !!bad); t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2800); };
  const fail = e => { console.error(e); toast(e.message || String(e), true); };
  const IC = {
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>', tag: '<path d="M20 12 12 20 3 11V4h7z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    stack: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>', cart: '<path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    home: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-5-5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  };
  const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
  const app = $('#app');

  /* ---------- Tila ---------- */
  const st = { user: null, view: location.hash.slice(1) || 'home', cats: [], brands: [], products: [], orders: [], messages: [], mf: 'new', q: '', fcat: '', fvis: 'all', lowOnly: false, ostat: '', role: 'staff', sel: new Set(), hist: [], hent: '', hq: '' };
  const VIEWS_ALL = [['home', 'Yleiskatsaus', 'home'], ['products', 'Tuotteet', 'box'], ['catalog', 'Kategoriat & merkit', 'tag'], ['stock', 'Varasto', 'stack'], ['orders', 'Tilaukset', 'cart'], ['messages', 'Viestit', 'mail'], ['history', 'Muutoshistoria', 'clock']];
  const views = () => VIEWS_ALL.filter(v => v[0] !== 'history' || st.role === 'owner');
  /* Nimet valitulla kielellä: en = tietokannan name_en tai automaattinen käännös */
  const byLang = o => lang === 'sv' ? o.name_sv || o.name : lang === 'en' ? o.name_en || IG_EN.text(o.name) : o.name;
  const catName = c => c ? byLang(c) : '';
  const pName = byLang;
  const fName = f => lang === 'sv' ? f.sv || f.fi : lang === 'en' ? f.en || IG_EN.spec(f.fi) : f.fi;
  /* Tilausrivin / historian nimi on tallennettu suomeksi → haetaan nykyinen nimi, muuten käännetään */
  const savedName = (name, id) => { const o = st.products.find(p => id ? p.id === id : p.name === name) || (id ? null : st.cats.find(c => c.name === name)); return o && o.name === name ? byLang(o) : lang === 'en' ? IG_EN.text(name) : name; };
  /* Lomakkeiden otsikot ja kentät tulevat asiakkaan kielellä → näytetään paneelin kielellä */
  const FORM = [['Yhteydenotto verkkosivuilta', 'Kontakt via webbplatsen', 'Contact via the website'], ['Huoltolomake – postipalvelu', 'Serviceformulär – posttjänst', 'Service form – mail-in service'], ['Nimi', 'Namn', 'Name'], ['Sähköposti', 'E-post', 'Email'], ['Puhelin', 'Telefon', 'Phone'], ['Viesti', 'Meddelande', 'Message'],
    ['Etu- ja sukunimi', 'För- och efternamn', 'First and last name'], ['Puhelinnumero', 'Telefonnummer', 'Phone number'], ['Osoite (katu, postinumero ja paikkakunta)', 'Adress (gatunamn, postnummer och ort)', 'Address (street, postcode and town)'], ['Puhelimen merkki ja malli', 'Telefonens märke och modell', 'Phone brand and model'], ['Puhelimen väri', 'Telefonens färg', 'Phone colour'], ['Vian kuvaus', 'Felbeskrivning', 'Fault description']];
  const formText = s => (FORM.find(r => r.includes(s)) || [])[{ fi: 0, sv: 1, en: 2 }[lang]] || s || '';
  const imgUrl = path => /^https?:/.test(path) ? path : sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

  async function load(which = ['cats', 'brands', 'products', 'orders', 'messages']) {
    const q = {
      cats: () => sb.from('categories').select('*').order('sort_order').order('name'),
      brands: () => sb.from('brands').select('*').order('name'),
      products: () => sb.from('products').select('*, product_images(id,url,sort_order)').order('created_at', { ascending: false }),
      orders: () => sb.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
      messages: () => sb.from('contact_messages').select('id,created_at,subject,name,email,phone,fields,emailed_at,handled_at').order('created_at', { ascending: false }).limit(500),
    };
    const res = await Promise.all(which.map(k => q[k]()));
    res.forEach((r, i) => { if (r.error) throw r.error; st[which[i]] = r.data; });
    st.products.forEach(p => p.product_images.sort((a, b) => a.sort_order - b.sort_order));
  }

  /* ---------- Kirjautuminen ---------- */
  function loginView(msg = '') {
    app.innerHTML = `<div class="login"><form class="login__card" novalidate>
      <img class="logo-l" src="../assets/img/logo.png" alt="iGlobal Solution" width="160" height="40"><img class="logo-d" src="../assets/img/logo-white.png" alt="iGlobal Solution" width="160" height="40">
      <h1>${T('Hallintapaneeli')}</h1>
      ${msg ? `<p class="login__err">${esc(msg)}</p>` : ''}
      <label class="f"><span>${T('Sähköposti')}</span><input class="in" type="email" name="email" autocomplete="username" required></label>
      <label class="f"><span>${T('Salasana')}</span><input class="in" type="password" name="pw" autocomplete="current-password" required></label>
      <button class="b b--p b--lg" type="submit">${T('Kirjaudu')}</button>
      ${langSwitch()}
    </form></div>`;
    const f = $('form', app);
    f.addEventListener('submit', async e => {
      e.preventDefault(); const btn = $('button[type=submit]', f); btn.disabled = true;
      const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.pw.value });
      btn.disabled = false;
      if (error) loginView(T('Väärä sähköposti tai salasana.'));
    });
    f.email.focus();
  }

  /* ---------- Kaksivaiheinen tunnistus (TOTP) ----------
     Tietokanta hyväksyy muutokset vain aal2-istunnolla (is_staff / is_owner),
     joten paneeli vaatii koodin jokaisella kirjautumisella. */
  const codeForm = (title, intro, extra, msg) => `<div class="login"><form class="login__card" novalidate>
      <img class="logo-l" src="../assets/img/logo.png" alt="iGlobal Solution" width="160" height="40"><img class="logo-d" src="../assets/img/logo-white.png" alt="iGlobal Solution" width="160" height="40">
      <h1>${title}</h1><p>${intro}</p>${extra}
      ${msg ? `<p class="login__err">${esc(msg)}</p>` : ''}
      <label class="f"><span>${T('Koodi')}</span><input class="in mfa__code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
      <button class="b b--p b--lg" type="submit">${T('Vahvista')}</button>
      <button class="b" type="button" data-logout>${T('Kirjaudu ulos')}</button>
    </form></div>`;
  function bindCode(factorId, retry) {
    const f = $('form', app), inp = f.code; inp.focus();
    f.addEventListener('submit', async e => {
      e.preventDefault(); const code = inp.value.replace(/\D/g, '');
      if (code.length !== 6) return inp.focus();
      const btn = $('button[type=submit]', f); btn.disabled = true;
      let error;
      for (let i = 0; i < 4; i++) { // eri IP haasteessa ja vahvistuksessa (esim. mobiiliverkko) → yritetään uudelleen
        ({ error } = await sb.auth.mfa.challengeAndVerify({ factorId, code }));
        if (error?.code !== 'mfa_ip_address_mismatch') break;
      }
      if (error) return retry(error.code === 'mfa_verification_failed' || error.code === 'mfa_ip_address_mismatch' ? T('Väärä koodi. Yritä uudelleen.') : error.message);
      const { data } = await sb.auth.getSession(); onSession(data.session);
    });
  }
  function mfaChallengeView(factorId, msg = '') {
    app.innerHTML = codeForm(T('Kaksivaiheinen tunnistus'), T('Syötä todennussovelluksen 6-numeroinen koodi.'), '', msg);
    bindCode(factorId, m => mfaChallengeView(factorId, m));
  }
  async function mfaEnrollView(enr, msg = '') {
    if (!enr) {
      const { data: fl } = await sb.auth.mfa.listFactors();
      for (const f of (fl?.all || []).filter(f => f.factor_type === 'totp' && f.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: f.id });
      const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'iGlobal Admin', issuer: 'iGlobal Admin' });
      if (error) { fail(error); return loginView(error.message); }
      enr = data;
    }
    const extra = `<img class="mfa__qr" src="${esc(enr.totp.qr_code)}" alt="QR" width="180" height="180">
      <p class="mfa__key">${T('Etkö voi skannata? Syötä tämä avain sovellukseen:')}<br><code>${esc(enr.totp.secret)}</code></p>`;
    app.innerHTML = codeForm(T('Ota kaksivaiheinen tunnistus käyttöön'), `${T('Hallintapaneeli vaatii kaksivaiheisen tunnistuksen.')} ${T('Skannaa QR-koodi todennussovelluksella (esim. Google Authenticator tai Microsoft Authenticator) ja syötä sen näyttämä koodi.')}`, extra, msg);
    bindCode(enr.id, m => mfaEnrollView(enr, m));
  }
  /* Teema: automaattinen → vaalea → tumma (sama asetus kuin verkkosivuilla) */
  const THEMES = { auto: ['Automaattinen', '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>'],
    light: ['Vaalea', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'],
    dark: ['Tumma', '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'] };
  const themePref = () => document.documentElement.getAttribute('data-theme-pref') || 'auto';
  const themeBtn = () => { const [t, i] = THEMES[themePref()]; return `<button type="button" class="theme" data-theme-toggle title="${T('Teema')}: ${T(t)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${i}</svg>${T(t)}</button>`; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-theme-toggle]'); if (!b) return;
    const keys = Object.keys(THEMES), next = keys[(keys.indexOf(themePref()) + 1) % keys.length], root = document.documentElement;
    root.setAttribute('data-theme-pref', next); next === 'auto' ? root.removeAttribute('data-theme') : root.setAttribute('data-theme', next);
    try { next === 'auto' ? localStorage.removeItem('ig_theme') : localStorage.setItem('ig_theme', next); } catch {}
    b.outerHTML = themeBtn();
  });
  const langSwitch = () => `<div class="lang">${[['fi', 'Suomi'], ['sv', 'Svenska'], ['en', 'English']].map(([l, n]) => `<button type="button" data-lang="${l}" aria-pressed="${l === lang}">${n}</button>`).join('')}${themeBtn()}</div>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; lang = b.dataset.lang; localStorage.setItem('ig_admin_lang', lang); document.documentElement.lang = lang; st.user ? shell() : loginView(); });
  document.documentElement.lang = lang;

  async function onSession(session) {
    st.user = session ? session.user : null;
    if (!st.user) return loginView();
    const { data: lvl } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (lvl?.currentLevel !== 'aal2') {
      if (lvl?.nextLevel === 'aal2') {
        const { data: fl } = await sb.auth.mfa.listFactors();
        const tf = (fl?.totp || []).find(f => f.status === 'verified');
        if (tf) return mfaChallengeView(tf.id);
      }
      return mfaEnrollView();
    }
    const { data: ok, error } = await sb.rpc('is_staff');
    if (error || !ok) {
      app.innerHTML = `<div class="login"><div class="login__card"><img class="logo-l" src="../assets/img/logo.png" alt="" width="160" height="40"><img class="logo-d" src="../assets/img/logo-white.png" alt="" width="160" height="40"><h1>${T('Ei käyttöoikeutta')}</h1><p>${T('Tililläsi ei ole oikeuksia hallintapaneeliin. Pyydä omistajaa lisäämään sinut.')}</p><button class="b" data-logout>${T('Kirjaudu ulos')}</button></div></div>`;
      return;
    }
    app.innerHTML = `<div class="boot">${T('Ladataan…')}</div>`;
    const me = await sb.from('staff').select('role').eq('user_id', st.user.id).maybeSingle(); st.role = me.data?.role || 'staff';
    try { await load(); } catch (e) { fail(e); }
    shell();
  }
  let lastUid = null;
  sb.auth.onAuthStateChange((ev, session) => {
    const uid = session?.user?.id || null;
    if (uid === lastUid && ev !== 'INITIAL_SESSION') return;
    lastUid = uid; setTimeout(() => onSession(session), 0);
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-logout]')) sb.auth.signOut(); });

  /* ---------- Runko ---------- */
  function shell() {
    if (!views().some(v => v[0] === st.view)) st.view = 'home';
    app.innerHTML = `<div class="adm">
      <aside class="side">
        <a class="side__logo" href="#home"><img src="../assets/img/logo-white.png" alt="iGlobal Solution" width="150" height="38"><span>Admin</span></a>
        <nav class="side__nav">${navHTML()}</nav>
        <div class="side__foot">
          <a class="side__shop" href="../${lang === 'fi' ? '' : lang + '/'}kauppa.html" target="_blank" rel="noopener">${ic('ext')} ${T('Avaa verkkokauppa')}</a>
          ${langSwitch()}
          <div class="side__user"><span title="${esc(st.user.email)}">${esc(st.user.email)}</span><button class="ib" data-logout aria-label="${T('Kirjaudu ulos')}" title="${T('Kirjaudu ulos')}">${ic('out')}</button></div>
        </div>
      </aside>
      <main class="main" id="main"></main>
    </div>`;
    ({ home: homeView, messages: messagesView, products: productsView, catalog: catalogView, stock: stockView, orders: ordersView, history: historyView })[st.view]();
  }
  function navHTML() {
    const nOpen = st.orders.filter(o => ['pending', 'paid', 'processing'].includes(o.status)).length;
    const nMsg = st.messages.filter(x => !x.handled_at).length;
    const nLow = st.products.filter(p => p.is_active && p.stock === 0).length;
    return views().map(([k, t, i]) => `<a href="#${k}" aria-current="${st.view === k ? 'page' : 'false'}">${ic(i)}<span>${T(t)}</span>${k === 'orders' && nOpen ? `<em>${nOpen}</em>` : ''}${k === 'messages' && nMsg ? `<em>${nMsg}</em>` : ''}${k === 'stock' && nLow ? `<em class="warn" title="${T('Loppu')}">${nLow}</em>` : ''}</a>`).join('');
  }
  const refreshNav = () => { const n = $('.side__nav'); if (n) n.innerHTML = navHTML(); };
  /* Tilaukset ja viestit tulevat verkkosivuilta → haetaan uudet, kun näkymä avataan tai välilehteen palataan */
  const LIVE = ['home', 'orders', 'messages'];
  async function refresh() {
    if (!$('.adm') || !LIVE.includes(st.view)) return;
    try { await load(['orders', 'messages', 'products']); } catch (e) { return console.error(e); }
    if ($('.adm') && LIVE.includes(st.view) && !$('dialog[open]') && !$('details[open]')) shell();
  }
  addEventListener('hashchange', () => { st.view = location.hash.slice(1); if ($('.adm')) { shell(); refresh(); } });
  document.addEventListener('visibilitychange', () => document.hidden || refresh());
  const head = (title, sub, actions = '') => `<header class="mh"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="mh__act">${actions}</div></header>`;
  const empty = (msg, btn = '') => `<div class="empty">${ic('box')}<p>${msg}</p>${btn}</div>`;

  /* ---------- Yleiskatsaus ---------- */
  const dayKey = d => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Helsinki' }); // VVVV-KK-PP Suomen ajassa
  /* Käytetyt laitteet ovat yksittäiskappaleita → hälytys vasta kun loppu; muut tuotteet kun ≤ 3 kpl */
  const isLow = p => p.is_active && (p.stock === 0 || (p.stock <= 3 && (!p.condition || p.condition === 'new')));
  const nOrders = n => `${n} ${n === 1 ? T('tilaus') : T('tilausta')}`;
  const niceMax = v => { const e = 10 ** Math.floor(Math.log10(v)); return [1, 2, 4, 5, 10].map(k => k * e).find(x => x >= v); };
  function homeView() {
    const m = $('#main'), today = dayKey(Date.now()), month = today.slice(0, 7);
    const [y, mo] = month.split('-').map(Number), prev = mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}`;
    const sales = st.orders.filter(o => o.status !== 'cancelled').map(o => ({ ...o, day: dayKey(o.created_at) }));
    const sum = a => a.reduce((t, o) => t + Number(o.total), 0);
    const tdy = sales.filter(o => o.day === today), mon = sales.filter(o => o.day.startsWith(month)), prv = sales.filter(o => o.day.startsWith(prev));
    const open = st.orders.filter(o => ['pending', 'paid', 'processing'].includes(o.status)).length, msgs = st.messages.filter(x => !x.handled_at).length;
    const t0 = Date.parse(today + 'T00:00:00Z');
    const days = Array.from({ length: 30 }, (_, i) => { const k = new Date(t0 - (29 - i) * 864e5).toISOString().slice(0, 10), l = sales.filter(o => o.day === k); return { k, v: sum(l), n: l.length }; });
    const dl = k => `${+k.slice(8)}.${+k.slice(5, 7)}.`;
    const max = Math.max(...days.map(d => d.v)), top = max > 0 ? niceMax(max) : 0;
    const best = {};
    sales.filter(o => o.day >= days[0].k).forEach(o => o.order_items.forEach(i => { const b = best[i.product_id || i.product_name] ||= { name: savedName(i.product_name, i.product_id), q: 0, v: 0 }; b.q += i.quantity; b.v += i.unit_price * i.quantity; }));
    const bl = Object.values(best).sort((a, b) => b.v - a.v).slice(0, 5), low = st.products.filter(isLow).sort((a, b) => a.stock - b.stock);
    const tile = (l, v, s, href) => `<a class="kpi" href="#${href}"><span>${T(l)}</span><b>${v}</b><small>${s}</small></a>`;
    const panel = (t, body, href) => `<section class="card"><div class="card__h"><h2>${T(t)}</h2>${href ? `<a class="more" href="#${href}">${T('Näytä kaikki')}</a>` : ''}</div>${body}</section>`;
    const none = t => `<p class="none">${T(t)}</p>`;
    m.innerHTML = head(T('Yleiskatsaus'), new Date().toLocaleDateString(lang === 'sv' ? 'sv-FI' : lang === 'en' ? 'en-GB' : 'fi-FI', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Helsinki' })) + `
      <div class="kpis">
        ${tile('Myynti tänään', eur(sum(tdy)), nOrders(tdy.length), 'orders')}
        ${tile('Myynti tässä kuussa', eur(sum(mon)), `${nOrders(mon.length)} · ${T('Viime kuussa')} ${eur(sum(prv))}`, 'orders')}
        ${tile('Avoimet tilaukset', open, T('odottaa käsittelyä'), 'orders')}
        ${tile('Uudet viestit', msgs, T('vastaamatta'), 'messages')}
      </div>
      <section class="card chart"><div class="card__h"><h2>${T('Myynti, viimeiset 30 päivää')}</h2><small>${T('Perutut tilaukset eivät ole mukana.')}</small></div>
        ${top ? `<div class="chart__b"><div class="chart__y" aria-hidden="true"><span>${eur(top)}</span><span>${eur(top / 2)}</span><span>0 €</span></div>
          <div class="chart__p" role="img" aria-label="${T('Myynti, viimeiset 30 päivää')}">${days.map((d, i) => `<div class="chart__c" data-i="${i}" ${d.v ? 'tabindex="0"' : ''}><i style="height:${d.v / top * 100}%"></i></div>`).join('')}<div class="chart__t" hidden></div></div>
          <div class="chart__x" aria-hidden="true">${[0, 7, 14, 21, 29].map(i => `<span style="left:${(i + .5) / 30 * 100}%">${dl(days[i].k)}</span>`).join('')}</div></div>
          <details class="chart__d"><summary>${T('Näytä taulukkona')}</summary><ul class="rows">${days.filter(d => d.n).reverse().map(d => `<li><span>${dl(d.k)}<small>${nOrders(d.n)}</small></span><b>${eur(d.v)}</b></li>`).join('')}</ul></details>` : none('Ei myyntiä tällä jaksolla.')}
      </section>
      <div class="cols cols--3">
        ${panel('Viimeisimmät tilaukset', st.orders.length ? `<ul class="rows">${st.orders.slice(0, 5).map(o => `<li data-order="${o.id}" tabindex="0" role="button"><span>#${o.order_number} ${esc(o.customer_name)}<small>${date(o.created_at)} · ${T(o.status)}</small></span><b>${eur(o.total)}</b></li>`).join('')}</ul>` : none('Ei vielä tilauksia.'), 'orders')}
        ${panel('Myydyimmät, 30 päivää', bl.length ? `<ul class="rows">${bl.map(b => `<li><span>${esc(b.name)}<small>${b.q} ${T('kpl')}</small></span><b>${eur(b.v)}</b></li>`).join('')}</ul>` : none('Ei myyntiä tällä jaksolla.'))}
        ${panel('Täydennettävä varasto', low.length ? `<ul class="rows">${low.slice(0, 5).map(p => `<li><span>${esc(pName(p))}</span><b class="pill ${p.stock ? 'pill--warn' : 'pill--bad'}">${p.stock ? `${p.stock} ${T('kpl')}` : T('Loppu')}</b></li>`).join('')}</ul>` : none('Varasto kunnossa.'), 'stock')}
      </div>`;
    const plot = $('.chart__p', m), tip = plot && $('.chart__t', plot);
    if (plot) {
      const show = e => {
        const c = e.target.closest('.chart__c'); if (!c) return;
        const d = days[+c.dataset.i]; tip.hidden = false;
        tip.innerHTML = `<b>${eur(d.v)}</b><span>${dl(d.k)} · ${nOrders(d.n)}</span>`;
        tip.style.left = Math.min(88, Math.max(12, (+c.dataset.i + .5) / 30 * 100)) + '%';
      };
      ['pointerover', 'focusin', 'click'].forEach(t => plot.addEventListener(t, show));
      ['pointerleave', 'focusout'].forEach(t => plot.addEventListener(t, () => tip.hidden = true));
    }
    const openOrder = e => { const r = e.target.closest('[data-order]'); if (r) orderDetail(st.orders.find(o => o.id === r.dataset.order)); };
    m.addEventListener('click', openOrder); m.addEventListener('keydown', e => e.key === 'Enter' && openOrder(e));
  }

  /* ---------- Viestit (yhteydenotto- ja huoltolomakkeet) ---------- */
  function messagesView() {
    const m = $('#main');
    const F = { new: x => !x.handled_at, done: x => x.handled_at, all: () => true };
    const list = st.messages.filter(F[st.mf]);
    m.innerHTML = head(T('Viestit'), T('Yhteydenotot ja huoltopyynnöt verkkosivuilta.')) + `
      <div class="bar"><div class="seg seg--wrap">${[['new', 'Käsittelemättömät'], ['done', 'Käsitellyt'], ['all', 'Kaikki']].map(([k, t]) => `<button data-mf="${k}" aria-pressed="${st.mf === k}">${T(t)} <em>${st.messages.filter(F[k]).length}</em></button>`).join('')}</div></div>
      <div class="msgs">${list.map(x => `<article class="card msg ${x.handled_at ? 'msg--done' : ''}"><header><div><h2>${esc(x.name)}</h2><small>${esc(formText(x.subject))} · ${date(x.created_at)}</small></div>${x.emailed_at ? '' : `<span class="pill pill--warn">${T('Sähköposti-ilmoitus ei lähtenyt')}</span>`}</header>
        <dl>${(Array.isArray(x.fields) ? x.fields : []).map(([k, v]) => `<div><dt>${esc(formText(k))}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <footer><a class="b b--p b--sm" href="mailto:${encodeURIComponent(x.email)}?subject=${encodeURIComponent('Re: ' + (x.subject || 'iGlobal Solution'))}">${ic('mail')} ${T('Vastaa')}</a>${x.phone ? `<a class="b b--sm" href="tel:${esc(x.phone.replace(/[^\d+]/g, ''))}">${esc(x.phone)}</a>` : ''}<button class="b b--sm" data-done="${x.id}">${T(x.handled_at ? 'Palauta käsittelemättömiin' : 'Merkitse käsitellyksi')}</button></footer></article>`).join('')}</div>
      ${list.length ? '' : `<div class="card"><div class="empty">${ic('mail')}<p>${T('Ei viestejä.')}</p></div></div>`}`;
    m.onclick = async e => {
      const f = e.target.closest('[data-mf]'); if (f) { st.mf = f.dataset.mf; return messagesView(); }
      const b = e.target.closest('[data-done]'); if (!b) return;
      const x = st.messages.find(y => y.id === b.dataset.done), v = x.handled_at ? null : new Date().toISOString(); b.disabled = true;
      const { error } = await sb.from('contact_messages').update({ handled_at: v }).eq('id', x.id);
      if (error) { b.disabled = false; return fail(error); }
      x.handled_at = v; refreshNav(); toast(T('Tallennettu')); if (st.view === 'messages') messagesView();
    };
  }

  /* ---------- Tuotteet ---------- */
  const BULK = [['stock_set', 'Aseta varasto', 'kpl'], ['stock_add', 'Lisää / vähennä varastoa', '± kpl'], ['price_pct', 'Muuta hintaa', '± %'],
    ['sale_pct', 'Aseta alennus', '%'], ['sale_clear', 'Poista alennus', ''], ['show', 'Näytä verkkokaupassa', ''], ['hide', 'Piilota verkkokaupasta', '']];
  function productsView() {
    const m = $('#main');
    const catOpts = sel => `<option value="">${T('Kaikki kategoriat')}</option>` + catTree().map(c => `<option value="${c.id}" ${sel === c.id ? 'selected' : ''}>${'— '.repeat(c.depth)}${esc(catName(c))}</option>`).join('');
    m.innerHTML = head(T('Tuotteet'), `${st.products.length} ${T('tuotetta')}`, `<button class="b b--p" data-new>${ic('plus')} ${T('Uusi tuote')}</button>`) + `
      <div class="bar"><label class="srch">${ic('search')}<input class="in" type="search" id="pq" placeholder="${T('Hae tuotteita…')}" value="${esc(st.q)}"></label>
        <select class="in sel" id="pc">${catOpts(st.fcat)}</select>
        <div class="seg">${[['all', 'Kaikki'], ['on', 'Näkyvissä'], ['off', 'Piilotettu']].map(([k, t]) => `<button data-vis="${k}" aria-pressed="${st.fvis === k}">${T(t)}</button>`).join('')}</div></div>
      <div class="card"><div class="tw"><table class="tbl"><thead><tr><th class="cb"><input type="checkbox" id="selall" aria-label="${T('Valitse kaikki')}"></th><th></th><th>${T('Nimi')}</th><th>${T('Kategoria')}</th><th>${T('Merkki')}</th><th class="r">${T('Hinta')}</th><th class="r">${T('Varasto')}</th><th>${T('Tila')}</th><th></th></tr></thead><tbody id="pt"></tbody></table></div><div id="pe"></div></div>
      <div class="bulk" id="bulk" hidden><b id="bulkn"></b>
        <select class="in sel" id="bact">${BULK.map(([k, t]) => `<option value="${k}">${T(t)}</option>`).join('')}</select>
        <label class="bulk__v"><input class="in" id="bval" inputmode="decimal" aria-label="${T('Arvo')}"><span id="bunit"></span></label>
        <button class="b b--p" id="bgo">${T('Käytä')}</button><button class="b" id="bclr">${T('Tyhjennä valinta')}</button></div>`;
    let shown = [];
    const syncBulk = () => {
      for (const id of st.sel) if (!st.products.some(p => p.id === id)) st.sel.delete(id);
      const n = st.sel.size; $('#bulk').hidden = !n; $('#bulkn').textContent = `${n} ${T('valittu')}`;
      const all = $('#selall'); const vis = shown.filter(p => st.sel.has(p.id)).length;
      all.checked = shown.length > 0 && vis === shown.length; all.indeterminate = vis > 0 && vis < shown.length;
      const a = BULK.find(b => b[0] === $('#bact').value); $('.bulk__v').hidden = !a[2]; $('#bunit').textContent = a[2] || '';
    };
    const draw = () => {
      const q = st.q.toLowerCase(), sub = st.fcat ? new Set([st.fcat, ...catTree().filter(c => c.path.includes(st.fcat)).map(c => c.id)]) : null;
      const list = shown = st.products.filter(p => (!q || [p.name, p.name_sv, pName(p), p.sku].join(' ').toLowerCase().includes(q)) && (!sub || sub.has(p.category_id)) && (st.fvis === 'all' || (st.fvis === 'on') === p.is_active));
      $('#pt').innerHTML = list.map(p => {
        const c = st.cats.find(x => x.id === p.category_id), b = st.brands.find(x => x.id === p.brand_id), im = p.product_images[0];
        return `<tr data-edit="${p.id}" class="${st.sel.has(p.id) ? 'is-sel' : ''}"><td class="cb" data-stop><input type="checkbox" data-sel="${p.id}" ${st.sel.has(p.id) ? 'checked' : ''} aria-label="${T('Valitse')}: ${esc(pName(p))}"></td><td class="th">${im ? `<img src="${esc(imgUrl(im.url))}" alt="" loading="lazy">` : `<span>${ic('img')}</span>`}</td>
          <td><b>${esc(pName(p))}</b>${p.condition ? `<small>${T(p.condition)}${p.sku ? ' · ' + esc(p.sku) : ''}</small>` : p.sku ? `<small>${esc(p.sku)}</small>` : ''}</td>
          <td>${esc(catName(c))}</td><td>${esc(b?.name || '')}</td>
          <td class="r">${p.sale_price != null ? `<b class="sale">${eur(p.sale_price)}</b><s>${eur(p.price)}</s>` : eur(p.price)}</td>
          <td class="r"><span class="pill ${p.stock === 0 ? 'pill--bad' : p.stock <= 1 ? 'pill--warn' : ''}">${p.stock}</span></td>
          <td><label class="sw" data-stop><input type="checkbox" data-toggle="${p.id}" ${p.is_active ? 'checked' : ''} aria-label="${T('Näkyy verkkokaupassa')}"><i></i></label></td>
          <td class="r"><button class="ib" data-edit="${p.id}" aria-label="${T('Muokkaa')}">${ic('edit')}</button></td></tr>`;
      }).join('');
      $('#pe').innerHTML = list.length ? '' : st.products.length ? empty(T('Ei hakutuloksia.')) : empty(T('Ei vielä tuotteita.'), `<button class="b b--p" data-new>${ic('plus')} ${T('Lisää ensimmäinen tuote')}</button>`);
      $('.tw', m).hidden = !list.length;
      syncBulk();
    };
    $('#pq').addEventListener('input', e => { st.q = e.target.value; draw(); });
    $('#selall').addEventListener('change', e => { shown.forEach(p => e.target.checked ? st.sel.add(p.id) : st.sel.delete(p.id)); draw(); });
    $('#bact').addEventListener('change', () => { $('#bval').value = ''; syncBulk(); });
    $('#bclr').addEventListener('click', () => { st.sel.clear(); draw(); });
    $('#bgo').addEventListener('click', async () => {
      const [act, label, unit] = BULK.find(b => b[0] === $('#bact').value), raw = $('#bval').value.trim();
      const val = unit ? num(raw) : null;
      if (unit && (val == null || isNaN(val))) { $('#bval').focus(); return toast(T('Anna arvo.'), true); }
      if (!confirm(`${T(label)}${unit ? ` (${raw} ${unit})` : ''} – ${st.sel.size} ${T('tuotetta')}?`)) return;
      const btn = $('#bgo'); btn.disabled = true;
      const { data, error } = await sb.rpc('bulk_update_products', { p_ids: [...st.sel], p_action: act, p_value: val });
      btn.disabled = false;
      if (error) return fail(error.message === 'INVALID_VALUE' ? new Error(T('Arvo ei kelpaa tähän toimintoon.')) : error);
      await load(['products']); st.sel.clear(); shell(); toast(`${data} ${T('tuotetta päivitetty')}`);
    });
    $('#pc').addEventListener('change', e => { st.fcat = e.target.value; draw(); });
    m.addEventListener('click', async e => {
      const v = e.target.closest('[data-vis]'); if (v) { st.fvis = v.dataset.vis; $$('[data-vis]', m).forEach(b => b.setAttribute('aria-pressed', b === v)); draw(); return; }
      if (e.target.closest('[data-stop]')) return;
      if (e.target.closest('[data-new]')) return productForm();
      const ed = e.target.closest('[data-edit]'); if (ed) productForm(st.products.find(p => p.id === ed.dataset.edit));
    });
    m.addEventListener('change', async e => {
      const sc = e.target.closest('[data-sel]'); if (sc) { sc.checked ? st.sel.add(sc.dataset.sel) : st.sel.delete(sc.dataset.sel); sc.closest('tr').classList.toggle('is-sel', sc.checked); syncBulk(); return; }
      const t = e.target.closest('[data-toggle]'); if (!t) return;
      const { error } = await sb.from('products').update({ is_active: t.checked }).eq('id', t.dataset.toggle);
      if (error) { t.checked = !t.checked; return fail(error); }
      st.products.find(p => p.id === t.dataset.toggle).is_active = t.checked; refreshNav(); toast(T('Tallennettu'));
    });
    draw();
  }

  function catTree() {
    const out = [], walk = (pid, depth, path) => st.cats.filter(c => (c.parent_id || null) === pid).forEach(c => { out.push({ ...c, depth, path }); walk(c.id, depth + 1, [...path, c.id]); });
    walk(null, 0, []); return out;
  }

  /* ---------- Dialogi ---------- */
  function dialog(title, body, onSave, onDelete, delMsg) {
    const d = document.createElement('dialog'); d.className = 'dlg';
    d.innerHTML = `<form method="dialog" novalidate><header><h2>${title}</h2><button type="button" class="ib" data-close aria-label="${T('Peruuta')}">${ic('x')}</button></header>
      <div class="dlg__body">${body}</div>
      <footer>${onDelete ? `<button type="button" class="b b--danger" data-del>${ic('trash')} ${T('Poista')}</button>` : '<span></span>'}<div><button type="button" class="b" data-close>${T('Peruuta')}</button><button class="b b--p" type="submit" value="save">${T('Tallenna')}</button></div></footer></form>`;
    document.body.append(d); d.showModal();
    d.addEventListener('close', () => d.remove());
    $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
    const f = $('form', d);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      let bad = false; $$('[required]', f).forEach(i => { const ok = i.value.trim() !== '' && i.checkValidity(); i.closest('.f')?.classList.toggle('inv', !ok); if (!ok) bad = true; });
      if (bad) return toast(T('Täytä pakolliset kentät.'), true);
      const btn = $('[value=save]', f); btn.disabled = true;
      try { await onSave(f); d.close(); toast(T('Tallennettu')); } catch (err) { fail(err); } finally { btn.disabled = false; }
    });
    onDelete && $('[data-del]', d).addEventListener('click', async () => { if (!confirm(delMsg || T('Poistetaanko') + '?')) return; try { await onDelete(); d.close(); toast(T('Poistettu')); } catch (err) { fail(err); } });
    return d;
  }
  const fld = (label, inner, cls = '') => `<label class="f ${cls}"><span>${label}</span>${inner}</label>`;
  const req = s => `${T(s)} <i class="req" title="${T('Pakollinen')}">*</i>`;

  /* ---------- Tuotelomake ---------- */
  const specsText = a => (a || []).map(([k, v]) => `${k}: ${v}`).join('\n');
  const parseSpecs = t => t.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ['', l]; }).filter(([k, v]) => v);
  /* ---------- Kategorian omat kentät ----------
     Kategoria määrittää vain kenttien nimet (categories.fields); arvot tallentuvat tuotteen specs / specs_sv -tietoihin. */
  const fieldsOf = id => { // yläkategorian kentät ensin, sitten omat
    const out = [], seen = new Set(), chain = [];
    for (let c = st.cats.find(x => x.id === id); c && !chain.includes(c); c = st.cats.find(x => x.id === c.parent_id)) chain.unshift(c);
    chain.forEach(c => (c.fields || []).forEach(f => { if (!seen.has(f.fi)) { seen.add(f.fi); out.push(f); } }));
    return out;
  };
  /* Aiemmin käytetyt arvot ehdotuksiksi: suomi → ruotsi */
  const usedValues = fd => {
    const m = new Map();
    st.products.forEach(p => { const a = (p.specs || []).find(s => s[0] === fd.fi); if (a && !m.has(a[1])) m.set(a[1], (p.specs_sv || []).find(s => s[0] === fd.sv)?.[1] || a[1]); });
    return m;
  };
  function specEditor(box, f, p) {
    let fi = (p.specs || []).map(x => [...x]), sv = (p.specs_sv || []).map(x => [...x]), fields = [];
    const take = (arr, k) => { const i = arr.findIndex(x => x[0] === k); return i < 0 ? '' : arr.splice(i, 1)[0][1]; };
    const read = () => { // lomake → [nimi, arvo] -listat; tyhjä ruotsi = sama kuin suomeksi
      const a = [], b = [];
      fields.forEach((fd, i) => {
        const v = $(`[data-ff="${i}"]`, box).value.trim(), w = $(`[data-fs="${i}"]`, box).value.trim() || v;
        if (v) a.push([fd.fi, v]); if (w) b.push([fd.sv || fd.fi, w]);
      });
      return [[...a, ...parseSpecs(f.specs.value)], [...b, ...parseSpecs(f.specs_sv.value)]];
    };
    const draw = () => {
      fields = fieldsOf(f.category_id.value);
      const a = fi.slice(), b = sv.slice();
      box.innerHTML = fields.length ? `<div class="cf__h"><span></span><small>${T('Suomeksi')}</small><small>${T('Ruotsiksi')}</small></div>` + fields.map((fd, i) => {
        const v = take(a, fd.fi), w = take(b, fd.sv || fd.fi), lbl = esc(fName(fd));
        return `<div class="cf__r"><b>${lbl}</b><input class="in" data-ff="${i}" list="cf-${i}" autocomplete="off" value="${esc(v)}" aria-label="${lbl} – ${T('Suomeksi')}"><input class="in" data-fs="${i}" autocomplete="off" value="${esc(w === v ? '' : w)}" placeholder="${T('sama kuin suomeksi')}" aria-label="${lbl} – ${T('Ruotsiksi')}"><datalist id="cf-${i}">${[...usedValues(fd).keys()].map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>`;
      }).join('') + `<small class="hint">${T('Tyhjiä kenttiä ei näytetä verkkokaupassa.')}</small>` : `<p class="hint">${T('Valitse kategoria, niin sen omat kentät tulevat näkyviin.')}</p>`;
      f.specs.value = specsText(a); f.specs_sv.value = specsText(b);
    };
    box.addEventListener('change', e => { // tuttu arvo → ruotsinnos valmiiksi
      const i = e.target.dataset.ff; if (i == null) return;
      const s = $(`[data-fs="${i}"]`, box), w = usedValues(fields[i]).get(e.target.value.trim());
      if (!s.value.trim() || s.dataset.auto) { s.value = w && w !== e.target.value.trim() ? w : ''; s.dataset.auto = '1'; }
    });
    box.addEventListener('input', e => { if (e.target.dataset.fs != null) delete e.target.dataset.auto; });
    f.category_id.addEventListener('change', () => { [fi, sv] = read(); draw(); });
    draw();
    return read;
  }

  function productForm(p) {
    const isNew = !p; p = p || { is_active: true, vat_rate: 25.5, stock: 1, product_images: [] };
    const images = p.product_images.map(i => ({ ...i })), removed = [], added = [];
    const body = `<div class="grid2">
      ${fld(req('Nimi (suomi)'), `<input class="in" name="name" required value="${esc(p.name)}">`)}
      ${fld(T('Nimi (ruotsi)'), `<input class="in" name="name_sv" value="${esc(p.name_sv)}">`)}
      ${fld(T('Nimi (englanti)'), `<input class="in" name="name_en" value="${esc(p.name_en)}" placeholder="${esc(p.name ? IG_EN.text(p.name) : T('Automaattinen käännös, jos tyhjä'))}">`, 'full')}
      ${fld(req('Osoite (slug)'), `<input class="in" name="slug" required pattern="[a-z0-9\\-]+" value="${esc(p.slug)}">`)}
      ${fld(T('SKU'), `<input class="in" name="sku" value="${esc(p.sku)}">`)}
      ${fld(T('Kategoria'), `<select class="in sel" name="category_id"><option value="">${T('Ei valittu')}</option>${catTree().map(c => `<option value="${c.id}" ${p.category_id === c.id ? 'selected' : ''}>${'— '.repeat(c.depth)}${esc(catName(c))}</option>`).join('')}</select>`)}
      ${fld(T('Merkki'), `<select class="in sel" name="brand_id"><option value="">${T('Ei valittu')}</option>${st.brands.map(b => `<option value="${b.id}" ${p.brand_id === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>`)}
      ${fld(T('Kunto'), `<select class="in sel" name="condition"><option value="">${T('Ei valittu')}</option>${CONDS.map(c => `<option value="${c}" ${p.condition === c ? 'selected' : ''}>${T(c)}</option>`).join('')}</select>`)}
      ${fld(T('Varastossa (kpl)'), `<input class="in" name="stock" type="number" min="0" step="1" required value="${p.stock ?? 0}">`)}
      ${fld(req('Normaalihinta (€)'), `<input class="in" name="price" inputmode="decimal" required pattern="[0-9]+([.,][0-9]{1,2})?" value="${p.price ?? ''}">`)}
      ${fld(T('Tarjoushinta (€)'), `<input class="in" name="sale_price" inputmode="decimal" pattern="[0-9]+([.,][0-9]{1,2})?" value="${p.sale_price ?? ''}">`)}
      ${fld(T('ALV %'), `<input class="in" name="vat_rate" inputmode="decimal" required pattern="[0-9]+([.,][0-9]{1,2})?" value="${p.vat_rate}">`)}
      <label class="chk"><input type="checkbox" name="is_active" ${p.is_active ? 'checked' : ''}> ${T('Näkyy verkkokaupassa')}</label>
      ${fld(T('Kuvaus (suomi)'), `<textarea class="in" name="description" rows="4">${esc(p.description)}</textarea>`, 'full')}
      ${fld(T('Kuvaus (ruotsi)'), `<textarea class="in" name="description_sv" rows="4">${esc(p.description_sv)}</textarea>`, 'full')}
      ${fld(T('Kuvaus (englanti)'), `<textarea class="in" name="description_en" rows="4" placeholder="${esc(p.description ? p.description.split('\n').map(IG_EN.line).join('\n') : T('Automaattinen käännös, jos tyhjä'))}">${esc(p.description_en)}</textarea>`, 'full')}
      <div class="f full"><span>${T('Kategorian kentät')}</span><div class="cf" id="cf"></div></div>
      ${fld(T('Muut tiedot (suomi)'), `<textarea class="in" name="specs" rows="3" placeholder="SSD: 512 GB"></textarea>`)}
      ${fld(T('Muut tiedot (ruotsi)'), `<textarea class="in" name="specs_sv" rows="3" placeholder="SSD: 512 GB"></textarea>`)}
      <small class="hint full">${T('Yksi tieto per rivi, muodossa Nimi: arvo.')}</small>
      <div class="f full"><span>${T('Kuvat')}</span><div class="imgs" id="imgs"></div><small class="hint">${T('JPG, PNG tai WebP, enintään 5 Mt.')}</small></div>
    </div>`;
    const d = dialog(isNew ? T('Uusi tuote') : T('Muokkaa tuotetta'), body, async f => {
      const [specs, specs_sv] = readSpecs();
      const row = {
        name: f.name.value.trim(), name_sv: f.name_sv.value.trim() || null, name_en: f.name_en.value.trim() || null, slug: f.slug.value.trim(), sku: f.sku.value.trim() || null,
        category_id: f.category_id.value || null, brand_id: f.brand_id.value || null, condition: f.condition.value || null,
        stock: parseInt(f.stock.value, 10) || 0, price: num(f.price.value), sale_price: num(f.sale_price.value), vat_rate: num(f.vat_rate.value),
        is_active: f.is_active.checked, description: f.description.value.trim() || null, description_sv: f.description_sv.value.trim() || null, description_en: f.description_en.value.trim() || null,
        specs, specs_sv,
      };
      const r = isNew ? await sb.from('products').insert(row).select().single() : await sb.from('products').update(row).eq('id', p.id).select().single();
      if (r.error) throw r.error;
      const id = r.data.id;
      if (removed.length) {
        const del = await sb.from('product_images').delete().in('id', removed.map(i => i.id)); if (del.error) throw del.error;
        await sb.storage.from(BUCKET).remove(removed.map(i => i.url).filter(u => !/^https?:/.test(u)));
      }
      let order = images.length;
      for (const file of added) {
        const path = `${id}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, '')) || 'kuva'}.${(file.name.split('.').pop() || 'jpg').toLowerCase()}`;
        const up = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
        if (up.error) { toast(T('Kuvan lataus epäonnistui') + ': ' + up.error.message, true); continue; }
        const ins = await sb.from('product_images').insert({ product_id: id, url: path, sort_order: order++ }); if (ins.error) throw ins.error;
      }
      await load(['products']); shell();
    }, isNew ? null : async () => {
      const r = await sb.from('products').delete().eq('id', p.id);
      if (r.error) throw r.error;
      await sb.storage.from(BUCKET).remove(p.product_images.map(i => i.url).filter(u => !/^https?:/.test(u)));
      await load(['products']); shell();
    }, T('Poistetaanko tuote? Aiemmat tilaukset säilyvät.'));
    const f = $('form', d);
    const readSpecs = specEditor($('#cf', d), f, p);
    let slugTouched = !isNew;
    f.slug.addEventListener('input', () => slugTouched = true);
    f.name.addEventListener('input', () => { if (!slugTouched) f.slug.value = slugify(f.name.value); });
    const drawImgs = () => {
      $('#imgs', d).innerHTML = images.map((im, i) => `<div class="imgs__i"><img src="${esc(imgUrl(im.url))}" alt=""><button type="button" class="ib" data-rmimg="${i}" aria-label="${T('Poista')}">${ic('x')}</button></div>`).join('')
        + added.map((file, i) => `<div class="imgs__i imgs__i--new"><img src="${URL.createObjectURL(file)}" alt=""><button type="button" class="ib" data-rmnew="${i}" aria-label="${T('Poista')}">${ic('x')}</button></div>`).join('')
        + `<label class="imgs__add">${ic('plus')}<span>${T('Lisää kuvia')}</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></label>`;
    };
    d.addEventListener('click', e => {
      const a = e.target.closest('[data-rmimg]'); if (a) { removed.push(...images.splice(+a.dataset.rmimg, 1)); drawImgs(); }
      const b = e.target.closest('[data-rmnew]'); if (b) { added.splice(+b.dataset.rmnew, 1); drawImgs(); }
    });
    d.addEventListener('change', e => { if (e.target.type === 'file') { added.push(...[...e.target.files].filter(x => x.size <= 5 * 1024 * 1024)); drawImgs(); } });
    drawImgs();
  }

  /* ---------- Kategoriat & merkit ---------- */
  function catalogView() {
    const m = $('#main');
    const cats = catTree();
    m.innerHTML = head(T('Kategoriat & merkit'), '') + `<div class="cols">
      <section class="card"><div class="card__h"><h2>${T('Kategoriat')}</h2><button class="b b--p b--sm" data-newcat>${ic('plus')} ${T('Lisää kategoria')}</button></div>
        ${cats.length ? `<ul class="lst">${cats.map(c => `<li style="--d:${c.depth}"><div><b>${esc(catName(c))}</b></div>${fieldsOf(c.id).length ? `<small class="cnt cnt--f">${T('Kentät')}: ${fieldsOf(c.id).length}</small>` : ''}
          <span class="cnt">${st.products.filter(p => p.category_id === c.id).length}</span>${c.is_active ? '' : `<span class="pill">${T('Piilotettu')}</span>`}
          <button class="ib" data-cat="${c.id}" aria-label="${T('Muokkaa')}">${ic('edit')}</button></li>`).join('')}</ul>` : empty(T('Ei vielä kategorioita.'))}</section>
      <section class="card"><div class="card__h"><h2>${T('Merkit')}</h2><button class="b b--p b--sm" data-newbrand>${ic('plus')} ${T('Lisää merkki')}</button></div>
        ${st.brands.length ? `<ul class="lst">${st.brands.map(b => `<li><div><b>${esc(b.name)}</b></div><span class="cnt">${st.products.filter(p => p.brand_id === b.id).length}</span>
          <button class="ib" data-brand="${b.id}" aria-label="${T('Muokkaa')}">${ic('edit')}</button></li>`).join('')}</ul>` : empty(T('Ei vielä merkkejä.'))}</section></div>`;
    m.addEventListener('click', e => {
      if (e.target.closest('[data-newcat]')) return catForm();
      if (e.target.closest('[data-newbrand]')) return brandForm();
      const c = e.target.closest('[data-cat]'); if (c) return catForm(st.cats.find(x => x.id === c.dataset.cat));
      const b = e.target.closest('[data-brand]'); if (b) return brandForm(st.brands.find(x => x.id === b.dataset.brand));
    });
  }
  function catForm(c) {
    const isNew = !c; c = c || { is_active: true, sort_order: 0 };
    const desc = new Set(isNew ? [] : [c.id, ...catTree().filter(x => x.path.includes(c.id)).map(x => x.id)]);
    const own = (c.fields || []).map(x => ({ ...x }));
    const d = dialog(isNew ? T('Lisää kategoria') : T('Muokkaa kategoriaa'), `<div class="grid2">
      ${fld(req('Nimi (suomi)'), `<input class="in" name="name" required value="${esc(c.name)}">`)}
      ${fld(T('Nimi (ruotsi)'), `<input class="in" name="name_sv" value="${esc(c.name_sv)}">`)}
      ${fld(T('Nimi (englanti)'), `<input class="in" name="name_en" value="${esc(c.name_en)}" placeholder="${T('Automaattinen käännös, jos tyhjä')}">`, 'full')}
      ${fld(T('Yläkategoria'), `<select class="in sel" name="parent_id"><option value="">${T('Ei yläkategoriaa')}</option>${catTree().filter(x => !desc.has(x.id)).map(x => `<option value="${x.id}" ${c.parent_id === x.id ? 'selected' : ''}>${'— '.repeat(x.depth)}${esc(catName(x))}</option>`).join('')}</select>`)}
      ${fld(T('Järjestys'), `<input class="in" name="sort_order" type="number" step="1" value="${c.sort_order}">`)}
      ${fld(req('Osoite (slug)'), `<input class="in" name="slug" required pattern="[a-z0-9\\-]+" value="${esc(c.slug)}">`, 'full')}
      <label class="chk"><input type="checkbox" name="is_active" ${c.is_active ? 'checked' : ''}> ${T('Näkyvä')}</label>
      <div class="f full"><span>${T('Tuotekentät')}</span><small class="hint">${T('Nämä kentät kysytään, kun kategoriaan lisätään tuote.')} ${T('Kentän nimen muuttaminen ei muuta jo tallennettuja tuotteita.')}</small><p class="cfe__inh" id="cfi"></p><div class="cfe" id="cfe"></div></div></div>`, async f => {
      const row = { name: f.name.value.trim(), name_sv: f.name_sv.value.trim() || null, name_en: f.name_en.value.trim() || null, parent_id: f.parent_id.value || null, sort_order: parseInt(f.sort_order.value, 10) || 0, slug: f.slug.value.trim(), is_active: f.is_active.checked,
        fields: own.map(x => ({ fi: x.fi.trim(), sv: (x.sv || '').trim() || x.fi.trim(), ...((x.en || '').trim() ? { en: x.en.trim() } : {}) })).filter((x, i, a) => x.fi && a.findIndex(y => y.fi === x.fi) === i) };
      const r = isNew ? await sb.from('categories').insert(row) : await sb.from('categories').update(row).eq('id', c.id);
      if (r.error) throw r.error; await load(['cats']); shell();
    }, isNew ? null : async () => {
      const r = await sb.from('categories').delete().eq('id', c.id);
      if (r.error) throw r.error;
      await load(['cats', 'products']); shell();
    }, T('Poistetaanko kategoria? Sen tuotteet ja alakategoriat jäävät ilman yläkategoriaa.'));
    autoslug(c);
    const box = $('#cfe', d), par = $('form', d).parent_id;
    const inh = () => { const l = fieldsOf(par.value); $('#cfi', d).innerHTML = l.length ? `<b>${T('Yläkategoriasta')}:</b> ${l.map(x => esc(fName(x))).join(', ')}` : ''; };
    const draw = focus => {
      box.innerHTML = own.map((x, i) => `<div class="cfe__r"><input class="in" data-k="fi" data-i="${i}" value="${esc(x.fi)}" placeholder="${T('Nimi (suomi)')}" aria-label="${T('Nimi (suomi)')}"><input class="in" data-k="sv" data-i="${i}" value="${esc(x.sv)}" placeholder="${T('Nimi (ruotsi)')}" aria-label="${T('Nimi (ruotsi)')}"><input class="in" data-k="en" data-i="${i}" value="${esc(x.en)}" placeholder="${T('Nimi (englanti)')}" aria-label="${T('Nimi (englanti)')}"><button type="button" class="ib" data-up="${i}" ${i ? '' : 'disabled'} aria-label="${T('Siirrä ylös')}" title="${T('Siirrä ylös')}">${ic('up')}</button><button type="button" class="ib" data-rm="${i}" aria-label="${T('Poista')}" title="${T('Poista')}">${ic('x')}</button></div>`).join('') + `<button type="button" class="b b--sm" data-add>${ic('plus')} ${T('Lisää kenttä')}</button>`;
      if (focus != null) $(`[data-k="fi"][data-i="${focus}"]`, box)?.focus();
    };
    box.addEventListener('input', e => { own[+e.target.dataset.i][e.target.dataset.k] = e.target.value; });
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.up) { const i = +b.dataset.up; [own[i - 1], own[i]] = [own[i], own[i - 1]]; draw(); }
      else if (b.dataset.rm) { own.splice(+b.dataset.rm, 1); draw(); }
      else { own.push({ fi: '', sv: '', en: '' }); draw(own.length - 1); }
    });
    par.addEventListener('change', inh); inh(); draw();
  }
  function brandForm(b) {
    const isNew = !b; b = b || {};
    dialog(isNew ? T('Lisää merkki') : T('Muokkaa merkkiä'), `<div class="grid2">
      ${fld(req('Nimi'), `<input class="in" name="name" required value="${esc(b.name)}">`)}
      ${fld(req('Osoite (slug)'), `<input class="in" name="slug" required pattern="[a-z0-9\\-]+" value="${esc(b.slug)}">`)}</div>`, async f => {
      const row = { name: f.name.value.trim(), slug: f.slug.value.trim() };
      const r = isNew ? await sb.from('brands').insert(row) : await sb.from('brands').update(row).eq('id', b.id);
      if (r.error) throw r.error; await load(['brands']); shell();
    }, isNew ? null : async () => {
      const r = await sb.from('brands').delete().eq('id', b.id);
      if (r.error) throw r.error;
      await load(['brands', 'products']); shell();
    }, T('Poistetaanko merkki? Sen tuotteet jäävät ilman merkkiä.'));
    autoslug(b);
  }
  function autoslug(obj) {
    const f = $('dialog.dlg form'); let touched = !!obj.slug;
    f.slug.addEventListener('input', () => touched = true);
    f.name.addEventListener('input', () => { if (!touched) f.slug.value = slugify(f.name.value); });
    f.name.focus();
  }

  /* ---------- Varasto ---------- */
  function stockView() {
    const m = $('#main');
    const value = st.products.reduce((a, p) => a + (p.sale_price ?? p.price) * p.stock, 0);
    const units = st.products.reduce((a, p) => a + p.stock, 0);
    m.innerHTML = head(T('Varasto'), `${units} ${T('kpl')} · ${T('Varastoarvo')} ${eur(Math.round(value))}`) + `
      <div class="bar"><label class="chk"><input type="checkbox" id="low" ${st.lowOnly ? 'checked' : ''}> ${T('Näytä vain vähissä olevat')}</label></div>
      <div class="card"><div class="tw"><table class="tbl"><thead><tr><th>${T('Nimi')}</th><th>SKU</th><th>${T('Tila')}</th><th class="r">${T('Varasto')}</th></tr></thead><tbody id="stb"></tbody></table></div><div id="ste"></div></div>`;
    const draw = () => {
      const list = st.products.filter(p => !st.lowOnly || p.stock <= 1);
      $('#stb').innerHTML = list.map(p => `<tr><td><b>${esc(pName(p))}</b>${p.is_active ? '' : `<small>${T('Piilotettu')}</small>`}</td><td>${esc(p.sku || '')}</td>
        <td><span class="pill ${p.stock === 0 ? 'pill--bad' : p.stock <= 1 ? 'pill--warn' : 'pill--ok'}">${p.stock === 0 ? T('Loppu') : p.stock <= 1 ? T('Vähissä') : T('OK')}</span></td>
        <td class="r"><div class="step"><button class="ib" data-d="-1" data-id="${p.id}" aria-label="−1" ${p.stock <= 0 ? 'disabled' : ''}>${ic('minus')}</button><input class="in" type="number" min="0" value="${p.stock}" data-sid="${p.id}" aria-label="${T('Varasto')}"><button class="ib" data-d="1" data-id="${p.id}" aria-label="+1">${ic('plus')}</button></div></td></tr>`).join('');
      $('#ste').innerHTML = list.length ? '' : empty(st.products.length ? T('Ei hakutuloksia.') : T('Ei vielä tuotteita.'));
      $('.tw', m).hidden = !list.length;
    };
    const setStock = async (id, v) => {
      const p = st.products.find(x => x.id === id); v = Math.max(0, v | 0); if (v === p.stock) return draw();
      const { error } = await sb.from('products').update({ stock: v }).eq('id', id);
      if (error) { fail(error); return draw(); }
      p.stock = v; draw(); refreshNav(); toast(T('Varasto päivitetty'));
    };
    m.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { const p = st.products.find(x => x.id === b.dataset.id); setStock(p.id, p.stock + +b.dataset.d); } });
    m.addEventListener('change', e => { if (e.target.id === 'low') { st.lowOnly = e.target.checked; draw(); } if (e.target.dataset.sid) setStock(e.target.dataset.sid, parseInt(e.target.value, 10)); });
    draw();
  }

  /* ---------- Muutoshistoria (vain omistaja) ---------- */
  const ENT = { products: 'Tuote', categories: 'Kategoria', brands: 'Merkki', orders: 'Tilaus' };
  const FLD = { name: 'Nimi', name_sv: 'Nimi (ruotsi)', name_en: 'Nimi (englanti)', description_en: 'Kuvaus (englanti)', slug: 'Osoite (slug)', sku: 'SKU', price: 'Hinta', sale_price: 'Tarjoushinta (€)', vat_rate: 'ALV %', stock: 'Varasto',
    is_active: 'Näkyvyys', condition: 'Kunto', category_id: 'Kategoria', brand_id: 'Merkki', description: 'Kuvaus (suomi)', description_sv: 'Kuvaus (ruotsi)',
    specs: 'Tekniset tiedot (suomi)', specs_sv: 'Tekniset tiedot (ruotsi)', parent_id: 'Yläkategoria', sort_order: 'Järjestys', fields: 'Tuotekentät', status: 'Tila', notes: 'Lisätiedot', logo_url: 'Logo' };
  function fmtVal(k, v) {
    if (v == null || v === '') return '–';
    if (k === 'price' || k === 'sale_price' || k === 'total' || k === 'shipping_cost') return eur(v);
    if (k === 'is_active') return v ? T('Näkyvissä') : T('Piilotettu');
    if (k === 'status' || k === 'condition') return T(v);
    if (k === 'category_id' || k === 'parent_id') return esc(catName(st.cats.find(c => c.id === v)) || '?');
    if (k === 'brand_id') return esc(st.brands.find(b => b.id === v)?.name || '?');
    if (typeof v === 'object') return '…';
    const t = String(v); return esc(t.length > 40 ? t.slice(0, 40) + '…' : t);
  }
  async function historyView() {
    const m = $('#main');
    m.innerHTML = head(T('Muutoshistoria'), T('Kuka muutti mitä ja milloin.')) + `
      <div class="bar"><label class="srch">${ic('search')}<input class="in" type="search" id="hq" placeholder="${T('Hae nimellä tai käyttäjällä…')}" value="${esc(st.hq)}"></label>
        <div class="seg seg--wrap">${[['', 'Kaikki'], ['products', 'Tuotteet'], ['categories', 'Kategoriat'], ['brands', 'Merkit'], ['orders', 'Tilaukset']].map(([k, t]) => `<button data-he="${k}" aria-pressed="${st.hent === k}">${T(t)}</button>`).join('')}</div></div>
      <div class="card"><div id="hl"><div class="empty">${T('Ladataan…')}</div></div></div>`;
    const { data, error } = await sb.from('audit_log').select('*').order('at', { ascending: false }).limit(500);
    if (error) return fail(error);
    st.hist = data;
    const draw = () => {
      const q = st.hq.toLowerCase();
      const list = st.hist.filter(h => (!st.hent || h.entity === st.hent) && (!q || [h.label, savedName(h.label), h.user_email].join(' ').toLowerCase().includes(q)));
      $('#hl').innerHTML = list.length ? `<ul class="hist">${list.map(h => {
        const who = h.user_email || T('Verkkokauppa (asiakas)');
        const what = h.action === 'insert' ? T('lisäsi') : h.action === 'delete' ? T('poisti') : T('muutti');
        const ch = h.changes ? Object.entries(h.changes).map(([k, [a, b]]) => `<li><span>${T(FLD[k] || k)}</span> ${fmtVal(k, a)} <i>→</i> <b>${fmtVal(k, b)}</b></li>`).join('') : '';
        return `<li class="hist__i hist__i--${h.action}"><div class="hist__h"><time>${date(h.at)}</time><span><b>${esc(who)}</b> ${what} ${T(ENT[h.entity] || h.entity).toLowerCase()} <b>${esc(savedName(h.label || ''))}</b></span></div>${ch ? `<ul class="hist__c">${ch}</ul>` : ''}</li>`;
      }).join('')}</ul>` : `<div class="empty">${ic('clock')}<p>${T('Ei vielä muutoksia.')}</p></div>`;
    };
    $('#hq').addEventListener('input', e => { st.hq = e.target.value; draw(); });
    m.addEventListener('click', e => { const b = e.target.closest('[data-he]'); if (b) { st.hent = b.dataset.he; $$('[data-he]', m).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); } });
    draw();
  }

  /* ---------- Tilaukset ---------- */
  function ordersView() {
    const m = $('#main');
    const cnt = s => st.orders.filter(o => !s || o.status === s).length;
    m.innerHTML = head(T('Tilaukset'), `${st.orders.length}`) + `
      <div class="bar"><div class="seg seg--wrap">${['', ...STATUSES].map(s => `<button data-os="${s}" aria-pressed="${st.ostat === s}">${s ? T(s) : T('Kaikki')} <em>${cnt(s)}</em></button>`).join('')}</div></div>
      <div class="card"><div class="tw"><table class="tbl"><thead><tr><th>#</th><th>${T('Päivä')}</th><th>${T('Asiakas')}</th><th>${T('Toimitus')}</th><th class="r">${T('Summa')}</th><th>${T('Tila')}</th></tr></thead><tbody id="ot"></tbody></table></div><div id="oe"></div></div>`;
    const draw = () => {
      const list = st.orders.filter(o => !st.ostat || o.status === st.ostat);
      $('#ot').innerHTML = list.map(o => `<tr data-order="${o.id}"><td><b>${o.order_number}</b></td><td>${date(o.created_at)}</td><td>${esc(o.customer_name)}<small>${esc(o.customer_email)}</small></td><td>${esc(T(o.shipping_method || ''))}</td><td class="r"><b>${eur(o.total)}</b></td><td><span class="st st--${o.status}">${T(o.status)}</span></td></tr>`).join('');
      $('#oe').innerHTML = list.length ? '' : st.orders.length ? empty(T('Ei hakutuloksia.')) : `<div class="empty">${ic('cart')}<p><b>${T('Ei vielä tilauksia.')}</b><br>${T('Tilaukset näkyvät täällä, kun verkkokauppa on kytketty tietokantaan.')}</p></div>`;
      $('.tw', m).hidden = !list.length;
    };
    m.addEventListener('click', e => {
      const s = e.target.closest('[data-os]'); if (s) { st.ostat = s.dataset.os; $$('[data-os]', m).forEach(b => b.setAttribute('aria-pressed', b === s)); draw(); return; }
      const r = e.target.closest('[data-order]'); if (r) orderDetail(st.orders.find(o => o.id === r.dataset.order));
    });
    draw();
  }
  function orderDetail(o) {
    const a = o.shipping_address || {};
    const addr = [a.street || a.address, [a.zip || a.postal_code, a.city].filter(Boolean).join(' '), a.country].filter(Boolean).join(', ');
    dialog(`${T('Tilaus')} #${o.order_number}`, `<div class="od">
      <div class="od__grid"><div><small>${T('Päivä')}</small><b>${date(o.created_at)}</b></div><div><small>${T('Asiakas')}</small><b>${esc(o.customer_name)}</b></div>
        <div><small>${T('Sähköposti')}</small><a href="mailto:${esc(o.customer_email)}">${esc(o.customer_email)}</a></div><div><small>${T('Puhelin')}</small>${o.customer_phone ? `<a href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a>` : '–'}</div>
        <div><small>${T('Toimitus')}</small><b>${esc(T(o.shipping_method || '–'))}</b>${addr ? `<span>${esc(addr)}</span>` : ''}</div><div><small>${T('Maksu')}</small><b>${esc(o.payment_provider || '–')}</b>${o.payment_reference ? `<span>${esc(T(o.payment_reference))}</span>` : ''}</div></div>
      <h3>${T('Tuotteet tilauksessa')}</h3>
      <ul class="od__items">${o.order_items.map(i => `<li><span>${i.quantity} × ${esc(savedName(i.product_name, i.product_id))}</span><b>${eur(i.unit_price * i.quantity)}</b></li>`).join('')}
        <li><span>${T('Toimitus')}</span><b>${eur(o.shipping_cost)}</b></li><li class="tot"><span>${T('Yhteensä')}</span><b>${eur(o.total)}</b></li></ul>
      ${o.notes ? `<h3>${T('Lisätiedot')}</h3><p>${esc(o.notes)}</p>` : ''}
      ${fld(T('Päivitä tila'), `<select class="in sel" name="status">${STATUSES.map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${T(s)}</option>`).join('')}</select>`)}</div>`, async f => {
      const r = await sb.from('orders').update({ status: f.status.value }).eq('id', o.id); if (r.error) throw r.error;
      o.status = f.status.value; shell();
    });
  }
})();
