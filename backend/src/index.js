// backend/src/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const passport = require('passport');
const connectDB = require('./config/db');
const { configurePassport } = require('./config/passport');

const protect = require('./middleware/auth');
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const otpRoutes = require('./routes/otp');
const dashboardRoutes = require('./routes/dashboard');
const mentorRoutes = require('./routes/mentor');
const bookingRoutes = require('./routes/booking');
const checkinRoutes = require('./routes/checkin');
const adminRoutes = require('./routes/admin');
const locationRoutes = require('./routes/location');
const analyticsRoutes = require('./routes/analytics');
const clubRoutes = require('./routes/club');
const holidayRoutes = require('./routes/holiday');
const assignmentRoutes = require('./routes/assignment');
const sessionRoutes = require('./routes/session');
const profileRoutes = require('./routes/profile');
const oauthRoutes = require('./routes/oauth');
const broadcastRoutes = require('./routes/broadcast');
const timetableRoutes = require('./routes/timetable');

// Initialize passport configuration
configurePassport();

const app = express();

// CORS configuration - allow credentials for OAuth
app.use(cors({ 
  origin: process.env.FRONTEND_URL || 'http://localhost:3000', 
  credentials: true 
}));
app.use(express.json());
app.use(morgan('dev'));
app.use(cookieParser());

// Session configuration (required for Passport)
app.use(
  session({
    secret: process.env.JWT_SECRET || 'supersecretkey',
    resave: false,
    saveUninitialized: false,
    cookie: { 
      httpOnly: true, 
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      secure: process.env.NODE_ENV === 'production' // HTTPS in production
    }
  })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

/* ---------- API routes ---------- */
app.use('/api/auth', authRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/oauth', oauthRoutes);
app.use('/api/dashboard', protect, dashboardRoutes);
app.use('/api/mentor', protect, mentorRoutes);
app.use('/api/booking', protect, bookingRoutes);
app.use('/api/checkin', protect, checkinRoutes);
app.use('/api/admin', protect, adminRoutes);
app.use('/api/location', protect, locationRoutes);
app.use('/api/analytics', protect, analyticsRoutes);
app.use('/api/club', protect, clubRoutes);
app.use('/api/holiday', protect, holidayRoutes);
app.use('/api/assignment', protect, assignmentRoutes);
app.use('/api/session', protect, sessionRoutes);
app.use('/api/profile', protect, profileRoutes);
app.use('/api/broadcast', protect, broadcastRoutes);
app.use('/api/timetable', protect, timetableRoutes);

/* ---------- Global error handler ---------- */
app.use(errorHandler);

/* ---------- Start server ---------- */
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, '127.0.0.1', () => console.log(`🚀 Server running on port ${PORT}`));
});
