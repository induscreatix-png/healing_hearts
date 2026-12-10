import React from 'react';
import { getProfilePictureUrl } from '../utils/profilePicture.js';
import {
    countBookedAppointmentsForDate,
    countBookedAppointmentsForSlot,
    SLOT_PATIENT_LIMIT,
    getLocalDateString,
} from '../utils/appointments.js';
import './doctor-home.css';

export default function DoctorHomePage({
    session, profile, appointments, patients, slots, onNavigate, onSubmit,
}) {
    const pendingRequests = appointments.filter((appointment) => appointment.status === 'requested');
    const bookedAppointments = appointments.filter((appointment) => appointment.status === 'booked');
    const upcomingAppointments = bookedAppointments
        .filter((appointment) => new Date(`${appointment.slot_date}T${appointment.slot_time}`).getTime() >= Date.now())
        .slice(0, 5);
    const patientsToday = countBookedAppointmentsForDate(appointments, getLocalDateString());
    const availableSlots = slots.filter((slot) => slot.status === 'available').length;
    const pictureUrl = getProfilePictureUrl(profile?.profile_picture);

    function updateRequest(appointment, status) {
        const message = status === 'booked' ? 'Appointment request approved' : 'Appointment request rejected';
        onSubmit('appointment_status', { id: appointment.id, status }, message);
    }

    return (
        <main className="doctor-home">
            <section className="doctor-welcome panel">
                <div>
                    <span className="eyebrow">DOCTOR HOME</span>
                    <h1>Welcome, Dr. {profile?.name || session.user.name}</h1>
                    <p>Here is an overview of your requests, patients, and appointments.</p>
                </div>
                <div className="doctor-home-avatar">
                    {pictureUrl ? <img src={pictureUrl} alt="Doctor profile" /> : '👨‍⚕️'}
                </div>
            </section>

            <section className="doctor-home-stats" aria-label="Practice overview">
                <button className="panel doctor-stat" onClick={() => onNavigate('dashboard')}>
                    <span>Pending requests</span>
                    <strong>{pendingRequests.length}</strong>
                </button>
                <button className="panel doctor-stat" onClick={() => onNavigate('dashboard')}>
                    <span>Booked appointments</span>
                    <strong>{bookedAppointments.length}</strong>
                </button>
                <button className="panel doctor-stat" onClick={() => onNavigate('dashboard')}>
                    <span>Patients</span>
                    <strong>{patients.length}</strong>
                </button>
                <button className="panel doctor-stat" onClick={() => onNavigate('dashboard')}>
                    <span>Patients today</span>
                    <strong>{patientsToday}</strong>
                </button>
                <button className="panel doctor-stat" onClick={() => onNavigate('dashboard')}>
                    <span>Available slots</span>
                    <strong>{availableSlots}</strong>
                </button>
            </section>

            <section id="doctor-home-requests">
                <div className="doctor-section-heading">
                    <h2>Appointment requests</h2>
                    <button className="outline" onClick={() => onNavigate('dashboard')}>Open dashboard</button>
                </div>
                <div className="panel tablewrap">
                    <table>
                        <thead>
                            <tr><th>Patient</th><th>Date</th><th>Coming time</th><th>Exit time</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {pendingRequests.slice(0, 5).map((appointment) => (
                                <tr key={appointment.id}>
                                    <td>{appointment.patient_name}</td>
                                    <td>{appointment.slot_date}</td>
                                    <td>{appointment.slot_time}</td>
                                    <td>{appointment.slot_end_time || '—'}</td>
                                    <td>
                                        <button
                                            className="tiny daily-limit-button"
                                            disabled={countBookedAppointmentsForSlot(appointments, appointment.slot_id) >= SLOT_PATIENT_LIMIT}
                                            title="This slot allows 50 approved patients"
                                            onClick={() => updateRequest(appointment, 'booked')}
                                        >
                                            {countBookedAppointmentsForSlot(appointments, appointment.slot_id) >= SLOT_PATIENT_LIMIT
                                                ? 'Limit reached'
                                                : 'Approve'}
                                        </button>{' '}
                                        <button className="tiny outline" onClick={() => updateRequest(appointment, 'rejected')}>Reject</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!pendingRequests.length && <p>No pending appointment requests.</p>}
                </div>
            </section>

            <section>
                <div className="doctor-section-heading">
                    <h2>Upcoming appointments</h2>
                    <button className="outline" onClick={() => onNavigate('dashboard')}>View all</button>
                </div>
                <div className="panel tablewrap">
                    <table>
                        <thead>
                            <tr><th>Patient</th><th>Date</th><th>Coming time</th><th>Exit time</th></tr>
                        </thead>
                        <tbody>
                            {upcomingAppointments.map((appointment) => (
                                <tr key={appointment.id}>
                                    <td>{appointment.patient_name}</td>
                                    <td>{appointment.slot_date}</td>
                                    <td>{appointment.slot_time}</td>
                                    <td>{appointment.slot_end_time || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!upcomingAppointments.length && <p>No upcoming booked appointments.</p>}
                </div>
            </section>
        </main>
    );
}
