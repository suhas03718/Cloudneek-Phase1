import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar'; // Import the new Sidebar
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

// A new component to manage the main layout with the sidebar
const AppLayout = () => {
    const location = useLocation();
    const noSidebarRoutes = ['/login', '/'];
    const showSidebar = !noSidebarRoutes.includes(location.pathname);

    return (
        <div style={{ display: 'flex' }}>
            {showSidebar && <Sidebar />}

            {/* Conditionally apply the className here */}
            <main className={showSidebar ? "main-content" : "main-content-full"}>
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
            </main>
        </div>
    );
};


function App() {
    return (
        <Router>
            {/* The AppLayout component now controls the structure */}
            <AppLayout />
        </Router>
    );
}

export default App;
