import React, { useState } from 'react';
import axios from 'axios';

const AIJobMatch = ({ jobs, candidateProfile, onMatchComplete }) => {
  const [selectedJob, setSelectedJob] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeMatch = async (jobId) => {
    setLoading(true);
    setMatchResult(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/ai/match/cv', {
        jobId: jobId,
        candidateId: candidateProfile?._id
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      setMatchResult(response.data);
      if (onMatchComplete) onMatchComplete(response.data);
      
    } catch (error) {
      console.error('Match analysis failed:', error);
      setMatchResult({ error: true, message: error.response?.data?.message || 'Analysis failed' });
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div>
      <h3 style={{ marginBottom: '20px' }}>🤖 AI Job Match Analysis</h3>
      
      {/* Job Selection */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {jobs.map(job => (
          <button
            key={job._id}
            onClick={() => {
              setSelectedJob(job);
              analyzeMatch(job._id);
            }}
            style={{
              padding: '10px 20px',
              background: selectedJob?._id === job._id ? '#667eea' : '#f3f4f6',
              color: selectedJob?._id === job._id ? 'white' : '#333',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            {job.title}
          </button>
        ))}
      </div>
      
      {/* Match Result */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div className="spinner"></div>
          <p>AI is analyzing your CV against this job...</p>
        </div>
      )}
      
      {matchResult && !loading && (
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '20px',
          border: `3px solid ${getScoreColor(matchResult.matchScore)}`
        }}>
          {/* Score Circle */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div style={{
              width: '120px',
              height: '120px',
              borderRadius: '60px',
              background: getScoreColor(matchResult.matchScore),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              color: 'white'
            }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold' }}>
                {Math.round(matchResult.matchScore)}%
              </div>
            </div>
            <p style={{ marginTop: '10px', fontWeight: 'bold', fontSize: '18px' }}>
              {matchResult.recommendation}
            </p>
          </div>
          
          {/* AI Summary */}
          <div style={{
            background: '#f3f4f6',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <p style={{ fontSize: '14px', lineHeight: '1.5' }}>{matchResult.summary}</p>
          </div>
          
          {/* Skills Analysis */}
          <div style={{ marginBottom: '15px' }}>
            <strong>✅ Matching Skills:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {matchResult.skillMatch?.matchingSkills?.map((skill, i) => (
                <span key={i} style={{
                  background: '#d1fae5',
                  color: '#065f46',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px'
                }}>{skill}</span>
              ))}
            </div>
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <strong>⚠️ Missing/Recommended Skills:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {matchResult.skillMatch?.missingSkills?.map((skill, i) => (
                <span key={i} style={{
                  background: '#fee2e2',
                  color: '#991b1b',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px'
                }}>{skill}</span>
              ))}
            </div>
          </div>
          
          {/* Experience Assessment */}
          <div style={{ marginBottom: '15px' }}>
            <strong>📊 Experience Assessment:</strong>
            <p style={{ fontSize: '13px', marginTop: '5px' }}>{matchResult.experienceAssessment}</p>
          </div>
          
          {/* Strengths */}
          <div style={{ marginBottom: '15px' }}>
            <strong>💪 Strengths:</strong>
            <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
              {matchResult.strengths?.map((s, i) => <li key={i} style={{ fontSize: '13px' }}>{s}</li>)}
            </ul>
          </div>
          
          {/* Areas for Improvement */}
          <div>
            <strong>📈 Areas for Improvement:</strong>
            <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
              {matchResult.areasForImprovement?.map((a, i) => <li key={i} style={{ fontSize: '13px' }}>{a}</li>)}
            </ul>
          </div>
          
          {!matchResult.aiEnabled && (
            <div style={{
              marginTop: '20px',
              padding: '10px',
              background: '#fef3c7',
              borderRadius: '8px',
              fontSize: '12px',
              textAlign: 'center'
            }}>
              ⚡ Using basic matching. AI analysis requires valid API key.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIJobMatch;