import React, { useState } from 'react';
import axios from 'axios';
import { API } from '../App';
import { toast } from 'sonner';
import { Brain, Loader2, Sparkles } from 'lucide-react';

function AIGenerator() {
  const [formData, setFormData] = useState({
    subject: '',
    difficulty: 'Medium',
    question_count: 5,
    question_type: 'MCQ'
  });
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!formData.subject) {
      toast.error('Please enter a subject');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/questions/generate`, formData);
      setGeneratedQuestions(response.data.questions);
      toast.success('Questions generated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQuestion = async (question) => {
    try {
      await axios.post(`${API}/questions`, question);
      toast.success('Question added to bank!');
      setGeneratedQuestions(prev => prev.filter(q => q.id !== question.id));
    } catch (error) {
      toast.error('Failed to save question');
    }
  };

  return (
    <div data-testid="ai-generator-page">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <Brain className="text-white" size={24} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>AI Question Generator</h1>
        </div>
        <p className="text-slate-600">Generate exam questions using AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="card sticky top-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles size={20} className="text-purple-600" />
              Generation Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subject / Topic</label>
                <input
                  data-testid="input-subject"
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., Python Programming"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty Level</label>
                <select
                  data-testid="select-difficulty"
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Number of Questions</label>
                <input
                  data-testid="input-count"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.question_count}
                  onChange={(e) => setFormData({ ...formData, question_count: parseInt(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Question Type</label>
                <select
                  data-testid="select-type"
                  value={formData.question_type}
                  onChange={(e) => setFormData({ ...formData, question_type: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option>MCQ</option>
                </select>
              </div>

              <button
                data-testid="generate-btn"
                onClick={handleGenerate}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg px-6 py-2.5 font-medium transition-all shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Brain size={20} />
                    Generate Questions
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Generated Questions</h3>
            
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
                  <Brain className="text-white" size={32} />
                </div>
                <p className="text-slate-600 font-medium">AI is generating questions...</p>
                <p className="text-sm text-slate-500 mt-1">This may take a few moments</p>
              </div>
            ) : generatedQuestions.length > 0 ? (
              <div className="space-y-4" data-testid="generated-questions">
                {generatedQuestions.map((question, index) => (
                  <div key={index} className="p-4 bg-slate-50 rounded-lg border-2 border-slate-200" data-testid="generated-question">
                    <div className="flex justify-between items-start mb-3">
                      <p className="font-medium text-slate-900 flex-1">{question.question_text}</p>
                      <button
                        data-testid={`save-question-${index}`}
                        onClick={() => handleSaveQuestion(question)}
                        className="ml-4 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                      >
                        Add to Bank
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {question.options.map((option, idx) => (
                        <div key={idx} className={`text-sm px-3 py-2 rounded ${
                          option === question.correct_answer
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}>
                          {option === question.correct_answer && '✓ '}{option}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="text-slate-400" size={32} />
                </div>
                <p className="text-slate-500">No questions generated yet</p>
                <p className="text-sm text-slate-400 mt-1">Fill in the settings and click generate</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIGenerator;
