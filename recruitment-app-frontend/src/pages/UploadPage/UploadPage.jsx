import React, { useState } from 'react';
import axios from 'axios';
import './UploadPage.css';

const UploadPage = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState([]);
  const API_URL = "http://localhost:8000/api/candidates/bulk-upload"; // Update with your API URL

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
    setResults([]); // Clear previous results
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      alert("Please select files to upload.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    files.forEach(file => {
      formData.append('resumes', file);
    });

    try {
      const response = await axios.post(API_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResults(response.data.results);
    } catch (error) {
      console.error("Upload failed:", error);
      setResults([{ filename: "N/A", status: "Failed", details: "Server error or connection issue." }]);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container">
      <h1 className="upload-title">Bulk Resume Upload 📁</h1>
      <p className="upload-description">Select multiple resumes (.pdf, .docx) to upload and parse.</p>
      
      <div className="upload-box">
        <input 
          type="file" 
          multiple 
          onChange={handleFileChange} 
          disabled={uploading}
          className="file-input"
          accept=".pdf,.docx"
        />
        <button 
          onClick={handleUpload} 
          disabled={uploading || files.length === 0}
          className="upload-btn"
        >
          {uploading ? 'Uploading...' : 'Upload Resumes'}
        </button>
      </div>

      {files.length > 0 && (
        <div className="file-list">
          <h3>Selected Files:</h3>
          <ul>
            {files.map((file, index) => (
              <li key={index}>📄 {file.name}</li>
            ))}
          </ul>
        </div>
      )}

      {results.length > 0 && (
        <div className="results-container">
          <h3>Upload Results:</h3>
          <ul className="results-list">
            {results.map((result, index) => (
              <li key={index} className={`result-item ${result.status.toLowerCase()}`}>
                <strong>{result.filename}</strong>: {result.status}
                <br />
                <small>{result.details}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default UploadPage;