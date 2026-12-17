// iGlobal – sähköpostit (Resend): yhteydenottolomakkeet + tilausilmoitukset.
// Salaisuudet (Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY  Resend-avain (pakollinen lähetykseen)
//   NOTIFY_EMAIL    kenelle kaupan ilmoitukset menevät
//   MAIL_FROM       lähettäjä vahvistetusta domainista, esim. "iGlobal Solution <noreply@iglobal.fi>".
//                   Jos puuttuu, käytetään Resendin testiosoitetta eikä asiakkaalle lähetetä vahvistusta.
import { createClient } from 'npm:@supabase/supabase-js@2';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const KEY = Deno.env.get('RESEND_API_KEY');
const TO = Deno.env.get('NOTIFY_EMAIL');
const FROM = Deno.env.get('MAIL_FROM') || 'iGlobal demo <onboarding@resend.dev>';
const CUSTOMER_MAIL = !!Deno.env.get('MAIL_FROM');
const ORIGINS = (Deno.env.get('ALLOWED_ORIGINS') || 'https://kentjared714.github.io,https://www.iglobal.fi,https://iglobal.fi').split(',');

const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && (ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin)) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const clip = (s: unknown, n: number) => String(s ?? '').trim().slice(0, n);
const isEmail = (s: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
const eur = (n: number) => Number(n).toLocaleString('fi-FI', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

async function ipHash(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('iglobal:' + ip));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function send(to: string, subject: string, html: string, replyTo?: string) {
  if (!KEY) throw new Error('RESEND_API_KEY missing');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

const wrap = (title: string, inner: string) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#231F20">
  <div style="background:#E03824;color:#fff;padding:16px 20px;border-radius:12px 12px 0 0;font-weight:700;font-size:18px">iGlobal Solution</div>
  <div style="border:1px solid #eee;border-top:0;padding:20px;border-radius:0 0 12px 12px"><h2 style="margin:0 0 14px;font-size:20px">${title}</h2>${inner}</div></div>`;
const table = (rows: [string, string][]) => `<table style="border-collapse:collapse;width:100%">${rows.map(([k, v]) =>
  `<tr><td style="padding:6px 10px 6px 0;color:#777;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>`;

// ---------- Yhteydenotto / huoltolomake ----------
async function contact(b: any, req: Request) {
  // Botit: piilokenttä täytetty tai lomake lähetetty alle 3 s sivun latauksesta → hyväksytään hiljaa, ei tallenneta.
  if (clip(b.hp, 200) || !(Number(b.elapsed) >= 3000)) return { ok: true };
  const name = clip(b.name, 200), email = clip(b.email, 200), phone = clip(b.phone, 50), subject = clip(b.subject, 120) || 'Yhteydenotto';
  if (!name || !isEmail(email)) return { ok: false, error: 'INVALID', status: 400 };
  const fields: [string, string][] = (Array.isArray(b.fields) ? b.fields : []).slice(0, 15)
    .map((f: any) => [clip(f?.label, 80), clip(f?.value, 4000)] as [string, string]).filter(([k, v]) => k && v);
  const ip = await ipHash(req);
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await sb.from('contact_messages').select('id', { count: 'exact', head: true }).eq('ip_hash', ip).gte('created_at', since);
  if ((count ?? 0) >= 3) return { ok: false, error: 'RATE_LIMIT', status: 429 };
  const { data: row, error } = await sb.from('contact_messages').insert({ subject, name, email, phone: phone || null, fields, ip_hash: ip }).select('id').single();
  if (error) throw error;
  if (!TO) throw new Error('NOTIFY_EMAIL missing');
  await send(TO, `${subject} – ${name}`, wrap(esc(subject), table(fields) + `<p style="color:#777;font-size:13px;margin-top:18px">Vastaa tähän viestiin, niin vastaus menee suoraan asiakkaalle (${esc(email)}).</p>`), email);
  await sb.from('contact_messages').update({ emailed_at: new Date().toISOString() }).eq('id', row.id);
  return { ok: true };
}

// ---------- Tilausilmoitus ----------
const CT: Record<string, Record<string, string>> = {
  fi: { s: 'Tilausvahvistus', h: 'Kiitos tilauksestasi!', no: 'Tilausnumero', ship: 'Toimitus', tot: 'Yhteensä', foot: 'Otamme yhteyttä, kun tilauksesi on lähetetty. Kysyttävää? Vastaa tähän viestiin tai soita 0300-472328.' },
  sv: { s: 'Orderbekräftelse', h: 'Tack för din beställning!', no: 'Ordernummer', ship: 'Leverans', tot: 'Totalt', foot: 'Vi hör av oss när din beställning har skickats. Frågor? Svara på det här meddelandet eller ring 0300-472328.' },
  en: { s: 'Order confirmation', h: 'Thank you for your order!', no: 'Order number', ship: 'Delivery', tot: 'Total', foot: "We'll let you know when your order has shipped. Questions? Reply to this email or call 0300-472328." },
};
async function order(b: any) {
  const no = Number(b.order_number), email = clip(b.email, 200);
  if (!no || !isEmail(email)) return { ok: false, error: 'INVALID', status: 400 };
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { data: o, error: oe } = await sb.from('orders').select('*, order_items(*)').eq('order_number', no).eq('customer_email', email)
    .is('notified_at', null).gte('created_at', since).maybeSingle();
  if (oe) throw oe;
  if (!o) return { ok: true }; // jo ilmoitettu, vanha tai väärä → ei mitään
  // Merkitään ensin, jotta sama tilaus ei lähde kahdesti.
  const { data: claimed, error: ce } = await sb.from('orders').update({ notified_at: new Date().toISOString() }).eq('id', o.id).is('notified_at', null).select('id');
  if (ce) throw ce;
  if (!claimed?.length) return { ok: true };
  const items = o.order_items.map((i: any) => `<tr><td style="padding:6px 0">${esc(i.quantity)} × ${esc(i.product_name)}</td><td style="padding:6px 0;text-align:right">${eur(i.unit_price * i.quantity)}</td></tr>`).join('');
  const addr = o.shipping_address ? `${o.shipping_address.street}, ${o.shipping_address.zip} ${o.shipping_address.city}` : '–';
  const sum = (t: Record<string, string>) => `<table style="border-collapse:collapse;width:100%">${items}
    <tr><td style="padding:6px 0;color:#777">${t.ship}: ${esc(o.shipping_method)}</td><td style="padding:6px 0;text-align:right">${eur(o.shipping_cost)}</td></tr>
    <tr><td style="padding:10px 0;font-weight:700;border-top:1px solid #eee">${t.tot}</td><td style="padding:10px 0;text-align:right;font-weight:700;border-top:1px solid #eee">${eur(o.total)}</td></tr></table>`;
  try {
  if (TO) await send(TO, `Uusi tilaus #${o.order_number} – ${eur(o.total)}`, wrap(`Uusi tilaus #${o.order_number}`,
    table([['Asiakas', o.customer_name], ['Sähköposti', o.customer_email], ['Puhelin', o.customer_phone || '–'], ['Osoite', addr], ['Lisätiedot', o.notes || '–'], ['Maksu', `${o.payment_provider} ${o.payment_reference || ''}`]]) +
    `<h3 style="margin:18px 0 6px;font-size:16px">Tuotteet</h3>` + sum(CT.fi)), o.customer_email);
  if (CUSTOMER_MAIL) {
    const t = CT[b.lang] || CT.fi;
    await send(o.customer_email, `${t.s} #${o.order_number}`, wrap(t.h, `<p>${t.no}: <b>${o.order_number}</b></p>${sum(t)}<p style="color:#777;font-size:13px;margin-top:18px">${t.foot}</p>`), TO);
  }
  } catch (e) { // lähetys epäonnistui → sallitaan uusi yritys
    await sb.from('orders').update({ notified_at: null }).eq('id', o.id);
    throw e;
  }
  return { ok: true };
}

Deno.serve(async req => {
  const h = { ...cors(req.headers.get('origin')), 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return new Response('{"ok":false}', { status: 405, headers: h });
  try {
    const b = await req.json();
    const r: any = b?.type === 'contact' ? await contact(b, req) : b?.type === 'order' ? await order(b) : { ok: false, error: 'INVALID', status: 400 };
    return new Response(JSON.stringify({ ok: r.ok, error: r.error }), { status: r.status || (r.ok ? 200 : 400), headers: h });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ ok: false, error: 'SEND_FAILED' }), { status: 500, headers: h });
  }
});
