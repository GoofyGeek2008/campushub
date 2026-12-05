import { Icons } from './icons.jsx';

export function HypeButton({ count = 0, active = false, disabled = false, onClick, label = 'Hype' }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      aria-label={`${active ? 'Remove hype' : 'Hype this opportunity'} (${count} hypes)`}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onKeyDown={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border transition-all active:scale-110 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
        active
          ? 'border-amber-400 bg-amber-500/20 text-accent font-medium shadow-[0_0_18px_-4px_var(--accent)]'
          : 'border-amber-900/50 text-[#D6C7B2] hover:text-[#FFFBEB] hover:border-amber-400/60'
      }`}
    >
      <Icons.Flame className="w-3.5 h-3.5" fill={active ? 'currentColor' : 'none'} />
      <span>{label}</span>
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
