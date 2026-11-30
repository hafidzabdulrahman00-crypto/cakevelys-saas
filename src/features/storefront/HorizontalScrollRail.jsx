import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Reusable smooth horizontal scroll rail with snap, desktop drag-to-scroll,
 * edge fade indicators, prev/next buttons, and GPU progress bar.
 */
export default function HorizontalScrollRail({
  title,
  subtitle,
  ariaLabel,
  headerExtra,
  scrollStep = 280,
  resetKey,
  showProgress = true,
  className = '',
  trackClassName = '',
  children,
}) {
  const trackRef = useRef(null);
  const progressBarRef = useRef(null);
  const dragStateRef = useRef({ active: false, moved: false, startX: 0, startScrollLeft: 0 });
  const justDraggedRef = useRef(false);
  const rafRef = useRef(0);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  const syncScrollMetrics = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      const track = trackRef.current;
      if (!track) return;

      const { scrollLeft, scrollWidth, clientWidth } = track;
      const maxScroll = Math.max(0, scrollWidth - clientWidth);
      const overflow = maxScroll > 4;
      const nextLeft = scrollLeft > 4;
      const nextRight = scrollLeft < maxScroll - 4;

      setHasOverflow((prev) => (prev === overflow ? prev : overflow));
      setCanScrollLeft((prev) => (prev === nextLeft ? prev : nextLeft));
      setCanScrollRight((prev) => (prev === nextRight ? prev : nextRight));

      if (progressBarRef.current) {
        const progress = overflow ? Math.min(1, Math.max(0, scrollLeft / maxScroll)) : 0;
        const thumbSize = overflow ? Math.max(0.18, Math.min(1, clientWidth / Math.max(1, scrollWidth))) : 1;
        progressBarRef.current.style.setProperty('--rail-progress', progress.toFixed(4));
        progressBarRef.current.style.setProperty('--rail-thumb-size', thumbSize.toFixed(4));
      }
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return undefined;

    syncScrollMetrics();

    let resizeObserver = null;
    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver(() => {
        syncScrollMetrics();
      });
      resizeObserver.observe(track);
    }

    window.addEventListener('resize', syncScrollMetrics, { passive: true });
    return () => {
      window.removeEventListener('resize', syncScrollMetrics);
      if (resizeObserver) resizeObserver.disconnect();
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [syncScrollMetrics]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: 0, behavior: 'auto' });
    syncScrollMetrics();
  }, [resetKey, syncScrollMetrics]);

  const handleScrollBy = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    track.scrollBy({
      left: direction * scrollStep,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const handleMouseDown = (event) => {
    if (event.button !== 0) return;
    if (event.target.closest('input, select, textarea, [data-no-drag]')) return;

    const track = trackRef.current;
    if (!track) return;

    dragStateRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
    };

    const handleMouseMove = (moveEvent) => {
      const state = dragStateRef.current;
      if (!state.active || !trackRef.current) return;
      const deltaX = moveEvent.clientX - state.startX;
      if (!state.moved && Math.abs(deltaX) > 7) {
        state.moved = true;
        justDraggedRef.current = true;
        trackRef.current.classList.add('is-dragging');
      }
      if (state.moved) {
        trackRef.current.scrollLeft = state.startScrollLeft - deltaX;
      }
    };

    const handleMouseUp = () => {
      dragStateRef.current.active = false;
      if (trackRef.current) {
        trackRef.current.classList.remove('is-dragging');
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 0);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleClickCapture = (event) => {
    if (justDraggedRef.current) {
      event.preventDefault();
      event.stopPropagation();
      justDraggedRef.current = false;
    }
  };

  const showHeader = Boolean(title || subtitle || headerExtra || hasOverflow);

  return (
    <div className={`hscroll-rail ${className}`.trim()}>
      {showHeader && (
        <div className="hscroll-head">
          <div className="hscroll-head-copy">
            {title && <div className="hscroll-title">{title}</div>}
            {subtitle && <div className="hscroll-subtitle">{subtitle}</div>}
          </div>

          {(headerExtra || hasOverflow) && (
            <div className="hscroll-controls">
              {headerExtra}
              {hasOverflow && (
                <div className="hscroll-arrow-group" data-no-drag>
                  <button
                    type="button"
                    className="hscroll-arrow-btn"
                    onClick={() => handleScrollBy(-1)}
                    disabled={!canScrollLeft}
                    aria-label="Geser ke kiri"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="hscroll-arrow-btn"
                    onClick={() => handleScrollBy(1)}
                    disabled={!canScrollRight}
                    aria-label="Geser ke kanan"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div
        className={`hscroll-viewport ${canScrollLeft ? 'has-fade-left' : ''} ${
          canScrollRight ? 'has-fade-right' : ''
        }`.trim()}
      >
        <div
          ref={trackRef}
          role="region"
          aria-label={ariaLabel || title || 'Daftar gulir horizontal'}
          className={`hscroll-track ${trackClassName}`.trim()}
          onScroll={syncScrollMetrics}
          onMouseDown={handleMouseDown}
          onClickCapture={handleClickCapture}
        >
          {children}
        </div>
      </div>

      {showProgress && hasOverflow && (
        <div className="hscroll-progress" aria-hidden="true">
          <div ref={progressBarRef} className="hscroll-progress-bar" />
        </div>
      )}
    </div>
  );
}
