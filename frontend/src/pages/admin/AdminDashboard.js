import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Users, 
  TrendingUp, 
  Plus,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { adminAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState({
    totalQuizzes: 0,
    activeQuizzes: 0,
    totalAttempts: 0,
    recentQuizzes: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchDashboardData();
    }
  }, [isAuthenticated, user]);

  const fetchDashboardData = async () => {
    try {
      console.log('Fetching dashboard data...');
      const response = await adminAPI.getQuizzes();
      console.log('Dashboard data fetched successfully:', response.data);
      const quizzes = response.data;
      
      const activeQuizzes = quizzes.filter(quiz => quiz.isActive);
      const totalAttempts = quizzes.reduce((sum, quiz) => sum + (quiz.totalAttempts || 0), 0);
      const recentQuizzes = quizzes
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setStats({
        totalQuizzes: quizzes.length,
        activeQuizzes: activeQuizzes.length,
        totalAttempts,
        recentQuizzes
      });
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend, delay = 0 }) => (
    <div className="card animate-slide-up hover:shadow-glow transition-all duration-300" style={{animationDelay: `${delay}ms`}}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-600 mb-2">{title}</p>
          <p className="text-3xl font-bold text-gradient mb-2">{value}</p>
          {trend && (
            <div className="flex items-center text-sm text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span className="font-medium">{trend}</span>
            </div>
          )}
        </div>
        <div className={`p-4 rounded-2xl ${color} shadow-lg animate-bounce-in`} style={{animationDelay: `${delay + 200}ms`}}>
          <Icon className="w-8 h-8 text-white" />
        </div>
      </div>
    </div>
  );

  const QuickActionCard = ({ title, description, icon: Icon, to, color, delay = 0 }) => (
    <Link
      to={to}
      className="block quiz-card animate-slide-up hover:shadow-glow group"
      style={{animationDelay: `${delay}ms`}}
    >
      <div className="flex items-center">
        <div className={`p-4 rounded-2xl ${color} mr-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary-700 transition-colors duration-200">{title}</h3>
          <p className="text-gray-600 leading-relaxed">{description}</p>
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="animate-slide-in-left">
          <h1 className="text-4xl font-bold text-gradient mb-2">Dashboard</h1>
          <p className="text-lg text-gray-600">Welcome back! Here's what's happening with your quizzes.</p>
        </div>
        <Link to="/admin/quizzes/new" className="btn-primary animate-slide-in-right self-start sm:self-auto">
          <Plus className="w-5 h-5 mr-2" />
          Create Quiz
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Quizzes"
          value={stats.totalQuizzes}
          icon={FileText}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          delay={0}
        />
        <StatCard
          title="Active Quizzes"
          value={stats.activeQuizzes}
          icon={CheckCircle}
          color="bg-gradient-to-br from-green-500 to-green-600"
          delay={100}
        />
        <StatCard
          title="Total Attempts"
          value={stats.totalAttempts}
          icon={Users}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          delay={200}
        />
        <StatCard
          title="Success Rate"
          value="87%"
          icon={TrendingUp}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
          trend="+12% from last month"
          delay={300}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <QuickActionCard
          title="Create New Quiz"
          description="Start building a new quiz for your students with our intuitive quiz builder"
          icon={Plus}
          to="/admin/quizzes/new"
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          delay={0}
        />
        <QuickActionCard
          title="Manage Quizzes"
          description="View, edit, and organize your existing quizzes and track their performance"
          icon={FileText}
          to="/admin/quizzes"
          color="bg-gradient-to-br from-green-500 to-green-600"
          delay={100}
        />
        <QuickActionCard
          title="View Reports"
          description="Analyze quiz performance and student results with detailed analytics"
          icon={BarChart3}
          to="/admin/reports"
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          delay={200}
        />
      </div>

      {/* Recent Quizzes */}
      <div className="card animate-slide-up" style={{animationDelay: '400ms'}}>
        <div className="card-header">
          <h2 className="text-2xl font-bold text-gradient">Recent Quizzes</h2>
          <p className="text-gray-600 mt-2">Your latest quiz activities and performance</p>
        </div>
        
        {stats.recentQuizzes.length > 0 ? (
          <div className="space-y-4">
            {stats.recentQuizzes.map((quiz, index) => (
              <div
                key={quiz.id}
                className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl hover:from-gray-100 hover:to-gray-200 transition-all duration-300 hover:shadow-md animate-slide-up"
                style={{animationDelay: `${(index + 1) * 100}ms`}}
              >
                <div className="flex items-center">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mr-6 shadow-lg ${
                    quiz.isActive ? 'bg-gradient-success' : 'bg-gradient-secondary'
                  }`}>
                    {quiz.isActive ? (
                      <CheckCircle className="w-7 h-7 text-white" />
                    ) : (
                      <Clock className="w-7 h-7 text-gray-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{quiz.title}</h3>
                    <div className="flex items-center text-sm text-gray-600 space-x-4">
                      <span className="flex items-center">
                        <FileText className="w-4 h-4 mr-1" />
                        {quiz.totalQuestions || 0} questions
                      </span>
                      <span className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        {quiz.totalAttempts || 0} attempts
                      </span>
                      <span className={`badge ${quiz.isActive ? 'badge-success' : 'badge-warning'}`}>
                        {quiz.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Link
                    to={`/admin/quizzes/${quiz.id}`}
                    className="btn-secondary"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-primary-200 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-bounce-in">
              <FileText className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No quizzes yet</h3>
            <p className="text-gray-600 mb-8 text-lg">Get started by creating your first quiz and engaging your students.</p>
            <Link to="/admin/quizzes/new" className="btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Quiz
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
