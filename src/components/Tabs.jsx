import { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { SPRING } from '../lib/motion.js';
import { Icon } from './ui.jsx';

/* One indicator slides between measured positions, so page scrolling can't throw it off. */
export default function Tabs({ tabs, value, onChange }) {
  const root = useRef(null);
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    const active = root.current.querySelector('[aria-pressed="true"]');
    const measure = () => setBox({ x: active.offsetLeft, width: active.offsetWidth });
    measure();
    const ro = new ResizeObserver(measure); // fonts loading, or labels hiding on narrow phones
    ro.observe(root.current);
    ro.observe(active);
    return () => ro.disconnect();
  }, [value]);
  return (
    <span className="tabs" ref={root}>
      {box && <motion.span className="tab-bg" initial={false} animate={box} transition={SPRING} />}
      {tabs.map(([id, icon, label]) => (
        <button key={id} data-v={id} aria-pressed={value === id} onClick={() => onChange(id)}><Icon name={icon} /><span>{label}</span></button>
      ))}
    </span>
  );
}
