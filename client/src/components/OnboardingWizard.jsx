import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  GraduationCap,
  HelpCircle,
  Brain,
  Target,
  Flame,
  Compass,
  Loader2,
  AlertCircle
} from 'lucide-react';

function getSelectedYear(sem = '') {
  const s = (sem || '').toLowerCase();
  if (s.includes('semester 3') || s.includes('semester 4') || s.includes('sophomore') || s.includes('2nd')) return 2;
  if (s.includes('semester 5') || s.includes('semester 6') || s.includes('junior') || s.includes('3rd')) return 3;
  if (s.includes('semester 7') || s.includes('semester 8') || s.includes('senior') || s.includes('4th')) return 4;
  return 1;
}

const YEAR_GOAL_MAP = {
  1: [
    'Build my first real project and put it on GitHub',
    'Find freshman scholarships to pay for tuition/books',
    'Land a beginner-friendly paid summer exploratory program',
    'Learn how to ask professors questions without feeling awkward',
    'Learn Git & GitHub without fear of breaking anything',
    'Connect with a verified first-generation senior mentor'
  ],
  2: [
    'Build a full-stack CRUD application (React + Node.js API)',
    'Make my first open source contribution on GitHub',
    'Apply to sophomore exploratory programs (Google STEP / Microsoft Explore)',
    'Master basic data structures and problem solving (Arrays, HashMaps)',
    'Find tech club leadership and sophomore scholarships',
    'Connect with an alumni mentor who transitioned from beginner to internship'
  ],
  3: [
    'Land a paid summer Software Engineering (SWE) internship',
    'Master technical coding interview patterns (NeetCode 150 / LeetCode)',
    'Build a complex full-stack capstone project with real users',
    'Get alumni referrals on LinkedIn for summer internship applications',
    'Practice live mock technical interviews to conquer nerves',
    'Attend tech conferences and find diversity fellowships (e.g. GHC / Rewriting the Code)'
  ],
  4: [
    'Secure multiple full-time New Grad SWE offers',
    'Evaluate full-time offers & company growth opportunities',
    'Master system design and production software engineering',
    'Build a curated 30-company target list for new grad applications',
    'Become a mentor to guide younger first-gen students',
    'Prepare for the transition from college student to full-time engineer'
  ]
};

