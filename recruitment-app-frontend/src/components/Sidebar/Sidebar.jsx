import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';
import { 
    FaBars, FaTimes, FaTachometerAlt, FaFileUpload, FaUsers, 
    FaBriefcase, FaTags, FaCalendarAlt, FaSignOutAlt, FaUserCircle 
} from 'react-icons/fa';

const Sidebar = () => {
    const [isOpen, setIsOpen] = useState(true);
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('userToken');
        navigate('/login');
    };

    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    const navLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
        { path: '/upload', label: 'Upload Resumes', icon: <FaFileUpload /> },
        { path: '/candidates', label: 'Candidates', icon: <FaUsers /> },
        { path: '/jobs', label: 'Jobs', icon: <FaBriefcase /> },
        { path: '/tags', label: 'Tags', icon: <FaTags /> },
        { path: '/interviews', label: 'Interviews', icon: <FaCalendarAlt /> },
    ];

    return (
        <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
            <div className="sidebar-header">
                <h1 className="sidebar-logo">{isOpen ? 'CloudNeek' : 'CN'}</h1>
                <button onClick={toggleSidebar} className="toggle-btn">
                    {isOpen ? <FaTimes /> : <FaBars />}
                </button>
            </div>

            <nav className="sidebar-nav">
                {navLinks.map((link) => (
                    <NavLink to={link.path} key={link.path} className="nav-link">
                        <span className="nav-icon">{link.icon}</span>
                        <span className="nav-label">{link.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="nav-link profile">
                    <span className="nav-icon"><FaUserCircle /></span>
                    <span className="nav-label">My Profile</span>
                </div>
                <button onClick={handleLogout} className="nav-link logout-btn">
                    <span className="nav-icon"><FaSignOutAlt /></span>
                    <span className="nav-label">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;