import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { wordRegex } from '../lib/words.js';

const SPRITE = `${import.meta.env.BASE_URL}icons.svg`;

export function Icon({ name }) {
  return <svg className="ic" aria-hidden="true"><use href={`${SPRITE}#i-${name}`} /></svg>;
}

/* A coloured backdrop with a cream panel rising from its lower edge. `seed` picks the colours. */
export function Cover({ seed, className = '', style, children }) {
  return <span className={`cover c${seed % 8} ${className}`} style={style}><span className="paper">{children}</span></span>;
}

/* The sentence with every form of the word highlighted. */
export function Marked({ text, word }) {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(wordRegex(word, 'gi'))) {
    out.push(text.slice(at, m.index), <mark key={m.index}>{m[0]}</mark>);
    at = m.index + m[0].length;
  }
  return <>{out}{text.slice(at)}</>;
}

export function SpeakButton({ text, className, toast }) {
  const [on, setOn] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function speak() {
    if (!('speechSynthesis' in window)) { toast('Audio is not supported in this browser', 'volume-x'); return; }
    const stop = () => { clearTimeout(timer.current); setOn(false); };
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    u.rate = 0.9;
    u.onend = u.onerror = stop;
    clearTimeout(timer.current);
    timer.current = setTimeout(stop, 4000);
    setOn(true);
    window.speechSynthesis.speak(u);
  }
  return <button className={className + (on ? ' speaking' : '')} onClick={speak} aria-label="Hear pronunciation" title="Listen"><Icon name="volume-2" /></button>;
}

export function ThemeButton({ dark, onToggle }) {
  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
  return <button className="round theme" id="themeBtn" onClick={onToggle} aria-label={label} title={label}><Icon name={dark ? 'sun' : 'moon'} /></button>;
}

export function ProgressBar({ counts, delay = 0.5 }) {
  const spring = { type: 'spring', stiffness: 120, damping: 22, delay };
  return (
    <span className="pbar" aria-hidden="true">
      <motion.i className="k" initial={{ width: 0 }} animate={{ width: `${counts.k / counts.all * 100}%` }} transition={spring} />
      <motion.i className="l" initial={{ width: 0 }} animate={{ width: `${counts.l / counts.all * 100}%` }} transition={spring} />
    </span>
  );
}

export function Empty({ children, onReset }) {
  return (
    <div className="empty"><Icon name="search-x" /><p>{children}</p>
      <button className="pill" onClick={onReset}><Icon name="rotate-ccw" />Reset filters</button></div>
  );
}

export const SavedNote = () => <p className="foot">your progress is saved in this browser</p>;

/* Noto's CC BY licence requires this credit to stay visible. */
export const ArtCredit = () => (
  <p className="credit">Animations: <a href="https://googlefonts.github.io/noto-emoji-animation/">Noto Animated Emoji</a> by Google, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Characters: <a href="https://opendoodles.com/">Open Doodles</a> by Pablo Stanley.</p>
);

export function Toast({ toast, onClose }) {
  return (
    <div className={`toast${toast?.show ? ' show' : ''}`} id="toast" role="status" aria-live="polite">
      {toast && <><Icon name={toast.icon} /><span>{toast.text}</span>
        {toast.undo && <button type="button" onClick={() => { onClose(); toast.undo(); }}>Undo</button>}</>}
    </div>
  );
}
