import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Header from '../components/Header';
import { BookOpen, Plus, Upload, CheckCircle, Clock, FileText } from 'lucide-react';

function Assignments({ user, onLogout }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    course: '',
    dueDate: '',
    maxMarks: 100
  });

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const response = await api.get('/assignment');
      setAssignments(response.data.assignments || []);
    } catch (error) {
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (user?.role !== 'mentor') {
      toast.error('Only mentors can create assignments');
      return;
    }

    try {
      await api.post('/assignment', formData);
      toast.success('Assignment created successfully!');
      setShowForm(false);
      setFormData({ title: '', description: '', course: '', dueDate: '', maxMarks: 100 });
      fetchAssignments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create assignment');
    }
  };

  const handleSubmit = async (assignmentId, fileUrl) => {
    if (!fileUrl) {
      toast.error('Please provide a file URL');
      return;
    }

    try {
      await api.post(`/assignment/${assignmentId}/submit`, { fileUrl });
      toast.success('Assignment submitted successfully!');
      fetchAssignments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit assignment');
    }
  };

  const handleGrade = async (assignmentId, submissionId, marks, feedback) => {
    try {
      await api.patch(`/assignment/${assignmentId}/grade/${submissionId}`, { marks, feedback });
      toast.success('Assignment graded successfully!');
      fetchAssignments();
    } catch (error) {
      toast.error('Failed to grade assignment');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-blue-500 to-indigo-600">
      <Header user={user} onLogout={onLogout} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Assignments</h1>
            <p className="text-white/80">
              {user?.role === 'mentor' ? 'Create and grade assignments' : 'View and submit assignments'}
            </p>
          </div>
          {user?.role === 'mentor' && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all flex items-center space-x-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>New Assignment</span>
            </button>
          )}
        </div>

        {showForm && user?.role === 'mentor' && (
          <div className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Create Assignment</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
                  <input
                    type="text"
                    required
                    value={formData.course}
                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Marks</label>
                  <input
                    type="number"
                    value={formData.maxMarks}
                    onChange={(e) => setFormData({ ...formData, maxMarks: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-700 transition-all"
                >
                  Create Assignment
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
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
        ) : assignments.length === 0 ? (
          <div className="bg-white/90 backdrop-blur rounded-xl p-12 text-center shadow-lg">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Assignments</h3>
            <p className="text-gray-600">No assignments available yet</p>
          </div>
        ) : (
          <div className="space-y-6">
            {assignments.map((assignment) => {
              const mySubmission = user?.role === 'student' 
                ? assignment.submissions?.find(s => s.student?._id === user._id || s.student?.userId === user.userId)
                : null;
              const isPastDue = new Date(assignment.dueDate) < new Date();

              return (
                <div key={assignment._id} className="bg-white/90 backdrop-blur rounded-xl p-6 shadow-lg">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <BookOpen className="w-6 h-6 text-purple-600" />
                        <h3 className="text-xl font-bold text-gray-800">{assignment.title}</h3>
                        {isPastDue && (
                          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">Past Due</span>
                        )}
                      </div>
                      <p className="text-gray-600 mb-2">{assignment.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="font-semibold">Course: {assignment.course}</span>
                        <span>Due: {new Date(assignment.dueDate).toLocaleString()}</span>
                        <span>Max Marks: {assignment.maxMarks}</span>
                      </div>
                    </div>
                  </div>

                  {user?.role === 'student' && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      {mySubmission ? (
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Your Submission:</p>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold">{mySubmission.fileUrl}</p>
                              <p className="text-xs text-gray-500">
                                Submitted: {new Date(mySubmission.submittedAt).toLocaleString()}
                              </p>
                              {mySubmission.status === 'graded' && (
                                <p className="text-sm text-green-600 font-semibold mt-1">
                                  Marks: {mySubmission.marks}/{assignment.maxMarks}
                                </p>
                              )}
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs ${
                              mySubmission.status === 'graded' ? 'bg-green-100 text-green-700' :
                              mySubmission.status === 'late' ? 'bg-red-100 text-red-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {mySubmission.status}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Submit Assignment</label>
                          <div className="flex space-x-2">
                            <input
                              type="text"
                              placeholder="Enter file URL"
                              id={`file-${assignment._id}`}
                              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                            />
                            <button
                              onClick={() => {
                                const input = document.getElementById(`file-${assignment._id}`);
                                handleSubmit(assignment._id, input.value);
                              }}
                              className="bg-gradient-to-r from-purple-500 to-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-700 transition-all flex items-center space-x-2"
                            >
                              <Upload className="w-4 h-4" />
                              <span>Submit</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {user?.role === 'mentor' && assignment.submissions && assignment.submissions.length > 0 && (
                    <div className="mt-4">
                      <h4 className="font-semibold text-gray-800 mb-3">Submissions ({assignment.submissions.length})</h4>
                      <div className="space-y-3">
                        {assignment.submissions.map((submission) => (
                          <div key={submission._id} className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <p className="font-semibold">{submission.student?.name || 'Unknown'}</p>
                                <p className="text-sm text-gray-600">{submission.fileUrl}</p>
                                <p className="text-xs text-gray-500">
                                  {new Date(submission.submittedAt).toLocaleString()}
                                </p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs ${
                                submission.status === 'graded' ? 'bg-green-100 text-green-700' :
                                submission.status === 'late' ? 'bg-red-100 text-red-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>
                                {submission.status}
                              </span>
                            </div>
                            {submission.status !== 'graded' && (
                              <div className="mt-3 flex space-x-2">
                                <input
                                  type="number"
                                  placeholder="Marks"
                                  id={`marks-${submission._id}`}
                                  max={assignment.maxMarks}
                                  className="w-24 px-3 py-2 border border-gray-300 rounded-lg"
                                />
                                <input
                                  type="text"
                                  placeholder="Feedback"
                                  id={`feedback-${submission._id}`}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                                />
                                <button
                                  onClick={() => {
                                    const marks = document.getElementById(`marks-${submission._id}`).value;
                                    const feedback = document.getElementById(`feedback-${submission._id}`).value;
                                    handleGrade(assignment._id, submission._id, marks, feedback);
                                  }}
                                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all"
                                >
                                  Grade
                                </button>
                              </div>
                            )}
                            {submission.status === 'graded' && (
                              <div className="mt-2">
                                <p className="text-sm"><span className="font-semibold">Marks:</span> {submission.marks}/{assignment.maxMarks}</p>
                                {submission.feedback && (
                                  <p className="text-sm mt-1"><span className="font-semibold">Feedback:</span> {submission.feedback}</p>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Assignments;

