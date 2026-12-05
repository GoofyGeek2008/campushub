import { normalizeLinkedIn, normalizeInstagram } from '../lib/links.js';
import { CONSTANTS } from '../lib/constants.js';
import { useState, useEffect } from 'react';
import { SlidingTabs } from '../components/SlidingTabs.jsx';
import { Icons } from '../components/icons.jsx';

export function AuthScreen({
  siteSettings,
  initialMode,
  loading,
  error,
  onSignIn,
  onSignUp,
  onBackPublic,
  mockMode,
}) {
  const [mode, setMode] = useState(initialMode || 'signin');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [instagram, setInstagram] = useState('');
  const [groups, setGroups] = useState(['technical']);
  const [interestText, setInterestText] = useState('');
  const [discoverable, setDiscoverable] = useState(false);
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [course, setCourse] = useState('');
  const [semester, setSemester] = useState('Semester 5');
  const [longTermGoal, setLongTermGoal] = useState('');
  const [age, setAge] = useState('');
  const [validationError, setValidationError] = useState(null);

  useEffect(() => {
    setMode(initialMode || 'signin');
    setValidationError(null);
  }, [initialMode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError(null);

    if (!email.trim()) {
      setValidationError('Please enter your email.');
      return;
    }
    if (!password.trim()) {
      setValidationError('Please enter a password.');
      return;
    }

    if (mode === 'signin') {
      onSignIn(email, password);
    } else {
      if (!username.trim() || !fullName.trim() || !course.trim() || !longTermGoal.trim()) {
        setValidationError('Please fill in your username, full name, course, and long-term goal.');
        return;
      }
      if (normalizeLinkedIn(linkedin) === null) {
        setValidationError('Enter a LinkedIn profile URL (linkedin.com/in/…) or your handle.');
        return;
      }
      if (normalizeInstagram(instagram) === null) {
        setValidationError('Enter an Instagram profile URL or your handle.');
        return;
      }
      onSignUp({
        email,
        linkedin_url: linkedin,
        instagram_url: instagram,
        interests: groups,
        interest_tags: interestText.split(',').map((s) => s.trim()).filter(Boolean),
        discoverable,
        username,
        password,
        full_name: fullName,
        course,
        semester,
        long_term_goal: longTermGoal,
        age: age ? Number(age) : null,
      });
    }
  };

  const activeError = validationError || error;

  return (
    <div className="relative z-10 min-h-screen text-[#FFFBEB] flex flex-col justify-between px-6 py-10">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={onBackPublic}
          className="inline-flex items-center gap-1.5 text-sm text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link focus:outline-none focus-visible:ring-2"
        >
          <Icons.ArrowLeft className="w-3.5 h-3.5" />
          Back to public feed
        </button>
      </div>

      <div className="max-w-md w-full mx-auto my-auto py-10 animate-fade-up">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
            <span className="text-xs uppercase tracking-[0.14em] text-[#D6C7B2]">
              {siteSettings.site_name}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-light tracking-tight hero-gradient-text">
            {mode === 'signin' ? 'Welcome back.' : 'Create your profile.'}
          </h1>
        </div>

        <div className="mb-8">
          <SlidingTabs
            ariaLabel="Authentication mode"
            activeId={mode}
            onChange={(next) => {
              setMode(next);
              setValidationError(null);
            }}
            tabs={[
              { id: 'signin', label: 'Sign in' },
              { id: 'signup', label: 'Create account' },
            ]}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="auth-email"
              className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={mockMode && mode === 'signin' ? 'maya.lin@campus.edu or admin' : 'you@campus.edu'}
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
            />
          </div>

          {mode === 'signup' && (
            <>
                <div>
                  <label
                    htmlFor="auth-username"
                    className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="auth-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="choose_username"
                    className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                  />
                </div>

              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Maya Lin"
                  className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="auth-course"
                    className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5"
                  >
                    Course / Major
                  </label>
                  <input
                    id="auth-course"
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="B.Tech ECE"
                    className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-semester"
                    className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5"
                  >
                    Semester
                  </label>
                  <input
                    id="auth-semester"
                    type="text"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    placeholder="Semester 6"
                    className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-goal"
                  className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5"
                >
                  Long-term goal
                </label>
                <input
                  id="auth-goal"
                  type="text"
                  value={longTermGoal}
                  onChange={(e) => setLongTermGoal(e.target.value)}
                  placeholder="Land a hardware-software internship and ship open-source tools"
                  className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-age"
                  className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5"
                >
                  Age (optional)
                </label>
                <input
                  id="auth-age"
                  type="number"
                  min="15"
                  max="99"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="20"
                  className="w-32 bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                />
              </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="auth-linkedin" className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                    LinkedIn (optional)
                  </label>
                  <input
                    id="auth-linkedin"
                    type="text"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="linkedin.com/in/you"
                    className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="auth-instagram" className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                    Instagram (optional)
                  </label>
                  <input
                    id="auth-instagram"
                    type="text"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="@yourhandle"
                    className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                  />
                </div>
                </div>

                <div>
                  <label htmlFor="auth-interests" className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                    Interests (comma separated)
                  </label>
                  <input
                    id="auth-interests"
                    type="text"
                    value={interestText}
                    onChange={(e) => setInterestText(e.target.value)}
                    placeholder="Embedded AI, debate, design"
                    className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2.5 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <span className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">Interest groups</span>
                  <div className="flex flex-wrap gap-2">
                    {CONSTANTS.NICHES.map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={groups.includes(n)}
                        onClick={() => setGroups((g) => (g.includes(n) ? g.filter((x) => x !== n) : [...g, n]))}
                        className={`px-3 py-1.5 text-xs capitalize border transition-colors ${
                          groups.includes(n)
                            ? 'border-amber-400 bg-amber-500/15 text-accent font-medium'
                            : 'border-amber-900/40 text-[#8C7A63] hover:text-[#FFFBEB]'
                        }`}
                      >
                        {groups.includes(n) ? `✓ ${n}` : `+ ${n}`}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-3 text-xs text-[#D6C7B2] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={discoverable}
                    onChange={(e) => setDiscoverable(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Show me in Find People, so students can see my name, course, groups and social links.</span>
                </label>
            </>
          )}

          {activeError && (
            <p role="alert" className="text-xs text-rose-400 pt-1">
              {activeError}
            </p>
          )}

          <div className="pt-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 text-sm font-medium bg-accent shadow-[0_0_24px_-6px_var(--accent)] hover:opacity-95 disabled:opacity-60 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0904]"
            >
              {loading
                ? mode === 'signin'
                  ? 'Signing in…'
                  : 'Creating account…'
                : mode === 'signin'
                ? 'Sign in'
                : 'Create account'}
            </button>
          </div>
        </form>

        {mockMode && (
<p className="mt-6 text-xs text-[#8C7A63] leading-relaxed">
          Prototype note: enter any email and password to sign in as a demo student, or use{' '}
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setEmail('admin');
              setPassword('admin');
            }}
            className="text-accent underline underline-offset-2"
          >
            admin
          </button>{' '}
          to access site customization and moderation controls.
        </p>
            )}
      </div>

      <div className="max-w-md w-full mx-auto text-xs text-[#8C7A63]">
        {siteSettings.site_name} · Campus Opportunity &amp; Skill Hub
      </div>
    </div>
  );
}
