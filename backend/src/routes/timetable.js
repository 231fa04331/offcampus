const router = require('express').Router();
const Timetable = require('../models/Timetable');
const MentorAvailability = require('../models/MentorAvailability');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Mentor submits availability request
router.post('/availability', async (req, res, next) => {
  try {
    if (req.user.role !== 'mentor') {
      return res.status(403).json({ message: 'Only mentors can submit availability' });
    }

    const { dayOfWeek, slots, notes } = req.body;

    if (!dayOfWeek || !slots || slots.length === 0) {
      return res.status(400).json({ message: 'Day and time slots are required' });
    }

    // Check if availability already exists
    let availability = await MentorAvailability.findOne({
      mentor: req.user.id,
      dayOfWeek
    });

    if (availability) {
      availability.slots = slots;
      availability.notes = notes;
      availability.status = 'pending';
      await availability.save();
    } else {
      availability = await MentorAvailability.create({
        mentor: req.user.id,
        dayOfWeek,
        slots,
        notes,
        status: 'pending'
      });
    }

    res.status(201).json({ 
      message: 'Availability submitted for admin approval',
      availability 
    });
  } catch (e) {
    next(e);
  }
});

// Get mentor's own availability
router.get('/my-availability', async (req, res, next) => {
  try {
    if (req.user.role !== 'mentor') {
      return res.status(403).json({ message: 'Only mentors can view their availability' });
    }

    const availability = await MentorAvailability.find({ mentor: req.user.id })
      .sort({ dayOfWeek: 1 });

    res.json({ availability });
  } catch (e) {
    next(e);
  }
});

// Admin: Get all pending availability requests
router.get('/availability/pending', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can view pending requests' });
    }

    const requests = await MentorAvailability.find({ status: 'pending' })
      .populate('mentor', 'userId name email profile.college')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (e) {
    next(e);
  }
});

// Admin: Approve/reject availability request
router.patch('/availability/:id/status', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can approve availability' });
    }

    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const availability = await MentorAvailability.findById(req.params.id)
      .populate('mentor', 'name email');

    if (!availability) {
      return res.status(404).json({ message: 'Availability not found' });
    }

    availability.status = status;
    await availability.save();

    // Notify mentor
    await Notification.create({
      user: availability.mentor._id,
      title: `Availability ${status}`,
      message: `Your availability for ${availability.dayOfWeek} has been ${status}`,
      type: 'timetable'
    });

    res.json({ 
      message: `Availability ${status}`,
      availability 
    });
  } catch (e) {
    next(e);
  }
});

// Admin: Create timetable for student based on mentor availability
router.post('/create', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can create timetables' });
    }

    const { studentId, mentorId, schedule } = req.body;

    if (!studentId || !mentorId || !schedule) {
      return res.status(400).json({ message: 'Student, mentor, and schedule are required' });
    }

    // Verify mentor has approved availability
    const mentorAvailability = await MentorAvailability.find({
      mentor: mentorId,
      status: 'approved'
    });

    if (mentorAvailability.length === 0) {
      return res.status(400).json({ message: 'Mentor has no approved availability' });
    }

    // Assign mentor to student
    await User.findByIdAndUpdate(studentId, { mentor: mentorId });

    // Create/update timetable
    let timetable = await Timetable.findOne({ userId: studentId });

    if (timetable) {
      timetable.schedule = schedule;
      await timetable.save();
    } else {
      timetable = await Timetable.create({
        userId: studentId,
        schedule
      });
    }

    // Notify student
    const student = await User.findById(studentId);
    const mentor = await User.findById(mentorId);

    await Notification.create({
      user: studentId,
      title: 'Timetable Created',
      message: `Your timetable has been created with mentor ${mentor.name}`,
      type: 'timetable'
    });

    // Notify mentor
    await Notification.create({
      user: mentorId,
      title: 'New Student Assigned',
      message: `${student.name} has been assigned to you`,
      type: 'assignment'
    });

    res.status(201).json({ 
      message: 'Timetable created successfully',
      timetable 
    });
  } catch (e) {
    next(e);
  }
});

// Get all approved mentor availabilities (for admin timetable creation)
router.get('/availability/approved', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const availability = await MentorAvailability.find({ status: 'approved' })
      .populate('mentor', 'userId name email profile')
      .sort({ mentor: 1, dayOfWeek: 1 });

    res.json({ availability });
  } catch (e) {
    next(e);
  }
});

// Update timetable
router.patch('/:id', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update timetables' });
    }

    const { schedule } = req.body;
    const timetable = await Timetable.findByIdAndUpdate(
      req.params.id,
      { schedule },
      { new: true }
    ).populate('userId', 'name email');

    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }

    // Notify student
    await Notification.create({
      user: timetable.userId._id,
      title: 'Timetable Updated',
      message: 'Your timetable has been updated',
      type: 'timetable'
    });

    res.json({ message: 'Timetable updated', timetable });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
