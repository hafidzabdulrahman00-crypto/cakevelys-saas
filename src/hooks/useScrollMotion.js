import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

function prefersReducedMotion() {
  if (typeof window === 'undefined') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}

const RING_CIRCUMFERENCE = 100.53;
let activeLenis = null;

/**
 * Silky momentum wheel smooth scroll using Lenis.
 * Keeps native mobile touch crisp (syncTouch: false) and respects reduced motion.
 */
export function useSmoothScroll({ disabled = false } = {}) {
  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return undefined;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      syncTouch: false,
      anchors: true,
    });
    activeLenis = lenis;

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!activeLenis) return;
    if (disabled) {
      activeLenis.stop();
    } else {
      activeLenis.start();
    }
  }, [disabled]);
}

/**
 * Lenis-aware scroll-to-top helper with silky quartic ease-out or instant jump on route switch.
 */
export function smoothScrollToTop({ immediate = false } = {}) {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    activeLenis.scrollTo(0, {
      immediate: immediate || prefersReducedMotion(),
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }
  window.scrollTo({
    top: 0,
    behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

/**
 * GPU-composited top page scroll progress hairline + optional circular SVG ring
 * (zero React re-renders).
 */
export function usePageScrollProgress(barRef, ringRef = null) {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let ticking = false;

    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      const barEl = barRef?.current;
      if (barEl) {
        barEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const ringEl = ringRef?.current;
      if (ringEl) {
        ringEl.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [barRef, ringRef]);
}

/**
 * Damped rAF-lerped desktop-safe parallax driver updating CSS custom property --hero-p (-1..1).
 * Automatically stops its rAF loop when settled (zero idle CPU) and disables on mobile/reduced-motion.
 */
export function useHeroParallax(sectionRef) {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let rafId = 0;
    let current = 0;
    let target = 0;

    const computeTarget = () => {
      const el = sectionRef?.current;
      if (!el) return;
      if (prefersReducedMotion() || window.innerWidth < 768) {
        current = 0;
        target = 0;
        el.style.setProperty('--hero-p', '0');
        return;
      }
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      target = Math.max(-1, Math.min(1, -rect.top / Math.max(300, vh * 0.85)));
    };

    const tick = () => {
      rafId = 0;
      const el = sectionRef?.current;
      if (!el) return;
      const diff = target - current;
      if (Math.abs(diff) < 0.0005) {
        current = target;
        el.style.setProperty('--hero-p', current.toFixed(4));
        return;
      }
      current += diff * 0.14;
      el.style.setProperty('--hero-p', current.toFixed(4));
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      computeTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    computeTarget();
    current = target;
    sectionRef?.current?.style.setProperty('--hero-p', current.toFixed(4));

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sectionRef]);
}

const SPOTLIGHT_SELECTOR =
  '.cv-fx-card, .cb-bento-tile, .cb-admin-tile, .cb-inventory-tile, .cb-action-row, .cv-product-card, .cv-utility-card, .cv-step-card, .cv-category-card, .cv-recommender-card, .cv-review-card, .cv-hscroll-card, .cv-story-beat, .cv-about-fact-card, .cv-about-photo-card, .cv-cart-item-card, .cv-order-mini-step, .cv-storefront .card, .cv-admin-shell .card, .cv-admin-shell .stat-card, .cv-admin-shell .nav-item';

const TILT_SELECTOR =
  '.cb-bento-tile, .cv-category-card, .cv-hscroll-card, .cb-admin-kpi-tilt, .cv-admin-shell .stat-card, .cb-inventory-tile';

/**
 * Single delegated pointermove listener that updates --mx / --my spotlight coords
 * and rAF-lerped 3D micro-tilt (--rx / --ry) on showcase cards with zero React re-renders.
 */
export function useSpotlightDelegation(containerRef) {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const root = containerRef?.current;
    if (!root) return undefined;

    let pointerRafId = 0;
    let tiltRafId = 0;
    let lastEvent = null;
    let activeTiltCard = null;
    let curRx = 0;
    let curRy = 0;
    let tgtRx = 0;
    let tgtRy = 0;

    const releaseTiltCard = (card) => {
      if (!card) return;
      delete card.dataset.tilting;
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    };

    const tickTilt = () => {
      tiltRafId = 0;
      if (!activeTiltCard) return;
      curRx += (tgtRx - curRx) * 0.16;
      curRy += (tgtRy - curRy) * 0.16;
      activeTiltCard.style.setProperty('--rx', `${curRx.toFixed(2)}deg`);
      activeTiltCard.style.setProperty('--ry', `${curRy.toFixed(2)}deg`);

      if (Math.abs(tgtRx - curRx) > 0.015 || Math.abs(tgtRy - curRy) > 0.015) {
        tiltRafId = window.requestAnimationFrame(tickTilt);
      }
    };

    const applySpotlight = () => {
      pointerRafId = 0;
      const e = lastEvent;
      if (!e || prefersReducedMotion() || window.innerWidth < 768) {
        if (activeTiltCard) {
          releaseTiltCard(activeTiltCard);
          activeTiltCard = null;
        }
        return;
      }

      const card = e.target?.closest?.(SPOTLIGHT_SELECTOR);
      if (card && root.contains(card)) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${Math.round(e.clientX - rect.left)}px`);
        card.style.setProperty('--my', `${Math.round(e.clientY - rect.top)}px`);
      }

      const tiltCard = e.target?.closest?.(TILT_SELECTOR);
      if (tiltCard && root.contains(tiltCard)) {
        if (activeTiltCard && activeTiltCard !== tiltCard) {
          releaseTiltCard(activeTiltCard);
          curRx = 0;
          curRy = 0;
        }
        activeTiltCard = tiltCard;
        activeTiltCard.dataset.tilting = 'true';
        const rect = tiltCard.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          tgtRx = -ny * 4.4;
          tgtRy = nx * 4.4;
          if (!tiltRafId) {
            tiltRafId = window.requestAnimationFrame(tickTilt);
          }
        }
      } else if (activeTiltCard) {
        releaseTiltCard(activeTiltCard);
        activeTiltCard = null;
        curRx = 0;
        curRy = 0;
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      lastEvent = e;
      if (!pointerRafId) {
        pointerRafId = window.requestAnimationFrame(applySpotlight);
      }
    };

    const onPointerLeave = () => {
      if (activeTiltCard) {
        releaseTiltCard(activeTiltCard);
        activeTiltCard = null;
        curRx = 0;
        curRy = 0;
      }
    };

    root.addEventListener('pointermove', onPointerMove, { passive: true });
    root.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
      if (pointerRafId) window.cancelAnimationFrame(pointerRafId);
      if (tiltRafId) window.cancelAnimationFrame(tiltRafId);
      if (activeTiltCard) {
        releaseTiltCard(activeTiltCard);
        activeTiltCard = null;
      }
    };
  }, [containerRef]);
}

const REVEAL_SELECTOR =
  '.cv-home-steps, .cv-category-grid, .cv-review-grid, .cv-hscroll-track, .cv-pinned-story, .cv-utility-grid, .cv-about-grid, .cb-bento-grid > .cb-bento-tile';

/**
 * Scroll-triggered section reveal using IntersectionObserver.
 * Only animates elements starting below the fold; includes safety fallback so nothing stays hidden.
 */
export function useScrollReveal(containerRef, watchKey) {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (prefersReducedMotion() || typeof window.IntersectionObserver === 'undefined') {
      return undefined;
    }

    const root = containerRef?.current;
    if (!root) return undefined;

    const nodes = Array.from(root.querySelectorAll(REVEAL_SELECTOR));
    if (nodes.length === 0) return undefined;

    const pendingNodes = [];
    const foldThreshold = window.innerHeight * 0.94;

    nodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top > foldThreshold) {
        node.classList.add('cv-reveal-pending');
        node.classList.remove('cv-reveal-in');
        pendingNodes.push(node);
      } else {
        node.classList.remove('cv-reveal-pending');
        node.classList.add('cv-reveal-in');
      }
    });

    if (pendingNodes.length === 0) return undefined;

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('cv-reveal-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    pendingNodes.forEach((node) => observer.observe(node));

    const fallbackTimer = window.setTimeout(() => {
      pendingNodes.forEach((node) => {
        if (!node.classList.contains('cv-reveal-in')) {
          node.classList.add('cv-reveal-in');
        }
      });
    }, 1200);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [containerRef, watchKey]);
}

/**
 * Smooth momentum/inertia drag scrolling + zero-rerender GPU scaleX progress bar
 * for Horizontal Lookbooks.
 */
export function useHorizontalInertia(trackRef, progressFillRef) {
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    lastX: 0,
    startScrollLeft: 0,
    velocity: 0,
    momentumRaf: 0,
  });

  useEffect(() => {
    const track = trackRef?.current;
    if (!track) return undefined;

    let rafId = 0;
    const syncProgress = () => {
      rafId = 0;
      const fill = progressFillRef?.current;
      if (!fill || !trackRef?.current) return;
      const el = trackRef.current;
      const max = Math.max(1, el.scrollWidth - el.clientWidth);
      const ratio = Math.min(1, Math.max(0.16, el.scrollLeft / max));
      fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncProgress);
      }
    };

    syncProgress();
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (dragRef.current.momentumRaf) {
        window.cancelAnimationFrame(dragRef.current.momentumRaf);
      }
    };
  }, [trackRef, progressFillRef]);

  const stopMomentum = () => {
    if (dragRef.current.momentumRaf) {
      window.cancelAnimationFrame(dragRef.current.momentumRaf);
      dragRef.current.momentumRaf = 0;
    }
  };

  const launchMomentum = () => {
    stopMomentum();
    const step = () => {
      const el = trackRef?.current;
      if (!el || dragRef.current.active) {
        dragRef.current.momentumRaf = 0;
        return;
      }
      if (Math.abs(dragRef.current.velocity) < 0.4) {
        dragRef.current.velocity = 0;
        dragRef.current.momentumRaf = 0;
        return;
      }
      el.scrollLeft += dragRef.current.velocity;
      dragRef.current.velocity *= 0.92;
      dragRef.current.momentumRaf = window.requestAnimationFrame(step);
    };
    if (Math.abs(dragRef.current.velocity) >= 0.8) {
      dragRef.current.momentumRaf = window.requestAnimationFrame(step);
    }
  };

  const handlers = {
    onMouseDown: (e) => {
      const el = trackRef?.current;
      if (!el) return;
      stopMomentum();
      dragRef.current.active = true;
      dragRef.current.startX = e.pageX;
      dragRef.current.lastX = e.pageX;
      dragRef.current.startScrollLeft = el.scrollLeft;
      dragRef.current.velocity = 0;
      setIsDragging(true);
    },
    onMouseMove: (e) => {
      const el = trackRef?.current;
      if (!dragRef.current.active || !el) return;
      const vx = dragRef.current.lastX - e.pageX;
      dragRef.current.velocity = vx * 0.85;
      dragRef.current.lastX = e.pageX;
      el.scrollLeft = dragRef.current.startScrollLeft - (e.pageX - dragRef.current.startX);
    },
    onMouseUp: () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      setIsDragging(false);
      launchMomentum();
    },
    onMouseLeave: () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      setIsDragging(false);
      launchMomentum();
    },
  };

  return { isDragging, handlers };
}
