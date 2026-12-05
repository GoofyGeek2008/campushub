import { ConnectLinks } from '../components/ConnectLinks.jsx';
import { useState, useMemo } from 'react';
import { FluidTiltCard } from '../components/FluidTiltCard.jsx';
import { SlidingTabs } from '../components/SlidingTabs.jsx';
import { Icons } from '../components/icons.jsx';

export function FindPeopleScreen({ people, reducedMotion }) {
  const [groupFilter, setGroupFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return people.filter((person) => {
      if (
        groupFilter !== 'all' &&
        !person.groups.some((g) => g.toLowerCase() === groupFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        person.full_name.toLowerCase().includes(q) ||
        person.course.toLowerCase().includes(q) ||
        person.semester.toLowerCase().includes(q) ||
        person.groups.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [people, groupFilter, searchQuery]);

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-10 pt-10 pb-28 animate-fade-up">
      <div className="mb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent mb-2">
          Campus Network · {filteredPeople.length} Discoverable Students
        </p>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] hero-gradient-text">
            Find People &amp; Teammates
          </h1>

          <div className="relative w-full sm:w-64">
            <Icons.Search className="w-3.5 h-3.5 text-[#8C7A63] absolute left-0 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, ECE, semester…"
              aria-label="Search students"
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 pl-6 pr-2 py-1.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="pb-6 border-b border-amber-900/35">
        <SlidingTabs
          ariaLabel="Filter people by interest group"
          activeId={groupFilter}
          onChange={setGroupFilter}
          tabs={[
            { id: 'all', label: 'All groups' },
            { id: 'technical', label: 'Technical' },
            { id: 'recruitment', label: 'Recruitment' },
            { id: 'cultural', label: 'Cultural' },
            { id: 'sports', label: 'Sports' },
          ]}
        />
      </div>

      {filteredPeople.length === 0 ? (
        <div className="py-16 text-center space-y-2 border-b border-amber-900/35">
          <p className="text-lg font-light text-[#FFFBEB]">No matching students found.</p>
          <p className="text-sm text-[#8C7A63]">
            Try switching interest group tabs or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
          {filteredPeople.map((person) => {
            const initials = person.full_name
              .split(/\s+/)
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <FluidTiltCard key={person.id} reducedMotion={reducedMotion} maxTilt={5}>
                <article className="p-6 bg-[#161008]/90 backdrop-blur-md border border-amber-500/20 hover:border-amber-400/50 transition-colors flex flex-col justify-between gap-5 h-full">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="h-11 w-11 rounded-full border border-amber-400/50 bg-[#23190B] text-accent font-medium text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div>
                        <h2 className="text-base font-medium text-[#FFFBEB]">
                          {person.full_name}
                        </h2>
                        <p className="text-xs text-[#D6C7B2] mt-0.5">{person.course}</p>
                        <p className="text-[11px] text-[#8C7A63] mt-0.5">{person.semester}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-amber-900/35 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {person.groups.map((grp) => (
                        <span
                          key={grp}
                          className="px-2.5 py-0.5 text-[11px] border border-amber-500/30 bg-amber-950/30 text-amber-200"
                        >
                          · {grp}
                        </span>
                      ))}
                    </div>

                    <ConnectLinks person={person} />
                  </div>
                </article>
              </FluidTiltCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
