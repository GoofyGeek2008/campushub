import { useState, useEffect, useMemo, useCallback } from 'react';
import { AddOpportunityDrawer } from './components/AddOpportunityDrawer.jsx';
import { CampusBuddyWidget } from './components/CampusBuddyWidget.jsx';
import { ParticleBackground } from './components/ParticleBackground.jsx';
import { SidebarDrawer } from './components/SidebarDrawer.jsx';
import { TopProgressLine } from './components/TopProgressLine.jsx';
import { Icons } from './components/icons.jsx';
import { usePrefersReducedMotion } from './hooks/motion.js';
import { CONSTANTS } from './lib/constants.js';
import { AdminScreen } from './screens/AdminScreen.jsx';
import { AuthScreen } from './screens/AuthScreen.jsx';
import { DashboardScreen } from './screens/DashboardScreen.jsx';
import { FindPeopleScreen } from './screens/FindPeopleScreen.jsx';
import { HistoryScreen } from './screens/HistoryScreen.jsx';
import { OpportunityDetailScreen } from './screens/OpportunityDetailScreen.jsx';
import { ProfileScreen } from './screens/ProfileScreen.jsx';
import { PublicPreviewScreen } from './screens/PublicPreviewScreen.jsx';
import { ResumeScreen } from './screens/ResumeScreen.jsx';
import { services, USE_MOCKS } from './services/index.js';

const WELCOME_MESSAGE = {
  id: 'welcome-msg',
  sender: 'assistant',
  text: 'Hi! I am CampusBuddy. Ask me about internships, hackathons, scholarships, or connect with seniors and peers across interest groups.',
};

