import { useMemo } from 'react';
import { createPortal } from 'react-dom';

const COLORS = ['var(--accent)', '#FDE68A', '#FFFBEB', '#FBBF24', '#EA580C'];

export function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 350,
        duration: 1700 + Math.random() * 1100,
        drift: (Math.random() - 0.5) * 220,
        color: COLORS[i % COLORS.length],
        size: 5 + Math.random() * 6,
      })),
    []
  );
  // Portal: parents with a CSS transform would otherwise trap position: fixed.
  return createPortal(
    <div aria-hidden="true" className="fixed inset-0 z-[60] pointer-events-none overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            background: p.color,
            animationDelay: `${p.delay}ms`,
            animationDuration: `${p.duration}ms`,
            '--drift': `${p.drift}px`,
          }}
        />
      ))}
    </div>,
    document.body
  );
}
