const mongoose = require('mongoose');

const OTPSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true,
    index: true
  },
  otp: { 
    type: String, 
    required: true 
  },
  purpose: {
    type: String,
    enum: ['signup', 'login', 'password-reset', 'email-update'],
    default: 'login'
  },
  expiresAt: { 
    type: Date, 
    required: true,
    index: { expires: 0 }
  },
  verified: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

OTPSchema.index({ email: 1, expiresAt: 1 });

module.exports = mongoose.model('OTP', OTPSchema);
