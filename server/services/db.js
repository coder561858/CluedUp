import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase } from '../config/database.js';
import {
  UserModel,
  AppStateModel,
  RoadmapModel,
  OpportunityModel,
  MentorModel,
  GlossaryTermModel,
  QuestionModel
} from '../models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '../data');
const storeFile = path.join(dataDir, 'store.json');

// Default student profiles across all 4 years for quick 1-click test login
const demoUsers = [
  {
    id: 'user-alex-y1',
    email: 'alex@firstgen.edu',
    password: 'password123',
    name: 'Alex Rivera',
    avatar: 'A',
    roleTag: 'Year 1 (Freshman)',
    profile: {
      id: 'user-alex-y1',
      name: 'Alex Rivera',
      email: 'alex@firstgen.edu',
      isFirstGen: true,
      degree: 'Computer Science (B.S.)',
      semester: 'Semester 1 (Freshman / 1st Year)',
      careerChoiceStatus: 'exploring',
      targetCareer: 'Software Engineering / Web Tech',
      skillLevel: 'absolute_beginner',
      interests: ['Web Development', 'Building Projects', 'Open Source'],
      currentSkills: ['None yet'],
      goals: [
        'Build my first real project and put it on GitHub',
        'Find freshman scholarships to pay for tuition/books'
      ],
      challenges: [
        'First in family to attend college',
        'Feeling imposter syndrome compared to classmates who coded in high school'
      ],
      completedTasks: ['task-vscode'],
      bookmarkedOpportunities: ['opp-google-step', 'opp-generation-google'],
      savedMentors: ['mentor-arjun'],
      bookedSessions: []
    }
  },
  {
    id: 'user-marcus-y2',
    email: 'marcus@firstgen.edu',
    password: 'password123',
    name: 'Marcus Chen',
    avatar: 'M',
    roleTag: 'Year 2 (Sophomore)',
    profile: {
      id: 'user-marcus-y2',
      name: 'Marcus Chen',
      email: 'marcus@firstgen.edu',
      isFirstGen: true,
      degree: 'Software Engineering',
      semester: 'Semester 3 (Sophomore / 2nd Year)',
      careerChoiceStatus: 'know',
      targetCareer: 'Frontend & Full-Stack Engineering',
      skillLevel: 'beginner',
      interests: ['Web Development', 'Open Source Software'],
      currentSkills: ['HTML/CSS', 'Basic JavaScript', 'Git'],
      goals: [
        'Build a full-stack CRUD application (React + Node.js API)',
        'Apply to sophomore exploratory programs (Google STEP / Microsoft Explore)'
      ],
      challenges: [
        'Financial pressure / need to balance study with paid work',
        'No family members in tech or corporate careers'
      ],
      completedTasks: ['task-vscode', 'task-terminal', 'task-github-account', 'task-portfolio-site'],
      bookmarkedOpportunities: ['opp-microsoft-explore', 'opp-outreachy'],
      savedMentors: ['mentor-rohan'],
      bookedSessions: []
    }
  },
  {
    id: 'user-ananya-y3',
    email: 'ananya@firstgen.edu',
    password: 'password123',
    name: 'Ananya Sharma',
    avatar: 'A',
    roleTag: 'Year 3 (Junior)',
    profile: {
      id: 'user-ananya-y3',
      name: 'Ananya Sharma',
      email: 'ananya@firstgen.edu',
      isFirstGen: true,
      degree: 'Computer Science (B.S.)',
      semester: 'Junior (3rd Year)',
      careerChoiceStatus: 'know',
      targetCareer: 'Software Engineering (SWE)',
      skillLevel: 'intermediate',
      interests: ['Web Development', 'AI & Machine Learning', 'Cloud & Infrastructure'],
      currentSkills: ['React', 'Node.js', 'Python', 'Git/GitHub', 'SQL'],
      goals: [
        'Land a paid summer Software Engineering (SWE) internship',
        'Master technical coding interview patterns (NeetCode 150 / LeetCode)',
        'Build a complex full-stack capstone project with real users'
      ],
      challenges: [
        'Feeling imposter syndrome during technical coding interviews',
        'No family connections for job referrals'
      ],
      completedTasks: [
        'task-vscode', 'task-terminal', 'task-github-account',
        'task-portfolio-site', 'task-micro-project',
        'task-learn-react', 'task-build-crud-app', 'task-build-resume-y2'
      ],
      bookmarkedOpportunities: ['opp-swe-summer-intern', 'opp-ghc-scholarship', 'opp-palantir-future'],
      savedMentors: ['mentor-arjun'],
      bookedSessions: [
        {
          id: 'book-junior-1',
          mentorId: 'mentor-arjun',
          mentorName: 'Arjun Mehta',
          type: '15-min Coffee Chat',
          date: 'Tomorrow at 4:30 PM EST',
          status: 'Confirmed',
          topic: 'Junior technical interview prep & resume critique for SWE internships'
        }
      ]
    }
  },
  {
    id: 'user-diego-y4',
    email: 'diego@firstgen.edu',
    password: 'password123',
    name: 'Diego Rodriguez',
    avatar: 'D',
    roleTag: 'Year 4 (Senior)',
    profile: {
      id: 'user-diego-y4',
      name: 'Diego Rodriguez',
      email: 'diego@firstgen.edu',
      isFirstGen: true,
      degree: 'Computer Science & Systems',
      semester: 'Senior (4th Year)',
      careerChoiceStatus: 'know',
      targetCareer: 'Full-Time Software Engineer',
      skillLevel: 'intermediate',
      interests: ['Cloud & Infrastructure', 'System Design', 'Web Development'],
      currentSkills: ['React', 'Node.js', 'TypeScript', 'Docker', 'AWS'],
      goals: [
        'Secure multiple full-time New Grad SWE offers',
        'Master system design and production software engineering',
        'Become a mentor to guide younger first-gen students'
      ],
      challenges: [
        'Navigating full-time job offers and career transition without mentor guidance'
      ],
      completedTasks: [
        'task-vscode', 'task-terminal', 'task-github-account',
        'task-portfolio-site', 'task-micro-project',
        'task-learn-react', 'task-build-crud-app', 'task-build-resume-y2', 'task-apply-exploratory',
        'task-pick-specialization', 'task-capstone-project', 'task-dsa-basics', 'task-alumni-outreach'
      ],
      bookmarkedOpportunities: ['opp-new-grad-swe', 'opp-swe-summer-intern'],
      savedMentors: ['mentor-ananya'],
      bookedSessions: []
    }
  },
  {
    id: 'user-mentor-arjun',
    email: 'arjun.mentor@firstgen.edu',
    password: 'password123',
    name: 'Arjun Mehta',
    avatar: 'A',
    roleTag: 'Verified Mentor',
    profile: {
      id: 'user-mentor-arjun',
      mentorId: 'mentor-arjun',
      name: 'Arjun Mehta',
      email: 'arjun.mentor@firstgen.edu',
      role: 'mentor',
      isFirstGen: true,
      jobRole: 'Software Engineer @ Stripe',
      almaMater: "UC Berkeley '23 (First-Generation College Graduate)",
      degree: 'Computer Science (Switched from Undecided)',
      semester: 'Mentor',
      specialties: ['Imposter Syndrome', 'Freshman Resume Building', 'Breaking into Web Dev', 'Office Hours Etiquette'],
      bio: "I was the very first person in my family to attend university. My freshman year, I didn't know what a 'terminal' was and failed my first programming midterm. I figured out how to study, built simple web apps, and eventually landed internships. You don't need family connections to succeed in tech — I will teach you the unspoken rules.",
      availableFor: ['15-min Coffee Chat', 'Resume Review', 'Async Q&A'],
      calendly: 'https://calendly.com/sample-firstgen/15min',
      languages: ['English', 'Hindi'],
      completedTasks: [],
      bookmarkedOpportunities: [],
      savedMentors: [],
      bookedSessions: [
        {
          id: 'book-junior-1',
          studentId: 'user-ananya-y3',
          studentName: 'Ananya Sharma (Junior (3rd Year))',
          mentorId: 'mentor-arjun',
          mentorName: 'Arjun Mehta',
          type: '15-min Coffee Chat',
          date: 'Tomorrow at 4:30 PM EST',
          status: 'Confirmed',
          topic: 'Junior technical interview prep & resume critique for SWE internships'
        }
      ]
    }
  },
  {
    id: 'user-mentor-ananya',
    email: 'ananya.mentor@firstgen.edu',
    password: 'password123',
    name: 'Ananya Sharma',
    avatar: 'A',
    roleTag: 'Verified Mentor',
    profile: {
      id: 'user-mentor-ananya',
      mentorId: 'mentor-ananya',
      name: 'Ananya Sharma',
      email: 'ananya.mentor@firstgen.edu',
      role: 'mentor',
      isFirstGen: true,
      jobRole: 'Senior Student & Incoming APM @ Google',
      almaMater: "Texas A&M University '25 (First-Gen Student)",
      degree: 'Information Systems & Computer Science',
      semester: 'Mentor',
      specialties: ['Non-Traditional Paths', 'Talking to Professors', 'Hackathon Survival for Newbies', 'Scholarship Essays'],
      bio: "Growing up in a working-class household, my parents had no idea what 'product management' or 'software internships' meant. I spent my freshman year feeling awkward talking to professors. Once I learned how to ask for help without shame, everything opened up. Let's make sure you don't waste 2 semesters guessing.",
      availableFor: ['15-min Coffee Chat', 'Scholarship Essay Feedback', 'Async Q&A'],
      calendly: 'https://calendly.com/sample-firstgen/15min',
      languages: ['English', 'Hindi'],
      completedTasks: [],
      bookmarkedOpportunities: [],
      savedMentors: [],
      bookedSessions: []
    }
  },
  {
    id: 'user-mentor-rohan',
    email: 'rohan.mentor@firstgen.edu',
    password: 'password123',
    name: 'Rohan Kulkarni',
    avatar: 'R',
    roleTag: 'Verified Mentor',
    profile: {
      id: 'user-mentor-rohan',
      mentorId: 'mentor-rohan',
      name: 'Rohan Kulkarni',
      email: 'rohan.mentor@firstgen.edu',
      role: 'mentor',
      isFirstGen: true,
      jobRole: 'Frontend Developer @ Shopify',
      almaMater: "Florida International Univ '22 (First-Gen Graduate)",
      degree: 'Computer Science (Commuter Student)',
      semester: 'Mentor',
      specialties: ['Balancing Work & College', 'GitHub Demystified', 'First React Project', 'Cold Outreach That Works'],
      bio: "I commuted from home to save money and worked 25 hours a week at a retail store during my degree. If you have limited time and financial pressure, I can show you how to maximize 5 hours a week on high-leverage skills rather than wasting time on things that don't matter.",
      availableFor: ['15-min Coffee Chat', 'Portfolio Review', 'Async Q&A'],
      calendly: 'https://calendly.com/sample-firstgen/15min',
      languages: ['English', 'Marathi'],
      completedTasks: [],
      bookmarkedOpportunities: [],
      savedMentors: [],
      bookedSessions: []
    }
  },
  {
    id: 'user-mentor-maya',
    email: 'maya@firstgen.edu',
    password: 'password123',
    name: 'Maya Patel',
    avatar: 'M',
    roleTag: 'Verified Mentor',
    profile: {
      id: 'user-mentor-maya',
      mentorId: 'mentor-maya',
      name: 'Maya Patel',
      email: 'maya@firstgen.edu',
      role: 'mentor',
      isFirstGen: true,
      jobRole: 'Cloud Solutions Associate @ Microsoft',
      almaMater: "Rutgers University '24 (First-Gen Student)",
      degree: 'Electrical & Computer Engineering',
      semester: 'Mentor',
      specialties: ['Zero Prior Coding', 'Scholarship Hunting', 'Demystifying Tech Jargon', 'Building Confidence'],
      bio: 'I started college with zero coding experience and thought everyone else was a genius child prodigy. Turned out most were just bluffing! I won 2 diversity scholarships that paid for my final two years of tuition. Happy to review your scholarship essays or help you plan your freshman semester.',
      availableFor: ['15-min Coffee Chat', 'Scholarship Review', 'Async Q&A'],
      calendly: 'https://calendly.com/sample-firstgen/15min',
      languages: ['English', 'Gujarati'],
      completedTasks: [],
      bookmarkedOpportunities: [],
      savedMentors: [],
      bookedSessions: [
        {
          id: 'book-1795440813676',
          studentName: 'Ananya Sharma (Junior)',
          mentorId: 'mentor-maya',
          mentorName: 'Maya Patel',
          type: 'Resume Review',
          date: 'This Thursday at 4:00 PM EST',
          topic: 'What should I put on my resume when I have zero prior tech experience?',
          status: 'Confirmed'
        }
      ]
    }
  }
];

