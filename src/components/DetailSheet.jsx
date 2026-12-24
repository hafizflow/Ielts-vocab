import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useDragControls } from 'motion/react';
import { useKeydown, useMedia } from '../lib/hooks.js';
import { EASE } from '../lib/motion.js';
import { STATUS, posLabel, statusOf } from '../lib/words.js';
import Art, { StorysetCredit } from './Art.jsx';
import { Icon, Marked, SpeakButton } from './ui.jsx';

const KIND = { I: 'IELTS', R: 'Real life', G: 'Example' };
const WIDTH = 768; // matches .panel in the stylesheet
const CLOSE_MS = 250;

/* Where the sheet starts from and returns to: the card, scaled up to the sheet's width. */
function placeOver(el) {
  const r = el?.isConnected ? el.getBoundingClientRect() : null;
  if (!r || r.bottom < 0 || r.top > window.innerHeight) return { opacity: 0, x: 0, y: 50, scale: 0.97 };
  return {
    opacity: 0,
    x: r.left + r.width / 2 - window.innerWidth / 2,
    y: r.top + r.height / 2 - window.innerHeight / 2,
    scale: r.width / Math.min(window.innerWidth, WIDTH),
  };
}

/* Related words; those in this deck link to their own entry. */
function WordChips({ terms, deck, word, onOpen }) {
  return (
    <ul className="chips">{terms.map((t) => {
      const i = deck.byWord.get(t.toLowerCase());
      return <li key={t}>{i !== undefined && i !== word.i
        ? <button className="chip" title={`Open ${t}`} onClick={() => onOpen(i)}>{t}<Icon name="arrow-up-right" /></button>
        : <span className="chip">{t}</span>}</li>;
    })}</ul>
  );
}

function StatusButton({ on, tone, icon, label, short, onClick }) {
  return (
    <button className={`soft ${tone}`} aria-pressed={on} aria-label={label} onClick={onClick}>
      <motion.span key={on} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}><Icon name={icon} /></motion.span>
      {short}
    </button>
  );
}

