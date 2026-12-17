import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, Circle, Clock, ExternalLink, Compass, Star,
  Lightbulb, ShieldAlert, ChevronDown, ChevronUp,
  Lock, Trophy, GraduationCap, Flame, ArrowRight, LogIn,
  RefreshCw, Loader2, Target
} from 'lucide-react';
import confetti from 'canvas-confetti';

// Calm, less-bright color palette - strictly NO purple or pink!
const YEAR_META = {
  1: { label: '1st Year', color: 'emerald', bg: 'from-emerald-800 to-teal-900', light: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-800 dark:text-emerald-300', badge: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800', border: 'border-emerald-200 dark:border-emerald-800', bar: 'bg-emerald-700' },
  2: { label: '2nd Year', color: 'blue', bg: 'from-blue-800 to-slate-900', light: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-800 dark:text-blue-300', badge: 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800', border: 'border-blue-200 dark:border-blue-800', bar: 'bg-blue-700' },
  3: { label: '3rd Year', color: 'teal', bg: 'from-teal-800 to-slate-900', light: 'bg-teal-50 dark:bg-teal-950/40', text: 'text-teal-800 dark:text-teal-300', badge: 'bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800', border: 'border-teal-200 dark:border-teal-800', bar: 'bg-teal-700' },
  4: { label: '4th Year', color: 'amber', bg: 'from-amber-800 to-stone-900', light: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-800 dark:text-amber-300', badge: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800', border: 'border-amber-200 dark:border-amber-800', bar: 'bg-amber-700' },
};

function getYearMeta(roadmap) {
  const y = roadmap?.targetYear;
  return YEAR_META[y] || YEAR_META[1];
}

