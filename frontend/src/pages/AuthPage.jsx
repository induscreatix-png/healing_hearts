import React from 'react';
import { InputField, SpecializationField } from '../components/FormFields.jsx';

export default function AuthPage({ authMode, form, update, onSubmit, onToggleMode }) {
    const isRegistering = authMode === 'register';
    const isDoctor = form.role === 'doctor';

    return (
        <section className="authwrap">
            <form className="panel form" onSubmit={onSubmit}>
                <h2>
                    {isRegistering
                        ? isDoctor ? 'Create doctor account' : 'Create patient account'
                        : 'Welcome back'}
                </h2>
                <p>Access your healthcare portal</p>
                {isRegistering && (
                    <>
                        <InputField form={form} update={update} field="name" label="Full name" />
                        <label>
                            Account type
                            <select
                                value={form.role || 'patient'}
                                onChange={(event) => update('role', event.target.value)}
                            >
                                <option value="patient">Patient</option>
                                <option value="doctor">Doctor</option>
                            </select>
                        </label>
                        {isDoctor && (
                            <>
                                <SpecializationField form={form} update={update} />
                                <InputField form={form} update={update} field="bio" label="Short bio" required={false} />
                            </>
                        )}
                    </>
                )}
                <InputField form={form} update={update} field="email" label="Email address" type="email" />
                <InputField form={form} update={update} field="password" label="Password" type="password" />
                <button>{isRegistering ? 'Create account' : 'Sign in'}</button>
                <p>
                    <a onClick={onToggleMode}>
                        {isRegistering ? 'Already registered? Sign in' : 'New here? Create account'}
                    </a>
                </p>
            </form>
        </section>
    );
}
