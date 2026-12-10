import mongoose from 'mongoose';

export const ACTIVITY_TYPES = [
  'TOPIC_COMPLETED',
  'QUIZ_COMPLETED',
  'CODING_SOLVED',
  'CODING_ATTEMPTED',
  'INTERVIEW_COMPLETED',
  'DAILY_GOAL_MET',
  'PROFILE_UPDATED',
];

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      index: true,
    },
    type: {
      type: String,
      enum: ACTIVITY_TYPES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    points: {
      type: Number,
      default: 10,
      min: 0,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ user: 1, date: 1 });

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
