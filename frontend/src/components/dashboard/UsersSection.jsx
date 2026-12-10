import React, { useState } from 'react';

export default function UsersSection({ users, onlyRole = 'patient', onDeleteUser }) {
    const [search, setSearch] = useState('');
    const visibleUsers = users
        .filter((user) => !onlyRole || user.role === onlyRole)
        .filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase()));
    const title = onlyRole === 'patient' ? 'Patient directory' : 'Account directory';

    return (
        <section id="users" className="admin-patient-directory">
            <div className="admin-directory-heading">
                <div>
                    <h2>{title}</h2>
                    <p>{visibleUsers.length} {visibleUsers.length === 1 ? 'account' : 'accounts'}</p>
                </div>
                <label className="admin-directory-search">
                    <span className="sr-only">Search patients</span>
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by name or email"
                    />
                </label>
            </div>
            <div className="panel tablewrap admin-directory-table">
                <table>
                    <thead>
                        <tr><th>ID</th><th>Name</th><th>Email</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {visibleUsers.length
                            ? visibleUsers.map((user) => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <button className="tiny danger" onClick={() => onDeleteUser(user)}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                            : <tr><td colSpan="4">No patients match your search.</td></tr>}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
