/**
 * Chat with Emon's AI assistant. Off by default: astro.config.mjs adds this
 * script to the site only when AI_CHAT_ENABLED and AI_CHAT_API are set at
 * build time. Nothing is sent before the visitor's first message.
 * Switch-on steps: docs/AI-CHAT.md
 */
import { sendMessage, eraseChat, replyParts } from './client.js';
import css from './widget.css?inline';

// Fixed text only. Visitor and AI messages are added as text, never as HTML.
const MARKUP = `
  <button class="ai-chat-open" id="ai-chat-open" type="button" aria-expanded="false" aria-controls="ai-chat-panel">
    Ask the AI assistant
  </button>
  <section class="ai-chat-panel" id="ai-chat-panel" role="dialog" aria-labelledby="ai-chat-title" hidden>
    <header class="ai-chat-head">
      <h2 id="ai-chat-title">Emon's AI assistant</h2>
      <button id="ai-chat-close" type="button" aria-label="Close chat">&times;</button>
    </header>
    <div class="ai-chat-log" id="ai-chat-log" role="log" tabindex="0" aria-label="Chat messages">
      <p class="ai-chat-msg is-ai">Hi, I'm Emon's AI assistant, not Emon himself. Tell me which task takes up too much of your day, and I'll suggest where to start.</p>
      <p class="ai-chat-msg is-ai" lang="bn">বাংলাতেও লিখতে পারেন।</p>
    </div>
    <p class="ai-chat-status" id="ai-chat-status" role="status"></p>
    <form class="ai-chat-form" id="ai-chat-form">
      <label class="ai-chat-sr" for="ai-chat-text">Your message</label>
      <textarea id="ai-chat-text" rows="2" maxlength="1000" placeholder="Type your message" required></textarea>
      <button type="submit" id="ai-chat-send">Send</button>
    </form>
    <p class="ai-chat-note">
      An AI answers here and can be wrong. Please don't share passwords or personal data.
      It may remember this chat so you don't have to repeat yourself.
      <a href="/privacy/">Privacy</a> &middot; <a href="/contact/">Contact Emon</a> &middot;
      <button type="button" id="ai-chat-erase">Delete chat</button>
    </p>
  </section>`;

export function start(api) {
  if (document.getElementById('ai-chat')) return;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  const root = document.createElement('div');
  root.id = root.className = 'ai-chat';
  root.innerHTML = MARKUP;
  document.body.append(root);

  const $ = (id) => document.getElementById(`ai-chat-${id}`);
  const openBtn = $('open');
  const panel = $('panel');
  const log = $('log');
  const status = $('status');
  const input = $('text');
  const sendBtn = $('send');
  const eraseBtn = $('erase');

  // The chat lives in this tab only, so it survives a page change and ends
  // when the tab closes. Storage can be blocked; the chat still works then.
  const KEY = 'ai-chat';
  const fresh = () => ({ id: crypto.randomUUID(), used: false, lines: [] });
  let chat = fresh();
  try {
    const old = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    if (typeof old?.id === 'string' && Array.isArray(old.lines)) chat = old;
  } catch {}
  const save = () => {
    try { sessionStorage.setItem(KEY, JSON.stringify(chat)); } catch {}
  };

  function show({ who, text }) {
    const p = document.createElement('p');
    p.className = `ai-chat-msg is-${who}`;
    for (const part of who === 'ai' ? replyParts(text) : [{ text }]) {
      if (part.href) {
        const a = document.createElement('a');
        a.href = part.href;
        a.textContent = part.text;
        p.append(a);
      } else p.append(part.text);
    }
    log.append(p);
    log.scrollTop = log.scrollHeight;
  }
  function add(line) {
    chat.lines = [...chat.lines, line].slice(-40);
    save();
    show(line);
  }
  chat.lines.forEach(show);

  function setOpen(open) {
    panel.hidden = !open;
    openBtn.hidden = open;
    openBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      log.scrollTop = log.scrollHeight;
      input.focus();
    } else openBtn.focus();
  }
  openBtn.addEventListener('click', () => setOpen(true));
  $('close').addEventListener('click', () => setOpen(false));
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  function setBusy(busy, note = '') {
    sendBtn.disabled = eraseBtn.disabled = busy;
    status.textContent = note;
  }

  // A message that failed keeps its id, so sending it again cannot be
  // answered twice.
  let failed = null;

  $('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || sendBtn.disabled) return;
    const messageId = failed?.text === text ? failed.id : crypto.randomUUID();
    // Saved before sending: the engine may hold a message whose reply was lost.
    chat.used = true;
    save();
    setBusy(true, 'Writing a reply…');
    const answer = await sendMessage({ api, sessionId: chat.id, messageId, text, page: location.pathname });
    if (!answer) {
      failed = { id: messageId, text };
      setBusy(false, 'No reply came back. Your message is still here: send it again, or write to contact@emonhossain.pro.');
      return;
    }
    failed = null;
    add({ who: 'visitor', text });
    answer.replies.forEach((reply) => add({ who: 'ai', text: reply }));
    if (input.value.trim() === text) input.value = '';
    // The team cannot write back into this chat, so always show how to reach it.
    const person = 'For a person, use the Contact page or write to contact@emonhossain.pro.';
    if (!answer.replies.length) setBusy(false, `Your message arrived, but the AI has no reply to it. ${person}`);
    else setBusy(false, answer.handoff ? person : '');
    input.focus();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      $('form').requestSubmit();
    }
  });

  eraseBtn.addEventListener('click', async () => {
    if (chat.used) {
      setBusy(true, 'Deleting…');
      if (!(await eraseChat({ api, sessionId: chat.id }))) {
        setBusy(false, 'The chat could not be deleted. Please try again, or write to contact@emonhossain.pro.');
        return;
      }
    }
    chat = fresh();
    failed = null;
    save();
    log.querySelectorAll('.ai-chat-msg').forEach((m, i) => { if (i > 1) m.remove(); });
    setBusy(false, 'Chat deleted.');
  });
}
