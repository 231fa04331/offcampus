import { Link, useLocation } from 'react-router-dom';
import { LogOut, Home, Calendar, Users, Bell, Shield, UserPlus, BookOpen } from 'lucide-react';

function Header({ user, onLogout }) {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <div className="flex items-center space-x-2 sm:space-x-8 overflow-hidden">
            <Link to="/dashboard" className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Home className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
              </div>
              <span className="text-sm sm:text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent hidden sm:inline truncate max-w-[120px] md:max-w-none">
                Off-Campus Support
              </span>
              <span className="text-xs font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent sm:hidden">
                OCS
              </span>
            </Link>

            <nav className="hidden lg:flex space-x-1 flex-wrap">
              {user?.role === 'student' && (
                <>
                  <Link
                    to="/dashboard"
                    className={`px-2 lg:px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 lg:space-x-2 text-sm lg:text-base ${
                      isActive('/dashboard')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span className="hidden lg:inline">Dashboard</span>
                  </Link>
                  <Link
                    to="/bookings"
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                      isActive('/bookings')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Bookings</span>
                  </Link>
              <Link
                to={user?.role === 'mentor' ? '/mentor-dashboard' : '/mentor'}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                  isActive('/mentor') || isActive('/mentor-dashboard')
                    ? 'bg-purple-100 text-purple-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Mentor</span>
              </Link>
                  <Link
                    to="/notifications"
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                      isActive('/notifications')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    <span>Notifications</span>
                  </Link>
                  <Link
                    to="/clubs"
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                      isActive('/clubs')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Clubs</span>
                  </Link>
                  <Link
                    to="/holidays"
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                      isActive('/holidays')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Holidays</span>
                  </Link>
                  <Link
                    to="/assignments"
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                      isActive('/assignments')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Assignments</span>
                  </Link>
                  <Link
                    to="/sessions"
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                      isActive('/sessions')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Sessions</span>
                  </Link>
                </>
              )}
              {user?.role === 'mentor' && (
                <>
                  <Link
                    to="/mentor"
                    className={`px-2 lg:px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 lg:space-x-2 text-sm lg:text-base ${
                      isActive('/mentor')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span className="hidden lg:inline">Mentor</span>
                  </Link>
                  <Link
                    to="/assignments"
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                      isActive('/assignments')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Assignments</span>
                  </Link>
                  <Link
                    to="/sessions"
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                      isActive('/sessions')
                        ? 'bg-purple-100 text-purple-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Sessions</span>
                  </Link>
                </>
              )}
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`px-2 lg:px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 lg:space-x-2 text-sm lg:text-base ${
                    isActive('/admin')
                      ? 'bg-purple-100 text-purple-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span className="hidden lg:inline">Admin</span>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            <Link to="/profile" className="hidden sm:flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-800">{user?.name}</span>
                <span className="text-xs text-gray-500 capitalize">{user?.role}</span>
              </div>
            </Link>
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;

