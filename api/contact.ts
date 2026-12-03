/**
 * POST /api/contact — Vercel Function that forwards the contact form to email via Resend.
 *
 * Env (Vercel → Settings → Environment Variables):
 *   RESEND_API_KEY  required
 *   CONTACT_TO      default boriss@bsins.rs
 *   CONTACT_FROM    default "BS INS sajt <forma@bsins.rs>" (domain must be verified in Resend)
 */

const MIN_FILL_MS = 2500; // humans don't submit a form this fast
const LANG_NAMES: Record<string, string> = { sr: 'srpski', en: 'engleski', ru: 'ruski' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  const str = (key: string, max: number) => (typeof body[key] === 'string' ? (body[key] as string).trim().slice(0, max) : '');
  const name = str('name', 120);
  const phone = str('phone', 40);
  const email = str('email', 160);
  const type = str('type', 120);
  const message = str('message', 3000);
  const lang = str('lang', 5);
  const honeypot = str('company', 200);
  const elapsed = typeof body.elapsedMs === 'number' ? body.elapsedMs : 0;

  // Bots: pretend success so they don't retry.
  if (honeypot || elapsed < MIN_FILL_MS) return json({ ok: true });

  if (name.length < 2 || (!phone && !email) || (email && !EMAIL_RE.test(email)) || body.consent !== true) {
    return json({ ok: false, error: 'invalid' }, 422);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY is not set');
    return json({ ok: false, error: 'not_configured' }, 500);
  }

  const rows: [string, string][] = [
    ['Ime', name],
    ['Telefon', phone || '—'],
    ['Email', email || '—'],
    ['Vrsta osiguranja', type || '—'],
    ['Jezik sajta', LANG_NAMES[lang] ?? lang],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nPoruka:\n${message || '—'}`;
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#0c2742">
      <h2 style="margin:0 0 16px">Novi upit sa sajta bsins.rs</h2>
      <table cellpadding="6" style="border-collapse:collapse">
        ${rows.map(([k, v]) => `<tr><td style="color:#6b7a8c">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`).join('')}
      </table>
      <p style="margin:20px 0 6px;color:#6b7a8c">Poruka:</p>
      <p style="white-space:pre-wrap;margin:0">${escapeHtml(message || '—')}</p>
    </div>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'BS INS sajt <forma@bsins.rs>',
      to: [process.env.CONTACT_TO || 'boriss@bsins.rs'],
      reply_to: email || undefined,
      subject: `Upit sa sajta: ${name}${type ? ` – ${type}` : ''}`,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.error('Resend error', res.status, await res.text());
    return json({ ok: false, error: 'send_failed' }, 502);
  }
  return json({ ok: true });
}
