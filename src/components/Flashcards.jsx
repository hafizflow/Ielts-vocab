import { useEffect, useRef, useState } from 'react';
import { reducedMotion, useKeydown } from '../lib/hooks.js';
import { posLabel, shuffle } from '../lib/words.js';
import Art, { StorysetCredit } from './Art.jsx';
import { Cover, Empty, Icon, Marked, SpeakButton } from './ui.jsx';

let sessions = 0;

/* `turn` goes up whenever the card should be replaced, and `fx` is how the new one arrives. */
export function newSession(pool, shuffled = false) {
  const ids = pool.map((w) => w.i);
  return { id: ++sessions, ids: shuffled ? shuffle(ids) : ids, shuffled, pos: 0, flip: false, known: 0, learning: 0, turn: 0, fx: 'deal' };
}

function CardFace({ word, flip }) {
  const icon = word.ic && <Icon name={word.ic} />;
  if (!flip) {
    return (
      <>
        <Art file={word.cardArt} fallback={icon} />
        <span className="cw">{word.w}</span><span className="ppos">{posLabel(word.p)}</span>
        <span className="hint"><span className="t-touch">tap to see the meaning</span><span className="t-mouse">click or press space to see the meaning</span></span>
      </>
    );
  }
  const [, example] = word.s.find(([kind]) => kind === 'I') || word.s[0];
  return (
    <>
      <span className="cw sm">{word.w}</span>
      <span className={word.cardArt ? 'cmean illustrated' : 'cmean'}><Art file={word.art} /><span className="cbn">{word.bn}</span></span><span className="cen">{word.en}</span>
      <span className="cex"><Marked text={example} word={word.w} /></span><span className="ppos">Similar: {word.syn.join(', ')}</span>
    </>
  );
}

export default function Flashcards(props) {
  const [preview, setPreview] = useState(null);
  const [source, setSource] = useState('');
  const filters = [['scenes/', 'Scenes only'], ['scenes/storyset/', 'Storyset']];
  const pictures = props.deck.words.filter((word) => word.cardArt?.startsWith(source));
  const word = pictures[preview];
  return (
    <>
      <div className="qwrap picture-tools">
        <button className="pill" aria-pressed={!!word} onClick={() => { setSource(''); setPreview(word ? null : 0); }}>
          {word ? 'Exit preview' : `Preview ${pictures.length} illustrated cards`}
        </button>
        {word && filters.map(([path, label]) => (
          <button key={path} className="pill" aria-pressed={source === path} onClick={() => {
            setPreview(0);
            setSource(source === path ? '' : path);
          }}>{label}</button>
        ))}
      </div>
      {word ? (
        <div className="qwrap">
          <div className="fchead">
            <button className="pill" disabled={!preview} onClick={() => setPreview(preview - 1)}>Previous</button>
            <span className="summary" aria-live="polite">{preview + 1} / {pictures.length}</span>
            <button className="pill" disabled={preview === pictures.length - 1} onClick={() => setPreview(preview + 1)}>Next</button>
          </div>
          <div className="card picture-preview" key={word.key}>
            <Cover seed={word.i * 5 + Math.floor(word.i / 8)}><CardFace word={word} flip /></Cover>
          </div>
          {word.art.startsWith('scenes/storyset/') ? <StorysetCredit file={word.art} /> :
            <p className="picture-credit">Google <a href="https://googlefonts.github.io/noto-emoji-animation/">Noto Animated Emoji</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Google Noto SVGs · <a href={`${import.meta.env.BASE_URL}art/noto/LICENSE.txt`}>Apache 2.0</a></p>}
        </div>
      ) : <StudyCards {...props} />}
    </>
  );
}

