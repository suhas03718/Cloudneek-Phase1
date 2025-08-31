import React from 'react';
import { FaBullseye, FaStream, FaCogs, FaUsersCog } from 'react-icons/fa';
import './DashboardPage.css';

const DashboardPage = () => {
    const features = [
        {
            icon: <FaBullseye />,
            title: "End-to-End Tracking",
            description: "Manage the entire candidate lifecycle, from initial sourcing to final evaluation, all in one place."
        },
        {
            icon: <FaStream />,
            title: "Simplified Management",
            description: "Easily create, manage, and track job requisitions to streamline your hiring workflow."
        },
        {
            icon: <FaCogs />,
            title: "Advanced Sourcing",
            description: "Enhance your talent sourcing with powerful manual and bulk resume upload capabilities."
        },
        {
            icon: <FaUsersCog />,
            title: "Seamless Collaboration",
            description: "Enable effective collaboration between recruiters and hiring managers with shared notes and feedback."
        }
    ];

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>Welcome to the CloudNeek Recruitment Hub</h1>
                <p>Your all-in-one solution for candidate discovery, application tracking, and team collaboration.</p>
            </header>

            <section className="features-grid">
                {features.map((feature, index) => (
                    <div key={index} className="feature-card" style={{ animationDelay: `${index * 0.1}s` }}>
                        <div className="feature-icon">{feature.icon}</div>
                        <h3>{feature.title}</h3>
                        <p>{feature.description}</p>
                    </div>
                ))}
            </section>
        </div>
    );
};

export default DashboardPage;