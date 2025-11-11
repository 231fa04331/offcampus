const router = require('express').Router();
const MentorSession = require('../models/MentorSession');
const Notification = require('../models/Notification');
const User = require('../models/User');

/* ---------- Request mentor session (students only) ---------- */
router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can request sessions' });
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
      location: location || 'Online',
      status: 'pending'
    });

    // Notify mentor
    const mentor = await User.findById(mentorId);
    if (mentor) {
      await Notification.create({
        userId: mentor._id,
        title: 'New Session Request',
        body: `${req.user.name} requested a session on ${new Date(date).toLocaleDateString()} at ${time}`,
        type: 'mentor'
      });
    }

    res.status(201).json({ session, message: 'Session request sent for mentor approval' });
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

    // Notify the other party about status change
    if (status === 'scheduled') {
      const student = await User.findById(session.student);
      if (student) {
        await Notification.create({
          userId: student._id,
          title: 'Session Request Approved',
          body: `Your session request for ${new Date(session.date).toLocaleDateString()} has been approved by your mentor.`,
          type: 'mentor'
        });
      }
    } else if (status === 'cancelled') {
      const otherParty = req.user.role === 'mentor' ? session.student : session.mentor;
      const otherUser = await User.findById(otherParty);
      if (otherUser) {
        await Notification.create({
          userId: otherUser._id,
          title: 'Session Cancelled',
          body: `Your session for ${new Date(session.date).toLocaleDateString()} has been cancelled.`,
          type: 'mentor'
        });
      }
    }

    res.json({ session });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

