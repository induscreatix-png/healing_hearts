import React from 'react';
import { CalendarDays, Clock3, ClipboardList, Stethoscope, UsersRound } from 'lucide-react';
import './admin-stats.css';

export default function AdminStatsSection({ users, appointments, slots }) {
    const stats = [
        {
            label: 'Patients',
            detail: 'Registered patients',
            value: users.filter((user) => user.role === 'patient').length,
            icon: UsersRound,
            tone: 'teal',
        },
        {
            label: 'Doctors',
            detail: 'Healthcare providers',
            value: users.filter((user) => user.role === 'doctor').length,
            icon: Stethoscope,
            tone: 'blue',
        },
        {
            label: 'Appointments',
            detail: 'Across your platform',
            value: appointments.length,
            icon: CalendarDays,
            tone: 'violet',
        },
        {
            label: 'Pending requests',
            detail: 'Awaiting review',
            value: appointments.filter((appointment) => appointment.status === 'requested').length,
            icon: ClipboardList,
            tone: 'amber',
        },
        {
            label: 'Available slots',
            detail: 'Open for booking',
            value: slots.filter((slot) => slot.status === 'available').length,
            icon: Clock3,
            tone: 'rose',
        },
    ];

    return (
        <section className="admin-stats" aria-label="Platform statistics">
            {stats.map(({ label, detail, value, icon: Icon, tone }, index) => (
                <article
                    className={`admin-stat admin-stat--${tone}`}
                    key={label}
                    style={{ animationDelay: `${index * 75}ms` }}
                >
                    <div className="admin-stat-heading">
                        <span className="admin-stat-icon" aria-hidden="true">
                            <Icon size={20} strokeWidth={1.8} />
                        </span>
                        <span className="admin-stat-label">{label}</span>
                    </div>
                    <strong className="admin-stat-value">{value}</strong>
                    <span className="admin-stat-detail">{detail}</span>
                </article>
            ))}
        </section>
    );
}
