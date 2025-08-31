import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../../services/candidateService';
import { FaEnvelope, FaLock, FaUser, FaBriefcase, FaBuilding } from 'react-icons/fa';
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

    useEffect(() => {
        if (localStorage.getItem('userToken')) navigate('/dashboard');
    }, [navigate]);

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
                // Clear form fields except email/password for convenience
                setFormData(prev => ({ ...prev, full_name: '', role: 'Recruiter' }));
            }
        } catch (err) {
            setError(err.message || 'An unexpected error occurred.');
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-branding">
                <div className="branding-content">
                    <FaBuilding className="branding-icon" />
                    <h1>CloudNeek Recruitment</h1>
                    <p>Streamlining talent acquisition from source to hire.</p>
                </div>
            </div>

            <div className="auth-form-container">
                <div className="auth-card">
                    <h1>{isLoginView ? 'Welcome Back!' : 'Create an Account'}</h1>
                    <p className="auth-subtitle">
                        {isLoginView ? 'Log in to continue.' : 'Get started with your new account.'}
                    </p>
                    
                    <form onSubmit={handleSubmit}>
                        {!isLoginView && (
                            <div className="input-group">
                                <FaUser className="input-icon" />
                                <input type="text" name="full_name" placeholder="Full Name" value={formData.full_name} onChange={handleInputChange} required />
                            </div>
                        )}
                        
                        <div className="input-group">
                            <FaEnvelope className="input-icon" />
                            <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleInputChange} required />
                        </div>
                        
                        <div className="input-group">
                            <FaLock className="input-icon" />
                            <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleInputChange} required />
                        </div>
                        
                        {!isLoginView && (
                             <div className="input-group">
                                <FaBriefcase className="input-icon" />
                                <select name="role" value={formData.role} onChange={handleInputChange}>
                                    <option>Recruiter</option>
                                    <option>Manager</option>
                                    <option>Admin</option>
                                </select>
                            </div>
                        )}
                        
                        {error && <p className="error-message">{error}</p>}
                        {message && <p className="success-message">{message}</p>}
                        
                        <button type="submit" className="auth-btn">{isLoginView ? 'Login' : 'Register'}</button>
                    </form>
                    
                    <p className="toggle-text">
                        {isLoginView ? "Don't have an account?" : 'Already have an account?'}
                        <span onClick={() => { setIsLoginView(!isLoginView); setError(''); setMessage(''); }}>
                            {isLoginView ? ' Register' : ' Login'}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}
