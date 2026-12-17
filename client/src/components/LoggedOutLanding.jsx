import React, { useEffect, useRef, useState } from 'react';
import SplitText from '@/components/SplitText';
import Particles from '@/components/Particles';
import FadeContent from '@/components/FadeContent';
import BorderGlow from '@/components/BorderGlow';
import {
  Compass, ArrowRight, Award, Users, LogIn,
  BookOpen, Star, MessageSquare, CheckCircle2,
  GraduationCap, Code2, Briefcase, Lightbulb,
  HelpCircle, Calendar, ThumbsUp, Lock, Target
} from 'lucide-react';

const YEAR_CARDS = [
  {
    year: 1,
    Icon: Compass,
    focus: 'Foundations & Setup',
    desc: 'Build 1 real project, learn Git with zero fear, master office hours.',
    color: 'border-emerald-800/60 bg-emerald-950/20 text-emerald-300'
  },
  {
    year: 2,
    Icon: Code2,
    focus: 'Full-Stack & Projects',
    desc: 'Build full-stack CRUD apps (React + Node), 1st open source PR, apply early.',
    color: 'border-blue-800/60 bg-blue-950/20 text-blue-300'
  },
  {
    year: 3,
    Icon: Briefcase,
    focus: 'SWE Internships & Mocks',
    desc: 'Master technical interview patterns, capstone projects, alumni referrals.',
    color: 'border-teal-800/60 bg-teal-950/20 text-teal-300'
  },
  {
    year: 4,
    Icon: GraduationCap,
    focus: 'New Grad & Career Launch',
    desc: '30-company target list, evaluate full-time offers, mentor younger students.',
    color: 'border-amber-800/60 bg-amber-950/20 text-amber-300'
  }
];

const JOURNEY_STEPS = [
  {
    step: '01',
    num: 1,
    title: 'Pick Your Year & Custom Goal',
    desc: 'Start with a roadmap tailored to your college year and add any personal goal for a custom action plan.',
    Icon: Target,
    accent: 'text-emerald-400 border-emerald-800/70 bg-emerald-950/30',
    activeCardClass: 'border-emerald-500/80',
    activeStepText: 'text-emerald-400'
  },
  {
    step: '02',
    num: 2,
    title: 'Quick Word Finder & Scholarships',
    desc: 'Every scholarship and program comes with plain-English translations and step-by-step checklists.',
    Icon: Award,
    accent: 'text-sky-400 border-sky-800/70 bg-sky-950/30',
    activeCardClass: 'border-sky-500/80',
    activeStepText: 'text-sky-400'
  },
  {
    step: '03',
    num: 3,
    title: 'Ask Mentors & Track Progress',
    desc: 'Read honest mentor answers in Q&A, track your tasks, and book 15-minute 1-on-1 chats.',
    Icon: MessageSquare,
    accent: 'text-amber-400 border-amber-800/70 bg-amber-950/30',
    activeCardClass: 'border-amber-500/80',
    activeStepText: 'text-amber-400'
  }
];

