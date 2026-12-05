import { HypeButton } from '../components/HypeButton.jsx';
import { OrgRail } from '../components/OrgRail.jsx';
import { useState, useMemo } from 'react';
import { HeroTiltArtifact } from '../components/HeroTiltArtifact.jsx';
import { OpportunityPostArtwork } from '../components/OpportunityPostArtwork.jsx';
import { Icons } from '../components/icons.jsx';
import { CONSTANTS } from '../lib/constants.js';
import { getUrgency, formatDate } from '../lib/utils.js';

export function PublicPreviewScreen({
  siteSettings,
  opportunities,
  loading,
  error,
  onRetry,
  onNavigateAuth,
  reducedMotion,
  hypeCounts,
}) {
  const [likedIds, setLikedIds] = useState({});
  const [savedIds, setSavedIds] = useState({});
  const [selectedOrg, setSelectedOrg] = useState(null);

  const openPosts = useMemo(
    () => opportunities.filter((o) => {
      const closesAt = o.type === 'event' ? o.ends_at : o.deadline;
      return getUrgency(closesAt).level !== 'closed';
    }),
    [opportunities]
  );
  const upcomingFeed = useMemo(
    () => openPosts.filter((o) => !selectedOrg || o.org === selectedOrg).slice(0, 10),
    [openPosts, selectedOrg]
  );

  const toggleLike = (e, id) => {
    e.stopPropagation();
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSave = (e, id) => {
    e.stopPropagation();
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative z-10 min-h-screen text-[#FFFBEB]">
      <header className="sticky top-0 z-30 bg-[#0D0904]/85 backdrop-blur-xl border-b border-amber-900/35">
        <div className="max-w-5xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2 w-2 rounded-full bg-accent shadow-[0_0_12px_var(--accent)]"
              aria-hidden="true"
            />
            <span className="text-base font-medium tracking-tight text-[#FFFBEB]">
              {siteSettings.site_name}
            </span>
          </div>

          <nav aria-label="Public navigation" className="flex items-center gap-7">
            <button
              type="button"
              onClick={() => onNavigateAuth('signup')}
              className="text-sm text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => onNavigateAuth('signin')}
              className="text-sm font-medium text-accent editorial-link focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Sign in
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 sm:px-10 pt-14 sm:pt-20 pb-28">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pb-16 sm:pb-24 border-b border-amber-900/35">
          <div className="lg:col-span-7 space-y-6">
            <p
              style={{ '--stagger': 0 }}
              className="animate-fade-up text-[11px] font-medium uppercase tracking-[0.16em] text-accent"
            >
              Student Opportunity &amp; Skill Matching Hub
            </p>
            <h1
              style={{ '--stagger': 1 }}
              className="animate-fade-up text-4xl sm:text-5xl lg:text-[56px] font-light tracking-[-0.03em] leading-[1.06] hero-gradient-text"
            >
              {siteSettings.hero_headline}
            </h1>
            <p
              style={{ '--stagger': 2 }}
              className="animate-fade-up text-base sm:text-lg text-[#D6C7B2] font-normal leading-relaxed max-w-xl"
            >
              {siteSettings.hero_subheadline}
            </p>

            <div
              style={{ '--stagger': 3 }}
              className="animate-fade-up pt-2 flex flex-wrap items-center gap-7"
            >
              <button
                type="button"
                onClick={() => onNavigateAuth('signin')}
                className="px-6 py-3 text-sm font-medium bg-accent shadow-[0_0_28px_-6px_var(--accent)] hover:opacity-95 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0904]"
              >
                Sign in for tailored matches
              </button>
              <a
                href="#public-feed"
                className="text-sm text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link"
              >
                Browse campus stream ↓
              </a>
            </div>
          </div>

          <div
            style={{ '--stagger': 2 }}
            className="animate-fade-up lg:col-span-5"
          >
            <HeroTiltArtifact reducedMotion={reducedMotion} />
          </div>
        </section>

        <section
          aria-label="Personalization notice"
          className="py-6 border-b border-amber-900/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <p className="text-sm text-[#D6C7B2]">
            Viewing public campus posts. Sign in with your student profile or resume to
            unlock ranked <span className="text-[#FFFBEB] font-medium">% Match</span>{' '}
            scores, plain-language explanations, and 7-day prep checklists.
          </p>
          <button
            type="button"
            onClick={() => onNavigateAuth('signin')}
            className="text-sm font-medium text-accent editorial-link shrink-0 self-start sm:self-auto"
          >
            Unlock personal ranking <Icons.ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </section>

        <section id="public-feed" className="pt-12 max-w-2xl mx-auto">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63]">
              Campus Event Stream ({upcomingFeed.length} Posts)
            </h2>
            <span className="text-xs text-[#8C7A63]">Visual preview</span>
          </div>

          <OrgRail opportunities={openPosts} selected={selectedOrg} onSelect={setSelectedOrg} />

          {error && (
            <div className="py-8 border-y border-amber-900/35 flex items-center justify-between text-sm text-rose-400">
              <span>{error}</span>
              <button
                type="button"
                onClick={onRetry}
                className="editorial-link font-medium"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-8">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-[#161008]/90 border border-amber-900/30 p-5 space-y-4 animate-pulse"
                >
                  <div className="h-4 w-44 bg-amber-950/60 rounded" />
                  <div className="aspect-[16/9] w-full bg-amber-950/40 rounded" />
                  <div className="h-4 w-3/4 bg-amber-950/60 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-9">
              {upcomingFeed.map((opp) => {
                const closesAt = opp.type === 'event' ? opp.ends_at : opp.deadline;
                const urgency = getUrgency(closesAt);
                const urgStyle = CONSTANTS.URGENCY_STYLES[urgency.level];
                const isLiked = Boolean(likedIds[opp.id]);
                const isSaved = Boolean(savedIds[opp.id]);
                const orgInitials = opp.org
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase();

                return (
                  <article
                    key={opp.id}
                    onClick={() => onNavigateAuth('signin')}
                    className="group bg-[#161008]/90 backdrop-blur-md border border-amber-500/20 hover:border-amber-400/50 transition-colors cursor-pointer overflow-hidden shadow-[0_18px_45px_-20px_rgba(0,0,0,0.8)]"
                  >
                    <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-full border border-amber-400/50 bg-[#23190B] text-amber-300 text-xs font-semibold flex items-center justify-center shrink-0">
                          {orgInitials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#FFFBEB] truncate">
                            {opp.org}
                          </p>
                          <p className="text-[11px] text-[#8C7A63] truncate">
                            {opp.posted_by} · {opp.campus === 'on' ? 'On campus' : 'Off campus'}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs shrink-0 ${urgStyle.textClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${urgStyle.dotClass}`}
                        />
                        {urgency.label}
                      </span>
                    </div>

                    <OpportunityPostArtwork opportunity={opp} />

                    <div className="px-5 pt-3.5 pb-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={(e) => toggleLike(e, opp.id)}
                          aria-label="Like opportunity post"
                          className={`transition-transform active:scale-110 ${
                            isLiked ? 'text-rose-400' : 'text-[#D6C7B2] hover:text-[#FFFBEB]'
                          }`}
                        >
                          <Icons.Heart
                            className="w-5 h-5"
                            fill={isLiked ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigateAuth('signin');
                          }}
                          aria-label="Share opportunity"
                          className="text-[#D6C7B2] hover:text-[#FFFBEB] transition-colors"
                        >
                          <Icons.Share2 className="w-5 h-5" />
                        </button>
                        <HypeButton count={hypeCounts[opp.id] || 0} onClick={() => onNavigateAuth('signin')} />
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-xs font-medium text-accent group-hover:underline underline-offset-4">
                          Sign in to see % Match →
                        </span>
                        <button
                          type="button"
                          onClick={(e) => toggleSave(e, opp.id)}
                          aria-label="Bookmark opportunity"
                          className={`transition-colors ${
                            isSaved ? 'text-accent' : 'text-[#D6C7B2] hover:text-[#FFFBEB]'
                          }`}
                        >
                          <Icons.Bookmark
                            className="w-5 h-5"
                            fill={isSaved ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="px-5 pb-5 space-y-2">
                      <p className="text-sm text-[#FFFBEB] leading-relaxed">
                        <span className="font-semibold mr-2">
                          {opp.org.toLowerCase().replace(/[^a-z0-9]/g, '')}
                        </span>
                        {opp.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-amber-300/90 pt-0.5">
                        {opp.niche.map((n) => (
                          <span key={n}>#{n}</span>
                        ))}
                        {opp.required_skills.slice(0, 3).map((sk) => (
                          <span key={sk} className="text-[#8C7A63]">
                            #{sk.toLowerCase().replace(/\s+/g, '')}
                          </span>
                        ))}
                      </div>

                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#8C7A63] pt-1">
                        {opp.type === 'event' ? 'Event ends' : 'Deadline'} {formatDate(closesAt)} · {opp.prize_pool}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
