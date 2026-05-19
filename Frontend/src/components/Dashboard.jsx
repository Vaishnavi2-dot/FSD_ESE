import React, { useState } from 'react';
import ComplaintForm from './ComplaintForm';
import ComplaintList from './ComplaintList';
import AdminComplaintList from './AdminComplaintList';

const Dashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState('register');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const isAdmin = user?.role === 'admin';

  const handleComplaintAdded = () => {
    setRefreshTrigger(prev => prev + 1);
    if (!isAdmin) {
      setActiveTab('myComplaints');
    }
  };

  // Admin tabs - NO "Register Complaint" tab
  const adminTabs = ['allComplaints'];
  const citizenTabs = ['register', 'myComplaints'];

  const tabs = isAdmin ? adminTabs : citizenTabs;

  const tabLabels = {
    register: '📝 Register Complaint',
    allComplaints: '📋 All Complaints (Admin)',
    myComplaints: '👤 My Complaints'
  };

  return (
    <div className="container">
      {/* Role Banner */}
      <div style={{
        background: isAdmin ? '#e0e7ff' : '#d1fae5',
        padding: '12px 20px',
        borderRadius: '8px',
        marginBottom: '20px',
        textAlign: 'center',
        fontWeight: '500'
      }}>
        {isAdmin 
          ? '👨‍💼 Admin Dashboard - Manage complaints, use AI analysis on each complaint'
          : '👤 Citizen Dashboard - Register and track your complaints'}
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '30px',
        flexWrap: 'wrap',
        background: 'white',
        padding: '15px',
        borderRadius: '12px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px',
              background: activeTab === tab ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f3f4f6',
              color: activeTab === tab ? 'white' : '#333',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: activeTab === tab ? '600' : '400'
            }}
          >
            {tabLabels[tab]}
          </button>
        ))}
      </div>

      {/* Citizen: Register Complaint */}
      {activeTab === 'register' && !isAdmin && (
        <ComplaintForm onComplaintAdded={handleComplaintAdded} />
      )}

      {/* Citizen: My Complaints */}
      {activeTab === 'myComplaints' && !isAdmin && (
        <ComplaintList user={user} showAll={false} />
      )}

      {/* Admin: All Complaints with AI Analysis */}
      {activeTab === 'allComplaints' && isAdmin && (
        <AdminComplaintList refreshTrigger={refreshTrigger} />
      )}
    </div>
  );
};

export default Dashboard;