import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import { useParams, useNavigate } from 'react-router-dom';
import { Award, CheckCircle, XCircle, TrendingUp, Home } from 'lucide-react';

function ResultPage() {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      const results = await axios.get(`${API}/results/student`);
      const currentResult = results.data.find(r => r.id === resultId);
      
      if (currentResult) {
        setResult(currentResult);
        const examResponse = await axios.get(`${API}/exams/${currentResult.exam_id}`);
        setExam(examResponse.data);
      }
    } catch (error) {
      console.error('Error fetching result:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading results...</div>;
  }

  if (!result) {
    return <div className="flex items-center justify-center min-h-screen">Result not found</div>;
  }

  const correctAnswers = Object.keys(result.answers).length;
  const wrongAnswers = exam?.questions.length - result.score || 0;

  return (
    <div className="max-w-4xl mx-auto" data-testid="result-page">
      <div className="mb-8">
        <button
          onClick={() => navigate('/student/dashboard')}
          data-testid="back-to-dashboard"
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-4"
        >
          <Home size={20} />
          Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Exam Result</h1>
      </div>

      <div className="grid gap-6">
        <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
          <div className="text-center py-8">
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
              result.status === 'pass' ? 'bg-emerald-100' : 'bg-red-100'
            }`}>
              {result.status === 'pass' ? (
                <CheckCircle className="text-emerald-600" size={48} />
              ) : (
                <XCircle className="text-red-600" size={48} />
              )}
            </div>
            <h2 className="text-4xl font-bold text-slate-900 mb-2" data-testid="score">
              {result.score} / {result.total_marks}
            </h2>
            <p className="text-xl text-slate-600 mb-4">Score Obtained</p>
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-white rounded-full shadow-sm">
              <TrendingUp className="text-blue-600" size={24} />
              <span className="text-3xl font-bold text-slate-900">{result.percentage.toFixed(1)}%</span>
            </div>
            <div className="mt-6">
              <span className={`inline-block px-6 py-2 rounded-full text-lg font-semibold ${
                result.status === 'pass'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-red-600 text-white'
              }`}>
                {result.status === 'pass' ? 'PASSED' : 'FAILED'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="text-emerald-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900" data-testid="correct-count">{result.score}</p>
                <p className="text-sm text-slate-600">Correct</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <XCircle className="text-red-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900" data-testid="wrong-count">{wrongAnswers}</p>
                <p className="text-sm text-slate-600">Wrong</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Award className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{exam?.questions.length || 0}</p>
                <p className="text-sm text-slate-600">Total</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Exam Details</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600">Exam Title</span>
              <span className="font-medium text-slate-900">{exam?.title}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600">Subject</span>
              <span className="font-medium text-slate-900">{exam?.subject}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600">Submitted At</span>
              <span className="font-medium text-slate-900">
                {new Date(result.submitted_at).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-600">Passing Marks</span>
              <span className="font-medium text-slate-900">{exam?.passing_marks}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => navigate('/student/dashboard')}
            data-testid="dashboard-btn"
            className="flex-1 btn-primary"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResultPage;
