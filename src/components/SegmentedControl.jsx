import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Minimalist segmented pill control with GPU-composited sliding active glider.
 */
export default function SegmentedControl({
  options = [],
  value,
  onChange,
  ariaLabel = 'Pilihan tampilan',
}) {
  const btnRefs = useRef({});
  const [gliderStyle, setGliderStyle] = useState({ left: 0, width: 0, opacity: 0 });

  useIsoLayoutEffect(() => {
    const sync = () => {
      const activeEl = btnRefs.current[value];
      if (!activeEl) {
        setGliderStyle((prev) => ({ ...prev, opacity: 0 }));
        return;
      }
      setGliderStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        opacity: 1,
      });
    };

    sync();
    const rafId = window.requestAnimationFrame(sync);
    window.addEventListener('resize', sync, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', sync);
    };
  }, [value, options.length]);

  return (
    <div className="cb-segmented-bar" role="tablist" aria-label={ariaLabel}>
      <span
        className="cb-seg-glider"
        aria-hidden="true"
        style={{
          width: gliderStyle.width,
          transform: `translate3d(${gliderStyle.left}px, 0, 0)`,
          opacity: gliderStyle.opacity,
        }}
      />
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              btnRefs.current[opt.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            className={`cb-segmented-btn ${active ? 'is-active' : ''}`.trim()}
            onClick={() => onChange?.(opt.id)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
