import React, { useEffect, useState } from 'react';
import { getProfilePictureUrl } from '../utils/profilePicture.js';
import './profile.css';

function profileFields(profile) {
    return {
        age: profile?.age || '',
        cnic: profile?.cnic || '',
        father_name: profile?.father_name || '',
        address: profile?.address || '',
    };
}

export default function ProfilePage({ profile, onSave }) {
    const [fields, setFields] = useState(() => profileFields(profile));
    const [picture, setPicture] = useState(null);
    const [preview, setPreview] = useState('');
    const [saving, setSaving] = useState(false);
    const [fileError, setFileError] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        setFields(profileFields(profile));
        setPicture(null);
    }, [profile]);

    useEffect(() => {
        if (!picture) {
            setPreview('');
            return undefined;
        }

        const previewUrl = URL.createObjectURL(picture);
        setPreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [picture]);

    function updateField(event) {
        const { name, value } = event.target;
        setFields((currentFields) => ({ ...currentFields, [name]: value }));
    }

    function selectPicture(event) {
        const file = event.target.files?.[0] || null;
        setFileError('');
        if (file && file.size > 2 * 1024 * 1024) {
            setFileError('Choose an image smaller than 2 MB.');
            event.target.value = '';
            setPicture(null);
            return;
        }
        setPicture(file);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        const data = new FormData();
        Object.entries(fields).forEach(([name, value]) => data.append(name, value));
        if (picture) data.append('profile_picture', picture);

        setSaving(true);
        try {
            const result = await onSave(data);
            if (result) {
                setPicture(null);
                setFileError('');
                setIsEditing(false);
            }
        } finally {
            setSaving(false);
        }
    }

    function cancelEdit() {
        setFields(profileFields(profile));
        setPicture(null);
        setFileError('');
        setIsEditing(false);
    }

    if (!profile) {
        return <main><p>Loading profile…</p></main>;
    }

    const imageUrl = preview || getProfilePictureUrl(profile.profile_picture);
    const displayValue = (value) => value || 'Not provided';

    return (
        <main className="profile-page">
            <div className="pagehead">
                <span className="eyebrow">ACCOUNT DETAILS</span>
                <h1>{isEditing ? 'Edit profile' : 'My profile'}</h1>
                <p>{isEditing ? 'Update your personal information.' : 'Your saved account information.'}</p>
            </div>
            {isEditing ? (
                <form className="panel form profile-form" onSubmit={handleSubmit}>
                    <div className="profile-photo">
                        {imageUrl
                            ? <img src={imageUrl} alt="Profile" />
                            : <span aria-hidden="true">👤</span>}
                    </div>
                    <label>
                        Profile picture
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectPicture} />
                        <small>JPG, PNG, or WebP; up to 2 MB.</small>
                    </label>
                    {fileError && <p className="form-error">{fileError}</p>}
                    <label>
                        Full name
                        <input value={profile.name} readOnly />
                    </label>
                    <label>
                        Email address
                        <input value={profile.email} readOnly />
                    </label>
                    <label>
                        Age
                        <input
                            name="age"
                            type="number"
                            min="1"
                            max="120"
                            value={fields.age}
                            onChange={updateField}
                        />
                    </label>
                    <label>
                        CNIC
                        <input
                            name="cnic"
                            maxLength="20"
                            placeholder="Digits and hyphens"
                            value={fields.cnic}
                            onChange={updateField}
                        />
                    </label>
                    <label>
                        Father name
                        <input name="father_name" maxLength="120" value={fields.father_name} onChange={updateField} />
                    </label>
                    <label>
                        Address
                        <textarea name="address" maxLength="2000" value={fields.address} onChange={updateField} />
                    </label>
                    <div className="profile-actions">
                        <button disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
                        <button className="outline" type="button" onClick={cancelEdit} disabled={saving}>
                            Cancel
                        </button>
                    </div>
                </form>
            ) : (
                <section className="panel profile-details" aria-label="Profile information">
                    <div className="profile-photo">
                        {imageUrl
                            ? <img src={imageUrl} alt="Profile" />
                            : <span aria-hidden="true">👤</span>}
                    </div>
                    <dl>
                        <div><dt>Full name</dt><dd>{displayValue(profile.name)}</dd></div>
                        <div><dt>Email address</dt><dd>{displayValue(profile.email)}</dd></div>
                        <div><dt>Age</dt><dd>{displayValue(profile.age)}</dd></div>
                        <div><dt>CNIC</dt><dd>{displayValue(profile.cnic)}</dd></div>
                        <div><dt>Father name</dt><dd>{displayValue(profile.father_name)}</dd></div>
                        <div><dt>Address</dt><dd>{displayValue(profile.address)}</dd></div>
                    </dl>
                    <button onClick={() => setIsEditing(true)}>Update profile</button>
                </section>
            )}
        </main>
    );
}
