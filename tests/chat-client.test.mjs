import test from 'node:test';
import assert from 'node:assert/strict';
import { chatApi, sendMessage, eraseChat, replyParts } from '../src/chat/client.js';

const API = 'https://agent.example';
const msg = { api: API, sessionId: 's1', messageId: 'm1', text: 'Hello', page: '/services/' };
const respond = (body, ok = true) => async () => ({ ok, json: async () => body });

test('the chat is off unless the flag is "true" and the URL is https', () => {
  assert.equal(chatApi(undefined, undefined), null);
  assert.equal(chatApi('true', undefined), null);
  assert.equal(chatApi('false', API), null);
  assert.equal(chatApi('1', API), null);
  assert.equal(chatApi('true', 'http://agent.example'), null);
  assert.equal(chatApi('true', 'not a url'), null);
  assert.equal(chatApi('true', `${API}/`), API);
  assert.equal(chatApi('true', 'http://localhost:8787'), 'http://localhost:8787');
});

test('a message carries this unit only, and no cookies', async () => {
  let call;
  const r = await sendMessage(msg, async (url, init) => {
    call = { url, init };
    return { ok: true, json: async () => ({ replies: ['Hi', 'There'], handoff: true, handoff_reason: 'x', lang: 'en' }) };
  });
  assert.deepEqual(r, { replies: ['Hi', 'There'], handoff: true });
  assert.equal(call.url, `${API}/web/v1/chat`);
  assert.equal(call.init.credentials, 'omit');
  assert.deepEqual(JSON.parse(call.init.body), {
    business_id: 'emonpro', session_id: 's1', message_id: 'm1', text: 'Hello', lang: 'en', page: '/services/',
  });
});

test('errors, unknown shapes and network failures all give null', async () => {
  assert.equal(await sendMessage(msg, respond({ error: 'off' }, false)), null);
  assert.equal(await sendMessage(msg, respond({ reply: 'old shape' })), null);
  assert.equal(await sendMessage(msg, respond(null)), null);
  assert.equal(await sendMessage(msg, async () => { throw new Error('offline'); }), null);
});

test('an empty list of replies is an answer, not a failure', async () => {
  assert.deepEqual(await sendMessage(msg, respond({ replies: [], handoff: false })), { replies: [], handoff: false });
  assert.deepEqual(await sendMessage(msg, respond({ replies: ['  ', 'Hi', 5] })), { replies: ['Hi'], handoff: false });
});

test('deletion counts only when the engine confirms it', async () => {
  assert.equal(await eraseChat(msg, respond({ ok: true })), true);
  assert.equal(await eraseChat(msg, respond({})), false);
  assert.equal(await eraseChat(msg, respond({ ok: true }, false)), false);
});

test('only this site becomes a link', () => {
  const links = (s) => replyParts(s).filter((p) => p.href).map((p) => p.href);
  assert.deepEqual(links('See https://emonhossain.pro/contact/. Or contact@emonhossain.pro.'),
    ['https://emonhossain.pro/contact/', 'mailto:contact@emonhossain.pro']);
  assert.deepEqual(links('https://emonhossain.pro.evil.com/x https://evil.com javascript:alert(1)'), []);
  assert.deepEqual(links('https://emonhossain.pro@evil.com'), []);
  const s = 'Go to https://emonhossain.pro/services/ now.';
  assert.equal(replyParts(s).map((p) => p.text).join(''), s);
});
