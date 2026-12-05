import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export function useScrollReveal(reducedMotion) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return [ref, visible];
}

export function useCountUp(target, active, reducedMotion) {
  const [value, setValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return;
    }
    if (!active) return;

    let rafId = null;
    const duration = 680;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, active, reducedMotion]);

  return value;
}

export function useFlipList(orderedIds, reducedMotion) {
  const nodesRef = useRef({});
  const prevTopsRef = useRef({});

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const nextTops = {};
    orderedIds.forEach((id) => {
      const el = nodesRef.current[id];
      if (el) {
        nextTops[id] = el.getBoundingClientRect().top;
      }
    });

    orderedIds.forEach((id) => {
      const el = nodesRef.current[id];
      const prevTop = prevTopsRef.current[id];
      const nextTop = nextTops[id];
      if (el && typeof prevTop === 'number' && typeof nextTop === 'number') {
        const deltaY = prevTop - nextTop;
        if (Math.abs(deltaY) > 1) {
          el.style.transition = 'none';
          el.style.transform = `translateY(${deltaY}px)`;
          requestAnimationFrame(() => {
            el.style.transition = 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
            el.style.transform = '';
          });
        }
      }
    });

    prevTopsRef.current = nextTops;
  }, [orderedIds, reducedMotion]);

  return useCallback(
    (id) => (el) => {
      if (el) {
        nodesRef.current[id] = el;
      } else {
        delete nodesRef.current[id];
      }
    },
    []
  );
}
