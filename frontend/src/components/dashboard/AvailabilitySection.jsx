import React from 'react';
import { ActionForm, InputField } from '../FormFields.jsx';

export default function AvailabilitySection({ slots, form, update, onSubmit }) {
    return (
        <section id="availability">
            <h2>Manage availability</h2>
            <ActionForm onSubmit={() => onSubmit('slot_create')} submitLabel="Add appointment slot">
                <InputField form={form} update={update} field="slot_date" label="Date" type="date" />
                <InputField form={form} update={update} field="slot_time" label="Coming time" type="time" />
                <InputField form={form} update={update} field="slot_end_time" label="Exit time" type="time" />
            </ActionForm>
            <div className="cards">
                {slots.map((slot) => (
                    <div className="panel" key={slot.id}>
                        <b>{slot.slot_date} — {slot.slot_time} to {slot.slot_end_time}</b>
                        <p>{slot.booked_count || 0} / 50 approved patients</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
