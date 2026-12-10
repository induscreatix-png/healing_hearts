import React from 'react';

const FEATURES = [
    ['📅', 'Easy Appointments', 'Find a doctor and book a convenient time.'],
    ['🩺', 'Expert Doctors', 'Explore specialties and doctor profiles.'],
    ['📋', 'Medical Records', 'Keep your healthcare information organized.'],
    ['💊', 'Digital Prescriptions', 'View and print your doctor’s prescriptions.'],
];

export default function OverviewPage({ onNavigate, hasSession }) {
    return (
        <>
            <section className="hero">
                <div>
                    <span className="eyebrow">YOUR HEALTH, OUR PRIORITY</span>
                    <h1>Care that connects.<br /><em>Health that lasts.</em></h1>
                    <p>Book trusted doctors, manage medical history and access prescriptions — all in one secure healthcare platform.</p>
                    <div className="actions">
                        <button onClick={() => onNavigate('doctors')}>Find a Doctor →</button>
                        <button className="outline" onClick={() => onNavigate(hasSession ? 'dashboard' : 'auth')}>
                            My Healthcare Portal
                        </button>
                    </div>
                </div>
                <div className="heroart">
                    <div className="pulse">♥</div>
                    <h2>Better care starts here</h2>
                    <p>Appointments • Records • Prescriptions</p>
                </div>
            </section>
            <section className="features">
                <h2>Everything you need for better health</h2>
                <div className="cards">
                    {FEATURES.map(([icon, title, description]) => (
                        <div className="panel" key={title}>
                            <div className="featureicon">{icon}</div>
                            <h3>{title}</h3>
                            <p>{description}</p>
                        </div>
                    ))}
                </div>
            </section>
        </>
    );
}
