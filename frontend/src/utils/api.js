import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

console.log('API Base URL:', API_BASE_URL); // Debug log

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Admin API calls
export const adminAPI = {
  // Quiz management
  getQuizzes: () => api.get('/admin/quizzes'),
  getQuiz: (id) => api.get(`/admin/quizzes/${id}`),
  createQuiz: (data) => api.post('/admin/quizzes', data),
  updateQuiz: (id, data) => api.put(`/admin/quizzes/${id}`, data),
  deleteQuiz: (id) => api.delete(`/admin/quizzes/${id}`),

  // Question management
  addQuestion: (quizId, data) => api.post(`/admin/quizzes/${quizId}/questions`, data),
  updateQuestion: (quizId, questionId, data) => api.put(`/admin/quizzes/${quizId}/questions/${questionId}`, data),
  deleteQuestion: (quizId, questionId) => api.delete(`/admin/quizzes/${quizId}/questions/${questionId}`),

  // Attempts
getQuizAttempts: (quizId) => api.get(`/quiz/admin/${quizId}/attempts/completed`),

  // Excel operations
  importQuestions: (quizId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/admin/excel/import/${quizId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  exportQuiz: (quizId) => api.get(`/admin/excel/export/${quizId}`, {
    responseType: 'blob',
  }),
  downloadTemplate: () => api.get('/admin/excel/template', {
    responseType: 'blob',
  }),

  // Profile
  getProfile: () => api.get('/admin/profile'),
};

// User API calls
export const userAPI = {
  accessQuiz: (shareLink, userData) => api.post(`/quiz/access/${shareLink}`, userData),
  submitQuiz: (shareLink, submissionData) => api.post(`/quiz/submit/${shareLink}`, submissionData),
  getResult: (attemptId, sessionId) => api.get(`/quiz/result/${attemptId}?sessionId=${sessionId}`),
};

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  validateToken: () => api.get('/auth/validate'),
};

export default api;
