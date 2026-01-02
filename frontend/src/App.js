import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import CreateExam from './pages/CreateExam';
import QuestionBank from './pages/QuestionBank';
import AIGenerator from './pages/AIGenerator';
import Students from './pages/Students';
import Reports from './pages/Reports';
import StudentDashboard from './pages/StudentDashboard';
import TakeExam from './pages/TakeExam';
import ResultPage from './pages/ResultPage';
import AdminLayout from './layouts/AdminLayout';
import StudentLayout from './layouts/StudentLayout';
import { Toaster } from './components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={!user ? <Login setUser={setUser} /> : user.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/student/dashboard" />} />
          
          <Route path="/admin" element={user?.role === 'admin' ? <AdminLayout user={user} setUser={setUser} /> : <Navigate to="/" />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="create-exam" element={<CreateExam />} />
            <Route path="question-bank" element={<QuestionBank />} />
            <Route path="ai-generator" element={<AIGenerator />} />
            <Route path="students" element={<Students />} />
            <Route path="reports" element={<Reports />} />
          </Route>
          
          <Route path="/student" element={user?.role === 'student' ? <StudentLayout user={user} setUser={setUser} /> : <Navigate to="/" />}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="exam/:examId" element={<TakeExam />} />
            <Route path="result/:resultId" element={<ResultPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </>
  );
}

export default App;
