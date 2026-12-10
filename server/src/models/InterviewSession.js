import mongoose from 'mongoose';

export const INTERVIEW_CATEGORIES = [
  'JS',
  'React',
  'Node',
  'Express',
  'MongoDB',
  'Full-Stack MERN',
  'DBMS',
  'OS',
  'CN',
  'OOP',
  'HR',
];

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['interviewer', 'candidate'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    inputMode: {
      type: String,
      enum: ['text', 'voice', 'system'],
      default: 'text',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: INTERVIEW_CATEGORIES,
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    durationMinutes: {
      type: Number,
      default: 15,
      min: 5,
      max: 60,
    },
    maxQuestions: {
      type: Number,
      default: 5,
      min: 3,
      max: 12,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'abandoned'],
      default: 'active',
      index: true,
    },
    currentTurnIndex: {
      type: Number,
      default: 0,
    },
    conversationHistory: {
      type: [messageSchema],
      default: [],
    },
    evaluationScores: {
      overallScore: { type: Number, default: 0, min: 0, max: 100 },
      technicalAccuracy: { type: Number, default: 0, min: 0, max: 100 },
      conceptualUnderstanding: { type: Number, default: 0, min: 0, max: 100 },
      communicationQuality: { type: Number, default: 0, min: 0, max: 100 },
    },
    feedbackReport: {
      summary: { type: String, default: '' },
      strongAreas: { type: [String], default: [] },
      areasOfImprovement: { type: [String], default: [] },
      suggestedRevisionTopics: [
        {
          topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
          title: String,
          subjectSlug: String,
          topicSlug: String,
          reason: String,
        },
      ],
      recommendedNextInterview: {
        category: String,
        difficulty: String,
        reason: String,
      },
    },
    ragContextUsed: {
      type: Boolean,
      default: false,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

interviewSessionSchema.index({ user: 1, createdAt: -1 });

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
export default InterviewSession;
