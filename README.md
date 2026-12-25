# IELTS Word Lab

Vocabulary practice with Bangla meanings: browse, flashcards and quizzes. Built with React and Vite.

```sh
npm install
npm run dev      # local development
npm run build    # production files in dist/
npm run preview  # serve the built files locally
npm test         # check the word search
npm run deploy   # build and publish to Cloudflare (run `npx cf auth login` once first)
```

- `src/data/` holds the word lists, one word per line.
- `src/lib/decks.js` defines the lists shown on the home page. To add one, add its JSON file and an entry there, plus its title in `index.html` and its files in `vite.config.js`, which make deck links open faster. `npm test` checks the count, samples and title.
- `src/lib/art.js` pairs words with the pictures in `public/art/`. Only add a word when the picture clearly shows its meaning. Animations are [Noto Animated Emoji](https://googlefonts.github.io/noto-emoji-animation/) by Google (CC BY 4.0, credit required); characters are [Open Doodles](https://opendoodles.com/) by Pablo Stanley (CC0).
- `public/_headers` sets how long browsers keep files. Pictures in `public/art/` are kept for a day, then refreshed in the background, so a replaced picture can take a visit to appear.
- `src/fonts/` holds the web fonts (Google Fonts, SIL Open Font License), limited to Latin and Bangla characters.
- `src/styles.css` holds the look, and `src/lib/motion.js` the shared animation settings.
- `src/components/` holds the screens. Progress is stored in the browser's local storage.

### Flashcard artwork

The square SVG files in `public/art/noto/` use [Google Noto Emoji](https://github.com/googlefonts/noto-emoji) paths from @iconify-json/noto 1.2.10. See the bundled Apache 2.0 license and notice. The original diagrams in `public/art/diagrams/` are [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Square SVGs and Noto animations appear in the illustrated preview. Leave words without a useful picture unmapped to preserve their existing icon or text.

### Illustrated scenes

Flashcards and word details show the full scenes. Browse keeps compact thumbnails.
Use **Flashcards → Preview illustrated cards → Scenes only** to review the new artwork without recording progress.

Edit `scripts/scenes.txt` for dialogue, props and captions. The first field is the deck entry ID (or word if there is no separate ID). For example, `strut` and `strut#2` have separate scenes. The renderer is in `scripts/scenes.mjs`. To regenerate the local SVGs and the scene map, run `node scripts/scenes.mjs /path/to/icons.json` with the icons.json from @iconify-json/noto 1.2.10. The app uses the generated files directly. Attribution and modification details are in `public/art/scenes/NOTICE.txt`.

### Storyset credits

The **Storyset** preview filter shows the 19 selected Rafiki illustrations. These are optimized WebP images stored locally under `public/art/scenes/storyset/`. They are used with attribution under the [Storyset terms](https://storyset.com/terms). [Image credits and source pages](public/art/scenes/storyset/credits.txt) identify each original. The Apache license for generated scenes does not cover these illustrations. Keep the Storyset credit visible when displaying them.
