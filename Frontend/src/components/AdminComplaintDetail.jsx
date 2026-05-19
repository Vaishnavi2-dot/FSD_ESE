import React, { useState, useEffect } from 'react';
import { getComplaintById, updateComplaintStatus, analyzeComplaint, generateSummary } from '../services/api';

const AdminComplaintDetail = ({ complaintId, onClose, onStatusUpdate }) => {
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (complaintId) {
      fetchComplaint();
    }
  }, [complaintId]);

  const fetchComplaint = async () => {
    setLoading(true);
    try {
      const response = await getComplaintById(complaintId);
      setComplaint(response.data.complaint);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to load complaint' });
    } finally {
      setLoading(false);
    }
  };

  const handleAIAnalyze = async () => {
    if (!complaint) return;
    
    setAnalyzing(true);
    try {
      const response = await analyzeComplaint({
        title: complaint.title,
        description: complaint.description,
        category: complaint.category
      });
      setAiAnalysis(response.data.analysis);
      setMessage({ type: 'success', text: 'AI Analysis complete!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'AI Analysis failed' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      await updateComplaintStatus(complaintId, newStatus);
      setMessage({ type: 'success', text: `Status updated to ${newStatus}` });
      setTimeout(() => setMessage(null), 3000);
      fetchComplaint();
      if (onStatusUpdate) onStatusUpdate();
    } catch (error) {
      setMessage({ type: 'error', text: 'Status update failed' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setUpdating(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'Urgent': return '#ef4444';
      case 'High': return '#f59e0b';
      case 'Medium': return '#3b82f6';
      default: return '#10b981';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return '#f59e0b';
      case 'In Progress': return '#3b82f6';
      case 'Resolved': return '#10b981';
      case 'Rejected': return '#ef4444';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!complaint) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        maxWidth: '800px',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderRadius: '20px 20px 0 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h3 style={{ margin: 0 }}>📋 Complaint Details</h3>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              fontSize: '20px',
              cursor: 'pointer',
              width: '30px',
              height: '30px',
              borderRadius: '15px'
            }}
          >
            ✕
          </button>
        </div>

        {/* Message */}
        {message && (
          <div style={{
            margin: '15px 20px',
            padding: '10px',
            borderRadius: '8px',
            background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
            color: message.type === 'success' ? '#065f46' : '#991b1b'
          }}>
            {message.text}
          </div>
        )}

        {/* Complaint Info */}
        <div style={{ padding: '20px' }}>
          <div style={{ marginBottom: '20px' }}>
            <h4>{complaint.title}</h4>
            <p style={{ color: '#666', marginTop: '10px' }}>{complaint.description}</p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginBottom: '20px',
            padding: '15px',
            background: '#f9fafb',
            borderRadius: '10px'
          }}>
            <div>
              <strong>👤 Name:</strong> {complaint.name}
            </div>
            <div>
              <strong>📧 Email:</strong> {complaint.email}
            </div>
            <div>
              <strong>📍 Location:</strong> {complaint.location}
            </div>
            <div>
              <strong>📂 Category:</strong> {complaint.category}
            </div>
            <div>
              <strong>📅 Date:</strong> {new Date(complaint.createdAt).toLocaleDateString()}
            </div>
            <div>
              <strong>⚡ Priority:</strong>
              <span style={{
                display: 'inline-block',
                marginLeft: '8px',
                padding: '2px 10px',
                borderRadius: '12px',
                fontSize: '11px',
                background: getPriorityColor(complaint.priority || 'Medium'),
                color: 'white'
              }}>
                {complaint.priority || 'Medium'}
              </span>
            </div>
            <div>
              <strong>📊 Status:</strong>
              <select
                value={complaint.status}
                onChange={(e) => handleStatusUpdate(e.target.value)}
                disabled={updating}
                style={{
                  marginLeft: '8px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: `1px solid ${getStatusColor(complaint.status)}`,
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* AI Analysis Button */}
          <div style={{ marginBottom: '20px' }}>
            <button
              onClick={handleAIAnalyze}
              disabled={analyzing}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: analyzing ? 'not-allowed' : 'pointer',
                opacity: analyzing ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                justifyContent: 'center'
              }}
            >
              {analyzing ? '🤖 Analyzing...' : '🤖 Run AI Analysis'}
            </button>
          </div>

          {/* AI Analysis Results */}
          {aiAnalysis && (
            <div style={{
              background: '#f3f4f6',
              borderRadius: '12px',
              padding: '20px',
              marginTop: '10px'
            }}>
              <h4 style={{ marginBottom: '15px' }}>🤖 AI Analysis Results</h4>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '15px',
                marginBottom: '15px'
              }}>
                <div style={{
                  background: 'white',
                  padding: '12px',
                  borderRadius: '8px',
                  borderLeft: `4px solid ${getPriorityColor(aiAnalysis.priority)}`
                }}>
                  <strong>🔴 Priority Detection</strong>
                  <p style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    marginTop: '5px',
                    color: getPriorityColor(aiAnalysis.priority)
                  }}>{aiAnalysis.priority}</p>
                </div>
                
                <div style={{
                  background: 'white',
                  padding: '12px',
                  borderRadius: '8px',
                  borderLeft: '4px solid #667eea'
                }}>
                  <strong>🏢 Department Recommendation</strong>
                  <p style={{ marginTop: '5px' }}>{aiAnalysis.department}</p>
                </div>
              </div>
              
              <div style={{
                background: 'white',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '15px'
              }}>
                <strong>📝 Complaint Summary</strong>
                <p style={{ marginTop: '5px', color: '#666' }}>{aiAnalysis.summary}</p>
              </div>
              
              <div style={{
                background: '#e0e7ff',
                padding: '15px',
                borderRadius: '8px'
              }}>
                <strong>💬 Auto-generated Response for User</strong>
                <p style={{ marginTop: '8px', color: '#667eea' }}>{aiAnalysis.autoResponse}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(aiAnalysis.autoResponse)}
                  style={{
                    marginTop: '10px',
                    padding: '5px 12px',
                    background: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  📋 Copy Response
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminComplaintDetail;