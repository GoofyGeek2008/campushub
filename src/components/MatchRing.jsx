export function MatchRing({ percent, size = 76, stroke = 4, label = 'Match' }) {
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${percent}% match`}>
      <svg width={size} height={size} className="-rotate-90 overflow-visible" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke="rgba(245,158,11,0.16)" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="var(--accent)"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - Math.max(0, Math.min(100, percent)) / 100)}
          style={{ filter: 'drop-shadow(0 0 5px var(--accent))' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-light tracking-tight text-accent tabular-nums leading-none" style={{ fontSize: size * 0.27 }}>
          {percent}%
        </span>
        <span className="uppercase tracking-[0.14em] text-[#8C7A63] mt-1" style={{ fontSize: Math.max(8, size * 0.1) }}>
          {label}
        </span>
      </div>
    </div>
  );
}
