import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import { Users, FileText, Clock, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API}/admin/dashboard`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const chartData = [
    { name: 'Total Exams', value: stats?.total_exams || 0 },
    { name: 'Students', value: stats?.total_students || 0 },
    { name: 'Ongoing', value: stats?.ongoing_exams || 0 },
    { name: 'Completed', value: stats?.completed_exams || 0 },
  ];

  return (
    <div data-testid="admin-dashboard">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Dashboard</h1>
        <p className="text-slate-600 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="stat-card" data-testid="stat-total-exams">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FileText className="text-blue-600" size={24} />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats?.total_exams || 0}</p>
          <p className="text-sm text-slate-600">Total Exams</p>
        </div>

        <div className="stat-card" data-testid="stat-total-students">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Users className="text-emerald-600" size={24} />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats?.total_students || 0}</p>
          <p className="text-sm text-slate-600">Total Students</p>
        </div>

        <div className="stat-card" data-testid="stat-ongoing-exams">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <Clock className="text-amber-600" size={24} />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats?.ongoing_exams || 0}</p>
          <p className="text-sm text-slate-600">Ongoing Exams</p>
        </div>

        <div className="stat-card" data-testid="stat-completed-exams">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="text-purple-600" size={24} />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{stats?.completed_exams || 0}</p>
          <p className="text-sm text-slate-600">Completed Exams</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px' }} />
              <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Exams</h3>
          <div className="space-y-3">
            {stats?.recent_exams?.length > 0 ? (
              stats.recent_exams.map((exam) => (
                <div key={exam.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg" data-testid="recent-exam-item">
                  <div>
                    <p className="font-medium text-slate-900">{exam.title}</p>
                    <p className="text-sm text-slate-500">{exam.subject}</p>
                  </div>
                  <span className={`badge-${exam.status === 'published' ? 'success' : 'warning'}`}>
                    {exam.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-8">No exams created yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
