const router = require('express').Router();
const BroadcastNotification = require('../models/BroadcastNotification');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Admin sends broadcast to all users or specific role
router.post('/admin/send', async (req, res, next) => {
  try {
    const { title, message, targetRole = 'all', priority = 'medium', type = 'announcement', expiresIn } = req.body;

    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can send broadcasts' });
    }

    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 60 * 60 * 1000) : null;

    const broadcast = await BroadcastNotification.create({
      title,
      message,
      type,
      sender: req.user.id,
      targetRole,
      priority,
      expiresAt
    });

    // Get target users based on role
    let query = { isActive: true, deletedAt: { $exists: false } };
    if (targetRole !== 'all') {
      query.role = targetRole;
    }
    const targetUsers = await User.find(query).select('_id');

    // Create individual notifications for each user
    const notifications = targetUsers.map(user => ({
      user: user._id,
      type,
      title,
      message,
      priority,
      metadata: { broadcastId: broadcast._id }
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json({ 
      message: `Broadcast sent to ${notifications.length} users`,
      broadcast,
      recipientCount: notifications.length
    });
  } catch (e) {
    next(e);
  }
});

// Mentor sends leisure hours notification
router.post('/mentor/leisure', async (req, res, next) => {
  try {
    const { title, message, availableFrom, availableTo, targetStudents } = req.body;

    if (req.user.role !== 'mentor') {
      return res.status(403).json({ message: 'Only mentors can send leisure notifications' });
    }

    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    const broadcast = await BroadcastNotification.create({
      title,
      message,
      type: 'leisure',
      sender: req.user.id,
      targetRole: 'student',
      targetUsers: targetStudents || [],
      priority: 'medium'
    });

    // Find mentor's mentees or specific target students
    let targetUsers;
    if (targetStudents && targetStudents.length > 0) {
      targetUsers = await User.find({ 
        _id: { $in: targetStudents },
        isActive: true 
      }).select('_id');
    } else {
      // Send to all mentees
      targetUsers = await User.find({ 
        mentor: req.user.id,
        isActive: true 
      }).select('_id');
    }

    // Create notifications
    const notifications = targetUsers.map(user => ({
      user: user._id,
      type: 'leisure',
      title,
      message: `${message}${availableFrom && availableTo ? ` (Available: ${availableFrom} - ${availableTo})` : ''}`,
      priority: 'medium',
      metadata: { 
        broadcastId: broadcast._id,
        availableFrom,
        availableTo
      }
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json({ 
      message: `Leisure notification sent to ${notifications.length} students`,
      broadcast,
      recipientCount: notifications.length
    });
  } catch (e) {
    next(e);
  }
});

// Get all broadcasts for current user
router.get('/my-broadcasts', async (req, res, next) => {
  try {
    const query = {
      isActive: true,
      $or: [
        { targetRole: 'all' },
        { targetRole: req.user.role },
        { targetUsers: req.user.id }
      ]
    };

    const broadcasts = await BroadcastNotification.find(query)
      .populate('sender', 'name role profile.avatar')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ broadcasts });
  } catch (e) {
    next(e);
  }
});

// Mark broadcast as read
router.post('/:id/read', async (req, res, next) => {
  try {
    const broadcast = await BroadcastNotification.findById(req.params.id);
    
    if (!broadcast) {
      return res.status(404).json({ message: 'Broadcast not found' });
    }

    if (!broadcast.readBy.includes(req.user.id)) {
      broadcast.readBy.push(req.user.id);
      await broadcast.save();
    }

    res.json({ message: 'Marked as read' });
  } catch (e) {
    next(e);
  }
});

// Get broadcast analytics (admin/mentor only)
router.get('/:id/analytics', async (req, res, next) => {
  try {
    if (!['admin', 'mentor'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const broadcast = await BroadcastNotification.findById(req.params.id)
      .populate('sender', 'name role')
      .populate('readBy', 'name email role');

    if (!broadcast) {
      return res.status(404).json({ message: 'Broadcast not found' });
    }

    // Ensure user is the sender or admin
    if (broadcast.sender._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const totalRecipients = broadcast.targetUsers.length > 0 
      ? broadcast.targetUsers.length 
      : await User.countDocuments({ 
          role: broadcast.targetRole === 'all' ? { $exists: true } : broadcast.targetRole,
          isActive: true 
        });

    res.json({
      broadcast,
      analytics: {
        totalRecipients,
        readCount: broadcast.readBy.length,
        readPercentage: totalRecipients > 0 ? ((broadcast.readBy.length / totalRecipients) * 100).toFixed(2) : 0
      }
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
