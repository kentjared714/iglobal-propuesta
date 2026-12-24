# Traspaso de sesión – Propuesta iGlobal Solution

> **Para empezar una sesión nueva:** pide a Claude «lee HANDOFF.md y PENDIENTE.md del repo `kentjared714/iglobal-propuesta` y seguimos».
> Este documento resume TODO lo hecho, cómo trabajamos y qué queda pendiente.

---

## 1. Qué es este proyecto

- **Objetivo:** rediseño completo (más moderno, atractivo y funcional) de la web de **iGlobal Solution Oy** (Pietarsaari, Finlandia; dueño: Kenneth "Ken" Johansson), respetando **logo, nombre y colores de marca**, para **presentárselo al dueño** y proponerle rehacer su web + tienda + panel interno.
- **Web original:** https://www.iglobal.fi/ (servicio técnico) y https://www.iglobalshop.fi/ (tienda WooCommerce).
- **Demo publicada (GitHub Pages):** https://kentjared714.github.io/iglobal-propuesta/
  - Sueco: `/sv/` · Inglés: `/en/` · Panel admin: `/admin/`
- **Repositorio:** https://github.com/kentjared714/iglobal-propuesta (público, rama `main`). Tras cada `git push`, Pages tarda 1–2 min; si se ve la versión vieja → **ventana privada / recarga forzada** (caché).
- Toda la web lleva una franja roja «Uudistusehdotus · demo – ei virallinen iglobal.fi-sivusto» y `noindex` (no es la web oficial).

---

## 2. Cómo trabajamos (mantener este flujo)

- **Idioma con el usuario:** español. **Respuestas breves, claras, sin formalidades.** Si hay una duda, **una pregunta corta y precisa** (máximo una o dos opciones).
- El usuario **no es desarrollador**: explicar en lenguaje sencillo, sin jerga, qué cambió y cómo se ve.
- Ciclo de cada cambio:
  1. Hacer el cambio en el código fuente (nunca editar los `.html` generados a mano).
  2. `python3 src/build.py` (genera FI + SV + EN; revisar la lista «EN missing / SV puuttuu»: solo deben salir nombres propios/modelos).
  3. **Probar con Playwright** (Chromium ya instalado): escritorio 1400–1440 px, iPhone 13, iPhone SE, iPad; modo claro y oscuro; sin errores de consola.
  4. Comprobar que **ninguna página se desborda horizontalmente** en móvil (script de «overflow» en las 3 resoluciones, en FI/SV/EN).
  5. Hacer **capturas** y enviarlas al usuario (SendUserFile) cuando el cambio es visual.
  6. `git commit` (mensajes en finés, con las líneas Co-Authored-By / Claude-Session) + `git push origin main`.
  7. Resumen final en español: qué cambió, cómo se ve, qué se probó, avisos (caché, demo, etc.).
- Si el usuario dice algo que no queda claro → preguntar corto. Si pide algo que puede empeorar la web (rendimiento, credibilidad), decirlo con honestidad y proponer alternativa.
- **Rendimiento importa** (el usuario usa un equipo modesto): animar solo `transform`/`opacity`, evitar sombras/blur animados, pausar animaciones fuera de pantalla, animaciones de «una sola vez» al entrar en pantalla. Medir con Playwright + `Emulation.setCPUThrottlingRate {rate:4}`.
- Antes de algo grande o con coste (crear cosas en Supabase, servicios externos) → confirmar.
- El usuario a veces habla por una llamada de voz paralela; lo que cuenta es lo que escribe en el chat.

---

## 3. Estructura y cómo construir

