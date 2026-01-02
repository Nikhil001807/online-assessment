import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import { useNavigate } from 'react-router-dom';
import { Clock, Calendar, Award, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

function StudentDashboard() {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchExams();
    fetchResults();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await axios.get(`${API}/exams`);
      setExams(response.data);
    } catch (error) {
      console.error('Error fetching exams:', error);
    }
  };

  const fetchResults = async () => {
    try {
      const response = await axios.get(`${API}/results/student`);
      setResults(response.data);
    } catch (error) {
      console.error('Error fetching results:', error);
    }
  };

  const getExamStatus = (exam) => {
    const examDate = new Date(exam.exam_date);
    const now = new Date();
    const examEnd = new Date(examDate.getTime() + exam.duration * 60000);

    if (now < examDate) return 'upcoming';
    if (now >= examDate && now <= examEnd) return 'ongoing';
    return 'completed';
  };

  const handleStartExam = (examId) => {
    const alreadyTaken = results.find(r => r.exam_id === examId);
    if (alreadyTaken) {
      toast.error('You have already taken this exam');
      return;
    }
    navigate(`/student/exam/${examId}`);
  };

  const upcomingExams = exams.filter(e => getExamStatus(e) === 'upcoming');
  const ongoingExams = exams.filter(e => getExamStatus(e) === 'ongoing');

  return (
    <div data-testid="student-dashboard">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>My Dashboard</h1>
        <p className="text-slate-600 mt-1">Track your exams and performance</p>
      </div>

      {ongoingExams.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Ongoing Exams</h2>
          <div className="grid gap-4">
            {ongoingExams.map((exam) => (
              <div
                key={exam.id}
                className="exam-card bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200"
                data-testid="ongoing-exam"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="badge-warning animate-pulse">LIVE</span>
                      <h3 className="text-xl font-bold text-slate-900">{exam.title}</h3>
                    </div>
                    <p className="text-slate-600 mb-3">{exam.subject}</p>
                    <div className="flex gap-4 text-sm text-slate-600">
                      <div className="flex items-center gap-1">
                        <Clock size={16} />
                        {exam.duration} minutes
                      </div>
                      <div className="flex items-center gap-1">
                        <Award size={16} />
                        {exam.total_marks} marks
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleStartExam(exam.id)}
                    data-testid={`start-exam-${exam.id}`}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all shadow-md hover:shadow-lg"
                  >
                    Start Exam
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Upcoming Exams</h2>
          <div className="space-y-4">
            {upcomingExams.length > 0 ? (
              upcomingExams.map((exam) => (
                <div key={exam.id} className="card" data-testid="upcoming-exam">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 text-lg mb-1">{exam.title}</h3>
                      <p className="text-slate-600 text-sm">{exam.subject}</p>
                    </div>
                    <span className="badge-info">Upcoming</span>
                  </div>
                  <div className="flex gap-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1">
                      <Calendar size={16} />
                      {new Date(exam.exam_date).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={16} />
                      {exam.duration} min
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-8 card">No upcoming exams</p>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Recent Results</h2>
          <div className="space-y-4">
            {results.length > 0 ? (
              results.slice(0, 5).map((result) => {
                const exam = exams.find(e => e.id === result.exam_id);
                return (
                  <div key={result.id} className="card" data-testid="result-item">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900">{exam?.title || 'Exam'}</h3>
                        <p className="text-sm text-slate-600">Score: {result.score} / {result.total_marks}</p>
                      </div>
                      <span className={`badge-${result.status === 'pass' ? 'success' : 'error'}`}>
                        {result.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-slate-900">{result.percentage.toFixed(1)}%</span>
                      <button
                        onClick={() => navigate(`/student/result/${result.id}`)}
                        className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-slate-500 text-center py-8 card">No results yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
