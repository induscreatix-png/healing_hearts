import React from 'react';
import { ArrowUpRight, BookOpenText, HeartPulse, Stethoscope, UsersRound } from 'lucide-react';
import AdminStatsSection from '../components/dashboard/AdminStatsSection.jsx';
import './admin-pages.css';

const shortcuts = [
    { page: 'patients', title: 'Manage patients', description: 'Add patient accounts and manage existing patients.', icon: UsersRound },
    { page: 'doctors', title: 'Manage doctors', description: 'Add doctors, update profiles, or manage accounts.', icon: Stethoscope },
    { page: 'awareness', title: 'Health awareness', description: 'Review and publish educational articles.', icon: BookOpenText },
];

export default function AdminDashboardPage({ session, users, appointments, slots, onNavigate }) {
    return (
        <main className="admin-page">
            <div className="admin-welcome">
                <div className="admin-welcome-copy">
                    <span className="eyebrow"><span className="admin-eyebrow-dot" /> ADMINISTRATION</span>
                    <h1>Welcome back, <span>{session.user.name}</span></h1>
                    <p>Here’s an overview of your healthcare platform.</p>
                    <div className="admin-welcome-note">
                        <span className="admin-live-dot" />
                        Your platform at a glance
                    </div>
                </div>
                <div className="admin-welcome-art" aria-hidden="true">
                    <div className="admin-welcome-orbit">
                        <HeartPulse size={62} strokeWidth={1.5} />
                    </div>
                </div>
            </div>
            <AdminStatsSection users={users} appointments={appointments} slots={slots} />
            <section className="admin-shortcuts">
                <div className="admin-section-heading">
                    <div>
                        <span className="eyebrow">QUICK ACCESS</span>
                        <h2>Manage your platform</h2>
                        <p>Jump straight to the tools you use most.</p>
                    </div>
                </div>
                <div className="admin-shortcut-grid">
                    {shortcuts.map((shortcut) => (
                        <button
                            className="admin-shortcut"
                            key={shortcut.page}
                            onClick={() => onNavigate(shortcut.page)}
                        >
                            <span className="admin-shortcut-icon" aria-hidden="true">
                                <shortcut.icon size={23} strokeWidth={1.8} />
                            </span>
                            <span className="admin-shortcut-copy">
                                <strong>{shortcut.title}</strong>
                                <span>{shortcut.description}</span>
                            </span>
                            <span className="admin-shortcut-arrow" aria-hidden="true">
                                <ArrowUpRight size={19} />
                            </span>
                        </button>
                    ))}
                </div>
            </section>
        </main>
    );
}
