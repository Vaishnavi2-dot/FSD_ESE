import React, { useState, useEffect } from 'react';
import { getAllComplaints, getMyComplaints, updateComplaintStatus, deleteComplaint, searchByLocation } from '../services/api';

const ComplaintList = ({ user }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState('');
  const [showMyOnly, setShowMyOnly] = useState(false);
  const [message, setMessage] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    fetchComplaints();
  }, [showMyOnly]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      let response;
      if (showMyOnly && !isAdmin) {
        response = await getMyComplaints();
      } else {
        response = await getAllComplaints();
      }
      setComplaints(response.data.complaints);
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
      setComplaints(response.data.complaints);
      setMessage({ type: 'success', text: `Found ${response.data.complaints.length} complaints` });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Search failed' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await updateComplaintStatus(id, newStatus);
      setMessage({ type: 'success', text: 'Status updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
      fetchComplaints();
    } catch (error) {
      setMessage({ type: 'error', text: 'Update failed' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await deleteComplaint(id);
        setMessage({ type: 'success', text: 'Complaint deleted successfully!' });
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
    switch(priority) {
      case 'Urgent': return '#ef4444';
      case 'High': return '#f59e0b';
      case 'Medium': return '#3b82f6';
      default: return '#10b981';
    }
  };

  const statusOptions = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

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
        <h3 style={{ margin: 0 }}>📋 Complaints</h3>
        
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
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            🔍 Search
          </button>
          {!isAdmin && (
            <button 
              onClick={() => setShowMyOnly(!showMyOnly)} 
              style={{ 
                padding: '8px 16px', 
                background: showMyOnly ? '#10b981' : '#6b7280', 
                color: 'white', 
                border: 'none', 
                borderRadius: '6px', 
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              {showMyOnly ? '📋 Show All' : '👤 My Complaints'}
            </button>
          )}
          <button 
            onClick={fetchComplaints} 
            style={{ 
              padding: '8px 16px', 
              background: '#3b82f6', 
              color: 'white', 
              border: 'none', 
              borderRadius: '6px', 
              cursor: 'pointer',
              fontWeight: '500'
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
          color: message.type === 'success' ? '#065f46' : '#991b1b',
          border: `1px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`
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
                <th style={{ padding: '15px', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>ID</th>
                <th style={{ padding: '15px', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>Title</th>
                <th style={{ padding: '15px', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>Category</th>
                <th style={{ padding: '15px', textAlign: 'left', fontSize: '13px', fontWeight: '600' }}>Location</th>
                <th style={{ padding: '15px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Priority</th>
                <th style={{ padding: '15px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '15px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Date</th>
                <th style={{ padding: '15px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint, index) => (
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
                    <span style={{
                      background: getPriorityColor(complaint.priority || 'Medium'),
                      color: 'white',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: '500'
                    }}>
                      {complaint.priority || 'Medium'}
                    </span>
                  </td>
                  <td style={{ padding: '15px', textAlign: 'center' }}>
                    {isAdmin ? (
                      <select
                        value={complaint.status}
                        onChange={(e) => handleStatusUpdate(complaint._id, e.target.value)}
                        disabled={updatingId === complaint._id}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '20px',
                          border: `2px solid ${getStatusColor(complaint.status)}`,
                          background: 'white',
                          fontSize: '12px',
                          fontWeight: '500',
                          color: getStatusColor(complaint.status),
                          cursor: 'pointer'
                        }}
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    ) : (
                      <span style={{
                        background: getStatusColor(complaint.status),
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: '500'
                      }}>
                        {complaint.status}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '15px', textAlign: 'center', fontSize: '12px', color: '#666' }}>
                    {new Date(complaint.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '15px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(complaint._id)}
                          style={{
                            background: '#fee2e2',
                            color: '#ef4444',
                            border: 'none',
                            padding: '5px 12px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          🗑️ Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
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

export default ComplaintList;