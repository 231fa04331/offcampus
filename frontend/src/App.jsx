import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useState, useEffect, lazy, Suspense } from 'react';
import OTPLogin from './pages/OTPLogin';
import Register from './pages/Register';
import Landing from './pages/Landing';
import GoogleCallback from './pages/GoogleCallback';
import ProtectedRoute from './routes/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Bookings = lazy(() => import('./pages/Bookings'));
const Mentor = lazy(() => import('./pages/Mentor'));
const Notifications = lazy(() => import('./pages/Notifications'));
const AdminEnhanced = lazy(() => import('./pages/AdminEnhanced'));
const Clubs = lazy(() => import('./pages/Clubs'));
const Holidays = lazy(() => import('./pages/Holidays'));
const Profile = lazy(() => import('./pages/Profile'));
const Assignments = lazy(() => import('./pages/Assignments'));
const Sessions = lazy(() => import('./pages/Sessions'));
const MentorDashboard = lazy(() => import('./pages/MentorDashboard'));
const StudentPerformance = lazy(() => import('./pages/StudentPerformance'));

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/landing';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen">
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div></div>}>
            <Routes>
              <Route
                path="/landing"
                element={<Landing />}
              />
              <Route
                path="/login"
                element={
                  user ? <Navigate to="/dashboard" /> : <OTPLogin onLogin={handleLogin} />
                }
              />
              <Route
                path="/register"
                element={
                  user ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />
                }
              />
              <Route
                path="/auth/google/callback"
                element={<GoogleCallback onLogin={handleLogin} />}
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookings"
                element={
                  <ProtectedRoute>
                    <Bookings user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mentor"
                element={
                  <ProtectedRoute>
                    {user?.role === 'mentor' ? (
                      <MentorDashboard user={user} onLogout={handleLogout} />
                    ) : (
                      <Mentor user={user} onLogout={handleLogout} />
                    )}
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mentor-dashboard"
                element={
                  <ProtectedRoute requiredRole="mentor">
                    <MentorDashboard user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <Notifications user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminEnhanced user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/clubs"
                element={
                  <ProtectedRoute>
                    <Clubs user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/holidays"
                element={
                  <ProtectedRoute>
                    <Holidays user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/assignments"
                element={
                  <ProtectedRoute>
                    <Assignments user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/sessions"
                element={
                  <ProtectedRoute>
                    <Sessions user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/student-performance/:studentId"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <StudentPerformance user={user} onLogout={handleLogout} />
                  </ProtectedRoute>
                }
              />
              <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Navigate to="/landing" />} />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;

