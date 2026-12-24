import { motion } from 'motion/react';
import { reveal } from '../lib/motion.js';
import { statusOf } from '../lib/words.js';
import { Icon } from './ui.jsx';

const SHOWN = 12;

/* What was marked today: the number learned, and the words themselves. Without onOpen the words are plain labels. */
export default function Today({ words, progress, onOpen }) {
  const learned = words.filter((w) => statusOf(progress, w) === 'k');
  const learning = words.length - learned.length;
  return (
    <motion.section className="daily" id="daily" {...reveal()}>
      <div className="dcount">
        <h2>today’s learning</h2>
        <p><b>{learned.length}</b> {learned.length === 1 ? 'word' : 'words'} learned</p>
        {learning > 0 && <p className="more">{learning} still learning</p>}
      </div>
      {words.length > 0 ? (
        <ul className="chips">
          {words.slice(0, SHOWN).map((w) => {
            const known = statusOf(progress, w) === 'k';
            const body = <><Icon name={known ? 'circle-check' : 'clock'} />{w.w}<span className="sr">, {known ? 'known' : 'still learning'}</span></>;
            return <li key={w.key}>{onOpen
              ? <button className={`chip ${known ? 'k' : 'l'}`} onClick={(e) => onOpen(w.i, e.currentTarget)}>{body}</button>
              : <span className={`chip ${known ? 'k' : 'l'}`}>{body}</span>}</li>;
          })}
          {words.length > SHOWN && <li><span className="chip">+{words.length - SHOWN} more</span></li>}
        </ul>
      ) : <p className="none">Mark a word as known and it will show up here.</p>}
    </motion.section>
  );
}