export function App() {
  const reducedMotion = usePrefersReducedMotion();

  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isNewProfilePrompt, setIsNewProfilePrompt] = useState(false);
  const [view, setView] = useState('public');
  const [authInitialMode, setAuthInitialMode] = useState('signin');
  const [selectedOpportunityId, setSelectedOpportunityId] = useState(null);

  const [opportunities, setOpportunities] = useState([]);
  const [matches, setMatches] = useState([]);
  const [filters, setFilters] = useState({
    type: 'all',
    niche: 'all',
    campus: 'all',
    query: '',
  });
  const [sort, setSort] = useState('best_match');
  const [expandedId, setExpandedId] = useState(null);

  const [explanations, setExplanations] = useState({});
  const [checklistProgress, setChecklistProgress] = useState({});
  const [participations, setParticipations] = useState([]);
  const [resumeText, setResumeText] = useState('');
  const [hypes, setHypes] = useState({ counts: {}, mine: [] });
  const [people, setPeople] = useState([]);
  const [notice, setNotice] = useState(null);
  const [resumeSavedAt, setResumeSavedAt] = useState(null);

  const [chatMessages, setChatMessages] = useState([WELCOME_MESSAGE]);

  const [siteSettings, setSiteSettings] = useState(CONSTANTS.DEFAULT_SITE_SETTINGS);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [buddyOpen, setBuddyOpen] = useState(false);

  const [loading, setLoading] = useState({
    init: true,
    auth: false,
    profile: false,
    resume: false,
    matches: false,
    explanation: false,
    addOpportunity: false,
    participation: false,
    buddy: false,
    settings: false,
    deleteId: null,
  });

  const [errors, setErrors] = useState({
    init: null,
    auth: null,
    profile: null,
    resume: null,
    explanation: null,
    addOpportunity: null,
  });

  const [profileSavedNotice, setProfileSavedNotice] = useState(false);
  const [settingsSavedNotice, setSettingsSavedNotice] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined' && siteSettings?.accent_color) {
      document.documentElement.style.setProperty(
        '--accent',
        siteSettings.accent_color
      );
    }
  }, [siteSettings?.accent_color]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
        setAddPanelOpen(false);
        setBuddyOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoading((prev) => ({ ...prev, init: true }));
    setErrors((prev) => ({ ...prev, init: null }));
    try {
      const [opps, settings] = await Promise.all([
        services.getOpportunities(),
        services.getSiteSettings(),
      ]);
      setOpportunities(opps);
      setSiteSettings(settings);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        init: err?.message || 'Unable to load campus opportunities.',
      }));
    } finally {
      setLoading((prev) => ({ ...prev, init: false }));
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    let active = true;
    services
      .restoreSession()
      .then(async (restored) => {
        if (!active || !restored) return;
        const [history, resume, opps] = await Promise.all([
          services.getHistory(),
          services.getResume(),
          services.getOpportunities(),
        ]);
        if (!active) return;
        setSession(restored.session);
        setProfile(restored.profile);
        setParticipations(history);
        setResumeText(resume.resumeText);
        setResumeSavedAt(resume.savedAt);
        setOpportunities(opps);
        setView('dashboard');
        await refreshMatches(restored.profile, resume.resumeText, opps);
      })
      .catch((err) => {
        if (active) setNotice(err?.message || 'Unable to restore your Supabase session.');
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshHypes = useCallback(async () => {
    try {
      setHypes(await services.getHypes());
    } catch {
      // Keep the last known counts; the next poll retries.
    }
  }, []);

  // Poll every 15s (Realtime can replace this later). Re-runs on login/logout.
  useEffect(() => {
    refreshHypes();
    const timer = setInterval(() => {
      if (!document.hidden) refreshHypes();
    }, 15000);
    return () => clearInterval(timer);
  }, [refreshHypes, session]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (view !== 'people' || !session) return;
    let active = true;
    const loadPeople = () => {
      services
        .getPeople()
        .then((nextPeople) => {
          if (active) setPeople(nextPeople);
        })
        .catch((err) => {
          if (active) setNotice(err?.message || 'Could not load people.');
        });
    };
    loadPeople();
    const timer = setInterval(() => {
      if (!document.hidden) loadPeople();
    }, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [view, session]);

  useEffect(() => {
    if (view !== 'public' && view !== 'dashboard') return;
    let active = true;
    let refreshId = 0;
    const refreshOpportunities = async () => {
      const currentRefreshId = ++refreshId;
      try {
        const nextOpportunities = await services.getOpportunities();
        if (!active || currentRefreshId !== refreshId) return;
        setOpportunities(nextOpportunities);
        if (profile) {
          const nextMatches = await services.getMatches(profile, resumeText, nextOpportunities);
          if (active && currentRefreshId === refreshId) setMatches(nextMatches);
        }
      } catch (err) {
        if (active && currentRefreshId === refreshId) {
          setNotice(err?.message || 'Could not refresh campus opportunities.');
        }
      }
    };
    void refreshOpportunities();
    const unsubscribe = services.subscribeToOpportunities(
      () => void refreshOpportunities(),
      (err) => {
        if (active) {
          setNotice(err?.message || 'Live opportunity updates are unavailable; retrying periodically.');
        }
      }
    );
    const timer = setInterval(() => {
      if (!document.hidden) void refreshOpportunities();
    }, 30000);
    return () => {
      active = false;
      clearInterval(timer);
      unsubscribe();
    };
  }, [view, profile, resumeText]);

  const handleToggleHype = async (opportunityId) => {
    try {
      setHypes(await services.toggleHype(opportunityId));
    } catch (err) {
      setNotice(err?.message || 'Could not update hype.');
    }
  };

  const loadPrivateData = async (activeProfile) => {
    const [history, resume, opps] = await Promise.all([
      services.getHistory(),
      services.getResume(),
      services.getOpportunities(),
    ]);
    setParticipations(history);
    setResumeText(resume.resumeText);
    setResumeSavedAt(resume.savedAt);
    setOpportunities(opps);
    await refreshMatches(activeProfile, resume.resumeText, opps);
  };

  const refreshMatches = useCallback(
    async (activeProfile, activeResume, activeOpps) => {
      if (!activeProfile || activeOpps.length === 0) return;
      setLoading((prev) => ({ ...prev, matches: true }));
      try {
        const computed = await services.getMatches(
          activeProfile,
          activeResume,
          activeOpps
        );
        setMatches(computed);
      } finally {
        setLoading((prev) => ({ ...prev, matches: false }));
      }
    },
    []
  );

  const handleSignIn = async (username, password) => {
    setLoading((prev) => ({ ...prev, auth: true }));
    setErrors((prev) => ({ ...prev, auth: null }));
    try {
      const res = await services.signIn(username, password);
      setSession(res.session);
      setProfile(res.profile);
      setIsNewProfilePrompt(Boolean(res.isNewProfile));
      await loadPrivateData(res.profile);
      setView(res.isNewProfile ? 'profile' : 'dashboard');
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        auth: err?.message || 'Sign in failed. Please try again.',
      }));
    } finally {
      setLoading((prev) => ({ ...prev, auth: false }));
    }
  };

  const handleSignUp = async (formData) => {
    setLoading((prev) => ({ ...prev, auth: true }));
    setErrors((prev) => ({ ...prev, auth: null }));
    try {
      const res = await services.signUp(formData);
      setSession(res.session);
      setProfile(res.profile);
      setIsNewProfilePrompt(false);
      await loadPrivateData(res.profile);
      setView('dashboard');
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        auth: err?.message || 'Account creation failed.',
      }));
    } finally {
      setLoading((prev) => ({ ...prev, auth: false }));
    }
  };

  const handleSignOut = async () => {
    await services.signOut();
    setSession(null);
    setProfile(null);
    setMatches([]);
    setExplanations({});
    setChecklistProgress({});
    setParticipations([]);
    setResumeText('');
    setResumeSavedAt(null);
    setPeople([]);
    setChatMessages([WELCOME_MESSAGE]);
    setFilters({ type: 'all', niche: 'all', campus: 'all', query: '' });
    setSidebarOpen(false);
    setAddPanelOpen(false);
    setBuddyOpen(false);
    setView('public');
  };

  const handleSelectOpportunity = async (opportunityId, known) => {
    setSelectedOpportunityId(opportunityId);
    setView('opportunity');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });

    const targetOpp = known || opportunities.find((o) => o.id === opportunityId);
    if (!targetOpp || explanations[opportunityId]) return;

    setLoading((prev) => ({ ...prev, explanation: true }));
    setErrors((prev) => ({ ...prev, explanation: null }));
    try {
      const exp = await services.explainMatch(targetOpp, profile);
      setExplanations((prev) => ({ ...prev, [opportunityId]: exp }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        explanation: err?.message || 'Could not generate match explanation.',
      }));
    } finally {
      setLoading((prev) => ({ ...prev, explanation: false }));
    }
  };

  const handleSetParticipation = async (opportunityId, status) => {
    setLoading((prev) => ({ ...prev, participation: true }));
    try {
      const updated = await services.setParticipation(opportunityId, status);
      setParticipations(updated);
    } catch (err) {
      setNotice(err?.message || 'Could not update participation.');
    } finally {
      setLoading((prev) => ({ ...prev, participation: false }));
    }
  };

  const handleToggleChecklistItem = (opportunityId, index) => {
    setChecklistProgress((prev) => {
      const current = prev[opportunityId] || Array(7).fill(false);
      const next = [...current];
      next[index] = !next[index];
      return { ...prev, [opportunityId]: next };
    });
  };

  const handleAddOpportunity = async (draft) => {
    setLoading((prev) => ({ ...prev, addOpportunity: true }));
    setErrors((prev) => ({ ...prev, addOpportunity: null }));
    try {
      const created = await services.addOpportunity(draft);
      const nextOpps = [created, ...opportunities];
      setOpportunities(nextOpps);
      await refreshMatches(profile, resumeText, nextOpps);
      setAddPanelOpen(false);
      handleSelectOpportunity(created.id, created);
      refreshHypes();
      return true;
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        addOpportunity: err?.message || 'Failed to publish opportunity.',
      }));
      return false;
    } finally {
      setLoading((prev) => ({ ...prev, addOpportunity: false }));
    }
  };

  const handleSaveProfile = async (updatedProfile) => {
    setLoading((prev) => ({ ...prev, profile: true }));
    setErrors((prev) => ({ ...prev, profile: null }));
    setProfileSavedNotice(false);
    try {
      const saved = await services.saveProfile(updatedProfile);
      setProfile(saved);
      setIsNewProfilePrompt(false);
      setExplanations({});
      await refreshMatches(saved, resumeText, opportunities);
      setProfileSavedNotice(true);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        profile: err?.message || 'Unable to save profile.',
      }));
    } finally {
      setLoading((prev) => ({ ...prev, profile: false }));
    }
  };

  const handleSaveResume = async (nextText) => {
    setLoading((prev) => ({ ...prev, resume: true }));
    setErrors((prev) => ({ ...prev, resume: null }));
    try {
      const res = await services.saveResume(nextText);
      setResumeText(res.resumeText);
      setResumeSavedAt(res.savedAt);
      setExplanations({});
      await refreshMatches(profile, res.resumeText, opportunities);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        resume: err?.message || 'Unable to save resume.',
      }));
    } finally {
      setLoading((prev) => ({ ...prev, resume: false }));
    }
  };

  const handleUpdateOpportunity = async (id, patch) => {
    const saved = await services.updateOpportunity(id, patch);
    const next = opportunities.map((o) => (o.id === id ? saved : o));
    setOpportunities(next);
    setExplanations((prev) => {
      const { [id]: _stale, ...rest } = prev;
      return rest;
    });
    await refreshMatches(profile, resumeText, next);
  };

  const handleResetHypes = async () => {
    try {
      setHypes(await services.resetHypes());
    } catch (err) {
      setNotice(err?.message || 'Could not reset hypes.');
    }
  };

  const handleSendBuddyMessage = async (text) => {
    const userMsg = {
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      text,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setLoading((prev) => ({ ...prev, buddy: true }));
    try {
      const history = chatMessages
        .filter((message) => message.id !== 'welcome-msg')
        .slice(-8)
        .map(({ sender, text: messageText }) => ({ sender, text: messageText }));
      const reply = await services.askCampusBuddy(text, history);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-a-${Date.now()}`,
          sender: 'assistant',
          text: reply.text,
          opportunities: reply.opportunities,
          people: reply.people,
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { id: `msg-e-${Date.now()}`, sender: 'assistant', text: err?.message || 'Something went wrong. Try again.' },
      ]);
    } finally {
      setLoading((prev) => ({ ...prev, buddy: false }));
    }
  };

  const handleSaveSiteSettings = async (nextSettings) => {
    setLoading((prev) => ({ ...prev, settings: true }));
    setSettingsSavedNotice(false);
    try {
      const saved = await services.saveSiteSettings(nextSettings);
      setSiteSettings(saved);
      setSettingsSavedNotice(true);
    } catch (err) {
      setNotice(err?.message || 'Could not save settings.');
    } finally {
      setLoading((prev) => ({ ...prev, settings: false }));
    }
  };

  const handleDeleteOpportunity = async (id) => {
    setLoading((prev) => ({ ...prev, deleteId: id }));
    try {
      await services.deleteOpportunity(id);
      setOpportunities((prev) => prev.filter((o) => o.id !== id));
      setMatches((prev) => prev.filter((m) => m.opportunity_id !== id));
      setParticipations((prev) => prev.filter((p) => p.opportunity_id !== id));
    } catch (err) {
      setNotice(err?.message || 'Could not delete the opportunity.');
    } finally {
      setLoading((prev) => ({ ...prev, deleteId: null }));
    }
  };

  const isAnyLoading =
    loading.init ||
    loading.auth ||
    loading.profile ||
    loading.resume ||
    loading.matches ||
    loading.explanation ||
    loading.addOpportunity ||
    loading.participation ||
    loading.buddy ||
    loading.settings ||
    Boolean(loading.deleteId);

  const selectedOpportunity = useMemo(
    () => opportunities.find((o) => o.id === selectedOpportunityId),
    [opportunities, selectedOpportunityId]
  );

  const selectedMatch = useMemo(
    () => matches.find((m) => m.opportunity_id === selectedOpportunityId),
    [matches, selectedOpportunityId]
  );

  const selectedParticipation = useMemo(
    () => participations.find((p) => p.opportunity_id === selectedOpportunityId),
    [participations, selectedOpportunityId]
  );

  return (
    <div className="min-h-screen bg-[#0D0904] text-[#FFFBEB] selection:bg-amber-500/30 selection:text-amber-100">
      <ParticleBackground
        reducedMotion={reducedMotion}
        accentColor={siteSettings.accent_color}
      />
      <TopProgressLine active={isAnyLoading} />
      {notice && (
        <div role="alert" className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] max-w-[90vw] px-4 py-2.5 text-sm bg-[#161008] border border-amber-400/60 text-[#FFFBEB] animate-panel-pop">
          {notice}
        </div>
      )}

      {!session ? (
        <>
          {view === 'auth' ? (
            <AuthScreen
              siteSettings={siteSettings}
              initialMode={authInitialMode}
              loading={loading.auth}
              error={errors.auth}
              onSignIn={handleSignIn}
              onSignUp={handleSignUp}
              onBackPublic={() => setView('public')}
              mockMode={USE_MOCKS}
            />
          ) : (
            <PublicPreviewScreen
              siteSettings={siteSettings}
              opportunities={opportunities}
              hypeCounts={hypes.counts}
              loading={loading.init}
              error={errors.init}
              onRetry={loadInitialData}
              onNavigateAuth={(mode = 'signin') => {
                setAuthInitialMode(mode);
                setView('auth');
              }}
              reducedMotion={reducedMotion}
            />
          )}
        </>
      ) : (
        <div className="relative z-10">
          <header className="sticky top-0 z-30 bg-[#0D0904]/85 backdrop-blur-xl border-b border-amber-900/35">
            <div className="max-w-5xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open navigation menu"
                  className="p-1.5 -ml-1.5 text-[#FFFBEB] hover:text-accent transition-colors focus:outline-none focus-visible:ring-2"
                >
                  <Icons.Menu className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, type: 'all' }));
                    setView('dashboard');
                  }}
                  className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2"
                >
                  <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                  <span className="text-base font-medium tracking-tight text-[#FFFBEB]">
                    {siteSettings.site_name}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-6 text-xs text-[#8C7A63]">
                <button
                  type="button"
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, type: 'all' }));
                    setView('dashboard');
                  }}
                  className={`hidden sm:inline editorial-link ${
                    view === 'dashboard' && filters.type === 'all'
                      ? 'text-accent font-medium'
                      : 'hover:text-[#FFFBEB]'
                  }`}
                >
                  Opportunities
                </button>
                <button
                  type="button"
                  onClick={() => setView('people')}
                  className={`hidden sm:inline editorial-link ${
                    view === 'people' ? 'text-accent font-medium' : 'hover:text-[#FFFBEB]'
                  }`}
                >
                  Find People
                </button>
                <button
                  type="button"
                  onClick={() => setView('profile')}
                  className="text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link"
                >
                  {profile?.full_name}
                </button>
              </div>
            </div>
          </header>

          <SidebarDrawer
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            activeView={view}
            activeTypeFilter={filters.type}
            profile={profile}
            siteSettings={siteSettings}
            historyCount={participations.length}
            onNavigateFeedCategory={(typeFilter) => {
              setFilters((prev) => ({ ...prev, type: typeFilter }));
              setView('dashboard');
            }}
            onNavigate={(nextView) => {
              setProfileSavedNotice(false);
              setSettingsSavedNotice(false);
              setView(nextView);
            }}
            onOpenAddOpportunity={() => setAddPanelOpen(true)}
            onSignOut={handleSignOut}
          />

          <main>
            {view === 'people' ? (
              <FindPeopleScreen
                people={people}
                reducedMotion={reducedMotion}
              />
            ) : view === 'opportunity' ? (
              <OpportunityDetailScreen
                key={selectedOpportunityId}
                hypeCount={hypes.counts[selectedOpportunityId] || 0}
                isHyped={hypes.mine.includes(selectedOpportunityId)}
                onToggleHype={handleToggleHype}
                siteName={siteSettings.site_name}
                opportunity={selectedOpportunity}
                match={selectedMatch}
                explanation={explanations[selectedOpportunityId]}
                checklistState={checklistProgress[selectedOpportunityId]}
                participation={selectedParticipation}
                loadingExplanation={loading.explanation}
                loadingParticipation={loading.participation}
                errorExplanation={errors.explanation}
                onBack={() => setView('dashboard')}
                onRetryExplanation={() =>
                  selectedOpportunityId && handleSelectOpportunity(selectedOpportunityId)
                }
                onSetParticipation={handleSetParticipation}
                onToggleChecklistItem={handleToggleChecklistItem}
                reducedMotion={reducedMotion}
              />
            ) : view === 'profile' ? (
              <ProfileScreen
                resumeText={resumeText}
                profile={profile}
                isNewProfilePrompt={isNewProfilePrompt}
                loading={loading.profile}
                error={errors.profile}
                savedNotice={profileSavedNotice}
                onSave={handleSaveProfile}
                onSignOut={handleSignOut}
              />
            ) : view === 'history' ? (
              <HistoryScreen
                participations={participations}
                opportunities={opportunities}
                onSelectOpportunity={handleSelectOpportunity}
                onNavigateDashboard={() => setView('dashboard')}
              />
            ) : view === 'resume' ? (
              <ResumeScreen
                resumeText={resumeText}
                savedAt={resumeSavedAt}
                loading={loading.resume}
                error={errors.resume}
                onSave={handleSaveResume}
              />
            ) : view === 'admin' && profile?.role === 'admin' ? (
              <AdminScreen
                onUpdateOpportunity={handleUpdateOpportunity}
                onPublishOpportunity={() => setAddPanelOpen(true)}
                onResetHypes={handleResetHypes}
                totalHypes={Object.values(hypes.counts).reduce((a, b) => a + b, 0)}
                siteSettings={siteSettings}
                opportunities={opportunities}
                loadingSettings={loading.settings}
                loadingDeleteId={loading.deleteId}
                savedNotice={settingsSavedNotice}
                onSaveSettings={handleSaveSiteSettings}
                onDeleteOpportunity={handleDeleteOpportunity}
              />
            ) : (
              <DashboardScreen
                needsResume={!resumeText.trim()}
                onAddResume={() => setView('resume')}
                hypes={hypes}
                onToggleHype={handleToggleHype}
                opportunities={opportunities}
                matches={matches}
                participations={participations}
                filters={filters}
                sort={sort}
                expandedId={expandedId}
                loading={loading.init || loading.matches}
                error={errors.init}
                onChangeFilters={setFilters}
                onChangeSort={setSort}
                onToggleExpand={(id) =>
                  setExpandedId((prev) => (prev === id ? null : id))
                }
                onSelectOpportunity={handleSelectOpportunity}
                onRetry={loadInitialData}
                reducedMotion={reducedMotion}
              />
            )}
          </main>

          <AddOpportunityDrawer
            open={addPanelOpen}
            loading={loading.addOpportunity}
            error={errors.addOpportunity}
            onClose={() => setAddPanelOpen(false)}
            onCheckDuplicate={services.checkDuplicate}
            onSubmit={handleAddOpportunity}
            onOpenExisting={handleSelectOpportunity}
          />
        </div>
      )}

      <CampusBuddyWidget
        open={buddyOpen}
        isLoggedIn={Boolean(session)}
        messages={chatMessages}
        loading={loading.buddy}
        onToggle={() => setBuddyOpen((prev) => !prev)}
        onSendMessage={handleSendBuddyMessage}
        onSelectOpportunity={handleSelectOpportunity}
        onNavigateAuth={() => {
          setAuthInitialMode('signin');
          setView('auth');
        }}
      />
    </div>
  );
}
