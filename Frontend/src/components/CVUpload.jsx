import React, { useState } from 'react';
import axios from 'axios';

const CVUpload = ({ onCVProcessed, userId }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const [extractedSkills, setExtractedSkills] = useState([]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a file first' });
      return;
    }

    if (file.type !== 'application/pdf') {
      setMessage({ type: 'error', text: 'Only PDF files are allowed' });
      return;
    }

    const formData = new FormData();
    formData.append('cv', file);

    setUploading(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/upload/cv', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      
      setExtractedSkills(response.data.extractedSkills);
      setMessage({ type: 'success', text: 'CV uploaded and parsed successfully!' });
      
      if (onCVProcessed) {
        onCVProcessed({
          extractedSkills: response.data.extractedSkills,
          textPreview: response.data.textPreview
        });
      }
      
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{
      background: 'white',
      padding: '20px',
      borderRadius: '12px',
      border: '2px dashed #cbd5e1',
      textAlign: 'center',
      marginBottom: '20px'
    }}>
      <div style={{ marginBottom: '15px' }}>
        <span style={{ fontSize: '48px' }}>📄</span>
        <h4 style={{ marginTop: '10px' }}>Upload Your CV</h4>
        <p style={{ fontSize: '13px', color: '#666' }}>AI will analyze your CV for better job matches</p>
      </div>
      
      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        style={{ marginBottom: '15px' }}
      />
      
      <button
        onClick={handleUpload}
        disabled={uploading || !file}
        style={{
          padding: '10px 24px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: uploading ? 'not-allowed' : 'pointer',
          opacity: uploading ? 0.7 : 1
        }}
      >
        {uploading ? 'Uploading...' : 'Upload CV'}
      </button>
      
      {message && (
        <div style={{
          marginTop: '15px',
          padding: '10px',
          background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: message.type === 'success' ? '#065f46' : '#991b1b',
          borderRadius: '8px',
          fontSize: '13px'
        }}>
          {message.text}
        </div>
      )}
      
      {extractedSkills.length > 0 && (
        <div style={{ marginTop: '15px', textAlign: 'left' }}>
          <strong>Extracted Skills:</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
            {extractedSkills.map((skill, i) => (
              <span key={i} style={{
                background: '#e0e7ff',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                color: '#667eea'
              }}>
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CVUpload;