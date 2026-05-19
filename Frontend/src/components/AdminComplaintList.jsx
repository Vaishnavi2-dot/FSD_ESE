import React, { useState, useEffect } from 'react';
import { getAllComplaints, updateComplaintStatus, deleteComplaint, searchByLocation, analyzeComplaint } from '../services/api';

const AdminComplaintList = ({ refreshTrigger }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState('');
  const [message, setMessage] = useState(null);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [aiResults, setAiResults] = useState({});

  useEffect(() => {
    fetchComplaints();
  }, [refreshTrigger]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await getAllComplaints();
      setComplaints(response.data.complaints || []);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch complaints' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchByLocation = async () => {
    if (!searchLocation) {
      fetchComplaints();
      return;
    }
    setLoading(true);
    try {
      const response = await searchByLocation(searchLocation);
      setComplaints(response.data.complaints || []);
      setMessage({ type: 'success', text: `Found ${response.data.complaints?.length || 0} complaints` });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Search failed' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleAIAnalyze = async (complaint) => {
    setAnalyzingId(complaint._id);
    try {
      const response = await analyzeComplaint({
        title: complaint.title,
        description: complaint.description,
        category: complaint.category
      });
      
      let analysisData = response.data.analysis || response.data;
      
      setAiResults(prev => ({
        ...prev,
        [complaint._id]: analysisData
      }));
      
      setMessage({ type: 'success', text: 'AI Analysis complete!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'AI Analysis failed' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await updateComplaintStatus(id, newStatus);
      setMessage({ type: 'success', text: 'Status updated!' });
      setTimeout(() => setMessage(null), 3000);
      fetchComplaints();
    } catch (error) {
      setMessage({ type: 'error', text: 'Update failed' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await deleteComplaint(id);
        setMessage({ type: 'success', text: 'Complaint deleted!' });
        setTimeout(() => setMessage(null), 3000);
        fetchComplaints();
      } catch (error) {
        setMessage({ type: 'error', text: 'Delete failed' });
        setTimeout(() => setMessage(null), 3000);
      }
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

  const getPriorityColor = (priority) => {
    if (!priority) return '#6b7280';
    switch(priority) {
      case 'Urgent': return '#ef4444';
      case 'High': return '#f59e0b';
      case 'Medium': return '#3b82f6';
      default: return '#10b981';
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '15px',
      overflow: 'hidden',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      <div style={{
        padding: '20px',
        background: '#f9fafb',
        borderBottom: '1px solid #e5e7eb',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <h3 style={{ margin: 0 }}>📋 All Complaints (Admin)</h3>
        
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search by location..."
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '6px', width: '180px' }}
          />
          <button 
            onClick={handleSearchByLocation} 
            style={{ 
              padding: '8px 16px', 
              background: '#667eea', 
              color: 'white', 
              border: 'none', 
              borderRadius: '6px', 
              cursor: 'pointer'
            }}
          >
            🔍 Search
          </button>
          <button 
            onClick={fetchComplaints} 
            style={{ 
              padding: '8px 16px', 
              background: '#3b82f6', 
              color: 'white', 
              border: 'none', 
              borderRadius: '6px', 
              cursor: 'pointer'
            }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {message && (
        <div style={{
          margin: '15px 20px',
          padding: '12px',
          borderRadius: '8px',
          background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: message.type === 'success' ? '#065f46' : '#991b1b'
        }}>
          {message.text}
        </div>
      )}
      
      {complaints.length === 0 ? (
        <div style={{ padding: '60px', textAlign: 'center', color: '#999' }}>
          <span style={{ fontSize: '48px' }}>📭</span>
          <p style={{ marginTop: '10px' }}>No complaints found</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f9fafb' }}>
              <tr>
                <th style={{ padding: '15px', textAlign: 'left', fontSize: '13px' }}>ID</th>
                <th style={{ padding: '15px', textAlign: 'left', fontSize: '13px' }}>Title</th>
                <th style={{ padding: '15px', textAlign: 'left', fontSize: '13px' }}>Category</th>
                <th style={{ padding: '15px', textAlign: 'left', fontSize: '13px' }}>Location</th>
                <th style={{ padding: '15px', textAlign: 'center', fontSize: '13px' }}>Priority</th>
                <th style={{ padding: '15px', textAlign: 'center', fontSize: '13px' }}>Status</th>
                <th style={{ padding: '15px', textAlign: 'center', fontSize: '13px' }}>AI Summary</th>
                <th style={{ padding: '15px', textAlign: 'center', fontSize: '13px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint, index) => {
                const aiData = aiResults[complaint._id];
                return (
                  <tr key={complaint._id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '15px', fontSize: '12px', color: '#666' }}>#{index + 1}</td>
                    <td style={{ padding: '15px', fontSize: '14px', fontWeight: '500' }}>{complaint.title}</td>
                    <td style={{ padding: '15px', fontSize: '13px' }}>
                      <span style={{
                        background: '#e0e7ff',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        color: '#667eea'
                      }}>
                        {complaint.category}
                      </span>
                    </td>
                    <td style={{ padding: '15px', fontSize: '13px', color: '#666' }}>{complaint.location}</td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      {aiData ? (
                        <span style={{
                          background: getPriorityColor(aiData.priority),
                          color: 'white',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          fontWeight: 'bold'
                        }}>
                          {aiData.priority || 'Medium'}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAIAnalyze(complaint)}
                          disabled={analyzingId === complaint._id}
                          style={{
                            padding: '4px 10px',
                            background: analyzingId === complaint._id ? '#9ca3af' : '#8b5cf6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                        >
                          {analyzingId === complaint._id ? '...' : '🤖 Analyze'}
                        </button>
                      )}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <select
                        value={complaint.status}
                        onChange={(e) => handleStatusUpdate(complaint._id, e.target.value)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '20px',
                          border: `2px solid ${getStatusColor(complaint.status)}`,
                          background: 'white',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td style={{ padding: '15px', fontSize: '12px', maxWidth: '200px' }}>
                      {aiData ? (
                        <div>
                          <span style={{ color: '#666' }}>{aiData.summary}</span>
                          <details style={{ marginTop: '5px' }}>
                            <summary style={{ fontSize: '11px', color: '#667eea', cursor: 'pointer' }}>
                              📋 View Details
                            </summary>
                            <div style={{ marginTop: '8px', padding: '8px', background: '#f3f4f6', borderRadius: '6px' }}>
                              <p><strong>Department:</strong> {aiData.department}</p>
                              <p><strong>Auto-response:</strong> {aiData.autoResponse}</p>
                            </div>
                          </details>
                        </div>
                      ) : (
                        <span style={{ color: '#999', fontSize: '11px' }}>Click Analyze</span>
                      )}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleDelete(complaint._id)}
                        style={{
                          background: '#fee2e2',
                          color: '#ef4444',
                          border: 'none',
                          padding: '5px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      
      <div style={{
        padding: '15px 20px',
        background: '#f9fafb',
        borderTop: '1px solid #e5e7eb',
        fontSize: '13px',
        color: '#666'
      }}>
        📊 Total Complaints: {complaints.length}
      </div>
    </div>
  );
};

export default AdminComplaintList;