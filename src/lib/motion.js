/* Shared motion settings: content rises out of a blur, controls move on springs. */
export const EASE = [0.25, 0.4, 0.25, 1];
export const SPRING = { type: 'spring', stiffness: 600, damping: 38 };

/* For parts visible on load. */
export const arrive = (delay = 0) => ({
  initial: { opacity: 0, y: 8, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.5, ease: EASE, delay },
});

/* For cards revealed while scrolling; each column follows the one before it. */
export const reveal = (column = 0) => ({
  initial: { opacity: 0, y: 24, filter: 'blur(8px)' },
  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.6, ease: EASE, delay: column * 0.08 },
});

/* For search results, which change with every letter. */
export const appear = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2, ease: EASE } };
