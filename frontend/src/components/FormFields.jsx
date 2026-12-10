import React from 'react';

const SPECIALIZATIONS = [
    'Allergy and Immunology',
    'Anesthesiology',
    'Cardiology',
    'Cardiothoracic Surgery',
    'Dermatology',
    'Emergency Medicine',
    'Endocrinology',
    'Family Medicine',
    'Gastroenterology',
    'General Practice',
    'Geriatrics',
    'Hematology',
    'Infectious Disease',
    'Internal Medicine',
    'Nephrology',
    'Neurology',
    'Neurosurgery',
    'Obstetrics and Gynecology',
    'Oncology',
    'Ophthalmology',
    'Orthopedic Surgery',
    'Otolaryngology (ENT)',
    'Pediatrics',
    'Physical Medicine and Rehabilitation',
    'Psychiatry',
    'Pulmonology',
    'Radiology',
    'Rheumatology',
    'Urology',
];

export function InputField({ form, update, field, label, type = 'text', required = true }) {
    return (
        <label>
            {label}
            <input
                type={type}
                required={required}
                value={form[field] || ''}
                onChange={(event) => update(field, event.target.value)}
            />
        </label>
    );
}

export function SpecializationField({ form, update }) {
    const options = SPECIALIZATIONS.map((specialization) => ({
        value: specialization,
        label: specialization,
    }));

    return (
        <SelectField
            form={form}
            update={update}
            field="specialization"
            label="Specialization"
            options={options}
        />
    );
}

export function SelectField({ form, update, field, label, options, required = true }) {
    return (
        <label>
            {label}
            <select
                required={required}
                value={form[field] || ''}
                onChange={(event) => update(field, event.target.value)}
            >
                <option value="">Select {label}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

export function TextareaField({ form, update, field, label, required = false }) {
    return (
        <label>
            {label}
            <textarea
                required={required}
                value={form[field] || ''}
                onChange={(event) => update(field, event.target.value)}
            />
        </label>
    );
}

export function ActionForm({ onSubmit, children, submitLabel }) {
    function handleSubmit(event) {
        event.preventDefault();
        onSubmit();
    }

    return (
        <form className="panel form" onSubmit={handleSubmit}>
            {children}
            <button>{submitLabel}</button>
        </form>
    );
}