export default function RoadmapView({
  roadmaps = [],
  allRoadmaps = [],
  studentYear = 1,
  completedTasks = [],
  onToggleTask,
  isAuthenticated = false,
  onOpenLogin,
  profile = null,
  goalActionPlans = [],
  aiConfigured = false,
  onRegenerateGoalPlan,
  onNavigateTab
}) {
  // Build a set of "focus keywords" from user's goals + interests for task highlighting
  const focusKeywords = React.useMemo(() => {
    if (!profile) return new Set();
    const terms = [
      ...(profile.goals || []),
      ...(profile.interests || []),
      profile.targetCareer || ''
    ].join(' ').toLowerCase();
    // Extract meaningful words (3+ chars, skip stop words)
    const stopWords = new Set(['and', 'the', 'for', 'my', 'to', 'a', 'i', 'of', 'in', 'with', 'or', 'on', 'at', 'it', 'an', 'be', 'is', 'are', 'was', 'this', 'that', 'how', 'your', 'you']);
    return new Set(
      terms.split(/\W+/).filter(w => w.length >= 3 && !stopWords.has(w))
    );
  }, [profile]);

  // Returns true if a task title/description matches the user's focus
  const isUserFocusTask = (task) => {
    if (!focusKeywords.size || !isAuthenticated) return false;
    const haystack = `${task.title} ${task.plainWhy || ''} ${task.howTo || ''}`.toLowerCase();
    for (const kw of focusKeywords) {
      if (haystack.includes(kw)) return true;
    }
    return false;
  };
  const [activeRoadmapId, setActiveRoadmapId] = useState(null);
  const [expandedMilestones, setExpandedMilestones] = useState({});
  const [regeneratingGoal, setRegeneratingGoal] = useState(null);
  const [regenError, setRegenError] = useState('');

  const customGoalPlans = React.useMemo(
    () => (Array.isArray(goalActionPlans) ? goalActionPlans.filter(p => p.isCustom) : []),
    [goalActionPlans]
  );

  const handleRegenerateCustomGoal = async (e, goalText) => {
    e.stopPropagation();
    if (!onRegenerateGoalPlan || regeneratingGoal) return;
    setRegenError('');
    setRegeneratingGoal(goalText);
    try {
      await onRegenerateGoalPlan(goalText);
    } catch (err) {
      setRegenError(err.message || 'Could not regenerate custom goal roadmap.');
    } finally {
      setRegeneratingGoal(null);
    }
  };

  // Automatically select the student's current year roadmap (e.g. Year 3 for a 3rd year student)
  useEffect(() => {
    if (isAuthenticated) {
      const currentYearRoadmap = roadmaps.find(r => r.targetYear === studentYear) || roadmaps[0];
      if (currentYearRoadmap) {
        setActiveRoadmapId(currentYearRoadmap.id);
      }
    }
  }, [isAuthenticated, studentYear, roadmaps]);

  const activeRoadmap = isAuthenticated
    ? (roadmaps.find(r => r.targetYear === studentYear && (!activeRoadmapId || r.id === activeRoadmapId)) || roadmaps.find(r => r.targetYear === studentYear) || roadmaps[0])
    : null;
  const ym = getYearMeta(activeRoadmap);

  const toggleMilestone = (id) => {
    setExpandedMilestones(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const isMilestoneExpanded = (id) => expandedMilestones[id] !== false; // default open

  const handleTaskCheck = (taskId) => {
    if (!isAuthenticated) {
      onOpenLogin?.();
      return;
    }
    const willComplete = !completedTasks.includes(taskId);
    onToggleTask(taskId);
    if (willComplete) {
      // Confetti without purple or pink: emerald, blue, amber, teal
      confetti({ particleCount: 50, spread: 65, origin: { y: 0.75 }, colors: ['#059669', '#2563eb', '#d97706', '#0d9488'] });
    }
  };

  // Compute progress for a roadmap
  const getProgress = (rm) => {
    const tasks = rm?.milestones?.flatMap(m => m.tasks) || [];
    const done = tasks.filter(t => completedTasks.includes(t.id));
    return { done: done.length, total: tasks.length, pct: tasks.length ? Math.round((done.length / tasks.length) * 100) : 0 };
  };

  // When logged in, show only the student's specific year; when logged out, preview all 4 locked years
  const allFourYears = [1, 2, 3, 4].map(yr => ({
    yr,
    roadmap: (isAuthenticated ? roadmaps : allRoadmaps).find(r => r.targetYear === yr),
    isAvailable: isAuthenticated && yr === studentYear,
    isCurrent: isAuthenticated && yr === studentYear,
    meta: YEAR_META[yr],
  }));

  const sidebarYears = isAuthenticated
    ? allFourYears.filter(item => item.yr === studentYear)
    : allFourYears;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold mb-2 border border-slate-200 dark:border-slate-700">
          <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Step-by-Step Roadmaps — Customized for Your College Year</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {isAuthenticated ? `Year ${studentYear} College Navigator Roadmap` : '4-Year College Navigator Roadmap'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Exact actionable tasks for your current stage — no vague advice. Check off tasks to track your progress.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">

        {/* ── YEAR SELECTOR SIDEBAR ── */}
        <div className="lg:w-64 shrink-0 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1 mb-1">
            {isAuthenticated ? 'Your Active Stage' : 'Your 4-Year Journey'}
          </div>

          {sidebarYears.map(({ yr, roadmap, isAvailable, isCurrent, meta }) => {
            const prog = roadmap ? getProgress(roadmap) : { done: 0, total: 0, pct: 0 };
            const isActive = isAuthenticated && activeRoadmap?.id === roadmap?.id;

            return (
              <button
                key={yr}
                onClick={() => {
                  if (isAvailable && roadmap) {
                    setActiveRoadmapId(roadmap.id);
                  } else if (!isAuthenticated) {
                    onOpenLogin?.();
                  }
                }}
                disabled={isAuthenticated && !isAvailable}
                className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 ${isActive
                  ? `bg-gradient-to-br ${meta.bg} text-white shadow-md border-transparent`
                  : isAvailable
                    ? `bg-white dark:bg-slate-900 ${meta.border} hover:shadow-xs border`
                    : 'bg-slate-50/60 dark:bg-slate-900/40 border-dashed border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-80'
                  }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-extrabold ${isActive ? 'bg-white/15 text-white' : `${meta.light} ${meta.text} border ${meta.border}`
                    }`}>
                    Y{yr}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm font-extrabold ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                        {meta.label}
                      </span>
                      {isCurrent && !isActive && (
                        <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${meta.badge}`}>
                          Current
                        </span>
                      )}
                      {!isAvailable && <Lock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />}
                    </div>
                    <span className={`text-[11px] block truncate mt-0.5 ${isActive ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
                      {roadmap?.category || `Year ${yr} Focus`}
                    </span>
                  </div>
                </div>

                {/* Mini progress bar if available */}
                {isAvailable && (
                  <div className="mt-3">
                    <div className={`w-full h-1.5 rounded-full ${isActive ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'} overflow-hidden`}>
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${isActive ? 'bg-white' : meta.bar}`}
                        style={{ width: `${prog.pct}%` }}
                      />
                    </div>
                    <div className={`text-[10px] mt-1 font-semibold ${isActive ? 'text-white/70' : 'text-slate-500 dark:text-slate-400'}`}>
                      {prog.done}/{prog.total} tasks • {prog.pct}%
                    </div>
                  </div>
                )}
                {!isAvailable && (
                  <div className="mt-2 text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    <span>{!isAuthenticated ? 'Log in to unlock' : `Unlocks in Year ${yr}`}</span>
                  </div>
                )}
              </button>
            );
          })}

          {/* Locked status banner */}
          {!isAuthenticated ? (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-center space-y-2">
              <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 mx-auto" />
              <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                All 4 Years Are Locked
              </p>
              <p className="text-[11px] text-amber-800 dark:text-amber-400 leading-relaxed">
                Log in or choose any demo student to unlock the roadmap for your specific year.
              </p>
              <button
                onClick={onOpenLogin}
                className="w-full py-2 px-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Log In to Unlock</span>
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                Showing only your Year {studentYear} roadmap. Switch your year anytime in <strong>Year Settings</strong>.
              </p>
            </div>
          )}
        </div>

        {/* ── MAIN ROADMAP CONTENT ── */}
        <div className="flex-1 min-w-0 space-y-5">
          {!isAuthenticated ? (
            /* ══════════════════════════════════════════════════════════
               LOCKED STATE: Inviting gate when logged out
               ══════════════════════════════════════════════════════════ */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 text-center shadow-sm space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
                <Lock className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  College Roadmaps Are Locked
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Every year of college requires a distinct strategy — from exploring Git and hackathons in 1st year to coding interviews in 3rd year. Sign in or choose a demo profile to unlock your stage!
                </p>
              </div>

              {/* 4 Years Preview Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto text-left pt-2">
                {allFourYears.map(({ yr, roadmap, meta }) => (
                  <div key={yr} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-extrabold ${meta.light} ${meta.text} border ${meta.border}`}>
                      Y{yr}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">{meta.label}</span>
                        <span className="flex items-center gap-1 text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-900">
                          <Lock className="w-2.5 h-2.5" /> Locked
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                        {roadmap?.title || `Year ${yr} Milestones`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Log In / Select Your College Year</span>
                </button>
              </div>
            </div>
          ) : activeRoadmap ? (
            <>
              {/* Personalized Focus Banner */}
              {profile?.goals?.length > 0 && (
                <div className={`rounded-2xl border ${ym.border} ${ym.light} p-4 flex flex-col sm:flex-row sm:items-start gap-3`}>
                  <div className="shrink-0 mt-0.5">
                    <Target className={`w-5 h-5 ${ym.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-extrabold uppercase tracking-wider ${ym.text} mb-1.5`}>
                      Your Personalised Focus for {ym.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.goals.map((g, i) => (
                        <span key={i} className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${ym.badge} leading-tight`}>
                          {g}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1 flex-wrap">
                      <Star className={`w-3 h-3 ${ym.text} shrink-0`} />
                      <span>Tasks below that match your goals are highlighted. Update your goals anytime via <strong>Year Settings</strong>.</span>
                    </p>
                  </div>
                </div>
              )}

              {/* Custom Goal Roadmaps (AI-tailored or fallback step-by-step checklists) */}
              {customGoalPlans.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2">
                      <Target className={`w-4 h-4 ${ym.text}`} />
                      <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        Custom Goal Implementation Roadmaps
                      </h2>
                    </div>
                    {!aiConfigured && (
                      <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                        Tip: Add a free GEMINI_API_KEY in server/.env for full AI customization
                      </span>
                    )}
                  </div>

                  {regenError && (
                    <div className="px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                      {regenError}
                    </div>
                  )}

                  {customGoalPlans.map((plan) => {
                    const customMilestoneId = `custom-goal-${plan.goal}`;
                    const isExpanded = isMilestoneExpanded(customMilestoneId);
                    const steps = (plan.steps || []).filter(Boolean);
                    const doneCount = steps.filter(s => s.linkedTaskId && completedTasks.includes(s.linkedTaskId)).length;
                    const allDone = steps.length > 0 && doneCount === steps.length;

                    return (
                      <div
                        key={customMilestoneId}
                        className={`rounded-2xl border overflow-hidden transition-all duration-200 ${allDone ? `${ym.light} ${ym.border}` : 'bg-white dark:bg-slate-900 border-emerald-200/80 dark:border-emerald-900/60 shadow-xs'
                          }`}
                      >
                        <div
                          onClick={() => toggleMilestone(customMilestoneId)}
                          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors select-none"
                        >
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${allDone
                              ? `bg-gradient-to-br ${ym.bg} text-white shadow-xs`
                              : `${ym.light} ${ym.text} border ${ym.border}`
                              }`}>
                              {allDone ? <Trophy className="w-5 h-5" /> : <Target className="w-5 h-5" />}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                                  {plan.goal}
                                </h3>
                                {plan.isAiGenerated ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                                    Custom Roadmap
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                    Smart Fallback
                                  </span>
                                )}
                                {allDone && (
                                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                    ✓ Goal Complete!
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {plan.summary}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                            {onRegenerateGoalPlan && (
                              <button
                                type="button"
                                disabled={regeneratingGoal === plan.goal}
                                onClick={(e) => handleRegenerateCustomGoal(e, plan.goal)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors disabled:opacity-60"
                                title="Generate a fresh custom step-by-step roadmap with AI"
                              >
                                {regeneratingGoal === plan.goal ? (
                                  <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />
                                ) : (
                                  <RefreshCw className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                )}
                                <span>
                                  {regeneratingGoal === plan.goal
                                    ? 'Generating...'
                                    : plan.isAiGenerated
                                      ? 'Regenerate'
                                      : 'Generate with AI'}
                                </span>
                              </button>
                            )}

                            <div className="hidden sm:flex items-center gap-2">
                              <div className="w-16 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${ym.bar}`}
                                  style={{ width: `${steps.length ? (doneCount / steps.length) * 100 : 0}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{doneCount}/{steps.length}</span>
                            </div>

                            {isExpanded
                              ? <ChevronUp className="w-5 h-5 text-slate-400" />
                              : <ChevronDown className="w-5 h-5 text-slate-400" />
                            }
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="border-t border-slate-100 dark:border-slate-800 p-5 space-y-3.5">
                            {steps.map((step) => {
                              const stepDone = !!(step.linkedTaskId && completedTasks.includes(step.linkedTaskId));
                              return (
                                <div
                                  key={`${plan.goal}-step-${step.stepNumber}`}
                                  className={`p-4 rounded-xl border transition-all duration-200 ${stepDone
                                    ? `${ym.light} ${ym.border}`
                                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-emerald-400/60'
                                    }`}
                                >
                                  <div className="flex items-start gap-3.5">
                                    <button
                                      type="button"
                                      onClick={() => step.linkedTaskId && handleTaskCheck(step.linkedTaskId)}
                                      className={`mt-0.5 shrink-0 transition-all duration-200 hover:scale-110 active:scale-90 ${stepDone ? ym.text : 'text-slate-400 dark:text-slate-500 hover:' + ym.text
                                        }`}
                                      title={stepDone ? 'Mark incomplete' : 'Mark complete'}
                                    >
                                      {stepDone ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                                    </button>

                                    <div className="flex-1 min-w-0">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md ${ym.badge}`}>
                                            Step {step.stepNumber} • {step.phase}
                                          </span>
                                          <h4 className={`text-sm font-extrabold ${stepDone ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                                            }`}>
                                            {step.title}
                                          </h4>
                                        </div>
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium shrink-0">
                                          <Clock className="w-3 h-3" /> {step.timeEstimate}
                                        </span>
                                      </div>

                                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mt-1.5">
                                        {step.detail}
                                      </p>

                                      {step.actionTab && onNavigateTab && (
                                        <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex justify-end">
                                          <button
                                            type="button"
                                            onClick={() => onNavigateTab(step.actionTab)}
                                            className={`inline-flex items-center gap-1 text-xs font-bold ${ym.text} hover:underline`}
                                          >
                                            <span>{step.actionLabel || 'Open Tab'}</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Roadmap Header Card */}
              <div className={`rounded-2xl overflow-hidden border ${ym.border} shadow-xs`}>
                <div className={`bg-gradient-to-br ${ym.bg} text-white p-6`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold mb-2">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>{activeRoadmap.yearBadge} • {activeRoadmap.targetAudience}</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">{activeRoadmap.title}</h2>
                      <p className="text-white/80 text-sm mt-1 max-w-xl leading-relaxed">{activeRoadmap.description}</p>
                    </div>

                    {/* Progress Circle Area */}
                    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 min-w-[180px] text-center">
                      {(() => {
                        const prog = getProgress(activeRoadmap);
                        return (
                          <>
                            <div className="text-3xl font-extrabold text-white">{prog.pct}%</div>
                            <div className="text-white/70 text-xs mt-0.5">Complete</div>
                            <div className="w-full bg-white/20 h-2 rounded-full mt-2 overflow-hidden">
                              <div className="bg-white h-full transition-all duration-700" style={{ width: `${prog.pct}%` }} />
                            </div>
                            <div className="text-white/60 text-[11px] mt-1.5">
                              {prog.done} of {prog.total} tasks done
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* What to Ignore Strip */}
                {activeRoadmap.whatToIgnore?.length > 0 && (
                  <div className="bg-amber-50 dark:bg-amber-950/40 border-t border-amber-200 dark:border-amber-900/50 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="text-xs font-extrabold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                        First-Gen Sanity Shield: Ignore These for Now
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeRoadmap.whatToIgnore.map((item, i) => (
                        <span key={i} className="text-[11px] bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-2.5 py-1 rounded-lg flex items-center gap-1 font-medium shadow-xs">
                          <span className="text-amber-600 dark:text-amber-400 font-bold">✕</span> {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Milestones */}
              <div className="space-y-4">
                {activeRoadmap.milestones?.map((milestone, mIndex) => {
                  const isExpanded = isMilestoneExpanded(milestone.id);
                  const tasks = milestone.tasks || [];
                  const done = tasks.filter(t => completedTasks.includes(t.id)).length;
                  const isAllDone = tasks.length > 0 && done === tasks.length;

                  return (
                    <div key={milestone.id}
                      className={`rounded-2xl border overflow-hidden transition-all duration-200 ${isAllDone ? `${ym.light} ${ym.border}` : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs'
                        }`}
                    >
                      {/* Milestone Header — Clickable */}
                      <div
                        onClick={() => toggleMilestone(milestone.id)}
                        className="p-5 flex items-center justify-between cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors select-none"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 ${isAllDone
                            ? `bg-gradient-to-br ${ym.bg} text-white shadow-xs`
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                            }`}>
                            {isAllDone ? <Trophy className="w-5 h-5" /> : mIndex + 1}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{milestone.title}</h3>
                              {milestone.semester && (
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ym.badge}`}>
                                  {milestone.semester}
                                </span>
                              )}
                              {isAllDone && (
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                  ✓ All Done!
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{milestone.summary}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {/* Mini progress */}
                          <div className="hidden sm:flex items-center gap-2">
                            <div className="w-20 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${ym.bar}`}
                                style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{done}/{tasks.length}</span>
                          </div>
                          {isExpanded
                            ? <ChevronUp className="w-5 h-5 text-slate-400" />
                            : <ChevronDown className="w-5 h-5 text-slate-400" />
                          }
                        </div>
                      </div>

                      {/* Tasks */}
                      {isExpanded && (
                        <div className="border-t border-slate-100 dark:border-slate-800 p-5 space-y-4">
                          {tasks.map((task) => {
                            const isDone = completedTasks.includes(task.id);
                            const isFocus = isUserFocusTask(task);
                            return (
                              <div key={task.id}
                                className={`p-5 rounded-xl border transition-all duration-200 ${isDone
                                  ? `${ym.light} ${ym.border}`
                                  : isFocus
                                    ? `ring-2 ${ym.border} bg-white dark:bg-slate-900 shadow-sm`
                                    : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                  }`}
                              >
                                <div className="flex items-start gap-3.5">
                                  {/* Checkbox */}
                                  <button
                                    type="button"
                                    onClick={() => handleTaskCheck(task.id)}
                                    className={`mt-0.5 shrink-0 transition-all duration-200 hover:scale-110 active:scale-90 ${isDone ? ym.text : 'text-slate-400 dark:text-slate-500 hover:' + ym.text
                                      }`}
                                    title={isDone ? 'Mark incomplete' : 'Mark complete'}
                                  >
                                    {isDone
                                      ? <CheckCircle2 className="w-6 h-6" />
                                      : <Circle className="w-6 h-6" />
                                    }
                                  </button>

                                  <div className="flex-1 min-w-0">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className={`text-base font-extrabold ${isDone ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                                          {task.title}
                                        </h4>
                                        {isFocus && !isDone && (
                                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${ym.badge} flex items-center gap-1 shrink-0`}>
                                            <Star className="w-2.5 h-2.5" />
                                            <span>Your Goal</span>
                                          </span>
                                        )}
                                      </div>
                                      <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium shrink-0">
                                        <Clock className="w-3 h-3" /> {task.estimatedTime}
                                      </span>
                                    </div>

                                    {/* Plain English Why */}
                                    <div className="mt-2.5 p-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700">
                                      <span className={`text-[10px] font-extrabold uppercase tracking-wider ${ym.text} flex items-center gap-1 mb-0.5`}>
                                        <Lightbulb className="w-3 h-3" />
                                        <span>Why This Matters (Plain English)</span>
                                      </span>
                                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{task.plainWhy}</p>
                                    </div>

                                    {/* How To */}
                                    <div className="mt-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                      <strong className="text-slate-900 dark:text-white">How to do this:</strong> {task.howTo}
                                    </div>

                                    {/* Resource + Senior Tip */}
                                    <div className="mt-3 flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60">
                                      {task.freeResource && (
                                        <a href={task.freeResource.url} target="_blank" rel="noreferrer"
                                          className={`inline-flex items-center gap-1.5 text-xs font-bold ${ym.text} ${ym.light} hover:opacity-80 px-3 py-1.5 rounded-lg transition-opacity border ${ym.border}`}>
                                          <span>Free Resource: {task.freeResource.name}</span>
                                          <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                      )}
                                      {task.seniorTip && (
                                        <div className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1.5 rounded-lg flex items-start gap-1.5 border border-amber-200/60 dark:border-amber-900/60 max-w-sm">
                                          <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                          <span><strong className="text-amber-900 dark:text-amber-100">Senior Tip:</strong> {task.seniorTip}</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
              <GraduationCap className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-500 dark:text-slate-400">Select a year from the left to see your roadmap</h3>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
