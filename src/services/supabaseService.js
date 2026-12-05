import { createClient } from '@supabase/supabase-js';
import { CONSTANTS } from '../lib/constants.js';
import { normalizeInstagram, normalizeLinkedIn, safeHttpUrl } from '../lib/links.js';
import { formatDate, getUrgency } from '../lib/utils.js';

const PROFILE_COLUMNS =
  'id,username,email,full_name,age,course,semester,long_term_goal,interests,interest_tags,discoverable,contact_link,linkedin_url,instagram_url,role';
const IMAGE_BUCKET = 'event-images';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
let client;

function getClient() {
  if (client) return client;
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local, then restart Vite.'
    );
  }
  client = createClient(url, key);
  return client;
}

function throwIfError(error) {
  if (error) throw new Error(error.message || 'Supabase request failed.');
}

async function currentUser() {
  const { data, error } = await getClient().auth.getUser();
  throwIfError(error);
  if (!data.user) throw new Error('Please sign in first.');
  return data.user;
}

async function getProfile(userId) {
  const { data, error } = await getClient()
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .single();
  throwIfError(error);
  return data;
}

function toOpportunity(row) {
  const imageUrl = row.image_path
    ? getClient().storage.from(IMAGE_BUCKET).getPublicUrl(row.image_path).data.publicUrl
    : null;
  return { ...row, image_url: imageUrl };
}

function profilePayload(profile) {
  const linkedin = normalizeLinkedIn(profile.linkedin_url || '');
  const instagram = normalizeInstagram(profile.instagram_url || '');
  const contact = (profile.contact_link || '').trim();
  if (linkedin === null) throw new Error('That LinkedIn link does not look right.');
  if (instagram === null) throw new Error('That Instagram link does not look right.');
  if (contact && !safeHttpUrl(contact)) {
    throw new Error('The contact link must start with http:// or https://');
  }
  if (!/^[a-z0-9._-]{3,30}$/i.test((profile.username || '').trim())) {
    throw new Error('Username must be 3–30 letters, numbers, dots, dashes or underscores.');
  }
  if (!profile.full_name?.trim()) throw new Error('Full name cannot be empty.');

  return {
    username: profile.username.trim().toLowerCase(),
    full_name: profile.full_name.trim(),
    age: profile.age === '' ? null : profile.age,
    course: (profile.course || '').trim(),
    semester: (profile.semester || '').trim(),
    long_term_goal: (profile.long_term_goal || '').trim(),
    interests: Array.isArray(profile.interests) ? profile.interests : [],
    interest_tags: Array.isArray(profile.interest_tags) ? profile.interest_tags : [],
    discoverable: Boolean(profile.discoverable),
    contact_link: contact ? safeHttpUrl(contact) : null,
    linkedin_url: linkedin || null,
    instagram_url: instagram || null,
  };
}

function opportunityPayload(draft, createdBy, postedBy) {
  const rawLink = (draft.application_link || '').trim();
  const applicationLink = rawLink ? safeHttpUrl(rawLink) : null;
  if (rawLink && !applicationLink) {
    throw new Error('The application link must start with http:// or https://');
  }
  return {
    title: draft.title.trim(),
    org: draft.org.trim(),
    type: draft.type,
    niche: draft.niche?.length ? draft.niche : ['technical'],
    campus: draft.campus || 'on',
    description: draft.description.trim(),
    required_skills: draft.required_skills || [],
    application_link: applicationLink,
    apply_method: (draft.apply_method || '').trim() || 'Contact the organiser',
    prize_pool: (draft.prize_pool || '').trim() || 'Certificate & Recognition',
    starts_at: draft.starts_at,
    ends_at: draft.ends_at,
    deadline: draft.deadline,
    posted_by: postedBy || 'CampusHub',
    created_by: createdBy,
  };
}

function studentText(profile, resumeText) {
  return [
    resumeText || '',
    profile?.course || '',
    profile?.long_term_goal || '',
    ...(profile?.interests || []),
    ...(profile?.interest_tags || []),
  ].join(' ').toLowerCase();
}

function matchesTerm(text, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').toLowerCase();
  return new RegExp(`(^|[^a-z0-9+#])${escaped}($|[^a-z0-9+#])`).test(text);
}

async function ensureImage(file) {
  if (!file) return;
  const isJpeg = file.type === 'image/jpeg' || /\.(jpe?g)$/i.test(file.name);
  if (!isJpeg) throw new Error('Opportunity images must be JPEG files.');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Opportunity images must be 5 MB or smaller.');
}

