import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './JobsPage.css';

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [newJob, setNewJob] = useState({ title: '', department: '', location: '', status: 'Open', job_description: '' });
  const [editingJob, setEditingJob] = useState(null);
  const [assignment, setAssignment] = useState({ jobId: '', candidateId: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const API_URL = "http://localhost:8000/api/jobs/";
  const CANDIDATES_API_URL = "http://localhost:8000/api/candidates/";

  useEffect(() => {
    fetchJobs();
    fetchCandidates();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await axios.get(API_URL);
      setJobs(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setError("Failed to load jobs. Please check the backend connection.");
      setLoading(false);
    }
  };

  const fetchCandidates = async () => {
    try {
      const response = await axios.get(CANDIDATES_API_URL);
      setCandidates(response.data);
    } catch (err) {
      console.error("Failed to fetch candidates:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (editingJob) {
      setEditingJob(prevJob => ({ ...prevJob, [name]: value }));
    } else {
      setNewJob(prevJob => ({ ...prevJob, [name]: value }));
    }
  };

  const handleAssignmentChange = (e) => {
    const { name, value } = e.target;
    setAssignment(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!newJob.title) {
      alert("Job title is required.");
      return;
    }
    try {
      await axios.post(API_URL, newJob);
      setNewJob({ title: '', department: '', location: '', status: 'Open', job_description: '' });
      fetchJobs();
    } catch (err) {
      console.error("Failed to create job:", err);
      alert("Failed to create job.");
    }
  };

  const handleUpdateJob = async (e) => {
    e.preventDefault();
    if (!editingJob || !editingJob.title) {
      alert("Job title is required.");
      return;
    }
    try {
      await axios.put(`${API_URL}${editingJob.id}`, editingJob);
      alert("Job successfully updated!");
      setEditingJob(null);
      fetchJobs();
    } catch (err) {
      console.error("Failed to update job:", err);
      alert("Failed to update job.");
    }
  };

  const handleEditClick = (job) => {
    setEditingJob({ ...job });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingJob(null);
  };

  const handleAssignCandidate = async (e) => {
    e.preventDefault();
    if (!assignment.jobId || !assignment.candidateId) {
      alert("Please select both a job and a candidate.");
      return;
    }
    try {
      await axios.post(`${API_URL}${assignment.jobId}/candidates/${assignment.candidateId}`);
      alert("Candidate successfully assigned to job!");
      setAssignment({ jobId: '', candidateId: '' });
      fetchJobs();
    } catch (err) {
      console.error("Failed to assign candidate:", err);
      if (err.response && err.response.status === 409) {
        alert(err.response.data.detail);
      } else {
        alert("Failed to assign candidate. An error occurred.");
      }
    }
  };

  const handleRemoveCandidate = async (jobId, candidateId) => {
    if (window.confirm("Are you sure you want to remove this candidate from the job?")) {
      try {
        await axios.delete(`${API_URL}${jobId}/candidates/${candidateId}`);
        alert("Candidate successfully removed from job!");
        fetchJobs();
      } catch (err) {
        console.error("Failed to remove candidate:", err);
        alert("Failed to remove candidate. An error occurred.");
      }
    }
  };
  
  const handleViewInterviews = (jobId, applicationId) => {
    // Navigate to the main interviews page and pass the ID as state
    navigate('/interviews', { state: { jobApplicationId: applicationId } });
  };

  if (loading) {
    return <div className="loading">Loading jobs...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="jobs-container">
      <div className="jobs-header">
        <h1 className="jobs-title">Manage Jobs 💼</h1>
      </div>

      <div className="job-form-section">
        <h2 className="section-title">{editingJob ? 'Update Job' : 'Create a New Job'}</h2>
        <form onSubmit={editingJob ? handleUpdateJob : handleCreateJob} className="job-form">
          <input type="text" name="title" placeholder="Job Title" value={editingJob ? editingJob.title : newJob.title} onChange={handleInputChange} required />
          <input type="text" name="department" placeholder="Department" value={editingJob ? editingJob.department : newJob.department} onChange={handleInputChange} />
          <input type="text" name="location" placeholder="Location" value={editingJob ? editingJob.location : newJob.location} onChange={handleInputChange} />
          <textarea name="job_description" placeholder="Job Description" value={editingJob ? editingJob.job_description : newJob.job_description} onChange={handleInputChange}></textarea>
          <select name="status" value={editingJob ? editingJob.status : newJob.status} onChange={handleInputChange}>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
            <option value="On Hold">On Hold</option>
          </select>
          <button type="submit" className="form-submit-btn">
            {editingJob ? 'Update Job' : 'Create Job'}
          </button>
          {editingJob && (
            <button type="button" onClick={handleCancelEdit} className="form-cancel-btn">
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="jobs-list-section">
        <h2 className="section-title">Current Jobs</h2>
        {jobs.length > 0 ? (
          <ul className="jobs-list">
            {jobs.map(job => (
              <JobItem
                key={job.id}
                job={job}
                API_URL={API_URL}
                onEditClick={handleEditClick}
                onRemoveCandidate={handleRemoveCandidate}
                onViewInterviews={handleViewInterviews}
              />
            ))}
          </ul>
        ) : (
          <p className="no-data">No jobs found. Create a new job using the form above.</p>
        )}
      </div>

      <div className="assign-candidate-section">
        <h2 className="section-title">Assign Candidate to a Job</h2>
        <form onSubmit={handleAssignCandidate} className="assign-candidate-form">
          <select
            name="jobId"
            value={assignment.jobId}
            onChange={handleAssignmentChange}
            required
          >
            <option value="">Select a Job</option>
            {jobs.map(job => (
              <option key={job.id} value={job.id}>
                {job.title} (ID: {job.id})
              </option>
            ))}
          </select>

          <select
            name="candidateId"
            value={assignment.candidateId}
            onChange={handleAssignmentChange}
            required
          >
            <option value="">Select a Candidate</option>
            {candidates.map(candidate => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name} (ID: {candidate.id})
              </option>
            ))}
          </select>
          <button type="submit" className="assign-btn">Assign Candidate</button>
        </form>
      </div>
    </div>
  );
};

// Update JobItem component to handle interview button
const JobItem = ({ job, API_URL, onEditClick, onRemoveCandidate, onViewInterviews }) => {
  const [assignedCandidates, setAssignedCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(true);

  useEffect(() => {
    const fetchAssignedCandidates = async () => {
      try {
        const response = await axios.get(`${API_URL}${job.id}/candidates/`);
        setAssignedCandidates(response.data);
      } catch (err) {
        console.error(`Failed to fetch candidates for job ${job.id}:`, err);
      } finally {
        setLoadingCandidates(false);
      }
    };
    fetchAssignedCandidates();
  }, [job.id, API_URL]);

  return (
    <li className="job-item">
      <div>
        <strong>ID:</strong> {job.id} | <strong>Title:</strong> {job.title} | <strong>Status:</strong> {job.status}
        <button onClick={() => onEditClick(job)} className="edit-btn">Edit ✏️</button>
      </div>
      <div className="assigned-candidates-section">
        <strong className="assigned-heading">Assigned Candidates:</strong>
        {loadingCandidates ? (
          <p className="loading-small">Loading...</p>
        ) : assignedCandidates.length > 0 ? (
          <ul className="assigned-list">
            {assignedCandidates.map(candidate => (
              <li key={candidate.id}>
                <span>👤 {candidate.name} (ID: {candidate.id})</span>
                <div className="candidate-actions">
                  {candidate.job_application_id && (
                    <button
                      onClick={() => onViewInterviews(job.id, candidate.job_application_id)}
                      className="interview-btn"
                    >
                      Interviews 📅
                    </button>
                  )}
                  <button
                    onClick={() => onRemoveCandidate(job.id, candidate.id)}
                    className="remove-btn"
                  >
                    Remove ❌
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-assignments">No candidates assigned yet.</p>
        )}
      </div>
    </li>
  );
};

export default JobsPage;