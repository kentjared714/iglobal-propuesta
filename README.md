# iGlobal Solution – uudistusehdotus / förnyelseförslag

**Demo:** https://kentjared714.github.io/iglobal-propuesta/

🇫🇮 Ehdotus iGlobal Solutionin verkkosivuston uudistukseksi. Kaikki nykyisen sivuston sisältö ja toiminnot säilyvät (hinnastot, postipalvelu, yhteydenotto, verkkokauppalinkit), mutta ulkoasu on moderni ja mukana on uusia toimintoja: hintalaskuri, mallihaku, korjausarvio, aukiolotila ja mobiilioptimointi. Tämä on demo – ei virallinen iglobal.fi-sivusto.

🇸🇪 Förslag till en förnyad webbplats för iGlobal Solution. Allt innehåll och alla funktioner från den nuvarande webbplatsen finns kvar (prislistor, posttjänst, kontakt, länkar till webbutiken), men med modern design och nya funktioner: priskalkylator, modellsökning, reparationsuppskattning, öppettidsstatus och mobiloptimering. Detta är en demo – inte den officiella webbplatsen iglobal.fi.

---
Tekninen / tekniskt: statisk sivusto (HTML/CSS/JS). Sivut generoidaan komennolla `python3 src/build.py`; hinnasto on tiedostossa `assets/js/prices.js`.


## Verkkokauppa (demo)
`kauppa.html`, `tuote.html`, `kassa.html` – tuotteet haetaan iglobalshop.fi:stä: `python3 src/shop_snapshot.py && python3 src/build.py`. Maksu ei ole käytössä (esittely).

## Hallintapaneeli (admin/)
Tuotteet, kategoriat & merkit, varasto ja tilaukset – suomeksi ja ruotsiksi. Tietokanta: Supabase (ks. `supabase/README.md`).
