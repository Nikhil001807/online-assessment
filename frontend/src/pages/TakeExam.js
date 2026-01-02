import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

function TakeExam() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExam();
  }, [examId]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && exam) {
      handleSubmit();
    }
  }, [timeLeft]);

  const fetchExam = async () => {
    try {
      const examResponse = await axios.get(`${API}/exams/${examId}`);
      setExam(examResponse.data);
      setTimeLeft(examResponse.data.duration * 60);

      const questionPromises = examResponse.data.questions.map(qId =>
        axios.get(`${API}/questions/${qId}`)
      );
      const questionResponses = await Promise.all(questionPromises);
      setQuestions(questionResponses.map(r => r.data));
    } catch (error) {
      toast.error('Failed to load exam');
      navigate('/student/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = async () => {
    try {
      const response = await axios.post(`${API}/results`, {
        exam_id: examId,
        answers: answers
      });
      toast.success('Exam submitted successfully!');
      navigate(`/student/result/${response.data.id}`);
    } catch (error) {
      toast.error('Failed to submit exam');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading exam...</div>;
  }

  const currentQ = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-slate-50" data-testid="take-exam-page">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900">{exam?.title}</h1>
              <p className="text-sm text-slate-600">{exam?.subject}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="exam-timer text-2xl font-bold" data-testid="timer" style={{
                color: timeLeft < 300 ? '#ef4444' : '#2563eb'
              }}>
                <Clock className="inline mr-2" size={24} />
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <div className="card">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-slate-600">
                    Question {currentQuestion + 1} of {questions.length}
                  </span>
                  <span className="badge-info">{currentQ?.marks} mark(s)</span>
                </div>
                <h2 className="text-xl font-semibold text-slate-900 mb-6" data-testid="question-text">
                  {currentQ?.question_text}
                </h2>
              </div>

              <div className="space-y-3">
                {currentQ?.options.map((option, idx) => (
                  <label
                    key={idx}
                    data-testid={`option-${idx}`}
                    className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      answers[currentQ.id] === option
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name={currentQ.id}
                      value={option}
                      checked={answers[currentQ.id] === option}
                      onChange={() => handleAnswer(currentQ.id, option)}
                      className="mr-3 w-4 h-4 text-blue-600"
                    />
                    <span className="text-slate-900">{option}</span>
                  </label>
                ))}
              </div>

              <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">
                <button
                  onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                  disabled={currentQuestion === 0}
                  data-testid="prev-btn"
                  className="btn-secondary flex items-center gap-2 disabled:opacity-50"
                >
                  <ChevronLeft size={20} />
                  Previous
                </button>

                {currentQuestion === questions.length - 1 ? (
                  <button
                    onClick={handleSubmit}
                    data-testid="submit-btn"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-6 py-2.5 font-medium transition-all"
                  >
                    Submit Exam
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                    data-testid="next-btn"
                    className="btn-primary flex items-center gap-2"
                  >
                    Next
                    <ChevronRight size={20} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <h3 className="font-semibold text-slate-900 mb-4">Question Navigator</h3>
              <div className="question-nav-grid">
                {questions.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentQuestion(idx)}
                    data-testid={`nav-q-${idx}`}
                    className={`w-10 h-10 rounded-lg font-medium transition-all ${
                      currentQuestion === idx
                        ? 'bg-blue-600 text-white'
                        : answers[questions[idx]?.id]
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Answered</span>
                    <span className="font-medium text-emerald-600">{Object.keys(answers).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Remaining</span>
                    <span className="font-medium text-slate-900">{questions.length - Object.keys(answers).length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TakeExam;
