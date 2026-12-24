# iGlobal Store – Supabase

Projekti: `iglobal store` (eu-west-1). Hallintapaneeli: `admin/` (kirjautuminen Supabase Authilla).

Taulut: `categories`, `brands`, `products`, `product_images`, `orders`, `order_items`, `staff`.
Kuvat: storage-bucket `product-images` (julkinen luku, vain henkilökunta kirjoittaa).

Oikeudet (RLS):
- Vierailija näkee vain näkyvät tuotteet/kategoriat, merkit ja kuvat. Ei pääsyä tilauksiin.
- Kirjautunut käyttäjä, joka on `staff`-taulussa (owner/staff), voi muokata tuotteita, kategorioita, merkkejä ja kuvia sekä lukea ja päivittää tilauksia.

Uuden käyttäjän lisääminen: Supabase → Authentication → Users → Add user, sitten
`insert into public.staff (user_id, role) select id, 'owner' from auth.users where email = '...';`

## Verkkokauppa ↔ tietokanta
- `assets/js/shop.js` lukee näkyvät tuotteet ja kategoriat Supabasesta. Jos yhteys ei toimi, käytetään kopiota `assets/js/shop-data.js`.
- Loppuunmyydyt (varasto 0) eivät näy listauksessa; tuotesivulla lukee "Loppuunmyyty".
- Kassa kutsuu funktiota `place_order`: hinnat, varasto ja toimitusmaksu tarkistetaan palvelimella, tilaus tallentuu ja varasto vähenee.
- Tilauksen tila "Peruttu" palauttaa tuotteet varastoon (trigger `orders_restock`).
- Maksu ei ole vielä käytössä (payment_provider = 'demo').

## Massamuokkaus ja muutoshistoria
- `bulk_update_products(ids, action, value)`: varasto (aseta / ±), hinta ±%, alennus %, poista alennus, näytä / piilota. RLS pätee (vain henkilökunta).
- `audit_log`: triggerit tallentavat jokaisen tuotteen, kategorian, merkin ja tilauksen muutoksen (kuka, milloin, vanha → uusi). Vain omistaja (`staff.role = 'owner'`) näkee historian.
- `categories.fields` (jsonb): kategorian omat tuotekentät `[{"fi","sv"}]`; arvot tallentuvat tuotteen `specs` / `specs_sv` -sarakkeisiin.
- `contact_messages.handled_at`: milloin viesti merkittiin käsitellyksi paneelissa.
- `products.name_en`, `products.description_en`, `categories.name_en` ja `fields[].en`: englanninkieliset tekstit; tyhjänä käännetään automaattisesti (`assets/js/i18n-en.js`).
