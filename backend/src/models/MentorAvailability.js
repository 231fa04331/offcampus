const mongoose = require('mongoose');

const MentorAvailabilitySchema = new mongoose.Schema({
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dayOfWeek: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  slots: [{
    startTime: { type: String, required: true }, // Format: "HH:MM"
    endTime: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
    maxStudents: { type: Number, default: 5 }
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  notes: String
}, { timestamps: true });

MentorAvailabilitySchema.index({ mentor: 1, dayOfWeek: 1 });
MentorAvailabilitySchema.index({ status: 1 });

module.exports = mongoose.model('MentorAvailability', MentorAvailabilitySchema);
