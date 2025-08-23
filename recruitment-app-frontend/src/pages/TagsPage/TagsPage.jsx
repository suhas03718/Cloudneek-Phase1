// in src/pages/TagsPage/TagsPage.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './TagsPage.css';

const TagsPage = () => {
  const [tags, setTags] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [newTagName, setNewTagName] = useState('');
  const [assignment, setAssignment] = useState({ candidateId: '', tagId: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const TAGS_API_URL = "http://localhost:8000/api/tags/";
  const TAGS_DETAILED_API_URL = "http://localhost:8000/api/tags/detailed";
  const CANDIDATES_API_URL = "http://localhost:8000/api/candidates/";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tagsRes, candidatesRes] = await Promise.all([
        axios.get(TAGS_DETAILED_API_URL), // Use the new detailed endpoint
        axios.get(CANDIDATES_API_URL),
      ]);
      setTags(tagsRes.data);
      setCandidates(candidatesRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setError("Failed to load data. Please check backend connection.");
      setLoading(false);
    }
  };

  const handleCreateTag = async (e) => {
    e.preventDefault();
    if (!newTagName.trim()) return;

    try {
      await axios.post(TAGS_API_URL, { name: newTagName });
      setNewTagName('');
      fetchData(); // Refresh the data after creating
    } catch (err) {
      console.error("Failed to create tag:", err);
      alert(err.response?.data?.detail || "Failed to create tag.");
    }
  };

  const handleAssignmentChange = (e) => {
    const { name, value } = e.target;
    setAssignment(prev => ({ ...prev, [name]: value }));
  };

  const handleAssignTag = async (e) => {
    e.preventDefault();
    if (!assignment.candidateId || !assignment.tagId) {
      alert("Please select both a candidate and a tag.");
      return;
    }
    
    try {
      await axios.post(`http://localhost:8000/api/candidates/${assignment.candidateId}/tags/${assignment.tagId}`);
      alert("Tag assigned successfully!");
      setAssignment({ candidateId: '', tagId: '' });
      fetchData(); // Refresh the data to show the new assignment
    } catch (err) {
      console.error("Failed to assign tag:", err);
      alert(err.response?.data?.detail || "Failed to assign tag.");
    }
  };

  if (loading) return <div className="loading">Loading data...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="tags-container">
      <h1 className="tags-title">Manage Tags 🏷️</h1>

      <div className="create-tag-section">
        <h2 className="section-title">Create New Tag</h2>
        <form onSubmit={handleCreateTag} className="tag-form">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="Enter new tag name"
            required
          />
          <button type="submit" className="create-btn">Create Tag</button>
        </form>
      </div>

      <div className="assign-tag-section">
        <h2 className="section-title">Assign Tag to Candidate</h2>
        <form onSubmit={handleAssignTag} className="tag-form">
          <select
            name="candidateId"
            value={assignment.candidateId}
            onChange={handleAssignmentChange}
            required
          >
            <option value="">Select a Candidate</option>
            {candidates.map(candidate => (
              <option key={candidate.id} value={candidate.id}>{candidate.name} (ID: {candidate.id})</option>
            ))}
          </select>
          <select
            name="tagId"
            value={assignment.tagId}
            onChange={handleAssignmentChange}
            required
          >
            <option value="">Select a Tag</option>
            {tags.map(tag => (
              <option key={tag.id} value={tag.id}>{tag.name}</option>
            ))}
          </select>
          <button type="submit" className="assign-btn">Assign Tag</button>
        </form>
      </div>

      <div className="tags-list-section">
        <h2 className="section-title">All Existing Tags</h2>
        {tags.length > 0 ? (
          <ul className="tags-list">
            {tags.map(tag => (
              <li key={tag.id} className="tag-item">
                <div className="tag-info">
                  <span className="tag-name">{tag.name}</span>
                  <small className="tag-id">ID: {tag.id}</small>
                </div>
                {tag.candidates.length > 0 && (
                  <div className="assigned-candidates">
                    <span className="assigned-label">Assigned to:</span>
                    <ul className="assigned-candidates-list">
                      {tag.candidates.map(candidate => (
                        <li key={candidate.id} className="assigned-candidate-item">
                          👤 {candidate.name} (ID: {candidate.id})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-data">No tags created yet.</p>
        )}
      </div>
    </div>
  );
};

export default TagsPage;