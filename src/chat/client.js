/**
 * Talks to the customer-agent engine. Everything that depends on the API's
 * shape is in this file, so a change there is a change here only.
 *
 * POST {api}/web/v1/chat   { business_id, session_id, message_id, text, lang, page }
 *   200 -> { replies: [plain text], handoff, handoff_reason, lang }
 *   `replies` is empty for a repeated message, or when a person has the chat.
 * POST {api}/web/v1/erase  { business_id, session_id } -> { ok: true }
 * No cookies are sent. `lang` is the language of the page, only a hint: the
 * engine answers in the language the visitor writes.
 */

export const BUSINESS_ID = 'emonpro';
export const MAX_TEXT = 1000;
const TIMEOUT_MS = 30_000;

/** The API base URL, or null when the chat must stay off. Off is the default. */
export function chatApi(enabled, api) {
  if (enabled !== 'true' || !api) return null;
  let url;
  try {
    url = new URL(api);
  } catch {
    return null;
  }
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null;
  return url.href.replace(/\/+$/, '');
}

async function post(api, path, body, fetchImpl) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(`${api}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Resolves to { replies, handoff }, or null when the engine did not answer. */
export async function sendMessage({ api, sessionId, messageId, text, page }, fetchImpl = fetch) {
  const data = await post(api, '/web/v1/chat', {
    business_id: BUSINESS_ID,
    session_id: sessionId,
    message_id: messageId,
    text: text.slice(0, MAX_TEXT),
    lang: 'en',
    page,
  }, fetchImpl);
  if (!Array.isArray(data?.replies)) return null;
  const replies = data.replies.filter((r) => typeof r === 'string' && r.trim());
  return { replies, handoff: data.handoff === true };
}

/** True only when the engine confirms that the chat was deleted. */
export async function eraseChat({ api, sessionId }, fetchImpl = fetch) {
  const data = await post(api, '/web/v1/erase', { business_id: BUSINESS_ID, session_id: sessionId }, fetchImpl);
  return data?.ok === true;
}

/**
 * Splits a reply into plain text and links. Only this site's own pages and
 * address become links; any other URL stays as plain text.
 */
export function replyParts(reply) {
  const own = /https:\/\/emonhossain\.pro(?:\/[\w\-./?=&%#]*)?(?![\w.@:-])|contact@emonhossain\.pro/g;
  const parts = [];
  let last = 0;
  for (const m of reply.matchAll(own)) {
    const text = m[0].replace(/[.?]+$/, '');
    if (m.index > last) parts.push({ text: reply.slice(last, m.index) });
    parts.push({ text, href: text.includes('@') ? `mailto:${text}` : text });
    last = m.index + text.length;
  }
  if (last < reply.length) parts.push({ text: reply.slice(last) });
  return parts;
}
