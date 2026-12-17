import { db } from './db.js';
import { buildCustomStepTaskId, isAiConfigured } from './aiGoalPlanner.js';

const GOAL_STEP_PLANS = {
  // Year 1
  'Build my first real project and put it on GitHub': {
    summary: 'Go from zero setup to a live, clickable project recruiters and family can open.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Install VS Code & learn 5 terminal basics',
        detail: 'Download free VS Code, install Prettier, and try pwd / ls / cd / mkdir so your laptop feels comfortable.',
        timeEstimate: '45 mins',
        linkedTaskId: 'task-vscode',
        actionTab: 'roadmaps',
        actionLabel: 'Open Year 1 Roadmap'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Create your GitHub account with your college email',
        detail: 'Sign up at github.com to unlock the free Student Developer Pack and upload your first starter README.',
        timeEstimate: '40 mins',
        linkedTaskId: 'task-github-account',
        actionTab: 'roadmaps',
        actionLabel: 'See GitHub Guide'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Build a 1-page personal bio or mini JS tool',
        detail: 'Keep it under 50–100 lines: a bio page or flashcard/budget tool you wrote yourself beats unfinished clones.',
        timeEstimate: '3–4 hours',
        linkedTaskId: 'task-portfolio-site',
        actionTab: 'roadmaps',
        actionLabel: 'View Project Specs'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Push your code & turn on free GitHub Pages',
        detail: 'Publish the live URL on your GitHub repo so anyone can click and test your first real project.',
        timeEstimate: '20 mins',
        linkedTaskId: 'task-micro-project',
        actionTab: 'roadmaps',
        actionLabel: 'Check Milestone 2'
      }
    ]
  },
  'Find freshman scholarships to pay for tuition/books': {
    summary: 'Shortlist beginner-friendly scholarships and reuse one strong first-gen story.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Filter Opportunities for freshman-eligible scholarships',
        detail: 'Look specifically for first-year and first-gen awards — competition is much lower than national senior awards.',
        timeEstimate: '20 mins',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'Browse Scholarships'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Bookmark 3–5 matches & log every deadline',
        detail: 'Save scholarships right inside the Opportunities tab and set calendar reminders 2 weeks before each due date.',
        timeEstimate: '15 mins',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'Open Saved Feed'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Write one reusable "My First-Gen Story" essay draft',
        detail: 'Draft 300 words explaining why you chose tech, what hurdles you navigated, and what impact you want to make.',
        timeEstimate: '2 hours',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Ask Tips in Q&A'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Get a quick mentor review before submitting',
        detail: 'Book a Scholarship Review chat with a verified first-gen mentor, polish your draft, and submit early.',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Find a Mentor'
      }
    ]
  },
  'Land a beginner-friendly paid summer exploratory program': {
    summary: 'Build 1 proof-of-work project early so you can apply to freshman summer programs in Fall.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Explore Google STEP, Microsoft Explore & freshman fellowships',
        detail: 'Check which programs open in August–November so you never miss early freshman application windows.',
        timeEstimate: '25 mins',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'View Programs'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Create a GitHub profile & finish 1 clickable mini project',
        detail: 'Even a simple HTML/JS tool proves initiative when you have zero prior internships.',
        timeEstimate: '3–4 hours',
        linkedTaskId: 'task-github-account',
        actionTab: 'roadmaps',
        actionLabel: 'Open Starter Project'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Put together a clean 1-page freshman resume',
        detail: 'List your college degree, intro CS courses, your starter project link, and any part-time jobs or club work.',
        timeEstimate: '1–2 hours',
        linkedTaskId: 'task-portfolio-site',
        actionTab: 'mentors',
        actionLabel: 'Get Resume Help'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Submit applications early without waiting to feel "ready"',
        detail: 'Exploratory programs expect beginners — highlight your curiosity and growth mindset in every essay.',
        timeEstimate: '2 hours',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'Apply Now'
      }
    ]
  },
  'Learn how to ask professors questions without feeling awkward': {
    summary: 'Turn intimidating office hours into easy 10-minute conversations that unlock research and referrals.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Decode "Office Hours" & academic jargon',
        detail: 'Read the plain-English guide so you know exactly what professors expect when students drop by.',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'glossary',
        actionLabel: 'Open Dictionary'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Write down 1 focused question before visiting',
        detail: 'Jot down one specific slide or concept from class so you feel prepared and calm when stepping into office hours.',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Ask Tips in Q&A'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Visit office hours once with 1 specific lecture question',
        detail: 'Introduce yourself by name, mention one slide or example you found interesting, and listen.',
        timeEstimate: '20 mins',
        linkedTaskId: 'task-office-hours',
        actionTab: 'roadmaps',
        actionLabel: 'Check Off Milestone'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Follow up mid-semester to stay on their radar',
        detail: 'Sharing a 2-line update on a class assignment builds real rapport for future research or recommendation letters.',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Ask a Mentor'
      }
    ]
  },
  'Learn Git & GitHub without fear of breaking anything': {
    summary: 'Master everyday version control in tiny, risk-free steps.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Practice the 5 basic terminal commands',
        detail: 'Learn pwd, ls/dir, cd, mkdir, and clear so navigating folders in terminal feels natural.',
        timeEstimate: '35 mins',
        linkedTaskId: 'task-terminal',
        actionTab: 'roadmaps',
        actionLabel: 'View Terminal Guide'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Create your GitHub account & claim Student Pack',
        detail: 'Make a harmless test repository called my-first-steps and upload one README file.',
        timeEstimate: '30 mins',
        linkedTaskId: 'task-github-account',
        actionTab: 'roadmaps',
        actionLabel: 'Open GitHub Step'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Decode terms like Repo, Commit, Branch & Pull Request',
        detail: 'Check plain-English definitions in the Dictionary so Git errors never sound like a foreign language.',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'glossary',
        actionLabel: 'Open Dictionary'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Use git add, commit & push for your bio website',
        detail: 'Make small commits as you build your 1-page site — Git keeps a safety snapshot of every step.',
        timeEstimate: '1 hour',
        linkedTaskId: 'task-portfolio-site',
        actionTab: 'roadmaps',
        actionLabel: 'Start Site Project'
      }
    ]
  },
  'Connect with a verified first-generation senior mentor': {
    summary: 'Get honest advice from someone who started in your exact shoes.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Filter Mentors by your biggest challenge or topic',
        detail: 'Look for specialties like "Zero Prior Coding", "Imposter Syndrome", or "Scholarship Hunting".',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Browse Mentors'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Pick 1 mentor & prepare 2 honest questions',
        detail: 'Read their bio and jot down what confuses you most right now — no question is too basic.',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'See Sample Questions'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Pick a mentor whose background matches your goals',
        detail: 'Choose someone with similar interests or hurdles so you can ask candid questions without stress.',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Choose a Mentor'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Book a 15-minute coffee chat & take 1 action afterward',
        detail: 'Schedule your session in Find a Mentor and send a quick thank-you note after your chat.',
        timeEstimate: '15 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Book Coffee Chat'
      }
    ]
  },

  // Year 2
  'Build a full-stack CRUD application (React + Node.js API)': {
    summary: 'Go step-by-step from React components to a live full-stack app backed by a real database.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Learn React basics by building 3 reusable components',
        detail: 'Start with a Navbar, Card, and Form using Vite + React before touching any backend.',
        timeEstimate: '1–2 weeks',
        linkedTaskId: 'task-learn-react',
        actionTab: 'roadmaps',
        actionLabel: 'Open React Step'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Build a Node.js + Express REST API (GET, POST, DELETE)',
        detail: 'Create clean routes that handle JSON requests for a real problem like a scholarship or task tracker.',
        timeEstimate: '1–2 weeks',
        linkedTaskId: 'task-build-crud-app',
        actionTab: 'roadmaps',
        actionLabel: 'View API Guide'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Connect a database (MongoDB Atlas or PostgreSQL)',
        detail: 'Wire up persistent Create, Read, Update, and Delete operations so user data survives reloads.',
        timeEstimate: '1 week',
        linkedTaskId: 'task-build-crud-app',
        actionTab: 'roadmaps',
        actionLabel: 'Check Milestone 1'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Deploy live & write a standout GitHub README',
        detail: 'Host frontend + backend on free tiers and add screenshots plus a "What I Learned" section.',
        timeEstimate: '2–3 hours',
        linkedTaskId: 'task-build-resume-y2',
        actionTab: 'mentors',
        actionLabel: 'Get Project Feedback'
      }
    ]
  },
  'Make my first open source contribution on GitHub': {
    summary: 'Land your first merged Pull Request without getting overwhelmed by giant codebases.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Learn the Fork → Branch → Pull Request flow',
        detail: 'Practice making a harmless branch and opening a test Pull Request on a practice repository first.',
        timeEstimate: '45 mins',
        linkedTaskId: 'task-first-pr',
        actionTab: 'roadmaps',
        actionLabel: 'Open PR Guide'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Find 3 beginner issues labeled "good first issue"',
        detail: 'Filter beginner-friendly repositories or documentation projects you already use and understand.',
        timeEstimate: '45 mins',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'See Open Source Feed'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Comment on the issue before writing code',
        detail: 'Ask politely if the issue is still open — maintainers love proactive first-time contributors.',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Ask Advice in Q&A'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Submit your Pull Request & respond calmly to review notes',
        detail: 'Include a clear summary of what you fixed and link your merged PR on your Year 2 resume.',
        timeEstimate: '1–2 hours',
        linkedTaskId: 'task-first-pr',
        actionTab: 'roadmaps',
        actionLabel: 'Mark PR Complete'
      }
    ]
  },
  'Apply to sophomore exploratory programs (Google STEP / Microsoft Explore)': {
    summary: 'Prepare your resume and essays early so you hit Fall deadlines ahead of the crowd.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Upgrade to a project-first 1-page technical resume',
        detail: 'Lead with your best web/coding project, GitHub link, and measurable bullet points.',
        timeEstimate: '2 hours',
        linkedTaskId: 'task-build-resume-y2',
        actionTab: 'roadmaps',
        actionLabel: 'Open Resume Step'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Bookmark sophomore programs in Opportunities',
        detail: 'Save Google STEP, Microsoft Explore, UberSTAR, and CodePath tracks opening in Aug–Nov.',
        timeEstimate: '20 mins',
        linkedTaskId: 'task-apply-exploratory',
        actionTab: 'opportunities',
        actionLabel: 'Browse Programs'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Get a mentor to review your resume & short essays',
        detail: 'Book a quick Resume Review session so a senior catches weak verbs or missing metrics.',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Book Resume Review'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Submit applications early & start light DSA practice',
        detail: 'Apply even if you feel 70% ready, then practice easy array/hashmap questions for interviews.',
        timeEstimate: '3 hours',
        linkedTaskId: 'task-apply-exploratory',
        actionTab: 'opportunities',
        actionLabel: 'Track Applications'
      }
    ]
  },
  'Master basic data structures and problem solving (Arrays, HashMaps)': {
    summary: 'Build calm algorithmic intuition one pattern at a time.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Understand Arrays, Strings & HashMaps conceptually',
        detail: 'Make sure you know when to reach for a HashMap (fast O(1) lookup) before grinding problems.',
        timeEstimate: '3–4 hours',
        linkedTaskId: null,
        actionTab: 'glossary',
        actionLabel: 'Check CS Terms'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Solve 10 easy Array & HashMap problems cleanly',
        detail: 'Spend 25 minutes thinking on paper before checking hints, and trace every line by hand.',
        timeEstimate: '2 weeks',
        linkedTaskId: null,
        actionTab: 'roadmaps',
        actionLabel: 'Open Year 2 Roadmap'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Learn Two Pointers & Sliding Window patterns',
        detail: 'These two patterns unlock dozens of sophomore technical screening questions.',
        timeEstimate: '2 weeks',
        linkedTaskId: null,
        actionTab: 'roadmaps',
        actionLabel: 'View Study Plan'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Keep a plain-English "Patterns Notebook"',
        detail: 'Write 2 sentences explaining why each solution worked so you can review fast before interviews.',
        timeEstimate: '15 mins/day',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Discuss Patterns'
      }
    ]
  },
  'Find tech club leadership and sophomore scholarships': {
    summary: 'Turn campus community participation into real leadership and financial support.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Show up consistently to 1 tech or first-gen org for 3 weeks',
        detail: 'Attend GDSC, ACM, or SHPE/NSBE/RTC meetings regularly so officers recognize you.',
        timeEstimate: '1 hr/week',
        linkedTaskId: 'task-join-club',
        actionTab: 'roadmaps',
        actionLabel: 'View Club Guide'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Volunteer to help run 1 beginner workshop or event',
        detail: 'Offering to help with slides, check-in, or beginner Q&A is the fastest path to an officer role.',
        timeEstimate: '2 hours',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Discuss in Q&A'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Shortlist sophomore scholarships in Opportunities',
        detail: 'Filter for scholarships matching your degree and first-gen background and save deadlines.',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'Browse Scholarships'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Request recommendation letters 3 weeks before due dates',
        detail: 'Ask a club advisor or professor politely and share your resume plus key highlights.',
        timeEstimate: '20 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Get Mentor Tips'
      }
    ]
  },
  'Connect with an alumni mentor who transitioned from beginner to internship': {
    summary: 'Learn the exact stepping stones from someone who already crossed the gap.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Browse Mentors with non-traditional or beginner paths',
        detail: 'Look for alumni who started without high school coding and still landed internships.',
        timeEstimate: '15 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Find Mentors'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Book a 15-minute coffee chat with a verified mentor',
        detail: 'Share your current year and 1 project you are building so they can tailor advice fast.',
        timeEstimate: '10 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Book Coffee Chat'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Ask what made their Year 2 resume stand out',
        detail: 'Take notes on which project bullet points and application timing helped them most.',
        timeEstimate: '15 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Book Session'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Implement their #1 recommendation within 7 days',
        detail: 'Follow up with a quick update showing you applied their advice — that builds real mentorship.',
        timeEstimate: '2–3 hours',
        linkedTaskId: null,
        actionTab: 'roadmaps',
        actionLabel: 'Update Progress'
      }
    ]
  },

  // Year 3
  'Land a paid summer Software Engineering (SWE) internship': {
    summary: 'Combine a standout capstone, core interview patterns, and alumni referrals for maximum offers.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Ship & deploy 1 full-stack capstone project',
        detail: 'Solve a real problem with auth + database + clean README so recruiters see production-ready work.',
        timeEstimate: '4–6 weeks',
        linkedTaskId: 'task-capstone-project',
        actionTab: 'roadmaps',
        actionLabel: 'Open Capstone Step'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Master the 15 core NeetCode 150 interview patterns',
        detail: 'Focus deeply on HashMaps, Two Pointers, Sliding Window, Trees, and BFS/DFS for 1 hour/day.',
        timeEstimate: '6 weeks',
        linkedTaskId: 'task-dsa-basics',
        actionTab: 'roadmaps',
        actionLabel: 'View DSA Plan'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Get 3+ university alumni referrals before cold applying',
        detail: 'Reach out to university alumni on LinkedIn — referrals double or triple interview rates.',
        timeEstimate: '1 hr/week',
        linkedTaskId: 'task-alumni-outreach',
        actionTab: 'roadmaps',
        actionLabel: 'View Referral Step'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Complete 5 mock interviews & apply consistently Aug–Nov',
        detail: 'Practice thinking out loud under timer pressure so nerves never block what you already know.',
        timeEstimate: '5 hours',
        linkedTaskId: 'task-mock-interviews',
        actionTab: 'opportunities',
        actionLabel: 'Browse SWE Internships'
      }
    ]
  },
  'Master technical coding interview patterns (NeetCode 150 / LeetCode)': {
    summary: 'Learn repeatable problem-solving patterns instead of memorizing hundreds of random questions.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Complete Arrays, HashMaps & Two Pointers first',
        detail: 'Build speed on the most common screening questions before touching harder graph topics.',
        timeEstimate: '2 weeks',
        linkedTaskId: 'task-dsa-basics',
        actionTab: 'roadmaps',
        actionLabel: 'Open DSA Guide'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Practice Sliding Window, Stack & Binary Search',
        detail: 'Give each problem 25 focused minutes, then write a 2-line plain-English pattern summary.',
        timeEstimate: '2 weeks',
        linkedTaskId: 'task-dsa-basics',
        actionTab: 'roadmaps',
        actionLabel: 'Track Progress'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Tackle Trees, Recursion & BFS/DFS Graphs',
        detail: 'Draw recursion trees on paper so traversal logic clicks visually.',
        timeEstimate: '2–3 weeks',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Ask Q&A Tips'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Test patterns out loud in 5 live mock interviews',
        detail: 'Solving silently is different from explaining trade-offs live — practice talking as you type.',
        timeEstimate: '5 sessions',
        linkedTaskId: 'task-mock-interviews',
        actionTab: 'mentors',
        actionLabel: 'Book Mock Practice'
      }
    ]
  },
  'Build a complex full-stack capstone project with real users': {
    summary: 'Create your strongest interview talking point: a live app people actually use.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Pick your specialization & a real student problem',
        detail: 'Commit to Frontend, Backend, ML, or Cloud and scope 1 useful workflow instead of 10 half-baked features.',
        timeEstimate: '3–5 days',
        linkedTaskId: 'task-pick-specialization',
        actionTab: 'roadmaps',
        actionLabel: 'Choose Specialization'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Build authentication, database models & core API',
        detail: 'Ensure clean error handling, validation, and modular structure you can explain proudly.',
        timeEstimate: '3–4 weeks',
        linkedTaskId: 'task-capstone-project',
        actionTab: 'roadmaps',
        actionLabel: 'Open Capstone Guide'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Deploy live & onboard 5–10 friends or classmates',
        detail: 'Collect real feedback on bugs or confusing UI and measure usage or performance wins.',
        timeEstimate: '1–2 weeks',
        linkedTaskId: 'task-capstone-project',
        actionTab: 'roadmaps',
        actionLabel: 'Mark Milestone'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Turn real user metrics into 3 resume bullets',
        detail: 'Ask a mentor to critique your capstone README and resume pitch before recruiting starts.',
        timeEstimate: '2 hours',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Review With Mentor'
      }
    ]
  },
  'Get alumni referrals on LinkedIn for summer internship applications': {
    summary: 'Build warm alumni connections politely so human recruiters actually read your resume.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Make a list of 10 college alumni at target companies',
        detail: 'Search your university name + Software Engineer on LinkedIn — shared college roots boost replies.',
        timeEstimate: '45 mins',
        linkedTaskId: 'task-alumni-outreach',
        actionTab: 'roadmaps',
        actionLabel: 'View Referral Guide'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Prepare a short, polite 3-sentence intro message',
        detail: 'Mention your college, year, and ask for a quick 10-minute chat about their team (not a referral yet!).',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Ask a Mentor'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Hold 10-min coffee chats with genuine curiosity',
        detail: 'Ask about their team, day-to-day work, and what helped them prepare as a junior.',
        timeEstimate: '1–2 hours',
        linkedTaskId: 'task-alumni-outreach',
        actionTab: 'mentors',
        actionLabel: 'Practice With Mentor'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Send your 1-page resume & job link when asking for referral',
        detail: 'Make it effortless for them by pasting the exact Role ID and a 2-line summary of your fit.',
        timeEstimate: '20 mins',
        linkedTaskId: 'task-alumni-outreach',
        actionTab: 'roadmaps',
        actionLabel: 'Check Off Milestone'
      }
    ]
  },
  'Practice live mock technical interviews to conquer nerves': {
    summary: 'Turn silence and interview panic into structured, confident problem solving.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Practice narrating your thought process out loud solo',
        detail: 'Before coding any easy problem, explain your brute-force idea and edge cases aloud.',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'roadmaps',
        actionLabel: 'Open Interview Prep'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Book 1–2 low-stress practice sessions with a Mentor',
        detail: 'Verified first-gen mentors will give gentle, honest feedback on communication and pacing.',
        timeEstimate: '1 hour',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Find a Mentor'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Complete 3–5 timed peer or mentor mock interviews',
        detail: 'Alternate interviewing and being interviewed with a classmate or mentor to build calm under time limits.',
        timeEstimate: '4 hours',
        linkedTaskId: 'task-mock-interviews',
        actionTab: 'roadmaps',
        actionLabel: 'Track Mock Count'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Write 1 fix after every mock before your next one',
        detail: 'Fixing one habit each round (e.g., testing edge cases early) rapidly raises pass rates.',
        timeEstimate: '15 mins',
        linkedTaskId: 'task-mock-interviews',
        actionTab: 'community',
        actionLabel: 'Share Tips in Q&A'
      }
    ]
  },
  'Attend tech conferences and find diversity fellowships (e.g. GHC / Rewriting the Code)': {
    summary: 'Tap into supportive communities and conference career fairs that actively hire juniors.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Shortlist diversity fellowships & conferences in Opportunities',
        detail: 'Check Rewriting the Code, ColorStack, SHPE, NSBE, and Grace Hopper scholarship timelines.',
        timeEstimate: '25 mins',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'Browse Fellowships'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Apply for conference travel & ticket scholarships early',
        detail: 'Most major tech conferences open student scholarship funding 2–4 months before the event.',
        timeEstimate: '1–2 hours',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'Save Deadlines'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Polish your 1-page resume & 30-second intro pitch',
        detail: 'Upload your resume to conference resume databases as soon as they open — interviews get booked early.',
        timeEstimate: '1 hour',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Review With Mentor'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Follow up with recruiters & peers within 48 hours',
        detail: 'Send a brief LinkedIn follow-up while conversations are fresh.',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Share Notes in Q&A'
      }
    ]
  },

  // Year 4
  'Secure multiple full-time New Grad SWE offers': {
    summary: 'Run a focused, repeatable new grad search with referrals and calm offer comparison.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Build your curated 30–40 company target list',
        detail: 'Mix dream tech, high-paying mid-size companies, and startups so you aren’t betting on 5 logos.',
        timeEstimate: '3 hours',
        linkedTaskId: 'task-target-company-list',
        actionTab: 'roadmaps',
        actionLabel: 'Open Year 4 Roadmap'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Refresh core DSA patterns & new grad System Design basics',
        detail: 'Review HashMaps, Trees, Graphs, plus basic caching/databases for final-round loops.',
        timeEstimate: '3–4 weeks',
        linkedTaskId: 'task-dsa-basics',
        actionTab: 'roadmaps',
        actionLabel: 'Review Prep Guide'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Activate alumni & past internship contacts for referrals',
        detail: 'New grad openings fill fast in Aug–Oct; apply with referrals as soon as roles open.',
        timeEstimate: '2 hrs/week',
        linkedTaskId: 'task-alumni-outreach',
        actionTab: 'roadmaps',
        actionLabel: 'Open Referral Guide'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Compare offers & evaluate role fit before signing',
        detail: 'Never rush a same-day signature — ask for a few days to review growth, team support, and location.',
        timeEstimate: '2 hours',
        linkedTaskId: 'task-target-company-list',
        actionTab: 'opportunities',
        actionLabel: 'See New Grad Roles'
      }
    ]
  },
  'Evaluate full-time offers & company growth opportunities': {
    summary: 'Compare written offers calmly across learning, team culture, location, and long-term growth.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Get the complete offer details in writing first',
        detail: 'Express genuine excitement on the call, request the written offer packet, and ask for a few days to review.',
        timeEstimate: '15 mins',
        linkedTaskId: null,
        actionTab: 'roadmaps',
        actionLabel: 'Open Year 4 Roadmap'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Score each role on learning, mentorship & stability',
        detail: 'Compare engineering onboarding, manager support, tech stack, and relocation or hybrid expectations.',
        timeEstimate: '45 mins',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'Review New Grad Roles'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Talk through trade-offs with a verified first-gen mentor',
        detail: 'A 15-minute review with someone in industry helps spot red flags and clarify which team sets you up best.',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Book Mentor Chat'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Accept confidently & prepare your first 90 days',
        detail: 'Confirm your start date, thank everyone who referred you, and focus on a smooth college-to-work transition.',
        timeEstimate: '20 mins',
        linkedTaskId: 'task-mentor-juniors',
        actionTab: 'roadmaps',
        actionLabel: 'Check Off Task'
      }
    ]
  },
  'Master system design and production software engineering': {
    summary: 'Bridge the gap between college assignments and real-world production systems.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Learn core infrastructure building blocks',
        detail: 'Understand APIs, caching (Redis), load balancers, SQL indexing, and async queues in plain English.',
        timeEstimate: '1 week',
        linkedTaskId: null,
        actionTab: 'glossary',
        actionLabel: 'Check System Terms'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Walk through 3 classic designs (URL Shortener, Chat, Feed)',
        detail: 'Sketch data flow, bottlenecks, and trade-offs on paper in 25-minute practice blocks.',
        timeEstimate: '2 weeks',
        linkedTaskId: null,
        actionTab: 'roadmaps',
        actionLabel: 'Open Year 4 Plan'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Add automated tests, logging & CI/CD to a GitHub project',
        detail: 'Production habits like GitHub Actions and structured error logs impress senior interviewers.',
        timeEstimate: '4–6 hours',
        linkedTaskId: null,
        actionTab: 'roadmaps',
        actionLabel: 'View Roadmap'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Practice explaining trade-offs clearly with a mentor',
        detail: 'Great system design is about why you chose X over Y, not memorizing buzzwords.',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Find Senior Mentor'
      }
    ]
  },
  'Build a curated 30-company target list for new grad applications': {
    summary: 'Replace random stress-applying with a prioritized list that maximizes response rate.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Pick 5–10 dream, 15–20 mid-size & 5–10 startup companies',
        detail: 'Mid-size companies (100–2,000 staff) often move faster and value first-gen grit hugely.',
        timeEstimate: '1–2 hours',
        linkedTaskId: 'task-target-company-list',
        actionTab: 'roadmaps',
        actionLabel: 'Open Company Strategy'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Verify compensation & hiring timelines for each company',
        detail: 'Check company career pages and job postings to note New Grad opening dates so nothing catches you off guard.',
        timeEstimate: '1 hour',
        linkedTaskId: 'task-target-company-list',
        actionTab: 'opportunities',
        actionLabel: 'Check New Grad Feed'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Find 1 alumni or first-gen contact per top-tier target',
        detail: 'Send polite LinkedIn messages before submitting so your application can get referred.',
        timeEstimate: '1–2 hours',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Connect With Mentors'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Apply to 5–8 companies per week with tailored bullets',
        detail: 'Track application status, follow-ups, and interviews in one simple spreadsheet.',
        timeEstimate: '2 hrs/week',
        linkedTaskId: 'task-target-company-list',
        actionTab: 'roadmaps',
        actionLabel: 'Mark Task Done'
      }
    ]
  },
  'Become a mentor to guide younger first-gen students': {
    summary: 'Pass along the unwritten college playbook you wish you had in Semester 1.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Write down 3 real mistakes & wins from your college years',
        detail: 'Honest stories about feeling lost in Year 1 help freshmen far more than polished highlight reels.',
        timeEstimate: '20 mins',
        linkedTaskId: 'task-mentor-juniors',
        actionTab: 'roadmaps',
        actionLabel: 'Open Mentor Step'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Answer 2 beginner questions in Safe Q&A',
        detail: 'Share practical, plain-English tips where freshmen ask questions without fear of judgment.',
        timeEstimate: '20 mins',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Open Safe Q&A'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Explore the Verified Mentor directory & guidelines',
        detail: 'See how senior & alumni mentors structure 15-minute coffee chats and async reviews.',
        timeEstimate: '15 mins',
        linkedTaskId: 'task-mentor-juniors',
        actionTab: 'mentors',
        actionLabel: 'View Mentors Tab'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Publish a short LinkedIn post about your first-gen journey',
        detail: 'Help younger students find you and show recruiters your leadership and empathy.',
        timeEstimate: '45 mins',
        linkedTaskId: 'task-write-your-story',
        actionTab: 'roadmaps',
        actionLabel: 'See Writing Guide'
      }
    ]
  },
  'Prepare for the transition from college student to full-time engineer': {
    summary: 'Step into your first full-time engineering role confident in both tech and workplace norms.',
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Share your first-gen story & network on LinkedIn',
        detail: 'Celebrate your milestones publicly and connect with classmates and mentors before graduation.',
        timeEstimate: '45 mins',
        linkedTaskId: 'task-write-your-story',
        actionTab: 'roadmaps',
        actionLabel: 'Open Story Task'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Demystify workplace terms (Standup, PR Review, Sprint, 1:1)',
        detail: 'Review everyday corporate/engineering vocabulary so your first week feels familiar.',
        timeEstimate: '15 mins',
        linkedTaskId: null,
        actionTab: 'glossary',
        actionLabel: 'Open Dictionary'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Plan your first-paycheck budget, 401(k) match & relocation',
        detail: 'Check benefits guides early so you don’t leave free employer retirement matching behind.',
        timeEstimate: '1 hour',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Ask Alumni in Q&A'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Stay plugged into your first-gen mentor & peer circle',
        detail: 'Ask questions early during onboarding — great engineers ask smart questions within 30 minutes.',
        timeEstimate: 'Ongoing',
        linkedTaskId: 'task-mentor-juniors',
        actionTab: 'mentors',
        actionLabel: 'Stay Connected'
      }
    ]
  }
};

