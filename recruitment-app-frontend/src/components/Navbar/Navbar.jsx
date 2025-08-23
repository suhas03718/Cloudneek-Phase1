import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('userToken'));

  useEffect(() => {
    const handleStorageChange = () => {
      setIsLoggedIn(!!localStorage.getItem('userToken'));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    setIsLoggedIn(false);
    navigate('/login');
  };

  const navLinks = [
    { path: '/upload', label: 'Upload Resumes' },
    { path: '/candidates', label: 'Manage Candidates ' },
    { path: '/jobs', label: 'Manage Jobs ' },
    { path: '/tags', label: 'Tags ' },
    { path: '/interviews', label: 'Interviews' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/dashboard">CloudNeek Recruitment</Link>
      </div>
      <ul className="navbar-links">
        {isLoggedIn ? (
          <>
            {navLinks.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={location.pathname === link.path ? 'active' : ''}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </li>
          </>
        ) : (
          <li>
            <Link to="/login">Login</Link>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
