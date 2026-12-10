import React from 'react';
import { ActionForm, InputField, SpecializationField } from '../FormFields.jsx';

export default function AdminDoctorSection({ form, update, onSubmit }) {
    return (
        <section id="doctors-admin">
            <h2>Add doctor</h2>
            <ActionForm onSubmit={() => onSubmit('doctor_create')} submitLabel="Create doctor account">
                <InputField form={form} update={update} field="name" label="Doctor full name" />
                <InputField form={form} update={update} field="email" label="Email" type="email" />
                <InputField form={form} update={update} field="password" label="Password" type="password" />
                <SpecializationField form={form} update={update} />
                <InputField form={form} update={update} field="bio" label="Short bio" required={false} />
            </ActionForm>
        </section>
    );
}
