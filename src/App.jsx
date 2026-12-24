import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig } from 'motion/react';
import { DECKS } from './lib/decks.js';
import { reducedMotion, useHash, useMedia } from './lib/hooks.js';
import { loadDays, loadPrefs, loadProgress, saveDays, savePrefs, saveProgress } from './lib/storage.js';
import { dayStamp } from './lib/words.js';
import DeckView from './components/DeckView.jsx';
import Home from './components/Home.jsx';
import { Toast } from './components/ui.jsx';

export default function App() {
  const hash = useHash(); // #easy and #gre open a deck, anything else is home
  const deck = Object.hasOwn(DECKS, hash) ? DECKS[hash] : null;
  const [saved] = useState(loadProgress);
  const [progress, setProgress] = useState(saved);
  const [savedDays] = useState(loadDays);
  const [days, setDays] = useState(savedDays);
  const [theme, setTheme] = useState(() => loadPrefs().theme);
  const [toast, setToast] = useState(null);
  const timer = useRef(0);
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const dark = theme === 'dark' || (theme !== 'light' && systemDark);

  useEffect(() => { if (progress !== saved) saveProgress(progress); }, [progress, saved]);
  useEffect(() => { if (days !== savedDays) saveDays(days); }, [days, savedDays]);
  useLayoutEffect(() => {
    if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  /* status: 'k' known, 'l' learning, undefined clears it. Returns a function that undoes the change. */
  function setStatus(word, status) {
    const before = progress[word.key];
    const day = days[word.key];
    const put = (map, value) => {
      const next = { ...map };
      if (value) next[word.key] = value; else delete next[word.key];
      return next;
    };
    if (status !== before) {
      setProgress((p) => put(p, status));
      setDays((m) => put(m, status && dayStamp()));
    }
    return () => {
      setProgress((p) => put(p, before));
      setDays((m) => put(m, day));
    };
  }

  const hideToast = useCallback(() => {
    clearTimeout(timer.current);
    setToast((t) => t && { ...t, show: false });
  }, []);
  const showToast = useCallback((text, icon, undo) => {
    clearTimeout(timer.current);
    setToast({ text, icon, undo, show: true });
    timer.current = setTimeout(hideToast, undo ? 4000 : 2200);
  }, [hideToast]);

  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); hideToast(); }, [deck, hideToast]);

  /* The new theme spreads out from the button as a growing circle (see `spread` in styles.css). */
  function toggleTheme(e) {
    const next = dark ? 'light' : 'dark';
    savePrefs({ theme: next });
    if (!document.startViewTransition || reducedMotion()) {
      setTheme(next);
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const { style } = document.documentElement;
    style.setProperty('--spread-at', `${x}px ${y}px`);
    style.setProperty('--spread-to', `${reach}px`);
    document.startViewTransition(() => flushSync(() => setTheme(next)));
  }

  const shared = { progress, days, dark, toggleTheme };
  return (
    <MotionConfig reducedMotion="user">
      {deck
        ? <DeckView key={deck.id} deck={deck} setStatus={setStatus} toast={showToast} {...shared} />
        : <Home {...shared} />}
      <Toast toast={toast} onClose={hideToast} />
    </MotionConfig>
  );
}
