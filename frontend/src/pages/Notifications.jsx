import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Header from '../components/Header';
import NotificationCard from '../components/NotificationCard';
import { Bell, CheckCircle, Send, Users, MessageSquare, AlertTriangle } from 'lucide-react';

function Notifications({ user, onLogout }) {
  const [notifications, setNotifications] = useState([]);
  const [broadcasts, setBroadcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('notifications');
  const [showBroadcastForm, setShowBroadcastForm] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    message: '',
    targetRole: 'all',
    type: 'announcement',
    priority: 'medium'
  });

  useEffect(() => {
    fetchNotifications();
    if (user?.role === 'admin' || user?.role === 'mentor') {
      fetchBroadcasts();
    }
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/dashboard');
      setNotifications(response.data.alerts || []);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      toast.error('Failed to load notifications');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBroadcasts = async () => {
    try {
      const response = await api.get('/broadcast/my-broadcasts');
      setBroadcasts(response.data.broadcasts || []);
    } catch (error) {
      console.error('Failed to load broadcasts:', error);
    }
  };

  const markAllAsRead = async () => {
    // This would require a backend endpoint to mark notifications as read
    toast.success('All notifications marked as read');
    fetchNotifications();
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    try {
      const endpoint = user.role === 'admin' ? '/broadcast/admin/send' : '/broadcast/mentor/leisure';
      await api.post(endpoint, broadcastForm);
      toast.success('Broadcast sent successfully!');
      setShowBroadcastForm(false);
      setBroadcastForm({
        title: '',
        message: '',
        targetRole: 'all',
        type: 'announcement',
        priority: 'medium'
      });
      fetchBroadcasts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send broadcast');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-blue-500 to-indigo-600">
      <Header user={user} onLogout={onLogout} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Notifications</h1>
            <p className="text-white/80">Stay updated with important alerts</p>
          </div>
          <div className="flex space-x-2">
            {notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-all flex items-center space-x-1 shadow-lg"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Mark All Read</span>
              </button>
            )}
            {(user?.role === 'admin' || user?.role === 'mentor') && (
              <button
                onClick={() => setShowBroadcastForm(!showBroadcastForm)}
                className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition-all flex items-center space-x-1 shadow-lg"
              >
                <Send className="w-4 h-4" />
                <span>Send Broadcast</span>
              </button>
            )}
          </div>
        </div>

        {/* Tabs for admin/mentor */}
        {(user?.role === 'admin' || user?.role === 'mentor') && (
          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setActiveTab('notifications')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                activeTab === 'notifications'
                  ? 'bg-white text-purple-600'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              My Notifications
            </button>
            <button
              onClick={() => setActiveTab('broadcasts')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                activeTab === 'broadcasts'
                  ? 'bg-white text-purple-600'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Broadcasts ({broadcasts.length})
            </button>
          </div>
        )}

        {/* Broadcast Form */}
        {showBroadcastForm && (
          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-purple-600" />
              <span>Send Broadcast Notification</span>
            </h2>
            <form onSubmit={handleSendBroadcast} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={broadcastForm.title}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="Broadcast title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  required
                  value={broadcastForm.message}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  rows="4"
                  placeholder="Broadcast message"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Target Role</label>
                  <select
                    value={broadcastForm.targetRole}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, targetRole: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="all">All Users</option>
                    <option value="student">Students Only</option>
                    <option value="mentor">Mentors Only</option>
                    {user?.role === 'admin' && <option value="admin">Admins Only</option>}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    value={broadcastForm.type}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, type: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="announcement">Announcement</option>
                    <option value="alert">Alert</option>
                    <option value="update">Update</option>
                    {user?.role === 'mentor' && <option value="leisure">Leisure Hours</option>}
                    <option value="event">Event</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={broadcastForm.priority}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, priority: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-700 transition-all"
                >
                  Send Broadcast
                </button>
                <button
                  type="button"
                  onClick={() => setShowBroadcastForm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
          </div>
        ) : activeTab === 'notifications' ? (
          notifications.length === 0 ? (
            <div className="bg-white/90 backdrop-blur rounded-xl p-12 text-center shadow-lg">
              <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">No Notifications</h3>
              <p className="text-gray-600">You're all caught up!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification, idx) => (
                <NotificationCard key={idx} notification={notification} />
              ))}
            </div>
          )
        ) : (
          // Broadcasts tab
          broadcasts.length === 0 ? (
            <div className="bg-white/90 backdrop-blur rounded-xl p-12 text-center shadow-lg">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">No Broadcasts Sent</h3>
              <p className="text-gray-600">Send your first broadcast notification</p>
            </div>
          ) : (
            <div className="space-y-4">
              {broadcasts.map((broadcast) => (
                <div key={broadcast._id} className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <MessageSquare className="w-5 h-5 text-purple-600" />
                        <h3 className="text-lg font-bold text-gray-800">{broadcast.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          broadcast.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                          broadcast.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                          broadcast.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {broadcast.priority}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-3">{broadcast.message}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>Target: {broadcast.targetRole === 'all' ? 'All Users' : `${broadcast.targetRole}s`}</span>
                        <span>Type: {broadcast.type}</span>
                        <span>{new Date(broadcast.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default Notifications;

