const router = require('express').Router();
const MentorSession = require('../models/MentorSession');
const Notification = require('../models/Notification');
const User = require('../models/User');

/* ---------- Schedule mentor session (students only) ---------- */
router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can schedule sessions' });
    }

    const { mentorId, date, time, duration, topic, location } = req.body;
    
    // Check if student has a mentor assigned
    const student = await User.findById(req.user._id);
    if (!student.mentor || student.mentor.toString() !== mentorId) {
      return res.status(403).json({ message: 'Mentor not assigned to you' });
    }

    const session = await MentorSession.create({
      student: req.user._id,
      mentor: mentorId,
      date,
      time,
      duration: duration || 60,
      topic,
      location: location || 'Online'
    });

    // Notify mentor
    const mentor = await User.findById(mentorId);
    if (mentor) {
      await Notification.create({
        userId: mentor.userId,
        title: 'New Mentor Session Scheduled',
        body: `${req.user.name} scheduled a session on ${new Date(date).toLocaleDateString()} at ${time}`,
        type: 'mentor'
      });
    }

    res.status(201).json({ session });
  } catch (e) {
    next(e);
  }
});

/* ---------- Get my sessions ---------- */
router.get('/my', async (req, res, next) => {
  try {
    let sessions;
    if (req.user.role === 'student') {
      sessions = await MentorSession.find({ student: req.user._id })
        .populate('mentor', 'userId name profile')
        .sort({ date: 1 })
        .lean();
    } else if (req.user.role === 'mentor') {
      sessions = await MentorSession.find({ mentor: req.user._id })
        .populate('student', 'userId name profile')
        .sort({ date: 1 })
        .lean();
    } else {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json({ sessions });
  } catch (e) {
    next(e);
  }
});

/* ---------- Update session status ---------- */
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const session = await MentorSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Check permissions
    if (req.user.role === 'student' && session.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (req.user.role === 'mentor' && session.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    session.status = status;
    if (notes) session.notes = notes;
    await session.save();

    res.json({ session });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

