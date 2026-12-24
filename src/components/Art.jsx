import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../lib/hooks.js';

const DIR = `${import.meta.env.BASE_URL}art/`;

/* These open on a blank or misleading frame, so they rest part-way through instead. */
const REST_LATER = /^(butterfly|chart-down|chart-up|cursing-face|glowing-star|light-bulb|rainbow|seedling|target|zipper-face)\./;

/* Loads when it nears the screen, plays twice when it comes into view, then rests. Pointing at it plays it again. */
function Animation({ file, onFail }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    const still = reducedMotion();
    let anim;
    let gone = false;
    let seen = false;
    const rest = () => anim.goToAndStop(REST_LATER.test(file) ? anim.totalFrames * 0.4 : 0, true);
    const play = () => { if (anim && !still) anim.goToAndPlay(0, true); };
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      try {
        const { default: lottie } = await import('lottie-web/build/player/lottie_light');
        if (gone) return;
        anim = lottie.loadAnimation({ container: el, path: DIR + file, loop: 1, autoplay: false });
        anim.addEventListener('data_failed', onFail);
        anim.addEventListener('DOMLoaded', () => { rest(); if (seen) play(); });
        anim.addEventListener('complete', rest);
      } catch { if (!gone) onFail(); }
    }, { rootMargin: '300px' });
    const inView = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!anim?.isLoaded) return;
      if (seen) play(); else rest();
    }, { threshold: 0.5 });
    near.observe(el);
    inView.observe(el);
    const host = el.closest('.tile') || el;
    host.addEventListener('pointerenter', play);
    return () => {
      gone = true;
      near.disconnect();
      inView.disconnect();
      host.removeEventListener('pointerenter', play);
      anim?.destroy();
    };
  }, [file, onFail]);
  return <span ref={box} className="art" aria-hidden="true" />;
}

/* The word's picture, or `fallback` when it has none or the file does not load. */
export default function Art({ file, fallback = null }) {
  const [failed, setFailed] = useState(null);
  const [fail] = useState(() => () => setFailed(true));
  if (!file || failed) return fallback;
  if (file.endsWith('.webp')) return <img className="art scene storyset" src={DIR + file} alt="" loading="lazy" decoding="async" draggable="false" onError={fail} />;
  if (file.endsWith('.svg')) return <img className={file.startsWith('scenes/') ? 'art scene' : file.includes('/') ? 'art' : 'art wide'} src={DIR + file} alt="" loading="lazy" draggable="false" onError={fail} />;
  return <Animation file={file} onFail={fail} />;
}

export function StorysetCredit({ file }) {
  if (!file?.startsWith('scenes/storyset/')) return null;
  return <p className="picture-credit"><a href="https://storyset.com/">Illustration by Storyset</a></p>;
}
