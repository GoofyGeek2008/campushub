import { ProfileStrength } from '../components/ProfileStrength.jsx';
import { useState, useEffect } from 'react';
import { CONSTANTS } from '../lib/constants.js';

export function ProfileScreen({
  profile,
  isNewProfilePrompt,
  loading,
  error,
  savedNotice,
  onSave,
  onSignOut,
  resumeText,
}) {
  const [form, setForm] = useState(() => ({
    full_name: profile?.full_name || '',
    username: profile?.username || '',
    course: profile?.course || '',
    semester: profile?.semester || '',
    long_term_goal: profile?.long_term_goal || '',
    age: profile?.age ?? '',
    interests: profile?.interests || [],
    discoverable: profile?.discoverable ?? true,
    contact_link: profile?.contact_link || '',
    linkedin_url: profile?.linkedin_url || '',
    instagram_url: profile?.instagram_url || '',
    interest_text: (profile?.interest_tags || []).join(', '),
  }));

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        username: profile.username || '',
        course: profile.course || '',
        semester: profile.semester || '',
        long_term_goal: profile.long_term_goal || '',
        age: profile.age ?? '',
        interests: profile.interests || [],
        discoverable: Boolean(profile.discoverable),
        contact_link: profile.contact_link || '',
        linkedin_url: profile.linkedin_url || '',
        instagram_url: profile.instagram_url || '',
        interest_text: (profile.interest_tags || []).join(', '),
      });
    }
  }, [profile]);

  const toggleInterest = (niche) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(niche)
        ? prev.interests.filter((x) => x !== niche)
        : [...prev.interests, niche],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!profile) return;
    const { interest_text, ...fields } = form;
    onSave({
      ...profile,
      linkedin_url: fields.linkedin_url.trim(),
      instagram_url: fields.instagram_url.trim(),
      interest_tags: interest_text.split(',').map((t) => t.trim()).filter(Boolean),
      full_name: form.full_name.trim(),
      username: form.username.trim(),
      course: form.course.trim(),
      semester: form.semester.trim(),
      long_term_goal: form.long_term_goal.trim(),
      age: form.age === '' ? null : Number(form.age),
      interests: form.interests,
      discoverable: form.discoverable,
      contact_link: form.contact_link.trim() || null,
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 pt-10 pb-28 animate-fade-up">
      <div className="mb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent mb-2">
          Student Identity &amp; Matching Preferences
        </p>
        <h1 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] hero-gradient-text">
          {isNewProfilePrompt ? 'Complete your student profile' : 'Profile'}
        </h1>
        {isNewProfilePrompt && (
          <p className="text-sm text-[#D6C7B2] mt-2">
            Add your course, semester, and goal so CampusHub can rank opportunities
            tailored to you.
          </p>
        )}
      </div>

      <ProfileStrength profile={profile} resumeText={resumeText} />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Course / Department
            </label>
            <input
              type="text"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Semester
            </label>
            <input
              type="text"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
            Long-term Goal
          </label>
          <textarea
            rows={2}
            value={form.long_term_goal}
            onChange={(e) => setForm({ ...form, long_term_goal: e.target.value })}
            className="w-full bg-[#161008]/85 border border-amber-900/40 focus:border-amber-400 p-3 text-sm text-[#FFFBEB] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Age (optional)
            </label>
            <input
              type="number"
              min="15"
              max="99"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="w-32 bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Other contact link (GitHub, portfolio)
            </label>
            <input
              type="url"
              value={form.contact_link}
              onChange={(e) => setForm({ ...form, contact_link: e.target.value })}
              placeholder="https://github.com/username"
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="profile-linkedin" className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              LinkedIn profile
            </label>
            <input
              id="profile-linkedin"
              type="text"
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
              placeholder="linkedin.com/in/you"
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="profile-instagram" className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Instagram profile
            </label>
            <input
              id="profile-instagram"
              type="text"
              value={form.instagram_url}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              placeholder="@yourhandle"
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-interests" className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
            Interests (comma separated)
          </label>
          <input
            id="profile-interests"
            type="text"
            value={form.interest_text}
            onChange={(e) => setForm({ ...form, interest_text: e.target.value })}
            placeholder="Embedded AI, debate, design"
            className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
          />
        </div>

        <div>
          <span className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-2.5">
            Interest Groups
          </span>
          <div className="flex flex-wrap gap-2.5">
            {CONSTANTS.NICHES.map((niche) => {
              const active = form.interests.includes(niche);
              return (
                <button
                  key={niche}
                  type="button"
                  onClick={() => toggleInterest(niche)}
                  className={`px-3 py-1.5 text-xs capitalize border transition-colors ${
                    active
                      ? 'border-amber-400 bg-amber-500/15 text-accent font-medium'
                      : 'border-amber-900/40 text-[#8C7A63] hover:text-[#FFFBEB]'
                  }`}
                >
                  {active ? `✓ ${niche}` : `+ ${niche}`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="py-5 border-y border-amber-900/35 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#FFFBEB]">
              Discoverable to other students
            </p>
            <p className="text-xs text-[#8C7A63] mt-0.5">
              Allows peers searching via Find People or CampusBuddy to view your name, course,
              semester, interest groups, and social links.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.discoverable}
            onClick={() =>
              setForm((prev) => ({ ...prev, discoverable: !prev.discoverable }))
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 focus:outline-none focus-visible:ring-2 ${
              form.discoverable ? 'bg-accent border-transparent' : 'bg-stone-800 border-amber-900/40'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#0D0904] shadow transition duration-200 ${
                form.discoverable ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-400">
            {error}
          </p>
        )}

        {savedNotice && (
          <p role="status" className="text-xs text-amber-300">
            Profile saved and match rankings refreshed.
          </p>
        )}

        <div className="pt-2 flex items-center justify-between">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 text-sm font-medium bg-accent shadow-[0_0_24px_-6px_var(--accent)] hover:opacity-95 disabled:opacity-60 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0904]"
          >
            {loading ? 'Saving profile…' : 'Save profile'}
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="text-sm text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link"
          >
            Sign out
          </button>
        </div>
      </form>
    </div>
  );
}
