import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// We will create these page components in the next steps
import HomePage from './pages/HomePage';
import CandidateListPage from './pages/CandidateListPage';
import CandidateProfilePage from './pages/CandidateProfilePage';
import UploadPage from './pages/UploadPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/candidates" element={<CandidateListPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/candidate/:candidateId" element={<CandidateProfilePage />} />
      </Routes>
    </Router>
  );
}