# Off-Campus Student Support Platform

## Overview

This is a full-stack web application designed to support off-campus students with comprehensive resource management, mentor matching, location-based services, and real-time notifications. The platform serves three user roles: Students, Mentors, and Admins, each with tailored dashboards and functionality.

The system enables students to manage their academic schedules, book campus resources, connect with mentors, join clubs, and stay updated through a sophisticated notification system. Mentors can track their mentees, manage assignments, and share availability. Admins have analytics dashboards to monitor platform engagement and user activity.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with Vite for fast development and optimized builds
- React Router DOM for client-side routing
- Tailwind CSS for responsive UI styling
- Recharts for data visualization
- Axios for HTTP requests with interceptors for auth token management

**Key Design Decisions:**
- **SPA Architecture**: Single-page application for smooth user experience
- **Protected Routes**: Authentication middleware ensures only logged-in users access protected pages
- **Token-based Auth**: JWT tokens stored in localStorage with automatic refresh on API calls
- **Role-based UI**: Dynamic component rendering based on user role (student/mentor/admin)
- **Offline Support**: Service worker implementation for offline functionality and PWA capabilities
- **Code Splitting**: Manual chunks for vendor libraries (React, charts) to optimize load times

**Authentication Flow:**
- Multiple authentication methods: Traditional email/password, OTP-based login, and Google OAuth
- OTP system with 10-minute expiration and countdown timer
- JWT token validation with automatic logout on expiration

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js framework
- MongoDB Atlas with Mongoose ODM
- JWT for authentication
- Nodemailer for email services
- Passport.js for OAuth strategies

**Core Design Patterns:**

1. **MVC-like Structure**: 
   - Models: Mongoose schemas with validation and indexes
   - Routes: RESTful API endpoints organized by feature
   - Middleware: Authentication, role-checking, and error handling

2. **Authentication Strategy**:
   - Multi-provider support (local, Google OAuth)
   - OTP-based authentication with email verification
   - Password hashing with bcryptjs
   - Role-based access control (RBAC) middleware

3. **Database Design**:
   - **User Model**: Supports multiple auth providers with `authProvider` field (local/google)
   - **Geospatial Indexes**: 2dsphere indexes for location-based queries
   - **Referential Integrity**: ObjectId references between collections (User ↔ MentorMatch, Assignment ↔ User)
   - **Compound Indexes**: Optimized queries for common access patterns (userId + timestamp, resource + date + time)

4. **Location Services**:
   - Haversine formula for accurate distance calculation
   - Campus proximity verification (500m threshold)
   - GeoJSON Point format for MongoDB geospatial queries
   - Real-time location tracking with browser Geolocation API

5. **Notification System**:
   - **Broadcast Notifications**: Admins can send to all users or specific roles
   - **Targeted Notifications**: Mentor-to-student, club events, assignments
   - **Smart Categorization**: Types include class, transport, event, holiday, club, assignment, mentor, timetable
   - **TTL Expiration**: Automatic cleanup with MongoDB TTL indexes

6. **Resource Booking**:
   - Conflict detection via unique compound index (resource + date + time slot)
   - Status tracking (confirmed, cancelled, pending)
   - Date-based filtering for upcoming bookings

### External Dependencies

**Database:**
- MongoDB Atlas (cloud-hosted NoSQL database)
- Connection string format: `mongodb+srv://username:password@cluster.mongodb.net/dbname`
- Features used: Geospatial queries, TTL indexes, aggregation pipelines

**Email Service:**
- SMTP-based email delivery (Gmail or Ethereal for development)
- OTP delivery with HTML templates
- Password reset functionality
- Configuration: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS

**Google OAuth:**
- Google OAuth 2.0 Client for authentication
- Client ID required in both frontend and backend
- Email validation ensures only @gmail.com addresses
- Automatic user creation on first OAuth login

**Third-party NPM Packages:**

Backend:
- `express`: Web framework
- `mongoose`: MongoDB ODM with schema validation
- `jsonwebtoken`: JWT token generation and verification
- `bcryptjs`: Password hashing
- `nodemailer`: Email service integration
- `passport-google-oauth20`: Google OAuth strategy
- `otp-generator`: Secure OTP generation
- `cors`: Cross-origin resource sharing
- `morgan`: HTTP request logging

Frontend:
- `@react-oauth/google`: Google OAuth integration for React
- `axios`: HTTP client with interceptors
- `jwt-decode`: JWT token parsing
- `react-router-dom`: Client-side routing
- `recharts`: Data visualization charts
- `lucide-react`, `react-icons`: Icon libraries
- `react-hot-toast`: Toast notifications

**Environment Configuration:**
- Backend requires: PORT, MONGO_URI, JWT_SECRET, SMTP credentials, GOOGLE_CLIENT_ID/SECRET
- Frontend requires: VITE_API_URL, VITE_GOOGLE_CLIENT_ID
- Development proxy: Frontend proxies `/api` requests to backend

**Security Considerations:**
- Fake email domain blocking (example.com, test.com, etc.)
- Admin registration restricted (only students/mentors can self-register)
- Password strength validation (minimum 8 characters)
- JWT expiration handling with automatic logout
- Account deletion with soft delete (deletedAt field)
- Active account verification in auth middleware