import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './CandidatesPage.css';

// A simple debounce utility to prevent API calls on every keystroke
const debounce = (func, delay) => {
  let timeout;
  return function(...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), delay);
  };
};

const CandidatesPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState(''); // State for the search input
  const navigate = useNavigate();

  // The function that fetches candidates. It can now handle search.
  const fetchCandidates = async (query) => {
    setLoading(true);
    setError(null); // Reset error on new fetch
    let url = "http://localhost:8000/api/candidates/";
    if (query) {
      // If there's a search query, use the search endpoint
      url = `http://localhost:8000/api/candidates/search/?q=${query}`;
    }
    
    try {
      const response = await axios.get(url);
      setCandidates(response.data);
    } catch (err) {
      console.error("Failed to fetch candidates:", err);
      setError("Failed to load candidates. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Debounced version of the fetch function to avoid too many API calls
  const debouncedFetch = useCallback(debounce(fetchCandidates, 500), []);

  // Effect to fetch candidates when the component loads or when the search query changes
  useEffect(() => {
    // We call the debounced function. It will wait 500ms after the user stops typing.
    debouncedFetch(searchQuery);
  }, [searchQuery, debouncedFetch]);

  // --- NEW: Handler to navigate to the detailed candidate view ---
  const handleViewDetails = (candidateId) => {
    navigate(`/candidates/${candidateId}`); 
  };

  const handleViewComments = (candidateId) => {
    navigate(`/candidates/${candidateId}/comments`);
  };

  return (
    <div className="candidates-container">
      <h1 className="candidates-title">All Candidates 👥</h1>

      {/* --- NEW: Search Bar --- */}
      <div className="search-bar-container">
        <input
          type="text"
          placeholder="Search by name or skill..."
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="loading">Loading candidates...</div>
      ) : error ? (
        <div className="error">{error}</div>
      ) : candidates.length > 0 ? (
        <ul className="candidates-list">
          {candidates.map(candidate => (
            <li key={candidate.id} className="candidate-item">
              {/* --- UPDATED: This section is now clickable --- */}
              <div 
                className="candidate-info"
                onClick={() => handleViewDetails(candidate.id)}
              >
                <strong>{candidate.name}</strong> ({candidate.email || 'No Email'})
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
        <p className="no-data">No candidates found.</p>
      )}
    </div>
  );
};

export default CandidatesPage;