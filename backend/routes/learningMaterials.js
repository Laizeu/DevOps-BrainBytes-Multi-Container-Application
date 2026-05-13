const express = require('express');
const router = express.Router();
const LearningMaterial = require('../models/LearningMaterial');

// GET /api/materials — list all (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { subject, difficulty, search } = req.query;
    const filter = {};

    if (subject) filter.subject = subject;
    if (difficulty) filter.difficulty = difficulty;
    if (search) filter.$text = { $search: search };

    const materials = await LearningMaterial.find(filter)
      .populate('createdBy', 'name email')
      .select('-__v')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: materials.length, data: materials });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/materials/:id — get single material (and increment viewCount)
router.get('/:id', async (req, res) => {
  try {
    const material = await LearningMaterial.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    )
      .populate('createdBy', 'name email')
      .select('-__v');

    if (!material) return res.status(404).json({ success: false, message: 'Material not found' });
    res.json({ success: true, data: material });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// POST /api/materials — create material
router.post('/', async (req, res) => {
  try {
    const { subject, topic, content, difficulty, tags, createdBy } = req.body;
    const material = await LearningMaterial.create({
      subject,
      topic,
      content,
      difficulty,
      tags: tags || [],
      createdBy: createdBy || null,
    });
    res.status(201).json({ success: true, data: material });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// PUT /api/materials/:id — update material
router.put('/:id', async (req, res) => {
  try {
    const { subject, topic, content, difficulty, tags } = req.body;
    const material = await LearningMaterial.findByIdAndUpdate(
      req.params.id,
      { subject, topic, content, difficulty, tags },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!material) return res.status(404).json({ success: false, message: 'Material not found' });
    res.json({ success: true, data: material });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// DELETE /api/materials/:id — delete material
router.delete('/:id', async (req, res) => {
  try {
    const material = await LearningMaterial.findByIdAndDelete(req.params.id);
    if (!material) return res.status(404).json({ success: false, message: 'Material not found' });
    res.json({ success: true, message: 'Material deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;