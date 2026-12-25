const TO = 'nicksrentals716@gmail.com';
const FROM = 'forms@nicksrentalswny.com';
const SUBJECTS = {
  camper: 'Camper rental inquiry',
  cleanup: 'Yard cleanup quote request',
};
const ALLOWED = /^https:\/\/((www\.)?nicksrentalswny\.com|([a-z0-9-]+\.)?nicks-rentals\.pages\.dev)$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = { 'Vary': 'Origin' };
    if (ALLOWED.test(origin)) headers['Access-Control-Allow-Origin'] = origin;
    const reply = (status, body) => Response.json(body, { status, headers });

    if (!ALLOWED.test(origin)) return reply(403, { ok: false });
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...headers,
        'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
    }
    if (request.method !== 'POST') return reply(405, { ok: false });

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!(await env.LIMIT.limit({ key: ip })).success) return reply(429, { ok: false });

    let data;
    try {
      const raw = await request.text();
      if (raw.length > 8000) return reply(413, { ok: false });
      data = JSON.parse(raw);
    } catch { return reply(400, { ok: false }); }

    // Hidden field that people never see; bots tend to fill it in.
    if (data?.website) return reply(200, { ok: true });

    const subject = Object.hasOwn(SUBJECTS, data?.form) && SUBJECTS[data.form];
    const fields = Array.isArray(data?.fields) ? data.fields.slice(0, 10) : [];
    const clean = (value, max) => String(value ?? '').trim().slice(0, max);
    const filled = fields.filter(f => clean(f?.value, 1));
    if (!subject || filled.length < 2) return reply(400, { ok: false });

    const text = fields.map(f => `${clean(f?.label, 60)}: ${clean(f?.value, 1500) || 'Not provided'}`).join('\n');
    const contact = clean(fields.find(f => /email/i.test(f?.label))?.value, 200);
    const message = { from: { email: FROM, name: "Nick's Rentals website" }, to: TO, subject, text };
    if (/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(contact)) message.replyTo = contact;

    try {
      await env.EMAIL.send(message);
    } catch (error) {
      console.error('send failed', error.code || 'unknown');
      return reply(502, { ok: false });
    }
    return reply(200, { ok: true });
  },
};