export function loadJson(filename) {
  try {
    const fullPath = path.join(dataDir, filename);
    if (fs.existsSync(fullPath)) {
      return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    }
    return [];
  } catch (err) {
    console.error(`Error loading JSON ${filename}:`, err);
    return [];
  }
}

function loadLegacyStore() {
  if (!fs.existsSync(storeFile)) return null;
  try {
    return JSON.parse(fs.readFileSync(storeFile, 'utf8'));
  } catch (err) {
    console.error('Error reading store.json during MongoDB seed:', err);
    return null;
  }
}

function cleanDoc(doc) {
  if (!doc) return doc;
  const { _id, sortOrder, termLower, ...rest } = doc;
  return rest;
}

let initPromise = null;

async function seedDatabase() {
  const legacyStore = loadLegacyStore();

  // 1. Seed Users (preserve existing store.json users + ensure all default demo users exist)
  const existingUserCount = await UserModel.countDocuments();
  if (existingUserCount === 0) {
    const initialUsers = Array.isArray(legacyStore?.users) && legacyStore.users.length > 0
      ? [...legacyStore.users]
      : [...demoUsers];

    for (const defUser of demoUsers) {
      const existing = initialUsers.find(u => u.id === defUser.id);
      if (!existing) {
        initialUsers.push(defUser);
      } else if (defUser.profile?.mentorId && existing.profile && !existing.profile.mentorId) {
        existing.profile.mentorId = defUser.profile.mentorId;
      }
    }

    const normalizedUsers = initialUsers.map(u => ({
      ...u,
      email: String(u.email || '').toLowerCase().trim()
    }));
    await UserModel.insertMany(normalizedUsers, { ordered: false });
  } else {
    for (const defUser of demoUsers) {
      const existing = await UserModel.findOne({ id: defUser.id }).lean();
      if (!existing) {
        await UserModel.create({
          ...defUser,
          email: String(defUser.email || '').toLowerCase().trim()
        });
      } else if (defUser.profile?.mentorId && existing.profile && !existing.profile.mentorId) {
        await UserModel.updateOne(
          { id: defUser.id },
          { $set: { 'profile.mentorId': defUser.profile.mentorId } }
        );
      }
    }
  }

  // 2. Seed active session state
  const existingState = await AppStateModel.findOne({ key: 'activeSession' }).lean();
  if (!existingState) {
    await AppStateModel.create({
      key: 'activeSession',
      currentUserId: legacyStore?.currentUserId ?? null
    });
  }

  // 3. Sync Roadmaps catalog from JSON
  const roadmapsSeed = loadJson('roadmaps.json');
  if (Array.isArray(roadmapsSeed) && roadmapsSeed.length > 0) {
    await RoadmapModel.bulkWrite(
      roadmapsSeed.map((r, idx) => ({
        updateOne: {
          filter: { id: r.id },
          update: { $set: { ...r, sortOrder: idx } },
          upsert: true
        }
      }))
    );
    await RoadmapModel.deleteMany({ id: { $nin: roadmapsSeed.map(r => r.id) } });
  }

  // 4. Sync Opportunities catalog from JSON
  const opportunitiesSeed = loadJson('opportunities.json');
  if (Array.isArray(opportunitiesSeed) && opportunitiesSeed.length > 0) {
    await OpportunityModel.bulkWrite(
      opportunitiesSeed.map((o, idx) => ({
        updateOne: {
          filter: { id: o.id },
          update: { $set: { ...o, sortOrder: idx } },
          upsert: true
        }
      }))
    );
    await OpportunityModel.deleteMany({ id: { $nin: opportunitiesSeed.map(o => o.id) } });
  }

  // 5. Seed Mentors (preserve registered/updated mentors if already in MongoDB)
  const existingMentorCount = await MentorModel.countDocuments();
  if (existingMentorCount === 0) {
    const defaultMentors = loadJson('mentors.json');
    const sourceMentors = Array.isArray(legacyStore?.mentors) && legacyStore.mentors.length > 0
      ? legacyStore.mentors.map(m => {
          const def = defaultMentors.find(dm => dm.id === m.id);
          return def?.userId && !m.userId ? { ...m, userId: def.userId } : m;
        })
      : defaultMentors;

    if (sourceMentors.length > 0) {
      await MentorModel.insertMany(
        sourceMentors.map((m, idx) => ({ ...m, sortOrder: idx })),
        { ordered: false }
      );
    }
  }

  // 6. Sync base Glossary catalog & migrate any customGlossary entries
  const glossarySeed = loadJson('glossary.json');
  if (Array.isArray(glossarySeed) && glossarySeed.length > 0) {
    await GlossaryTermModel.bulkWrite(
      glossarySeed.map((item, idx) => ({
        updateOne: {
          filter: { id: item.id },
          update: {
            $set: {
              ...item,
              termLower: String(item.term || '').toLowerCase().trim(),
              isCustom: false,
              sortOrder: idx
            }
          },
          upsert: true
        }
      }))
    );
  }

  const existingCustomGlossaryCount = await GlossaryTermModel.countDocuments({ isCustom: true });
  if (existingCustomGlossaryCount === 0 && Array.isArray(legacyStore?.customGlossary) && legacyStore.customGlossary.length > 0) {
    const baseTime = Date.now();
    const customDocs = legacyStore.customGlossary
      .filter(entry => entry?.term)
      .map((entry, idx) => {
        const termLower = String(entry.term).toLowerCase().trim();
        return {
          ...entry,
          id: entry.id || `custom-${termLower.replace(/[^a-z0-9]+/g, '-')}-${idx}`,
          termLower,
          queryKey: String(entry.queryKey || termLower).toLowerCase().trim(),
          isCustom: true,
          sortOrder: -(baseTime - idx)
        };
      });
    if (customDocs.length > 0) {
      await GlossaryTermModel.insertMany(customDocs, { ordered: false }).catch(() => {});
    }
  }

  // 7. Seed Community Q&A
  const existingQuestionCount = await QuestionModel.countDocuments();
  if (existingQuestionCount === 0) {
    const sourceQuestions = Array.isArray(legacyStore?.questions) && legacyStore.questions.length > 0
      ? legacyStore.questions
      : loadJson('questions.json');
    if (Array.isArray(sourceQuestions) && sourceQuestions.length > 0) {
      await QuestionModel.insertMany(
        sourceQuestions.map((q, idx) => ({ ...q, sortOrder: idx })),
        { ordered: false }
      );
    }
  }
}

