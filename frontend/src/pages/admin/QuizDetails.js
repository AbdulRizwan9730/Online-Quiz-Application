import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Share2,
  Download,
  Users,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { adminAPI } from "../../utils/api";
import { toast } from "react-toastify";

const QuizDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [attempts, setAttempts] = useState([]);
  const [loadingAttempts, setLoadingAttempts] = useState(false);

  useEffect(() => {
    fetchQuizDetails();
  }, [id]);

  useEffect(() => {
    if (activeTab === "attempts") {
      fetchAttempts();
    }
  }, [activeTab]);

  const fetchQuizDetails = async () => {
    try {
      const response = await adminAPI.getQuiz(id);
      setQuiz(response.data);
    } catch (error) {
      toast.error("Failed to fetch quiz details");
      navigate("/admin/quizzes");
    } finally {
      setLoading(false);
    }
  };

  const fetchAttempts = async () => {
    try {
      setLoadingAttempts(true);
      const response = await adminAPI.getQuizAttempts(id); // make sure this points to /quiz/admin/:id/attempts/completed
      setAttempts(response.data || []);
    } catch (error) {
      toast.error("Failed to fetch attempts");
      setAttempts([]);
    } finally {
      setLoadingAttempts(false);
    }
  };

  const copyShareLink = () => {
    if (!quiz) return;
    const fullLink = `${window.location.origin}/quiz/${quiz.shareLink}`;
    navigator.clipboard.writeText(fullLink);
    toast.success("Share link copied to clipboard!");
  };

  const exportQuiz = async () => {
    if (!quiz) return;
    try {
      const response = await adminAPI.exportQuiz(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${quiz.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Quiz exported successfully");
    } catch (error) {
      toast.error("Failed to export quiz");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Quiz not found</h3>
        <Link to="/admin/quizzes" className="btn-primary">
          Back to Quizzes
        </Link>
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color} mr-4`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );

  const QuestionCard = ({ question, index }) => (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center mb-2">
            <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-0.5 rounded-full mr-3">
              Q{index + 1}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                question.questionType === "TRUE_FALSE"
                  ? "bg-blue-100 text-blue-800"
                  : question.questionType === "SINGLE_CORRECT"
                  ? "bg-green-100 text-green-800"
                  : question.questionType === "MULTIPLE_CORRECT"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-purple-100 text-purple-800"
              }`}
            >
              {question.questionType.replace("_", " ")}
            </span>
          </div>
          <p className="text-gray-900 font-medium mb-3">{question.questionText}</p>

          {question.options && question.options.length > 0 && (
            <div className="space-y-2">
              {question.options.map((option, optionIndex) => (
                <div
                  key={optionIndex}
                  className={`flex items-center p-2 rounded-lg ${
                    option.isCorrect ? "bg-green-50 border border-green-200" : "bg-gray-50"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mr-3 flex items-center justify-center ${
                      option.isCorrect ? "bg-green-500" : "bg-gray-300"
                    }`}
                  >
                    {option.isCorrect && <CheckCircle className="w-3 h-3 text-white" />}
                  </div>
                  <span
                    className={`text-sm ${
                      option.isCorrect ? "text-green-900 font-medium" : "text-gray-700"
                    }`}
                  >
                    {option.optionText}
                  </span>
                </div>
              ))}
            </div>
          )}

          {question.explanation && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-900">
                <strong>Explanation:</strong> {question.explanation}
              </p>
            </div>
          )}
        </div>

        <div className="ml-4 text-right">
          <span className="text-sm text-gray-500">Points</span>
          <p className="text-lg font-bold text-gray-900">{question.points}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={() => navigate("/admin/quizzes")}
            className="mr-4 p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center mb-2">
              <h1 className="text-2xl font-bold text-gray-900 mr-3">{quiz.title}</h1>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  quiz.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                }`}
              >
                {quiz.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            {quiz.description && <p className="text-gray-600">{quiz.description}</p>}
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button onClick={copyShareLink} className="btn-secondary">
            <Share2 className="w-4 h-4 mr-2" /> Copy Link
          </button>
          <button onClick={exportQuiz} className="btn-secondary">
            <Download className="w-4 h-4 mr-2" /> Export
          </button>
          <Link to={`/admin/quizzes/${id}/edit`} className="btn-primary">
            <Edit className="w-4 h-4 mr-2" /> Edit Quiz
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Questions"
          value={quiz.questions?.length || 0}
          icon={FileText}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Points"
          value={quiz.totalPoints || 0}
          icon={TrendingUp}
          color="bg-green-500"
        />
        <StatCard
          title="Attempts"
          value={attempts.length}
          icon={Users}
          color="bg-purple-500"
        />
        <StatCard
          title="Time Limit"
          value={quiz.timeLimitMinutes ? `${quiz.timeLimitMinutes} min` : "No limit"}
          icon={Clock}
          color="bg-orange-500"
        />
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "overview"
                ? "border-primary-500 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Questions ({quiz.questions?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("attempts")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "attempts"
                ? "border-primary-500 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Attempts ({attempts.length})
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {quiz.questions && quiz.questions.length > 0 ? (
            quiz.questions.map((question, index) => (
              <QuestionCard key={question.id} question={question} index={index} />
            ))
          ) : (
            <div className="card text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No questions yet</h3>
              <p className="text-gray-600 mb-6">
                Add questions to make this quiz available to students.
              </p>
              <Link to={`/admin/quizzes/${id}/edit`} className="btn-primary">
                Add Questions
              </Link>
            </div>
          )}
        </div>
      )}

      {activeTab === "attempts" && (
        <div className="card p-4 overflow-x-auto">
          {loadingAttempts ? (
            <div className="text-center py-12">Loading attempts...</div>
          ) : attempts.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No attempts yet</h3>
              <p className="text-gray-600">
                Student attempts will appear here once they start taking the quiz.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border border-gray-200 rounded-lg">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 border-b">#</th>
                  <th className="p-3 border-b">Student Name</th>
                  <th className="p-3 border-b">Email</th>
                  <th className="p-3 border-b">Score</th>
                  <th className="p-3 border-b">Max Score</th>
                  <th className="p-3 border-b">Percentage</th>
                  <th className="p-3 border-b">Time Taken (min)</th>
                  <th className="p-3 border-b">Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt, index) => (
                  <tr key={attempt.id} className="text-center">
                    <td className="p-3 border-b">{index + 1}</td>
                    <td className="p-3 border-b">{attempt.userName || "Unknown"}</td>
                    <td className="p-3 border-b">{attempt.userEmail || "N/A"}</td>
                    <td className="p-3 border-b">{attempt.totalScore}</td>
                    <td className="p-3 border-b">{quiz.totalPoints}</td>
                    <td className="p-3 border-b">
                      {((attempt.totalScore / quiz.totalPoints) * 100).toFixed(2)}%
                    </td>
                    <td className="p-3 border-b">{attempt.timeTakenMinutes}</td>
                    <td className="p-3 border-b">
                      {new Date(attempt.submissionTime).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default QuizDetails;