function buildFallbackGoalSteps(goalText = '', studentYear = 1) {
  const g = goalText.toLowerCase();

  if (g.includes('scholarship') || g.includes('tuition') || g.includes('grant') || g.includes('financial')) {
    return GOAL_STEP_PLANS['Find freshman scholarships to pay for tuition/books'];
  }
  if (g.includes('open source') || g.includes('pull request') || g.includes('pr')) {
    return GOAL_STEP_PLANS['Make my first open source contribution on GitHub'];
  }
  if (g.includes('internship') || g.includes('swe') || g.includes('job') || g.includes('offer')) {
    return studentYear >= 4
      ? GOAL_STEP_PLANS['Secure multiple full-time New Grad SWE offers']
      : studentYear === 3
        ? GOAL_STEP_PLANS['Land a paid summer Software Engineering (SWE) internship']
        : GOAL_STEP_PLANS['Apply to sophomore exploratory programs (Google STEP / Microsoft Explore)'];
  }
  if (g.includes('mentor') || g.includes('alumni') || g.includes('referral')) {
    return studentYear >= 3
      ? GOAL_STEP_PLANS['Get alumni referrals on LinkedIn for summer internship applications']
      : GOAL_STEP_PLANS['Connect with a verified first-generation senior mentor'];
  }
  if (g.includes('project') || g.includes('react') || g.includes('crud') || g.includes('capstone') || g.includes('github')) {
    return studentYear >= 3
      ? GOAL_STEP_PLANS['Build a complex full-stack capstone project with real users']
      : studentYear === 2
        ? GOAL_STEP_PLANS['Build a full-stack CRUD application (React + Node.js API)']
        : GOAL_STEP_PLANS['Build my first real project and put it on GitHub'];
  }
  if (g.includes('interview') || g.includes('leetcode') || g.includes('dsa') || g.includes('pattern')) {
    return GOAL_STEP_PLANS['Master technical coding interview patterns (NeetCode 150 / LeetCode)'];
  }
  if (g.includes('professor') || g.includes('research') || g.includes('office hours')) {
    return GOAL_STEP_PLANS['Learn how to ask professors questions without feeling awkward'];
  }

  return {
    summary: `A clear 4-step sequence tailored for Year ${studentYear} to help you reach "${goalText}".`,
    steps: [
      {
        stepNumber: 1,
        phase: 'Do First',
        title: 'Break this goal into 1 small starting milestone',
        detail: `Check your Year ${studentYear} Roadmap to pick the single easiest foundational task connected to this goal.`,
        timeEstimate: '20 mins',
        linkedTaskId: null,
        actionTab: 'roadmaps',
        actionLabel: 'Open Roadmap'
      },
      {
        stepNumber: 2,
        phase: 'Do Second',
        title: 'Gather free templates, terms & resources',
        detail: 'Check the English Dictionary and Opportunities feed so you don’t waste time decoding jargon or paid courses.',
        timeEstimate: '30 mins',
        linkedTaskId: null,
        actionTab: 'opportunities',
        actionLabel: 'Explore Resources'
      },
      {
        stepNumber: 3,
        phase: 'Do Third',
        title: 'Build visible proof or submit your first attempt',
        detail: 'Create a small tangible output (a project repo, application draft, or milestone check-in) within the next 7 days.',
        timeEstimate: '2–4 hours',
        linkedTaskId: null,
        actionTab: 'community',
        actionLabel: 'Ask Tips in Q&A'
      },
      {
        stepNumber: 4,
        phase: 'Then Finish',
        title: 'Get feedback from a verified First-Gen Mentor',
        detail: 'Share your progress in a 15-minute mentor chat or Safe Q&A to polish the final result.',
        timeEstimate: '15–30 mins',
        linkedTaskId: null,
        actionTab: 'mentors',
        actionLabel: 'Find a Mentor'
      }
    ]
  };
}