export default function DetailSheet({ deck, progress, setStatus, toast, detail, setDetail, onClosed }) {
  const { i, nav, from } = detail;
  const word = deck.words[i];
  const status = statusOf(progress, word);
  const phone = useMedia('(max-width: 639px)');
  const drag = useDragControls();
  const [start] = useState(() => placeOver(from));
  const [exit, setExit] = useState(null); // set while closing
  const [slide, setSlide] = useState(0);
  const scroller = useRef(null);
  const closeBtn = useRef(null);
  const pull = useRef(null); // where a downward pull on the content began
  const at = nav.indexOf(i);
  const prev = deck.words[nav[at - 1]];
  const next = deck.words[nav[at + 1]];

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      if (from?.isConnected) from.focus({ preventScroll: true });
    };
  }, [from]);
  useLayoutEffect(() => {
    scroller.current.scrollTop = 0;
    closeBtn.current.focus({ preventScroll: true });
  }, [i]);
  useEffect(() => {
    if (!exit) return undefined;
    const t = setTimeout(onClosed, CLOSE_MS);
    return () => clearTimeout(t);
  }, [exit, onClosed]);

  /* After stepping to another word, return to that word's card if it is on screen. */
  const close = () => { if (!exit) setExit(placeOver(document.querySelector(`.tile[data-i="${i}"]`) || from)); };
  function go(to, list = nav) {
    setSlide(list.indexOf(to) >= list.indexOf(i) ? 24 : -24);
    setDetail({ ...detail, i: to, nav: list });
  }
  const jump = (to) => go(to, deck.words.map((w) => w.i));

  function toggle(s) {
    const now = progress[word.key] === s ? undefined : s;
    const undo = setStatus(word, now);
    const name = `“${word.w}”`;
    toast(now === 'k' ? `Marked ${name} as known` : now === 'l' ? `Added ${name} to still learning` : `Cleared the status of ${name}`,
      STATUS[now || 'n'].icon, undo);
  }

  useKeydown((e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft' && prev) go(prev.i);
    else if (e.key === 'ArrowRight' && next) go(next.i);
  });

  const hasOpposite = word.ant.length > 0 && word.ant[0].toLowerCase() !== 'none';
  const rest = { opacity: 1, x: 0, y: 0, scale: 1 };
  const below = { opacity: 1, x: 0, y: '100%', scale: 1 };
  return (
    <div className="sheet">
      <motion.div className="scrim" id="scrim" initial={{ opacity: 0 }} animate={{ opacity: exit ? 0 : 1 }} transition={{ duration: 0.25, ease: 'easeOut' }} onClick={close} />
      <motion.div className="panel" role="dialog" aria-modal="true" aria-label={word.w}
        initial={phone ? below : start} animate={exit ? (phone ? below : exit) : rest}
        transition={{ type: 'spring', damping: 34, stiffness: 330, mass: 0.9, opacity: { duration: exit ? 0.25 : 0.2, ease: 'easeOut' } }}
        drag={phone ? 'y' : false} dragListener={false} dragControls={drag} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.4 }}
        onDragEnd={(_e, info) => { if (info.offset.y > 120 || info.velocity.y > 500) close(); }}>
        <div className="ptop" onPointerDown={(e) => { if (phone) drag.start(e); }}>
          <span className="grab" aria-hidden="true" />
          <div className="stbar">
            <StatusButton tone="ok" on={status === 'k'} icon="circle-check" label="I know this" short="Known" onClick={() => toggle('k')} />
            <StatusButton tone="lrn" on={status === 'l'} icon="clock" label="Still learning" short="Learning" onClick={() => toggle('l')} />
          </div>
          <div className="pnav">
            <button className="round" disabled={!prev} onClick={() => go(prev.i)} title="Previous (←)" aria-label={`Previous word${prev ? `: ${prev.w}` : ''}`}><Icon name="chevron-left" /></button>
            <button className="round" disabled={!next} onClick={() => go(next.i)} title="Next (→)" aria-label={`Next word${next ? `: ${next.w}` : ''}`}><Icon name="chevron-right" /></button>
            <button className="round" ref={closeBtn} id="closeBtn" onClick={close} aria-label="Close" title="Close (Esc)"><Icon name="x" /></button>
          </div>
        </div>
        <div className="pscroll" ref={scroller}
          onPointerDown={(e) => { pull.current = phone && scroller.current.scrollTop <= 0 ? e.clientY : null; }}
          onPointerMove={(e) => { if (pull.current !== null && e.clientY - pull.current > 6) { pull.current = null; drag.start(e); } }}>
          <motion.div key={i} initial={slide ? { opacity: 0, x: slide, filter: 'blur(6px)' } : false} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} transition={{ duration: 0.35, ease: EASE }}>
            <div className="dh"><h2>{word.w}</h2><SpeakButton className="round" text={word.w} toast={toast} /></div>
            <p className="where">{posLabel(word.p)} · {at + 1} of {nav.length}</p>
            {word.art && <div className="dart"><Art file={word.art} /></div>}
            <p className="bn">{word.bn}</p>
            <p className="en">{word.en}</p>
            <StorysetCredit file={word.art} />
            <div className="pair">
              <section><h3>similar</h3><WordChips terms={word.syn} deck={deck} word={word} onOpen={jump} /></section>
              <section><h3>opposite</h3>{hasOpposite ? <WordChips terms={word.ant} deck={deck} word={word} onOpen={jump} /> : <p className="none">No direct opposite</p>}</section>
            </div>
            <ol className="sents">{word.s.map(([kind, text]) => <li key={text}><span className="tag">{KIND[kind]}</span><p><Marked text={text} word={word.w} /></p></li>)}</ol>
            {word.rep && (
              <>
                <div className="wave" aria-hidden="true" />
                <section><h3>use it in place of</h3><ul className="chips">{word.rep.map((r) => <li key={r}><span className="chip">{r}</span></li>)}</ul><p className="ctx">{word.ctx}</p></section>
              </>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