export const supabaseService = {
  async restoreSession() {
    const { data, error } = await getClient().auth.getSession();
    throwIfError(error);
    if (!data.session) return null;
    const profile = await getProfile(data.session.user.id);
    return { session: data.session, profile, isNewProfile: false };
  },

  async signUp(formData) {
    const { data, error } = await getClient().auth.signUp({
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      options: {
        data: {
          username: formData.username.trim().toLowerCase(),
          full_name: formData.full_name.trim(),
          age: formData.age ? Number(formData.age) : null,
          course: formData.course.trim(),
          semester: (formData.semester || '').trim(),
          long_term_goal: formData.long_term_goal.trim(),
          interests: formData.interests || [],
          interest_tags: formData.interest_tags || [],
          discoverable: Boolean(formData.discoverable),
          linkedin_url: formData.linkedin_url || '',
          instagram_url: formData.instagram_url || '',
        },
      },
    });
    throwIfError(error);
    if (!data.session || !data.user) {
      throw new Error('Account created. Check your email to confirm it, then sign in.');
    }
    const profile = await getProfile(data.user.id);
    return { session: data.session, profile, isNewProfile: false };
  },

  async signIn(email, password) {
    const { data, error } = await getClient().auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    throwIfError(error);
    const profile = await getProfile(data.user.id);
    return { session: data.session, profile, isNewProfile: false };
  },

  async signOut() {
    const { error } = await getClient().auth.signOut();
    throwIfError(error);
    return { ok: true };
  },

  async saveProfile(profile) {
    const user = await currentUser();
    const { data, error } = await getClient()
      .from('profiles')
      .update(profilePayload(profile))
      .eq('id', user.id)
      .select(PROFILE_COLUMNS)
      .single();
    throwIfError(error);
    return data;
  },

  async getResume() {
    const user = await currentUser();
    const { data, error } = await getClient()
      .from('resumes')
      .select('resume_text,updated_at')
      .eq('user_id', user.id)
      .maybeSingle();
    throwIfError(error);
    return { resumeText: data?.resume_text || '', savedAt: data?.updated_at || null };
  },

  async saveResume(text) {
    const user = await currentUser();
    const updatedAt = new Date().toISOString();
    const { data, error } = await getClient()
      .from('resumes')
      .upsert({ user_id: user.id, resume_text: text, updated_at: updatedAt })
      .select('resume_text,updated_at')
      .single();
    throwIfError(error);
    return { resumeText: data.resume_text, savedAt: data.updated_at };
  },

  async getOpportunities() {
    const { data, error } = await getClient()
      .from('opportunities')
      .select('*')
      .order('created_at', { ascending: false });
    throwIfError(error);
    return data.map(toOpportunity);
  },

  subscribeToOpportunities(onChange, onError) {
    let failureReported = false;
    const channel = getClient()
      .channel('public-opportunities')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'opportunities' },
        () => onChange()
      )
      .subscribe((status, error) => {
        if (status === 'SUBSCRIBED') {
          failureReported = false;
          return;
        }
        if (
          (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') &&
          !failureReported
        ) {
          failureReported = true;
          onError?.(new Error(error?.message || `Supabase Realtime status: ${status}`));
        }
      });

    return () => {
      void getClient().removeChannel(channel);
    };
  },

  async getMatches(profile, resumeText, opportunities) {
    const corpus = studentText(profile, resumeText);
    const userInterests = (profile?.interests || []).map((interest) => interest.toLowerCase());
    const goalTokens = (profile?.long_term_goal || '')
      .toLowerCase()
      .split(/\W+/)
      .filter((token) => token.length > 3);

    return opportunities.map((opportunity) => {
      const required = opportunity.required_skills || [];
      const matched = required.filter((skill) => matchesTerm(corpus, skill));
      const missing = required.filter((skill) => !matched.includes(skill));
      const skillRatio = required.length ? matched.length / required.length : 0.5;
      const nicheOverlap = opportunity.niche?.some((niche) =>
        userInterests.includes(niche.toLowerCase())
      ) ? 0.14 : 0;
      const content = `${opportunity.title} ${opportunity.description}`.toLowerCase();
      const goalHit = goalTokens.some((token) => matchesTerm(content, token)) ? 0.08 : 0;
      const score = Math.max(24, Math.min(98, Math.round((0.28 + skillRatio * 0.54 + nicheOverlap + goalHit) * 100)));
      return {
        opportunity_id: opportunity.id,
        match_percent: score,
        matched_skills: matched,
        missing_skills: missing,
        urgency_days: getUrgency(opportunity.deadline).days,
      };
    });
  },

  async explainMatch(opportunity, profile) {
    const resume = await this.getResume();
    const corpus = studentText(profile, resume.resumeText);
    const required = opportunity.required_skills || [];
    const matched = required.filter((skill) => matchesTerm(corpus, skill));
    const missing = required.filter((skill) => !matched.includes(skill));
    const checklist = [
      `Day 1: Review ${opportunity.org}'s brief and map two projects to its deliverables.`,
      `Day 2: Refresh ${missing[0] || matched[0] || 'the core skills'} with official documentation.`,
      `Day 3: Build a small proof-of-concept related to ${missing[1] || matched[0] || 'the project'}.`,
      `Day 4: Tailor your resume to show measurable outcomes.`,
      `Day 5: Prepare your application: ${opportunity.apply_method || 'follow the organiser instructions'}.`,
      'Day 6: Ask a peer to review your application and links.',
      `Day 7: Check every link and submit before ${formatDate(opportunity.deadline)}.`,
    ];
    return {
      why_it_fits: matched.length
        ? `Your background in ${matched.slice(0, 3).join(', ')} aligns with ${opportunity.title} at ${opportunity.org}.`
        : `${opportunity.title} at ${opportunity.org} could help you build experience in the listed skills.`,
      missing_skills: missing,
      prep_checklist: checklist,
    };
  },

  async checkDuplicate(draft) {
    const { data, error } = await getClient()
      .from('opportunities')
      .select('*')
      .ilike('title', `%${(draft.title || '').trim().replace(/[%_]/g, '')}%`)
      .limit(10);
    throwIfError(error);
    const title = (draft.title || '').trim().toLowerCase();
    const tokens = title.split(/\W+/).filter((token) => token.length > 3);
    const match = data.find((opportunity) => {
      const existing = opportunity.title.toLowerCase();
      const overlap = tokens.filter((token) => existing.includes(token));
      return existing.includes(title) || title.includes(existing) || (tokens.length >= 2 && overlap.length >= 2);
    });
    return match ? toOpportunity(match) : null;
  },

  async addOpportunity(draft) {
    const user = await currentUser();
    const profile = await getProfile(user.id);
    const file = draft.image_file || null;
    await ensureImage(file);
    const payload = opportunityPayload(draft, user.id, profile.full_name);
    let imagePath = null;
    if (file) {
      imagePath = `${user.id}/${crypto.randomUUID()}.jpg`;
      const { error } = await getClient()
        .storage
        .from(IMAGE_BUCKET)
        .upload(imagePath, file, { contentType: 'image/jpeg', upsert: false });
      throwIfError(error);
    }

    const { data, error } = await getClient()
      .from('opportunities')
      .insert({ ...payload, image_path: imagePath })
      .select()
      .single();
    if (error) {
      if (imagePath) {
        const { error: cleanupError } = await getClient().storage.from(IMAGE_BUCKET).remove([imagePath]);
        if (cleanupError) {
          throw new Error(`${error.message} Image cleanup also failed: ${cleanupError.message}`);
        }
      }
      throwIfError(error);
    }
    return toOpportunity(data);
  },

  async updateOpportunity(id, patch) {
    const updates = {
      title: patch.title?.trim(),
      org: patch.org?.trim(),
      type: patch.type,
      description: patch.description?.trim(),
      required_skills: patch.required_skills || [],
      application_link: patch.application_link ? safeHttpUrl(patch.application_link) : null,
      apply_method: patch.apply_method,
      prize_pool: patch.prize_pool,
      deadline: patch.deadline,
    };
    if (!updates.title || !updates.org) throw new Error('Title and organiser are required.');
    if (patch.application_link && !updates.application_link) {
      throw new Error('The application link must start with http:// or https://');
    }
    if (Number.isNaN(new Date(updates.deadline).getTime())) {
      throw new Error('Please enter a valid deadline.');
    }
    const { data, error } = await getClient()
      .from('opportunities')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    throwIfError(error);
    return toOpportunity(data);
  },

  async deleteOpportunity(id) {
    const { data: current, error: findError } = await getClient()
      .from('opportunities')
      .select('image_path')
      .eq('id', id)
      .single();
    throwIfError(findError);
    let imageBlob = null;
    if (current.image_path) {
      const storage = getClient().storage.from(IMAGE_BUCKET);
      const { data, error: downloadError } = await storage.download(current.image_path);
      throwIfError(downloadError);
      imageBlob = data;
      const { error: storageError } = await storage.remove([current.image_path]);
      throwIfError(storageError);
    }

    const { error } = await getClient().from('opportunities').delete().eq('id', id);
    if (error && current.image_path && imageBlob) {
      const { error: restoreError } = await getClient()
        .storage
        .from(IMAGE_BUCKET)
        .upload(current.image_path, imageBlob, { contentType: 'image/jpeg', upsert: true });
      if (restoreError) {
        throw new Error(`${error.message} Image restore also failed: ${restoreError.message}`);
      }
    }
    throwIfError(error);
    return { deletedId: id };
  },

  async setParticipation(opportunityId, status) {
    const user = await currentUser();
    const table = getClient().from('participations');
    if (!status) {
      const { error } = await table
        .delete()
        .eq('user_id', user.id)
        .eq('opportunity_id', opportunityId);
      throwIfError(error);
    } else {
      const { error } = await table
        .upsert(
          { user_id: user.id, opportunity_id: opportunityId, status },
          { onConflict: 'user_id,opportunity_id' }
        );
      throwIfError(error);
    }
    return this.getHistory();
  },

  async getHistory() {
    const user = await currentUser();
    const { data, error } = await getClient()
      .from('participations')
      .select('opportunity_id,status')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
    throwIfError(error);
    return data;
  },

  async getHypes() {
    const { data, error } = await getClient()
      .from('hype_votes')
      .select('opportunity_id,user_id');
    throwIfError(error);
    const { data: sessionData, error: sessionError } = await getClient().auth.getSession();
    throwIfError(sessionError);
    const currentId = sessionData.session?.user.id;
    const counts = {};
    for (const vote of data) counts[vote.opportunity_id] = (counts[vote.opportunity_id] || 0) + 1;
    return {
      counts,
      mine: currentId ? data.filter((vote) => vote.user_id === currentId).map((vote) => vote.opportunity_id) : [],
    };
  },

  async toggleHype(opportunityId) {
    const user = await currentUser();
    const { data: opportunity, error: opportunityError } = await getClient()
      .from('opportunities')
      .select('deadline')
      .eq('id', opportunityId)
      .single();
    throwIfError(opportunityError);
    const { data: existing, error: findError } = await getClient()
      .from('hype_votes')
      .select('opportunity_id')
      .eq('user_id', user.id)
      .eq('opportunity_id', opportunityId)
      .maybeSingle();
    throwIfError(findError);
    if (!existing && getUrgency(opportunity.deadline).level === 'closed') {
      throw new Error('This opportunity has closed.');
    }
    const query = existing
      ? getClient().from('hype_votes').delete().eq('user_id', user.id).eq('opportunity_id', opportunityId)
      : getClient().from('hype_votes').insert({ user_id: user.id, opportunity_id: opportunityId });
    const { error } = await query;
    throwIfError(error);
    return this.getHypes();
  },

  async resetHypes() {
    const { error } = await getClient().from('hype_votes').delete().not('user_id', 'is', null);
    throwIfError(error);
    return this.getHypes();
  },

  async getPeople() {
    await currentUser();
    const { data, error } = await getClient().rpc('get_discoverable_profiles');
    throwIfError(error);
    return data.map((person) => ({
      ...person,
      groups: (person.interests || []).map((group) => group.charAt(0).toUpperCase() + group.slice(1)),
    }));
  },

  async askCampusBuddy(message, history = []) {
    const { data, error } = await getClient().functions.invoke('campus-buddy', {
      body: { message, history },
    });
    if (error?.context instanceof Response) {
      const responseBody = await error.context.clone().json().catch(() => null);
      if (typeof responseBody?.error === 'string') throw new Error(responseBody.error);
    }
    throwIfError(error);
    return data;
  },

  async getSiteSettings() {
    const { data, error } = await getClient()
      .from('site_settings')
      .select('site_name,accent_color,hero_headline,hero_subheadline')
      .limit(1)
      .maybeSingle();
    throwIfError(error);
    return data || { ...CONSTANTS.DEFAULT_SITE_SETTINGS };
  },

  async saveSiteSettings(settings) {
    const { data: current, error: findError } = await getClient()
      .from('site_settings')
      .select('id')
      .limit(1)
      .maybeSingle();
    throwIfError(findError);
    if (!current) throw new Error('Site settings row is missing.');

    const { data, error } = await getClient()
      .from('site_settings')
      .update({
        site_name: settings.site_name,
        accent_color: settings.accent_color,
        hero_headline: settings.hero_headline,
        hero_subheadline: settings.hero_subheadline,
      })
      .eq('id', current.id)
      .select('site_name,accent_color,hero_headline,hero_subheadline')
      .single();
    throwIfError(error);
    return data;
  },
};
