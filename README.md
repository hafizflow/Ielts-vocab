# IELTS Word Lab

Vocabulary practice with Bangla meanings: browse, flashcards and quizzes. Built with React and Vite.

```sh
npm install
npm run dev      # local development
npm run build    # production files in dist/
npm run preview  # serve the built files locally
npm test         # check the word search
```

- `src/data/` holds the word lists, one word per line.
- `src/lib/decks.js` defines the lists shown on the home page. To add one, add its JSON file and an entry there.
- `src/lib/art.js` pairs words with the pictures in `public/art/`. Only add a word when the picture clearly shows its meaning. Animations are [Noto Animated Emoji](https://googlefonts.github.io/noto-emoji-animation/) by Google (CC BY 4.0, credit required); characters are [Open Doodles](https://opendoodles.com/) by Pablo Stanley (CC0).
- `src/styles.css` holds the look, and `src/lib/motion.js` the shared animation settings.
- `src/components/` holds the screens. Progress is stored in the browser's local storage.
