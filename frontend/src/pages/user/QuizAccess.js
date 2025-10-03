import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Mail, ArrowRight, FileText, Clock, Users } from 'lucide-react';
import { userAPI } from '../../utils/api';
import { toast } from 'react-toastify';

const QuizAccess = () => {
  const { shareLink } = useParams();
  const navigate = useNavigate();
  
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await userAPI.accessQuiz(shareLink, userInfo);
      const { sessionId, quiz: quizData, testAttemptId } = response.data;
      
      // Store session info
      sessionStorage.setItem('sessionId', sessionId);
      sessionStorage.setItem('testAttemptId', testAttemptId);
      sessionStorage.setItem('userName', userInfo.name);
      sessionStorage.setItem('userEmail', userInfo.email);
      
      setQuiz(quizData);
      toast.success('Access granted! You can now start the quiz.');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to access quiz');
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = () => {
    navigate(`/quiz/${shareLink}/attempt`);
  };

  const handleChange = (e) => {
    setUserInfo({
      ...userInfo,
      [e.target.name]: e.target.value
    });
  };

  if (quiz) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center">
          <div className="mb-8">
            <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
            {quiz.description && (
              <p className="text-gray-600 text-lg">{quiz.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-medium text-gray-900">Questions</h3>
              <p className="text-gray-600">{quiz.questions?.length || 0}</p>
            </div>
            
            {quiz.timeLimitMinutes && (
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="font-medium text-gray-900">Time Limit</h3>
                <p className="text-gray-600">{quiz.timeLimitMinutes} minutes</p>
              </div>
            )}
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-medium text-gray-900">Attempts</h3>
              <p className="text-gray-600">{quiz.maxAttempts || 1} allowed</p>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">Important Instructions</h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <ul className="list-disc list-inside space-y-1">
                    <li>Once you start the quiz, you cannot pause or restart it</li>
                    <li>Make sure you have a stable internet connection</li>
                    <li>You can only attempt this quiz {quiz.maxAttempts} time(s)</li>
                    {quiz.timeLimitMinutes && (
                      <li>You have {quiz.timeLimitMinutes} minutes to complete the quiz</li>
                    )}
                    <li>Your results will be shown after submission</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-gray-600 mb-4">
              Welcome, <strong>{userInfo.name}</strong>! Ready to start the quiz?
            </p>
            <button
              onClick={startQuiz}
              className="btn-primary text-lg px-8 py-3"
            >
              Start Quiz
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="card">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Quiz</h1>
          <p className="text-gray-600">Please enter your details to access the quiz</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={userInfo.name}
                onChange={handleChange}
                className="pl-10 input-field"
                placeholder="Enter your full name"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={userInfo.email}
                onChange={handleChange}
                className="pl-10 input-field"
                placeholder="Enter your email address"
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full btn-primary ${loading ? 'btn-loading' : ''}`}
          >
            {loading ? 'Accessing Quiz...' : 'Access Quiz'}
            {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="text-center text-sm text-gray-600">
            <p className="mb-2">By accessing this quiz, you agree to:</p>
            <ul className="text-xs space-y-1">
              <li>• Provide accurate personal information</li>
              <li>• Complete the quiz honestly and independently</li>
              <li>• Accept that your session will expire after completion</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizAccess;
