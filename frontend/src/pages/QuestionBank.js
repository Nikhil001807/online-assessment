import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

function QuestionBank() {
  const [questions, setQuestions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    question_text: '',
    options: ['', '', '', ''],
    correct_answer: '',
    difficulty: 'Medium',
    subject: '',
    marks: 1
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/questions`, formData);
      toast.success('Question added successfully!');
      setFormData({
        question_text: '',
        options: ['', '', '', ''],
        correct_answer: '',
        difficulty: 'Medium',
        subject: '',
        marks: 1
      });
      setShowForm(false);
      fetchQuestions();
    } catch (error) {
      toast.error('Failed to add question');
    }
  };

  const updateOption = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <div data-testid="question-bank-page">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Question Bank</h1>
          <p className="text-slate-600 mt-1">Manage your question repository</p>
        </div>
        <button
          data-testid="add-question-btn"
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Add Question
        </button>
      </div>

      {showForm && (
        <div className="card mb-6" data-testid="question-form">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Add New Question</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Question Text</label>
              <textarea
                data-testid="input-question-text"
                value={formData.question_text}
                onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                rows={3}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((index) => (
                <div key={index}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Option {index + 1}</label>
                  <input
                    data-testid={`input-option-${index}`}
                    type="text"
                    value={formData.options[index]}
                    onChange={(e) => updateOption(index, e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Correct Answer</label>
                <select
                  data-testid="select-correct-answer"
                  value={formData.correct_answer}
                  onChange={(e) => setFormData({ ...formData, correct_answer: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select correct answer</option>
                  {formData.options.filter(opt => opt).map((opt, idx) => (
                    <option key={idx} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
                <select
                  data-testid="select-difficulty"
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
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
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Marks</label>
                <input
                  data-testid="input-marks"
                  type="number"
                  value={formData.marks}
                  onChange={(e) => setFormData({ ...formData, marks: parseInt(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" data-testid="submit-question-btn" className="btn-primary">Add Question</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="space-y-4">
          {questions.map((question) => (
            <div key={question.id} className="p-4 bg-slate-50 rounded-lg" data-testid="question-item">
              <div className="flex justify-between items-start mb-3">
                <p className="font-medium text-slate-900 flex-1">{question.question_text}</p>
                <div className="flex gap-2">
                  <span className="badge-info">{question.difficulty}</span>
                  <span className="badge-info">{question.subject}</span>
                  <span className="badge-info">{question.marks} marks</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {question.options.map((option, idx) => (
                  <div key={idx} className={`text-sm px-3 py-2 rounded ${option === question.correct_answer ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-white text-slate-600 border border-slate-200'}`}>
                    {option === question.correct_answer && '✓ '}{option}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {questions.length === 0 && (
            <p className="text-slate-500 text-center py-8">No questions in the bank yet. Add some questions to get started.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuestionBank;
