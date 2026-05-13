const mongoose = require('mongoose');

const learningMaterialSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      enum: ['Mathematics', 'Science', 'History', 'English', 'Programming', 'Physics', 'Chemistry', 'Biology', 'General'],
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      maxlength: [200, 'Topic cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    tags: {
      type: [String],
      default: [],
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

// Text index for search
learningMaterialSchema.index({ topic: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('LearningMaterial', learningMaterialSchema);