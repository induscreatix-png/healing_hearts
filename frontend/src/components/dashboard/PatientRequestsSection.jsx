import React from 'react';
import { countBookedAppointmentsForSlot, SLOT_PATIENT_LIMIT } from '../../utils/appointments.js';

export default function PatientRequestsSection({ appointments, onSubmit }) {
    const requests = appointments.filter((appointment) => appointment.status === 'requested');

    return (
        <section id="requests">
            <h2>Patient appointment requests</h2>
            <div className="panel tablewrap">
                <table>
                    <thead>
                        <tr><th>Patient</th><th>Date</th><th>Coming time</th><th>Exit time</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        {requests.map((appointment) => {
                            const limitReached = countBookedAppointmentsForSlot(
                                appointments,
                                appointment.slot_id,
                            ) >= SLOT_PATIENT_LIMIT;
                            return (
                                <tr key={appointment.id}>
                                    <td>{appointment.patient_name}</td>
                                    <td>{appointment.slot_date}</td>
                                    <td>{appointment.slot_time}</td>
                                    <td>{appointment.slot_end_time || '—'}</td>
                                    <td>
                                        <button
                                            className="tiny daily-limit-button"
                                            disabled={limitReached}
                                            title="This slot allows 50 approved patients"
                                            onClick={() => onSubmit('appointment_status', {
                                                id: appointment.id,
                                                status: 'booked',
                                            }, 'Appointment request approved')}
                                        >
                                            {limitReached ? 'Limit reached' : 'Approve'}
                                        </button>{' '}
                                        <button
                                            className="tiny outline"
                                            onClick={() => onSubmit('appointment_status', {
                                                id: appointment.id,
                                                status: 'rejected',
                                            }, 'Appointment request rejected')}
                                        >
                                            Reject
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {!requests.length && <p>No pending patient requests.</p>}
            </div>
        </section>
    );
}
