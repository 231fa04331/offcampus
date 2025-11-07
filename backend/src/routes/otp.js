const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OTP = require('../models/OTP');
const { generateOTP, getOTPExpiryTime } = require('../utils/otp');
const { sendMail } = require('../utils/email');
require('dotenv').config();

// Send OTP for signup
router.post('/send-signup-otp', async (req, res, next) => {
  try {
    const { email } = req.body;

    // Validate email format and block fake emails
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Block example.com and other fake domains
    const blockedDomains = ['example.com', 'test.com', 'fake.com', 'dummy.com'];
    const emailDomain = email.split('@')[1].toLowerCase();
    if (blockedDomains.includes(emailDomain)) {
      return res.status(400).json({ message: 'Please use a valid email address' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = getOTPExpiryTime(10);

    // Delete any existing OTPs for this email
    await OTP.deleteMany({ email, purpose: 'signup' });

    // Save OTP
    await OTP.create({ email, otp, purpose: 'signup', expiresAt });

    // Send OTP via email
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Email Verification</h2>
        <p>Your OTP for signup is:</p>
        <h1 style="color: #4F46E5; letter-spacing: 5px;">${otp}</h1>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `;

    await sendMail(email, 'Off-Campus Support - Email Verification OTP', html);

    res.json({ message: 'OTP sent to your email', expiresIn: 600 });
  } catch (e) {
    next(e);
  }
});

// Verify OTP and complete signup
router.post('/verify-signup-otp', async (req, res, next) => {
  try {
    const { email, otp, userId, name, password, role = 'student', profile } = req.body;

    // Restrict admin signup
    if (role === 'admin') {
      return res.status(403).json({ message: 'Admin registration is not allowed' });
    }

    // Validate password
    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long' });
    }

    // Find and verify OTP
    const otpRecord = await OTP.findOne({ 
      email, 
      otp, 
      purpose: 'signup',
      verified: false
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ message: 'OTP expired' });
    }

    // Create user
    const finalUserId = userId || `${role === 'mentor' ? 'M' : 'S'}${Date.now().toString().slice(-6)}`;
    
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      userId: finalUserId,
      name,
      email,
      passwordHash,
      role,
      profile,
      emailVerified: true,
      authProvider: 'local'
    });

    // Mark OTP as verified and delete
    await OTP.deleteMany({ email, purpose: 'signup' });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.TOKEN_EXPIRES || '7d' }
    );

    res.status(201).json({ 
      message: 'Registration successful',
      token,
      user: {
        userId: user.userId,
        name: user.name,
        role: user.role,
        email: user.email,
        profile: user.profile
      }
    });
  } catch (e) {
    next(e);
  }
});

// Send OTP for login
router.post('/send-login-otp', async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email, isActive: { $ne: false } });
    if (!user || user.deletedAt) {
      return res.status(400).json({ message: 'Invalid email' });
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = getOTPExpiryTime(10);

    // Delete existing OTPs
    await OTP.deleteMany({ email, purpose: 'login' });

    // Save OTP
    await OTP.create({ email, otp, purpose: 'login', expiresAt });

    // Send OTP
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Login Verification</h2>
        <p>Hello ${user.name},</p>
        <p>Your OTP for login is:</p>
        <h1 style="color: #4F46E5; letter-spacing: 5px;">${otp}</h1>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you didn't request this, please secure your account.</p>
      </div>
    `;

    await sendMail(email, 'Off-Campus Support - Login OTP', html);

    res.json({ message: 'OTP sent to your email', expiresIn: 600 });
  } catch (e) {
    next(e);
  }
});

// Verify login OTP
router.post('/verify-login-otp', async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email, isActive: { $ne: false } });
    if (!user || user.deletedAt) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const otpRecord = await OTP.findOne({ 
      email, 
      otp, 
      purpose: 'login',
      verified: false
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ message: 'OTP expired' });
    }

    // Delete OTP
    await OTP.deleteMany({ email, purpose: 'login' });

    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.TOKEN_EXPIRES || '7d' }
    );

    res.json({
      token,
      user: {
        userId: user.userId,
        name: user.name,
        role: user.role,
        email: user.email,
        profile: user.profile
      }
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
