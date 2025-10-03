import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Share2,
  FileText,
  Users,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { adminAPI } from '../../utils/api';
import { toast } from 'react-toastify';

const QuizList = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await adminAPI.getQuizzes();
      setQuizzes(response.data);
    } catch (error) {
      toast.error('Failed to fetch quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (quizId) => {
    try {
      await adminAPI.deleteQuiz(quizId);
      setQuizzes(quizzes.filter(quiz => quiz.id !== quizId));
      toast.success('Quiz deleted successfully');
      setDeleteConfirm(null);
    } catch (error) {
      toast.error('Failed to delete quiz');
    }
  };

  const copyShareLink = (shareLink) => {
    const fullLink = `${window.location.origin}/quiz/${shareLink}`;
    navigator.clipboard.writeText(fullLink);
    toast.success('Share link copied to clipboard!');
  };

  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'active' && quiz.isActive) ||
                         (filterStatus === 'inactive' && !quiz.isActive);
    return matchesSearch && matchesFilter;
  });

  const QuizCard = ({ quiz, index }) => (
    <div className="quiz-card animate-slide-up group" style={{animationDelay: `${index * 100}ms`}}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center mb-3">
            <h3 className="text-xl font-bold text-gray-900 mr-4 group-hover:text-primary-700 transition-colors duration-200">{quiz.title}</h3>
            <span className={`badge ${quiz.isActive ? 'badge-success' : 'badge-warning'}`}>
              {quiz.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          {quiz.description && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">{quiz.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center bg-gray-50 px-3 py-1 rounded-lg">
              <FileText className="w-4 h-4 mr-2 text-primary-600" />
              <span className="font-medium">{quiz.totalQuestions || 0} questions</span>
            </div>
            <div className="flex items-center bg-gray-50 px-3 py-1 rounded-lg">
              <Users className="w-4 h-4 mr-2 text-green-600" />
              <span className="font-medium">{quiz.totalAttempts || 0} attempts</span>
            </div>
            <div className="flex items-center bg-gray-50 px-3 py-1 rounded-lg">
              <Clock className="w-4 h-4 mr-2 text-orange-600" />
              <span className="font-medium">{quiz.timeLimitMinutes ? `${quiz.timeLimitMinutes} min` : 'No limit'}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 ml-6">
          <button
            onClick={() => copyShareLink(quiz.shareLink)}
            className="p-3 text-gray-400 hover:text-primary-600 rounded-xl hover:bg-primary-50 transition-all duration-200 hover:scale-110"
            title="Copy share link"
          >
            <Share2 className="w-5 h-5" />
          </button>
          <Link
            to={`/admin/quizzes/${quiz.id}`}
            className="p-3 text-gray-400 hover:text-primary-600 rounded-xl hover:bg-primary-50 transition-all duration-200 hover:scale-110"
            title="View details"
          >
            <Eye className="w-5 h-5" />
          </Link>
          <Link
            to={`/admin/quizzes/${quiz.id}/edit`}
            className="p-3 text-gray-400 hover:text-blue-600 rounded-xl hover:bg-blue-50 transition-all duration-200 hover:scale-110"
            title="Edit quiz"
          >
            <Edit className="w-5 h-5" />
          </Link>
          <button
            onClick={() => setDeleteConfirm(quiz.id)}
            className="p-3 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-all duration-200 hover:scale-110"
            title="Delete quiz"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <div className="border-t border-gray-100 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
          <div className="text-sm text-gray-500">
            <span className="font-medium">Created:</span> {new Date(quiz.createdAt).toLocaleDateString()}
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 font-medium">Share Link:</span>
            <code className="text-sm bg-gradient-to-r from-gray-100 to-gray-200 px-3 py-1 rounded-lg font-mono text-primary-600">
              {quiz.shareLink}
            </code>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading quizzes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="animate-slide-in-left">
          <h1 className="text-4xl font-bold text-gradient mb-2">Quizzes</h1>
          <p className="text-lg text-gray-600">Manage your quizzes and track their performance.</p>
        </div>
        <Link to="/admin/quizzes/new" className="btn-primary animate-slide-in-right self-start sm:self-auto">
          <Plus className="w-5 h-5 mr-2" />
          Create Quiz
        </Link>
      </div>

      {/* Filters and Search */}
      <div className="card animate-slide-up" style={{animationDelay: '100ms'}}>
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search quizzes by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 input-field text-lg"
              />
            </div>
          </div>
          <div className="lg:w-64">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field text-lg"
            >
              <option value="all">All Quizzes</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quiz Grid */}
      {filteredQuizzes.length > 0 ? (
        <div className="space-y-6">
          {filteredQuizzes.map((quiz, index) => (
            <QuizCard key={quiz.id} quiz={quiz} index={index} />
          ))}
        </div>
      ) : (
        <div className="card text-center py-16 animate-slide-up" style={{animationDelay: '200ms'}}>
          <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-bounce-in">
            <FileText className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            {searchTerm || filterStatus !== 'all' ? 'No quizzes found' : 'No quizzes yet'}
          </h3>
          <p className="text-gray-600 mb-8 text-lg">
            {searchTerm || filterStatus !== 'all' 
              ? 'Try adjusting your search or filter criteria.' 
              : 'Get started by creating your first quiz and engaging your students.'
            }
          </p>
          {!searchTerm && filterStatus === 'all' && (
            <Link to="/admin/quizzes/new" className="btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Quiz
            </Link>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 max-w-md w-full shadow-2xl border border-white/20 animate-scale-in">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mr-4">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Delete Quiz</h3>
            </div>
            <p className="text-gray-600 mb-8 text-lg leading-relaxed">
              Are you sure you want to delete this quiz? This action cannot be undone and will permanently remove all quiz data.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 btn-danger"
              >
                Delete Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizList;
