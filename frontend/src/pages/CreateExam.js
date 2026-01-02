import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import { toast } from 'sonner';
import { Plus, Check } from 'lucide-react';

function CreateExam() {
  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    exam_date: '',
    duration: 60,
    passing_marks: 40,
    total_marks: 100,
    instructions: 'Read all questions carefully. Each question carries equal marks.'
  });

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`${API}/questions`);
      setQuestions(response.data);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const toggleQuestion = (questionId) => {
    setSelectedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  const handleSubmit = async (status) => {
    try {
      const examData = {
        ...formData,
        questions: selectedQuestions
      };
      const response = await axios.post(`${API}/exams`, examData);
      
      if (status === 'published') {
        await axios.put(`${API}/exams/${response.data.id}/publish`);
      }
      
      toast.success(status === 'published' ? 'Exam published successfully!' : 'Exam saved as draft!');
      setFormData({
        title: '',
        subject: '',
        exam_date: '',
        duration: 60,
        passing_marks: 40,
        total_marks: 100,
        instructions: 'Read all questions carefully. Each question carries equal marks.'
      });
      setSelectedQuestions([]);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create exam');
    }
  };

  return (
    <div data-testid="create-exam-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Create Exam</h1>
        <p className="text-slate-600 mt-1">Set up a new examination</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Exam Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Exam Title</label>
                <input
                  data-testid="input-title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Mathematics Final Exam"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                  <input
                    data-testid="input-subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Mathematics"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Exam Date & Time</label>
                  <input
                    data-testid="input-date"
                    type="datetime-local"
                    value={formData.exam_date}
                    onChange={(e) => setFormData({ ...formData, exam_date: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Duration (min)</label>
                  <input
                    data-testid="input-duration"
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Passing Marks</label>
                  <input
                    data-testid="input-passing-marks"
                    type="number"
                    value={formData.passing_marks}
                    onChange={(e) => setFormData({ ...formData, passing_marks: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Total Marks</label>
                  <input
                    data-testid="input-total-marks"
                    type="number"
                    value={formData.total_marks}
                    onChange={(e) => setFormData({ ...formData, total_marks: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Instructions</label>
                <textarea
                  data-testid="input-instructions"
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Select Questions ({selectedQuestions.length} selected)</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {questions.map((question) => (
                <div
                  key={question.id}
                  onClick={() => toggleQuestion(question.id)}
                  data-testid={`question-${question.id}`}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedQuestions.includes(question.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{question.question_text}</p>
                      <div className="flex gap-2 mt-2">
                        <span className="badge-info">{question.difficulty}</span>
                        <span className="badge-info">{question.subject}</span>
                      </div>
                    </div>
                    {selectedQuestions.includes(question.id) && (
                      <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                        <Check size={16} className="text-white" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="card sticky top-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Questions Selected</span>
                <span className="font-medium text-slate-900">{selectedQuestions.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Duration</span>
                <span className="font-medium text-slate-900">{formData.duration} min</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Total Marks</span>
                <span className="font-medium text-slate-900">{formData.total_marks}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                data-testid="publish-exam-btn"
                onClick={() => handleSubmit('published')}
                className="w-full btn-primary"
                disabled={!formData.title || !formData.subject || selectedQuestions.length === 0}
              >
                Publish Exam
              </button>
              <button
                data-testid="save-draft-btn"
                onClick={() => handleSubmit('draft')}
                className="w-full btn-secondary"
                disabled={!formData.title || !formData.subject || selectedQuestions.length === 0}
              >
                Save as Draft
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateExam;
