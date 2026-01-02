import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import { Download, Filter } from 'lucide-react';

function Reports() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${API}/reports`);
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  return (
    <div data-testid="reports-page">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Reports</h1>
          <p className="text-slate-600 mt-1">View exam results and analytics</p>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Student</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Exam</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Score</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Percentage</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Date</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report, index) => (
                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50" data-testid="report-row">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-slate-900">{report.student_name}</p>
                      <p className="text-sm text-slate-500">{report.student_email}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-900">{report.exam_title}</td>
                  <td className="py-3 px-4 text-slate-900">
                    <span className="font-medium">{report.score}</span> / {report.total_marks}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-slate-900">{report.percentage.toFixed(1)}%</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`badge-${report.status === 'pass' ? 'success' : 'error'}`}>
                      {report.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {new Date(report.submitted_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {reports.length === 0 && (
            <p className="text-slate-500 text-center py-8">No exam results yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;
