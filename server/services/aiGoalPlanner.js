import crypto from 'crypto';
import { getAiProviderConfig, getAiProviderConfigs, isAiConfigured, requestAiJson } from './aiClient.js';

const VALID_ACTION_TABS = new Set([
  'roadmaps',
  'opportunities',
  'mentors',
  'glossary',
  'community'
]);

const DEFAULT_PHASES = ['Do First', 'Do Second', 'Do Third', 'Then Finish'];

export { getAiProviderConfig, getAiProviderConfigs, isAiConfigured };

/**
 * Deterministic task ID for a custom goal step so checkbox completion persists
 * across reloads in profile.completedTasks.
 */
export function buildCustomStepTaskId(goalText = '', stepNumber = 1) {
  const normalized = String(goalText || '').trim().toLowerCase();
  const hash = crypto.createHash('sha1').update(normalized).digest('hex').slice(0, 10);
  return `custom-${hash}-step-${stepNumber}`;
}

function buildPrompt(goalText, profile, roadmaps = []) {
  const validTaskIds = [];
  const taskCatalog = [];

  for (const rm of roadmaps) {
    for (const ms of rm.milestones || []) {
      for (const task of ms.tasks || []) {
        validTaskIds.push(task.id);
        taskCatalog.push(`- ${task.id} (Year ${rm.targetYear || '?'}): ${task.title}`);
      }
    }
  }

  const studentContext = {
    semester: profile?.semester || 'Semester 1 (Freshman / 1st Year)',
    degree: profile?.degree || 'Computer Science',
    skillLevel: profile?.skillLevel || 'beginner',
    targetCareer: profile?.targetCareer || 'Exploring Tech Careers',
    currentSkills: profile?.currentSkills || [],
    interests: profile?.interests || [],
    challenges: profile?.challenges || []
  };

  return {
    validTaskIdSet: new Set(validTaskIds),
    systemPrompt: [
      'You are an empathetic, practical college & tech mentor for first-generation college students.',
      'Your job is to turn a student\'s custom goal into an actionable, jargon-free 4-step implementation roadmap.',
      'Never assume family tech connections or prior background. Keep steps realistic, concrete, and beginner-safe.',
      'Return ONLY valid JSON matching the exact schema requested.'
    ].join(' '),
    userPrompt: `Create a customized 4-step implementation roadmap for this student's custom goal.

CUSTOM GOAL: "${goalText}"

STUDENT PROFILE:
${JSON.stringify(studentContext, null, 2)}

VALID IN-APP TABS (for actionTab):
- "roadmaps": Year roadmaps & foundational checklists
- "opportunities": Scholarships, internships, hackathons, open source
- "mentors": 1-on-1 first-gen alumni mentors
- "glossary": College & tech plain-English dictionary
- "community": Safe Q&A forum

EXISTING ROADMAP TASK IDS (only use one as linkedTaskId if a step directly matches that exact task; otherwise set linkedTaskId to null):
${taskCatalog.slice(0, 30).join('\n')}

OUTPUT JSON SCHEMA (strict):
{
  "summary": "1 clear, encouraging sentence explaining how this sequence achieves the goal (max 160 chars)",
  "steps": [
    {
      "stepNumber": 1,
      "phase": "Do First",
      "title": "Short concrete action title (max 80 chars)",
      "detail": "Specific plain-English how-to instructions tailored to this exact goal and student's skill level (1-2 sentences)",
      "timeEstimate": "e.g. 45 mins or 2-3 hours",
      "linkedTaskId": null,
      "actionTab": "roadmaps",
      "actionLabel": "Short CTA label (2-4 words)"
    }
  ]
}

Rules:
- Exactly 4 steps ordered from 1 to 4 with phases: "Do First", "Do Second", "Do Third", "Then Finish".
- Every step must be specific to "${goalText}" (avoid generic filler like "break this goal into a milestone").
- Output JSON only.`
  };
}

function normalizeAiPlan(parsed, goalText, validTaskIdSet, provider) {
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.steps) || parsed.steps.length === 0) {
    throw new Error('AI response missing steps array.');
  }

  const rawSteps = parsed.steps.slice(0, 4);
  const steps = rawSteps.map((raw, idx) => {
    const stepNumber = idx + 1;
    const rawLinked = typeof raw?.linkedTaskId === 'string' ? raw.linkedTaskId.trim() : null;
    const linkedTaskId = rawLinked && validTaskIdSet.has(rawLinked)
      ? rawLinked
      : buildCustomStepTaskId(goalText, stepNumber);

    const actionTab = VALID_ACTION_TABS.has(raw?.actionTab) ? raw.actionTab : 'roadmaps';

    return {
      stepNumber,
      phase: String(raw?.phase || DEFAULT_PHASES[idx] || `Step ${stepNumber}`).trim().slice(0, 30),
      title: String(raw?.title || `Step ${stepNumber} for ${goalText}`).trim().slice(0, 140),
      detail: String(raw?.detail || 'Complete this milestone and check it off as you progress.').trim().slice(0, 450),
      timeEstimate: String(raw?.timeEstimate || '30–60 mins').trim().slice(0, 40),
      linkedTaskId,
      actionTab,
      actionLabel: String(raw?.actionLabel || 'Open Tab').trim().slice(0, 40)
    };
  });

  const summary = String(
    parsed.summary || `A tailored ${steps.length}-step plan to achieve "${goalText}".`
  ).trim().slice(0, 240);

  return {
    summary,
    steps,
    isAiGenerated: true,
    provider,
    generatedAt: new Date().toISOString()
  };
}

/**
 * Generates an AI-tailored 4-step implementation plan for a custom student goal.
 * Returns null if no API key is configured, or throws if throwOnError is true.
 */
export async function generateAiGoalPlan(goalText, profile, roadmaps = [], options = {}) {
  const { throwOnError = false } = options;
  if (!isAiConfigured()) {
    if (throwOnError) {
      throw new Error('No AI API key configured. Add GEMINI_API_KEY (free at Google AI Studio) or GROQ_API_KEY to server/.env.');
    }
    return null;
  }

  const { systemPrompt, userPrompt, validTaskIdSet } = buildPrompt(goalText, profile, roadmaps);

  try {
    const { data, provider } = await requestAiJson({
      systemPrompt,
      userPrompt,
      temperature: 0.4
    });
    return normalizeAiPlan(data, goalText, validTaskIdSet, provider);
  } catch (err) {
    console.error(`AI goal planner failed for "${goalText}":`, err.message);
    if (throwOnError) {
      throw err;
    }
    return null;
  }
}
