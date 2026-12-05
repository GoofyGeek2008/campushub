import { useMemo } from 'react';
import { getUrgency, formatDate } from '../lib/utils.js';

export function HistoryScreen({
  participations,
  opportunities,
  onSelectOpportunity,
  onNavigateDashboard,
}) {
  const timelineEntries = useMemo(() => {
    return participations
      .map((p) => {
        const opp = opportunities.find((o) => o.id === p.opportunity_id);
        return opp ? { participation: p, opportunity: opp } : null;
      })
      .filter(Boolean);
  }, [participations, opportunities]);

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 pt-10 pb-28 animate-fade-up">
      <div className="mb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent mb-2">
          Activity Record · {timelineEntries.length}{' '}
          {timelineEntries.length === 1 ? 'Entry' : 'Entries'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] hero-gradient-text">
          Participation History
        </h1>
      </div>

      {timelineEntries.length === 0 ? (
        <div className="py-16 border-y border-amber-900/35 space-y-3">
          <p className="text-lg font-light text-[#FFFBEB]">No tracked opportunities yet.</p>
          <p className="text-sm text-[#8C7A63]">
            Open any opportunity and select “I’m participating” to build your timeline.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onNavigateDashboard}
              className="text-sm font-medium text-accent editorial-link"
            >
              Explore ranked feed →
            </button>
          </div>
        </div>
      ) : (
        <ol className="relative border-l border-amber-500/35 ml-2.5 space-y-10 py-2">
          {timelineEntries.map(({ participation, opportunity }) => {
            const urgency = getUrgency(opportunity.deadline);
            return (
              <li key={opportunity.id} className="pl-7 relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-[#0D0904]"
                />

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#8C7A63]">
                    <span className="uppercase tracking-[0.12em] font-medium text-accent">
                      {participation.status}
                    </span>
                    <span>·</span>
                    <span>{formatDate(opportunity.starts_at)}</span>
                    <span>·</span>
                    <span>{urgency.label}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectOpportunity(opportunity.id)}
                    className="text-left text-lg sm:text-xl font-normal text-[#FFFBEB] hover:translate-x-1 transition-transform block focus:outline-none focus-visible:ring-2"
                  >
                    {opportunity.title}
                  </button>

                  <p className="text-xs text-[#D6C7B2]">
                    {opportunity.org} · {opportunity.prize_pool}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
