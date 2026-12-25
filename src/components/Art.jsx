import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { reducedMotion } from '../lib/hooks.js';

const DIR = `${import.meta.env.BASE_URL}art/`;

/* These open on a blank or misleading frame, so they rest part-way through instead. */
const REST_LATER = /^(butterfly|chart-down|chart-up|cursing-face|glowing-star|light-bulb|rainbow|seedling|target|zipper-face)\./;

/* Loads when it nears the screen, plays twice when it comes into view, then rests. Pointing at it plays it again. */
function Animation({ file, onFail }) {
  const box = useRef(null);
  const [loading, setLoading] = useState(true);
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
        anim.addEventListener('DOMLoaded', () => { setLoading(false); rest(); if (seen) play(); });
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
  return <span ref={box} className={loading ? 'art shimmer' : 'art'} aria-hidden="true" />;
}

/* Shimmers until the file arrives. One the browser already holds is complete before the first paint, so it never flashes. */
function Picture({ file, className, onFail }) {
  const img = useRef(null);
  const [loading, setLoading] = useState(true);
  useLayoutEffect(() => { if (img.current.complete) setLoading(false); }, []);
  return <img ref={img} className={loading ? `${className} shimmer` : className} src={DIR + file} alt="" loading="lazy" decoding="async" draggable="false"
    onLoad={() => setLoading(false)} onError={onFail} />;
}

function kind(file) {
  if (file.endsWith('.webp')) return 'art scene storyset';
  if (file.startsWith('scenes/')) return 'art scene';
  return file.includes('/') ? 'art' : 'art wide';
}

function LoadedArt({ file, fallback }) {
  const [failed, setFailed] = useState(false);
  const [fail] = useState(() => () => setFailed(true));
  if (failed) return fallback;
  if (file.endsWith('.json')) return <Animation file={file} onFail={fail} />;
  return <Picture file={file} className={kind(file)} onFail={fail} />;
}

/* The word's picture, or `fallback` when it has none or the file does not load. Keyed, so each file starts its own loading state. */
export default function Art({ file, fallback = null }) {
  return file ? <LoadedArt key={file} file={file} fallback={fallback} /> : fallback;
}

export function StorysetCredit({ file }) {
  if (!file?.startsWith('scenes/storyset/')) return null;
  return <p className="picture-credit"><a href="https://storyset.com/">Illustration by Storyset</a></p>;
}
