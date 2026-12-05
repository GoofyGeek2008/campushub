// In-memory implementation. No network calls. Data resets when the page reloads.
import { CONSTANTS } from '../lib/constants.js';
import { getUrgency, formatDate, parsePrizeAmount } from '../lib/utils.js';
import { safeHttpUrl, normalizeLinkedIn, normalizeInstagram } from '../lib/links.js';
import { INITIAL_OPPORTUNITIES, MOCK_PEOPLE } from './mockData.js';

const SEED_HYPES = [42, 87, 19, 33, 56, 12, 28, 64, 9, 41, 23, 71, 15, 37, 50, 8, 26, 45, 31, 3];

const mockStore = {
  session: null,
  profile: null,
  resumeText: '',
  opportunities: [...INITIAL_OPPORTUNITIES],
  participations: [],
  siteSettings: { ...CONSTANTS.DEFAULT_SITE_SETTINGS },
  accounts: {}, // email -> { profile, resumeText, participations }
  hypeBase: Object.fromEntries(INITIAL_OPPORTUNITIES.map((o, i) => [o.id, SEED_HYPES[i % SEED_HYPES.length]])),
  hypes: {}, // opportunity id -> Set of user ids
};

function simulateLatency(ms) {
  const delay = typeof ms === 'number' ? ms : 380 + Math.floor(Math.random() * 240);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

function requireUser() {
  if (!mockStore.profile) throw new Error('Please sign in first.');
  return mockStore.profile;
}

function requireAdmin() {
  if (requireUser().role !== 'admin') throw new Error('Admin access required.');
}

/** Keeps the signed-in user's private data so they get it back after signing in again. */
function stashAccount() {
  const p = mockStore.profile;
  if (!p) return;
  mockStore.accounts[p.email] = {
    profile: { ...p },
    resumeText: mockStore.resumeText,
    participations: [...mockStore.participations],
  };
}

function startSession(account) {
  mockStore.profile = { ...account.profile };
  mockStore.resumeText = account.resumeText;
  mockStore.participations = [...account.participations];
  mockStore.session = { token: `mock-jwt-${Date.now()}`, user_id: account.profile.id };
  return { session: { ...mockStore.session }, profile: { ...mockStore.profile } };
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whole-word match, so "Go" is not found inside "goal". */
function mentions(corpus, term) {
  return new RegExp(`(^|[^a-z0-9+#])${escapeRegex(term.toLowerCase())}($|[^a-z0-9+#])`).test(corpus);
}

function studentCorpus(profile, resumeText) {
  return [
    resumeText || '',
    profile?.course || '',
    profile?.long_term_goal || '',
    ...(profile?.interests || []),
    ...(profile?.interest_tags || []),
  ]
    .join(' ')
    .toLowerCase();
}

function splitSkills(opportunity, corpus) {
  const required = opportunity.required_skills || [];
  const matched = required.filter((s) => mentions(corpus, s));
  return { matched, missing: required.filter((s) => !matched.includes(s)) };
}

function cleanLink(value, normalizer, label) {
  const out = normalizer(value);
  if (out === null) throw new Error(`That ${label} link doesn't look right. Paste your profile URL or handle.`);
  return out || null;
}

function cleanContact(value) {
  if (!(value || '').trim()) return null;
  const url = safeHttpUrl(value);
  if (!url) throw new Error('The contact link must start with http:// or https://');
  return url;
}

function buildProfile(data, base) {
  return {
    ...base,
    linkedin_url: cleanLink(data.linkedin_url, normalizeLinkedIn, 'LinkedIn'),
    instagram_url: cleanLink(data.instagram_url, normalizeInstagram, 'Instagram'),
    contact_link: cleanContact(data.contact_link),
  };
}

function demoAccount(email) {
  const isAdmin = email === 'admin';
  const username = isAdmin ? 'admin' : email.split('@')[0];
  const full_name = isAdmin
    ? 'Platform Coordinator'
    : username.split(/[._-]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return {
    profile: {
      id: isAdmin ? 'user-admin-01' : `user-demo-${username}`,
      username,
      email,
      full_name,
      age: 20,
      course: isAdmin ? 'Office of Student Affairs' : 'B.Tech Computer Science & Electronics',
      semester: isAdmin ? 'Staff' : 'Semester 6',
      long_term_goal: 'Ship low-latency embedded AI systems and secure a summer hardware-software internship.',
      interests: ['technical', 'recruitment'],
      interest_tags: ['Embedded AI', 'Hackathons'],
      discoverable: !isAdmin,
      contact_link: null,
      linkedin_url: null,
      instagram_url: null,
      role: isAdmin ? 'admin' : 'student',
    },
    resumeText: CONSTANTS.SAMPLE_RESUME_TEXT,
    participations: [
      { opportunity_id: 'opp-02', status: 'interested' },
      { opportunity_id: 'opp-18', status: 'applied' },
    ],
  };
}

function hypeState() {
  const uid = mockStore.profile?.id;
  const counts = {};
  const mine = [];
  mockStore.opportunities.forEach((o) => {
    const set = mockStore.hypes[o.id];
    counts[o.id] = (mockStore.hypeBase[o.id] || 0) + (set ? set.size : 0);
    if (uid && set?.has(uid)) mine.push(o.id);
  });
  return { counts, mine };
}

function publicPeople() {
  const me = mockStore.profile?.id;
  const registered = Object.values(mockStore.accounts)
    .map((a) => a.profile)
    .filter((p) => p.role !== 'admin')
    .map((p) => ({
      id: p.id,
      full_name: p.full_name,
      course: p.course,
      semester: p.semester,
      groups: (p.interests || []).map((g) => g.charAt(0).toUpperCase() + g.slice(1)),
      contact_link: p.contact_link,
      linkedin_url: p.linkedin_url,
      instagram_url: p.instagram_url,
      discoverable: p.discoverable,
    }));
  return [...MOCK_PEOPLE, ...registered]
    .filter((p) => p.discoverable && p.id !== me)
    .map(({ discoverable, ...rest }) => ({ ...rest }));
}

export const mockService = {
  async restoreSession() {
    return null;
  },

  async signUp(data) {
    await simulateLatency(480);
    const email = (data.email || '').trim().toLowerCase();
    const username = (data.username || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) throw new Error('Username: 3–30 letters, numbers, dots, dashes or underscores.');
    if ((data.password || '').length < 6) throw new Error('Password must be at least 6 characters.');
    const taken = Object.values(mockStore.accounts).some((a) => a.profile.username === username);
    if (mockStore.accounts[email] || taken) throw new Error('That email or username is already registered.');

    const profile = buildProfile(data, {
      id: `user-${Date.now()}`,
      username,
      email,
      full_name: data.full_name.trim(),
      age: data.age ? Number(data.age) : null,
      course: data.course.trim(),
      semester: (data.semester || '').trim(),
      long_term_goal: data.long_term_goal.trim(),
      interests: data.interests?.length ? [...data.interests] : [],
      interest_tags: data.interest_tags || [],
      discoverable: Boolean(data.discoverable),
      role: 'student',
    });
    const account = { profile, resumeText: '', participations: [] };
    mockStore.accounts[email] = account;
    return { ...startSession(account), isNewProfile: false };
  },

  // Mock mode accepts any password; real password checks arrive with Supabase Auth.
  async signIn(email, password) {
    await simulateLatency(420);
    const id = (email || '').trim().toLowerCase();
    if (!id) throw new Error('Please enter your email to sign in.');
    if (id !== 'admin' && !id.includes('@')) throw new Error('Please enter an email address.');
    if (!(password || '').trim()) throw new Error('Please enter a password.');
    if (!mockStore.accounts[id]) mockStore.accounts[id] = demoAccount(id);
    return { ...startSession(mockStore.accounts[id]), isNewProfile: id.startsWith('new') };
  },

  async signOut() {
    await simulateLatency(220);
    stashAccount();
    mockStore.session = null;
    mockStore.profile = null;
    mockStore.resumeText = '';
    mockStore.participations = [];
    return { ok: true };
  },

  async saveProfile(profile) {
    await simulateLatency(420);
    const current = requireUser();
    if (!profile.full_name?.trim()) throw new Error('Full name cannot be empty.');
    // id, email and role can never be changed from the client.
    mockStore.profile = buildProfile(profile, {
      ...current,
      ...profile,
      id: current.id,
      email: current.email,
      role: current.role,
    });
    stashAccount();
    return { ...mockStore.profile };
  },

  async getResume() {
    await simulateLatency(200);
    requireUser();
    return { resumeText: mockStore.resumeText, savedAt: null };
  },

  async saveResume(text) {
    await simulateLatency(450);
    requireUser();
    mockStore.resumeText = text;
    stashAccount();
    return { resumeText: text, savedAt: new Date().toISOString() };
  },

  async getOpportunities() {
    await simulateLatency(360);
    return mockStore.opportunities.map((o) => ({ ...o }));
  },

  subscribeToOpportunities() {
    return () => {};
  },

  // Keyword heuristic. The embedding-based version replaces this in the AI phase.
  async getMatches(profile, resumeText, opportunities) {
    await simulateLatency(460);
    const corpus = studentCorpus(profile, resumeText);
    const userInterests = (profile?.interests || []).map((i) => i.toLowerCase());
    const goalTokens = (profile?.long_term_goal || '').toLowerCase().split(/\W+/).filter((w) => w.length > 3);

    return opportunities.map((opp) => {
      const { matched, missing } = splitSkills(opp, corpus);
      const total = matched.length + missing.length;
      const skillRatio = total > 0 ? matched.length / total : 0.5;
      const nicheOverlap = opp.niche.some((n) => userInterests.includes(n.toLowerCase())) ? 0.14 : 0;
      const text = `${opp.title} ${opp.description}`.toLowerCase();
      const goalHit = goalTokens.some((tok) => mentions(text, tok)) ? 0.08 : 0;
      const raw = Math.round((0.28 + skillRatio * 0.54 + nicheOverlap + goalHit) * 100);
      return {
        opportunity_id: opp.id,
        match_percent: Math.max(24, Math.min(98, raw)),
        matched_skills: matched,
        missing_skills: missing,
        urgency_days: getUrgency(opp.deadline).days,
      };
    });
  },

  async explainMatch(opportunity, profile) {
    await simulateLatency(520);
    const { matched, missing } = splitSkills(opportunity, studentCorpus(profile, mockStore.resumeText));

    const primaryMatched = matched.slice(0, 3).join(', ');
    const goalSnippet = profile?.long_term_goal
      ? `your stated goal (${profile.long_term_goal.slice(0, 72).replace(/\.$/, '')})`
      : 'your academic trajectory';

    const why_it_fits = `${matched.length ? `Your background in ${primaryMatched} lines up with what ${opportunity.org} lists for ${opportunity.title}.` : `${opportunity.title} is a stretch from your current profile: none of its listed skills appear in it yet.`} Participating now also advances ${goalSnippet} while giving you verifiable portfolio proof before the ${formatDate(opportunity.deadline)} cutoff.`;

    const focusSkillA = missing[0] || matched[0] || 'core architecture';
    const focusSkillB = missing[1] || matched[1] || 'system trade-offs';

    const prep_checklist = [
      `Day 1: Audit the ${opportunity.org} brief and map your strongest 2 projects to their deliverables.`,
      `Day 2: Complete a focused 90-minute refresher on ${focusSkillA} using official docs or past lab notes.`,
      `Day 3: Build a minimal proof-of-concept or benchmark snippet demonstrating ${focusSkillB}.`,
      `Day 4: Tailor your resume bullet points to highlight measurable latency, accuracy, or user impact.`,
      `Day 5: Draft your concise application response (${opportunity.apply_method.slice(0, 58)}).`,
      `Day 6: Run a 20-minute peer or senior review on your submission links and repository README.`,
      `Day 7: Verify all links, export final PDF/artifacts, and submit at least 12 hours before deadline.`,
    ];

    return { why_it_fits, missing_skills: missing, prep_checklist };
  },

  async checkDuplicate(draft) {
    await simulateLatency(340);
    const titleQuery = (draft.title || '').trim().toLowerCase();
    if (titleQuery.length < 4) return null;

    const queryTokens = titleQuery.split(/\W+/).filter((w) => w.length > 3);
    const match = mockStore.opportunities.find((existing) => {
      const existingLower = existing.title.toLowerCase();
      if (existingLower.includes(titleQuery) || titleQuery.includes(existingLower)) {
        return true;
      }
      const overlap = queryTokens.filter((t) => existingLower.includes(t));
      return queryTokens.length >= 2 && overlap.length >= 2;
    });

    return match ? { ...match } : null;
  },

  async addOpportunity(draft) {
    await simulateLatency(460);
    const user = requireUser();
    const link = safeHttpUrl(draft.application_link);
    const rawLink = (draft.application_link || '').trim();
    if (rawLink && !/^https?:\/\/$/i.test(rawLink) && !link) {
      throw new Error('The application link must start with http:// or https://');
    }
    const created = {
      id: `opp-${Date.now()}`,
      title: draft.title.trim(),
      org: draft.org.trim(),
      type: draft.type,
      niche: draft.niche.length > 0 ? draft.niche : ['technical'],
      campus: draft.campus || 'on',
      description: draft.description.trim(),
      required_skills: draft.required_skills,
      application_link: link,
      apply_method: draft.apply_method.trim() || 'Contact the organiser',
      prize_pool: draft.prize_pool.trim() || 'Certificate & Recognition',
      starts_at: draft.starts_at,
      ends_at: draft.ends_at,
      deadline: draft.deadline,
      posted_by: user.full_name || 'Student Organizer',
      embedding: null,
    };
    mockStore.opportunities = [created, ...mockStore.opportunities];
    return { ...created };
  },

  async updateOpportunity(id, patch) {
    await simulateLatency(360);
    requireAdmin();
    const current = mockStore.opportunities.find((o) => o.id === id);
    if (!current) throw new Error('Opportunity not found.');
    if (!patch.title?.trim() || !patch.org?.trim()) throw new Error('Title and organiser are required.');
    if (Number.isNaN(new Date(patch.deadline).getTime())) throw new Error('Please enter a valid deadline.');
    const rawLink = (patch.application_link || '').trim();
    if (rawLink && !safeHttpUrl(rawLink)) throw new Error('The application link must start with http:// or https://');
    const next = { ...current, ...patch, id, application_link: safeHttpUrl(rawLink) };
    mockStore.opportunities = mockStore.opportunities.map((o) => (o.id === id ? next : o));
    return { ...next };
  },

  async deleteOpportunity(id) {
    await simulateLatency(340);
    requireAdmin();
    mockStore.opportunities = mockStore.opportunities.filter((o) => o.id !== id);
    mockStore.participations = mockStore.participations.filter((p) => p.opportunity_id !== id);
    delete mockStore.hypes[id];
    delete mockStore.hypeBase[id];
    return { deletedId: id };
  },

  async setParticipation(opportunityId, status) {
    await simulateLatency(340);
    requireUser();
    const filtered = mockStore.participations.filter((p) => p.opportunity_id !== opportunityId);
    if (status) filtered.unshift({ opportunity_id: opportunityId, status });
    mockStore.participations = filtered;
    stashAccount();
    return [...filtered];
  },

  async getHistory() {
    await simulateLatency(300);
    return [...mockStore.participations];
  },

  async getHypes() {
    await simulateLatency(120);
    return hypeState();
  },

  /** One hype per user per opportunity; calling again removes it. */
  async toggleHype(opportunityId) {
    await simulateLatency(160);
    const user = requireUser();
    const opp = mockStore.opportunities.find((o) => o.id === opportunityId);
    if (!opp) throw new Error('Opportunity not found.');
    const set = mockStore.hypes[opportunityId] || (mockStore.hypes[opportunityId] = new Set());
    if (set.has(user.id)) set.delete(user.id);
    else if (getUrgency(opp.deadline).level === 'closed') throw new Error('This opportunity has closed.');
    else set.add(user.id);
    return hypeState();
  },

  async resetHypes() {
    await simulateLatency(300);
    requireAdmin();
    mockStore.hypes = {};
    mockStore.hypeBase = {};
    return hypeState();
  },

  async getPeople() {
    await simulateLatency(300);
    requireUser();
    return publicPeople();
  },

  // Rule-based request parser. Gemini replaces this in the AI phase.
  async askCampusBuddy(message) {
    await simulateLatency(520);
    requireUser();
    const q = (message || '').toLowerCase();
    const has = (re) => re.test(q);

    const types = [
      [/intern/, 'internship'],
      [/hackathon|sprint|build/, 'hackathon'],
      [/scholarship|grant|fellowship|funding/, 'scholarship'],
      [/\bevents?\b|fest|workshop/, 'event'],
    ].filter(([re]) => has(re)).map(([, t]) => t);
    const niches = CONSTANTS.NICHES.filter((n) => q.includes(n === 'recruitment' ? 'recruit' : n.replace(/s$/, '')));
    const campus = has(/off[- ]campus|remote/) ? 'off' : has(/on[- ]campus/) ? 'on' : null;
    const days = q.match(/(?:next|in|within)\s+(\d+)\s+days?/);
    const windowDays = days ? Number(days[1]) : has(/this week|closing soon|urgent/) ? 7 : has(/this month/) ? 30 : null;
    const allSkills = [...new Set(mockStore.opportunities.flatMap((o) => o.required_skills))];
    const skills = allSkills.filter((s) => mentions(q, s));
    const topics = [
      [/\bece\b|electronics|embedded|hardware|vlsi|fpga/, ['electronics'], ['embedded', 'fpga', 'robotics', 'hardware']],
      [/\bcse?\b|computer science|software/, ['computer science'], ['software', 'systems', 'code']],
      [/mechanical|robot/, ['mechanical', 'robotics'], ['robot']],
      [/data|machine learning|\bai\b|\bml\b/, ['data'], ['data', 'ai', 'ml', 'machine learning']],
      [/policy|media/, ['policy', 'media'], ['policy', 'media']],
    ].filter(([re]) => has(re));
    const courseWords = topics.flatMap((t) => t[1]);
    const topicWords = topics.flatMap((t) => t[2]);

    const wantsPeople = has(/senior|peer|teammate|mentor|people|students|someone|connect|who /);
    const wantsOpps = Boolean(types.length || skills.length || windowDays || campus || has(/opportunit|prize|hyped|popular|trending/)) || !wantsPeople;

    let opps = mockStore.opportunities.filter((o) => {
      const urgency = getUrgency(o.deadline);
      if (urgency.level === 'closed') return false;
      if (types.length && !types.includes(o.type)) return false;
      if (niches.length && !o.niche.some((n) => niches.includes(n))) return false;
      if (campus && o.campus !== campus) return false;
      if (windowDays && urgency.days > windowDays) return false;
      if (skills.length && !o.required_skills.some((s) => skills.includes(s))) return false;
      if (topicWords.length && !skills.length) {
        const hay = `${o.title} ${o.description} ${o.required_skills.join(' ')}`.toLowerCase();
        if (!topicWords.some((w) => mentions(hay, w))) return false;
      }
      return true;
    });

    const matches = await mockService.getMatches(mockStore.profile, mockStore.resumeText, opps);
    const score = Object.fromEntries(matches.map((m) => [m.opportunity_id, m.match_percent]));
    const counts = hypeState().counts;
    const byDeadline = (a, b) => new Date(a.deadline) - new Date(b.deadline);
    if (windowDays || has(/deadline|soonest/)) opps.sort(byDeadline);
    else if (has(/hyped|popular|trending/)) opps.sort((a, b) => counts[b.id] - counts[a.id]);
    else if (has(/prize/)) opps.sort((a, b) => parsePrizeAmount(b.prize_pool) - parsePrizeAmount(a.prize_pool));
    else opps.sort((a, b) => score[b.id] - score[a.id]);
    opps = wantsOpps ? opps.slice(0, 3) : [];

    let people = [];
    if (wantsPeople || niches.length) {
      people = publicPeople()
        .filter((p) => !niches.length || p.groups.some((g) => niches.includes(g.toLowerCase())))
        .filter((p) => !courseWords.length || courseWords.some((w) => p.course.toLowerCase().includes(w)));
      if (has(/senior/)) {
        const sem = (p) => Number(p.semester.match(/\d+/)?.[0] || 0);
        people = people.filter((p) => sem(p) >= 7).sort((a, b) => sem(b) - sem(a));
      }
      people = people.slice(0, 3);
    }

    const parts = [];
    if (opps.length) parts.push(`${opps.length} open ${opps.length === 1 ? 'opportunity' : 'opportunities'} (closest deadline ${formatDate([...opps].sort(byDeadline)[0].deadline)})`);
    if (people.length) parts.push(`${people.length} discoverable ${people.length === 1 ? 'student' : 'students'} you can reach out to`);
    const text = parts.length
      ? `I found ${parts.join(' and ')}.`
      : 'Nothing matches that yet. Try a wider time window, another type, or fewer skills.';

    return { text, opportunities: opps.map((o) => ({ ...o })), people };
  },

  async getSiteSettings() {
    await simulateLatency(220);
    return { ...mockStore.siteSettings };
  },

  async saveSiteSettings(settings) {
    await simulateLatency(360);
    requireAdmin();
    mockStore.siteSettings = { ...mockStore.siteSettings, ...settings };
    return { ...mockStore.siteSettings };
  },
};
