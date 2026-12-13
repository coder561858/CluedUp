import React, { useState } from 'react';
import {
  X,
  LogIn,
  UserPlus,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Lock,
  Mail,
  User,
  AlertCircle,
  Zap,
  Briefcase,
  HeartHandshake,
  Lightbulb
} from 'lucide-react';
import GoogleSignInButton from './GoogleSignInButton.jsx';

export default function LoginModal({
  isOpen,
  onClose,
  demoUsers = [],
  googleAuthConfig = { enabled: false, clientId: '' },
  onLogin,
  onGoogleAuth,
  onRegister,
  onStartStudentSignup
}) {
  const [activeTab, setActiveTab] = useState('demo'); // 'demo' | 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register form fields
  const [regAccountType, setRegAccountType] = useState('student'); // 'student' | 'mentor'
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [googleMentorSetup, setGoogleMentorSetup] = useState(null);

  // Student-specific fields
  const [regDegree, setRegDegree] = useState('Computer Science (B.S.)');
  const [regSemester, setRegSemester] = useState('Semester 1 (Freshman / 1st Year)');

  // Mentor-specific fields
  const [mentorRoleTitle, setMentorRoleTitle] = useState('');
  const [mentorAlmaMater, setMentorAlmaMater] = useState('');
  const [mentorBio, setMentorBio] = useState('');
  const [mentorSpecialties, setMentorSpecialties] = useState([
    'Imposter Syndrome',
    'Resume Review'
  ]);
  const [mentorAvailableFor, setMentorAvailableFor] = useState([
    '15-min Coffee Chat',
    'Async Q&A'
  ]);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const degreeOptions = [
    'Computer Science (B.S.)',
    'Information Technology / Software Eng',
    'Data Science & Analytics',
    'Electrical / Computer Engineering',
    'Business / Finance / Economics',
    'Undecided / Exploring Majors'
  ];

  const semesterOptions = [
    'Semester 1 (Freshman / 1st Year)',
    'Semester 2 (Freshman / 1st Year)',
    'Semester 3 (Sophomore / 2nd Year)',
    'Semester 4 (Sophomore / 2nd Year)',
    'Junior (3rd Year)',
    'Senior (4th Year)'
  ];

  const mentorSpecialtyOptions = [
    'Imposter Syndrome',
    'Freshman Resume Building',
    'Breaking into Web Dev',
    'Talking to Professors',
    'Coding Interviews & DSA',
    'Scholarship Essays',
    'Balancing Work & College',
    'First React Project',
    'Cold Outreach / Networking'
  ];

  const mentorAvailabilityOptions = [
    '15-min Coffee Chat',
    'Resume Review',
    'Async Q&A',
    'Mock Technical Interview'
  ];

  const toggleSpecialty = (item) => {
    if (mentorSpecialties.includes(item)) {
      setMentorSpecialties(mentorSpecialties.filter(s => s !== item));
    } else {
      setMentorSpecialties([...mentorSpecialties, item]);
    }
  };

  const toggleAvailability = (item) => {
    if (mentorAvailableFor.includes(item)) {
      setMentorAvailableFor(mentorAvailableFor.filter(a => a !== item));
    } else {
      setMentorAvailableFor([...mentorAvailableFor, item]);
    }
  };

  const handleDemoLogin = async (userId) => {
    try {
      setLoading(true);
      setError('');
      await onLogin({ demoUserId: userId });
      onClose();
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    if (!onGoogleAuth) return;
    try {
      setLoading(true);
      setError('');
      const preferredAccountType = activeTab === 'register' && regAccountType === 'mentor'
        ? 'mentor'
        : 'student';
      const result = await onGoogleAuth(credential, preferredAccountType);
      if (result?.needsMentorDetails && result.googleUser) {
        setGoogleMentorSetup({
          setupToken: result.setupToken,
          email: result.googleUser.email,
          name: result.googleUser.name,
          avatarUrl: result.googleUser.avatarUrl || ''
        });
        setRegName(result.googleUser.name || '');
        setRegEmail(result.googleUser.email || '');
        setRegPassword('');
        setActiveTab('register');
        setRegAccountType('mentor');
        return;
      }
      if (!result?.needsStudentOnboarding) {
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleStandardLogin = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await onLogin({ email: email.trim(), password });
      onClose();
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials or use a demo account.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) {
      setError('Please provide your name and email.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      if (regAccountType === 'mentor') {
        if (!mentorRoleTitle.trim()) {
          setError('Please provide your current role/title (e.g. Software Engineer @ Stripe).');
          setLoading(false);
          return;
        }
        await onRegister({
          accountType: 'mentor',
          name: regName.trim(),
          email: regEmail.trim(),
          ...(googleMentorSetup?.setupToken
            ? { googleSetupToken: googleMentorSetup.setupToken }
            : { password: regPassword || 'password123' }),
          jobRole: mentorRoleTitle.trim(),
          almaMater: mentorAlmaMater.trim() || 'First-Gen College Graduate',
          bio: mentorBio.trim() || 'Proud first-generation graduate happy to mentor and share advice.',
          specialties: mentorSpecialties,
          availableFor: mentorAvailableFor
        });
        setGoogleMentorSetup(null);
        onClose();
      } else {
        const studentDraft = {
          accountType: 'student',
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword || 'password123',
          degree: regDegree,
          semester: regSemester
        };
        if (onStartStudentSignup) {
          await onStartStudentSignup(studentDraft);
        } else {
          await onRegister(studentDraft);
          onClose();
        }
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // Calm color badges
  const yearBadges = {
    'user-mentor-maya': { color: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 border-emerald-400 dark:border-emerald-700' }
  };

  const studentDemos = demoUsers.filter(u => u.role !== 'mentor');
  const mentorDemos = demoUsers.filter(u => u.role === 'mentor');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">

        {/* Modal Header */}
        <div className="bg-slate-900 dark:bg-slate-950 p-6 text-white relative border-b border-slate-800">
          <button
            onClick={() => {
              setGoogleMentorSetup(null);
              setError('');
              onClose();
            }}
            className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Log in to CluedUp
          </h2>
          <p className="text-slate-300 text-xs mt-1">
            Access your year-specific roadmaps, scholarships, and mentor chats.
          </p>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mt-4 pt-3 border-t border-slate-800">
            <button
              onClick={() => { setActiveTab('demo'); setError(''); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${activeTab === 'demo'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>Demo Profiles</span>
            </button>

            <button
              onClick={() => { setActiveTab('login'); setError(''); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${activeTab === 'login'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>

            <button
              onClick={() => { setActiveTab('register'); setError(''); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${activeTab === 'register'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[72vh] overflow-y-auto space-y-4 bg-white dark:bg-slate-900">

          {error && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: 1-Click Demo Profiles */}
          {activeTab === 'demo' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Explore the mentor experience with the verified mentor demo account below, or sign in with Google:
              </div>

              {studentDemos.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
                    Student Demo Accounts
                  </div>
                  {studentDemos.map((u) => {
                    const badge = yearBadges[u.id] || { color: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700' };
                    return (
                      <button
                        key={u.id}
                        type="button"
                        disabled={loading}
                        onClick={() => handleDemoLogin(u.id)}
                        className="w-full text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-600 dark:hover:border-emerald-500 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all flex items-center justify-between group shadow-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-900 dark:bg-slate-700 text-white font-bold flex items-center justify-center text-sm border border-slate-700 dark:border-slate-600">
                            {u.avatar || u.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{u.name}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                                {u.roleTag}
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {u.degree} • {u.email}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 group-hover:translate-x-0.5 transition-all">
                          <span>Log in</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {mentorDemos.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 px-1">
                    Verified Mentor Demo Account
                  </div>
                  {mentorDemos.map((u) => {
                    const badge = yearBadges[u.id] || { color: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 border-emerald-400 dark:border-emerald-700' };
                    return (
                      <button
                        key={u.id}
                        type="button"
                        disabled={loading}
                        onClick={() => handleDemoLogin(u.id)}
                        className="w-full text-left p-3.5 rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 hover:border-emerald-600 dark:hover:border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-all flex items-center justify-between group shadow-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-emerald-800 dark:bg-emerald-700 text-white font-bold flex items-center justify-center text-sm border border-emerald-700">
                            {u.avatar || u.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{u.name}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                                {u.roleTag}
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {u.jobRole || 'First-Gen Mentor'} • {u.email}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 group-hover:translate-x-0.5 transition-all">
                          <span>Log in</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Tip: Click <strong>Maya Patel (Verified Mentor)</strong> to test the mentor inbox, or sign in / create a student account with Google or Email.</span>
              </div>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Or sign in with Google
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              <GoogleSignInButton
                clientId={googleAuthConfig?.clientId}
                enabled={googleAuthConfig?.enabled}
                onCredential={handleGoogleCredential}
                onError={(msg) => setError(msg)}
                text="continue_with"
                disabled={loading}
              />
            </div>
          )}

          {/* TAB 2: Standard Email / Password Sign In */}
          {activeTab === 'login' && (
            <div className="space-y-4">
              <form onSubmit={handleStandardLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. alex@firstgen.edu"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password (demo: password123)"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                  </button>
                </div>
              </form>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Or continue with
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              <GoogleSignInButton
                clientId={googleAuthConfig?.clientId}
                enabled={googleAuthConfig?.enabled}
                onCredential={handleGoogleCredential}
                onError={(msg) => setError(msg)}
                text="signin_with"
                disabled={loading}
              />

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('register')}
                  className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
                >
                  Don't have an account? Create one in 30 seconds →
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Register New Account (Student OR Mentor) */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">

              {/* Account Type Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  I am joining as:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setRegAccountType('student'); setGoogleMentorSetup(null); }}
                    className={`p-3 rounded-xl border text-left transition-all ${regAccountType === 'student'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 ring-1 ring-emerald-500 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-xs font-bold">College Student</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      Get year-specific roadmaps & scholarships
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegAccountType('mentor')}
                    className={`p-3 rounded-xl border text-left transition-all ${regAccountType === 'mentor'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 ring-1 ring-emerald-500 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <HeartHandshake className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-xs font-bold">First-Gen Mentor</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      Guide first-gen students & review resumes
                    </p>
                  </button>
                </div>
              </div>

              {googleMentorSetup && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">
                      Google verified: <strong>{googleMentorSetup.email}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGoogleMentorSetup(null);
                      setRegEmail('');
                    }}
                    className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline shrink-0"
                  >
                    Change
                  </button>
                </div>
              )}

              {/* Common Credentials */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder={regAccountType === 'student' ? 'e.g. Jordan Taylor' : 'e.g. Elena Rostova'}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      readOnly={!!googleMentorSetup}
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder={regAccountType === 'student' ? 'e.g. jordan@college.edu' : 'e.g. elena@company.com'}
                      className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 ${googleMentorSetup ? 'opacity-75 cursor-not-allowed' : ''}`}
                    />
                  </div>
                </div>

                {!googleMentorSetup && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Create a password"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* STUDENT FIELDS */}
              {regAccountType === 'student' && (
                <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Current College Year / Semester
                    </label>
                    <select
                      value={regSemester}
                      onChange={(e) => setRegSemester(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                    >
                      {semesterOptions.map((s) => (
                        <option key={s} value={s} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Degree / Major
                    </label>
                    <select
                      value={regDegree}
                      onChange={(e) => setRegDegree(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                    >
                      {degreeOptions.map((d) => (
                        <option key={d} value={d} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Next step: Choose your goals, coding level, and hurdles — your account is created only after you finish setup.</span>
                  </div>
                </div>
              )}

              {/* MENTOR FIELDS */}
              {regAccountType === 'mentor' && (
                <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Current Role & Organization *
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={mentorRoleTitle}
                        onChange={(e) => setMentorRoleTitle(e.target.value)}
                        placeholder="e.g. Software Engineer @ Stripe or Senior CS Student"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Alma Mater / University Background
                    </label>
                    <div className="relative">
                      <GraduationCap className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={mentorAlmaMater}
                        onChange={(e) => setMentorAlmaMater(e.target.value)}
                        placeholder="e.g. UC Berkeley '23 (First-Gen Alum)"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      Topics You Can Mentor On (Select all that apply)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {mentorSpecialtyOptions.map((spec) => {
                        const isSelected = mentorSpecialties.includes(spec);
                        return (
                          <button
                            key={spec}
                            type="button"
                            onClick={() => toggleSpecialty(spec)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${isSelected
                              ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                              }`}
                          >
                            {isSelected ? '✓ ' : '+ '}{spec}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                      Available For
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {mentorAvailabilityOptions.map((avail) => {
                        const isSelected = mentorAvailableFor.includes(avail);
                        return (
                          <button
                            key={avail}
                            type="button"
                            onClick={() => toggleAvailability(avail)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${isSelected
                              ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                              }`}
                          >
                            {isSelected ? '✓ ' : '+ '}{avail}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Short Bio / Story for First-Gen Students
                    </label>
                    <textarea
                      rows={2}
                      value={mentorBio}
                      onChange={(e) => setMentorBio(e.target.value)}
                      placeholder="e.g. First in my family to study CS. Happy to chat about imposter syndrome and overcoming failed midterms."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {loading
                      ? (regAccountType === 'mentor' ? 'Creating Account...' : 'Checking Details...')
                      : regAccountType === 'mentor'
                        ? 'Create Mentor Account & Join Directory'
                        : 'Continue to Goals & Setup'}
                  </span>
                </button>
              </div>

              {!googleMentorSetup && (
                <>
                  <div className="relative flex items-center py-0.5">
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                    <span className="shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Or continue with
                    </span>
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                  </div>

                  <GoogleSignInButton
                    clientId={googleAuthConfig?.clientId}
                    enabled={googleAuthConfig?.enabled}
                    onCredential={handleGoogleCredential}
                    onError={(msg) => setError(msg)}
                    text="signup_with"
                    disabled={loading}
                  />
                </>
              )}
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
