const express = require('express');
const User = require('../models/User');
const Note = require('../models/Note');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, authorize('admin')); // RBAC: sirf admin

// GET /api/admin/users
router.get('/users', async (req, res, next) => {
  try {
    res.json(await User.find().select('-password'));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ message: 'Admin cannot delete self' });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await Note.deleteMany({ owner: user._id });
    res.json({ message: 'User and their notes deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
