import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import './CandidatesPage.css';

const CandidatesPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate(); // Initialize useNavigate
  const API_URL = "http://localhost:8000/api/candidates/";

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const response = await axios.get(API_URL);
        setCandidates(response.data);
      } catch (err) {
        console.error("Failed to fetch candidates:", err);
        setError("Failed to load candidates. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, []);

  const handleViewComments = (candidateId) => {
    navigate(`/candidates/${candidateId}/comments`); // Navigate to the comments page
  };

  if (loading) {
    return <div className="loading">Loading candidates...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="candidates-container">
      <h1 className="candidates-title">All Candidates 👥</h1>
      {candidates.length > 0 ? (
        <ul className="candidates-list">
          {candidates.map(candidate => (
            <li key={candidate.id} className="candidate-item">
              <div>
                <strong>ID:</strong> {candidate.id} | <strong>Name:</strong> {candidate.name} | <strong>Email:</strong> {candidate.email}
              </div>
              <button 
                className="comments-btn"
                onClick={() => handleViewComments(candidate.id)}
              >
                View Comments 💬
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-data">No candidates found. Upload resumes to see them here.</p>
      )}
    </div>
  );
};

export default CandidatesPage;