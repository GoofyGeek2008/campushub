export function getUrgency(deadlineIso) {
  const now = Date.now();
  const target = new Date(deadlineIso).getTime();
  const diffMs = target - now;
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (Number.isNaN(target) || diffMs <= 0) {
    return { days: Math.min(days || -1, -1), label: 'Closed', level: 'closed' };
  }
  if (days <= 3) {
    return {
      days,
      label: days === 1 ? 'Closes in 1d' : `Closes in ${days}d`,
      level: 'urgent',
    };
  }
  if (days <= 7) {
    return { days, label: `Closes in ${days}d`, level: 'soon' };
  }
  return { days, label: `Closes in ${days}d`, level: 'open' };
}

export function formatDate(isoString, includeTime = false) {
  if (!isoString) return 'TBD';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'TBD';
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  if (!includeTime) return datePart;
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

export function parsePrizeAmount(prizePool) {
  if (!prizePool) return 0;
  const match = prizePool.replace(/,/g, '').match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[1]) : 0;
}

export function sortAndFilter(opportunities, matchesMap, filters, sort, hypeCounts = {}) {
  const query = (filters.query || '').trim().toLowerCase();

  const filtered = opportunities.filter((opp) => {
    if (filters.type !== 'all' && opp.type !== filters.type) return false;
    if (filters.niche !== 'all' && !opp.niche.includes(filters.niche)) return false;
    if (filters.campus !== 'all' && opp.campus !== filters.campus) return false;
    if (query) {
      const hay = [
        opp.title,
        opp.org,
        opp.description,
        ...opp.required_skills,
        ...opp.niche,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    const aClosed = getUrgency(a.deadline).level === 'closed';
    const bClosed = getUrgency(b.deadline).level === 'closed';
    if (aClosed !== bClosed) return aClosed ? 1 : -1;

    if (sort === 'deadline') {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    if (sort === 'prize_pool') {
      return parsePrizeAmount(b.prize_pool) - parsePrizeAmount(a.prize_pool);
    }
    if (sort === 'hyped') {
      const diff = (hypeCounts[b.id] ?? 0) - (hypeCounts[a.id] ?? 0);
      if (diff !== 0) return diff;
    }
    const scoreA = matchesMap[a.id]?.match_percent ?? 0;
    const scoreB = matchesMap[b.id]?.match_percent ?? 0;
    return scoreB - scoreA;
  });
}

export function formatCountdown(deadlineIso, now = Date.now()) {
  const diff = new Date(deadlineIso).getTime() - now;
  if (!(diff > 0)) return 'Deadline passed';
  const total = Math.floor(diff / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  return `${d}d ${pad(h)}h ${pad(m)}m ${pad(total % 60)}s left`;
}

/** Value for <input type="datetime-local"> in the viewer's own time zone. */
export function toLocalInputValue(dateLike) {
  const d = new Date(dateLike);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function getProfileStrength(profile, resumeText) {
  const checks = [
    [10, profile?.full_name, 'Add your full name'],
    [5, profile?.username, 'Pick a username'],
    [10, profile?.course, 'Add your course'],
    [5, profile?.semester, 'Add your semester'],
    [15, profile?.long_term_goal, 'Describe your long-term goal'],
    [20, (resumeText || '').trim().length >= 80, 'Paste your resume (private to you)'],
    [10, profile?.interest_tags?.length, 'List a few interests'],
    [10, profile?.interests?.length, 'Join an interest group'],
    [15, profile?.linkedin_url || profile?.instagram_url || profile?.contact_link, 'Add LinkedIn or Instagram'],
  ];
  const score = checks.reduce((sum, [w, ok]) => sum + (ok ? w : 0), 0);
  const next = checks.filter(([, ok]) => !ok).sort((a, b) => b[0] - a[0]).map(([, , tip]) => tip);
  return { score, next };
}
