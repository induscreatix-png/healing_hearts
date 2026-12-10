import React from 'react';

export default function Header({ session, page, onNavigate, onLogin, onRegister, onLogout }) {
    const isAdmin = session?.user?.role === 'admin';
    const isDoctor = session?.user?.role === 'doctor';
    const navProps = (target) => ({
        className: 'navlink',
        'aria-current': page === target ? 'page' : undefined,
        onClick: () => onNavigate(target),
    });

    return (
        <header className="app-header">
            <div className="brand">
                ♥ <span>Healing Hearts <small>&amp; Mind</small></span>
            </div>
            <nav>
                {isAdmin ? (
                    <>
                        <button {...navProps('dashboard')}>Dashboard</button>
                        <button {...navProps('patients')}>Patients</button>
                        <button {...navProps('doctors')}>Doctors</button>
                        <button {...navProps('awareness')}>Awareness</button>
                        <button {...navProps('gallery')}>Gallery</button>
                        <button className="outline" onClick={onLogout}>Logout</button>
                    </>
                ) : (
                    <>
                        <button {...navProps('overview')}>Home</button>
                        <button
                            {...navProps(isDoctor ? 'patients' : 'doctors')}
                        >
                            {isDoctor ? 'Patients' : 'Doctors'}
                        </button>
                        <button {...navProps('awareness')}>Health Awareness</button>
                        <button {...navProps('gallery')}>Gallery</button>
                        {session && (
                            <>
                                <button {...navProps('dashboard')}>Dashboard</button>
                                <button {...navProps('profile')}>Profile</button>
                            </>
                        )}
                        {session
                            ? <button className="outline" onClick={onLogout}>Logout</button>
                            : <>
                                <button className="outline" onClick={onLogin}>Login</button>
                                <button onClick={onRegister}>Register</button>
                            </>}
                    </>
                )}
            </nav>
        </header>
    );
}
