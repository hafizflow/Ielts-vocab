import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE, SPRING, arrive } from '../lib/motion.js';
import { STATUS, countStatuses, plural } from '../lib/words.js';
import { Icon, ProgressBar } from './ui.jsx';

function Menu({ id, label, value, options, onPick }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const current = options.find((o) => o.id === value);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => { if (!root.current.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <div className="menu" ref={root} id={id}>
      <button className="pill" aria-haspopup="true" aria-expanded={open} aria-label={`${label}: ${current.name}`} onClick={() => setOpen(!open)}>
        <Icon name={current.icon} />{current.label}<Icon name="chevron-down" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="menu-list" role="group" aria-label={label}
            initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: EASE }}>
            {options.map((o) => (
              <button key={o.id} data-v={o.id} aria-pressed={o.id === value} onClick={() => { onPick(o.id); setOpen(false); }}>
                <Icon name={o.icon} /><span>{o.name}</span><small>{o.count}</small>{o.id === value && <Icon name="check" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Search({ inputRef, query, setQuery, onClear, onWide }) {
  const [focused, setFocused] = useState(false);
  const wide = focused || query !== '';
  useEffect(() => onWide(wide), [wide, onWide]);
  return (
    <label className={`pill search${wide ? ' wide' : ''}`}>
      <Icon name="search" />
      <motion.input id="q" ref={inputRef} type="search" autoComplete="off" aria-label="Search words" value={query}
        placeholder={wide ? 'Word, meaning or synonym' : 'Search'}
        initial={false} animate={{ width: wide ? '24ch' : '6ch' }} transition={SPRING}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape') { setQuery(''); e.currentTarget.blur(); } }} />
      <AnimatePresence>
        {query && (
          <motion.button key="clear" className="clr" id="qclr" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={onClear}
            initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ ...SPRING, damping: 28 }}><Icon name="x" /></motion.button>
        )}
      </AnimatePresence>
    </label>
  );
}

function Summary({ counts, matching, narrowed, today }) {
  if (narrowed) return <><b>{matching}</b> of {plural(counts.all, 'word')}</>;
  if (!counts.k) return 'Watch your vocabulary grow.';
  return <>Known <b>{counts.k}</b> of {counts.all}{today > 0 && <> · <b>{today}</b> today</>}</>;
}

export default function Toolbar({ deck, progress, status, onStatus, matching, today, search }) {
  const [wide, setWide] = useState(false); // on phones an open search takes the whole row
  const counts = countStatuses(deck.words, progress);
  const statuses = Object.entries(STATUS).map(([id, s]) => ({ id, name: id === 'all' ? 'All words' : s.name, label: id === 'all' ? 'All' : s.name, icon: s.icon, count: counts[id] }));
  return (
    <div className="toolbar">
      <div className={`trow${wide && search ? ' searching' : ''}`}>
        <motion.p className="summary" {...arrive(0.1)}><Summary counts={counts} matching={matching} today={today} narrowed={search?.query.trim() || status !== 'all'} /></motion.p>
        <motion.div className="tools" {...arrive(0.2)}>
          {search && <Search {...search} onWide={setWide} />}
          <Menu id="statuses" label="Status" value={status} options={statuses} onPick={onStatus} />
        </motion.div>
      </div>
      <motion.div {...arrive(0.3)}><ProgressBar counts={counts} /></motion.div>
    </div>
  );
}