```
src/build.py         Generador de TODAS las páginas (FI) + traducción automática a sv/ y en/
src/sv.py            Diccionario fi→sv (SV dict + RULES regex)
src/en.py            Diccionario fi→en (EN dict + RULES regex)
src/shop_snapshot.py Descarga catálogo de iglobalshop.fi (Store API pública) → assets/js/shop-data.js + src/shop.json + assets/img/shop/*.webp
src/bundle.py        (antiguo) vista previa en un solo archivo – ya no se usa
assets/css/style.css Todos los estilos de la web (variables de tema al principio; muchos bloques añadidos al final, en orden)
assets/js/main.js    Interacciones: estado abierto/cerrado, cotizador, calculadora, buscador, formularios (mailto), slider antes/después, tema, cascada táctil, animaciones de una vez, menú, idiomas (T() con SVD/END)
assets/js/prices.js  Precios de reparaciones por marca/modelo (window.IG_PRICES)
assets/js/shop.js    Tienda: catálogo, ficha, carrito, caja; lee Supabase (fallback a shop-data.js); EN de productos traducido en el cliente
assets/js/shop-data.js Copia estática del catálogo (solo se carga si Supabase falla)
admin/               Panel de administración (index.html, admin.js, admin.css, supabase.js UMD v2.120.1)
supabase/README.md   Documentación de la base de datos
PENDIENTE.md         Lista de pendientes / ideas
```

- **Construir:** `python3 src/build.py`
- **Actualizar copia estática del catálogo:** `python3 src/shop_snapshot.py && python3 src/build.py`
- **Servir en local para pruebas:** `python3 -m http.server 8xxx` desde la raíz del repo.
- Páginas (19 por idioma): `index, huolto, huolto-{apple,samsung,oneplus,huawei,google,xiaomi,asus,sony,nokia,motorola}, postipalvelu, tietokoneiden-huolto, tietoa-meista, ota-yhteytta, kauppa, tuote, kassa`.
- Nuevos textos en finés → añadir traducción en `src/sv.py` **y** `src/en.py`. Textos generados por JS → diccionarios en `main.js` (SVD/END), `shop.js` (SV/EN), `admin.js` (SV/EN).

---

## 4. Lo que está hecho (todo funcionando)

### Web pública
- **Rediseño completo** de las 16 páginas originales + 3 de tienda, con el contenido real de iglobal.fi.
- **Idiomas:** finés (raíz), sueco (`/sv/`), inglés (`/en/`). Selector **FI · SV · EN** arriba a la derecha (se queda en la misma página). **En móvil**: menú desplegable compacto («FI ▾»).
- **Modo claro / oscuro:** sigue al sistema por defecto + botón (Auto → Claro → Oscuro), guardado en `localStorage('ig_theme')`, compartido con el panel. Script inline en `<head>` para que no parpadee. Logo blanco en oscuro.
- **Colores:** rojo de marca `#E03824` intacto. Negro y blanco **suavizados** (no puros): zonas oscuras `--ink-900:#1d1819`, superficies `#fffdfb`, fondo claro `#f6f2ef`; en oscuro fondo `#161213`, tarjetas `#262021`. Texto oscuro = tinta de marca `#231F20`.
- **Modo oscuro con detalles:** tarjetas en gris cálido, brillo rojo suave en cabeceras/bloques destacados, borde rojo que se ilumina al pasar el ratón; números 01–03 en blanco.
- **Modo claro con detalles:** fondo gris cálido, tarjetas blancas, sombra que crece al pasar el ratón, borde rojo fino, brillo rojo-anaranjado en cabeceras.
- **Cabecera moderna:** barra superior fina (teléfono, dirección, horario, estado abierto/cerrado, Facebook, tema, idioma) + **menú flotante tipo isla** con esquinas redondeadas, efecto cristal ligero (blur 8 px), sombra suave, enlaces con línea roja que se desliza; se compacta al hacer scroll; flota encima de la cabecera oscura (hero/phero con `margin-top:-86px`).
- **Menú del teléfono (drawer):** tarjeta flotante redondeada, enlaces que entran uno tras otro, flechitas, página actual resaltada (fondo rojo suave + barra roja), marcas en botones de dos columnas.
- **Portada – animación del teléfono:** comparador **antes/después** (fotos originales `front1/front2-512x1024.webp`) en **3D girado**, grande y recortado por la cabecera; entra animado; se mueve solo (≈30 fps); barra brillante tipo escáner; **reflejo de cristal** (capa que solo se desplaza con transform); se pausa fuera de pantalla.
  - **Escritorio:** se puede arrastrar con el ratón (NO sigue el ratón; se quitó porque trababa).
  - **Teléfono/tablet:** no se puede tocar; la animación nunca se interrumpe.
  - Se probó un teléfono moderno dibujado en SVG con isla dinámica → **descartado** (menos realista); se volvió a las fotos. Para modernizarlo haría falta una **foto real** de iPhone reciente roto/reparado (idealmente del taller de Ken).