export function isPresetGoal(goalText = '') {
  return Object.prototype.hasOwnProperty.call(GOAL_STEP_PLANS, String(goalText || '').trim());
}

function attachCustomStepIds(plan, goalText) {
  return {
    ...plan,
    steps: (plan.steps || []).filter(Boolean).map((step, idx) => ({
      ...step,
      linkedTaskId: step.linkedTaskId || buildCustomStepTaskId(goalText, step.stepNumber || idx + 1)
    }))
  };
}

export function generateGoalActionPlans(goals = [], studentYear = 1, customGoalPlans = {}) {
  const cleanGoals = (Array.isArray(goals) ? goals : [])
    .map(g => String(g || '').trim())
    .filter(Boolean);

  return cleanGoals.map(goal => {
    const presetPlan = GOAL_STEP_PLANS[goal];
    if (presetPlan) {
      return {
        goal,
        summary: presetPlan.summary,
        steps: (presetPlan.steps || []).filter(Boolean),
        isCustom: false,
        isAiGenerated: false
      };
    }

    const cachedCustom = customGoalPlans?.[goal];
    if (cachedCustom && Array.isArray(cachedCustom.steps) && cachedCustom.steps.length > 0) {
      const normalized = attachCustomStepIds(cachedCustom, goal);
      return {
        goal,
        summary: normalized.summary,
        steps: normalized.steps,
        isCustom: true,
        isAiGenerated: !!cachedCustom.isAiGenerated,
        provider: cachedCustom.provider || null,
        generatedAt: cachedCustom.generatedAt || null
      };
    }

    const fallbackPlan = attachCustomStepIds(buildFallbackGoalSteps(goal, studentYear), goal);
    return {
      goal,
      summary: fallbackPlan.summary,
      steps: fallbackPlan.steps,
      isCustom: true,
      isAiGenerated: false
    };
  });
}

