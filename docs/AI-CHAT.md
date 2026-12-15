# AI chat on emonhossain.pro

A small chat with Emon's AI assistant. **It is off by default.** While it is off, the build is the same as without it.

## How it works
- `astro.config.mjs` adds `src/chat/widget.js` to the pages only when both variables below are set at build time.
- `src/chat/client.js` holds the whole API contract with the customer-agent engine (repo `brand-support-agent`).
- `business_id` is always `emonpro`. Nothing is sent before the visitor's first message. No cookies. The chat is kept in the browser tab (`sessionStorage`) and ends with it.
- When the engine hands over to a person, the visitor sees the contact page and email: the team cannot write back into the chat.
- If the engine does not answer in 30 seconds, the visitor keeps their text and sees the email address.
- The button appears only after the visitor has answered the cookie bar.

## Variables (build time, not secret)
| Name | Value |
|---|---|
| `AI_CHAT_ENABLED` | `true` turns it on. Anything else is off. |
| `AI_CHAT_API` | `https://` base URL of the engine, without a path. `http://localhost` also works, for testing. |

Both end up in public JavaScript. Never put a key in either.

## Before turning it on
1. Emon says yes.
2. The engine serves `/web/v1/chat` and `/web/v1/erase` for `emonpro`, accepts only this site's origin, and limits requests.
3. The 20 test chats for `emonpro` have passed.
4. PR #17 is live, so the assistant and the pages say the same things.
5. `/privacy/` says what the chat stores, for how long, which AI provider processes it, and how to delete it.

## Turning it off
Build without `AI_CHAT_ENABLED` and deploy. The engine's own switch stops replies at once, without a deploy.

## Tests
`node --test tests/*.test.mjs`