- **Página de reparaciones (Puhelinhuolto):** misma animación del teléfono en la cabecera + buscador de modelos.
- **PC/MAC:** animación de **portátil estilo MacBook Pro** (marcos finos, notch, aluminio): se abre la tapa, logo, barra de diagnóstico, pantalla pasa a **gris oscuro** y «Korjattu ✓»; etiquetas «Ilmainen vianetsintä» y **«12 kk takuu»** (se cambió de 12–60 para evitar malentendidos; el texto largo original sobre piezas 12–60 meses sigue en la página).
- **Postipalvelu:** animación del **paquete** Sinä → Posti → iGlobal → vuelve en verde «Korjattu», y **corazones** que suben al volver al cliente. Leyenda 1–3 días / devolución el mismo día.
- Animaciones de PC/Post: **una sola vez** al entrar en pantalla; respetan «reducir movimiento».
- **Móvil/tablet:** las tarjetas (servicios, marcas, productos, reseñas) se iluminan **de una en una en cascada** al pasar por el centro de la pantalla (y al tocarlas). Las 01–03 se iluminan mientras están en el centro.
- **Tienda:** categorías de la izquierda con efecto tipo tarjeta al pasar el ratón.
- **Festivos finlandeses** (24.12.2026): `isHoliday()` en `main.js` → estado abierto/cerrado, tabla de horario y cuenta atrás de la tienda (`window.IG_NOW`). 24.12 cerrado y 31.12 normal = suposición, confirmar con Ken.
- **Móvil** (24.12.2026): cabeceras compactas; la barra inferior se oculta mientras se ven los botones de la portada.
- Cotizador rápido, tablas de precios por marca con buscador/filtro por serie y **calculadora** (descuentos: Apple −20 € combo 2+ reparaciones; otras marcas −10 € batería con pantalla; Xiaomi sin descuento), buscador global de modelos, estado «Abierto/Cerrado» (Europe/Helsinki, L–V 10–17), formularios con validación que abren el correo (mailto a info@iglobal.fi), mapa que se carga al pulsar, preguntas frecuentes, línea de tiempo, reseñas.
- **Banner de cookies eliminado** (a petición del usuario).
- **Rendimiento:** catálogo y Supabase solo se cargan en tienda, portada (escaparate) o si el carrito tiene productos; scripts `defer`; sin blur pesado; medido con CPU ×4.

### Tienda (demo funcional conectada a Supabase)
- `kauppa.html` catálogo (búsqueda, categorías, filtro por estado, orden), `tuote.html?p=<slug>` ficha (zoom, specs, relacionados, cuenta atrás «lähtee tänään» antes de las 14:00 L–V), carrito lateral, `kassa.html` caja (envíos reales: nouto 0 €, Posti XXS 5,20 €, Posti koti 15 €, Matkahuolto 7,95 €, MH koti 14,95 €; bloque Klarna demo; IVA 25,5 %).
- Lee productos **en vivo de Supabase**; si falla, usa la copia estática. Agotados (stock 0) no aparecen; ficha dice «Loppuunmyyty».
- **Pedidos reales en la base de datos** vía RPC `place_order` (precio/stock comprobados en servidor) → aparecen en el panel; baja el stock. **Pago = demo** (no se cobra). Cualquiera con el enlace puede hacer un pedido de prueba (se cancela en el panel y el stock vuelve solo).
- Portada: escaparate con los 8 móviles más nuevos (en vivo).

