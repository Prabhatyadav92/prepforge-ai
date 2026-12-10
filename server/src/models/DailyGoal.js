import mongoose from 'mongoose';

const dailyGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    targets: {
      questionsTarget: { type: Number, default: 10, min: 1, max: 100 },
      codingTarget: { type: Number, default: 2, min: 1, max: 20 },
      revisionTarget: { type: Number, default: 2, min: 1, max: 20 },
      interviewTarget: { type: Number, default: 1, min: 0, max: 5 },
    },
    progress: {
      questionsDone: { type: Number, default: 0, min: 0 },
      codingDone: { type: Number, default: 0, min: 0 },
      revisionDone: { type: Number, default: 0, min: 0 },
      interviewDone: { type: Number, default: 0, min: 0 },
    },
    recommendedTasks: [
      {
        id: String,
        kind: { type: String, enum: ['mcq', 'coding', 'revision', 'interview'] },
        title: String,
        subtitle: String,
        targetPath: String,
        completed: { type: Boolean, default: false },
      },
    ],
    isGoalMet: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

dailyGoalSchema.index({ user: 1, date: 1 }, { unique: true });

const DailyGoal = mongoose.model('DailyGoal', dailyGoalSchema);
export default DailyGoal;
