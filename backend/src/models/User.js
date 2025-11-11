const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    name:   { type: String, required: true },
    role:   { type: String, enum: ['student', 'mentor', 'admin'], default: 'student' },
    email:  { type: String, required: true, unique: true },
    passwordHash: { type: String },
    emailVerified: { type: Boolean, default: false },
    googleId: { type: String, sparse: true },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    profile: {
      college:   { type: String },
      year:      { type: Number },
      commuting: { type: Boolean, default: false },
      homeTown:  { type: String },
      phone:     { type: String },
      bio:       { type: String },
      avatar:    { type: String },
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
      }
    },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // only for students
  },
  { timestamps: true }
);

// Indexes for better query performance
// Note: email and userId already have unique indexes from schema definition above
UserSchema.index({ role: 1 });
UserSchema.index({ googleId: 1 }, { sparse: true });
UserSchema.index({ 'profile.location': '2dsphere' }); // Geospatial index for location-based queries
UserSchema.index({ isActive: 1, deletedAt: 1 });

module.exports = mongoose.model('User', UserSchema);