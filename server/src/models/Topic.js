import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema(
  {
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Topic title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
      index: true,
    },
    estimatedMinutes: {
      type: Number,
      default: 15,
    },
    summary: {
      type: String,
      default: '',
    },
    content: {
      explanation: { type: String, default: '' },
      realWorldExamples: [
        {
          title: String,
          scenario: String,
          takeaway: String,
        },
      ],
      codeSnippets: [
        {
          title: String,
          language: { type: String, default: 'javascript' },
          code: String,
          explanation: String,
        },
      ],
      practicalExercises: [
        {
          prompt: String,
          hint: String,
          solution: String,
        },
      ],
      commonMistakes: [
        {
          mistake: String,
          reason: String,
          fix: String,
        },
      ],
    },
    tags: {
      type: [String],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

topicSchema.index({ subject: 1, slug: 1 }, { unique: true });
topicSchema.index({ title: 'text', summary: 'text', tags: 'text' });

const Topic = mongoose.model('Topic', topicSchema);
export default Topic;
