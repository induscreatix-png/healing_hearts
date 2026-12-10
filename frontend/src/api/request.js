export const API_BASE_URL = 'http://localhost/healing_hearts/backend/';
const API_URL = `${API_BASE_URL}api.php`;

async function readResponse(response) {
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || 'Request failed');
    }
    return result;
}

export async function request(action, data = {}, token = '') {
    const response = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(data),
    });

    return readResponse(response);
}

export async function updateProfile(data, token) {
    const response = await fetch(`${API_URL}?action=profile_update`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: data,
    });

    return readResponse(response);
}

export async function uploadGalleryPost(data, token) {
    const response = await fetch(`${API_URL}?action=gallery_create`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: data,
    });

    return readResponse(response);
}
