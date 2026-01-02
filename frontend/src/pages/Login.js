import React, { useState } from 'react';
import axios from 'axios';
import { API } from '../App';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

function Login({ setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'student'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const response = await axios.post(`${API}${endpoint}`, formData);
      
      if (isLogin) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        setUser(response.data.user);
        toast.success('Login successful!');
      } else {
        toast.success('Registration successful! Please login.');
        setIsLogin(true);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'An error occurred');
    }
  };

  const handleDemoLogin = (role) => {
    setFormData({
      email: role === 'admin' ? 'admin@exam.com' : 'student@exam.com',
      password: role === 'admin' ? 'admin123' : 'student123',
      name: '',
      role: role
    });
  };

  return (
    <div className="min-h-screen" style={{ fontFamily: 'Manrope, sans-serif' }}>
      <div className="grid lg:grid-cols-2 min-h-screen">
        <div className="flex items-center justify-center p-8 bg-white">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-slate-900 mb-2" data-testid="login-title">Exam Portal</h1>
              <p className="text-slate-600">Welcome back! Please login to continue.</p>
            </div>

            <div className="mb-6 flex gap-2 p-1 bg-slate-100 rounded-lg">
              <button
                data-testid="tab-login"
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2 rounded-md font-medium transition-all ${isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}`}
              >
                Login
              </button>
              <button
                data-testid="tab-register"
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2 rounded-md font-medium transition-all ${!isLogin ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    data-testid="input-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  data-testid="input-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <input
                    data-testid="input-password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                <div className="flex gap-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      data-testid="radio-student"
                      type="radio"
                      value="student"
                      checked={formData.role === 'student'}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="mr-2 w-4 h-4 text-blue-600"
                    />
                    <span>Student</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      data-testid="radio-admin"
                      type="radio"
                      value="admin"
                      checked={formData.role === 'admin'}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="mr-2 w-4 h-4 text-blue-600"
                    />
                    <span>Admin</span>
                  </label>
                </div>
              </div>

              <button
                data-testid="submit-button"
                type="submit"
                className="w-full btn-primary"
              >
                {isLogin ? 'Login' : 'Register'}
              </button>
            </form>

            <div className="mt-6">
              <p className="text-center text-sm text-slate-500 mb-3">Demo Accounts</p>
              <div className="flex gap-3">
                <button
                  data-testid="demo-admin-btn"
                  onClick={() => handleDemoLogin('admin')}
                  className="flex-1 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Admin Demo
                </button>
                <button
                  data-testid="demo-student-btn"
                  onClick={() => handleDemoLogin('student')}
                  className="flex-1 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Student Demo
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center justify-center p-8" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <div className="text-center text-white max-w-md">
            <div className="mb-6">
              <div className="w-24 h-24 mx-auto bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <h2 className="text-3xl font-bold mb-4">Modern Exam Platform</h2>
            <p className="text-white/90 text-lg">Streamline your examination process with our intuitive and powerful exam management system.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
