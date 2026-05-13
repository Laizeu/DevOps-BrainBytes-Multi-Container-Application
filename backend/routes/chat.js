const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Message = require('../models/Message');
const User = require('../models/User');
const { queryAI } = require('../services/aiService');

// POST /api/chat — send a message and get AI response
router.post('/', async (req, res) => {
  try {
    const { message, sessionId, userId, subject } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const sid = sessionId || uuidv4();

    // Query the AI service
    const aiResult = await queryAI(message);
    const resolvedSubject = subject || aiResult.subject || 'General';

    // Save user message
    const userMsg = await Message.create({
      userId: userId || null,
      role: 'user',
      content: message,
      subject: resolvedSubject,
      questionType: aiResult.questionType,
      sentiment: aiResult.sentiment,
      sessionId: sid,
    });

    // Save assistant message
    const assistantMsg = await Message.create({
      userId: userId || null,
      role: 'assistant',
      content: aiResult.response,
      subject: resolvedSubject,
      questionType: aiResult.questionType,
      sentiment: 'neutral',
      sessionId: sid,
    });

    // Increment user session count if userId provided
    if (userId) {
      await User.findByIdAndUpdate(userId, {
        $inc: { totalSessions: 1 },
        lastActive: Date.now(),
      });
    }

    res.json({
      success: true,
      sessionId: sid,
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      metadata: {
        subject: resolvedSubject,
        questionType: aiResult.questionType,
        sentiment: aiResult.sentiment,
        source: aiResult.source,
      },
    });
  } catch (err) {
    console.error('Chat route error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/chat/history/:sessionId — get chat history for a session
router.get('/history/:sessionId', async (req, res) => {
  try {
    const messages = await Message.find({ sessionId: req.params.sessionId })
      .sort({ createdAt: 1 })
      .select('-__v');
    res.json({ success: true, count: messages.length, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/chat/recent/:userId — recent messages for a user (dashboard)
router.get('/recent/:userId', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const messages = await Message.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('-__v');

    // Group by session for summary
    const sessions = {};
    messages.forEach((msg) => {
      if (!sessions[msg.sessionId]) {
        sessions[msg.sessionId] = {
          sessionId: msg.sessionId,
          subject: msg.subject,
          startedAt: msg.createdAt,
          messageCount: 0,
        };
      }
      sessions[msg.sessionId].messageCount++;
    });

    res.json({
      success: true,
      recentMessages: messages,
      sessions: Object.values(sessions).slice(0, 10),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/chat/stats — overall stats (for dashboard)
router.get('/stats/overview', async (req, res) => {
  try {
    const totalMessages = await Message.countDocuments({ role: 'user' });
    const subjectBreakdown = await Message.aggregate([
      { $match: { role: 'user' } },
      { $group: { _id: '$subject', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const sentimentBreakdown = await Message.aggregate([
      { $match: { role: 'user' } },
      { $group: { _id: '$sentiment', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: { totalMessages, subjectBreakdown, sentimentBreakdown },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;