import { motion } from 'motion/react';
import { DECKS } from '../lib/decks.js';
import { arrive, reveal } from '../lib/motion.js';
import { changedToday, countStatuses } from '../lib/words.js';
import Today from './Today.jsx';
import { Cover, Icon, ProgressBar, SavedNote, ThemeButton } from './ui.jsx';

function DeckCard({ deck, column, progress }) {
  const counts = countStatuses(deck.words, progress);
  return (
    <motion.article {...reveal(column)}>
      <a className="tile deck" href={`#${deck.id}`}>
        <Cover seed={column} style={{ aspectRatio: '3 / 2' }}>
          <Icon name={deck.icon} />
          <span className="samples">{deck.words.slice(0, 3).map((w) => <span key={w.key}>{w.w}</span>)}</span>
        </Cover>
        <span className="tbody">
          <span className="tw">{deck.title}</span>
          <span className="tb">{deck.desc}</span>
          <span className="known"><span>Known <b>{counts.k}</b> of {counts.all}</span><Icon name="arrow-right" /></span>
          <ProgressBar counts={counts} />
        </span>
      </a>
    </motion.article>
  );
}

export default function Home({ progress, days, dark, toggleTheme }) {
  const today = Object.values(DECKS).flatMap((d) => changedToday(d.words, progress, days));
  return (
    <>
      <ThemeButton dark={dark} onToggle={toggleTheme} />
      <header className="hero">
        <motion.h1 {...arrive()}>Small words that build a big vocabulary.</motion.h1>
        <motion.p className="sign" {...arrive(0.1)}>pick a list to start</motion.p>
      </header>
      <Today words={today} progress={progress} />
      <main className="decks">
        {Object.values(DECKS).map((d, n) => <DeckCard key={d.id} deck={d} column={n} progress={progress} />)}
      </main>
      <SavedNote />
    </>
  );
}
