import React, { useState } from 'react';
import { addComplaint, analyzeComplaint } from '../services/api';

const ComplaintForm = ({ onComplaintAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    title: '',
    description: '',
    category: 'Other',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage(null);
  };

  const handleAIAnalyze = async () => {
    if (!formData.title || !formData.description) {
      setMessage({ type: 'error', text: 'Please enter title and description first' });
      return;
    }

    setLoading(true);
    try {
      const response = await analyzeComplaint({
        title: formData.title,
        description: formData.description,
        category: formData.category
      });
      setAiAnalysis(response.data.analysis);
      setMessage({ type: 'success', text: 'AI Analysis complete!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'AI Analysis failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addComplaint(formData);
      setMessage({ type: 'success', text: 'Complaint submitted successfully!' });
      setFormData({
        name: '',
        email: '',
        title: '',
        description: '',
        category: 'Other',
        location: ''
      });
      setAiAnalysis(null);
      if (onComplaintAdded) onComplaintAdded();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to submit complaint' });
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Water Supply', 'Electricity', 'Sanitation', 'Road', 'Garbage', 'Other'];

  return (
    <div style={{
      background: 'white',
      padding: '25px',
      borderRadius: '15px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      marginBottom: '30px'
    }}>
      <h3 style={{ marginBottom: '20px' }}>📝 Register New Complaint</h3>

      {message && (
        <div style={{
          padding: '10px',
          borderRadius: '8px',
          marginBottom: '15px',
          background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: message.type === 'success' ? '#065f46' : '#991b1b'
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
          <input
            type="text"
            name="name"
            placeholder="Full Name *"
            value={formData.name}
            onChange={handleChange}
            required
            style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '8px' }}
          />
          <input
            type="email"
            name="email"
            placeholder="Email *"
            value={formData.email}
            onChange={handleChange}
            required
            style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '8px' }}
          />
          <input
            type="text"
            name="title"
            placeholder="Complaint Title *"
            value={formData.title}
            onChange={handleChange}
            required
            style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '8px' }}
          />
          <input
            type="text"
            name="location"
            placeholder="Location *"
            value={formData.location}
            onChange={handleChange}
            required
            style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '8px' }}
          />
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '8px' }}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <textarea
          name="description"
          placeholder="Complaint Description *"
          value={formData.description}
          onChange={handleChange}
          required
          rows="4"
          style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '8px', marginTop: '15px' }}
        />

        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
          <button
            type="button"
            onClick={handleAIAnalyze}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            🤖 AI Analyze
          </button>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </form>

      {aiAnalysis && (
        <div style={{
          marginTop: '20px',
          padding: '15px',
          background: '#f3f4f6',
          borderRadius: '10px'
        }}>
          <h4>🤖 AI Analysis Results</h4>
          <p><strong>Priority:</strong> <span style={{
            background: aiAnalysis.priority === 'Urgent' ? '#ef4444' : aiAnalysis.priority === 'High' ? '#f59e0b' : '#10b981',
            color: 'white',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '12px'
          }}>{aiAnalysis.priority}</span></p>
          <p><strong>Suggested Department:</strong> {aiAnalysis.department}</p>
          <p><strong>Summary:</strong> {aiAnalysis.summary}</p>
          <p><strong>Auto-response:</strong> {aiAnalysis.autoResponse}</p>
        </div>
      )}
    </div>
  );
};

export default ComplaintForm;