import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Clock, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle,
  FileText,
  Save
} from 'lucide-react';
import { userAPI } from '../../utils/api';
import { toast } from 'react-toastify';

const QuizAttempt = () => {
  const { shareLink } = useParams();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  const sessionId = sessionStorage.getItem('sessionId');
  const testAttemptId = sessionStorage.getItem('testAttemptId');

  useEffect(() => {
    if (!sessionId || !testAttemptId) {
      toast.error('Invalid session. Please access the quiz again.');
      navigate(`/quiz/${shareLink}`);
      return;
    }
    fetchQuizData();
  }, [shareLink, sessionId, testAttemptId, navigate]);

  const fetchQuizData = async () => {
    try {
      const response = await userAPI.accessQuiz(shareLink, {
        name: sessionStorage.getItem('userName'),
        email: sessionStorage.getItem('userEmail')
      });
      const quizData = response.data.quiz;
      setQuiz(quizData);
      
      // Initialize timer if time limit exists
      if (quizData.timeLimitMinutes) {
        setTimeLeft(quizData.timeLimitMinutes * 60);
      }
    } catch (error) {
      toast.error('Failed to load quiz data');
      navigate(`/quiz/${shareLink}`);
    } finally {
      setLoading(false);
    }
  };

  // Timer effect
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleAutoSubmit = useCallback(() => {
    toast.warning('Time is up! Submitting your quiz automatically.');
    submitQuiz();
  }, []);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId, value, isMultiple = false) => {
    setAnswers(prev => {
      if (isMultiple) {
        const currentAnswers = prev[questionId] || [];
        const newAnswers = currentAnswers.includes(value)
          ? currentAnswers.filter(id => id !== value)
          : [...currentAnswers, value];
        return { ...prev, [questionId]: newAnswers };
      } else {
        return { ...prev, [questionId]: value };
      }
    });
  };

  const submitQuiz = async () => {
    setSubmitting(true);
    
    try {
      const submissionData = {
        sessionId,
        answers: Object.entries(answers).map(([questionId, answer]) => {
          const question = quiz.questions.find(q => q.id.toString() === questionId);
          
          if (question.questionType === 'SUBJECTIVE') {
            return {
              questionId: parseInt(questionId),
              answerText: answer,
              selectedOptionIds: null
            };
          } else {
            return {
              questionId: parseInt(questionId),
              answerText: null,
              selectedOptionIds: Array.isArray(answer) ? answer : [answer]
            };
          }
        })
      };

      const response = await userAPI.submitQuiz(shareLink, submissionData);
      toast.success('Quiz submitted successfully!');
      navigate(`/quiz/${shareLink}/result/${response.data.testAttemptId}`);
    } catch (error) {
      toast.error('Failed to submit quiz');
    } finally {
      setSubmitting(false);
      setShowConfirmSubmit(false);
    }
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).length;
  };

  const isQuestionAnswered = (questionId) => {
    const answer = answers[questionId];
    if (Array.isArray(answer)) {
      return answer.length > 0;
    }
    return answer !== undefined && answer !== '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No questions available</h3>
        <p className="text-gray-600 mb-6">This quiz doesn't have any questions yet.</p>
        <button
          onClick={() => navigate(`/quiz/${shareLink}`)}
          className="btn-primary"
        >
          Back to Quiz Access
        </button>
      </div>
    );
  }

  // Ensure currentQuestion is within bounds
  const safeCurrentQuestion = Math.max(0, Math.min(currentQuestion, quiz.questions.length - 1));
  const currentQ = quiz.questions[safeCurrentQuestion];
  const isLastQuestion = safeCurrentQuestion === quiz.questions.length - 1;

  const QuestionComponent = ({ question }) => {
    if (!question) {
      return (
        <div className="text-center py-12">
          <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Question not found</h3>
          <p className="text-gray-600">This question could not be loaded.</p>
        </div>
      );
    }

    const questionId = question.id.toString();
    const answer = answers[questionId];

    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center mb-4">
              <span className="bg-primary-100 text-primary-800 text-sm font-medium px-3 py-1 rounded-full mr-3">
                Question {safeCurrentQuestion + 1} of {quiz.questions.length}
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                question.questionType === 'TRUE_FALSE' ? 'bg-blue-100 text-blue-800' :
                question.questionType === 'SINGLE_CORRECT' ? 'bg-green-100 text-green-800' :
                question.questionType === 'MULTIPLE_CORRECT' ? 'bg-yellow-100 text-yellow-800' :
                'bg-purple-100 text-purple-800'
              }`}>
                {question.questionType.replace('_', ' ')}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {question.questionText}
            </h2>
          </div>
          <div className="ml-4 text-right">
            <span className="text-sm text-gray-500">Points</span>
            <p className="text-lg font-bold text-gray-900">{question.points}</p>
          </div>
        </div>

        {question.questionType === 'SUBJECTIVE' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Answer:
            </label>
            <textarea
              value={answer || ''}
              onChange={(e) => handleAnswerChange(questionId, e.target.value)}
              rows={6}
              className="input-field"
              placeholder="Type your answer here..."
            />
          </div>
        ) : (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Select your answer{question.questionType === 'MULTIPLE_CORRECT' ? '(s)' : ''}:
            </label>
            {question.options.map((option, index) => (
              <label
                key={option.id}
                className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors duration-200 ${
                  (question.questionType === 'MULTIPLE_CORRECT' 
                    ? (answer || []).includes(option.id)
                    : answer === option.id)
                    ? 'border-primary-300 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <input
                  type={question.questionType === 'MULTIPLE_CORRECT' ? 'checkbox' : 'radio'}
                  name={`question-${questionId}`}
                  value={option.id}
                  checked={
                    question.questionType === 'MULTIPLE_CORRECT'
                      ? (answer || []).includes(option.id)
                      : answer === option.id
                  }
                  onChange={(e) => {
                    if (question.questionType === 'MULTIPLE_CORRECT') {
                      handleAnswerChange(questionId, option.id, true);
                    } else {
                      handleAnswerChange(questionId, option.id);
                    }
                  }}
                  className="mr-3 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-gray-900">{option.optionText}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header with Timer */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <FileText className="w-6 h-6 text-primary-600 mr-3" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">{quiz.title}</h1>
              <p className="text-sm text-gray-600">
                {getAnsweredCount()} of {quiz.questions.length} questions answered
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {timeLeft !== null && (
              <div className={`flex items-center px-3 py-2 rounded-lg ${
                timeLeft < 300 ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
              }`}>
                <Clock className="w-4 h-4 mr-2" />
                <span className="font-medium">{formatTime(timeLeft)}</span>
              </div>
            )}
            
            <button
              onClick={() => setShowConfirmSubmit(true)}
              className="btn-primary"
              disabled={submitting}
            >
              <Save className="w-4 h-4 mr-2" />
              Submit Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{Math.round(((safeCurrentQuestion + 1) / quiz.questions.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((safeCurrentQuestion + 1) / quiz.questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Question */}
      <div className="card mb-6">
        <QuestionComponent question={currentQ} />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
          disabled={safeCurrentQuestion === 0}
          className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </button>

        <div className="flex items-center space-x-2">
          {quiz.questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition-colors duration-200 ${
                index === safeCurrentQuestion
                  ? 'bg-primary-600 text-white'
                  : quiz.questions[index] && isQuestionAnswered(quiz.questions[index].id)
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            if (isLastQuestion) {
              setShowConfirmSubmit(true);
            } else {
              setCurrentQuestion(Math.min(quiz.questions.length - 1, currentQuestion + 1));
            }
          }}
          className="btn-primary"
        >
          {isLastQuestion ? 'Submit Quiz' : 'Next'}
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>

      {/* Submit Confirmation Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">Submit Quiz</h3>
            </div>
            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                Are you sure you want to submit your quiz? You have answered{' '}
                <strong>{getAnsweredCount()}</strong> out of{' '}
                <strong>{quiz.questions.length}</strong> questions.
              </p>
              {getAnsweredCount() < quiz.questions.length && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-yellow-800 text-sm">
                    You have {quiz.questions.length - getAnsweredCount()} unanswered questions.
                    These will be marked as incorrect.
                  </p>
                </div>
              )}
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 btn-secondary"
                disabled={submitting}
              >
                Continue Quiz
              </button>
              <button
                onClick={submitQuiz}
                className={`flex-1 btn-primary ${submitting ? 'btn-loading' : ''}`}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizAttempt;
