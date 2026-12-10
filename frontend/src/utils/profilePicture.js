import { API_BASE_URL } from '../api/request.js';

export function getProfilePictureUrl(path) {
    return path ? `${API_BASE_URL}${path}` : '';
}
