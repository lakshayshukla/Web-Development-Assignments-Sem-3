const express = require('express');
const Note = require('../models/Note');
const { authenticate } = require('../middleware/auth');
const appEvents = require('../events/appEvents');

const router = express.Router();
router.use(authenticate); // saare notes routes protected

// POST /api/notes
router.post('/', async (req, res, next) => {
  try {
    const { title, content } = req.body || {};
    if (!title || !content) return res.status(400).json({ message: 'title and content are required' });
    const note = await Note.create({ title, content, owner: req.user.id });
    appEvents.emit('note:created', note);
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
});

// GET /api/notes  (sirf apne notes)
router.get('/', async (req, res, next) => {
  try {
    res.json(await Note.find({ owner: req.user.id }).sort({ createdAt: 1 }));
  } catch (err) {
    next(err);
  }
});

// GET /api/notes/:id
router.get('/:id', async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, owner: req.user.id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    next(err);
  }
});

// PUT /api/notes/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { title, content } = req.body || {};
    if (!title && !content) return res.status(400).json({ message: 'Provide title or content to update' });
    const update = {};
    if (title) update.title = title;
    if (content) update.content = content;
    const note = await Note.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, update, { new: true });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    appEvents.emit('note:updated', note);
    res.json(note);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/notes/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    appEvents.emit('note:deleted', note);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