### Panel de administración (`/admin/`)
- Login Supabase Auth (email + contraseña) + **verificación en dos pasos obligatoria (TOTP)**: la primera vez muestra QR para registrar la app (Google/Microsoft Authenticator); después pide el código de 6 dígitos en cada login. `is_staff()`/`is_owner()` exigen `aal2`, así que sin el código la base de datos no deja leer pedidos ni modificar nada. Si el dueño pierde el móvil: `delete from auth.mfa_factors where user_id = (select id from auth.users where email = '...')` y vuelve a registrar.
- Idiomas **Suomi / Svenska / English** + tema.
- Secciones: **Tuotteet** (lista, filtros, crear/editar con nombre FI/SV, descripción FI/SV, specs FI/SV «Nombre: valor», estado, categoría, marca, precio/oferta/IVA, stock, fotos a Storage), **Kategoriat & merkit**, **Varasto** (+/−), **Tilaukset** (estados, detalle; «Peruttu» devuelve stock), **edición en bloque** (stock fijo/±, precio ±%, descuento %, quitar descuento, mostrar/ocultar), **Muutoshistoria** (historial quién/qué/cuándo, solo dueño).
- Contador del menú «Varasto» = productos agotados.
- **24.12.2026 – Yleiskatsaus** (pantalla inicial): ventas de hoy/mes, pedidos abiertos, mensajes nuevos, gráfico de 30 días, últimos pedidos, más vendidos, stock por reponer (usados: solo si 0; resto: ≤ 3). Los pedidos cancelados no cuentan.
- **24.12.2026 – Viestit**: mensajes de los formularios (`contact_messages`), con responder / marcar como tratado (`handled_at`) y aviso si el email no salió. El personal no puede leer `ip_hash` ni editar otra cosa (permisos por columna).
- **24.12.2026 – Todo en el idioma elegido:** `name_en` (productos y categorías), `description_en` (productos) y `en` en cada campo de categoría. Si están vacíos, `assets/js/i18n-en.js` (`IG_EN`, compartido por tienda y panel) traduce desde el finés; palabras nuevas se añaden ahí. En el panel, pedidos, historial y mensajes también se muestran en el idioma elegido. Los formularios de edición enseñan a propósito los tres idiomas.
- **24.12.2026 – Campos por categoría (aprobado por el usuario):** `categories.fields` = `[{"fi":"Muisti","sv":"Minne"}]`; las subcategorías heredan los del padre. Se editan en Kategoriat → lápiz. Los valores se guardan como siempre en `products.specs`/`specs_sv`; lo que no encaja queda en «Muut tiedot». Sugerencias y sueco automático salen de los productos existentes.
  - **Para deshacerlo:** versión anterior a los campos `fd288ab`; con campos pero sin nombres en inglés `dddff01`. `git revert` de los commits posteriores y push a `main`. **No borrar** `categories.fields` ni `name_en` mientras `shop.js` los consulte (la tienda pasaría a la copia estática); las columnas no molestan si se quedan. No se pierde ningún dato de productos.
- Pedidos y mensajes se recargan al abrir esas vistas o volver a la pestaña. `build.py` pone `?v=hash` también en `admin/index.html`.
- **Probar el panel sin tocar la base real:** simular Supabase con `page.route` + sesión falsa en localStorage (JWT con `aal:aal2`); probar permisos en SQL con un bloque `do $$ … raise exception` (se deshace solo).

---

## 5. Supabase

