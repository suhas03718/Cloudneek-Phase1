import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

// Pages
import AuthPage from './pages/AuthPage/AuthPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import UploadPage from './pages/UploadPage/UploadPage';
import CandidatesPage from './pages/CandidatesPage/CandidatesPage';
import CandidateDetailPage from './pages/CandidateDetailPage/CandidateDetailPage'; 
import JobsPage from './pages/JobsPage/JobsPage';
import CommentsPage from './pages/CommentsPage/CommentsPage';
import AllInterviewsPage from './pages/AllInterviewsPage/AllInterviewsPage';
import TagsPage from './pages/TagsPage/TagsPage';

import './App.css';

function App() {
  return (
    <Router>
      <Navbar />
      <div className="app-container">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<AuthPage />} />
          <Route path="/login" element={<AuthPage />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/candidates" element={<CandidatesPage />} />
             <Route path="/candidates/:candidateId" element={<CandidateDetailPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/candidates/:id/comments" element={<CommentsPage />} />
            <Route path="/interviews" element={<AllInterviewsPage />} />
            <Route path="/tags" element={<TagsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<h2 style={{ textAlign: 'center', marginTop: '2rem' }}>Page Not Found</h2>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
