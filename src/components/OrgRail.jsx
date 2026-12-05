export function orgInitials(org) {
  return org.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

/** Stories-style row of organisers; selecting one filters the feed. */
export function OrgRail({ opportunities, selected, onSelect }) {
  const orgs = [...new Set(opportunities.map((o) => o.org))];
  if (!orgs.length) return null;
  const item = (key, name, short, active, onClick) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={name}
      className="w-[72px] shrink-0 flex flex-col items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
    >
      <span className={`p-[2px] rounded-full transition-transform ${active ? 'rail-ring scale-105' : 'bg-amber-900/50'}`}>
        <span className="h-14 w-14 rounded-full border-2 border-[#0D0904] bg-[#23190B] text-amber-300 text-sm font-semibold flex items-center justify-center">
          {short}
        </span>
      </span>
      <span className={`w-full truncate text-[10px] ${active ? 'text-[#FFFBEB]' : 'text-[#8C7A63]'}`}>{name}</span>
    </button>
  );
  return (
    <div className="rail-scroll flex gap-3 overflow-x-auto pt-1 pb-5 mb-6 border-b border-amber-900/35" aria-label="Organisers">
      {item('__all', 'All posts', 'All', !selected, () => onSelect(null))}
      {orgs.map((org) => item(org, org, orgInitials(org), selected === org, () => onSelect(selected === org ? null : org)))}
    </div>
  );
}
