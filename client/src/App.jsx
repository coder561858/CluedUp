import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import OnboardingWizard from './components/OnboardingWizard.jsx';
import LoginModal from './components/LoginModal.jsx';
import DashboardView from './components/DashboardView.jsx';
import RoadmapView from './components/RoadmapView.jsx';
import OpportunitiesView from './components/OpportunitiesView.jsx';
import MentorsView from './components/MentorsView.jsx';
import GlossaryView from './components/GlossaryView.jsx';
import CommunityQAView from './components/CommunityQAView.jsx';
import BookMentorModal from './components/BookMentorModal.jsx';
import ShapeGrid from './components/ShapeGrid.jsx';
import FadeContent from './components/FadeContent.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { fetchJson, readJsonResponse } from './lib/utils.js';
import { Compass, HelpCircle, BookOpen, Search, X, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

// Evaluated once per page load: fresh browser/tab opens start logged out; reloads keep state.
const IS_FRESH_OPEN = (() => {
  try {
    if (!sessionStorage.getItem('firstgen_tab_session')) {
      sessionStorage.setItem('firstgen_tab_session', '1');
      sessionStorage.setItem('firstgen_active_tab', 'dashboard');
      return true;
    }
    return false;
  } catch {
    return false;
  }
})();

let freshLogoutPromise = null;

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const saved = sessionStorage.getItem('firstgen_active_tab');
      return saved && saved !== 'outreach' ? saved : 'dashboard';
    } catch {
      return 'dashboard';
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('firstgen_active_tab', activeTab);
    } catch {
      // ignore storage errors
    }
  }, [activeTab]);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [pendingStudentSignup, setPendingStudentSignup] = useState(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBackendOffline, setIsBackendOffline] = useState(false);

  // Enforce Dark Mode only
  useEffect(() => {
    document.documentElement.classList.add('dark');
    try {
      localStorage.setItem('theme', 'dark');
    } catch {
      // ignore storage errors
    }
  }, []);

  // Core Data States
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [roadmaps, setRoadmaps] = useState([]);
  const [allRoadmaps, setAllRoadmaps] = useState([]);
  const [studentYear, setStudentYear] = useState(1);
  const [opportunities, setOpportunities] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [glossary, setGlossary] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [demoUsers, setDemoUsers] = useState([]);
  const [googleAuthConfig, setGoogleAuthConfig] = useState({ enabled: false, clientId: '' });

  // Selected mentor for quick booking from any view
  const [selectedMentorForBooking, setSelectedMentorForBooking] = useState(null);

  // Quick Jargon Decoder Floating Tool
  const [isQuickDecoderOpen, setIsQuickDecoderOpen] = useState(false);
  const [decoderSearch, setDecoderSearch] = useState('');
  const [quickLookupLoading, setQuickLookupLoading] = useState(false);
  const [quickLookupError, setQuickLookupError] = useState('');

  // Fetch all initial data
  const loadAllData = async () => {
    try {
      setIsLoading(true);
      if (IS_FRESH_OPEN) {
        if (!freshLogoutPromise) {
          freshLogoutPromise = fetch('/api/auth/logout', { method: 'POST' }).catch(() => { });
        }
        await freshLogoutPromise;
      }

      let backendFailed = false;
      const safeGet = (url) =>
        fetch(url)
          .then(readJsonResponse)
          .catch(() => {
            backendFailed = true;
            return { success: false };
          });

      const [
        authRes,
        recRes,
        roadRes,
        oppRes,
        menRes,
        gloRes,
        qRes,
        demoRes,
        googleConfigRes
      ] = await Promise.all([
        safeGet('/api/auth/me'),
        safeGet('/api/recommendations'),
        safeGet('/api/roadmaps'),
        safeGet('/api/opportunities'),
        safeGet('/api/mentors'),
        safeGet('/api/glossary'),
        safeGet('/api/questions'),
        safeGet('/api/auth/demo-users'),
        safeGet('/api/auth/google/config')
      ]);
      setIsBackendOffline(backendFailed);

      if (authRes.success && authRes.isAuthenticated && authRes.user) {
        setProfile(authRes.user);
        if (authRes.user.role === 'mentor' && !['dashboard', 'community'].includes(activeTab)) {
          setActiveTab('dashboard');
        }
      } else {
        setProfile(null);
      }
      if (recRes.success) setRecommendations(recRes.recommendations);
      if (roadRes.success) {
        setRoadmaps(roadRes.roadmaps || []);
        setAllRoadmaps(roadRes.allRoadmaps || roadRes.roadmaps || []);
        setStudentYear(roadRes.studentYear || 1);
      }
      if (oppRes.success) setOpportunities(oppRes.opportunities || []);
      if (menRes.success) setMentors(menRes.mentors || []);
      if (gloRes.success) setGlossary(gloRes.terms || []);
      if (qRes.success) setQuestions(qRes.questions || []);
      if (demoRes.success) setDemoUsers(demoRes.demoUsers || []);
      if (googleConfigRes.success) {
        setGoogleAuthConfig({
          enabled: Boolean(googleConfigRes.enabled),
          clientId: googleConfigRes.clientId || ''
        });
      }
    } catch (err) {
      console.error('Error fetching data from API:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Prevent benign cross-origin Google OAuth popup warnings from bubbling uncaught
  useEffect(() => {
    const handleGlobalError = (event) => {
      const msg = String(event?.message || '');
      if (msg.includes('Cross-Origin-Opener-Policy')) {
        event.preventDefault();
      }
    };
    window.addEventListener('error', handleGlobalError);
    return () => window.removeEventListener('error', handleGlobalError);
  }, []);

  useEffect(() => {
    loadAllData();
  }, []);

  const refreshAuthenticatedData = async (nextUser, { resetToDashboard = false } = {}) => {
    const safeFetchJson = (url) =>
      fetch(url)
        .then(readJsonResponse)
        .catch(() => ({ success: false }));

    const [recRes, roadRes, oppRes, mentorsRes, demoRes] = await Promise.all([
      safeFetchJson('/api/recommendations'),
      safeFetchJson('/api/roadmaps'),
      safeFetchJson('/api/opportunities'),
      safeFetchJson('/api/mentors'),
      safeFetchJson('/api/auth/demo-users')
    ]);

    setIsBackendOffline(false);
    if (recRes.success) setRecommendations(recRes.recommendations);
    if (roadRes.success) {
      setRoadmaps(roadRes.roadmaps || []);
      setAllRoadmaps(roadRes.allRoadmaps || roadRes.roadmaps || []);
      setStudentYear(roadRes.studentYear || 1);
    }
    if (oppRes.success) setOpportunities(oppRes.opportunities || []);
    if (mentorsRes.success) setMentors(mentorsRes.mentors || []);
    if (demoRes.success) setDemoUsers(demoRes.demoUsers || []);
    setProfile(nextUser);
    if (resetToDashboard || (nextUser?.role === 'mentor' && !['dashboard', 'community'].includes(activeTab))) {
      setActiveTab('dashboard');
    }
  };

  // Login handler
  const handleLogin = async (credentials) => {
    const { data } = await fetchJson('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    if (!data.success) {
      throw new Error(data.message || 'Login failed.');
    }
    await refreshAuthenticatedData(data.user);
  };

  // Google Sign-In handler (existing users log straight in; new students complete onboarding first)
  const handleGoogleAuth = async (credential, accountType = 'student') => {
    const { data } = await fetchJson('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential })
    });
    if (!data.success) {
      throw new Error(data.message || 'Google Sign-In failed.');
    }

    if (data.needsOnboarding && data.setupToken && data.googleUser) {
      if (accountType === 'mentor') {
        return {
          needsMentorDetails: true,
          setupToken: data.setupToken,
          googleUser: data.googleUser
        };
      }
      setIsBackendOffline(false);
      setPendingStudentSignup({
        ...data.googleUser,
        googleSetupToken: data.setupToken,
        authProvider: 'google',
        accountType: 'student'
      });
      setIsLoginModalOpen(false);
      setIsOnboardingOpen(true);
      return { needsStudentOnboarding: true };
    }

    await refreshAuthenticatedData(data.user, { resetToDashboard: true });
    return { loggedIn: true };
  };

  // Step 1 of student signup: validate email without creating the account yet
  const handleStartStudentSignup = async (studentDraft) => {
    const { data } = await fetchJson('/api/auth/check-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: studentDraft.email })
    });
    if (!data.success || !data.available) {
      throw new Error(data.message || 'An account with this email already exists.');
    }
    setIsBackendOffline(false);
    setPendingStudentSignup(studentDraft);
    setIsLoginModalOpen(false);
    setIsOnboardingOpen(true);
  };

  // Register handler
  const handleRegister = async (userData) => {
    const { data } = await fetchJson('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!data.success) {
      throw new Error(data.message || 'Registration failed.');
    }
    await refreshAuthenticatedData(data.user, { resetToDashboard: true });
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setProfile(null);
      setRecommendations(null);
      setStudentYear(1);
      setIsLoginModalOpen(true);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Update Profile & Refresh Recommendations
  const handleSaveProfile = async (newProfileData) => {
    try {
      const { data } = await fetchJson('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProfileData)
      });
      if (data.success) {
        setProfile(data.profile);
        // Refresh recommendations, roadmaps, and opportunities (year might have changed)
        const [recRes, roadRes, oppRes] = await Promise.all([
          fetch('/api/recommendations').then(readJsonResponse),
          fetch('/api/roadmaps').then(readJsonResponse),
          fetch('/api/opportunities').then(readJsonResponse),
        ]);
        if (recRes.success) setRecommendations(recRes.recommendations);
        if (roadRes.success) {
          setRoadmaps(roadRes.roadmaps || []);
          setAllRoadmaps(roadRes.allRoadmaps || roadRes.roadmaps || []);
          setStudentYear(roadRes.studentYear || 1);
        }
        if (oppRes.success) {
          setOpportunities(oppRes.opportunities || []);
        }
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    }
  };

  // Toggle Task Completion in Roadmap
  const handleToggleTask = async (taskId) => {
    try {
      const { data } = await fetchJson('/api/tasks/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId })
      });
      if (data.success) {
        setProfile(prev => prev ? ({ ...prev, completedTasks: data.completedTasks }) : null);
      }
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  // Regenerate an AI-tailored implementation roadmap for a custom goal
  const handleRegenerateGoalPlan = async (goal) => {
    const { res, data } = await fetchJson('/api/goals/regenerate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal })
    });
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Could not generate AI roadmap for this goal.');
    }
    if (data.profile) setProfile(data.profile);
    if (data.recommendations) setRecommendations(data.recommendations);
    return data.plan;
  };

  // Toggle Bookmark for Opportunities
  const handleToggleBookmark = async (oppId) => {
    try {
      const { data } = await fetchJson(`/api/opportunities/${oppId}/bookmark`, {
        method: 'POST'
      });
      if (data.success) {
        setProfile(prev => prev ? ({ ...prev, bookmarkedOpportunities: data.bookmarked }) : null);
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  };

  // Confirm Mentor Booking
  const handleConfirmBooking = async (bookingData) => {
    if (!profile) {
      setSelectedMentorForBooking(null);
      setIsLoginModalOpen(true);
      throw new Error('Please log in before sending a request to a mentor.');
    }
    const { res, data } = await fetchJson('/api/mentors/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Could not send mentor request.');
    }
    setProfile(prev => prev ? ({
      ...prev,
      bookedSessions: data.bookedSessions
    }) : null);
  };

  // Reply to a student session request (for mentors)
  const handleReplyToSession = async (sessionId, reply) => {
    const { res, data } = await fetchJson(`/api/mentors/sessions/${sessionId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reply })
    });
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Could not send reply.');
    }
    setProfile(prev => prev ? ({
      ...prev,
      bookedSessions: data.bookedSessions
    }) : null);
  };

  // Ask Question in Community Q&A
  const handleAskQuestion = async (qData) => {
    try {
      const { data } = await fetchJson('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(qData)
      });
      if (data.success) {
        setQuestions(prev => [data.question, ...prev]);
      }
    } catch (err) {
      console.error('Error asking question:', err);
    }
  };

  // Upvote Question
  const handleUpvoteQuestion = async (qId) => {
    try {
      const { data } = await fetchJson(`/api/questions/${qId}/upvote`, {
        method: 'POST'
      });
      if (data.success) {
        setQuestions(prev => prev.map(q => q.id === qId ? data.question : q));
      }
    } catch (err) {
      console.error('Error upvoting question:', err);
    }
  };

  // Answer Question (for mentors)
  const handleAnswerQuestion = async (qId, content) => {
    try {
      const { data } = await fetchJson(`/api/questions/${qId}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      if (data.success) {
        setQuestions(prev => prev.map(q => q.id === qId ? data.question : q));
      }
    } catch (err) {
      console.error('Error answering question:', err);
    }
  };

  // Dynamically explain any English word, college phrase, or tech term in plain English
  const handleLookupGlossaryTerm = async (query) => {
    const trimmed = String(query || '').trim();
    if (!trimmed) return null;

    const normalized = trimmed.toLowerCase();
    const localMatch = glossary.find((g) =>
      g.term?.toLowerCase().trim() === normalized ||
      (g.queryKey && g.queryKey.toLowerCase().trim() === normalized)
    );
    if (localMatch) {
      return localMatch;
    }

    if (!profile) {
      setIsQuickDecoderOpen(false);
      setIsLoginModalOpen(true);
      return null;
    }

    const { res, data } = await fetchJson('/api/glossary/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: trimmed })
    });
    if (res.status === 401 || data?.requiresAuth) {
      setIsQuickDecoderOpen(false);
      setIsLoginModalOpen(true);
      return null;
    }
    if (!res.ok || !data.success) {
      throw new Error(data.message || `Could not look up "${trimmed}".`);
    }
    setIsBackendOffline(false);
    if (Array.isArray(data.glossary)) {
      setGlossary(data.glossary);
    } else if (data.term) {
      setGlossary(prev => [data.term, ...prev.filter(t => t.id !== data.term.id)]);
    }
    return data.term;
  };

  const handleQuickLookupSubmit = async (e) => {
    e?.preventDefault();
    const trimmed = decoderSearch.trim();
    if (!trimmed || quickLookupLoading) return;

    const normalized = trimmed.toLowerCase();
    const hasLocalExact = glossary.some((g) =>
      g.term?.toLowerCase().trim() === normalized ||
      (g.queryKey && g.queryKey.toLowerCase().trim() === normalized)
    );
    if (!profile && !hasLocalExact) {
      setQuickLookupError('');
      setIsQuickDecoderOpen(false);
      setIsLoginModalOpen(true);
      return;
    }

    try {
      setQuickLookupError('');
      setQuickLookupLoading(true);
      await handleLookupGlossaryTerm(trimmed);
    } catch (err) {
      setQuickLookupError(err.message || `Could not find a plain-English meaning for "${trimmed}".`);
    } finally {
      setQuickLookupLoading(false);
    }
  };

  const isMentor = profile?.role === 'mentor';
  const effectiveTab = isMentor && !['dashboard', 'community'].includes(activeTab) ? 'dashboard' : activeTab;

  // Quick decoder matching
  const normalizedDecoder = decoderSearch.trim().toLowerCase();
  const matchingQuickTerms = normalizedDecoder
    ? glossary.filter(g =>
      g.term.toLowerCase().includes(normalizedDecoder) ||
      g.plainEnglish.toLowerCase().includes(normalizedDecoder) ||
      (g.queryKey && g.queryKey.toLowerCase().includes(normalizedDecoder))
    )
    : glossary.slice(0, 4);

  const hasExactQuickMatch = !normalizedDecoder || glossary.some(g =>
    g.term.toLowerCase().trim() === normalizedDecoder ||
    (g.queryKey && g.queryKey.toLowerCase().trim() === normalizedDecoder)
  );

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-100 relative">
      {/* Interactive animated matrix grid background */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <ErrorBoundary fallback={null}>
          <ShapeGrid
            shape="square"
            cellSize={44}
            lineWidth={1}
            direction="diagonal"
            speed={0.35}
            lineColor="#234235"
            hoverColor="#34d399"
            hoverFillColor="#10b981"
            fillOpacity={0.26}
            twinkle={0.45}
            glow={0.35}
            fade={0.18}
            opacity={0.9}
            dpr={1.25}
          />
        </ErrorBoundary>
      </div>

      {/* Top Navbar */}
      <Navbar
        activeTab={effectiveTab}
        setActiveTab={setActiveTab}
        profile={profile}
        studentYear={studentYear}
        isAuthenticated={!!profile}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Backend Offline Banner */}
      {isBackendOffline && (
        <div className="relative z-10 bg-amber-950 text-amber-100 px-4 py-2.5 border-b border-amber-800">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <span>
              <strong>Backend API server is not running on port 5000.</strong> Start it with{' '}
              <code className="px-1.5 py-0.5 rounded bg-amber-900/80 font-mono">npm run server</code>{' '}
              (or run both together with{' '}
              <code className="px-1.5 py-0.5 rounded bg-amber-900/80 font-mono">npm run dev</code>) to sign in or save changes.
            </span>
            <button
              type="button"
              onClick={() => loadAllData()}
              className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shrink-0"
            >
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* Logged Out Notice Banner if guest */}
      {!profile && (
        <div className="relative z-10 bg-slate-900/90 text-white px-4 py-3 border-b border-slate-800">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-xs text-center">
            <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              You are currently exploring in <strong>Guest Mode</strong>. Log in or select any demo year to unlock personalized roadmaps and task tracking!
            </span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
            <div className="w-12 h-12 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              Calibrating your college journey...
            </p>
          </div>
        ) : (
          <ErrorBoundary onReset={() => setActiveTab('dashboard')}>
            {effectiveTab === 'dashboard' && (
              <DashboardView
                profile={profile}
                recommendations={recommendations}
                studentYear={studentYear}
                questions={questions}
                opportunities={opportunities}
                mentors={mentors}
                glossary={glossary}
                roadmapCount={allRoadmaps.length || 4}
                theme="dark"
                onNavigateTab={setActiveTab}
                onOpenQuickFinder={() => setIsQuickDecoderOpen(true)}
                onOpenOnboarding={() => setIsOnboardingOpen(true)}
                onOpenLogin={() => setIsLoginModalOpen(true)}
                onSelectDemoUser={handleLogin}
                demoUsers={demoUsers}
                onToggleTask={handleToggleTask}
                onRegenerateGoalPlan={handleRegenerateGoalPlan}
                onReplyToSession={handleReplyToSession}
                onBookMentor={(mentor) => {
                  if (!profile) {
                    setIsLoginModalOpen(true);
                    return;
                  }
                  setSelectedMentorForBooking(mentor);
                }}
              />
            )}

            {effectiveTab !== 'dashboard' && (
              <FadeContent key={effectiveTab} trigger="mount" blur={false} duration={0.35} ease="power2.out">
                {!isMentor && effectiveTab === 'roadmaps' && (
                  <RoadmapView
                    roadmaps={roadmaps}
                    allRoadmaps={allRoadmaps}
                    studentYear={studentYear}
                    completedTasks={profile?.completedTasks || []}
                    onToggleTask={handleToggleTask}
                    isAuthenticated={!!profile}
                    onOpenLogin={() => setIsLoginModalOpen(true)}
                    profile={profile}
                    goalActionPlans={recommendations?.goalActionPlans || []}
                    aiConfigured={recommendations?.aiConfigured}
                    onRegenerateGoalPlan={handleRegenerateGoalPlan}
                    onNavigateTab={setActiveTab}
                  />
                )}

                {!isMentor && effectiveTab === 'opportunities' && (
                  <OpportunitiesView
                    opportunities={opportunities}
                    bookmarked={profile?.bookmarkedOpportunities || []}
                    onToggleBookmark={handleToggleBookmark}
                  />
                )}

                {!isMentor && effectiveTab === 'mentors' && (
                  <MentorsView
                    mentors={mentors}
                    isAuthenticated={!!profile}
                    onOpenLogin={() => setIsLoginModalOpen(true)}
                    onBookMentor={(mentor) => {
                      if (!profile) {
                        setIsLoginModalOpen(true);
                        return;
                      }
                      setSelectedMentorForBooking(mentor);
                    }}
                    onConfirmBooking={handleConfirmBooking}
                  />
                )}

                {!isMentor && effectiveTab === 'glossary' && (
                  <GlossaryView
                    glossary={glossary}
                    onLookupTerm={handleLookupGlossaryTerm}
                    isAuthenticated={!!profile}
                    onOpenLogin={() => setIsLoginModalOpen(true)}
                  />
                )}

                {effectiveTab === 'community' && (
                  <CommunityQAView
                    questions={questions}
                    profile={profile}
                    onAskQuestion={handleAskQuestion}
                    onUpvoteQuestion={handleUpvoteQuestion}
                    onAnswerQuestion={handleAnswerQuestion}
                  />
                )}
              </FadeContent>
            )}
          </ErrorBoundary>
        )}
      </main>

      {/* Quick Word Finder Modal */}
      {!isMentor && isQuickDecoderOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-900 dark:bg-slate-950 p-5 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold">Quick Word Finder</h3>
              </div>
              <button
                onClick={() => setIsQuickDecoderOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <form onSubmit={handleQuickLookupSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    autoFocus
                    value={decoderSearch}
                    onChange={(e) => {
                      setDecoderSearch(e.target.value);
                      if (quickLookupError) setQuickLookupError('');
                    }}
                    placeholder="Type any word or phrase (e.g. FERPA, ephemeral, CRUD)..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                {decoderSearch.trim() && !hasExactQuickMatch && (
                  <button
                    type="submit"
                    disabled={quickLookupLoading}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-colors"
                  >
                    {quickLookupLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{quickLookupLoading ? 'Looking up...' : (!profile ? 'Log in to Define' : 'Define')}</span>
                  </button>
                )}
              </form>

              {quickLookupError && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{quickLookupError}</span>
                </div>
              )}

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {matchingQuickTerms.length === 0 && decoderSearch.trim() ? (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {!profile ? (
                        <>
                          <strong>&quot;{decoderSearch.trim()}&quot;</strong> is not in the starter dictionary. Log in or sign up to look up new words.
                        </>
                      ) : (
                        <>
                          No saved entry for <strong>&quot;{decoderSearch.trim()}&quot;</strong> yet.
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      disabled={quickLookupLoading}
                      onClick={handleQuickLookupSubmit}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition-colors"
                    >
                      {quickLookupLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookOpen className="w-3.5 h-3.5" />}
                      <span>
                        {quickLookupLoading
                          ? 'Getting Plain English Meaning...'
                          : !profile
                            ? 'Log In / Sign Up to Look Up'
                            : 'Get Plain English Meaning'}
                      </span>
                    </button>
                  </div>
                ) : (
                  matchingQuickTerms.map((term) => (
                    <div key={term.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{term.term}</span>
                        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 shrink-0">
                          {term.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {term.plainEnglish}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <span className="text-slate-400">Want the full dictionary?</span>
                <button
                  onClick={() => {
                    setIsQuickDecoderOpen(false);
                    setActiveTab('glossary');
                  }}
                  className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
                >
                  Open full College & Tech Dictionary →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Login & Authentication Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        demoUsers={demoUsers}
        googleAuthConfig={googleAuthConfig}
        onLogin={handleLogin}
        onGoogleAuth={handleGoogleAuth}
        onRegister={handleRegister}
        onStartStudentSignup={handleStartStudentSignup}
      />

      {/* Onboarding / Profile Calibration Wizard (students only) */}
      {!isMentor && (
        <OnboardingWizard
          isOpen={isOnboardingOpen}
          isNewSignup={!!pendingStudentSignup}
          onClose={() => {
            setIsOnboardingOpen(false);
            setPendingStudentSignup(null);
          }}
          currentProfile={pendingStudentSignup || profile}
          onSave={async (data) => {
            if (pendingStudentSignup) {
              await handleRegister({ ...pendingStudentSignup, ...data });
              setPendingStudentSignup(null);
            } else {
              await handleSaveProfile(data);
            }
            setActiveTab('dashboard');
          }}
        />
      )}

      {/* Book Mentor Modal (Quick trigger - authenticated only) */}
      <BookMentorModal
        isOpen={!!profile && !!selectedMentorForBooking}
        mentor={selectedMentorForBooking}
        onClose={() => setSelectedMentorForBooking(null)}
        onConfirmBooking={handleConfirmBooking}
      />

      {/* Footer */}
      <footer className="relative z-10 bg-slate-900/90 border-t border-slate-800 py-8 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            CluedUp • Empowering Next-Gen College Students in Tech &amp; Careers
          </p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Built with empathy, plain language, and zero assumed knowledge. You belong in tech.
          </p>
        </div>
      </footer>
    </div>
  );
}
