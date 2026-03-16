import React, { useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './UploadContract.css';

const UploadContract = () => {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setFileName(selectedFile ? selectedFile.name : '');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    setFile(droppedFile);
    setFileName(droppedFile ? droppedFile.name : '');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleUpload = async () => {
  if (!file) {
    alert("❌ Please select a file first!");
    return;
  }

  const token = localStorage.getItem("access_token");

  if (!token) {
    alert("❌ Token not found. Please login again.");
    return;
  }

  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://localhost:5000/auth/upload_contract", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});

const rawText = await res.text();
console.log("Raw Response:", rawText);

let data;
try {
  data = JSON.parse(rawText);
} catch (err) {
  data = { error: rawText };
}

if (!res.ok) {
  alert("❌ Upload Failed: " + (data.error || "Unknown error"));
  return;
}

alert("✅ Contract Uploaded Successfully!");
console.log("Upload Response:", data);
Navigate('/contractiqchat');

// Store the LLM summary in localStorage for Dashboard display
if (data.summary_generated) {
  localStorage.setItem("llm_summary", data.summary_generated);
  console.log("LLM Summary stored in localStorage");
}
  } catch (error) {
    console.error("Upload Error:", error);
    alert("❌ Server Error. Check backend logs.");
  }
};

  return (
    <div className="upload-page">
      <Navbar />
      <main className="upload-main">
        <h1>Upload Contract</h1>
        <div className="upload-container">
          <div
            className="upload-area"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <div className="upload-icon">📄</div>
            <p>Drag & drop your contract file here</p>
            <p>or</p>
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
          {fileName && (
            <div className="file-info">
              <p>Selected: {fileName}</p>
              <button className="analyze-btn" onClick={handleUpload}>
                Analyze Contract
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UploadContract;