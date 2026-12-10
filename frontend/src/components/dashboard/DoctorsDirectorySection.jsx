import React from 'react';
import DoctorAvatar from '../DoctorAvatar.jsx';
import './directory.css';

export default function DoctorsDirectorySection({ doctors }) {
    return (
        <section id="doctor-directory">
            <h2>Doctors directory</h2>
            <div className="cards">
                {doctors.map((doctor) => (
                    <article className="panel doctor" key={doctor.id}>
                        <DoctorAvatar doctor={doctor} />
                        <h3>Dr. {doctor.name}</h3>
                        <p className="special">{doctor.specialization}</p>
                        <p>{doctor.bio || 'Dedicated to quality patient care.'}</p>
                    </article>
                ))}
            </div>
            {!doctors.length && <p>No doctors are listed yet.</p>}
        </section>
    );
}