function MentorAvatar({ mentor }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = (mentor?.name || 'M')
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (!mentor?.avatar || imgFailed) {
    return (
      <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={mentor.avatar}
      alt={mentor.name}
      onError={() => setImgFailed(true)}
      className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-800"
    />
  );
}

export default function LoggedOutLanding({
  opportunities = [],
  mentors = [],
  glossary = [],
  questions = [],
  roadmapCount = 4,
  onNavigateTab,
  onOpenQuickFinder,
  onOpenLogin
}) {
  const previewTerms = glossary.slice(0, 6);
  const featuredOpportunities = opportunities.slice(0, 4);
  const featuredMentors = mentors.slice(0, 4);
  const featuredQuestions = questions.slice(0, 4);

  const [selectedTermId, setSelectedTermId] = useState('');
  const [stepPhase, setStepPhase] = useState(0);
  const [linePhase, setLinePhase] = useState(0);
  const chainTimersRef = useRef([]);

  const clearChainTimers = () => {
    chainTimersRef.current.forEach(clearTimeout);
    chainTimersRef.current = [];
  };

  useEffect(() => () => clearChainTimers(), []);

  const triggerStepChain = (stepNum) => {
    const targetStep = stepNum === 1 ? 3 : stepNum;
    if (stepPhase >= targetStep) return;

    clearChainTimers();
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setLinePhase(targetStep - 1);
      setStepPhase(targetStep);
      return;
    }

    setLinePhase(prev => Math.max(prev, 0));
    setStepPhase(prev => Math.max(prev, 1));

    if (targetStep >= 2) {
      chainTimersRef.current.push(
        setTimeout(() => setLinePhase(prev => Math.max(prev, 1)), 180),
        setTimeout(() => setStepPhase(prev => Math.max(prev, 2)), 380)
      );
    }
    if (targetStep >= 3) {
      chainTimersRef.current.push(
        setTimeout(() => setLinePhase(prev => Math.max(prev, 2)), 560),
        setTimeout(() => setStepPhase(prev => Math.max(prev, 3)), 760)
      );
    }
  };

  const resetStepChain = () => {
    clearChainTimers();
    setLinePhase(0);
    setStepPhase(0);
  };

  useEffect(() => {
    if (previewTerms.length > 0 && !previewTerms.some(t => t.id === selectedTermId)) {
      setSelectedTermId(previewTerms[0].id);
    }
  }, [previewTerms, selectedTermId]);

  const activeTerm = previewTerms.find(t => t.id === selectedTermId) || previewTerms[0] || null;

  const highlights = [
    {
      label: 'College Roadmaps',
      value: `${roadmapCount} Tracks`,
      desc: 'Clear semester priorities, skill checklists, and custom goal plans built for your college year.',
      cta: 'Explore Roadmaps',
      Icon: Compass,
      iconBox: 'text-emerald-400 border-emerald-800/70 bg-emerald-950/35',
      badgeClass: 'text-emerald-300 bg-emerald-950/50 border-emerald-800/60',
      onClick: () => onNavigateTab?.('roadmaps')
    },
    {
      label: 'Curated Opportunities',
      value: `${opportunities.length || 10} Programs`,
      desc: 'Stipends, scholarships, and early internships explained plainly with deadlines and checklists.',
      cta: 'Browse Opportunities',
      Icon: Award,
      iconBox: 'text-sky-400 border-sky-800/70 bg-sky-950/35',
      badgeClass: 'text-sky-300 bg-sky-950/50 border-sky-800/60',
      onClick: () => onNavigateTab?.('opportunities')
    },
    {
      label: 'Quick Word Finder',
      value: `${glossary.length || 16}+ Terms`,
      desc: 'Confusing college acronyms and tech words translated into simple, everyday English.',
      cta: 'Try Word Finder',
      Icon: BookOpen,
      iconBox: 'text-teal-400 border-teal-800/70 bg-teal-950/35',
      badgeClass: 'text-teal-300 bg-teal-950/50 border-teal-800/60',
      onClick: () => (onOpenQuickFinder ? onOpenQuickFinder() : onNavigateTab?.('glossary'))
    },
    {
      label: 'Mentors & Community Q&A',
      value: `${mentors.length || 4} Mentors · ${questions.length || 4} Q&As`,
      desc: 'Honest mentor answers in Q&A threads plus 15-minute chats with seniors who started fresh.',
      cta: 'Meet Mentors',
      Icon: Users,
      iconBox: 'text-amber-400 border-amber-800/70 bg-amber-950/35',
      badgeClass: 'text-amber-300 bg-amber-950/50 border-amber-800/60',
      onClick: () => onNavigateTab?.('mentors')
    }
  ];

  return (
    <div className="space-y-12">
      {/* 1. Hero Banner */}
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
              particleCount={75}
              particleSpread={10}
              speed={0.35}
              particleBaseSize={85}
              moveParticlesOnHover={true}
              particleHoverFactor={1}
              hoverEffect="parallax"
              alphaParticles={true}
              connections={true}
              connectionDistance={85}
              glow={0.45}
              twinkle={0.35}
              opacity={0.6}
              pixelRatio={1.25}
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
                onClick={() => (onOpenQuickFinder ? onOpenQuickFinder() : onNavigateTab?.('glossary'))}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span>Quick Word Finder</span>
              </button>
            </div>
          </div>
        </div>
      </BorderGlow>

      {/* 2. How CluedUp Works for You (First section right after Hero) */}
      <FadeContent
        className="space-y-6"
        blur={false}
        duration={0.45}
        trigger="scroll"
        once={false}
        exit={true}
        threshold={0.1}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">
              How CluedUp Works for You
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Everything you need to go from confused newcomer to confident applicant — in plain language.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab?.('roadmaps')}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <span>Preview Roadmaps</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div
          onMouseLeave={resetStepChain}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) resetStepChain();
          }}
          className="flex flex-col lg:flex-row lg:items-center py-2"
        >
          {JOURNEY_STEPS.map((item, idx) => {
            const StepIcon = item.Icon;
            const isExpanded = stepPhase >= item.num;
            const hasNext = idx < JOURNEY_STEPS.length - 1;
            const isLineDrawn = linePhase >= item.num;

            return (
              <React.Fragment key={item.step}>
                <div
                  onMouseEnter={() => triggerStepChain(item.num)}
                  onFocus={() => triggerStepChain(item.num)}
                  tabIndex={0}
                  className="relative flex w-full lg:w-[31%] shrink-0 focus:outline-none group"
                >
                  <div
                    className={`relative z-10 w-full min-h-[224px] lg:h-[224px] text-left p-5 rounded-xl border bg-slate-900 flex flex-col justify-between transition-all duration-300 ease-out ${
                      isExpanded
                        ? `scale-[1.06] -translate-y-1.5 opacity-100 shadow-2xl ${item.activeCardClass}`
                        : 'border-slate-800 scale-100 opacity-95 group-hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-transform duration-300 ${item.accent} ${
                            isExpanded ? 'scale-110' : ''
                          }`}
                        >
                          <StepIcon className="w-4 h-4" />
                        </div>
                        <span
                          className={`text-xs font-extrabold tracking-widest transition-colors duration-300 ${
                            isExpanded ? item.activeStepText : 'text-slate-500'
                          }`}
                        >
                          STEP {item.step}
                        </span>
                      </div>

                      <h3 className="text-[15px] font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-[13px] text-slate-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Desktop horizontal plain visible connecting line spanning full flex gap */}
                {hasNext && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden lg:flex flex-1 items-center -mx-4 z-0"
                  >
                    <div className="h-[2px] w-full overflow-hidden">
                      <div
                        className={`h-full w-full bg-slate-300 origin-left transition-transform duration-300 ease-out ${
                          isLineDrawn ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Mobile vertical plain visible connecting line */}
                {hasNext && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none flex lg:hidden flex-col items-center justify-center h-6 -my-1 mx-auto z-0"
                  >
                    <div className="w-[2px] h-full overflow-hidden">
                      <div
                        className={`w-full h-full bg-slate-300 origin-top transition-transform duration-300 ease-out ${
                          isLineDrawn ? 'scale-y-100' : 'scale-y-0'
                        }`}
                      />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </FadeContent>

      {/* 3. What We Offer */}
      <FadeContent
        className="space-y-3"
        blur={false}
        duration={0.45}
        trigger="scroll"
        once={false}
        exit={true}
        threshold={0.1}
      >
        <div>
          <h2 className="text-lg font-bold text-white">
            What We Offer
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Explore everything built into CluedUp across roadmaps, funding, plain-English jargon, and mentors:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlights.map((item) => {
            const IconComp = item.Icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="text-left p-5 min-h-[224px] lg:h-[224px] rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-700/80 transition-all hover:-translate-y-0.5 flex flex-col justify-between space-y-2.5 group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${item.iconBox}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${item.badgeClass}`}>
                      {item.value}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {item.label}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-1 flex items-center justify-between text-[11px] font-semibold text-slate-300 group-hover:text-emerald-300 transition-colors">
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </FadeContent>

      {/* 4. Pick Your College Year */}
      <FadeContent
        className="space-y-3"
        blur={false}
        duration={0.45}
        trigger="scroll"
        once={false}
        exit={true}
        threshold={0.1}
      >
        <div>
          <SplitText
            text="Pick Your College Year"
            tag="h2"
            className="text-lg font-bold text-white"
            textAlign="left"
            splitType="words"
            effect="fade"
            trigger="view"
            delay={45}
            duration={0.5}
          />
          <p className="text-xs text-slate-400 mt-0.5">
            Each year has its own roadmap, skills, and opportunities — select your stage to begin:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {YEAR_CARDS.map((item) => {
            const YearIcon = item.Icon;
            return (
              <div
                key={item.year}
                className={`p-5 min-h-[224px] lg:h-[224px] rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between ${item.color} shadow-xs`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg border border-current/30 bg-slate-900/60 flex items-center justify-center">
                      <YearIcon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-900 border border-current shadow-xs">
                      Year {item.year}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">
                    {item.focus}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {item.desc}
                  </p>
                </div>

                <button
                  onClick={() => onOpenLogin && onOpenLogin()}
                  className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Start Year {item.year} Roadmap</span>
                </button>
              </div>
            );
          })}
        </div>
      </FadeContent>

      {/* 5. Interactive Preview: Plain-English Word Decoder */}
      {previewTerms.length > 0 && activeTerm && (
        <FadeContent
          className="space-y-4"
          blur={false}
          duration={0.45}
          trigger="scroll"
          once={false}
          exit={true}
          threshold={0.1}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                Try the Plain-English Decoder
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any term below to see how CluedUp breaks down confusing college and tech words:
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.('glossary')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>Browse All {glossary.length} Starter Terms</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              {previewTerms.map((term) => {
                const isSelected = term.id === activeTerm.id;
                return (
                  <button
                    key={term.id}
                    type="button"
                    onClick={() => setSelectedTermId(term.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                        : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-emerald-700 hover:text-white'
                    }`}
                  >
                    {term.term}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base font-extrabold text-white">{activeTerm.term}</span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {activeTerm.category}
                  </span>
                </div>

                {activeTerm.jargonDefinition && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
                    <span className="block font-bold text-slate-500 mb-0.5">
                      Confusing formal wording:
                    </span>
                    <span className="line-through">&quot;{activeTerm.jargonDefinition}&quot;</span>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/70">
                  <span className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>In Plain English:</span>
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-slate-100 leading-relaxed">
                    {activeTerm.plainEnglish}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3">
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-white block">Why it matters to you</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {activeTerm.whyItMatters}
                  </p>
                </div>

                {activeTerm.beginnerAction && (
                  <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/50 flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-200 leading-relaxed">
                      <strong className="text-amber-100">Beginner Step:</strong> {activeTerm.beginnerAction}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-slate-400">
                    Have a specific word in mind? Sign in to look up any term.
                  </span>
                  <button
                    type="button"
                    onClick={() => (onOpenQuickFinder ? onOpenQuickFinder() : onNavigateTab?.('glossary'))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-emerald-700 text-white text-xs font-bold border border-slate-700 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Open Quick Word Finder</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </FadeContent>
      )}

      {/* 6. Featured Scholarships, Grants & Programs */}
      {featuredOpportunities.length > 0 && (
        <FadeContent
          className="space-y-4"
          blur={false}
          duration={0.45}
          trigger="scroll"
          once={false}
          exit={true}
          threshold={0.1}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                Scholarships, Grants &amp; Early Programs
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Real financial awards and beginner-friendly tech programs — translated with application checklists:
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.('opportunities')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>Explore All {opportunities.length} Opportunities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredOpportunities.map((opp) => (
              <div
                key={opp.id}
                className="p-5 min-h-[224px] lg:h-[224px] rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-700/70 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 shrink-0">
                      {opp.category}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400 truncate">
                      {opp.provider}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug line-clamp-1">
                    {opp.title}
                  </h3>

                  <div className="px-2.5 py-1.5 rounded-lg bg-emerald-950/35 border border-emerald-800/50 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-emerald-300 truncate">{opp.awardOrStipend}</span>
                    <span className="text-slate-300 flex items-center gap-1 shrink-0">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {opp.deadline}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {opp.plainEnglishSummary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateTab?.('opportunities')}
                  className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>View Checklist &amp; Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </FadeContent>
      )}

      {/* 7. Verified Mentors */}
      {featuredMentors.length > 0 && (
        <FadeContent
          className="space-y-4"
          blur={false}
          duration={0.45}
          trigger="scroll"
          once={false}
          exit={true}
          threshold={0.1}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                Mentors Who Know the Path
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Seniors and industry alumni ready to answer your honest questions:
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.('mentors')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 shrink-0"
            >
              <span>All {mentors.length} Mentors</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredMentors.map((mentor) => (
              <div
                key={mentor.id}
                className="p-5 min-h-[224px] lg:h-[224px] rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-800 transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <MentorAvatar mentor={mentor} />
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 truncate">
                      {mentor.badge}
                    </span>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{mentor.name}</h3>
                    <p className="text-xs font-medium text-slate-300 truncate">{mentor.role}</p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 truncate">
                      <span className="flex items-center gap-1 shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <strong className="text-slate-200">{mentor.rating}</strong>
                      </span>
                      <span>•</span>
                      <span className="truncate">{mentor.specialties?.slice(0, 2).join(', ')}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenLogin?.()}
                  className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-emerald-700 text-white text-xs font-semibold border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3 h-3 text-emerald-400" />
                  <span>Log In to Chat</span>
                </button>
              </div>
            ))}
          </div>
        </FadeContent>
      )}

      {/* 8. Real Q&A Threads */}
      {featuredQuestions.length > 0 && (
        <FadeContent
          className="space-y-4"
          blur={false}
          duration={0.45}
          trigger="scroll"
          once={false}
          exit={true}
          threshold={0.1}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                Real Q&amp;A Threads
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Safe space for the questions everyone hesitates to ask:
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab?.('community')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 shrink-0"
            >
              <span>Open Community Q&amp;A</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredQuestions.map((q) => {
              const topAnswer = q.answers?.[0];
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onNavigateTab?.('community')}
                  className="text-left p-5 min-h-[224px] lg:h-[224px] rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-700/80 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-2.5 min-w-0 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 truncate">
                        {q.category}
                      </span>
                      <span className="text-[11px] text-slate-400 inline-flex items-center gap-1 shrink-0">
                        <ThumbsUp className="w-3 h-3 text-emerald-400" />
                        {q.upvotes || 0}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-emerald-300 transition-colors">
                      {q.question}
                    </h3>

                    {topAnswer ? (
                      <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                        <div className="font-bold text-emerald-300 mb-0.5 flex items-center gap-1 truncate">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span className="truncate">{topAnswer.author}</span>
                        </div>
                        <p className="line-clamp-2">{topAnswer.content}</p>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 line-clamp-2">
                        Asked by {q.askedBy} • Waiting for mentor reply
                      </p>
                    )}
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[11px] font-semibold text-slate-300 group-hover:text-emerald-300 transition-colors w-full">
                    <span>Read Thread</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </FadeContent>
      )}

      {/* 9. Bottom Call-to-Action Banner */}
      <FadeContent
        blur={false}
        duration={0.45}
        trigger="scroll"
        once={false}
        exit={true}
        threshold={0.08}
      >
        <BorderGlow
          backgroundColor="#0a0a0a"
          borderRadius={16}
          glowRadius={32}
          edgeSensitivity={18}
          colors={['#10b981', '#14b8a6', '#38bdf8']}
          glowColor="160 84 45"
        >
          <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <HelpCircle className="w-4 h-4" />
                <span>Free Account • Built for Clarity</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Ready to build your personalized college roadmap?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Sign in or create a free student account to save task progress, generate step-by-step action plans for your custom goals, look up unfamiliar terms, and chat with verified mentors.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm transition-all shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Get Started</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab?.('roadmaps')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition-colors"
              >
                <Compass className="w-4 h-4 text-emerald-400" />
                <span>Explore Roadmaps</span>
              </button>
            </div>
          </div>
        </BorderGlow>
      </FadeContent>
    </div>
  );
}
