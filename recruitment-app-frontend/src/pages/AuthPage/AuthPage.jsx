import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../../services/candidateService';
import './AuthPage.css';

export default function AuthPage() {
  const [isLoginView, setIsLoginView] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'Recruiter',
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (localStorage.getItem('userToken')) navigate('/dashboard');
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      if (isLoginView) {
        await loginUser(formData.email, formData.password);
        navigate('/dashboard');
      } else {
        await registerUser(formData);
        setMessage('Registration successful! Please log in.');
        setIsLoginView(true);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>{isLoginView ? 'Login' : 'Register'}</h1>
        <form onSubmit={handleSubmit}>
          {!isLoginView && (
            <input
              type="text"
              name="full_name"
              placeholder="Full Name"
              value={formData.full_name}
              onChange={handleInputChange}
              required
            />
          )}
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleInputChange}
            required
          />
          {!isLoginView && (
            <select name="role" value={formData.role} onChange={handleInputChange}>
              <option>Recruiter</option>
              <option>Manager</option>
              <option>Admin</option>
            </select>
          )}
          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}
          <button type="submit">{isLoginView ? 'Login' : 'Register'}</button>
        </form>
        <p>
          {isLoginView ? "Don't have an account?" : 'Already have an account?'}
          <span onClick={() => setIsLoginView(!isLoginView)}>
            {isLoginView ? ' Register' : ' Login'}
          </span>
        </p>
      </div>
    </div>
  );
}
