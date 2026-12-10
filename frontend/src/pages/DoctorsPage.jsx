import React, { useState } from 'react';
import DoctorAvatar from '../components/DoctorAvatar.jsx';
import '../components/dashboard/directory.css';
import AdminDoctorSection from '../components/dashboard/AdminDoctorSection.jsx';
import './admin-doctors.css';
import './admin-pages.css';

export default function DoctorsPage({
    doctors, onBookAppointment, isAdmin = false, onDeleteUser, onUpdateDoctor,
    form, update, onSubmit,
}) {
    const [editingDoctorId, setEditingDoctorId] = useState(null);
    const [fields, setFields] = useState({});

    function startEditing(doctor) {
        setEditingDoctorId(doctor.id);
        setFields({
            id: doctor.id,
            name: doctor.name,
            email: doctor.email,
            specialization: doctor.specialization || '',
            bio: doctor.bio || '',
        });
    }

    function updateField(field, value) {
        setFields((currentFields) => ({ ...currentFields, [field]: value }));
    }

    async function saveDoctor(event) {
        event.preventDefault();
        if (await onUpdateDoctor(fields)) {
            setEditingDoctorId(null);
        }
    }

    return (
        <main>
            <div className="pagehead">
                <span className="eyebrow">{isAdmin ? 'ADMIN PORTAL' : 'OUR SPECIALISTS'}</span>
                <h1>{isAdmin ? 'Manage doctors' : 'Find your doctor'}</h1>
                <p>{isAdmin
                    ? 'Create doctor accounts, update profiles, and manage existing doctors.'
                    : 'Explore available medical professionals and book an appointment.'}</p>
            </div>
            {isAdmin && (
                <section className="admin-form-panel admin-doctor-create">
                    <div>
                        <h2>Add a doctor</h2>
                        <p>Create a doctor account and add them to the directory.</p>
                    </div>
                    <AdminDoctorSection form={form} update={update} onSubmit={onSubmit} />
                </section>
            )}
            {isAdmin && (
                <div className="admin-doctor-list-heading">
                    <h2>Doctor directory</h2>
                    <span>{doctors.length} {doctors.length === 1 ? 'doctor' : 'doctors'}</span>
                </div>
            )}
            <div className="cards">
                {doctors.map((doctor) => (
                    <div className="panel doctor" key={doctor.id}>
                        <DoctorAvatar doctor={doctor} />
                        <h3>Dr. {doctor.name}</h3>
                        <p className="special">{doctor.specialization}</p>
                        <p>{doctor.bio || 'Dedicated to quality patient care.'}</p>
                        {isAdmin ? (
                            editingDoctorId === doctor.id ? (
                                <form className="doctor-edit-form" onSubmit={saveDoctor}>
                                    <label>
                                        Name
                                        <input value={fields.name || ''} onChange={(event) => updateField('name', event.target.value)} required />
                                    </label>
                                    <label>
                                        Email
                                        <input type="email" value={fields.email || ''} onChange={(event) => updateField('email', event.target.value)} required />
                                    </label>
                                    <label>
                                        Specialization
                                        <input value={fields.specialization || ''} onChange={(event) => updateField('specialization', event.target.value)} required />
                                    </label>
                                    <label>
                                        Bio
                                        <textarea value={fields.bio || ''} onChange={(event) => updateField('bio', event.target.value)} />
                                    </label>
                                    <div className="doctor-admin-actions">
                                        <button type="submit">Save changes</button>
                                        <button type="button" className="outline" onClick={() => setEditingDoctorId(null)}>Cancel</button>
                                    </div>
                                </form>
                            ) : (
                                <div className="doctor-admin-actions">
                                    <button className="outline" onClick={() => startEditing(doctor)}>Edit</button>
                                    <button className="danger" onClick={() => onDeleteUser(doctor)}>Delete</button>
                                </div>
                            )
                        ) : (
                            <button onClick={() => onBookAppointment(doctor)}>Book Appointment</button>
                        )}
                    </div>
                ))}
            </div>
            {!doctors.length && <p>{isAdmin ? 'There are no doctor accounts to manage.' : 'No doctors added yet. An administrator can create doctor accounts.'}</p>}
        </main>
    );
}