export default function OnboardingWizard({ isOpen, onClose, currentProfile, onSave, isNewSignup = false }) {
  const [step, setStep] = useState(1);
  const [customGoalInput, setCustomGoalInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [formData, setFormData] = useState({
    name: currentProfile?.name || 'Alex Rivera',
    degree: currentProfile?.degree || 'Computer Science (B.S.)',
    semester: currentProfile?.semester || 'Semester 1 (Freshman / 1st Year)',
    careerChoiceStatus: currentProfile?.careerChoiceStatus || 'exploring', // know, exploring, no_idea
    targetCareer: currentProfile?.targetCareer || 'Software Engineering / Web Tech',
    skillLevel: currentProfile?.skillLevel || 'beginner',
    interests: currentProfile?.interests || ['Web Development', 'Building Projects'],
    currentSkills: currentProfile?.currentSkills || ['Python Basics'],
    goals: currentProfile?.goals || [
      'Build my first real project and put it on GitHub',
      'Find freshman scholarships to pay for tuition/books'
    ],
    challenges: currentProfile?.challenges || [
      'First in family to attend college (no parent guidance)',
      'Feeling imposter syndrome compared to classmates who coded in high school'
    ]
  });

  useEffect(() => {
    if (currentProfile) {
      const sem = currentProfile.semester || 'Semester 1 (Freshman / 1st Year)';
      const yr = getSelectedYear(sem);
      const yearDefaultGoals = (YEAR_GOAL_MAP[yr] || YEAR_GOAL_MAP[1]).slice(0, 2);

      setFormData({
        name: currentProfile.name || '',
        degree: currentProfile.degree || 'Computer Science (B.S.)',
        semester: sem,
        careerChoiceStatus: currentProfile.careerChoiceStatus || 'exploring',
        targetCareer: currentProfile.targetCareer || 'Software Engineering / Web Tech',
        skillLevel: currentProfile.skillLevel || (yr >= 3 ? 'beginner' : 'absolute_beginner'),
        interests: currentProfile.interests || ['Web Development', 'Building Projects'],
        currentSkills: currentProfile.currentSkills || ['Python Basics'],
        goals: currentProfile.goals || yearDefaultGoals,
        challenges: currentProfile.challenges || [
          'First in family to attend college (no parent guidance)',
          'Feeling imposter syndrome compared to classmates who coded in high school'
        ]
      });
      setStep(isNewSignup && currentProfile?.authProvider !== 'google' ? 2 : 1);
      setCustomGoalInput('');
      setSaveError('');
    }
  }, [currentProfile, isOpen, isNewSignup]);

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

  const careerStatusOptions = [
    {
      id: 'know',
      title: 'I have a specific career in mind',
      desc: 'E.g., Software Engineer, Product Manager, Data Scientist'
    },
    {
      id: 'exploring',
      title: 'I am exploring a few possibilities',
      desc: 'I like tech or problem solving, but want to see real options'
    },
    {
      id: 'no_idea',
      title: '“I honestly don’t know yet — show me possibilities!”',
      desc: 'No stress at all! We will recommend low-pressure discovery steps.'
    }
  ];

  const skillLevelOptions = [
    {
      id: 'absolute_beginner',
      title: 'Absolute Beginner',
      desc: 'I have never written code or used terminal before college.'
    },
    {
      id: 'beginner',
      title: 'Know some basics',
      desc: 'I know basic loops/variables or took 1 introductory class.'
    },
    {
      id: 'intermediate',
      title: 'Intermediate',
      desc: 'I have built at least 1 small project or have some practice.'
    }
  ];

  const interestOptions = [
    'Web Development',
    'AI & Machine Learning',
    'Building Projects',
    'Open Source Software',
    'UI/UX Design',
    'Cybersecurity & Networking',
    'Cloud & Infrastructure',
    'Tech for Social Good'
  ];

  const selectedYear = getSelectedYear(formData.semester);

  const yearLabels = {
    1: '1st Year (Freshman)',
    2: '2nd Year (Sophomore)',
    3: '3rd Year (Junior)',
    4: '4th Year (Senior)'
  };

  const goalOptions = YEAR_GOAL_MAP[selectedYear] || YEAR_GOAL_MAP[1];

  const handleSelectSemester = (sem) => {
    const newYr = getSelectedYear(sem);
    const oldYr = getSelectedYear(formData.semester);
    let updatedGoals = formData.goals || [];
    let updatedSkillLevel = formData.skillLevel;

    if (newYr !== oldYr) {
      updatedGoals = YEAR_GOAL_MAP[newYr].slice(0, 2);
      if (newYr >= 3 && formData.skillLevel === 'absolute_beginner') {
        updatedSkillLevel = 'beginner';
      }
    }

    setFormData({
      ...formData,
      semester: sem,
      goals: updatedGoals,
      skillLevel: updatedSkillLevel
    });
  };

  const challengeOptions = [
    'First in family to attend college (no parent guidance)',
    'No family members in tech or corporate careers',
    'Feeling imposter syndrome compared to classmates who coded in high school',
    'Financial pressure / need to balance study with paid work',
    'Awkward asking questions in class or visiting office hours',
    'Confused by college terminology and tech acronyms'
  ];

  const toggleArrayItem = (field, item) => {
    const list = formData[field] || [];
    if (list.includes(item)) {
      setFormData({ ...formData, [field]: list.filter(x => x !== item) });
    } else {
      setFormData({ ...formData, [field]: [...list, item] });
    }
  };

  const handleAddCustomGoal = () => {
    const trimmed = customGoalInput.trim();
    if (!trimmed) return;
    const existing = formData.goals || [];
    if (!existing.includes(trimmed)) {
      setFormData({ ...formData, goals: [...existing, trimmed] });
    }
    setCustomGoalInput('');
  };

  const customGoalsSelected = (formData.goals || []).filter(g => !goalOptions.includes(g));

  const handleFinish = async () => {
    if (isSaving) return;
    const pendingCustom = customGoalInput.trim();
    const existingGoals = formData.goals || [];
    const payload = pendingCustom && !existingGoals.includes(pendingCustom)
      ? { ...formData, goals: [...existingGoals, pendingCustom] }
      : formData;

    try {
      setSaveError('');
      setIsSaving(true);
      await onSave(payload);
      setCustomGoalInput('');
      onClose();
    } catch (err) {
      setSaveError(err.message || 'Could not save your setup. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 dark:bg-slate-950 p-6 text-white relative border-b border-slate-800">
          <button
            onClick={onClose}
            disabled={isSaving}
            title={isNewSignup ? 'Cancel account setup' : 'Close'}
            className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-emerald-400 text-xs font-semibold mb-2 border border-slate-700">
            <Compass className="w-3.5 h-3.5" />
            <span>Step {step} of 4 • {isNewSignup ? 'Complete Your Account Setup' : 'Set Up Your Journey'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Set Up Your College Roadmap &amp; Goals
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 leading-relaxed">
            {isNewSignup
              ? 'Select your real priorities and background below — your account will be created once you finish.'
              : 'Select your real priorities and background so your roadmaps and recommendations highlight what matters to you.'}
          </p>

          {/* Progress bar & clickable step pills */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
            <div
              className="bg-emerald-500 h-full transition-all duration-300 ease-out"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3">
            {[
              { id: 1, label: '1. Year & Major' },
              { id: 2, label: '2. Goals' },
              { id: 3, label: '3. Skills' },
              { id: 4, label: '4. Hurdles' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-colors truncate border ${step === item.id
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white'
                  }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 max-h-[68vh] overflow-y-auto bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
          {/* STEP 1: Degree & Semester */}
          {step === 1 && (
            <div className="space-y-6">
              {currentProfile?.authProvider === 'google' && currentProfile?.email && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    Verified with Google (<strong>{currentProfile.email}</strong>) — select your college year and goals to finish creating your account.
                  </span>
                </div>
              )}
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  What is your name and current academic level?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Helps us recommend opportunities open to your specific college year.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Your Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Alex Rivera"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Current Degree or Major
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {degreeOptions.map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setFormData({ ...formData, degree: deg })}
                      className={`text-left p-3 rounded-xl border text-xs font-medium transition-all ${formData.degree === deg
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                        }`}
                    >
                      {deg}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  What semester or year are you in right now?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {semesterOptions.map((sem) => (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => handleSelectSemester(sem)}
                      className={`text-left p-3 rounded-xl border text-xs font-medium transition-all ${formData.semester === sem
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                        }`}
                    >
                      {sem}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Career Choice & Goals */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  How are you feeling about your career direction?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Remember: 60% of students change their mind! Any answer is completely okay.
                </p>
              </div>

              <div className="space-y-2.5">
                {careerStatusOptions.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setFormData({
                      ...formData,
                      careerChoiceStatus: opt.id,
                      targetCareer: opt.id === 'no_idea' ? 'Exploring Tech Careers' : formData.targetCareer
                    })}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${formData.careerChoiceStatus === opt.id
                      ? 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-950/60 ring-1 ring-emerald-500 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800'
                      }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">{opt.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${formData.careerChoiceStatus === opt.id ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 dark:border-slate-600'
                        }`}>
                        {formData.careerChoiceStatus === opt.id && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {formData.careerChoiceStatus !== 'no_idea' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Target Role / Career Goal
                  </label>
                  <input
                    type="text"
                    value={formData.targetCareer}
                    onChange={(e) => setFormData({ ...formData, targetCareer: e.target.value })}
                    placeholder="e.g. Full-Time Software Engineer, Data Scientist, Product Manager"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    What are your top goals right now? (Select all that apply)
                  </label>
                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    Tailored for {yearLabels[selectedYear]}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {goalOptions.map((goal) => {
                    const isSelected = formData.goals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => toggleArrayItem('goals', goal)}
                        className={`text-left p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${isSelected
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 font-bold'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                          }`}
                      >
                        <span>{goal}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                      </button>
                    );
                  })}

                  {customGoalsSelected.map((goal) => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleArrayItem('goals', goal)}
                      className="text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-all border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 font-bold"
                    >
                      <span>{goal}</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    </button>
                  ))}
                </div>

                {/* Add custom goal */}
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={customGoalInput}
                    onChange={(e) => setCustomGoalInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomGoal();
                      }
                    }}
                    placeholder="Or type your own goal (e.g. Build an AI app, Find research)..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomGoal}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shrink-0"
                  >
                    + Add Goal
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 flex items-start gap-1.5">
                  <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    After saving, your dashboard &amp; Roadmap tab will generate a tailored <strong>Step 1 → Step 2 → Step 3 → Step 4</strong> implementation plan for every goal (including custom goals).
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: Skills & Interests */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Brain className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  Your coding comfort level & interests
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Be honest! We tailor the roadmaps to prevent beginner overwhelm.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Prior Coding Experience Level
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {skillLevelOptions.map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, skillLevel: lvl.id })}
                      className={`text-left p-3.5 rounded-xl border transition-all ${formData.skillLevel === lvl.id
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 font-bold ring-1 ring-emerald-500'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                        }`}
                    >
                      <div className="text-xs font-bold">{lvl.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-normal leading-relaxed">{lvl.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  What topics sound interesting to you?
                </label>
                <div className="flex flex-wrap gap-2">
                  {interestOptions.map((int) => {
                    const isSelected = formData.interests.includes(int);
                    return (
                      <button
                        key={int}
                        type="button"
                        onClick={() => toggleArrayItem('interests', int)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${isSelected
                          ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-sm'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                      >
                        {int}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Real First-Gen Challenges */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  What are the real-life hurdles you're facing?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  College wasn't designed with first-gen students in mind. Checking these helps us match mentors who overcame the exact same obstacles.
                </p>
              </div>

              <div className="space-y-2">
                {challengeOptions.map((chal) => {
                  const isSelected = formData.challenges.includes(chal);
                  return (
                    <button
                      key={chal}
                      type="button"
                      onClick={() => toggleArrayItem('challenges', chal)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${isSelected
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 font-bold'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                        }`}
                    >
                      <span className="pr-3">{chal}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>You are not alone:</strong> Over 90% of first-generation students report feeling that everyone else got an unwritten handbook. This platform is that handbook.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {saveError && (
          <div className="mx-6 mb-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>{saveError}</span>
          </div>
        )}
        <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2.5">
            {step < 4 && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleFinish}
                className="px-4 py-2 rounded-xl border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-bold transition-colors disabled:opacity-60 flex items-center gap-1.5"
              >
                {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {isSaving
                    ? (isNewSignup ? 'Creating Account...' : 'Building Roadmap...')
                    : (isNewSignup ? 'Create Account & Save' : 'Save & See Steps')}
                </span>
              </button>
            )}

            {step < 4 ? (
              <button
                disabled={isSaving}
                onClick={() => setStep(step + 1)}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-colors disabled:opacity-60"
              >
                <span>Next Step</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                disabled={isSaving}
                onClick={handleFinish}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>
                  {isSaving
                    ? (isNewSignup ? 'Creating Account & Roadmaps...' : 'Building Custom Roadmaps...')
                    : (isNewSignup ? 'Create Account & View Steps' : 'Save Goals & View Steps')}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
