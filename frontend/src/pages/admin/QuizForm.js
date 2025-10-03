import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Save, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Upload,
  Download,
  AlertCircle,
  X,
  Edit
} from 'lucide-react';
import { adminAPI } from '../../utils/api';
import { toast } from 'react-toastify';

// Question Modal Component
const QuestionModal = ({ isOpen, onClose, question, onSave, onUpdate }) => {
  const [localQuestion, setLocalQuestion] = useState(question || {
    questionText: '',
    questionType: 'SINGLE_CORRECT',
    points: 1,
    explanation: '',
    options: [
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false }
    ]
  });

  useEffect(() => {
    if (question) {
      setLocalQuestion(question);
    } else {
      // Reset to default state for new question
      setLocalQuestion({
        questionText: '',
        questionType: 'SINGLE_CORRECT',
        points: 1,
        explanation: '',
        options: [
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false }
        ]
      });
    }
  }, [question]);

  const handleOptionChange = (optionIndex, field, value) => {
    setLocalQuestion(prev => ({
      ...prev,
      options: prev.options.map((option, index) => 
        index === optionIndex ? { ...option, [field]: value } : option
      )
    }));
  };

  const handleCorrectAnswerChange = (optionIndex) => {
    if (localQuestion.questionType === 'SINGLE_CORRECT' || localQuestion.questionType === 'TRUE_FALSE') {
      setLocalQuestion(prev => ({
        ...prev,
        options: prev.options.map((option, index) => ({
          ...option,
          isCorrect: index === optionIndex
        }))
      }));
    } else {
      handleOptionChange(optionIndex, 'isCorrect', !localQuestion.options[optionIndex].isCorrect);
    }
  };

  const handleSave = () => {
    console.log('Saving question:', localQuestion);
    
    // Basic validation
    if (!localQuestion.questionText.trim()) {
      toast.error('Please enter a question text');
      return;
    }
    
    if (localQuestion.questionType !== 'SUBJECTIVE') {
      const hasCorrectAnswer = localQuestion.options.some(option => option.isCorrect);
      if (!hasCorrectAnswer) {
        toast.error('Please select at least one correct answer');
        return;
      }
      
      const hasOptionText = localQuestion.options.some(option => option.optionText.trim());
      if (!hasOptionText) {
        toast.error('Please enter at least one option');
        return;
      }
    }
    
    onSave(localQuestion);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 max-w-4xl w-full shadow-2xl border border-white/20 animate-scale-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gradient">Add/Edit Question</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors duration-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Question Text *
            </label>
            <textarea
              value={localQuestion.questionText}
              onChange={(e) => setLocalQuestion(prev => ({ ...prev, questionText: e.target.value }))}
              rows={3}
              className="input-field"
              placeholder="Enter your question here..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Question Type *
              </label>
              <select
                value={localQuestion.questionType}
                onChange={(e) => setLocalQuestion(prev => ({ ...prev, questionType: e.target.value }))}
                className="input-field"
              >
                <option value="TRUE_FALSE">True/False</option>
                <option value="SINGLE_CORRECT">Single Correct</option>
                <option value="MULTIPLE_CORRECT">Multiple Correct</option>
                <option value="SUBJECTIVE">Subjective</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Points
              </label>
              <input
                type="number"
                value={localQuestion.points}
                onChange={(e) => setLocalQuestion(prev => ({ ...prev, points: parseFloat(e.target.value) || 1 }))}
                min="0"
                step="0.5"
                className="input-field"
              />
            </div>
          </div>

          {localQuestion.questionType !== 'SUBJECTIVE' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Answer Options
              </label>
              <div className="space-y-3">
                {localQuestion.options.map((option, optionIndex) => (
                  <div key={optionIndex} className="flex items-center space-x-3">
                    <input
                      type={localQuestion.questionType === 'MULTIPLE_CORRECT' ? 'checkbox' : 'radio'}
                      name="correct-answer"
                      checked={option.isCorrect}
                      onChange={() => handleCorrectAnswerChange(optionIndex)}
                      className="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <input
                      type="text"
                      value={option.optionText}
                      onChange={(e) => handleOptionChange(optionIndex, 'optionText', e.target.value)}
                      placeholder={`Option ${optionIndex + 1}`}
                      className="flex-1 input-field"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Explanation (Optional)
            </label>
            <textarea
              value={localQuestion.explanation}
              onChange={(e) => setLocalQuestion(prev => ({ ...prev, explanation: e.target.value }))}
              rows={2}
              className="input-field"
              placeholder="Explain the correct answer..."
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="btn-primary"
          >
            Save Question
          </button>
        </div>
      </div>
    </div>
  );
};

const QuizForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    quizType: 'OBJECTIVE',
    timeLimitMinutes: '',
    maxAttempts: 1,
    showResults: true,
    isActive: true
  });

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  useEffect(() => {
    if (isEdit) {
      fetchQuiz();
    }
  }, [id, isEdit]);

  const fetchQuiz = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getQuiz(id);
      const quizData = response.data;
      setQuiz({
        title: quizData.title,
        description: quizData.description || '',
        quizType: quizData.quizType,
        timeLimitMinutes: quizData.timeLimitMinutes || '',
        maxAttempts: quizData.maxAttempts || 1,
        showResults: quizData.showResults,
        isActive: quizData.isActive
      });
      setQuestions(quizData.questions || []);
    } catch (error) {
      toast.error('Failed to fetch quiz data');
      navigate('/admin/quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const quizData = {
        ...quiz,
        timeLimitMinutes: quiz.timeLimitMinutes ? parseInt(quiz.timeLimitMinutes) : null,
        questions: questions // Include questions in the quiz data
      };

      console.log('Submitting quiz with questions:', quizData);

      if (isEdit) {
        await adminAPI.updateQuiz(id, quizData);
        toast.success('Quiz updated successfully');
      } else {
        const response = await adminAPI.createQuiz(quizData);
        toast.success('Quiz created successfully');
        navigate(`/admin/quizzes/${response.data.id}/edit`);
      }
    } catch (error) {
      console.error('Quiz submission error:', error);
      toast.error(isEdit ? 'Failed to update quiz' : 'Failed to create quiz');
    } finally {
      setSaving(false);
    }
  };

  const addQuestion = () => {
    console.log('addQuestion called');
    setEditingQuestion(null);
    setIsModalOpen(true);
    console.log('Modal should be open now');
  };

  const editQuestion = (question, index) => {
    setEditingQuestion({ ...question, index });
    setIsModalOpen(true);
  };

  const removeQuestion = async (index) => {
    const questionToRemove = questions[index];
    
    try {
      if (isEdit && questionToRemove && questionToRemove.id) {
        // Delete question from database
        await adminAPI.deleteQuestion(id, questionToRemove.id);
        console.log('Question deleted from database');
        toast.success('Question deleted successfully');
      }
      
      // Remove from local state
      setQuestions(prevQuestions => prevQuestions.filter((_, i) => i !== index));
    } catch (error) {
      console.error('Error deleting question:', error);
      toast.error('Failed to delete question');
    }
  };

  const saveQuestion = async (questionData) => {
    console.log('saveQuestion called with:', questionData);
    console.log('editingQuestion:', editingQuestion);
    
    try {
      if (editingQuestion && editingQuestion.index !== undefined) {
        // Edit existing question
        console.log('Editing question at index:', editingQuestion.index);
        
        if (isEdit && editingQuestion.id) {
          // Update question in database
          await adminAPI.updateQuestion(id, editingQuestion.id, questionData);
          console.log('Question updated in database');
        }
        
        // Update local state
        setQuestions(prevQuestions => {
          const updatedQuestions = [...prevQuestions];
          updatedQuestions[editingQuestion.index] = questionData;
          console.log('Updated questions:', updatedQuestions);
          return updatedQuestions;
        });
        
        toast.success('Question updated successfully');
      } else {
        // Add new question
        console.log('Adding new question');
        
        if (isEdit && id) {
          // Save question to database immediately
          const response = await adminAPI.addQuestion(id, questionData);
          const savedQuestion = response.data;
          console.log('Question saved to database:', savedQuestion);
          
          // Update local state with saved question (includes database ID)
          setQuestions(prevQuestions => {
            const updatedQuestions = [...prevQuestions, savedQuestion];
            console.log('New questions array:', updatedQuestions);
            return updatedQuestions;
          });
          
          toast.success('Question added successfully');
        } else {
          // For new quizzes, just update local state
          const newQuestion = {
            ...questionData,
            id: Date.now()
          };
          setQuestions(prevQuestions => {
            const updatedQuestions = [...prevQuestions, newQuestion];
            console.log('New questions array:', updatedQuestions);
            return updatedQuestions;
          });
          
          toast.success('Question added (will be saved when quiz is created)');
        }
      }
    } catch (error) {
      console.error('Error saving question:', error);
      toast.error('Failed to save question');
    }
  };

  const closeModal = () => {
    console.log('closeModal called');
    setIsModalOpen(false);
    setEditingQuestion(null);
  };

  const handleExcelImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!isEdit) {
      toast.error('Please save the quiz first before importing questions');
      return;
    }

    try {
      await adminAPI.importQuestions(id, file);
      toast.success('Questions imported successfully');
      fetchQuiz(); // Refresh the quiz data
    } catch (error) {
      toast.error('Failed to import questions');
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await adminAPI.downloadTemplate();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'quiz_template.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error('Failed to download template');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }


  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={() => navigate('/admin/quizzes')}
            className="mr-4 p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEdit ? 'Edit Quiz' : 'Create New Quiz'}
            </h1>
            <p className="text-gray-600 mt-1">
              {isEdit ? 'Update your quiz settings and questions' : 'Build a new quiz for your students'}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('basic')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'basic'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Basic Settings
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'questions'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Questions ({questions.length})
          </button>
        </nav>
      </div>

      {/* Basic Settings Tab */}
      {activeTab === 'basic' && (
        <form onSubmit={handleQuizSubmit} className="card">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quiz Title *
              </label>
              <input
                type="text"
                value={quiz.title}
                onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
                className="input-field"
                placeholder="Enter quiz title"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={quiz.description}
                onChange={(e) => setQuiz({ ...quiz, description: e.target.value })}
                rows={3}
                className="input-field"
                placeholder="Enter quiz description (optional)"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quiz Type *
                </label>
                <select
                  value={quiz.quizType}
                  onChange={(e) => setQuiz({ ...quiz, quizType: e.target.value })}
                  className="input-field"
                >
                  <option value="OBJECTIVE">Objective</option>
                  <option value="SUBJECTIVE">Subjective</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time Limit (minutes)
                </label>
                <input
                  type="number"
                  value={quiz.timeLimitMinutes}
                  onChange={(e) => setQuiz({ ...quiz, timeLimitMinutes: e.target.value })}
                  className="input-field"
                  placeholder="No limit"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Attempts
                </label>
                <input
                  type="number"
                  value={quiz.maxAttempts}
                  onChange={(e) => setQuiz({ ...quiz, maxAttempts: parseInt(e.target.value) || 1 })}
                  className="input-field"
                  min="1"
                />
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={quiz.showResults}
                  onChange={(e) => setQuiz({ ...quiz, showResults: e.target.checked })}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Show results to students</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={quiz.isActive}
                  onChange={(e) => setQuiz({ ...quiz, isActive: e.target.checked })}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Quiz is active</span>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className={`btn-primary ${saving ? 'btn-loading' : ''}`}
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Saving...' : (isEdit ? 'Update Quiz' : 'Create Quiz')}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Questions Tab */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          {/* Excel Import Section */}
          {isEdit && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Bulk Import</h3>
              </div>
              <div className="flex items-center space-x-4">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleExcelImport}
                  className="hidden"
                  id="excel-upload"
                />
                <label htmlFor="excel-upload" className="btn-secondary cursor-pointer">
                  <Upload className="w-4 h-4 mr-2" />
                  Import from Excel
                </label>
                <button onClick={downloadTemplate} className="btn-secondary">
                  <Download className="w-4 h-4 mr-2" />
                  Download Template
                </button>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p>Import questions from an Excel file. Download the template to see the required format.</p>
              </div>
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-4">
            {console.log('Rendering questions:', questions)}
            {questions.map((question, index) => (
              <div key={question.id || index} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-2">
                      Question {index + 1}: {question.questionText || 'Untitled Question'}
                    </h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="badge badge-primary">{question.questionType}</span>
                      <span>{question.points} points</span>
                      {question.questionType !== 'SUBJECTIVE' && (
                        <span>
                          {question.options.filter(opt => opt.isCorrect).length} correct answer(s)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => editQuestion(question, index)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      title="Edit Question"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeQuestion(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      title="Delete Question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
            {questions.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <AlertCircle className="w-16 h-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Questions Added</h3>
                <p className="text-gray-600 mb-6">Add questions to create your quiz</p>
                <button
                  onClick={addQuestion}
                  className="btn-primary"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add First Question
                </button>
              </div>
            )}
          </div>

          {/* Add Question Button */}
          {questions.length > 0 && (
            <div className="text-center">
              <button
                onClick={addQuestion}
                className="btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Question
              </button>
            </div>
          )}

        </div>
      )}

      {/* Question Modal */}
      <QuestionModal
        isOpen={isModalOpen}
        onClose={closeModal}
        question={editingQuestion}
        onSave={saveQuestion}
      />
      
      {/* Debug Info */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-black text-white p-2 text-xs rounded">
          <div>isModalOpen: {isModalOpen.toString()}</div>
          <div>editingQuestion: {editingQuestion ? 'exists' : 'null'}</div>
          <div>questions.length: {questions.length}</div>
          <div>activeTab: {activeTab}</div>
          {questions.length > 0 && (
            <div>First question: {questions[0].questionText}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuizForm;
