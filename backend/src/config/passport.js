// src/config/passport.js
const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const User = require('../models/User');

const configurePassport = () => {
  // Only configure Google OAuth if environment variables are set
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: process.env.GOOGLE_CALLBACK_URL,
        },
      // verify callback
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Google returns an array of emails – we pick the primary one
          const email = profile.emails[0].value;
          const name = profile.displayName;
          const googleId = profile.id;
          const picture = profile.photos && profile.photos[0] ? profile.photos[0].value : null;

          // Try to find an existing user by email or googleId
          let user = await User.findOne({ 
            $or: [{ email }, { googleId }] 
          });

          if (!user) {
            // Create new user
            const userId = `S${Date.now().toString().slice(-6)}`;
            user = await User.create({
              userId,
              name,
              email,
              googleId,
              authProvider: 'google',
              emailVerified: true,
              role: 'student', // Default role for OAuth users
              profile: {
                avatar: picture
              }
            });
          } else {
            // Update existing user with Google info if not already set
            if (!user.googleId) {
              user.googleId = googleId;
              user.authProvider = 'google';
              user.emailVerified = true;
            }
            // Update avatar if provided and not already set
            if (picture && !user.profile?.avatar) {
              user.profile = user.profile || {};
              user.profile.avatar = picture;
            }
            await user.save();
          }

          // Check if account is active
          if (!user.isActive || user.deletedAt) {
            return done(new Error('Account is inactive or deleted'), null);
          }

          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
    );
    console.log('✅ Google OAuth strategy configured');
  } else {
    console.warn('⚠️  Google OAuth not configured - missing GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, or GOOGLE_CALLBACK_URL in environment variables');
  }

  // Serialize the user for the session
  passport.serializeUser((user, done) => done(null, user._id || user.id));

  // Deserialize the user from the session
  passport.deserializeUser((id, done) =>
    User.findById(id)
      .then((user) => done(null, user))
      .catch((err) => done(err, null))
  );
};

module.exports = { configurePassport };

