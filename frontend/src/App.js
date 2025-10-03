import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Admin Components
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import QuizList from './pages/admin/QuizList';
import QuizForm from './pages/admin/QuizForm';
import QuizDetails from './pages/admin/QuizDetails';

// User Components
import QuizAccess from './pages/user/QuizAccess';
import QuizAttempt from './pages/user/QuizAttempt';
import QuizResult from './pages/user/QuizResult';

// Layout Components
import AdminLayout from './components/layout/AdminLayout';
import UserLayout from './components/layout/UserLayout';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="h-screen overflow-hidden">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/admin/login" replace />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            
            {/* User Routes */}
            <Route path="/quiz/:shareLink" element={<UserLayout><QuizAccess /></UserLayout>} />
            <Route path="/quiz/:shareLink/attempt" element={<UserLayout><QuizAttempt /></UserLayout>} />
            <Route path="/quiz/:shareLink/result/:attemptId" element={<UserLayout><QuizResult /></UserLayout>} />
            
            {/* Admin Protected Routes */}
            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="quizzes" element={<QuizList />} />
              <Route path="quizzes/new" element={<QuizForm />} />
              <Route path="quizzes/:id/edit" element={<QuizForm />} />
              <Route path="quizzes/:id" element={<QuizDetails />} />
            </Route>
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            className="toast-container"
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
