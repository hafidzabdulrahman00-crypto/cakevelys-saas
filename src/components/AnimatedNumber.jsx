import React, { useEffect, useRef, useState } from 'react';

function prefersReducedMotion() {
  if (typeof window === 'undefined') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}

const defaultFormat = (n) => Math.round(n).toLocaleString('id-ID');

/**
 * rAF quartic ease-out number counter with reduced-motion fallback.
 */
export default function AnimatedNumber({ value, format = defaultFormat, duration = 480 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? target : 0));
  const currentRef = useRef(prefersReducedMotion() ? target : 0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentRef.current = target;
      setDisplay(target);
      return undefined;
    }

    const from = currentRef.current;
    const delta = target - from;
    if (Math.abs(delta) < 0.01) {
      currentRef.current = target;
      setDisplay(target);
      return undefined;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / Math.max(120, duration));
      const eased = 1 - Math.pow(1 - t, 4);
      const next = from + delta * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, duration]);

  return <span className="cb-anim-num">{format(display)}</span>;
}
