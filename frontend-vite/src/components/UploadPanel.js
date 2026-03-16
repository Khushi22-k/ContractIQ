import React, { useState } from 'react';
import axios from 'axios';
import './UploadPanel.css';

function UploadPanel() {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await axios.post('http://localhost:5000/upload', formData);
      setResults(response.data);
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  return (
    <div className="upload-panel">
      <div className="upload-card">
        <div className="upload-area">
          <div className="upload-icon">📄</div>
          <div className="upload-text">Drag & drop your contract here</div>
          <div className="upload-formats">Supported: PDF, DOCX, TXT</div>
          <input type="file" onChange={handleFileChange} style={{ marginTop: '10px' }} />
        </div>
        <button className="btn-analyze" onClick={handleUpload}>Analyze Contract</button>
        {results && (
          <div style={{ marginTop: '20px' }}>
            <h3>Results</h3>
            <p><strong>Summary:</strong> {results.summary}</p>
            <p><strong>Clauses:</strong> {results.clauses}</p>
            <p><strong>Risks:</strong> {results.risks}</p>
            <p><strong>Company Info:</strong> {results.company_info}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadPanel;
