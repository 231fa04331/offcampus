import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Header from '../components/Header';
import { Users, BookOpen, Calendar, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

function MentorDashboard({ user, onLogout }) {
  const [mentees, setMentees] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [stats, setStats] = useState({
    totalMentees: 0,
    totalAssignments: 0,
    pendingGradings: 0,
    upcomingSessions: 0,
    pendingRequests: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleSessionAction = async (sessionId, action) => {
    try {
      await api.patch(`/session/${sessionId}/status`, { status: action });
      toast.success(`Session ${action === 'scheduled' ? 'accepted' : 'rejected'} successfully`);
      fetchAllData(); // Refresh data
    } catch (error) {
      toast.error('Failed to update session status');
    }
  };

  const fetchAllData = async () => {
    try {
      const [menteesRes, assignmentsRes, sessionsRes] = await Promise.all([
        api.get('/mentor/my-mentees'),
        api.get('/assignment'),
        api.get('/session/my')
      ]);

      setMentees(menteesRes.data.mentees || []);
      setAssignments(assignmentsRes.data.assignments || []);
      setSessions(sessionsRes.data.sessions || []);

      // Separate pending requests from scheduled sessions
      const pendingRequests = sessionsRes.data.sessions?.filter(s => s.status === 'pending') || [];
      setPendingRequests(pendingRequests);

      // Calculate stats
      const pendingGradings = assignmentsRes.data.assignments?.reduce((sum, a) => {
        return sum + (a.submissions?.filter(s => s.status !== 'graded').length || 0);
      }, 0) || 0;

      const upcomingSessions = sessionsRes.data.sessions?.filter(s => 
        s.status === 'scheduled' && new Date(s.date) >= new Date()
      ).length || 0;

      setStats({
        totalMentees: menteesRes.data.mentees?.length || 0,
        totalAssignments: assignmentsRes.data.assignments?.length || 0,
        pendingGradings,
        upcomingSessions,
        pendingRequests: pendingRequests.length
      });
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-blue-500 to-indigo-600">
        <Header user={user} onLogout={onLogout} />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-blue-500 to-indigo-600">
      <Header user={user} onLogout={onLogout} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Mentor Dashboard</h1>
          <p className="text-white/80">Welcome back, {user?.name}! Manage your mentees and activities</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Mentees</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.totalMentees}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Assignments</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.totalAssignments}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Pending Gradings</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.pendingGradings}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.pendingRequests}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Upcoming Sessions</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.upcomingSessions}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            to="/assignments"
            className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg hover:bg-white transition-all"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Manage Assignments</h3>
                <p className="text-sm text-gray-600">Create and grade assignments</p>
              </div>
            </div>
          </Link>

          <Link
            to="/sessions"
            className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg hover:bg-white transition-all"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">View Sessions</h3>
                <p className="text-sm text-gray-600">Manage mentor sessions</p>
              </div>
            </div>
          </Link>

          <Link
            to="/mentor"
            className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg hover:bg-white transition-all"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">My Mentees</h3>
                <p className="text-sm text-gray-600">View all assigned students</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Sessions */}
          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Session Requests</h2>
            {pendingRequests.length === 0 ? (
              <p className="text-gray-600">No pending session requests</p>
            ) : (
              <div className="space-y-3">
                {pendingRequests.slice(0, 5).map((request) => (
                  <div key={request._id} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="font-semibold text-gray-800">{request.student?.name}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(request.date).toLocaleDateString()} at {request.time}
                    </p>
                    {request.topic && (
                      <p className="text-xs text-gray-500 mt-1">Topic: {request.topic}</p>
                    )}
                    <div className="mt-2 flex space-x-2">
                      <button
                        onClick={() => handleSessionAction(request._id, 'scheduled')}
                        className="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleSessionAction(request._id, 'cancelled')}
                        className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Upcoming Sessions</h2>
            {sessions.filter(s => s.status === 'scheduled' && new Date(s.date) >= new Date()).length === 0 ? (
              <p className="text-gray-600">No upcoming sessions</p>
            ) : (
              <div className="space-y-3">
                {sessions
                  .filter(s => s.status === 'scheduled' && new Date(s.date) >= new Date())
                  .slice(0, 5)
                  .map((session) => (
                    <div key={session._id} className="p-3 bg-gray-50 rounded-lg">
                      <p className="font-semibold text-gray-800">{session.student?.name}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(session.date).toLocaleDateString()} at {session.time}
                      </p>
                      {session.topic && (
                        <p className="text-xs text-gray-500 mt-1">Topic: {session.topic}</p>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Pending Gradings */}
          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Pending Gradings</h2>
            {stats.pendingGradings === 0 ? (
              <p className="text-gray-600">No pending gradings</p>
            ) : (
              <div className="space-y-3">
                {assignments
                  .flatMap(a => 
                    (a.submissions || [])
                      .filter(s => s.status !== 'graded')
                      .map(s => ({ assignment: a, submission: s }))
                  )
                  .slice(0, 5)
                  .map((item, idx) => (
                    <div key={idx} className="p-3 bg-yellow-50 rounded-lg">
                      <p className="font-semibold text-gray-800">{item.assignment.title}</p>
                      <p className="text-sm text-gray-600">
                        Student: {item.submission.student?.name || 'Unknown'}
                      </p>
                      <Link
                        to="/assignments"
                        className="text-xs text-purple-600 hover:text-purple-700 mt-1 inline-block"
                      >
                        Grade now →
                      </Link>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MentorDashboard;

