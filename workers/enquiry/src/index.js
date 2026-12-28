/**
 * Contact-form delivery for emonhossain.pro.
 *
 * POST /api/enquiry -> one email to the site's inbox, with Reply-To set to the
 * visitor. Nothing is stored. "ok: true" is returned only after the email
 * service has accepted the message, and no request is ever dropped silently:
 * anything refused gets a non-200 answer, so the page can show the visitor
 * other ways to send the same words.
 */

const MAX_BODY_BYTES = 10_000;
const MIN_FILL_MS = 2_000;
const LIMITS = { name: 100, email: 254, business: 120, topic: 100, message: 1500 };

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

/** Single-line fields: control characters (including CR/LF) become spaces. */
const line = (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim() : '');
/** The message keeps its line breaks and nothing else unprintable. */
const text = (v) =>
  typeof v === 'string'
    ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim()
    : '';

const EMAIL = /^[^\s@<>(),;:"\\[\]]+@[^\s@<>(),;:"\\[\]]+\.[^\s@<>(),;:"\\[\]]{2,}$/;

export function validate(input) {
  const data = {
    name: line(input?.name),
    email: line(input?.email),
    business: line(input?.business),
    topic: line(input?.topic) || 'Something else',
    message: text(input?.message),
  };
  const fields = [];
  if (!data.name) fields.push('name');
  if (!EMAIL.test(data.email)) fields.push('email');
  if (!data.message) fields.push('message');
  for (const [key, max] of Object.entries(LIMITS)) {
    if (data[key].length > max && !fields.includes(key)) fields.push(key);
  }
  return { data, fields };
}

export function compose(data, env) {
  return {
    from: { email: env.MAIL_FROM, name: 'emonhossain.pro contact form' },
    to: env.MAIL_TO,
    replyTo: { email: data.email, name: data.name },
    subject: `${data.topic} - enquiry from ${data.name}`,
    text: [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      ...(data.business ? [`Business: ${data.business}`] : []),
      `Interested in: ${data.topic}`,
      '',
      data.message,
      '',
      '-- ',
      'Sent from the contact form on emonhossain.pro. Reply to this email to answer the visitor.',
    ].join('\n'),
  };
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return json(405, { ok: false, error: 'method' }, { allow: 'POST' });

    // Another site's page cannot use this form. A missing Origin is let through:
    // some privacy settings strip it, and a bot could forge it anyway.
    const origin = request.headers.get('origin');
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim());
    if (origin !== null && !allowed.includes(origin)) return json(403, { ok: false, error: 'origin' });
    if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) {
      return json(415, { ok: false, error: 'type' });
    }

    if (env.LIMITER) {
      const key = request.headers.get('cf-connecting-ip') || 'unknown';
      const { success } = await env.LIMITER.limit({ key });
      if (!success) return json(429, { ok: false, error: 'rate' }, { 'retry-after': '60' });
    }

    if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return json(413, { ok: false, error: 'size' });
    let input;
    try {
      const raw = await request.text();
      if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json(413, { ok: false, error: 'size' });
      input = JSON.parse(raw);
    } catch {
      return json(400, { ok: false, error: 'json' });
    }

    // Spam checks: a hidden field people never see, and a form sent faster than
    // anyone can type. Both answer 422, never a false "sent".
    if (line(input?.website) || !(Number(input?.elapsedMs) >= MIN_FILL_MS)) {
      return json(422, { ok: false, error: 'spam' });
    }

    const { data, fields } = validate(input);
    if (fields.length) return json(400, { ok: false, error: 'fields', fields });

    try {
      await env.EMAIL.send(compose(data, env));
    } catch (e) {
      // The code only. Visitor details never go to the logs.
      console.error('enquiry email failed:', e?.code || e?.name || 'unknown');
      return json(502, { ok: false, error: 'delivery' });
    }
    return json(200, { ok: true });
  },
};
