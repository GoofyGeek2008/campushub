import { useState, useLayoutEffect, useRef } from 'react';

export function SlidingTabs({ tabs, activeId, onChange, ariaLabel }) {
  const containerRef = useRef(null);
  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    const activeEl = tabRefs.current[activeId];
    const containerEl = containerRef.current;
    if (activeEl && containerEl) {
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      });
    }
  }, [activeId, tabs]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className="relative inline-flex flex-wrap items-center gap-5 border-b border-amber-900/40"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`pb-2.5 text-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              isActive
                ? 'text-[#FFFBEB] font-medium'
                : 'text-[#8C7A63] hover:text-[#FFFBEB]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
      {indicator.ready && (
        <span
          aria-hidden="true"
          style={{
            transform: `translateX(${indicator.left}px)`,
            width: `${indicator.width}px`,
          }}
          className="pointer-events-none absolute bottom-[-1px] left-0 h-[1.5px] bg-accent transition-all duration-300 ease-out"
        />
      )}
    </div>
  );
}
