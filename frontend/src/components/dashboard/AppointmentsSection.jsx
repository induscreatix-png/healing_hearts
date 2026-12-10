import React from 'react';
import { ActionForm, SelectField } from '../FormFields.jsx';

export default function AppointmentsSection({
    role, doctors, slots, appointments, form, update, onSubmit,
}) {
    const patientsCanBook = role === 'patient';
    const availableSlots = slots
        .filter((slot) => String(slot.doctor_id) === String(form.doctor_id)
            && slot.status === 'available'
            && Number(slot.booked_count || 0) < 50)
        .map((slot) => ({
            value: slot.id,
            label: `${slot.slot_date}, ${slot.slot_time} - ${slot.slot_end_time || 'Exit time not set'} (${50 - Number(slot.booked_count || 0)} places left)`,
        }));
    const patientOptions = doctors.map((doctor) => ({
        value: doctor.id,
        label: `Dr. ${doctor.name} — ${doctor.specialization}`,
    }));
    const visibleAppointments = role === 'doctor'
        ? appointments.filter((appointment) => appointment.status !== 'requested')
        : appointments;
    const statusLabels = {
        requested: 'Pending approval',
        booked: 'Booked',
        completed: 'Completed',
        cancelled: 'Cancelled',
        rejected: 'Rejected',
    };

    function updateStatus(appointment, status) {
        onSubmit('appointment_status', { id: appointment.id, status });
    }

    return (
        <section id="appointments">
            <h2>{role === 'doctor' ? 'Booked appointments and history' : 'Appointments'}</h2>
            {patientsCanBook && (
                <ActionForm
                    onSubmit={() => onSubmit('book', form, 'Appointment request sent to the doctor')}
                    submitLabel="Request appointment"
                >
                    <SelectField form={form} update={update} field="doctor_id" label="Doctor" options={patientOptions} />
                    <SelectField form={form} update={update} field="slot_id" label="Available slot" options={availableSlots} />
                    <p className="muted">The doctor must approve your request before the appointment is confirmed.</p>
                </ActionForm>
            )}
            <div className="panel tablewrap">
                <table>
                    <thead>
                        <tr><th>Doctor</th><th>Patient</th><th>Date</th><th>Coming time</th><th>Exit time</th><th>Status</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        {visibleAppointments.map((appointment) => (
                            <tr key={appointment.id}>
                                <td>{appointment.doctor_name}</td>
                                <td>{appointment.patient_name}</td>
                                <td>{appointment.slot_date}</td>
                                <td>{appointment.slot_time}</td>
                                <td>{appointment.slot_end_time || '—'}</td>
                                <td>
                                    <span className="status">
                                        {statusLabels[appointment.status] || 'Unknown'}
                                    </span>
                                </td>
                                <td>
                                    {role === 'doctor' && appointment.status === 'booked' ? (
                                        <>
                                            <button className="tiny" onClick={() => updateStatus(appointment, 'completed')}>Complete</button>{' '}
                                            <button className="tiny outline" onClick={() => updateStatus(appointment, 'cancelled')}>Cancel</button>
                                        </>
                                    ) : patientsCanBook && ['requested', 'booked'].includes(appointment.status) ? (
                                        <button className="tiny outline" onClick={() => updateStatus(appointment, 'cancelled')}>Cancel</button>
                                    ) : '—'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!visibleAppointments.length && (
                    <p>{role === 'doctor' ? 'No booked appointments yet.' : 'No appointments yet.'}</p>
                )}
            </div>
        </section>
    );
}