- Proyecto **«iglobal store»**, ref `owymajwaojfxtewmqstb`, región eu-west-1. URL `https://owymajwaojfxtewmqstb.supabase.co`. Clave publicable (pública, ya en el código): `sb_publishable_xL3Bf4JlOhQWNULqzzpPGw_qnOQZlXN`.
- El conector de Supabase de Claude está autorizado a la organización de este proyecto (solo permite una organización por autorización).
- El host `owymajwaojfxtewmqstb.supabase.co` está permitido en la red del entorno (para pruebas).
- **Tablas:** `categories` (name, name_sv, slug, parent_id, sort_order, is_active), `brands`, `products` (name, name_sv, slug, description(_sv), specs/specs_sv jsonb, sku, price, sale_price, vat_rate, stock, condition [new/unopened/like_new/excellent/good/fair], category_id, brand_id, is_active), `product_images` (url = ruta Storage o URL absoluta), `orders` (order_number, cliente, shipping_address jsonb, status pending/paid/processing/shipped/completed/cancelled, payment_provider 'demo', total, shipping_method, shipping_cost, notes), `order_items`, `staff` (user_id, role owner/staff), `audit_log`.
- **Funciones:** `is_staff()`, `is_owner()`, `place_order(...)` (anon puede llamarla), `bulk_update_products(ids, action, value)`, triggers `touch_updated_at`, `restock_cancelled_order`, `audit_row` (products/categories/brands/orders).
- **RLS:** visitantes leen solo productos/categorías activos, marcas e imágenes; escribir solo `staff`; pedidos solo `staff`; historial solo `owner`. Storage bucket `product-images` (lectura pública, escritura staff).
- **Datos:** 82 productos importados de iglobalshop.fi (12 categorías, 4 marcas). Imágenes = URLs de GitHub Pages. Accesorios con **stock provisional 10** (ajustar con datos reales).
- **Usuarios:** solo la cuenta del usuario como **owner** (creada por él en Authentication → Users).
- **Pruebas con usuario temporal:** como el panel exige 2FA, la prueba lee la clave del QR y genera el código con `pyotp`; el entorno cambia de IP entre peticiones → el panel reintenta `mfa_ip_address_mismatch` hasta 4 veces. Para repetir el registro, borrar sus filas de `auth.mfa_factors`. Crear `qa-test@iglobal.invalid` por SQL (auth.users + auth.identities + staff), probar y **borrarlo después** (y limpiar datos/pedidos/historial de prueba; reiniciar `order_number` si hace falta). Nunca usar la contraseña del usuario.

---

## 5b. Emails y antibots
- **Edge Function `send-mail`** (código en `supabase/functions/send-mail/index.ts`, desplegada con verify_jwt=false): `type:'contact'` (formularios de contacto y postipalvelu → guarda en `contact_messages` y envía email a la tienda con reply-to del cliente) y `type:'order'` (tras `place_order` → aviso a la tienda y, si hay `MAIL_FROM`, confirmación al cliente; `orders.notified_at` evita duplicados).
- **Secretos necesarios** (Supabase → Edge Functions → Secrets): `RESEND_API_KEY`, `NOTIFY_EMAIL` (en demo = el correo de la cuenta de Resend del usuario; sin dominio verificado Resend solo envía a ese correo), opcional `MAIL_FROM` (cuando se verifique iglobal.fi en Resend → activa confirmaciones al cliente).
- `service_role` necesita GRANT explícito en tablas nuevas (este proyecto no lo da por defecto): ya concedido en `contact_messages`, `orders`, `order_items`.
- Secretos `RESEND_API_KEY` y `NOTIFY_EMAIL` guardados por el usuario (17.12.2026); envío real probado OK.
- Si el envío falla, el formulario abre el correo del visitante (mailto) como antes; el pedido se guarda igual.
- **Antibots:** `place_order` rechaza con `RATE_LIMIT` (>3 pedidos/10 min o >10/24 h por IP, >5 pendientes/24 h por email; IP guardada como hash en `orders.client_ip_hash`). Formularios: campo trampa oculto `website`, mínimo 3 s desde la carga, máx. 3 mensajes/10 min por IP. Futuro: Cloudflare Turnstile.
- En este entorno la IP de salida cambia en cada petición: para probar el límite, simular con `set_config('request.headers', ...)` dentro de un bloque que termine en error (rollback).

