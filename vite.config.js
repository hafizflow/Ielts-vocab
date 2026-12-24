import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* Opening a deck by its link (#easy) would otherwise find the deck's files only after the main script has run.
   This adds a few lines to index.html that start those downloads right away. */
function preloadLinkedDeck() {
  return {
    name: 'preload-linked-deck',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const file = (source) => {
          const chunk = Object.values(bundle).find((c) => c.type === 'chunk' && c.facadeModuleId?.endsWith(source));
          if (!chunk) throw new Error(`preload-linked-deck: no chunk for ${source}`);
          return `./${chunk.fileName}`;
        };
        const shared = [file('/src/components/DeckView.jsx'), file('/src/lib/art.js')];
        const decks = { '#easy': [file('/src/data/easy.json'), ...shared], '#gre': [file('/src/data/gre.json'), ...shared] };
        return [{
          tag: 'script',
          injectTo: 'head',
          children: `for (const href of (${JSON.stringify(decks)})[location.hash] || []) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', crossOrigin: '', href }));`,
        }];
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), preloadLinkedDeck()],
  base: './', // relative asset paths, so the build works on any host or subfolder
});
