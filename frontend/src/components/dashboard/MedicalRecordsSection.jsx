import React from 'react';
import { ActionForm, InputField, SelectField, TextareaField } from '../FormFields.jsx';

export default function MedicalRecordsSection({ role, records, users, form, update, onSubmit }) {
    const patients = users.map((user) => ({
        value: user.id,
        label: `${user.name} (${user.email})`,
    }));

    return (
        <section id="records">
            <h2>Medical history</h2>
            {role === 'doctor' && (
                <ActionForm onSubmit={() => onSubmit('record_create')} submitLabel="Save medical record">
                    <SelectField form={form} update={update} field="patient_id" label="Patient" options={patients} />
                    <InputField form={form} update={update} field="diagnosis" label="Diagnosis" />
                    <InputField form={form} update={update} field="treatment" label="Treatment" />
                    <TextareaField form={form} update={update} field="notes" label="Notes" />
                </ActionForm>
            )}
            <div className="cards">
                {records.map((record) => (
                    <div className="panel" key={record.id}>
                        <h3>{record.diagnosis}</h3>
                        <p><b>Patient:</b> {record.patient_name}</p>
                        <p><b>Doctor:</b> {record.doctor_name}</p>
                        <p><b>Treatment:</b> {record.treatment}</p>
                        <p>{record.notes}</p>
                        <small>{record.created_at}</small>
                    </div>
                ))}
            </div>
            {!records.length && <p>No medical records available.</p>}
        </section>
    );
}
