import React from 'react';
import UsersSection from '../components/dashboard/UsersSection.jsx';
import { InputField, ActionForm } from '../components/FormFields.jsx';
import './admin-pages.css';

export default function AdminPatientsPage({ users, form, update, onSubmit, onDeleteUser }) {
    const patients = users.filter((user) => user.role === 'patient');

    return (
        <main className="admin-page">
            <div className="admin-page-heading">
                <div>
                    <span className="eyebrow">ADMIN PORTAL</span>
                    <h1>Patients</h1>
                    <p>Create and manage patient accounts.</p>
                </div>
                <span className="admin-page-count">{patients.length} patients</span>
            </div>
            <section className="admin-form-panel">
                <div>
                    <h2>Add a patient</h2>
                    <p>Create a patient login account.</p>
                </div>
                <ActionForm
                    onSubmit={() => onSubmit('patient_create', form, 'Patient account created')}
                    submitLabel="Create patient"
                >
                    <InputField form={form} update={update} field="name" label="Full name" />
                    <InputField form={form} update={update} field="email" label="Email address" type="email" />
                    <InputField form={form} update={update} field="password" label="Temporary password (8+ characters)" type="password" />
                </ActionForm>
            </section>
            <UsersSection users={patients} onlyRole="patient" onDeleteUser={onDeleteUser} />
        </main>
    );
}
