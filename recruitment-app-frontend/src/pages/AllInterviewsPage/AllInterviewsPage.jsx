import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom'; // Import useLocation
import './AllInterviewsPage.css';

const AllInterviewsPage = () => {
  const location = useLocation(); // Get the location object
  const passedJobApplicationId = location.state?.jobApplicationId; // Get the ID from state

  const [interviews, setInterviews] = useState([]);
  const [jobApplications, setJobApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newInterview, setNewInterview] = useState({
    job_application_id: passedJobApplicationId || '', // Set initial value from state
    interview_type: '',
    scheduled_at: '',
  });

  const INTERVIEWS_API_URL = "http://localhost:8000/api/interviews/";
  const APPLICATIONS_API_URL = "http://localhost:8000/api/job_applications/detailed";

  useEffect(() => {
    fetchInterviewsAndApplications();
  }, []);

  const fetchInterviewsAndApplications = async () => {
    try {
      const [interviewsResponse, applicationsResponse] = await Promise.all([
        axios.get(INTERVIEWS_API_URL),
        axios.get(APPLICATIONS_API_URL)
      ]);
      setInterviews(interviewsResponse.data);
      setJobApplications(applicationsResponse.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setError("Failed to load data. Please check backend connections.");
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewInterview(prev => ({ ...prev, [name]: value }));
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!newInterview.job_application_id || !newInterview.interview_type || !newInterview.scheduled_at) {
      alert("Please fill in all fields.");
      return;
    }

    // Create a Date object from the local time string
    const localDate = new Date(newInterview.scheduled_at);

    // Convert the local date to a UTC ISO string
    const utcDateString = localDate.toISOString();
    
    try {
      await axios.post(INTERVIEWS_API_URL, {
        // Spread the other fields
        ...newInterview,
        // Send the corrected UTC string instead of the local one
        scheduled_at: utcDateString, 
        job_application_id: parseInt(newInterview.job_application_id),
      });
      alert("Interview successfully scheduled!");
      setNewInterview({ job_application_id: '', interview_type: '', scheduled_at: '' });
      fetchInterviewsAndApplications();
    } catch (err) {
      console.error("Failed to schedule interview:", err);
      alert("Failed to schedule interview. An error occurred.");
    }
};

  if (loading) return <div className="loading">Loading interviews...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="interviews-container">
      <h1 className="interviews-title">All Interviews 📅</h1>

      <div className="schedule-interview-section">
        <h2 className="section-title">Schedule New Interview</h2>
        <form onSubmit={handleScheduleInterview} className="interview-form">
          <select 
            name="job_application_id" 
            value={newInterview.job_application_id} 
            onChange={handleInputChange} 
            required
          >
            <option value="">Select a Job Application</option>
            {jobApplications.length > 0 ? (
              jobApplications.map(app => (
                <option key={app.id} value={app.id}>
                  {app.candidate_name} for {app.job_title} (ID: {app.id})
                </option>
              ))
            ) : (
              <option disabled>No applications found</option>
            )}
          </select>
          <input
            type="text"
            name="interview_type"
            value={newInterview.interview_type}
            onChange={handleInputChange}
            placeholder="Interview Type (e.g., Phone Screen)"
            required
          />
          <label htmlFor="scheduled_at">Scheduled At:</label>
          <input
            type="datetime-local"
            name="scheduled_at"
            value={newInterview.scheduled_at}
            onChange={handleInputChange}
            required
          />
          <button type="submit" className="schedule-btn">Schedule Interview</button>
        </form>
      </div>

      <div className="interviews-list-section">
        <h2 className="section-title">All Interviews</h2>
        {interviews.length > 0 ? (
          <ul className="interviews-list">
            {interviews.map(interview => (
              <li key={interview.id} className="interview-item">
                <strong>Type:</strong> {interview.interview_type}
                <br />
                <strong>Scheduled:</strong> {new Date(interview.scheduled_at).toLocaleString()}
                <br />
                <strong>Status:</strong> {interview.status}
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-data">No interviews scheduled yet.</p>
        )}
      </div>
    </div>
  );
};

export default AllInterviewsPage;