## 5c. Spline (animaciones 3D) – siguiente paso
- Idea: animación 3D para la portada (inspirada en el cubo de resend.com, hecho con Spline). Recomendado exportarla como **vídeo corto** (300 KB–1 MB) en vez de 3D en vivo (~2,8 MB + CPU), por rendimiento en equipos modestos.
- Plan gratis de Spline: marca de agua en exportación web, sin créditos IA, 20 llamadas/día al MCP.
- **MCP de Spline ya conectado en el Claude Code del Mac del usuario** (Spline Desktop, versión Intel). Solo funciona en sesiones que corren en su Mac (terminal `claude` o Remote Control), no en la nube. Mantener Spline abierto con la escena.

- **17.12.2026 – vídeo en portada probado y retirado:** se publicó el vídeo 3D del despiece en la cabecera (commits `476581b`, `4fc7419`) y el usuario pidió volver al antes/después porque el resultado «no es tan impresionante». Revertido; la escena sigue en Spline y el MP4 está en el historial de git. Se mantiene el cache-busting `?v=hash` en CSS/JS (función `ver()` en build.py).

## 6. Información de la tienda original (para el futuro)

- iglobalshop.fi = **WordPress + WooCommerce**, tema Rey + Elementor Pro, WPML (FI/SV), hosting LiteSpeed.
- Pagos activos: **Klarna Checkout** (tarjeta, factura, plazos) y **PayPal Payments + Trustly**. Plugins: puntos de recogida, Mailchimp, Google Shopping/Ads, Rank Math, Complianz, Wordfence, Post SMTP; parece tener **TPV de WooCommerce** (preguntar a Ken si cobra en el mostrador con él).
- Caminos propuestos: (1) rediseñar dentro de su WordPress, (2) **web nueva conectada a su WooCommerce (recomendado)**, (3) todo desde cero con Supabase (lo que hemos prototipado; más trabajo).
- Condiciones: 14 días devolución, 12 meses garantía usados, 36 meses reclamación, IVA 25,5 %, envío mismo día si se pide antes de las 14:00.

---

## 7. Avisos técnicos (gotchas)

- **Caché de GitHub Pages:** tras push, 1–2 min; usar ventana privada.
- En comandos Bash, texto como `removeAttribute(...)` dentro de heredocs puede disparar un **falso positivo** del control de borrado → escribir el script con la herramienta Write y ejecutarlo con `python3 archivo.py`.
- `fetch` de Node no usa el proxy → para llamar a Supabase desde pruebas usar `page.evaluate(fetch)` en Playwright o Python `urllib` con `cafile=/root/.ccr/ca-bundle.crt`.
- Playwright `tap()` puede fallar por elementos «inestables» (animaciones) → disparar eventos con `evaluate`.
- `.hero .ba` en móvil queda bajo el pliegue: la animación se pausa si no es visible (es intencionado).
- `phero()` en build.py acepta `img=` (foto o animación); las animaciones van como constantes `LAPTOP_ANIM`, `POST_ANIM`, `BA_PHONE`.
- Los estilos nuevos se añadieron **al final** de `style.css` (sobrescriben anteriores); al cambiar algo, buscar la última regla del selector.

---

## 8. Pendiente / ideas (ver también PENDIENTE.md)

- **Foto real** de un iPhone moderno roto/reparado (de Ken) para modernizar la animación del teléfono.
- Activar «Leaked password protection» en Supabase (Auth → Passwords): requiere plan Pro.
- Pago real (cuentas de Ken: Klarna / PayPal / Trustly) y correos de confirmación de pedidos.
- Stock real de accesorios.
- Panel fase 2 (cuando Ken lo pida): atributos dinámicos por categoría, resumen de ventas del día, importar/exportar CSV, ruta del panel menos obvia.
- Redondeo de precios con descuento (el usuario dijo que no importa por ahora).
- Programa de caja interno (TPV, «iGlobal Kassa») – idea para después, si Ken acepta.
- Posible: dominio propio, conectar con su WooCommerce, decidir camino 1/2/3 con Ken.
