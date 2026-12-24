import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useKeydown } from '../lib/hooks.js';
import { arrive } from '../lib/motion.js';
import { searchWords } from '../lib/search.js';
import { loadPrefs, loadStatusFilter, savePrefs, saveStatusFilter } from '../lib/storage.js';
import { STATUS, changedToday, filterWords } from '../lib/words.js';
import Browse from './Browse.jsx';
import DetailSheet from './DetailSheet.jsx';
import Flashcards, { newSession } from './Flashcards.jsx';
import Quiz from './Quiz.jsx';
import Tabs from './Tabs.jsx';
import Today from './Today.jsx';
import Toolbar from './Toolbar.jsx';
import { ArtCredit, Icon, SavedNote, ThemeButton } from './ui.jsx';

const TABS = [['browse', 'library', 'Browse'], ['cards', 'layers', 'Flashcards'], ['quiz', 'list-checks', 'Quiz']];

function wordOfTheDay(words) {
  const d = new Date();
  return words[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % words.length];
}

function initialState(deck, progress) {
  const saved = loadStatusFilter(deck.id);
  const filter = Object.hasOwn(STATUS, saved ?? '') ? saved : 'all';
  const { mode: m } = loadPrefs();
  const mode = TABS.some(([id]) => id === m) ? m : 'browse';
  return { filter, mode, cards: mode === 'cards' ? newSession(filterWords(deck.words, filter, progress)) : null };
}

export default function DeckView({ deck, progress, days, setStatus, toast, dark, toggleTheme }) {
  const [init] = useState(() => initialState(deck, progress));
  const [mode, setMode] = useState(init.mode);
  const [filter, setFilter] = useState(init.filter); // 'all' or a status
  const [query, setQuery] = useState('');
  /* Flashcard and quiz rounds live here so they survive switching tabs. A filter change starts them over. */
  const [cards, setCards] = useState(init.cards);
  const [quiz, setQuiz] = useState(null);
  const [detail, setDetail] = useState(null); // { i, nav, from }
  const searchRef = useRef(null);

  const browsing = mode === 'browse';
  const pool = filterWords(deck.words, filter, progress);
  const found = searchWords(pool, browsing ? query : '');
  const marked = changedToday(deck.words, progress, days);
  const today = wordOfTheDay(deck.words);
  const newCards = (f) => newSession(filterWords(deck.words, f, progress));

  function changeFilter(next) {
    setFilter(next);
    saveStatusFilter(deck.id, next);
    setCards(mode === 'cards' ? newCards(next) : null);
    setQuiz(null);
  }
  function resetFilter() {
    changeFilter('all');
    setQuery('');
  }
  function changeMode(next) {
    if (next === mode) return;
    setMode(next);
    savePrefs({ mode: next });
    if (next === 'cards' && !cards) setCards(newCards(filter));
  }
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [mode]);

  /* `from` is the element the sheet grows out of. `nav` is what Previous and Next step through. */
  const open = (i, from, nav = deck.words.map((w) => w.i)) => setDetail({ i, nav, from });
  const closeDetail = useCallback(() => setDetail(null), []);
  function clearSearch() {
    setQuery('');
    searchRef.current?.focus();
  }

  useKeydown((e) => {
    if (e.key === '/' && browsing && !detail && e.target.tagName !== 'INPUT') {
      e.preventDefault();
      searchRef.current?.focus();
    }
  });

  const shared = { deck, progress, setStatus, toast, open, active: !detail };
  return (
    <>
      <ThemeButton dark={dark} onToggle={toggleTheme} />
      <header className={`hero in-deck${browsing ? '' : ' small'}`}>
        <motion.h1 {...arrive()}>{deck.title}</motion.h1>
        {browsing && (
          <>
            <motion.div {...arrive(0.1)}>
              <button className="today" onClick={(e) => open(today.i, e.currentTarget)}>
                <Icon name="sun-medium" /><code>{today.w}</code><span>{today.bn.split(';')[0]}</span><Icon name="arrow-up-right" />
              </button>
            </motion.div>
            <motion.p className="sign" {...arrive(0.2)}>word of the day</motion.p>
          </>
        )}
      </header>

      <Toolbar deck={deck} progress={progress} status={filter} onStatus={changeFilter} matching={found.list.length} today={marked.filter((w) => progress[w.key] === 'k').length}
        search={browsing ? { inputRef: searchRef, query, setQuery, onClear: clearSearch } : null} />

      <main id="main" key={mode}>
        {browsing && !query.trim() && filter === 'all' && <Today words={marked} progress={progress} onOpen={open} />}
        {browsing && <Browse key={filter} {...shared} found={found} query={query} onReset={resetFilter} />}
        {mode === 'cards' && <Flashcards {...shared} session={cards} setSession={setCards} onReset={resetFilter}
          onRestart={(shuffled) => setCards(newSession(pool, shuffled))} onReviewLearning={() => changeFilter('l')} />}
        {mode === 'quiz' && <Quiz {...shared} quiz={quiz} setQuiz={setQuiz} pool={pool} />}
      </main>
      <SavedNote />
      <ArtCredit />

      <nav className="dock" aria-label="Study mode">
        <a className="back" href="#" aria-label="Back to home" title="Back to home"><Icon name="arrow-left" /></a>
        <Tabs tabs={TABS} value={mode} onChange={changeMode} />
      </nav>
      {detail && <DetailSheet {...shared} detail={detail} setDetail={setDetail} onClosed={closeDetail} />}
    </>
  );
}
