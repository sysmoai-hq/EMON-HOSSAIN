import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

const good = { name: 'Test Visitor', email: 'visitor@example.com', business: 'Example Ltd', topic: '1:1 Consultation', message: 'Line one\nLine two', website: '', elapsedMs: 9000 };

function env(over = {}) {
  const sent = [];
  return {
    sent,
    MAIL_FROM: 'website@forms.emonhossain.pro',
    MAIL_TO: 'contact@emonhossain.pro',
    ALLOWED_ORIGINS: 'https://emonhossain.pro,https://www.emonhossain.pro',
    EMAIL: { send: async (m) => { sent.push(m); return { messageId: 'test' }; } },
    LIMITER: { limit: async () => ({ success: true }) },
    ...over,
  };
}
const post = (body, headers = {}) =>
  new Request('https://emonhossain.pro/api/enquiry', {
    method: 'POST',
    headers: { origin: 'https://emonhossain.pro', 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const call = async (req, e) => {
  const res = await worker.fetch(req, e);
  return { status: res.status, body: await res.json() };
};

test('a valid enquiry is emailed to the inbox, with Reply-To set to the visitor', async () => {
  const e = env();
  assert.deepEqual(await call(post(good), e), { status: 200, body: { ok: true } });
  assert.equal(e.sent.length, 1);
  const [m] = e.sent;
  assert.equal(m.to, 'contact@emonhossain.pro');
  assert.equal(m.from.email, 'website@forms.emonhossain.pro');
  assert.deepEqual(m.replyTo, { email: 'visitor@example.com', name: 'Test Visitor' });
  assert.match(m.subject, /1:1 Consultation/);
  assert.match(m.text, /Line one\nLine two/);
  assert.match(m.text, /Business: Example Ltd/);
});

test('Bangla text arrives unchanged', async () => {
  const e = env();
  await call(post({ ...good, name: 'রহিম', message: 'আমি একটা কনসালটেশন চাই।' }), e);
  assert.match(e.sent[0].text, /আমি একটা কনসালটেশন চাই।/);
  assert.match(e.sent[0].subject, /রহিম/);
});

test('"sent" is never claimed when the email service refuses', async () => {
  const quiet = console.error; const logged = []; console.error = (...a) => logged.push(a.join(' '));
  const e = env({ EMAIL: { send: async () => { throw Object.assign(new Error('visitor@example.com'), { code: 'E_SENDER_NOT_VERIFIED' }); } } });
  const r = await call(post(good), e);
  console.error = quiet;
  assert.deepEqual(r, { status: 502, body: { ok: false, error: 'delivery' } });
  assert.doesNotMatch(logged.join(), /visitor@example\.com|Line one/, 'no visitor details in logs');
});

test('a missing email binding is a failure, not a success', async () => {
  const quiet = console.error; console.error = () => {};
  const r = await call(post(good), env({ EMAIL: undefined }));
  console.error = quiet;
  assert.equal(r.status, 502);
});

test('bad fields are named and nothing is sent', async () => {
  for (const [patch, field] of [
    [{ name: '  ' }, 'name'], [{ email: 'nope' }, 'email'], [{ email: 'a@b.co, c@d.co' }, 'email'],
    [{ message: '' }, 'message'], [{ message: 'x'.repeat(1501) }, 'message'], [{ name: 'x'.repeat(101) }, 'name'], [{ email: undefined }, 'email'],
  ]) {
    const e = env();
    const r = await call(post({ ...good, ...patch }), e);
    assert.equal(r.status, 400); assert.deepEqual(r.body.fields, [field]); assert.equal(e.sent.length, 0);
  }
});

test('line breaks cannot be smuggled into the subject or names', async () => {
  const e = env();
  await call(post({ ...good, name: 'A\r\nBcc: x@example.com', topic: 'T\nX: y' }), e);
  assert.doesNotMatch(e.sent[0].subject, /[\r\n]/);
  assert.doesNotMatch(e.sent[0].replyTo.name, /[\r\n]/);
});

test('spam checks refuse openly: hidden field, instant submit, missing timer', async () => {
  for (const patch of [{ website: 'http://spam.example' }, { elapsedMs: 50 }, { elapsedMs: undefined }]) {
    const e = env();
    assert.deepEqual(await call(post({ ...good, ...patch }), e), { status: 422, body: { ok: false, error: 'spam' } });
    assert.equal(e.sent.length, 0);
  }
});

test('rate limit, foreign origin, wrong method, type, size and JSON are refused', async () => {
  const cases = [
    [post(good), env({ LIMITER: { limit: async () => ({ success: false }) } }), 429],
    [post(good, { origin: 'https://evil.example' }), env(), 403],
    [new Request('https://emonhossain.pro/api/enquiry'), env(), 405],
    [post(good, { 'content-type': 'text/plain' }), env(), 415],
    [post({ ...good, message: 'x'.repeat(11_000) }), env(), 413],
    [post('{not json'), env(), 400],
    [post('null'), env(), 422],
  ];
  for (const [req, e, status] of cases) {
    assert.equal((await call(req, e)).status, status);
    assert.equal(e.sent.length, 0);
  }
});

test('a visitor whose browser strips Origin still gets through', async () => {
  const req = post(good); req.headers.delete('origin');
  const e = env();
  assert.equal((await call(req, e)).status, 200);
  assert.equal(e.sent.length, 1);
});
