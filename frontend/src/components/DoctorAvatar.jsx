import React, { useState } from 'react';
import { getProfilePictureUrl } from '../utils/profilePicture.js';

export default function DoctorAvatar({ doctor }) {
    const [imageFailed, setImageFailed] = useState(false);
    const pictureUrl = getProfilePictureUrl(doctor.profile_picture);

    return (
        <div className="avatar">
            {pictureUrl && !imageFailed
                ? <img src={pictureUrl} alt={`${doctor.name} profile`} onError={() => setImageFailed(true)} />
                : '👨‍⚕️'}
        </div>
    );
}
