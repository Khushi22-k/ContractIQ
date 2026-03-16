import React, { useState } from 'react';
import './UploadCard.css';

const UploadCard = () => {
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    setSelectedFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    setSelectedFile(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  return (
    <div className="upload-card">
      <div
        className="upload-area"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="upload-icon">📄</div>
        <p className="upload-text">
          Drag & drop your contract file here or click to browse
        </p>
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          id="file-input"
        />
        <label htmlFor="file-input" className="upload-btn">
          Choose File
        </label>
      </div>
      {selectedFile && (
        <p className="file-name">Selected: {selectedFile.name}</p>
      )}
      <button className="analyze-btn" disabled={!selectedFile}>
        Analyze Contract
      </button>
    </div>
  );
};

export default UploadCard;
