import React from 'react';
import AppointmentsSection from '../components/dashboard/AppointmentsSection.jsx';
import MedicalRecordsSection from '../components/dashboard/MedicalRecordsSection.jsx';
import PrescriptionsSection from '../components/dashboard/PrescriptionsSection.jsx';
import AvailabilitySection from '../components/dashboard/AvailabilitySection.jsx';
import PatientRequestsSection from '../components/dashboard/PatientRequestsSection.jsx';
import DoctorPatientsSection from '../components/dashboard/DoctorPatientsSection.jsx';
import DoctorsDirectorySection from '../components/dashboard/DoctorsDirectorySection.jsx';
import AdminDashboardPage from './AdminDashboardPage.jsx';

export default function DashboardPage({
    session, role, doctors, appointments, records, prescriptions, users, patients, slots,
    form, update, onSubmit, onNavigate,
}) {
    if (role === 'admin') {
        return (
            <AdminDashboardPage
                session={session}
                users={users}
                appointments={appointments}
                slots={slots}
                onNavigate={onNavigate}
            />
        );
    }

    const tabs = [
        'appointments',
        'records',
        'prescriptions',
        ...(role === 'doctor' ? ['requests', 'patients', 'availability'] : []),
        ...(role === 'patient' ? ['doctor-directory'] : []),
    ];

    function scrollToSection(sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }

    return (
        <main>
            <div className="pagehead">
                <span className="eyebrow">{role.toUpperCase()} PORTAL</span>
                <h1>Welcome, {session.user.name}</h1>
                <p>Manage your healthcare activities and records.</p>
            </div>
            <div className="tabs">
                {tabs.map((tab) => (
                    <button key={tab} onClick={() => scrollToSection(tab)}>
                        {tab === 'requests' ? 'Patient requests'
                            : tab === 'doctor-directory' ? 'Doctors'
                            : tab.replace('-admin', '').replace(/^./, (character) => character.toUpperCase())}
                    </button>
                ))}
            </div>
            {role === 'patient' && (
                <DoctorsDirectorySection doctors={doctors} />
            )}
            {role === 'doctor' && (
                <PatientRequestsSection appointments={appointments} onSubmit={onSubmit} />
            )}
            <AppointmentsSection
                role={role} doctors={doctors} slots={slots} appointments={appointments}
                form={form} update={update} onSubmit={onSubmit}
            />
            {role === 'doctor' && <DoctorPatientsSection patients={patients} />}
            <MedicalRecordsSection
                role={role} records={records} users={users}
                form={form} update={update} onSubmit={onSubmit}
            />
            <PrescriptionsSection
                role={role} prescriptions={prescriptions} users={users}
                form={form} update={update} onSubmit={onSubmit}
            />
            {role === 'doctor' && (
                <AvailabilitySection slots={slots} form={form} update={update} onSubmit={onSubmit} />
            )}
        </main>
    );
}
