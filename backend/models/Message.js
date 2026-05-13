const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      enum: ['Mathematics', 'Science', 'History', 'English', 'Programming', 'Physics', 'Chemistry', 'Biology', 'General'],
      default: 'General',
    },
    questionType: {
      type: String,
      enum: ['definition', 'explanation', 'example', 'general'],
      default: 'general',
    },
    sentiment: {
      type: String,
      enum: ['neutral', 'frustrated', 'curious', 'positive'],
      default: 'neutral',
    },
    sessionId: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);