import React, { useRef, useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import SplitText from '@/components/SplitText';
import Particles from '@/components/Particles';
import FadeContent from '@/components/FadeContent';
import BorderGlow from '@/components/BorderGlow';
import { getIstGreeting } from '@/lib/utils';
import {
  Compass, ArrowRight, ShieldCheck,
  Award, Users, Clock, ExternalLink, ChevronRight,
  Flame, Zap, LogIn,
  BookOpen, Star, MessageSquare,
  Target, CheckCircle2, ListChecks,
  Send, Reply, Calendar,
  RefreshCw, Loader2, GraduationCap, Code2, Briefcase, Lightbulb
} from 'lucide-react';

gsap.registerPlugin(useGSAP);

// Calm, grounded colors across all 4 years - strictly NO purple or pink!
const YEAR_COLORS = {
  1: {
    bg: 'from-emerald-800 via-teal-900 to-slate-950 dark:from-emerald-950 dark:via-teal-950 dark:to-slate-950',
    light: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-800 dark:text-emerald-300',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800',
    border: 'border-emerald-200 dark:border-emerald-800/60',
    accent: 'bg-emerald-700 dark:bg-emerald-600'
  },
  2: {
    bg: 'from-blue-800 via-slate-900 to-slate-950 dark:from-blue-950 dark:via-slate-900 dark:to-slate-950',
    light: 'bg-blue-50 dark:bg-blue-950/40',
    text: 'text-blue-800 dark:text-blue-300',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200 border border-blue-200 dark:border-blue-800',
    border: 'border-blue-200 dark:border-blue-800/60',
    accent: 'bg-blue-700 dark:bg-blue-600'
  },
  3: { // Steel teal
    bg: 'from-teal-800 via-slate-900 to-slate-950 dark:from-teal-950 dark:via-slate-900 dark:to-slate-950',
    light: 'bg-teal-50 dark:bg-teal-950/40',
    text: 'text-teal-800 dark:text-teal-300',
    badge: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200 border border-teal-200 dark:border-teal-800',
    border: 'border-teal-200 dark:border-teal-800/60',
    accent: 'bg-teal-700 dark:bg-teal-600'
  },
  4: {
    bg: 'from-amber-800 via-stone-900 to-slate-950 dark:from-amber-950 dark:via-stone-900 dark:to-slate-950',
    light: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-800 dark:text-amber-300',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200 border border-amber-200 dark:border-amber-800',
    border: 'border-amber-200 dark:border-amber-800/60',
    accent: 'bg-amber-700 dark:bg-amber-600'
  },
};

const YEAR_LABELS = { 1: '1st Year (Freshman)', 2: '2nd Year (Sophomore)', 3: '3rd Year (Junior)', 4: '4th Year (Senior)' };
const YEAR_PARTICLE_COLORS = {
  1: ['#34d399', '#2dd4bf', '#a7f3d0', '#ffffff'],
  2: ['#60a5fa', '#38bdf8', '#93c5fd', '#ffffff'],
  3: ['#2dd4bf', '#34d399', '#5eead4', '#ffffff'],
  4: ['#fbbf24', '#f59e0b', '#fde68a', '#ffffff'],
};
const YEAR_GLOW_SETTINGS = {
  1: { colors: ['#10b981', '#14b8a6', '#38bdf8'], glowColor: '160 84 45' },
  2: { colors: ['#3b82f6', '#0ea5e9', '#14b8a6'], glowColor: '217 88 55' },
  3: { colors: ['#14b8a6', '#10b981', '#38bdf8'], glowColor: '173 80 42' },
  4: { colors: ['#f59e0b', '#fbbf24', '#10b981'], glowColor: '38 92 50' },
};

export default function DashboardView({
  profile,
  recommendations,
  studentYear = 1,
  questions = [],
  theme = 'dark',
  onNavigateTab,
  onOpenQuickFinder,
  onOpenOnboarding,
  onOpenLogin,
  onToggleTask,
  onRegenerateGoalPlan,
  onReplyToSession,
  onBookMentor
}) {
  const containerRef = useRef(null);
  const taskCountRef = useRef(null);
  const [selectedGoalIdx, setSelectedGoalIdx] = useState(0);
  const [regeneratingGoal, setRegeneratingGoal] = useState(null);
  const [regenError, setRegenError] = useState('');
  const [istGreeting, setIstGreeting] = useState(() => getIstGreeting());

  useEffect(() => {
    const updateGreeting = () => setIstGreeting(getIstGreeting());
    updateGreeting();
    const timer = setInterval(updateGreeting, 60000);
    return () => clearInterval(timer);
  }, []);
  const [openReplySessionId, setOpenReplySessionId] = useState(null);
  const [sessionReplyDrafts, setSessionReplyDrafts] = useState({});
  const [sendingReplySessionId, setSendingReplySessionId] = useState(null);
  const [sessionReplyError, setSessionReplyError] = useState('');

  const col = YEAR_COLORS[studentYear] || YEAR_COLORS[1];
  const glowSpec = YEAR_GLOW_SETTINGS[studentYear] || YEAR_GLOW_SETTINGS[1];
  const cardBg = '#0a0a0a';
  const semesterFocus = recommendations?.semesterFocus;
  const goalActionPlans = recommendations?.goalActionPlans || [];
  const recommendedSkills = recommendations?.recommendedSkills || [];
  const topOpps = recommendations?.topOpportunities || [];
  const topMentors = recommendations?.topMentors || [];
  const recRoadmap = recommendations?.recommendedRoadmap;
  const completedTasks = profile?.completedTasks || [];
  const firstName = profile?.name ? profile.name.split(' ')[0] : 'Student';
  const viewKey = `${profile?.id || 'guest'}-${profile?.role || 'none'}-${studentYear}`;
  const safeGoalIdx = selectedGoalIdx < goalActionPlans.length ? selectedGoalIdx : 0;
  const activeGoalPlan = goalActionPlans[safeGoalIdx] || null;

  useEffect(() => {
    setSelectedGoalIdx(0);
    setRegenError('');
  }, [viewKey, goalActionPlans.length]);

  const handleRegenerateClick = async (goalText) => {
    if (!onRegenerateGoalPlan || regeneratingGoal) return;
    setRegenError('');
    setRegeneratingGoal(goalText);
    try {
      await onRegenerateGoalPlan(goalText);
    } catch (err) {
      setRegenError(err.message || 'Could not regenerate plan.');
    } finally {
      setRegeneratingGoal(null);
    }
  };

  useGSAP(
    () => {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

      const hero = containerRef.current?.querySelector('.dash-hero');
      const cards = containerRef.current?.querySelectorAll('.dash-stagger');

      if (hero) {
        gsap.from(hero, {
          y: 16,
          opacity: 0,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      }

      if (cards && cards.length > 0) {
        gsap.from(cards, {
          y: 18,
          opacity: 0,
          duration: 0.45,
          stagger: 0.055,
          delay: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        });
      }

      if (taskCountRef.current && completedTasks.length > 0) {
        const counter = { val: 0 };
        gsap.to(counter, {
          val: completedTasks.length,
          duration: 0.85,
          delay: 0.2,
          ease: 'power2.out',
          onUpdate: () => {
            if (taskCountRef.current) {
              taskCountRef.current.textContent = Math.round(counter.val);
            }
          }
        });
      }
    },
    { scope: containerRef, dependencies: [viewKey, completedTasks.length], revertOnUpdate: true }
  );

  // ══════════════════════════════════════════════════════════════
  // LOGGED-OUT VIEW: Clean, human landing page
  // ══════════════════════════════════════════════════════════════
  if (!profile) {
    return (
      <div ref={containerRef} className="space-y-8">
        {/* Hero Banner */}
        <BorderGlow
          className="dash-hero"
          animated={true}
          backgroundColor="#0a0a0a"
          borderRadius={16}
          glowRadius={36}
          glowIntensity={1.1}
          edgeSensitivity={18}
          colors={['#10b981', '#14b8a6', '#38bdf8']}
          glowColor="160 84 45"
        >
          <div className="relative overflow-hidden text-white p-8 sm:p-10">
            <div className="pointer-events-none absolute inset-0">
              <Particles
                particleColors={['#10b981', '#14b8a6', '#38bdf8', '#e2e8f0']}
                particleCount={130}
                particleSpread={10}
                speed={0.35}
                particleBaseSize={85}
                moveParticlesOnHover={true}
                particleHoverFactor={1}
                hoverEffect="parallax"
                alphaParticles={true}
                connections={true}
                connectionDistance={95}
                glow={0.5}
                twinkle={0.35}
                opacity={0.6}
              />
            </div>
            <div className="relative z-10 max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-emerald-400 text-xs font-semibold border border-slate-700">
                <Compass className="w-3.5 h-3.5" />
                <span>Built for the Next-Gen College students</span>
              </div>

              <SplitText
                text="College & Career Guidance with Zero Assumed Knowledge."
                tag="h1"
                className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-white"
                textAlign="left"
                splitType="words"
                effect="blur"
                hoverEffect="lift"
                trigger="load"
                delay={55}
                duration={0.75}
              />

              <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
                Not sure how to kickstart your college journey? We bridge the guidance gap with personalized roadmaps, scholarship opportunities, simplified career insights, and mentors who have been in your shoes.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Log In or Pick Your Year</span>
                </button>

                <button
                  onClick={() => (onOpenQuickFinder ? onOpenQuickFinder() : onNavigateTab('glossary'))}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  <span>Quick Word Finder</span>
                </button>
              </div>
            </div>
          </div>
        </BorderGlow>

        {/* 1-Click Year Selection Cards */}
        <div className="space-y-3">
          <div>
            <SplitText
              text="Pick Your College Year"
              tag="h2"
              className="text-lg font-bold text-slate-900 dark:text-white"
              textAlign="left"
              splitType="words"
              effect="fade"
              trigger="view"
              delay={45}
              duration={0.5}
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Each year has its own roadmap, skills, and opportunities — select your stage to begin:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { year: 1, Icon: Compass, focus: 'Foundations & Setup', desc: 'Build 1 real project, learn Git with zero fear, master office hours.', color: 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300' },
              { year: 2, Icon: Code2, focus: 'Full-Stack & Projects', desc: 'Build full-stack CRUD apps (React + Node), 1st open source PR, apply early.', color: 'border-blue-200 dark:border-blue-800/60 bg-blue-50/50 dark:bg-blue-950/20 text-blue-800 dark:text-blue-300' },
              { year: 3, Icon: Briefcase, focus: 'SWE Internships & Mocks', desc: 'Master technical interview patterns, capstone projects, alumni referrals.', color: 'border-teal-200 dark:border-teal-800/60 bg-teal-50/50 dark:bg-teal-950/20 text-teal-800 dark:text-teal-300' },
              { year: 4, Icon: GraduationCap, focus: 'New Grad & Career Launch', desc: '30-company target list, evaluate full-time offers, mentor younger students.', color: 'border-amber-200 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300' },
            ].map((item) => {
              const YearIcon = item.Icon;
              return (
                <div
                  key={item.year}
                  className={`dash-stagger p-4 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between ${item.color} shadow-xs`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <YearIcon className="w-5 h-5" />
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-current shadow-xs">
                        Year {item.year}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.focus}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <button
                    onClick={() => onOpenLogin && onOpenLogin()}
                    className="mt-3 w-full py-2 px-3 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-emerald-700 dark:hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Start Year {item.year} Roadmap</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3 Core Pillars */}
        <FadeContent
          className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2"
          blur={6}
          duration={0.65}
          stagger={0.1}
          trigger="scroll"
          threshold={0.12}
        >
          <BorderGlow
            backgroundColor={cardBg}
            borderRadius={12}
            glowRadius={28}
            edgeSensitivity={18}
            colors={['#10b981', '#14b8a6', '#34d399']}
            glowColor="160 84 45"
            className="transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="p-5 space-y-1.5 h-full">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-800">
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">4-Year College Roadmaps</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Step-by-step milestones broken down semester by semester. Exactly what to focus on and what to safely ignore.
              </p>
            </div>
          </BorderGlow>

          <BorderGlow
            backgroundColor={cardBg}
            borderRadius={12}
            glowRadius={28}
            edgeSensitivity={18}
            colors={['#3b82f6', '#0ea5e9', '#14b8a6']}
            glowColor="217 88 55"
            className="transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="p-5 space-y-1.5 h-full">
              <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold border border-blue-200 dark:border-blue-800">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">English Dictionary</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Confusing terms ("Pull Request", "LeetCode", "Office Hours", "Stipend") translated into clear everyday language.
              </p>
            </div>
          </BorderGlow>

          <BorderGlow
            backgroundColor={cardBg}
            borderRadius={12}
            glowRadius={28}
            edgeSensitivity={18}
            colors={['#14b8a6', '#10b981', '#38bdf8']}
            glowColor="173 80 42"
            className="transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="p-5 space-y-1.5 h-full">
              <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold border border-teal-200 dark:border-teal-800">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">First-Gen Mentors</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Connect with verified seniors and alumni who didn't have industry connections either.
              </p>
            </div>
          </BorderGlow>
        </FadeContent>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // MENTOR DASHBOARD VIEW
  // ══════════════════════════════════════════════════════════════
  if (profile?.role === 'mentor') {
    const booked = profile.bookedSessions || [];
    const unansweredQuestions = questions.filter(q => !q.answers || q.answers.length === 0);
    return (
      <div ref={containerRef} className="space-y-6">
        {/* Mentor Welcome Banner */}
        <BorderGlow
          className="dash-hero"
          animated={true}
          backgroundColor="#0a0a0a"
          borderRadius={16}
          glowRadius={34}
          glowIntensity={1.1}
          edgeSensitivity={18}
          colors={['#10b981', '#14b8a6', '#38bdf8']}
          glowColor="160 84 45"
        >
          <div className="relative overflow-hidden text-white p-7">
            <div className="pointer-events-none absolute inset-0">
              <Particles
                particleColors={['#10b981', '#34d399', '#2dd4bf', '#e2e8f0']}
                particleCount={110}
                particleSpread={10}
                speed={0.35}
                particleBaseSize={80}
                moveParticlesOnHover={true}
                particleHoverFactor={1}
                hoverEffect="parallax"
                alphaParticles={true}
                connections={true}
                connectionDistance={95}
                glow={0.5}
                twinkle={0.35}
                opacity={0.55}
              />
            </div>
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-semibold mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified First-Gen Mentor</span>
              </div>
              <div className="block">
                <SplitText
                  text={`${istGreeting}, ${profile.name}!`}
                  tag="h1"
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
                  textAlign="left"
                  splitType="chars"
                  effect="rise"
                  hoverEffect="wave"
                  trigger="load"
                  delay={35}
                  duration={0.65}
                />
              </div>
              <p className="text-slate-300 text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed">
                Thank you for mentoring first-generation college students. Your practical advice helps students who have no family in tech feel supported and confident.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => onNavigateTab('community')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>
                    Answer Student Questions{unansweredQuestions.length > 0 ? ` (${unansweredQuestions.length} waiting)` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => document.getElementById('mentor-sessions')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <span>Upcoming Student Chats ({booked.length})</span>
                </button>
              </div>
            </div>
          </div>
        </BorderGlow>

        <FadeContent
          key={`mentor-body-${viewKey}`}
          blur={5}
          duration={0.65}
          stagger={0.1}
          trigger="mount"
          delay={0.12}
          className="space-y-6"
        >
          {/* Recent Questions from Students Preview */}
          {questions.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Recent Questions From Students</span>
                </h2>
                <button
                  onClick={() => onNavigateTab('community')}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                >
                  <span>Open Student Q&amp;A Inbox</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {questions.slice(0, 2).map((q) => {
                  const needsAnswer = !q.answers || q.answers.length === 0;
                  return (
                    <div key={q.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col justify-between gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/60">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            {q.category}
                          </span>
                          {needsAnswer ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                              Needs Answer
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400">{q.answers.length} answer{q.answers.length === 1 ? '' : 's'}</span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">{q.question}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Asked by {q.askedBy}</p>
                      </div>
                      <button
                        onClick={() => onNavigateTab('community')}
                        className="self-start text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                      >
                        <span>{needsAnswer ? 'Write Mentor Answer' : 'View & Reply'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mentor Profile Overview & Student Sessions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Your Public Mentor Profile
              </h2>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">Current Role</span>
                  <p className="text-slate-800 dark:text-slate-200 font-medium mt-0.5">{profile.jobRole || profile.roleTitle || 'Mentor'}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">Alma Mater</span>
                  <p className="text-slate-800 dark:text-slate-200 font-medium mt-0.5">{profile.almaMater || 'College Graduate'}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">Mentoring Topics</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(profile.specialties || ['General Mentorship']).map((s, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">Available For</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(profile.availableFor || ['15-min Coffee Chat']).map((a, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-medium">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
                {profile.bio && (
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase tracking-wider text-[10px]">Bio</span>
                    <p className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{profile.bio}</p>
                  </div>
                )}
              </div>
            </div>

            <div id="mentor-sessions" className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Upcoming Student Chat Requests
                </h2>
                {booked.length > 0 && (
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {booked.filter(b => !b.mentorReply).length} waiting reply
                  </span>
                )}
              </div>
              {booked.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-2">
                    <Clock className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No scheduled chats yet</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                    When first-gen students request a session with you, their requests will appear right here so you can answer them directly.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {booked.map((b) => {
                    const isAnswered = !!b.mentorReply || b.status === 'Answered';
                    const isComposing = openReplySessionId === b.id;
                    const draft = sessionReplyDrafts[b.id] ?? '';
                    return (
                      <div key={b.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-2.5 transition-all duration-200 hover:border-emerald-500/60">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {b.type}{b.studentName ? ` • ${b.studentName}` : ''}
                          </span>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${isAnswered
                            ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800'
                            : 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800'
                            }`}>
                            {isAnswered ? 'Answered' : (b.status || 'Confirmed')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{b.topic}</p>
                        <div className="text-[10px] text-slate-400 flex items-center flex-wrap gap-2">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {b.date}</span>
                          {b.studentEmail && <span>• {b.studentEmail}</span>}
                        </div>

                        {b.mentorReply && !isComposing && (
                          <div className="p-3 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                              <span className="flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Your Reply to Student
                              </span>
                              {b.repliedAt && <span className="font-normal text-slate-500 dark:text-slate-400">{b.repliedAt}</span>}
                            </div>
                            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                              {b.mentorReply}
                            </p>
                          </div>
                        )}

                        {isComposing ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              if (!draft.trim() || !onReplyToSession) return;
                              setSessionReplyError('');
                              setSendingReplySessionId(b.id);
                              try {
                                await onReplyToSession(b.id, draft.trim());
                                setOpenReplySessionId(null);
                              } catch (err) {
                                setSessionReplyError(err.message || 'Could not send answer.');
                              } finally {
                                setSendingReplySessionId(null);
                              }
                            }}
                            className="space-y-2 pt-1"
                          >
                            {sessionReplyError && (
                              <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">{sessionReplyError}</p>
                            )}
                            <textarea
                              rows={3}
                              required
                              value={draft}
                              onChange={(e) => setSessionReplyDrafts(prev => ({ ...prev, [b.id]: e.target.value }))}
                              placeholder={`Write your advice or meeting notes for ${b.studentName || 'this student'}...`}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => { setOpenReplySessionId(null); setSessionReplyError(''); }}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={sendingReplySessionId === b.id || !draft.trim()}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
                              >
                                <Send className="w-3 h-3" />
                                <span>{sendingReplySessionId === b.id ? 'Sending...' : 'Send Answer to Student'}</span>
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setSessionReplyError('');
                                setSessionReplyDrafts(prev => ({
                                  ...prev,
                                  [b.id]: prev[b.id] ?? b.mentorReply ?? ''
                                }));
                                setOpenReplySessionId(b.id);
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                            >
                              <Reply className="w-3.5 h-3.5" />
                              <span>{b.mentorReply ? 'Edit Your Reply' : 'Answer Request'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </FadeContent>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // LOGGED-IN VIEW: Clean, year-specific dashboard for students
  // ══════════════════════════════════════════════════════════════
  return (
    <div ref={containerRef} className="space-y-7">

      {/* ── 1. WELCOME HERO CARD ── */}
      <BorderGlow
        className="dash-hero"
        animated={true}
        backgroundColor="#0a0a0a"
        borderRadius={16}
        glowRadius={36}
        glowIntensity={1.1}
        edgeSensitivity={18}
        colors={glowSpec.colors}
        glowColor={glowSpec.glowColor}
      >
        <div className={`relative overflow-hidden bg-gradient-to-br ${col.bg} text-white p-6 sm:p-8`}>
          <div className="pointer-events-none absolute inset-0">
            <Particles
              particleColors={YEAR_PARTICLE_COLORS[studentYear] || YEAR_PARTICLE_COLORS[1]}
              particleCount={115}
              particleSpread={10}
              speed={0.35}
              particleBaseSize={80}
              moveParticlesOnHover={true}
              particleHoverFactor={1}
              hoverEffect="parallax"
              alphaParticles={true}
              connections={true}
              connectionDistance={95}
              glow={0.5}
              twinkle={0.35}
              opacity={0.55}
            />
          </div>
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold border border-white/15">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{YEAR_LABELS[studentYear]}</span>
              <span className="opacity-60">•</span>
              <span>{profile?.degree || 'Computer Science'}</span>
            </div>

            <div className="block">
              <SplitText
                text={`${istGreeting}, ${firstName}.`}
                tag="h1"
                className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-white"
                textAlign="left"
                splitType="chars"
                effect="rise"
                hoverEffect="wave"
                trigger="load"
                delay={35}
                duration={0.65}
              />
            </div>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl">
                {recommendations?.encouragementNote ||
                  `Here's what matters most this semester — ignore the rest.`}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigateTab('roadmaps')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs sm:text-sm shadow-sm hover:bg-slate-100 transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>Resume Year {studentYear} Roadmap</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={onOpenOnboarding}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm border border-white/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>Edit Year &amp; Goals</span>
                </button>

                <span className="text-xs text-slate-300 ml-2 hidden sm:inline">
                  ✓ <strong ref={taskCountRef}>{completedTasks.length}</strong> tasks completed
                </span>
              </div>
            </div>
          </div>
      </BorderGlow>

      {/* ── 2. YOUR FOCUS & SANITY SHIELD (2-Col Grid) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Primary Semester Goal (7 cols) */}
        <BorderGlow
          className="dash-stagger lg:col-span-7"
          backgroundColor={cardBg}
          borderRadius={16}
          glowRadius={30}
          edgeSensitivity={18}
          colors={glowSpec.colors}
          glowColor={glowSpec.glowColor}
        >
          <div className="p-6 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${col.text} ${col.badge} px-2.5 py-1 rounded-full`}>
                  <Compass className="w-3.5 h-3.5" />
                  <span>Your Focus for Year {studentYear}</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenOnboarding}
                  className={`text-[11px] font-bold ${col.text} hover:underline`}
                >
                  Change Goals
                </button>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                {semesterFocus?.primaryGoal || 'Build Solid Foundations'}
              </h2>

              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {semesterFocus?.whyThisMatters}
              </p>

              {(semesterFocus?.selectedGoals || profile?.goals || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(semesterFocus?.selectedGoals || profile?.goals || []).map((g, i) => (
                    <span
                      key={i}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${col.light} ${col.border} ${col.text}`}
                    >
                      ✓ {g}
                    </span>
                  ))}
                </div>
              )}

              {/* Immediate Next Action Banner */}
              <div className={`mt-4 p-3.5 rounded-xl ${col.light} border ${col.border} flex items-start gap-3`}>
                <div className={`w-7 h-7 rounded-lg ${col.accent} text-white flex items-center justify-center shrink-0 mt-0.5`}>
                  <Zap className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-[10px] font-bold uppercase tracking-wider ${col.text}`}>
                    Immediate Next Action
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {semesterFocus?.immediateNextAction}
                  </div>
                </div>
                <button
                  onClick={() => onNavigateTab(semesterFocus?.immediateNextActionTab || 'roadmaps')}
                  className={`shrink-0 text-xs font-bold ${col.text} hover:underline flex items-center gap-0.5 self-center`}
                >
                  <span>Start</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Target: {profile?.targetCareer || 'Software Engineering'}</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {recRoadmap?.title || `Year ${studentYear} Roadmap`}
              </span>
            </div>
          </div>
        </BorderGlow>

        {/* Sanity Shield: What to IGNORE (5 cols) */}
        <div className="dash-stagger lg:col-span-5 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-md">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 mb-2">
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Sanity Shield (Year {studentYear})</span>
            </div>

            <h3 className="text-sm font-bold text-amber-950 dark:text-amber-200">
              What to Safely IGNORE Right Now:
            </h3>

            <p className="text-[11px] text-amber-800/80 dark:text-amber-400/80 mt-1 mb-3">
              First-gen students often burn out trying to do everything at once. Give yourself permission to skip these:
            </p>

            <ul className="space-y-2">
              {(semesterFocus?.whatToIgnore || []).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200 leading-snug">
                  <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0">✕</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 pt-3 border-t border-amber-200/60 dark:border-amber-900/40 text-[11px] text-amber-800 dark:text-amber-400 flex items-start gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span><strong>Senior Advice:</strong> Staying focused on your year's true milestones beats shallow busywork.</span>
          </div>
        </div>
      </div>

      {/* ── 2B. GOAL-BY-GOAL ORDERED STEPS (What to do 1st -> 2nd -> 3rd -> 4th) ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-lg ${col.accent} text-white flex items-center justify-center shrink-0`}>
                <ListChecks className="w-4 h-4" />
              </div>
              <SplitText
                text="Your Step-by-Step Plan to Achieve Your Goals"
                tag="h2"
                className="text-base sm:text-lg font-bold text-slate-900 dark:text-white"
                textAlign="left"
                splitType="words"
                effect="fade"
                trigger="view"
                delay={35}
                duration={0.45}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Exact order of what to do <strong>1st → 2nd → 3rd → 4th</strong> based on the goals you selected in Year Settings.
            </p>
          </div>

          <button
            onClick={onOpenOnboarding}
            className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${col.light} ${col.border} ${col.text} hover:opacity-90`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Edit Goals in Year Settings</span>
          </button>
        </div>

        {goalActionPlans.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-center space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              You haven&apos;t picked any goals in Year Settings yet.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Open Year Settings to choose your goals (like building your first project, finding scholarships, or landing an internship) and we&apos;ll map out what to do 1st, 2nd, and 3rd.
            </p>
            <button
              onClick={onOpenOnboarding}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Select My Goals Now</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Goal selector pills */}
            <div className="flex flex-wrap gap-2">
              {goalActionPlans.map((plan, idx) => {
                const isActive = idx === safeGoalIdx;
                return (
                  <button
                    key={plan.goal}
                    type="button"
                    onClick={() => setSelectedGoalIdx(idx)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border text-left transition-all flex items-center gap-2 ${isActive
                      ? `${col.accent} text-white border-transparent shadow-sm`
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500/60'
                      }`}
                  >
                    <span className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}>
                      {idx + 1}
                    </span>
                    <span className="line-clamp-1">{plan.goal}</span>
                  </button>
                );
              })}
            </div>

            {activeGoalPlan && (
              <div className="space-y-3">
                <div className={`px-4 py-2.5 rounded-xl ${col.light} border ${col.border} flex flex-wrap items-center justify-between gap-2 text-xs`}>
                  <div className="flex items-center flex-wrap gap-2">
                    <span className={`font-semibold ${col.text} inline-flex items-center gap-1.5`}>
                      <Target className="w-3.5 h-3.5 shrink-0" />
                      <span>{activeGoalPlan.summary}</span>
                    </span>
                    {activeGoalPlan.isAiGenerated && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white">
                        <span>Custom Roadmap</span>
                      </span>
                    )}
                    {activeGoalPlan.isCustom && !activeGoalPlan.isAiGenerated && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        Custom Goal Fallback
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    {activeGoalPlan.isCustom && onRegenerateGoalPlan && (
                      <button
                        type="button"
                        disabled={regeneratingGoal === activeGoalPlan.goal}
                        onClick={() => handleRegenerateClick(activeGoalPlan.goal)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors disabled:opacity-60"
                      >
                        {regeneratingGoal === activeGoalPlan.goal ? (
                          <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />
                        ) : (
                          <RefreshCw className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        )}
                        <span>
                          {regeneratingGoal === activeGoalPlan.goal
                            ? 'Generating...'
                            : activeGoalPlan.isAiGenerated
                              ? 'Regenerate with AI'
                              : 'Generate AI Roadmap'}
                        </span>
                      </button>
                    )}
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      Follow Steps 1 → {activeGoalPlan.steps.length} in order
                    </span>
                  </div>
                </div>

                {regenError && (
                  <div className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                    {regenError}
                  </div>
                )}

                <FadeContent
                  key={`goal-steps-${viewKey}-${safeGoalIdx}-${activeGoalPlan.goal}`}
                  className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
                  blur={4}
                  duration={0.45}
                  stagger={0.07}
                  trigger="mount"
                >
                  {activeGoalPlan.steps.map((step) => {
                    const isDone = !!(step.linkedTaskId && completedTasks.includes(step.linkedTaskId));
                    return (
                      <div
                        key={step.stepNumber}
                        className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${isDone
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 hover:border-emerald-500/60'
                          }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${isDone
                                  ? 'bg-emerald-600 text-white'
                                  : `${col.accent} text-white`
                                  }`}
                              >
                                {isDone ? <CheckCircle2 className="w-4 h-4" /> : step.stepNumber}
                              </span>
                              <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md ${col.badge}`}>
                                {step.phase}
                              </span>
                            </div>

                            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{step.timeEstimate}</span>
                            </span>
                          </div>

                          <h3 className={`text-sm font-bold leading-snug ${isDone ? 'text-emerald-900 dark:text-emerald-200 line-through opacity-85' : 'text-slate-900 dark:text-white'
                            }`}>
                            {step.title}
                          </h3>

                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {step.detail}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-2 text-xs">
                          {step.linkedTaskId && onToggleTask ? (
                            <button
                              type="button"
                              onClick={() => onToggleTask(step.linkedTaskId)}
                              className={`inline-flex items-center gap-1.5 font-bold px-2.5 py-1 rounded-lg border transition-colors ${isDone
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                                }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isDone ? 'Done' : 'Mark Done'}</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                              Step {step.stepNumber} of {activeGoalPlan.steps.length}
                            </span>
                          )}

                          {step.actionTab && (
                            <button
                              type="button"
                              onClick={() => onNavigateTab(step.actionTab)}
                              className={`inline-flex items-center gap-1 font-bold ${col.text} hover:underline`}
                            >
                              <span>{step.actionLabel || 'Open'}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </FadeContent>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── 2C. YOUR MENTOR CHAT REQUESTS & REPLIES ── */}
      {(profile?.bookedSessions || []).length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Your Mentor Requests &amp; Replies</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Track sessions you sent to verified mentors and read their direct answers right here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('mentors')}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>Request Another Mentor</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {profile.bookedSessions.map((s) => {
              const hasReply = !!s.mentorReply;
              return (
                <div
                  key={s.id}
                  className={`p-4 rounded-xl border space-y-2.5 transition-all ${hasReply
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                    }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {s.mentorName || 'Verified Mentor'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>{s.type} • {s.date}</span>
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${hasReply
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}>
                      {hasReply ? 'Answered by Mentor' : (s.status || 'Confirmed')}
                    </span>
                  </div>

                  <div className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900/70 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-800">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">Your question: </span>
                    {s.topic}
                  </div>

                  {hasReply ? (
                    <div className="p-3 rounded-lg bg-emerald-100/70 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-bold text-emerald-900 dark:text-emerald-300">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {s.repliedBy || s.mentorName} replied:
                        </span>
                        {s.repliedAt && <span className="font-normal text-emerald-800/80 dark:text-emerald-400/80">{s.repliedAt}</span>}
                      </div>
                      <p className="text-xs text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                        {s.mentorReply}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                      Waiting for {s.mentorName || 'your mentor'}&apos;s reply — their answer will appear here once they respond.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── 3. TOP 3 SKILLS FOR THIS YEAR ── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className={`w-4 h-4 ${col.text}`} />
            <SplitText
              text={`Top High-Leverage Skills for ${YEAR_LABELS[studentYear]}`}
              tag="h2"
              className="text-base font-bold text-slate-900 dark:text-white"
              textAlign="left"
              splitType="words"
              effect="fade"
              trigger="view"
              delay={40}
              duration={0.5}
            />
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Total investment: ~5–6 hours/week
          </span>
        </div>

        <FadeContent
          key={`skills-${viewKey}`}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
          effect="focus"
          duration={0.65}
          stagger={0.08}
          trigger="scroll"
          threshold={0.1}
        >
          {recommendedSkills.map((skill, idx) => (
            <BorderGlow
              key={idx}
              backgroundColor={cardBg}
              borderRadius={16}
              glowRadius={28}
              edgeSensitivity={18}
              colors={glowSpec.colors}
              glowColor={glowSpec.glowColor}
              className="transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="p-5 flex flex-col justify-between h-full">
                <div>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${col.badge}`}>
                    {skill.tag}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                    {skill.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {skill.why}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{skill.estimatedHours || skill.commitment}</span>
                  </span>

                  <button
                    onClick={() => onNavigateTab('roadmaps')}
                    className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <span>Practice Task</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </BorderGlow>
          ))}
        </FadeContent>
      </div>

      {/* ── 4. OPPORTUNITIES & MENTORS (Balanced Grid) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">

        {/* Opportunities for Your Year */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <SplitText
                text={`Opportunities for ${YEAR_LABELS[studentYear]}`}
                tag="h2"
                className="text-base font-bold text-slate-900 dark:text-white"
                textAlign="left"
                splitType="words"
                effect="fade"
                trigger="view"
                delay={40}
                duration={0.5}
              />
            </div>
            <button
              onClick={() => onNavigateTab('opportunities')}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <FadeContent
            key={`opps-${viewKey}`}
            className="space-y-3"
            blur={6}
            duration={0.6}
            stagger={0.08}
            trigger="scroll"
            threshold={0.1}
          >
            {topOpps.map((opp) => (
              <div
                key={opp.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {opp.category}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {opp.provider}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {opp.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                      {opp.plainEnglishSummary}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300">
                    {opp.awardOrStipend}
                  </span>

                  <a
                    href={opp.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400"
                  >
                    <span>Details</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </FadeContent>
        </div>

        {/* First-Gen Mentors Available */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <SplitText
                text="Verified First-Gen Mentors"
                tag="h2"
                className="text-base font-bold text-slate-900 dark:text-white"
                textAlign="left"
                splitType="words"
                effect="fade"
                trigger="view"
                delay={40}
                duration={0.5}
              />
            </div>
            <button
              onClick={() => onNavigateTab('mentors')}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <FadeContent
            key={`mentors-${viewKey}`}
            className="space-y-3"
            blur={6}
            duration={0.6}
            stagger={0.08}
            trigger="scroll"
            threshold={0.1}
          >
            {topMentors.map((mentor) => (
              <div
                key={mentor.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md shadow-xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={mentor.avatar}
                    alt={mentor.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {mentor.name}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {mentor.badge}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                      {mentor.role}
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{mentor.rating}</span>
                      <span>•</span>
                      <span>{mentor.almaMater}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onBookMentor && onBookMentor(mentor)}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-all border border-slate-800 dark:border-slate-700"
                >
                  Chat
                </button>
              </div>
            ))}
          </FadeContent>
        </div>

      </div>

    </div>
  );
}
