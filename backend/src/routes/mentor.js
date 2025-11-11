// src/routes/mentor.js
const router = require('express').Router();
const MentorMatch = require('../models/MentorMatch');
const User = require('../models/User');
const Notification = require('../models/Notification');

/* ---------- Get all mentors ---------- */
router.get('/', async (req, res, next) => {
    try {
        const mentors = await User.find({ role: 'mentor' }).select('userId name profile email').lean();
        res.json({ mentors });
    } catch(e) {
        next(e);
    }
});

/* ---------- Student requests a mentor ---------- */
router.post('/request', async (req, res, next) => {
  try {
    const { mentorId } = req.body;
    if (req.user.role !== 'student')
      return res.status(403).json({ message: 'Only students can request mentors' });

    // Already has an active or pending mentor request?
    const existing = await MentorMatch.findOne({ student: req.user._id, status: { $in: ['active', 'pending'] } });
    if (existing) {
      return res.status(400).json({ message: 'You already have an active or pending mentor request.' });
    }

    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== 'mentor') {
      return res.status(404).json({ message: 'Mentor not found' });
    }
    
    const match = await MentorMatch.create({
      student: req.user._id,
      mentor: mentor._id,
      status: 'pending',
    });

    // Notify admin
    const admins = await User.find({ role: 'admin' });
    const notifications = admins.map(admin => ({
        userId: admin._id,
        title: 'New Mentor Request',
        body: `${req.user.name} has requested ${mentor.name} as their mentor.`,
        type: 'admin'
    }));
    await Notification.insertMany(notifications);


    res.status(201).json({
      message: 'Mentor request sent successfully. It is pending admin approval.',
      match,
    });
  } catch (e) {
    console.error('Error in mentor request:', e);
    next(e);
  }
});

/* ---------- Get all pending mentor requests (for admins) ---------- */
router.get('/requests/pending', async (req, res, next) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can view pending requests' });
        }
        const requests = await MentorMatch.find({ status: 'pending' })
            .populate('student', 'userId name email')
            .populate('mentor', 'userId name email')
            .lean();
        res.json({ requests });
    } catch (e) {
        next(e);
    }
});

/* ---------- Mentor fetches his/her active mentees ---------- */
router.get('/my-mentees', async (req, res, next) => {
  try {
    if (req.user.role !== 'mentor')
      return res.status(403).json({ message: 'Only mentors can view mentees' });

    const matches = await MentorMatch.find({ mentor: req.user._id, status: 'active' })
      .populate('student', 'userId name profile')
      .lean();

    const mentees = matches.map(m => m.student);
    res.json({ mentees });
  } catch (e) {
    next(e);
  }
});

/* ---------- Student fetches their assigned mentor ---------- */
router.get('/my-mentor', async (req, res, next) => {
  try {
    console.log('Fetching mentor for user:', req.user.userId, 'role:', req.user.role);
    if (req.user.role !== 'student')
      return res.status(403).json({ message: 'Only students can view their mentor' });

    console.log('Querying MentorMatch for student ID:', req.user._id);
    const match = await MentorMatch.findOne({ student: req.user._id, status: 'active' })
      .populate('mentor', 'userId name profile email')
      .lean();
     
    console.log('MentorMatch query result:', match);
    if (match) {
      console.log('Populated mentor data:', match.mentor);
    }

    if (!match || !match.mentor) {
      console.log('No mentor found for student');
      return res.json({ mentor: null, message: 'No mentor assigned' });
    }

    console.log('Mentor found:', match.mentor.userId);
    res.json({ mentor: match.mentor });
  } catch (e) {
    console.error('Error fetching mentor:', e);
    next(e);
  }
});

module.exports = router;