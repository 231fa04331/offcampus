const mongoose = require('mongoose');

const BroadcastNotificationSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  type: {
    type: String,
    enum: ['announcement', 'alert', 'update', 'leisure', 'event'],
    default: 'announcement'
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetRole: {
    type: String,
    enum: ['all', 'student', 'mentor', 'admin'],
    default: 'all'
  },
  targetUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  readBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  expiresAt: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

BroadcastNotificationSchema.index({ sender: 1, createdAt: -1 });
BroadcastNotificationSchema.index({ targetRole: 1, isActive: 1 });
BroadcastNotificationSchema.index({ createdAt: -1 });
BroadcastNotificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('BroadcastNotification', BroadcastNotificationSchema);
