import express from 'express';
import { db } from '../services/db.js';
import { generateRecommendations, getStudentYear, isPresetGoal } from '../services/recommendationEngine.js';
import { generateAiGoalPlan, isAiConfigured } from '../services/aiGoalPlanner.js';
import { explainWordInPlainEnglish } from '../services/aiDictionary.js';
import {
  getGoogleClientId,
  verifyGoogleCredential,
  createPendingGoogleToken,
  verifyPendingGoogleToken
} from '../services/googleAuth.js';

const router = express.Router();

// Ensure MongoDB connection and initial seed data are ready before handling API routes
router.use(async (req, res, next) => {
  try {
    await db.init();
    next();
  } catch (err) {
    next(err);
  }
});

function getIstGreeting(date = new Date()) {
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  const istMinutes = (utcMinutes + 330) % 1440; // IST is fixed at UTC+05:30
  const istHour = Math.floor(istMinutes / 60);

  if (istHour >= 5 && istHour < 12) return 'Good morning';
  if (istHour >= 12 && istHour < 17) return 'Good afternoon';
  return 'Good evening';
}

// AUTH ROUTES
router.get('/auth/me', async (req, res) => {
  try {
    const status = await db.getAuthStatus();
    res.json({ success: true, ...status });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/auth/demo-users', async (req, res) => {
  try {
    const demoUsers = await db.getDemoUsers();
    res.json({ success: true, demoUsers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/auth/google/config', (req, res) => {
  const clientId = getGoogleClientId();
  res.json({
    success: true,
    enabled: Boolean(clientId),
    clientId
  });
});

router.post('/auth/google', async (req, res) => {
  try {
    const { credential, autoCreate = false } = req.body || {};
    const googleUser = await verifyGoogleCredential(credential);

    const existingUser = await db.loginWithGoogle(googleUser);
    if (existingUser) {
      return res.json({
        success: true,
        isNewUser: false,
        needsOnboarding: false,
        user: existingUser,
        message: `${getIstGreeting()}, ${existingUser.name}!`
      });
    }

    if (autoCreate) {
      const createdUser = await db.register({
        ...googleUser,
        authProvider: 'google',
        accountType: 'student'
      });
      return res.json({
        success: true,
        isNewUser: true,
        needsOnboarding: false,
        user: createdUser,
        message: `${getIstGreeting()}, ${createdUser.name}! Your account is ready.`
      });
    }

    const setupToken = createPendingGoogleToken(googleUser);
    res.json({
      success: true,
      isNewUser: true,
      needsOnboarding: true,
      setupToken,
      googleUser
    });
  } catch (err) {
    res.status(err.status || 401).json({ success: false, message: err.message });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password, demoUserId } = req.body;
    const user = await db.login(email, password, demoUserId);
    res.json({ success: true, user, message: `${getIstGreeting()}, ${user.name}!` });
  } catch (err) {
    res.status(401).json({ success: false, message: err.message });
  }
});

async function buildCustomGoalPlansForProfile(goalsInput, existingCustomPlans = {}, contextProfile = {}) {
  const nextGoals = (Array.isArray(goalsInput) ? goalsInput : [])
    .map(g => String(g || '').trim())
    .filter(Boolean);

  const nextCustomGoalPlans = {};
  for (const goal of nextGoals) {
    if (!isPresetGoal(goal) && existingCustomPlans[goal]) {
      nextCustomGoalPlans[goal] = existingCustomPlans[goal];
    }
  }

  if (isAiConfigured()) {
    const uncachedCustomGoals = nextGoals
      .filter(goal => !isPresetGoal(goal) && !nextCustomGoalPlans[goal])
      .slice(0, 5);

    if (uncachedCustomGoals.length > 0) {
      const roadmaps = await db.getRoadmaps();
      const generatedList = await Promise.all(
        uncachedCustomGoals.map(async (goal) => ({
          goal,
          plan: await generateAiGoalPlan(goal, { ...contextProfile, goals: nextGoals }, roadmaps)
        }))
      );
      for (const item of generatedList) {
        if (item.plan) {
          nextCustomGoalPlans[item.goal] = item.plan;
        }
      }
    }
  }

  return { nextGoals, nextCustomGoalPlans };
}

router.post('/auth/check-email', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim();
    if (!email) {
      return res.status(400).json({ success: false, available: false, message: 'Email address is required.' });
    }
    const available = await db.isEmailAvailable(email);
    if (!available) {
      return res.status(400).json({ success: false, available: false, message: 'An account with this email already exists.' });
    }
    res.json({ success: true, available: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/auth/register', async (req, res) => {
  try {
    const payload = { ...req.body };

    if (payload.googleSetupToken) {
      let verifiedGoogle;
      try {
        verifiedGoogle = verifyPendingGoogleToken(payload.googleSetupToken);
      } catch (tokenErr) {
        return res.status(401).json({ success: false, message: tokenErr.message });
      }
      delete payload.googleSetupToken;
      payload.googleId = verifiedGoogle.googleId;
      payload.email = verifiedGoogle.email;
      payload.avatarUrl = verifiedGoogle.avatarUrl || '';
      payload.authProvider = 'google';
      payload.name = String(payload.name || verifiedGoogle.name).trim();
    }

    const isMentor = payload.accountType === 'mentor' || payload.role === 'mentor';
    const email = String(payload.email || '').trim();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }
    if (!(await db.isEmailAvailable(email))) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    if (!isMentor && Array.isArray(payload.goals)) {
      const { nextGoals, nextCustomGoalPlans } = await buildCustomGoalPlansForProfile(
        payload.goals,
        payload.customGoalPlans || {},
        payload
      );
      payload.goals = nextGoals;
      payload.customGoalPlans = nextCustomGoalPlans;
    }

    const user = await db.register(payload);
    res.json({ success: true, user, message: `${getIstGreeting()}, ${user.name}! Your account is ready.` });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/auth/logout', async (req, res) => {
  try {
    await db.logout();
    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PROFILE
router.get('/profile', async (req, res) => {
  try {
    const profile = await db.getProfile();
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/profile', async (req, res) => {
  try {
    const existingProfile = await db.getProfile();
    if (!existingProfile) {
      return res.status(401).json({ success: false, message: 'Please log in to update your profile.' });
    }

    const updates = { ...req.body };
    const goalsInput = Array.isArray(updates.goals) ? updates.goals : existingProfile.goals || [];
    const { nextGoals, nextCustomGoalPlans } = await buildCustomGoalPlansForProfile(
      goalsInput,
      existingProfile.customGoalPlans || {},
      { ...existingProfile, ...updates }
    );

    updates.goals = nextGoals;
    updates.customGoalPlans = nextCustomGoalPlans;

    const updated = await db.updateProfile(updates);
    res.json({ success: true, profile: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/goals/regenerate', async (req, res) => {
  try {
    const profile = await db.getProfile();
    if (!profile) {
      return res.status(401).json({ success: false, message: 'Please log in to customize your goal roadmap.' });
    }

    const goal = String(req.body?.goal || '').trim();
    if (!goal) {
      return res.status(400).json({ success: false, message: 'Goal text is required.' });
    }

    if (!isAiConfigured()) {
      return res.status(400).json({
        success: false,
        aiConfigured: false,
        message: 'No AI API key configured yet. Add a free GEMINI_API_KEY or GROQ_API_KEY in server/.env and restart the server.'
      });
    }

    const roadmaps = await db.getRoadmaps();
    const plan = await generateAiGoalPlan(goal, profile, roadmaps, { throwOnError: true });

    const nextCustomGoalPlans = {
      ...(profile.customGoalPlans || {}),
      [goal]: plan
    };

    const updatedProfile = await db.updateProfile({ customGoalPlans: nextCustomGoalPlans });
    const recommendations = await generateRecommendations(updatedProfile);

    res.json({
      success: true,
      profile: updatedProfile,
      recommendations,
      plan
    });
  } catch (err) {
    res.status(502).json({ success: false, message: err.message });
  }
});

router.post('/profile/reset', async (req, res) => {
  try {
    const reset = await db.resetProfile();
    res.json({ success: true, profile: reset });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// RECOMMENDATIONS ENGINE
router.get('/recommendations', async (req, res) => {
  try {
    const profile = await db.getProfile();
    const recommendations = profile ? await generateRecommendations(profile) : null;
    res.json({ success: true, recommendations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ROADMAPS
router.get('/roadmaps', async (req, res) => {
  try {
    const allRoadmaps = await db.getRoadmaps();
    const profile = await db.getProfile();
    const completedTasks = profile?.completedTasks || [];

    // Determine student's college year from semester string
    const studentYear = profile ? getStudentYear(profile.semester) : 1;

    // Only return the roadmap matching the logged-in student's current year
    const filteredRoadmaps = profile
      ? allRoadmaps.filter(r => r.targetYear === studentYear)
      : [];

    // Preview summaries for guest gate (without exposing other years' full tasks)
    const previewRoadmaps = allRoadmaps.map(r => ({
      id: r.id,
      title: r.title,
      targetYear: r.targetYear,
      category: r.category
    }));

    res.json({
      success: true,
      roadmaps: filteredRoadmaps,
      allRoadmaps: profile ? filteredRoadmaps : previewRoadmaps,
      studentYear,
      completedTasks
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/roadmaps/:id', async (req, res) => {
  try {
    const profile = await db.getProfile();
    if (!profile) {
      return res.status(401).json({ success: false, message: 'Please log in to view roadmaps.' });
    }
    const roadmap = await db.getRoadmapById(req.params.id);
    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'Roadmap not found' });
    }
    const studentYear = getStudentYear(profile.semester);
    if (roadmap.targetYear && roadmap.targetYear !== studentYear) {
      return res.status(403).json({
        success: false,
        message: `Only your Year ${studentYear} roadmap is accessible.`
      });
    }
    res.json({ success: true, roadmap, completedTasks: profile.completedTasks || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/tasks/toggle', async (req, res) => {
  try {
    if (!(await db.getProfile())) {
      return res.status(401).json({ success: false, message: 'Please log in to track tasks.' });
    }
    const { taskId } = req.body;
    if (!taskId) {
      return res.status(400).json({ success: false, message: 'taskId is required' });
    }
    const updatedTasks = await db.toggleTaskCompletion(taskId);
    res.json({ success: true, completedTasks: updatedTasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// OPPORTUNITIES (SCHOLARSHIPS, INTERNSHIPS, HACKATHONS, OPEN SOURCE)
router.get('/opportunities', async (req, res) => {
  try {
    const { type, query } = req.query;
    let opportunities = await db.getOpportunities();
    const profile = await db.getProfile();

    if (type && type !== 'all') {
      opportunities = opportunities.filter(o => o.type === type);
    }
    if (query) {
      const q = query.toLowerCase();
      opportunities = opportunities.filter(o => 
        o.title.toLowerCase().includes(q) ||
        o.provider.toLowerCase().includes(q) ||
        o.plainEnglishSummary.toLowerCase().includes(q)
      );
    }

    res.json({ 
      success: true, 
      opportunities, 
      bookmarked: profile?.bookmarkedOpportunities || [] 
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/opportunities/:id/bookmark', async (req, res) => {
  try {
    if (!(await db.getProfile())) {
      return res.status(401).json({ success: false, message: 'Please log in to bookmark opportunities.' });
    }
    const updatedBookmarks = await db.toggleBookmarkOpportunity(req.params.id);
    res.json({ success: true, bookmarked: updatedBookmarks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// MENTORS
router.get('/mentors', async (req, res) => {
  try {
    const { search, specialty } = req.query;
    let mentors = await db.getMentors();
    if (search) {
      const s = search.toLowerCase();
      mentors = mentors.filter(m => 
        m.name.toLowerCase().includes(s) ||
        m.role.toLowerCase().includes(s) ||
        m.almaMater.toLowerCase().includes(s) ||
        m.bio.toLowerCase().includes(s)
      );
    }
    if (specialty) {
      mentors = mentors.filter(m => m.specialties.includes(specialty));
    }
    res.json({ success: true, mentors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/mentors/book', async (req, res) => {
  try {
    if (!(await db.getProfile())) {
      return res.status(401).json({ success: false, message: 'Please log in to send a request to a mentor.' });
    }
    const session = await db.bookMentorSession(req.body);
    const updatedProfile = await db.getProfile();
    res.json({ success: true, session, bookedSessions: updatedProfile?.bookedSessions || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/mentors/sessions/:id/reply', async (req, res) => {
  try {
    const current = await db.getProfile();
    if (!current || current.role !== 'mentor') {
      return res.status(401).json({ success: false, message: 'Only mentors can answer student requests.' });
    }
    const { reply } = req.body;
    if (!reply || !reply.trim()) {
      return res.status(400).json({ success: false, message: 'Reply message is required.' });
    }
    const result = await db.replyToSession(req.params.id, reply);
    res.json({
      success: true,
      session: result.updatedSession,
      bookedSessions: result.mentorProfile.bookedSessions
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GLOSSARY ("THE DEMYSTIFIER")
router.get('/glossary', async (req, res) => {
  try {
    const { category, search } = req.query;
    let terms = await db.getGlossary();
    if (category && category !== 'All') {
      terms = terms.filter(t => t.category === category);
    }
    if (search) {
      const s = search.toLowerCase();
      terms = terms.filter(t => 
        t.term.toLowerCase().includes(s) ||
        t.plainEnglish.toLowerCase().includes(s) ||
        t.jargonDefinition.toLowerCase().includes(s)
      );
    }
    res.json({ success: true, terms });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/glossary/lookup', async (req, res) => {
  try {
    const query = String(req.body?.query || '').trim();
    if (!query) {
      return res.status(400).json({ success: false, message: 'Please enter a word or phrase to look up.' });
    }
    if (query.length > 120) {
      return res.status(400).json({ success: false, message: 'Please keep lookups under 120 characters.' });
    }

    const existing = await db.findGlossaryTerm(query);
    if (existing) {
      return res.json({
        success: true,
        term: existing,
        cached: true,
        glossary: await db.getGlossary()
      });
    }

    const activeProfile = await db.getProfile();
    if (!activeProfile) {
      return res.status(401).json({
        success: false,
        requiresAuth: true,
        message: 'Please log in or sign up to look up new words.'
      });
    }

    const explained = await explainWordInPlainEnglish(query);
    const saved = await db.addCustomGlossaryTerm({
      ...explained,
      queryKey: query.toLowerCase()
    });

    res.json({
      success: true,
      term: saved,
      cached: false,
      glossary: await db.getGlossary()
    });
  } catch (err) {
    res.status(502).json({ success: false, message: err.message });
  }
});

// COMMUNITY Q&A
router.get('/questions', async (req, res) => {
  try {
    const questions = await db.getQuestions();
    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/questions', async (req, res) => {
  try {
    const { question, category } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, message: 'Question text is required' });
    }
    const newQ = await db.addQuestion({ question, category });
    res.json({ success: true, question: newQ });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/questions/:id/upvote', async (req, res) => {
  try {
    const updated = await db.upvoteQuestion(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.json({ success: true, question: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/questions/:id/answer', async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Answer text is required' });
    }
    const updated = await db.addAnswer(req.params.id, content);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.json({ success: true, question: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
