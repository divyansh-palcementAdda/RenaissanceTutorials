/**
 * Central API Endpoint Route Definitions
 * Aligned with Renaissance University Certificate System API
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://api.renaissancetutorials.com/api/v1';

export const API_ROUTES = {
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/login`,
    LOGOUT: `${API_BASE_URL}/auth/logout`,
    REFRESH: `${API_BASE_URL}/auth/refresh-token`,
    PROFILE: `${API_BASE_URL}/auth/me`,
  },
  SEMINARS: {
    BASE: `${API_BASE_URL}/seminars`,
    ACTIVE: `${API_BASE_URL}/seminars/active`,
    GET_ALL: `${API_BASE_URL}/seminars`,
    GET_ONE: (id) => `${API_BASE_URL}/seminars/${id}`,
    CREATE: `${API_BASE_URL}/seminars`,
    UPDATE: (id) => `${API_BASE_URL}/seminars/${id}`,
    DELETE: (id) => `${API_BASE_URL}/seminars/${id}`,
  },
  STUDENTS: {
    REGISTER: `${API_BASE_URL}/registrations`,
    GET_ALL: `${API_BASE_URL}/registrations`,
    GET_ONE: (id) => `${API_BASE_URL}/registrations/${id}`,
    LOOKUP: `${API_BASE_URL}/registrations/lookup`,
    DELETE: (id) => `${API_BASE_URL}/registrations/${id}`,
  },
  USERS: {
    BASE: `${API_BASE_URL}/users`,
    GET_ALL: `${API_BASE_URL}/users`,
    GET_ONE: (id) => `${API_BASE_URL}/users/${id}`,
    CREATE: `${API_BASE_URL}/users`,
    UPDATE: (id) => `${API_BASE_URL}/users/${id}`,
    DELETE: (id) => `${API_BASE_URL}/users/${id}`,
  },
  ROLES: {
    GET_ALL: `${API_BASE_URL}/roles`,
    CREATE: `${API_BASE_URL}/roles`,
    UPDATE: (id) => `${API_BASE_URL}/roles/${id}`,
    PERMISSIONS: (id) => `${API_BASE_URL}/roles/${id}/permissions`,
  },
  CERTIFICATES: {
    DOWNLOAD: (certificateId) => `${API_BASE_URL}/certificates/download/${certificateId}`,
    VERIFY: (certificateId) => `${API_BASE_URL}/certificates/verify/${certificateId}`,
    UPLOAD_AND_EMAIL: `${API_BASE_URL}/certificates/upload-and-email`,
  },
};

export default API_ROUTES;