function StudyCards({ deck, setStatus, toast, active, session, setSession, onReset, onRestart, onReviewLearning }) {
  const card = useRef(null);
  const drag = useRef({ from: null, dx: 0, moved: false });
  const leaving = useRef(0); // timer while a graded card flies off
  const { id, ids, pos, flip, shuffled, turn, fx } = session;
  const total = ids.length;
  const word = pos < total ? deck.words[ids[pos]] : null;

  useEffect(() => {
    leaving.current = 0;
    return () => clearTimeout(leaving.current);
  }, [session]);
  useEffect(() => { card.current?.focus({ preventScroll: true }); }, [turn, id]);

  function flipCard() {
    if (word && !leaving.current) setSession({ ...session, flip: !flip, turn: turn + 1, fx: 'flip' });
  }
  function grade(got) {
    const graded = { ...session, pos: pos + 1, flip: false, turn: turn + 1, fx: 'deal', [got ? 'known' : 'learning']: session[got ? 'known' : 'learning'] + 1 };
    const undo = setStatus(word, got ? 'k' : 'l');
    setSession(graded);
    toast(got ? `Marked “${word.w}” as known` : `Kept “${word.w}” in still learning`, got ? 'circle-check' : 'clock', () => {
      undo();
      /* step back to this card, unless a new round has started since */
      setSession((s) => (s && s.id === id ? { ...session, flip: false, turn: s.turn + 1, fx: 'back' } : s));
    });
  }
  function flyOff(got) {
    if (!word || leaving.current) return;
    if (reducedMotion()) { grade(got); return; }
    const c = card.current;
    c.style.transition = 'transform .2s ease-in, opacity .2s ease-in';
    c.style.transform = `translateX(${got ? 110 : -110}%) rotate(${got ? 10 : -10}deg)`;
    c.style.opacity = '0';
    leaving.current = setTimeout(() => grade(got), 190);
  }

  const swipe = {
    onPointerDown(e) {
      if (e.button || leaving.current) return;
      drag.current = { from: e.clientX, dx: 0, moved: false };
      card.current.style.transition = 'none';
    },
    onPointerMove(e) {
      const d = drag.current;
      if (d.from === null) return;
      d.dx = e.clientX - d.from;
      if (Math.abs(d.dx) <= 8) return;
      const c = card.current;
      if (!c.hasPointerCapture(e.pointerId)) c.setPointerCapture(e.pointerId);
      c.style.transform = `translateX(${d.dx}px) rotate(${d.dx / 30}deg)`;
      c.dataset.drag = d.dx > 0 ? 'r' : 'l';
    },
    onPointerUp: endSwipe,
    onPointerCancel: endSwipe,
  };
  function endSwipe() {
    const d = drag.current;
    if (d.from === null) return;
    d.from = null;
    d.moved = Math.abs(d.dx) > 8; // the click that follows a drag must not flip the card
    if (Math.abs(d.dx) > 100) { flyOff(d.dx > 0); return; }
    const c = card.current;
    c.style.transition = '';
    c.style.transform = '';
    delete c.dataset.drag;
  }
  function clickCard() {
    if (drag.current.moved) { drag.current.moved = false; return; }
    flipCard();
  }

  useKeydown((e) => {
    if (!active || !word || e.target.tagName === 'INPUT') return;
    if (e.key === '1' || e.key === '2') flyOff(e.key === '2');
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); flipCard(); }
  });

  if (!total) return <Empty onReset={onReset}>No words in this selection. Change the filters above.</Empty>;
  return (
    <div className="qwrap">
      <div className="fchead">
        <span className="summary">Card {Math.min(pos + 1, total)} of {total}</span>
        <span className="tools">
          <button className="pill" aria-pressed={shuffled} aria-label="Shuffle" title="Shuffle"
            onClick={() => { onRestart(!shuffled); toast(shuffled ? 'Back to list order' : 'Deck shuffled', 'shuffle'); }}><Icon name="shuffle" />Shuffle</button>
          <button className="pill" aria-label="Restart" title="Restart" onClick={() => onRestart(shuffled)}><Icon name="rotate-ccw" />Restart</button>
        </span>
      </div>
      <div className="fcbar"><i style={{ width: `${pos / total * 100}%` }} /></div>
      {word ? (
        <>
          <button ref={card} key={`${id}-${turn}`} className={`card ${fx}`} id="card" onClick={clickCard} {...swipe} aria-label={flip ? 'Show front of card' : 'Reveal meaning'}><Cover seed={word.i * 5 + Math.floor(word.i / 8)}><CardFace word={word} flip={flip} /></Cover></button>
          <div className="fcact">
            <SpeakButton className="round" text={word.w} toast={toast} />
            <button className="btn quiet" onClick={() => flyOff(false)}><Icon name="clock" />Still learning</button>
            <button className="btn" onClick={() => flyOff(true)}><Icon name="check" />Got it</button>
          </div>
          <StorysetCredit file={word.art} />
          <p className="swipehint">swipe left: still learning, right: got it</p>
          <p className="kb"><span><kbd>Space</kbd> flip</span><span><kbd>1</kbd> still learning</span><span><kbd>2</kbd> got it</span></p>
        </>
      ) : (
        <div className="qcard setup">
          <p className="qkind">deck finished</p>
          <div className="qprompt">{session.known} known, {session.learning} to review again.</div>
          <p>Words you marked “still learning” are saved. Pick the <b>Learning</b> status above to drill just those.</p>
          <div className="row">
            <button className="btn" onClick={() => onRestart(shuffled)}><Icon name="rotate-ccw" />Go again</button>
            {session.learning > 0 && <button className="btn quiet" onClick={onReviewLearning}><Icon name="clock" />Review learning words</button>}
          </div>
        </div>
      )}
    </div>
  );
}