export function getStudentYear(semesterStr = '') {
  const sem = (semesterStr || '').toLowerCase();
  if (sem.includes('semester 3') || sem.includes('semester 4') || sem.includes('sophomore') || sem.includes('2nd') || sem.includes('year 2')) {
    return 2;
  }
  if (sem.includes('semester 5') || sem.includes('semester 6') || sem.includes('junior') || sem.includes('3rd') || sem.includes('year 3')) {
    return 3;
  }
  if (sem.includes('semester 7') || sem.includes('semester 8') || sem.includes('senior') || sem.includes('4th') || sem.includes('year 4')) {
    return 4;
  }
  return 1; // Default to freshman
}

export async function generateRecommendations(profile) {
  const studentYear = getStudentYear(profile.semester);
  const isBeginner = profile.skillLevel === 'absolute_beginner' || 
    (profile.currentSkills && profile.currentSkills.includes('None yet'));

  const wantsInternship = (profile.goals || []).some(g => g.toLowerCase().includes('intern') || g.toLowerCase().includes('job'));
  const wantsScholarship = (profile.goals || []).some(g => g.toLowerCase().includes('scholarship') || g.toLowerCase().includes('grant'));
  const strugglesWithQuestions = (profile.challenges || []).some(c => c.toLowerCase().includes('awkward') || c.toLowerCase().includes('asking') || c.toLowerCase().includes('imposter'));
  const hasFinancialPressure = (profile.challenges || []).some(c => c.toLowerCase().includes('financial') || c.toLowerCase().includes('work'));

  let primaryGoal = '';
  let semesterWhy = '';
  let whatToIgnore = [];
  let immediateNextAction = '';
  let immediateNextActionTab = 'roadmaps';
  let recommendedSkills = [];

  const goalActionPlans = generateGoalActionPlans(
    profile.goals || [],
    studentYear,
    profile.customGoalPlans || {}
  );

  // ════════════════════════════════════════════════════════════
  // 1. YEAR-SPECIFIC SEMESTER FOCUS & TAILORED SKILLS
  // ════════════════════════════════════════════════════════════
  if (studentYear === 1) {
    // ── YEAR 1: FRESHMAN ──
    primaryGoal = 'Build Foundation Confidence: 1 Language + Git + 1 Clickable Project';
    semesterWhy = 'In your first year, the biggest trap is trying to learn 10 different tools. If you master one language basics and can show one working project on GitHub, you will be ahead of 80% of your peers.';
    immediateNextAction = 'Complete Milestone 1: Install VS Code and create your GitHub account.';
    whatToIgnore = [
      'Ignore LeetCode Hard/Medium problem grinding (it causes unnecessary panic).',
      'Do not try to learn AI, Cloud, and Web all at the same time.',
      'Ignore 3-page tech resumes; a clean 1-page resume with coursework is perfect.',
      'Do not worry if your classmates sound like they know everything. Most are bluffing.'
    ];

    recommendedSkills = [
      {
        name: 'Git & GitHub Basics',
        tag: 'Critical Foundation',
        why: 'Recruiters and future teammates want to see your code. It acts as your public proof of work.',
        commitment: '2 hours / week',
        freeResource: 'GitHub Starter Repo & Commit Practice'
      },
      {
        name: profile.interests?.includes('Web Development') ? 'HTML, CSS & Basic JavaScript' : 'Python Programming Fundamentals',
        tag: 'Core Coding Language',
        why: 'Writing clean loops, conditionals, and functions in one language gives you confidence across any college course.',
        commitment: '3-4 hours / week',
        freeResource: 'Small Self-Built Coding Exercises & Mini Apps'
      },
      {
        name: strugglesWithQuestions ? 'Professional College Communication' : 'Problem Solving & Logic',
        tag: 'Hidden Curriculum Superpower',
        why: strugglesWithQuestions 
          ? 'Learning to ask professors and seniors for help without feeling awkward unlocks research opportunities, scholarships, and better grades.'
          : 'Breaking down large problems into small, bite-sized tasks.',
        commitment: '1 hour / week',
        freeResource: 'CluedUp Email Generator & Office Hours Guide'
      }
    ];

  } else if (studentYear === 2) {
    // ── YEAR 2: SOPHOMORE ──
    primaryGoal = 'Level Up: Full-Stack Web App + Open Source PR + Sophomore Internships';
    semesterWhy = 'You have the coding basics down. In Year 2, focus on building interactive full-stack web applications with databases, submitting your first open source pull request, and targeting early sophomore programs.';
    immediateNextAction = 'Build a full-stack CRUD application (React + Node.js API) and apply to sophomore programs like Google STEP.';
    whatToIgnore = [
      'Avoid tutorial hell — do NOT watch 40-hour video courses without typing your own code.',
      'Do NOT switch languages again — deepen your knowledge in one stack (e.g. MERN or Python).',
      'Ignore job postings requiring 3+ years experience; target Sophomore programs.',
      'Do NOT pay for certificates — deployed projects on GitHub matter 10x more.'
    ];

    recommendedSkills = [
      {
        name: 'Full-Stack Web Development (React & Node.js API)',
        tag: 'Modern Stack',
        why: 'Building full-stack apps with databases proves to recruiters you understand client-server architecture.',
        commitment: '4-5 hours / week',
        freeResource: 'React + Node.js CRUD Practice Project'
      },
      {
        name: 'Data Structures Foundations (Arrays, HashMaps, Two-Pointers)',
        tag: 'Core Problem Solving',
        why: 'Start building algorithmic intuition with the basic data structures used in sophomore technical interviews.',
        commitment: '3 hours / week',
        freeResource: 'NeetCode Beginner DSA Roadmap'
      },
      {
        name: 'Collaborative Git & Open Source PRs',
        tag: 'Industry Workflow',
        why: 'Learn branching, resolving merge conflicts, and contributing code to real repositories like professional engineers.',
        commitment: '2 hours / week',
        freeResource: 'Fork, Branch & Pull Request Workflow Practice'
      }
    ];

  } else if (studentYear === 3) {
    // ── YEAR 3: JUNIOR (CRITICAL SWE RECRUITING YEAR) ──
    primaryGoal = 'SWE Internship Recruiting: LeetCode Patterns + Capstone Project + Alumni Referrals';
    semesterWhy = 'As a 3rd year student, your #1 mission is landing a paid summer Software Engineering internship. Top companies evaluate juniors on core coding interview patterns, full-stack capstone projects, and internal alumni referrals.';
    immediateNextAction = 'Master NeetCode 150 Core Patterns (Two Pointers, Trees, HashMaps) & complete 5 peer mock interviews.';
    whatToIgnore = [
      'Do NOT waste time on beginner tutorials like "What is a variable or loop?" — you are past that!',
      'Do NOT learn Git from scratch — you should already use Git naturally for your projects.',
      'Do NOT blindly apply to 200 jobs online without reaching out to alumni for referrals.',
      'Do NOT wait to "feel 100% ready" to interview — mock practice is how readiness is built.'
    ];

    recommendedSkills = [
      {
        name: 'Technical Interview Patterns (NeetCode 150)',
        tag: 'Recruiting Priority',
        why: '90% of SWE interviews test the same 15 patterns (Two Pointers, HashMaps, BFS/DFS, Trees). Grinding patterns beats memorizing random questions.',
        commitment: '5-6 hours / week',
        freeResource: 'NeetCode.io 150 Practice Roadmap'
      },
      {
        name: 'Full-Stack Capstone Project & Cloud Deployment',
        tag: 'Resume Differentiator',
        why: 'A deployed project with authentication, database indexing, and external APIs sets you apart from peers with toy projects.',
        commitment: '4-5 hours / week',
        freeResource: 'Full-Stack Production App Architecture Guide'
      },
      {
        name: 'Technical Communication & Mock Interviews',
        tag: 'Offer Closer',
        why: 'Most rejections happen due to silent coding and nervousness. Speaking your thought process out loud doubles your offer rate.',
        commitment: '2-3 hours / week',
        freeResource: 'Peer & Verified Mentor Mock Interviews'
      }
    ];

  } else {
    // ── YEAR 4: SENIOR ──
    primaryGoal = 'Career Launch: Full-Time Job Offers + System Design + Senior Mentorship';
    semesterWhy = 'In your final year, your focus shifts to securing full-time new grad offers, evaluating role fit and growth opportunities, and mentoring younger first-gen students.';
    immediateNextAction = 'Build your 30-company target list, strengthen system design fundamentals, and sign up as a mentor.';
    whatToIgnore = [
      'Do NOT waste time on beginner tutorials or basic Git/GitHub.',
      'Do NOT rush into signing an offer without reviewing the written details and team fit.',
      'Do NOT compare offers publicly with peers.',
      'Do NOT stop coding once you receive an offer — your first 6 months set your career path.'
    ];

    recommendedSkills = [
      {
        name: 'Offer Evaluation & Role Fit',
        tag: 'Career Decision',
        why: 'Evaluating onboarding support, team stability, and growth potential helps you pick the best launchpad for your career.',
        commitment: '1-2 hours / week',
        freeResource: 'Written Offer Checklist & Mentor Review'
      },
      {
        name: 'System Design & Production Engineering',
        tag: 'Senior Transition',
        why: 'Learn caching, database indexing, microservices, and CI/CD pipelines to excel during your first 90 days as a full-time engineer.',
        commitment: '4 hours / week',
        freeResource: 'Core System Design Architecture Notes'
      },
      {
        name: 'Mentorship & First-Gen Leadership',
        tag: 'Giving Back',
        why: 'Demystify college for rising freshmen. The students you mentor will become your future professional network.',
        commitment: '1-2 hours / week',
        freeResource: 'CluedUp Mentor Toolkit'
      }
    ];
  }

  // Override static year defaults dynamically based on the exact goals selected in Year Settings
  if (goalActionPlans.length > 0) {
    const leadPlan = goalActionPlans[0];
    const firstStep = leadPlan.steps?.[0];
    const extraGoals = goalActionPlans.slice(1).map(p => p.goal);

    if (goalActionPlans.length === 1) {
      primaryGoal = leadPlan.goal;
      semesterWhy = leadPlan.summary;
    } else if (goalActionPlans.length === 2) {
      primaryGoal = `${leadPlan.goal} + ${goalActionPlans[1].goal}`;
      semesterWhy = `${leadPlan.summary} You are also prioritizing: ${extraGoals.join(' • ')}.`;
    } else {
      primaryGoal = `${leadPlan.goal} + ${goalActionPlans[1].goal} (+${goalActionPlans.length - 2} more)`;
      semesterWhy = `${leadPlan.summary} You are also prioritizing: ${extraGoals.join(' • ')}.`;
    }

    if (firstStep) {
      immediateNextAction = `${firstStep.title} — ${firstStep.detail}`;
      immediateNextActionTab = firstStep.actionTab || 'roadmaps';
    }
  }

  // ════════════════════════════════════════════════════════════
  // 2. RECOMMENDED ROADMAP, OPPORTUNITIES & MENTORS (Parallel DB fetch)
  // ════════════════════════════════════════════════════════════
  const [allRoadmaps, allOpps, allMentors] = await Promise.all([
    db.getRoadmaps(),
    db.getOpportunities(),
    db.getMentors()
  ]);

  const selectedRoadmap = allRoadmaps.find(r => r.targetYear === studentYear) || allRoadmaps[0] || {
    id: `roadmap-year-${studentYear}`,
    title: `Year ${studentYear} Roadmap`,
    targetYear: studentYear,
    estimatedTime: '',
    milestones: []
  };

  // ════════════════════════════════════════════════════════════
  // 3. FILTER & SCORE OPPORTUNITIES FOR THIS YEAR
  // ════════════════════════════════════════════════════════════
  const scoredOpps = allOpps.map(opp => {
    let score = 0;
    const oppTags = opp.tags || [];

    // General first-gen boost
    if (oppTags.includes('first_gen')) score += 3;

    // Year-specific scoring
    if (studentYear === 1 && (oppTags.includes('1st_semester') || oppTags.includes('2nd_semester') || oppTags.includes('freshman'))) {
      score += 6;
    } else if (studentYear === 2 && (oppTags.includes('2nd_semester') || oppTags.includes('sophomore') || oppTags.includes('rotational') || oppTags.includes('open_source'))) {
      score += 6;
    } else if (studentYear === 3 && (oppTags.includes('junior') || oppTags.includes('year_3') || oppTags.includes('tech') || oppTags.includes('fellowship') || oppTags.includes('internship'))) {
      score += 6;
      // Demote freshman-only programs for juniors
      if (opp.targetAudience?.toLowerCase().includes('1st') && !opp.targetAudience?.toLowerCase().includes('3rd') && !opp.targetAudience?.toLowerCase().includes('all')) {
        score -= 5;
      }
    } else if (studentYear === 4 && (oppTags.includes('senior') || oppTags.includes('year_4') || oppTags.includes('full_time') || oppTags.includes('fellowship'))) {
      score += 6;
      // Demote freshman-only programs for seniors
      if (opp.targetAudience?.toLowerCase().includes('1st') || opp.targetAudience?.toLowerCase().includes('freshman')) {
        score -= 6;
      }
    }

    if (hasFinancialPressure && (opp.type === 'scholarship' || (opp.awardOrStipend && opp.awardOrStipend.includes('$')))) {
      score += 3;
    }
    if (wantsInternship && (opp.type === 'internship' || opp.type === 'open_source')) {
      score += 3;
    }
    if (wantsScholarship && opp.type === 'scholarship') {
      score += 3;
    }

    return { ...opp, matchScore: score };
  }).sort((a, b) => b.matchScore - a.matchScore);

  // ════════════════════════════════════════════════════════════
  // 4. FILTER & SCORE MENTORS FOR THIS YEAR
  // ════════════════════════════════════════════════════════════
  const scoredMentors = allMentors.map(mentor => {
    let score = 0;
    if (mentor.isFirstGen) score += 3;

    const specs = (mentor.specialties || []).map(s => s.toLowerCase());

    if (studentYear === 1) {
      if (specs.some(s => s.includes('imposter') || s.includes('professor') || s.includes('zero prior'))) score += 4;
    } else if (studentYear === 2) {
      if (specs.some(s => s.includes('github') || s.includes('react') || s.includes('non-traditional'))) score += 4;
    } else if (studentYear === 3) {
      if (specs.some(s => s.includes('resume') || s.includes('web dev') || s.includes('cold outreach') || s.includes('interview'))) score += 5;
    } else if (studentYear === 4) {
      if (specs.some(s => s.includes('balancing') || s.includes('cold outreach') || s.includes('resume'))) score += 4;
    }

    return { ...mentor, matchScore: score };
  }).sort((a, b) => b.matchScore - a.matchScore);

  const yearTitles = {
    1: '1st Year (Freshman)',
    2: '2nd Year (Sophomore)',
    3: '3rd Year (Junior)',
    4: '4th Year (Senior)'
  };

  return {
    studentSummary: {
      name: profile.name,
      semester: profile.semester,
      degree: profile.degree,
      studentYear,
      isFirstGen: profile.isFirstGen,
      careerStatus: profile.careerChoiceStatus
    },
    semesterFocus: {
      primaryGoal,
      whyThisMatters: semesterWhy,
      immediateNextAction,
      immediateNextActionTab,
      selectedGoals: goalActionPlans.map(p => p.goal),
      whatToIgnore
    },
    goalActionPlans,
    recommendedSkills,
    recommendedRoadmap: {
      id: selectedRoadmap.id,
      title: selectedRoadmap.title,
      targetYear: selectedRoadmap.targetYear,
      estimatedTime: selectedRoadmap.estimatedTime,
      totalMilestones: selectedRoadmap.milestones?.length || 0,
      firstMilestone: selectedRoadmap.milestones?.[0]
    },
    topOpportunities: scoredOpps.slice(0, 4),
    topMentors: scoredMentors.slice(0, 3),
    aiConfigured: isAiConfigured(),
    encouragementNote: `You are in your ${yearTitles[studentYear] || 'college journey'}, ${profile?.name ? profile.name.split(' ')[0] : 'Student'}. Every milestone you complete sets a new standard for your family. Focus on the high-leverage goals for this year and keep moving forward!`
  };
}
