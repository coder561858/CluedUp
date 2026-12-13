import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, default: 'password123' },
    googleId: { type: String, default: null, index: true },
    authProvider: { type: String, default: 'local' },
    name: { type: String, required: true, trim: true },
    avatar: { type: String, default: 'C' },
    avatarUrl: { type: String, default: '' },
    roleTag: { type: String, default: '' },
    profile: { type: Schema.Types.Mixed, required: true, default: () => ({}) }
  },
  { minimize: false, versionKey: false }
);

const appStateSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    currentUserId: { type: String, default: null }
  },
  { versionKey: false }
);

const roadmapSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    targetYear: { type: Number, required: true, index: true },
    targetAudience: { type: String, default: '' },
    estimatedTime: { type: String, default: '' },
    description: { type: String, default: '' },
    category: { type: String, default: '' },
    yearBadge: { type: String, default: '' },
    yearColor: { type: String, default: 'emerald' },
    whatToIgnore: { type: [String], default: [] },
    milestones: { type: [Schema.Types.Mixed], default: [] },
    sortOrder: { type: Number, default: 0, index: true }
  },
  { minimize: false, versionKey: false }
);

const opportunitySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    type: { type: String, required: true, index: true },
    category: { type: String, default: '' },
    provider: { type: String, default: '' },
    logo: { type: String, default: '' },
    targetAudience: { type: String, default: '' },
    awardOrStipend: { type: String, default: '' },
    deadline: { type: String, default: '' },
    status: { type: String, default: 'Active' },
    difficultyLevel: { type: String, default: '' },
    plainEnglishSummary: { type: String, default: '' },
    whyFirstGenShouldApply: { type: String, default: '' },
    eligibilityRequirements: { type: [String], default: [] },
    applicationChecklist: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    applyUrl: { type: String, default: '' },
    sortOrder: { type: Number, default: 0, index: true }
  },
  { versionKey: false }
);

const mentorSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: null, index: true },
    name: { type: String, required: true },
    role: { type: String, default: '' },
    almaMater: { type: String, default: '' },
    avatar: { type: String, default: '' },
    isFirstGen: { type: Boolean, default: true },
    badge: { type: String, default: 'First-Gen Alum' },
    location: { type: String, default: 'Remote' },
    bio: { type: String, default: '' },
    specialties: { type: [String], default: [] },
    degreeBackground: { type: String, default: '' },
    availableFor: { type: [String], default: [] },
    rating: { type: Number, default: 5.0 },
    reviewsCount: { type: Number, default: 0 },
    helpfulAnswers: { type: Number, default: 0 },
    languages: { type: [String], default: ['English'] },
    calendly: { type: String, default: '' },
    sortOrder: { type: Number, default: 0, index: true }
  },
  { versionKey: false }
);

const glossaryTermSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    term: { type: String, required: true },
    termLower: { type: String, required: true, index: true },
    queryKey: { type: String, default: '', index: true },
    category: { type: String, default: 'Tech & Coding' },
    jargonDefinition: { type: String, default: '' },
    plainEnglish: { type: String, default: '' },
    whyItMatters: { type: String, default: '' },
    beginnerAction: { type: String, default: '' },
    isCustom: { type: Boolean, default: false, index: true },
    sortOrder: { type: Number, default: 0, index: true }
  },
  { strict: false, versionKey: false }
);

const questionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    question: { type: String, required: true },
    askedBy: { type: String, default: 'Anonymous Student' },
    category: { type: String, default: 'General Advice' },
    upvotes: { type: Number, default: 1 },
    createdAt: { type: String, default: 'Just now' },
    answers: { type: [Schema.Types.Mixed], default: [] },
    sortOrder: { type: Number, default: 0, index: true }
  },
  { minimize: false, versionKey: false }
);

export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export const AppStateModel = mongoose.models.AppState || mongoose.model('AppState', appStateSchema);
export const RoadmapModel = mongoose.models.Roadmap || mongoose.model('Roadmap', roadmapSchema);
export const OpportunityModel = mongoose.models.Opportunity || mongoose.model('Opportunity', opportunitySchema);
export const MentorModel = mongoose.models.Mentor || mongoose.model('Mentor', mentorSchema);
export const GlossaryTermModel = mongoose.models.GlossaryTerm || mongoose.model('GlossaryTerm', glossaryTermSchema);
export const QuestionModel = mongoose.models.Question || mongoose.model('Question', questionSchema);
