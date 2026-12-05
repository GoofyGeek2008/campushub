import { MatchRing } from '../components/MatchRing.jsx';
import { Countdown } from '../components/Countdown.jsx';
import { HypeButton } from '../components/HypeButton.jsx';
import { useMemo, useCallback } from 'react';
import { SlidingTabs } from '../components/SlidingTabs.jsx';
import { Icons } from '../components/icons.jsx';
import { useScrollReveal, useCountUp, useFlipList } from '../hooks/motion.js';
import { CONSTANTS } from '../lib/constants.js';
import { getUrgency, formatDate, sortAndFilter } from '../lib/utils.js';

export function DashboardRow({
  opportunity,
  match,
  participation,
  isExpanded,
  flipRef,
  onToggleExpand,
  onSelectOpportunity,
  reducedMotion,
  hypeCount,
  isHyped,
  onToggleHype,
}) {
  const [revealRef, isVisible] = useScrollReveal(reducedMotion);
  const targetPercent = match?.match_percent ?? 0;
  const animatedPercent = useCountUp(targetPercent, isVisible, reducedMotion);

  const urgency = getUrgency(opportunity.deadline);
  const urgStyle = CONSTANTS.URGENCY_STYLES[urgency.level];
  const typeLabel =
    CONSTANTS.TYPE_META[opportunity.type]?.label || opportunity.type;

  const combinedRef = useCallback(
    (node) => {
      revealRef.current = node;
      flipRef(node);
    },
    [revealRef, flipRef]
  );

  return (
    <article
      ref={combinedRef}
      className={`reveal-row ${
        isVisible ? 'is-visible' : ''
      } group py-6 sm:py-7 px-3 -mx-3 hover:bg-[#161008]/75 transition-colors`}
    >
      <div
        onClick={() => onSelectOpportunity(opportunity.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectOpportunity(opportunity.id);
          }
        }}
        className="cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#8C7A63]">
            <span className="uppercase tracking-[0.11em] font-medium text-[#D6C7B2]">
              {typeLabel}
            </span>
            <span>·</span>
            <span>{opportunity.org}</span>
            <span>·</span>
            <span>{opportunity.campus === 'on' ? 'On campus' : 'Off campus'}</span>
            {participation && (
              <>
                <span>·</span>
                <span className="text-accent font-medium capitalize">
                  {participation.status}
                </span>
              </>
            )}
          </div>

          <h2 className="text-lg sm:text-[21px] font-normal tracking-[-0.01em] text-[#FFFBEB] group-hover:translate-x-1 transition-transform duration-200">
            {opportunity.title}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#D6C7B2]">
            {match && match.matched_skills.length > 0 && (
              <span className="text-amber-300">
                Matched: {match.matched_skills.slice(0, 4).join(' · ')}
              </span>
            )}
            {opportunity.niche.map((n) => (
              <span key={n} className="text-[#8C7A63] capitalize">
                · {n}
              </span>
            ))}
            {opportunity.prize_pool && (
              <span className="text-[#D6C7B2]">· {opportunity.prize_pool}</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
          <MatchRing percent={animatedPercent} />

          <div className="flex flex-wrap items-center justify-end gap-3">
            <span className={`inline-flex items-center gap-1.5 text-xs ${urgStyle.textClass}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${urgStyle.dotClass}`} />
              {urgency.label}
            </span>
            {urgency.level !== 'closed' && (
              <Countdown deadline={opportunity.deadline} className="hidden md:inline text-[11px] text-[#8C7A63]" />
            )}
            <HypeButton
              count={hypeCount}
              active={isHyped}
              disabled={urgency.level === 'closed' && !isHyped}
              onClick={() => onToggleHype(opportunity.id)}
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand(opportunity.id);
              }}
              aria-expanded={isExpanded}
              aria-label={isExpanded ? 'Collapse summary' : 'Expand summary'}
              className="p-1 text-[#8C7A63] hover:text-[#FFFBEB] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Icons.ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isExpanded ? 'rotate-180 text-accent' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className={`expand-grid ${isExpanded ? 'is-open' : ''}`}>
        <div className="expand-inner">
          <div className="pt-4 mt-3 border-t border-amber-900/35 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#D6C7B2]">
            <p className="sm:col-span-2 leading-relaxed">{opportunity.description}</p>
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#8C7A63]">
                Deadline &amp; Apply
              </p>
              <p className="text-[#FFFBEB]">{formatDate(opportunity.deadline, true)}</p>
              {match && match.missing_skills.length > 0 && (
                <p className="text-[#8C7A63]">
                  Gaps: {match.missing_skills.join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function DashboardScreen({
  opportunities,
  matches,
  participations,
  filters,
  sort,
  expandedId,
  loading,
  error,
  onChangeFilters,
  onChangeSort,
  onToggleExpand,
  onSelectOpportunity,
  onRetry,
  reducedMotion,
  hypes,
  onToggleHype,
  needsResume,
  onAddResume,
}) {
  const matchesMap = useMemo(() => {
    const map = {};
    matches.forEach((m) => {
      map[m.opportunity_id] = m;
    });
    return map;
  }, [matches]);

  const participationsMap = useMemo(() => {
    const map = {};
    participations.forEach((p) => {
      map[p.opportunity_id] = p;
    });
    return map;
  }, [participations]);

  const visibleOpportunities = useMemo(
    () => sortAndFilter(opportunities, matchesMap, filters, sort, hypes.counts),
    [opportunities, matchesMap, filters, sort, hypes.counts]
  );

  const orderedIds = useMemo(
    () => visibleOpportunities.map((o) => o.id),
    [visibleOpportunities]
  );

  const getFlipRef = useFlipList(orderedIds, reducedMotion);

  const headingTitle =
    filters.type === 'hackathon'
      ? 'Hackathons & Build Sprints'
      : filters.type === 'internship'
      ? 'Internships & Fellowships'
      : 'Ranked For Your Trajectory';

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-10 pt-10 pb-28 animate-fade-up">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent mb-2">
            Personalized Feed · {visibleOpportunities.length}{' '}
            {visibleOpportunities.length === 1 ? 'Match' : 'Matches'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] hero-gradient-text">
            {headingTitle}
          </h1>
        </div>

        <div className="relative w-full sm:w-64">
          <Icons.Search className="w-3.5 h-3.5 text-[#8C7A63] absolute left-0 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
            placeholder="Filter by skill, org, title…"
            aria-label="Search opportunities"
            className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 pl-6 pr-2 py-1.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {needsResume && (
        <div className="mb-6 py-3 px-4 border border-amber-500/30 bg-amber-950/30 flex flex-wrap items-center justify-between gap-3 text-xs text-[#D6C7B2]">
          <span>Scores use only your course, goal and interests so far. Add your resume for sharper matches.</span>
          <button type="button" onClick={onAddResume} className="text-accent font-medium editorial-link">
            Add resume →
          </button>
        </div>
      )}

      <div className="space-y-5 pb-6 border-b border-amber-900/35">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <SlidingTabs
            ariaLabel="Filter by opportunity type"
            activeId={filters.type}
            onChange={(type) => onChangeFilters({ ...filters, type })}
            tabs={[
              { id: 'all', label: 'All' },
              { id: 'internship', label: 'Internship' },
              { id: 'hackathon', label: 'Hackathon' },
              { id: 'scholarship', label: 'Scholarship' },
              { id: 'event', label: 'Event' },
            ]}
          />

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#8C7A63]">
            <span className="uppercase tracking-[0.12em] text-[10px]">Sort:</span>
            {[
              { id: 'best_match', label: 'Best match' },
              { id: 'deadline', label: 'Deadline' },
              { id: 'prize_pool', label: 'Prize pool' },
              { id: 'hyped', label: 'Hyped' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSort(opt.id)}
                className={`transition-colors ${
                  sort === opt.id
                    ? 'text-accent font-medium underline underline-offset-4'
                    : 'hover:text-[#FFFBEB]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-[#8C7A63]">
            <span className="uppercase tracking-[0.12em] text-[10px]">Niche:</span>
            {['all', ...CONSTANTS.NICHES].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChangeFilters({ ...filters, niche: n })}
                className={`capitalize transition-colors ${
                  filters.niche === n
                    ? 'text-[#FFFBEB] font-medium underline underline-offset-4 decoration-[var(--accent)]'
                    : 'hover:text-[#FFFBEB]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-[#8C7A63]">
            <span className="uppercase tracking-[0.12em] text-[10px]">Campus:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'on', label: 'On campus' },
              { id: 'off', label: 'Off campus' },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onChangeFilters({ ...filters, campus: c.id })}
                className={`transition-colors ${
                  filters.campus === c.id
                    ? 'text-[#FFFBEB] font-medium underline underline-offset-4 decoration-[var(--accent)]'
                    : 'hover:text-[#FFFBEB]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="py-8 border-b border-amber-900/35 flex items-center justify-between text-sm text-rose-400">
          <span>{error}</span>
          <button type="button" onClick={onRetry} className="editorial-link font-medium">
            Retry
          </button>
        </div>
      )}

      {loading && opportunities.length === 0 ? (
        <div className="divide-y divide-amber-900/35">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="py-7 space-y-3 animate-pulse">
              <div className="h-3 w-40 bg-amber-950/60 rounded" />
              <div className="h-6 w-2/3 bg-amber-950/60 rounded" />
              <div className="h-3 w-1/3 bg-amber-950/60 rounded" />
            </div>
          ))}
        </div>
      ) : visibleOpportunities.length === 0 ? (
        <div className="py-16 text-center space-y-3 border-b border-amber-900/35">
          <p className="text-lg font-light text-[#FFFBEB]">
            No opportunities match your active filters.
          </p>
          <p className="text-sm text-[#8C7A63]">
            Try clearing one of the type, niche, or campus tabs above.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() =>
                onChangeFilters({ type: 'all', niche: 'all', campus: 'all', query: '' })
              }
              className="text-sm font-medium text-accent editorial-link"
            >
              Reset all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-amber-900/35 border-b border-amber-900/35">
          {visibleOpportunities.map((opp) => (
            <DashboardRow
              key={opp.id}
              opportunity={opp}
              match={matchesMap[opp.id]}
              participation={participationsMap[opp.id]}
              isExpanded={expandedId === opp.id}
              flipRef={getFlipRef(opp.id)}
              onToggleExpand={onToggleExpand}
              onSelectOpportunity={onSelectOpportunity}
              reducedMotion={reducedMotion}
              hypeCount={hypes.counts[opp.id] || 0}
              isHyped={hypes.mine.includes(opp.id)}
              onToggleHype={onToggleHype}
            />
          ))}
        </div>
      )}
    </div>
  );
}
