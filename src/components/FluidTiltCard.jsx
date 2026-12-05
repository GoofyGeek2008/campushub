import { useState, useEffect, useRef } from 'react';

export function FluidTiltCard({ children, reducedMotion, maxTilt = 7, className = '' }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, active: false });
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const coarse =
        'ontouchstart' in window ||
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      setIsTouch(Boolean(coarse));
    }
  }, []);

  const disabled = reducedMotion || isTouch;

  const handleMouseMove = (e) => {
    if (disabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: Number((-(normY - 0.5) * maxTilt * 2).toFixed(2)),
      rotateY: Number(((normX - 0.5) * maxTilt * 2).toFixed(2)),
      glowX: Math.round(normX * 100),
      glowY: Math.round(normY * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, active: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: '1100px' }}
      className={className}
    >
      <div
        ref={cardRef}
        style={
          disabled
            ? { transformStyle: 'preserve-3d' }
            : {
                transformStyle: 'preserve-3d',
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: tilt.active
                  ? 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                backgroundImage: tilt.active
                  ? `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(245, 158, 11, 0.16), transparent 60%)`
                  : undefined,
              }
        }
        className="relative transition-shadow duration-300"
      >
        {children}
      </div>
    </div>
  );
}
