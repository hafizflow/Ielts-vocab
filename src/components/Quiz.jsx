import { useEffect, useRef, useState } from 'react';
import { reducedMotion, scrollToMain, useKeydown } from '../lib/hooks.js';
import { makeQuiz } from '../lib/quiz.js';
import { plural } from '../lib/words.js';
import { Icon } from './ui.jsx';

const KINDS = {
  def: ['book-open', 'Which word matches this definition?'],
  bn: ['languages', 'Choose the Bangla meaning'],
  cloze: ['text-cursor-input', 'Fill the gap'],
};

export default function Quiz({ deck, setStatus, open, active, quiz, setQuiz, pool }) {
  /* On each new question, make sure it is on screen. */
  const step = quiz ? `${quiz.pos}|${quiz.done}` : '';
  useEffect(() => { if (step) scrollToMain(); }, [step]);

  const start = (words, n) => setQuiz(makeQuiz(words, deck.words, n));
  if (!quiz) return <Setup size={pool.length} onStart={(n) => start(pool, n)} />;
  if (quiz.done) {
    const missed = quiz.missed.map((i) => deck.words[i]);
    return <Result quiz={quiz} missed={missed} open={open} onNew={() => setQuiz(null)} onRetry={() => start(missed, missed.length)} />;
  }

  function answer(k) {
    const q = quiz.qs[quiz.pos];
    if (quiz.sel >= 0 || !q.opts[k]) return;
    const ok = q.opts[k].ok;
    if (!ok) setStatus(deck.words[q.i], 'l');
    setQuiz({ ...quiz, sel: k, score: quiz.score + (ok ? 1 : 0), missed: ok ? quiz.missed : [...quiz.missed, q.i] });
  }
  function next() {
    const pos = quiz.pos + 1;
    setQuiz({ ...quiz, pos, sel: -1, done: pos >= quiz.qs.length });
  }
  return <Question deck={deck} quiz={quiz} active={active} open={open} onAnswer={answer} onNext={next} />;
}

function Setup({ size, onStart }) {
  return (
    <div className="qwrap">
      <div className="qcard setup">
        <p className="qkind">quiz time</p>
        <div className="qprompt">How many questions?</div>
        <p>Picked from {plural(size, 'word')}. Each round mixes three question types. Wrong answers are moved to “still learning” so you can review them later.</p>
        <ul className="qtypes"><li><Icon name="book-open" />Match the definition</li><li><Icon name="languages" />Pick the Bangla meaning</li><li><Icon name="text-cursor-input" />Fill the gap</li></ul>
        <div className="row">
          {[10, 20, 30].map((n) => <button key={n} className="btn" data-n={n} disabled={size < 1 || (n > 10 && size <= n - 10)} onClick={() => onStart(n)}><Icon name="play" />{Math.min(n, size)} questions</button>)}
        </div>
        {size < 1 && <p style={{ marginTop: 12 }}><Icon name="info" /> No words in this selection. Change the filters above.</p>}
      </div>
    </div>
  );
}

