import React from 'react';
import { ActionForm, InputField, SelectField, TextareaField } from '../FormFields.jsx';
import { printPrescription } from './printPrescription.js';

export default function PrescriptionsSection({ role, prescriptions, users, form, update, onSubmit }) {
    const patients = users.map((user) => ({
        value: user.id,
        label: `${user.name} (${user.email})`,
    }));

    return (
        <section id="prescriptions">
            <h2>Digital prescriptions</h2>
            {role === 'doctor' && (
                <ActionForm onSubmit={() => onSubmit('prescription_create')} submitLabel="Issue prescription">
                    <SelectField form={form} update={update} field="patient_id" label="Patient" options={patients} />
                    <InputField form={form} update={update} field="medications" label="Medications and dosage" />
                    <TextareaField form={form} update={update} field="instructions" label="Instructions" />
                </ActionForm>
            )}
            <div className="cards">
                {prescriptions.map((prescription) => (
                    <div className="panel" key={prescription.id}>
                        <h3>Prescription #{prescription.id}</h3>
                        <p><b>Patient:</b> {prescription.patient_name}</p>
                        <p><b>Doctor:</b> {prescription.doctor_name}</p>
                        <p><b>Medication:</b> {prescription.medications}</p>
                        <p>{prescription.instructions}</p>
                        <small>{prescription.created_at}</small>
                        <p>
                            <button className="outline" onClick={() => printPrescription(prescription)}>
                                Print / Save PDF
                            </button>
                        </p>
                    </div>
                ))}
            </div>
            {!prescriptions.length && <p>No prescriptions available.</p>}
        </section>
    );
}
