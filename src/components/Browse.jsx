import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { balance } from '../lib/columns.js';
import { useMedia } from '../lib/hooks.js';
import { appear, reveal } from '../lib/motion.js';
import { highlight } from '../lib/search.js';
import { STATUS, posLabel, statusOf } from '../lib/words.js';
import Art from './Art.jsx';
import { Cover, Empty, Icon } from './ui.jsx';

const CHUNK = 60; // cards added at a time while scrolling

/* Varied but fixed per word, so the grid looks the same on every visit. */
// Keep the original thumbnail for cards whose dialogue needs a larger canvas.
const doodles = { abscond: 'sprinting.svg', oscillate: 'swinging.svg' };
const thumbnail = (word) => word.art?.startsWith('scenes/') ? doodles[word.w] : word.art;
const coverHeight = (w) => { // for a cover 3 wide
  const vary = (w.w.length * 7 + w.i) % 8;
  return thumbnail(w) ? 2.6 + vary / 20 : 1.7 + vary / 10; // pictures need a taller cover
};
const cardHeight = (w) => coverHeight(w) + 0.85; // plus the text and the gap below, about 100px on a 355px wide card

const Hit = ({ parts }) => parts.map(([text, on], n) => (on ? <mark key={n}>{text}</mark> : text));

/* The line under the word: its synonyms, or whichever other part matches more of the search, so every result shows why it is there. */
function Why({ word, terms }) {
  const lines = [word.syn.join(', '), word.bn, word.en].map((s) => highlight(s, terms));
  const matched = (parts) => new Set(parts.filter(([, on]) => on).map(([text]) => text.toLowerCase())).size;
  return <Hit parts={lines.reduce((best, parts) => (matched(parts) > matched(best) ? parts : best))} />;
}

/* `terms` is set while searching. Cards then share one shape and only fade, so the page stays calm while typing. */
function Tile({ word, status, column, terms, onOpen }) {
  return (
    <motion.article {...(terms ? appear : reveal(column))}>
      <button className="tile" data-s={status} data-i={word.i} onClick={(e) => onOpen(e.currentTarget)}>
        <Cover seed={word.i * 5 + Math.floor(word.i / 8)} style={{ aspectRatio: terms ? '3 / 2.1' : `3 / ${coverHeight(word).toFixed(2)}` }}>
          <Art file={thumbnail(word)} fallback={word.ic && <Icon name={word.ic} />} />
          <span className="pbn">{word.bn.split(';')[0]}</span>
          <span className="ppos">{posLabel(word.p)}</span>
        </Cover>
        {status !== 'n' && <span className={`badge ${status}`}>{STATUS[status].name}</span>}
        <span className="tbody"><span className="tw"><Hit parts={highlight(word.w, terms || [], true)} /></span><span className="tb"><Why word={word} terms={terms || []} /></span></span>
      </button>
    </motion.article>
  );
}

export default function Browse({ found, progress, query, open, onReset }) {
  const { list, terms, close } = found;
  const [shown, setShown] = useState(CHUNK);
  const [lastQuery, setLastQuery] = useState(query);
  const more = useRef(null);
  const three = useMedia('(min-width: 1024px)');
  const two = useMedia('(min-width: 640px)');
  const columns = three ? 3 : two ? 2 : 1;
  if (query !== lastQuery) {
    setLastQuery(query);
    setShown(CHUNK);
  }
  const hasMore = shown < list.length;

  useEffect(() => {
    if (!hasMore) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShown((n) => n + CHUNK); }, { rootMargin: '1200px' });
    io.observe(more.current);
    return () => io.disconnect();
  }, [hasMore, shown]);

  if (!list.length) return <Empty onReset={onReset}>{query.trim() ? `No words match “${query.trim()}”.` : 'No words here.'} Try a different search, or reset the filters.</Empty>;
  const visible = list.slice(0, shown);
  const searching = query.trim() !== '';
  const tile = (w, column) => (
    <Tile key={w.key} word={w} column={column} terms={searching ? terms : null} status={statusOf(progress, w)} onOpen={(el) => open(w.i, el, list.map((x) => x.i))} />
  );
  return (
    <>
      {close && <p className="closest">No exact match for “{query.trim()}”. Closest words:</p>}
      {/* Results stay in one list, best first, so typing moves cards instead of rebuilding them. */}
      {searching ? <div className="results" id="grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>{visible.map((w) => tile(w, 0))}</div> : <div className="masonry" id="grid">
        {balance(visible, columns, cardHeight).map((words, c) => <div key={c}>{words.map((w) => tile(w, c))}</div>)}
      </div>}
      {hasMore && <div ref={more} aria-hidden="true" />}
    </>
  );
}