function Question({ deck, quiz, active, open, onAnswer, onNext }) {
  const { qs, pos, sel, score } = quiz;
  const q = qs[pos];
  const word = deck.words[q.i];
  const answered = sel >= 0;
  const right = answered && q.opts[sel].ok;
  const [icon, title] = KINDS[q.type];
  const nextBtn = useRef(null);

  useEffect(() => {
    const b = nextBtn.current;
    if (!answered || !b) return;
    b.focus({ preventScroll: true });
    const margin = parseFloat(getComputedStyle(b).scrollMarginBottom) || 0;
    if (b.getBoundingClientRect().bottom > window.innerHeight - margin) b.scrollIntoView({ block: 'end', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [answered, pos]);

  useKeydown((e) => {
    if (!active || e.target.tagName === 'INPUT') return;
    if (/^[1-9]$/.test(e.key)) onAnswer(+e.key - 1);
    else if (e.key === 'Enter' && answered && e.target.tagName !== 'BUTTON') onNext();
  });

  function optionState(o, k) {
    if (!answered) return ['opt', null];
    if (o.ok) return ['opt right pulse', 'circle-check'];
    return k === sel ? ['opt wrong shake', 'circle-x'] : ['opt dim', null];
  }
  return (
    <div className="qwrap">
      <div className="fchead"><span className="summary">Question {pos + 1} of {qs.length}</span><span className="summary"><b>{score}</b> correct</span></div>
      <div className="fcbar"><i style={{ width: `${(pos + (answered ? 1 : 0)) / qs.length * 100}%` }} /></div>
      <div className="qcard" key={pos}>
        <p className="qkind"><Icon name={icon} />{title}</p>
        <div className={`qprompt${q.type === 'bn' ? ' big' : ''}`}>{q.prompt}</div>
        <div className={`opts${answered ? '' : ' anim'}`}>
          {q.opts.map((o, k) => {
            const [cls, mark] = optionState(o, k);
            return (
              <button key={o.t} className={cls} disabled={answered} style={{ '--d': k + 2 }} onClick={() => onAnswer(k)}>
                <span className="ok">{k + 1}</span><span className="t">{o.t}</span><span className="res">{mark && <Icon name={mark} />}</span>
              </button>
            );
          })}
        </div>
        {answered && (
          <div className="explain rise">
            <p className={`verdict ${right ? 'y' : 'n'}`}><Icon name={right ? 'circle-check' : 'circle-x'} />{right ? 'Correct' : 'Not quite'}</p>
            <p><b>{word.w}</b> — {word.bn}<br /><span style={{ color: 'var(--muted)' }}>{word.en}</span></p>
            <div className="row">
              <button className="btn quiet" onClick={(e) => open(word.i, e.currentTarget)}><Icon name="book-open" />See full entry</button>
              <button className="btn" id="qnext" ref={nextBtn} onClick={onNext}>{pos + 1 >= qs.length ? 'See result' : 'Next question'}<Icon name="arrow-right" /></button>
            </div>
          </div>
        )}
      </div>
      <p className="kb"><span><kbd>1</kbd>–<kbd>{q.opts.length}</kbd> answer</span><span><kbd>Enter</kbd> next</span></p>
    </div>
  );
}

function useCountUp(target) {
  const [value, setValue] = useState(() => (reducedMotion() ? target : 0));
  useEffect(() => {
    if (!target || reducedMotion()) return undefined;
    let frame;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, Math.max(0, t - t0) / 600);
      setValue(Math.round(target * (1 - (1 - k) ** 3)));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

function Result({ quiz, missed, open, onNew, onRetry }) {
  const total = quiz.qs.length;
  const pct = quiz.score / total;
  const shown = useCountUp(quiz.score);
  return (
    <div className="qwrap">
      <div className="qcard">
        <p className="qkind">your result</p>
        <div className="result">
          <div><div className="score">{shown} / {total}</div><div className="summary">{Math.round(pct * 100)}% correct</div></div>
        </div>
        <p>{pct === 1 ? 'Perfect round.' : pct >= 0.7 ? 'Solid. Review the misses below.' : 'Keep going. The missed words are now in your learning list.'}</p>
        {missed.length > 0 && (
          <>
            <h3>missed words</h3>
            <div className="chips">{missed.map((w) => <button key={w.key} className="chip" onClick={(e) => open(w.i, e.currentTarget)}>{w.w}<Icon name="arrow-up-right" /></button>)}</div>
          </>
        )}
        <div className="row">
          <button className="btn" onClick={onNew}><Icon name="rotate-ccw" />New quiz</button>
          {missed.length > 0 && <button className="btn quiet" onClick={onRetry}><Icon name="repeat" />Retry missed words</button>}
        </div>
      </div>
    </div>
  );
}
