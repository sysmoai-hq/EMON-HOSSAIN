import { defineConfig } from 'astro/config';
import { chatApi } from './src/chat/client.js';

// The AI chat is off, and adds nothing to the build, unless both variables are
// set when the site is built. See docs/AI-CHAT.md before turning it on.
const aiChat = {
  name: 'ai-chat',
  hooks: {
    'astro:config:setup': ({ injectScript }) => {
      const api = chatApi(process.env.AI_CHAT_ENABLED, process.env.AI_CHAT_API);
      if (!api) return;
      injectScript('page', `import { start } from '/src/chat/widget.js'; start(${JSON.stringify(api)});`);
    },
  },
};

export default defineConfig({
  site: 'https://emonhossain.pro',
  integrations: [aiChat],
  build: {
    format: 'directory',
  },
  server: {
    host: true,
  },
});