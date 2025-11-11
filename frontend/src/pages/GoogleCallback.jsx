// src/pages/GoogleCallback.jsx
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { jwtDecode } from 'jwt-decode';
import api from '../api/axios';

const GoogleCallback = ({ onLogin }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');

    if (error) {
      toast.error('Google authentication failed. Please try again.');
      navigate('/login', { replace: true });
      return;
    }

    if (token) {
      // Store token first
      localStorage.setItem('token', token);
      
      // Fetch user info from backend
      const fetchUserInfo = async () => {
        try {
          const response = await api.get('/profile/me');
          const user = {
            userId: response.data.user.userId,
            name: response.data.user.name,
            role: response.data.user.role,
            email: response.data.user.email,
            profile: response.data.user.profile
          };
          
          // Store user
          localStorage.setItem('user', JSON.stringify(user));
          
          // Call onLogin if provided (for App.jsx state update)
          if (onLogin) {
            onLogin(user, token);
          }
          
          toast.success(`Welcome, ${user.name}!`);
          
          // Navigate based on role
          if (user.role === 'admin') {
            navigate('/admin', { replace: true });
          } else if (user.role === 'mentor') {
            navigate('/mentor-dashboard', { replace: true });
          } else {
            navigate('/dashboard', { replace: true });
          }
        } catch (error) {
          console.error('Error fetching user info:', error);
          // Fallback: try to decode token for basic info
          try {
            const decoded = jwtDecode(token);
            const user = {
              userId: decoded.id || 'unknown',
              name: 'Google User',
              role: decoded.role || 'student',
              email: ''
            };
            localStorage.setItem('user', JSON.stringify(user));
            if (onLogin) {
              onLogin(user, token);
            }
            navigate('/dashboard', { replace: true });
          } catch (decodeError) {
            toast.error('Failed to process authentication. Please try again.');
            localStorage.removeItem('token');
            navigate('/login', { replace: true });
          }
        }
      };
      
      fetchUserInfo();
    } else {
      // No token and no error - redirect to login
      navigate('/login', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Completing sign in...</p>
      </div>
    </div>
  );
};

export default GoogleCallback;

