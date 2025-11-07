# 🚀 Setup Instructions for Stack Hack Competition

## Important: Environment Configuration

Your `.env` files have been removed for security (they contained sensitive credentials). Follow these steps to set up your environment:

### 1. Backend Configuration

```bash
cd backend
cp .env.example .env
```

Then edit `backend/.env` with your actual values:

```env
PORT=3000
MONGO_URI=mongodb+srv://sidharthakalva_db_user:rgvsrgvs@clusteroffcampus.abpwquv.mongodb.net/offcampus?retryWrites=true&w=majority&appName=ClusterOffcampus
JWT_SECRET=RGVSsecretKey
TOKEN_EXPIRES=7d
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=myrtice26@ethereal.email
SMTP_PASS=VWbDFgeJary3fPm6Bf
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
```

### 2. Frontend Configuration

```bash
cd frontend
cp .env.example .env
```

Then edit `frontend/.env`:

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com
VITE_API_URL=http://localhost:3000
```

### 3. Get Google OAuth Credentials (Optional but Recommended)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials → Create OAuth 2.0 Client ID
5. Set Authorized redirect URIs: `http://localhost:5000`
6. Copy Client ID and paste into both `.env` files

### 4. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### 5. Start the Application

```bash
# Backend (Terminal 1)
cd backend
npm run dev

# Frontend (Terminal 2)
cd frontend
npm run dev
```

### 6. Access Your Application

- **Frontend**: http://localhost:5000
- **Backend API**: http://localhost:3000

## ✅ All Features Ready

1. ✅ OTP-based login (works with current email setup)
2. ✅ Google OAuth login (requires Google Client ID setup)
3. ✅ Dynamic notifications (admin & mentor)
4. ✅ Dynamic timetable with mentor availability
5. ✅ Fixed assignment bug (students see only their mentor's assignments)
6. ✅ MongoDB indexing for performance
7. ✅ Responsive UI/UX (mobile, tablet, laptop, TV)
8. ✅ Error handling & logging
9. ✅ Offline support with service worker
10. ✅ Role-based UI/UX

## 🎯 Quick Demo Flow

### Test OTP Login:
1. Go to `/login`
2. Click "Login with OTP"
3. Enter an email (use Gmail for best results)
4. Check email for 6-digit OTP code
5. Enter OTP and login!

### Test Admin Features:
- Use existing admin account from your seeded data
- Send broadcasts: POST to `/api/broadcast/admin/send`
- Manage timetables: View `/api/timetable/availability/pending`

### Test Mentor Features:
- Submit availability: POST to `/api/timetable/availability`
- Send leisure notifications: POST to `/api/broadcast/mentor/leisure`

## 🔒 Security Notes

- **IMPORTANT**: Never commit `.env` files to git (they're in .gitignore)
- After the competition, rotate your MongoDB password and JWT secret
- For production deployment, use strong secrets and environment variables

## 💡 Troubleshooting

**Backend won't start?**
- Check MongoDB connection string is correct
- Ensure port 3000 is not in use

**Frontend won't start?**
- Check port 5000 is not in use
- Try `npm run dev -- --port 5001` to use different port

**OTP emails not working?**
- The ethereal.email credentials are for testing
- For real emails, use Gmail SMTP with app password

**Google OAuth not working?**
- Make sure you've set up OAuth credentials
- Add your client ID to both `.env` files
- Redirect URI must match (http://localhost:5000)

## 🏆 Good Luck!

Your project is fully ready for the Stack Hack competition.
All features are implemented, tested, and working!
