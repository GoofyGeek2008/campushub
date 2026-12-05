import { useEffect, useRef, useState } from 'react';
import { MatchRing } from '../components/MatchRing.jsx';
import { Countdown } from '../components/Countdown.jsx';
import { HypeButton } from '../components/HypeButton.jsx';
import { Confetti } from '../components/Confetti.jsx';
import { safeHttpUrl } from '../lib/links.js';
import { downloadDeadlineIcs } from '../lib/ics.js';
import { FluidTiltCard } from '../components/FluidTiltCard.jsx';
import { Icons } from '../components/icons.jsx';
import { CONSTANTS } from '../lib/constants.js';
import { getUrgency, formatDate } from '../lib/utils.js';

export function OpportunityDetailScreen({
  opportunity,
  match,
  explanation,
  checklistState,
  participation,
  loadingExplanation,
  loadingParticipation,
  errorExplanation,
  onBack,
  onRetryExplanation,
  onSetParticipation,
  onToggleChecklistItem,
  reducedMotion,
  hypeCount,
  isHyped,
  onToggleHype,
  siteName,
}) {
  const doneNow = (checklistState || []).filter(Boolean).length;
  const total = explanation?.prep_checklist.length || 0;
  const previousDone = useRef(doneNow);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    const justFinished = total > 0 && doneNow === total && previousDone.current < total;
    previousDone.current = doneNow;
    if (justFinished && !reducedMotion) setCelebrating(true);
  }, [doneNow, total, reducedMotion]);

  useEffect(() => {
    if (!celebrating) return undefined;
    const t = setTimeout(() => setCelebrating(false), 3400);
    return () => clearTimeout(t);
  }, [celebrating]);

  if (!opportunity) {
    return (
      <div className="max-w-4xl mx-auto px-6 sm:px-10 py-16 space-y-4">
        <p className="text-lg font-light text-[#FFFBEB]">Opportunity not found.</p>
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-accent editorial-link"
        >
          ← Back to feed
        </button>
      </div>
    );
  }

  const urgency = getUrgency(opportunity.deadline);
  const urgStyle = CONSTANTS.URGENCY_STYLES[urgency.level];
  const typeLabel =
    CONSTANTS.TYPE_META[opportunity.type]?.label || opportunity.type;
  const completedCount = (checklistState || []).filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-10 pt-8 pb-28 animate-fade-up">
      <div className="mb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link focus:outline-none focus-visible:ring-2"
        >
          <Icons.ArrowLeft className="w-3.5 h-3.5" />
          Back to feed
        </button>
      </div>

      <header className="pb-8 border-b border-amber-900/35 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#8C7A63]">
            <span className="uppercase tracking-[0.12em] font-medium text-[#D6C7B2]">
              {typeLabel}
            </span>
            <span>·</span>
            <span>{opportunity.org}</span>
            <span>·</span>
            <span>{opportunity.campus === 'on' ? 'On campus' : 'Off campus'}</span>
          </div>

          <span className={`inline-flex items-center gap-2 text-xs ${urgStyle.textClass}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${urgStyle.dotClass}`} />
            {urgency.label} ({formatDate(opportunity.deadline)})
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-light tracking-[-0.025em] leading-[1.12] hero-gradient-text max-w-2xl">
            {opportunity.title}
          </h1>

          {match && (
              <MatchRing percent={match.match_percent} size={108} stroke={5} />
          )}
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-6">
          <button
            type="button"
            disabled={loadingParticipation}
            onClick={() =>
              onSetParticipation(
                opportunity.id,
                participation ? null : 'participated'
              )
            }
            className="px-6 py-2.5 text-sm font-medium bg-accent shadow-[0_0_24px_-6px_var(--accent)] hover:opacity-95 disabled:opacity-60 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0904]"
          >
            {participation
              ? `Participating (${participation.status}) ✓`
              : "I'm participating"}
          </button>

          {participation && (
            <div className="flex items-center gap-4 text-xs text-[#D6C7B2]">
              <span>Stage:</span>
              {CONSTANTS.PARTICIPATION_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onSetParticipation(opportunity.id, st)}
                  className={`capitalize transition-colors ${
                    participation.status === st
                      ? 'text-accent font-medium underline underline-offset-4'
                      : 'text-[#8C7A63] hover:text-[#FFFBEB]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

            <div className="flex flex-wrap items-center gap-5 sm:ml-auto">
              <HypeButton
                count={hypeCount}
                active={isHyped}
                disabled={urgency.level === 'closed' && !isHyped}
                onClick={() => onToggleHype(opportunity.id)}
              />
              {urgency.level !== 'closed' && (
                <button
                  type="button"
                  onClick={() => downloadDeadlineIcs(opportunity, siteName)}
                  className="text-sm text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link"
                >
                  Add deadline to calendar
                </button>
              )}
              {safeHttpUrl(opportunity.application_link) && (
          <a
            href={safeHttpUrl(opportunity.application_link)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFFBEB] editorial-link"
          >
            <span>Open application link</span>
            <Icons.ExternalLink className="w-3.5 h-3.5" />
          </a>
              )}
            </div>
        </div>
      </header>

      <section
        aria-label="Opportunity logistics"
        className="py-6 border-b border-amber-900/35 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm"
      >
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1">
            Deadline
          </p>
          <p className="text-[#FFFBEB]">{formatDate(opportunity.deadline, true)}</p>
          <Countdown deadline={opportunity.deadline} className="block mt-1 text-xs text-accent" />
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1">
            Prize Pool / Stipend
          </p>
          <p className="text-[#FFFBEB]">{opportunity.prize_pool || 'Not specified'}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1">
            Schedule
          </p>
          <p className="text-[#FFFBEB]">
            {formatDate(opportunity.starts_at)} – {formatDate(opportunity.ends_at)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1">
            How to Apply
          </p>
          <p className="text-[#D6C7B2] text-xs leading-relaxed">
            {opportunity.apply_method}
          </p>
        </div>
      </section>

      <section className="py-8 border-b border-amber-900/35 space-y-6">
        <div>
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63] mb-3">
            Overview
          </h2>
          <p className="text-base text-[#FFFBEB] leading-relaxed font-normal">
            {opportunity.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div>
            <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63] mb-2.5">
              Required Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {opportunity.required_skills.map((skill) => {
                const isMatched = match?.matched_skills.includes(skill);
                return (
                  <span
                    key={skill}
                    className={`px-2.5 py-1 text-xs border ${
                      isMatched
                        ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 font-medium'
                        : 'border-amber-900/40 text-[#D6C7B2]'
                    }`}
                  >
                    {isMatched ? `✓ ${skill}` : `· ${skill}`}
                  </span>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63] mb-2.5">
              Niches &amp; Organizer
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#D6C7B2]">
              {opportunity.niche.map((n) => (
                <span key={n} className="capitalize">
                  · {n}
                </span>
              ))}
              <span className="text-[#8C7A63]">Posted by {opportunity.posted_by}</span>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Match explanation" className="pt-8 space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
            Why This Opportunity Fits You
          </h2>
          {explanation && (
            <span className="text-xs text-[#8C7A63]">
              Prep progress: {completedCount} / {explanation.prep_checklist.length}
            </span>
          )}
        </div>

        {errorExplanation && (
          <div className="py-4 border-y border-amber-900/35 flex items-center justify-between text-sm text-rose-400">
            <span>{errorExplanation}</span>
            <button
              type="button"
              onClick={onRetryExplanation}
              className="editorial-link font-medium"
            >
              Retry explanation
            </button>
          </div>
        )}

        {loadingExplanation && !explanation ? (
          <div className="space-y-6 animate-pulse" aria-busy="true">
            <div className="space-y-2.5">
              <div className="h-4 w-full bg-amber-950/60 rounded" />
              <div className="h-4 w-5/6 bg-amber-950/60 rounded" />
            </div>
            <div className="flex gap-2">
              <div className="h-6 w-20 bg-amber-950/60 rounded" />
              <div className="h-6 w-24 bg-amber-950/60 rounded" />
            </div>
            <div className="space-y-3 pt-2">
              {[1, 2, 3, 4, 5, 6, 7].map((idx) => (
                <div key={idx} className="h-4 w-4/5 bg-amber-950/60 rounded" />
              ))}
            </div>
          </div>
        ) : explanation ? (
          <div className="space-y-8">
            <FluidTiltCard reducedMotion={reducedMotion} maxTilt={4}>
              <p className="text-lg sm:text-xl font-light leading-relaxed text-[#FFFBEB] border-l-2 border-accent bg-[#161008]/85 backdrop-blur-md p-5">
                {explanation.why_it_fits}
              </p>
            </FluidTiltCard>

            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63] mb-2.5">
                Missing Skills to Brush Up
              </h3>
              {explanation.missing_skills.length === 0 ? (
                <p className="text-sm text-[#D6C7B2]">
                  You cover every listed skill for this opportunity.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {explanation.missing_skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 text-xs border border-amber-500/40 bg-amber-950/30 text-amber-300"
                    >
                      · {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63] mb-4">
                7-Day Preparation Checklist
              </h3>
                <div
                  className="h-1.5 mb-4 bg-amber-950/60 overflow-hidden"
                  role="progressbar"
                  aria-label="Prep checklist progress"
                  aria-valuenow={completedCount}
                  aria-valuemin={0}
                  aria-valuemax={explanation.prep_checklist.length}
                >
                  <div
                    className="h-full bg-accent transition-all duration-500"
                    style={{ width: `${(completedCount / explanation.prep_checklist.length) * 100}%` }}
                  />
                </div>
                {completedCount === explanation.prep_checklist.length && (
                  <p role="status" className="text-sm text-accent mb-3">All seven days done. Go submit it.</p>
                )}
              <ul className="divide-y divide-amber-900/35 border-y border-amber-900/35">
                {explanation.prep_checklist.map((step, idx) => {
                  const checked = Boolean(checklistState?.[idx]);
                  return (
                    <li key={idx}>
                      <label className="py-3.5 flex items-start gap-3.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleChecklistItem(opportunity.id, idx)}
                          className="mt-1 h-4 w-4 accent-[var(--accent)] cursor-pointer"
                        />
                        <span
                          className={`text-sm leading-relaxed transition-colors ${
                            checked
                              ? 'line-through text-[#8C7A63]'
                              : 'text-[#FFFBEB] group-hover:text-amber-300'
                          }`}
                        >
                          {step}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : null}
      </section>
      {celebrating && <Confetti />}
    </div>
  );
}
