import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom'; // This hook reads the ID from the URL
import axios from 'axios';
import './CandidateDetailPage.css';

const CandidateDetailPage = () => {
  // useParams gets the {candidateId} part from the URL path "/candidates/:candidateId"
  const { candidateId } = useParams();
  
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // This effect runs when the component loads to fetch the specific candidate's data
  useEffect(() => {
    const fetchCandidateDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/api/candidates/${candidateId}`);
        setCandidate(response.data);
      } catch (err) {
        console.error("Failed to fetch candidate details:", err);
        setError("Could not find candidate details.");
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateDetails();
  }, [candidateId]); // Re-run the effect if the candidateId in the URL changes

  if (loading) return <div className="loading">Loading details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!candidate) return <div className="no-data">Candidate not found.</div>;

  return (
    <div className="candidate-detail-container">
      <h1 className="candidate-name">{candidate.name}</h1>
      <div className="contact-info">
        <p><strong>Email:</strong> {candidate.email || 'N/A'}</p>
        <p><strong>Phone:</strong> {candidate.phone || 'N/A'}</p>
        <p><strong>LinkedIn:</strong> {candidate.linkedin ? <a href={candidate.linkedin} target="_blank" rel="noopener noreferrer">{candidate.linkedin}</a> : 'N/A'}</p>
      </div>
      
      <div className="detail-section">
        <h2>Summary</h2>
        <p>{candidate.summary || 'No summary available.'}</p>
      </div>

      <div className="detail-section">
        <h2>Skills</h2>
        {candidate.skills && candidate.skills.length > 0 ? (
          <div className="skills-list">
            {candidate.skills.map((skill, index) => (
              <span key={index} className="skill-tag">{skill}</span>
            ))}
          </div>
        ) : <p>No skills listed.</p>}
      </div>

       {/* You can add similar sections for Employment History and Education here */}

    </div>
  );
};

export default CandidateDetailPage;