import mongoose from 'mongoose';

const interviewResponseSchema = new mongoose.Schema(
  {
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewSession',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    turnIndex: {
      type: Number,
      required: true,
      min: 0,
    },
    questionText: {
      type: String,
      required: true,
    },
    candidateAnswer: {
      type: String,
      required: true,
    },
    inputMode: {
      type: String,
      enum: ['text', 'voice'],
      default: 'text',
    },
    aiEvaluation: {
      technicalScore: { type: Number, default: 0, min: 0, max: 100 },
      conceptualScore: { type: Number, default: 0, min: 0, max: 100 },
      communicationScore: { type: Number, default: 0, min: 0, max: 100 },
      strengths: { type: [String], default: [] },
      gaps: { type: [String], default: [] },
      idealAnswerOutline: { type: String, default: '' },
      followUpReason: { type: String, default: '' },
    },
    responseTimeSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

interviewResponseSchema.index({ session: 1, turnIndex: 1 }, { unique: true });

const InterviewResponse = mongoose.model('InterviewResponse', interviewResponseSchema);
export default InterviewResponse;
