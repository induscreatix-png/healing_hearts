import React from 'react';
import { getProfilePictureUrl } from '../../utils/profilePicture.js';

export default function DoctorPatientsSection({ patients }) {
    return (
        <section id="patients">
            <h2>All patients</h2>
            <div className="panel tablewrap">
                <table>
                    <thead><tr><th>Photo</th><th>Name</th><th>Age</th><th>Email</th></tr></thead>
                    <tbody>
                        {patients.map((patient) => (
                            <tr key={patient.id}>
                                <td>
                                    {patient.profile_picture
                                        ? <img className="table-avatar" src={getProfilePictureUrl(patient.profile_picture)} alt="" />
                                        : '—'}
                                </td>
                                <td>{patient.name}</td>
                                <td>{patient.age || '—'}</td>
                                <td>{patient.email}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!patients.length && <p>No patient accounts found.</p>}
            </div>
        </section>
    );
}
