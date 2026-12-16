# iGlobal Store – Supabase

Projekti: `iglobal store` (eu-west-1). Hallintapaneeli: `admin/` (kirjautuminen Supabase Authilla).

Taulut: `categories`, `brands`, `products`, `product_images`, `orders`, `order_items`, `staff`.
Kuvat: storage-bucket `product-images` (julkinen luku, vain henkilökunta kirjoittaa).

Oikeudet (RLS):
- Vierailija näkee vain näkyvät tuotteet/kategoriat, merkit ja kuvat. Ei pääsyä tilauksiin.
- Kirjautunut käyttäjä, joka on `staff`-taulussa (owner/staff), voi muokata tuotteita, kategorioita, merkkejä ja kuvia sekä lukea ja päivittää tilauksia.

Uuden käyttäjän lisääminen: Supabase → Authentication → Users → Add user, sitten
`insert into public.staff (user_id, role) select id, 'owner' from auth.users where email = '...';`
