import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Trophy, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  FileText,
  Target,
  Calendar,
  User
} from 'lucide-react';
import { userAPI } from '../../utils/api';
import { toast } from 'react-toastify';

const QuizResult = () => {
  const { shareLink, attemptId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAnswers, setShowAnswers] = useState(false);

  const sessionId = sessionStorage.getItem('sessionId');

  useEffect(() => {
    if (!sessionId) {
      toast.error('Invalid session. Results are no longer available.');
      return;
    }
    fetchResult();
  }, [attemptId, sessionId]);

  const fetchResult = async () => {
    try {
      const response = await userAPI.getResult(attemptId, sessionId);
      setResult(response.data);
    } catch (error) {
      toast.error('Failed to load quiz results');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-100';
    if (percentage >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const AnswerCard = ({ answer, index }) => {
    const isCorrect = answer.isCorrect;
    
    return (
      <div className={`border rounded-lg p-6 ${
        isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
      }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <span className="bg-white text-gray-800 text-sm font-medium px-3 py-1 rounded-full mr-3 shadow-sm">
              Question {index + 1}
            </span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              answer.questionType === 'TRUE_FALSE' ? 'bg-blue-100 text-blue-800' :
              answer.questionType === 'SINGLE_CORRECT' ? 'bg-green-100 text-green-800' :
              answer.questionType === 'MULTIPLE_CORRECT' ? 'bg-yellow-100 text-yellow-800' :
              'bg-purple-100 text-purple-800'
            }`}>
              {answer.questionType.replace('_', ' ')}
            </span>
          </div>
          <div className="flex items-center">
            {isCorrect ? (
              <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600 mr-2" />
            )}
            <span className="text-sm font-medium">
              {answer.pointsEarned} / {answer.points} points
            </span>
          </div>
        </div>

        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {answer.questionText}
        </h3>

        {answer.questionType === 'SUBJECTIVE' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Answer:
              </label>
              <div className="bg-white p-3 rounded-lg border">
                <p className="text-gray-900 whitespace-pre-wrap">
                  {answer.userAnswerText || 'No answer provided'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Answer Options:
              </label>
              <div className="space-y-2">
                {answer.correctOptions.map((option, optionIndex) => {
                  const isSelected = answer.selectedOptions?.some(selected => selected.id === option.id);
                  const isCorrectOption = option.isCorrect;
                  
                  return (
                    <div
                      key={option.id}
                      className={`flex items-center p-3 rounded-lg border ${
                        isCorrectOption && isSelected
                          ? 'border-green-300 bg-green-100'
                          : isCorrectOption
                          ? 'border-green-300 bg-green-50'
                          : isSelected
                          ? 'border-red-300 bg-red-100'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center mr-3">
                        {isSelected && (
                          <div className={`w-4 h-4 rounded-full mr-2 ${
                            isCorrectOption ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                        )}
                        {isCorrectOption && !isSelected && (
                          <div className="w-4 h-4 rounded-full mr-2 bg-green-200 border-2 border-green-500"></div>
                        )}
                        {!isCorrectOption && !isSelected && (
                          <div className="w-4 h-4 rounded-full mr-2 bg-gray-200"></div>
                        )}
                      </div>
                      <span className={`flex-1 ${
                        isCorrectOption ? 'font-medium' : ''
                      }`}>
                        {option.optionText}
                      </span>
                      <div className="flex items-center space-x-2">
                        {isSelected && (
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            isCorrectOption 
                              ? 'bg-green-200 text-green-800' 
                              : 'bg-red-200 text-red-800'
                          }`}>
                            Your choice
                          </span>
                        )}
                        {isCorrectOption && (
                          <span className="text-xs px-2 py-1 rounded-full bg-green-200 text-green-800">
                            Correct
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {answer.explanation && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-blue-900 mb-1">Explanation:</h4>
                <p className="text-sm text-blue-800">{answer.explanation}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Results not found</h3>
        <p className="text-gray-600">Your quiz results are no longer available.</p>
      </div>
    );
  }

  const percentage = result.percentageScore || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <div className={`w-20 h-20 ${getScoreBgColor(percentage)} rounded-full flex items-center justify-center mx-auto mb-4`}>
          <Trophy className={`w-10 h-10 ${getScoreColor(percentage)}`} />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Completed!</h1>
        <p className="text-gray-600 text-lg">Here are your results for "{result.quizTitle}"</p>
      </div>

      {/* Score Card */}
      <div className="card text-center">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="flex items-center justify-center mb-2">
              <Target className="w-6 h-6 text-primary-600 mr-2" />
              <span className="text-sm font-medium text-gray-600">Score</span>
            </div>
            <p className={`text-3xl font-bold ${getScoreColor(percentage)}`}>
              {result.totalScore} / {result.maxScore}
            </p>
            <p className={`text-sm ${getScoreColor(percentage)}`}>
              {percentage.toFixed(1)}%
            </p>
          </div>

          <div>
            <div className="flex items-center justify-center mb-2">
              <Clock className="w-6 h-6 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-gray-600">Time Taken</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {formatDuration(result.timeTakenMinutes)}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-center mb-2">
              <FileText className="w-6 h-6 text-green-600 mr-2" />
              <span className="text-sm font-medium text-gray-600">Questions</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {result.answers?.length || 0}
            </p>
            <p className="text-sm text-gray-600">answered</p>
          </div>

          <div>
            <div className="flex items-center justify-center mb-2">
              <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
              <span className="text-sm font-medium text-gray-600">Correct</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              {result.answers?.filter(a => a.isCorrect).length || 0}
            </p>
            <p className="text-sm text-gray-600">questions</p>
          </div>
        </div>
      </div>

      {/* Performance Message */}
      <div className={`card ${
        percentage >= 80 ? 'border-green-200 bg-green-50' :
        percentage >= 60 ? 'border-yellow-200 bg-yellow-50' :
        'border-red-200 bg-red-50'
      }`}>
        <div className="text-center">
          <h3 className={`text-lg font-medium mb-2 ${getScoreColor(percentage)}`}>
            {percentage >= 80 ? 'Excellent Performance!' :
             percentage >= 60 ? 'Good Job!' :
             'Keep Practicing!'}
          </h3>
          <p className="text-gray-700">
            {percentage >= 80 ? 'You demonstrated a strong understanding of the material.' :
             percentage >= 60 ? 'You have a good grasp of most concepts.' :
             'There\'s room for improvement. Review the material and try again.'}
          </p>
        </div>
      </div>

      {/* Quiz Details */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quiz Details</h3>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center">
            <User className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <dt className="text-sm text-gray-600">Participant</dt>
              <dd className="font-medium text-gray-900">{result.userName}</dd>
            </div>
          </div>
          <div className="flex items-center">
            <Calendar className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <dt className="text-sm text-gray-600">Completed</dt>
              <dd className="font-medium text-gray-900">
                {new Date(result.submissionTime).toLocaleString()}
              </dd>
            </div>
          </div>
        </dl>
      </div>

      {/* Show Answers Button */}
      <div className="text-center">
        <button
          onClick={() => setShowAnswers(!showAnswers)}
          className="btn-primary"
        >
          {showAnswers ? 'Hide' : 'Show'} Detailed Answers
        </button>
      </div>

      {/* Detailed Answers */}
      {showAnswers && result.answers && (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Detailed Review</h2>
            <p className="text-gray-600">Review your answers and see the correct solutions</p>
          </div>
          
          {result.answers.map((answer, index) => (
            <AnswerCard key={answer.questionId} answer={answer} index={index} />
          ))}
        </div>
      )}

      {/* Session Warning */}
      <div className="card bg-yellow-50 border-yellow-200">
        <div className="flex items-start">
          <AlertCircle className="w-6 h-6 text-yellow-600 mr-3 mt-1 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-yellow-800 mb-1">Important Notice</h3>
            <p className="text-sm text-yellow-700">
              These results are temporary and will not be accessible once you close this browser session. 
              Make sure to save or screenshot your results if needed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizResult;
