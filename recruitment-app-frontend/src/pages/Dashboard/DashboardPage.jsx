import React from 'react';
import { Link } from 'react-router-dom';
import './DashboardPage.css';


export default function DashboardPage() {
  return (
    <div className="dashboard-container">
      <h1>Welcome to CloudNeek Dashboard!</h1>
      <div className="dashboard-buttons">
        <Link to="/upload" className="dashboard-btn">Upload Resumes 📂</Link>
        <Link to="/candidates" className="dashboard-btn">Manage Candidates 👥</Link>
        <Link to="/jobs" className="dashboard-btn">Manage Jobs 💼</Link>
      </div>
    </div>
  );
}