async function getActiveUserDoc() {
  const state = await AppStateModel.findOne({ key: 'activeSession' }).lean();
  if (!state?.currentUserId) return null;
  return UserModel.findOne({ id: state.currentUserId }).lean();
}

export const db = {
  init: async () => {
    if (!initPromise) {
      initPromise = (async () => {
        await connectDatabase();
        await seedDatabase();
      })().catch((err) => {
        initPromise = null;
        throw err;
      });
    }
    return initPromise;
  },

  // AUTH
  getDemoUsers: async () => {
    const users = await UserModel.find({}).sort({ _id: 1 }).lean();
    return users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      avatar: u.avatar,
      roleTag: u.roleTag,
      role: u.profile?.role || 'student',
      jobRole: u.profile?.jobRole || '',
      semester: u.profile?.semester || '',
      degree: u.profile?.degree || ''
    }));
  },

  getCurrentUser: async () => {
    const active = await getActiveUserDoc();
    return active ? active.profile : null;
  },

  getAuthStatus: async () => {
    const active = await getActiveUserDoc();
    return {
      isAuthenticated: !!active,
      user: active ? active.profile : null,
      roleTag: active ? active.roleTag : null
    };
  },

  login: async (email, password, demoUserId) => {
    let user = null;
    if (demoUserId) {
      user = await UserModel.findOne({ id: demoUserId }).lean();
    } else if (email) {
      const normalizedEmail = String(email).toLowerCase().trim();
      user = await UserModel.findOne({ email: normalizedEmail }).lean();
      if (user && user.password && password && user.password !== password) {
        throw new Error('Invalid email or password.');
      }
    }
    if (!user) {
      throw new Error('User not found. Try one of the quick 1-click demo accounts or register.');
    }
    await AppStateModel.findOneAndUpdate(
      { key: 'activeSession' },
      { $set: { currentUserId: user.id } },
      { upsert: true }
    );
    return user.profile;
  },

  isEmailAvailable: async (email) => {
    const normalizedEmail = String(email || '').toLowerCase().trim();
    if (!normalizedEmail) return false;
    const exists = await UserModel.exists({ email: normalizedEmail });
    return !exists;
  },

  register: async (userData = {}) => {
    const email = String(userData.email || '').trim();
    if (!email) {
      throw new Error('Email address is required.');
    }
    const normalizedEmail = email.toLowerCase();
    const existing = await UserModel.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const newId = `user-${Date.now()}`;
    const isMentor = userData.accountType === 'mentor' || userData.role === 'mentor';

    let newProfile;
    let roleTag;

    if (isMentor) {
      roleTag = 'Verified Mentor';
      const newMentorId = `mentor-${Date.now()}`;
      newProfile = {
        id: newId,
        mentorId: newMentorId,
        name: userData.name || 'First-Gen Mentor',
        email,
        role: 'mentor',
        isFirstGen: true,
        jobRole: userData.jobRole || userData.roleTitle || 'Mentor & First-Gen Guide',
        almaMater: userData.almaMater || 'First-Gen College Graduate',
        degree: userData.degree || 'First-Gen Alum',
        semester: 'Mentor',
        specialties: Array.isArray(userData.specialties) && userData.specialties.length > 0
          ? userData.specialties
          : ['Imposter Syndrome', 'Resume Review', 'Career Navigation'],
        bio: userData.bio || 'Proud first-generation graduate here to share honest, practical advice.',
        availableFor: Array.isArray(userData.availableFor) && userData.availableFor.length > 0
          ? userData.availableFor
          : ['15-min Coffee Chat', 'Resume Review', 'Async Q&A'],
        calendly: userData.calendly || '',
        languages: userData.languages || ['English'],
        completedTasks: [],
        bookmarkedOpportunities: [],
        savedMentors: [],
        bookedSessions: []
      };

      await MentorModel.create({
        id: newMentorId,
        userId: newId,
        name: newProfile.name,
        role: newProfile.jobRole,
        almaMater: newProfile.almaMater,
        avatar: userData.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newProfile.name)}`,
        isFirstGen: true,
        badge: 'First-Gen Alum',
        location: userData.location || 'Remote',
        bio: newProfile.bio,
        specialties: newProfile.specialties,
        degreeBackground: newProfile.degree,
        availableFor: newProfile.availableFor,
        rating: 5.0,
        reviewsCount: 0,
        helpfulAnswers: 0,
        languages: newProfile.languages,
        calendly: newProfile.calendly,
        sortOrder: -Date.now()
      });
    } else {
      roleTag = userData.semester || 'Semester 1 (Freshman / 1st Year)';
      newProfile = {
        id: newId,
        name: userData.name || 'First-Gen Student',
        email,
        role: 'student',
        isFirstGen: true,
        degree: userData.degree || 'Computer Science (B.S.)',
        semester: userData.semester || 'Semester 1 (Freshman / 1st Year)',
        careerChoiceStatus: userData.careerChoiceStatus || 'exploring',
        targetCareer: userData.targetCareer || 'Software Engineering / Tech',
        skillLevel: userData.skillLevel || 'beginner',
        interests: Array.isArray(userData.interests) ? userData.interests : ['Web Development'],
        currentSkills: Array.isArray(userData.currentSkills) ? userData.currentSkills : ['Python Basics'],
        goals: Array.isArray(userData.goals) ? userData.goals : ['Build my first real project and put it on GitHub'],
        challenges: Array.isArray(userData.challenges) ? userData.challenges : ['First in family to attend college'],
        customGoalPlans: userData.customGoalPlans && typeof userData.customGoalPlans === 'object' ? userData.customGoalPlans : {},
        completedTasks: [],
        bookmarkedOpportunities: [],
        savedMentors: [],
        bookedSessions: []
      };
    }

    await UserModel.create({
      id: newId,
      name: newProfile.name,
      email: normalizedEmail,
      password: userData.password || 'password123',
      avatar: newProfile.name.charAt(0).toUpperCase(),
      roleTag,
      profile: newProfile
    });

    await AppStateModel.findOneAndUpdate(
      { key: 'activeSession' },
      { $set: { currentUserId: newId } },
      { upsert: true }
    );
    return newProfile;
  },

  logout: async () => {
    await AppStateModel.findOneAndUpdate(
      { key: 'activeSession' },
      { $set: { currentUserId: null } },
      { upsert: true }
    );
    return true;
  },

  // PROFILE (Operates on active user)
  getProfile: async () => {
    const active = await getActiveUserDoc();
    return active ? active.profile : null;
  },

  updateProfile: async (updates) => {
    const active = await getActiveUserDoc();
    if (!active) {
      throw new Error('Please log in to update your profile.');
    }
    const updatedProfile = { ...active.profile, ...updates };
    const updatedName = updatedProfile.name || active.name;
    const updatedRoleTag = updatedProfile.semester || active.roleTag;

    await UserModel.updateOne(
      { id: active.id },
      {
        $set: {
          name: updatedName,
          roleTag: updatedRoleTag,
          profile: updatedProfile
        }
      }
    );
    return updatedProfile;
  },

  resetProfile: async () => {
    const active = await getActiveUserDoc();
    if (!active) return null;
    const initial = demoUsers.find(u => u.id === active.id);
    if (!initial) return active.profile;

    const resetProfile = JSON.parse(JSON.stringify(initial.profile));
    await UserModel.updateOne(
      { id: active.id },
      {
        $set: {
          name: initial.name,
          roleTag: initial.roleTag,
          profile: resetProfile
        }
      }
    );
    return resetProfile;
  },

  toggleTaskCompletion: async (taskId) => {
    const active = await getActiveUserDoc();
    if (!active) return [];
    const set = new Set(active.profile?.completedTasks || []);
    if (set.has(taskId)) {
      set.delete(taskId);
    } else {
      set.add(taskId);
    }
    const nextCompletedTasks = Array.from(set);
    await UserModel.updateOne(
      { id: active.id },
      { $set: { 'profile.completedTasks': nextCompletedTasks } }
    );
    return nextCompletedTasks;
  },

  toggleBookmarkOpportunity: async (oppId) => {
    const active = await getActiveUserDoc();
    if (!active) return [];
    const set = new Set(active.profile?.bookmarkedOpportunities || []);
    if (set.has(oppId)) {
      set.delete(oppId);
    } else {
      set.add(oppId);
    }
    const nextBookmarks = Array.from(set);
    await UserModel.updateOne(
      { id: active.id },
      { $set: { 'profile.bookmarkedOpportunities': nextBookmarks } }
    );
    return nextBookmarks;
  },

  bookMentorSession: async (bookingData) => {
    const active = await getActiveUserDoc();
    if (!active) throw new Error('Please log in to book a mentor session.');

    const mentors = await MentorModel.find({}).lean();
    const mentorRecord = mentors.find(m => m.id === bookingData.mentorId)
      || mentors.find(m => m.name?.trim().toLowerCase() === (bookingData.mentorName || '').trim().toLowerCase());

    const resolvedMentorId = mentorRecord?.id || bookingData.mentorId;
    const resolvedMentorName = mentorRecord?.name || bookingData.mentorName;

    const studentDisplay = `${active.profile.name}${active.profile.semester ? ` (${active.profile.semester})` : ''}`;
    const session = {
      id: `book-${Date.now()}`,
      mentorId: resolvedMentorId,
      mentorName: resolvedMentorName,
      studentId: active.id,
      studentName: studentDisplay,
      studentEmail: active.email,
      type: bookingData.type || '15-min Coffee Chat',
      date: bookingData.date || 'Upcoming this week',
      topic: bookingData.topic || 'General guidance & getting started',
      status: 'Confirmed'
    };

    const nextStudentSessions = [session, ...(active.profile?.bookedSessions || [])];
    await UserModel.updateOne(
      { id: active.id },
      { $set: { 'profile.bookedSessions': nextStudentSessions } }
    );

    // Deliver the session request specifically to the chosen mentor's user account
    const mentorUsers = await UserModel.find({ 'profile.role': 'mentor' }).lean();
    const mentorUser = mentorUsers.find(u =>
      (mentorRecord?.userId && u.id === mentorRecord.userId) ||
      (resolvedMentorId && u.profile?.mentorId === resolvedMentorId) ||
      (resolvedMentorName && u.name?.trim().toLowerCase() === resolvedMentorName.trim().toLowerCase())
    );
    if (mentorUser) {
      const nextMentorSessions = [{ ...session }, ...(mentorUser.profile?.bookedSessions || [])];
      await UserModel.updateOne(
        { id: mentorUser.id },
        { $set: { 'profile.bookedSessions': nextMentorSessions } }
      );
    }

    return session;
  },

  replyToSession: async (sessionId, replyText) => {
    const active = await getActiveUserDoc();
    if (!active || active.profile?.role !== 'mentor') {
      throw new Error('Only logged-in mentors can answer student session requests.');
    }
    const trimmed = String(replyText || '').trim();
    if (!trimmed) {
      throw new Error('Reply text cannot be empty.');
    }

    const mentorSessions = [...(active.profile.bookedSessions || [])];
    const targetIdx = mentorSessions.findIndex(b => b.id === sessionId);
    if (targetIdx === -1) {
      throw new Error('Session request not found.');
    }

    const targetSession = { ...mentorSessions[targetIdx] };
    const hadReplyBefore = !!targetSession.mentorReply;
    const replyPayload = {
      mentorReply: trimmed,
      repliedAt: 'Just now',
      repliedBy: active.profile.name,
      repliedByRole: active.profile.jobRole || 'Verified Mentor',
      status: 'Answered'
    };

    const updatedSession = { ...targetSession, ...replyPayload };
    mentorSessions[targetIdx] = updatedSession;
    const updatedMentorProfile = { ...active.profile, bookedSessions: mentorSessions };

    await UserModel.updateOne(
      { id: active.id },
      { $set: { 'profile.bookedSessions': mentorSessions } }
    );

    // Sync the mentor's reply directly onto the respective student's account
    const allUsers = await UserModel.find({}).lean();
    const studentUser = allUsers.find(u =>
      u.profile?.role !== 'mentor' && (
        (updatedSession.studentId && u.id === updatedSession.studentId) ||
        (u.profile?.bookedSessions || []).some(s => s.id === sessionId) ||
        (updatedSession.studentName && u.name && updatedSession.studentName.toLowerCase().startsWith(u.name.toLowerCase()))
      )
    );

    if (studentUser) {
      const studentSessions = Array.isArray(studentUser.profile?.bookedSessions)
        ? [...studentUser.profile.bookedSessions]
        : [];
      const studentIdx = studentSessions.findIndex(s => s.id === sessionId);
      if (studentIdx !== -1) {
        studentSessions[studentIdx] = { ...studentSessions[studentIdx], ...replyPayload };
      } else {
        studentSessions.unshift({ ...updatedSession });
      }
      await UserModel.updateOne(
        { id: studentUser.id },
        { $set: { 'profile.bookedSessions': studentSessions } }
      );
    }

    if (!hadReplyBefore) {
      await MentorModel.updateOne(
        {
          $or: [
            { userId: active.id },
            ...(active.profile.mentorId ? [{ id: active.profile.mentorId }] : []),
            { name: active.profile.name }
          ]
        },
        { $inc: { helpfulAnswers: 1 } }
      );
    }

    return {
      mentorProfile: updatedMentorProfile,
      updatedSession
    };
  },

  // CATALOG
  getRoadmaps: async () => {
    const docs = await RoadmapModel.find({}).sort({ sortOrder: 1 }).lean();
    return docs.map(cleanDoc);
  },

  getRoadmapById: async (id) => {
    const doc = await RoadmapModel.findOne({ id }).lean();
    return cleanDoc(doc);
  },

  getOpportunities: async () => {
    const docs = await OpportunityModel.find({}).sort({ sortOrder: 1 }).lean();
    return docs.map(cleanDoc);
  },

  getMentors: async () => {
    const docs = await MentorModel.find({}).sort({ sortOrder: 1 }).lean();
    return docs.map(cleanDoc);
  },

  getGlossary: async () => {
    const docs = await GlossaryTermModel.find({}).sort({ isCustom: -1, sortOrder: 1 }).lean();
    const seen = new Set();
    const combined = [];
    for (const item of docs) {
      const key = String(item?.term || '').toLowerCase().trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      combined.push(cleanDoc(item));
    }
    return combined;
  },

  findGlossaryTerm: async (query) => {
    const q = String(query || '').toLowerCase().trim();
    if (!q) return null;
    const doc = await GlossaryTermModel.findOne({
      $or: [{ termLower: q }, { queryKey: q }]
    }).sort({ isCustom: -1, sortOrder: 1 }).lean();
    return cleanDoc(doc);
  },

  addCustomGlossaryTerm: async (entry) => {
    const termLower = String(entry?.term || '').toLowerCase().trim();
    const queryKey = String(entry?.queryKey || '').toLowerCase().trim();
    if (!termLower) return entry;

    const deleteFilter = queryKey
      ? { isCustom: true, $or: [{ termLower }, { queryKey }] }
      : { isCustom: true, termLower };
    await GlossaryTermModel.deleteMany(deleteFilter);

    const newId = entry.id || `custom-${termLower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'term'}-${Date.now()}`;
    const docToInsert = {
      ...entry,
      id: newId,
      termLower,
      queryKey,
      isCustom: true,
      sortOrder: -Date.now()
    };

    await GlossaryTermModel.findOneAndUpdate(
      { id: newId },
      { $set: docToInsert },
      { upsert: true, returnDocument: 'after' }
    );

    const customDocs = await GlossaryTermModel.find({ isCustom: true })
      .sort({ sortOrder: 1 })
      .skip(200)
      .select({ id: 1 })
      .lean();
    if (customDocs.length > 0) {
      await GlossaryTermModel.deleteMany({ id: { $in: customDocs.map(d => d.id) } });
    }

    return cleanDoc(docToInsert);
  },

  getQuestions: async () => {
    const docs = await QuestionModel.find({}).sort({ sortOrder: 1 }).lean();
    return docs.map(cleanDoc);
  },

  addQuestion: async (q) => {
    const active = await getActiveUserDoc();
    const newQ = {
      id: `q-${Date.now()}`,
      question: q.question,
      askedBy: q.askedBy || (active ? `${active.profile.name} (${active.profile.semester})` : 'Anonymous Student'),
      category: q.category || 'General Advice',
      upvotes: 1,
      createdAt: 'Just now',
      answers: []
    };
    await QuestionModel.create({
      ...newQ,
      sortOrder: -Date.now()
    });
    return newQ;
  },

  upvoteQuestion: async (qId) => {
    const updated = await QuestionModel.findOneAndUpdate(
      { id: qId },
      { $inc: { upvotes: 1 } },
      { returnDocument: 'after' }
    ).lean();
    return cleanDoc(updated);
  },

  addAnswer: async (qId, content) => {
    const existing = await QuestionModel.findOne({ id: qId }).lean();
    if (!existing) return null;

    const active = await getActiveUserDoc();
    const prof = active?.profile;
    const authorLabel = prof
      ? `${prof.name}${prof.jobRole ? ` (${prof.jobRole})` : ''}`
      : 'Verified Mentor';

    const mentorRecord = await MentorModel.findOne({
      $or: [
        ...(active?.id ? [{ userId: active.id }] : []),
        ...(prof?.name ? [{ name: prof.name }] : [])
      ]
    }).lean();

    const authorAvatar = mentorRecord?.avatar
      || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(prof?.name || 'Mentor')}`;

    const newAnswer = {
      id: `ans-${Date.now()}`,
      author: authorLabel,
      authorAvatar,
      isVerifiedMentor: prof?.role === 'mentor' || !!mentorRecord,
      content: content.trim(),
      upvotes: 0,
      createdAt: 'Just now'
    };

    const updated = await QuestionModel.findOneAndUpdate(
      { id: qId },
      { $push: { answers: newAnswer } },
      { returnDocument: 'after' }
    ).lean();

    if (mentorRecord) {
      await MentorModel.updateOne(
        { id: mentorRecord.id },
        { $inc: { helpfulAnswers: 1 } }
      );
    }

    return cleanDoc(updated);
  }
};
