import axios from 'axios';
import { API_BASE_URL } from '../routes/apiRoutes';

const publicAxios = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

publicAxios.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

/**
 * Fetch the currently active seminar details.
 * GET /seminars/active
 * @returns {Promise<object>} seminar data object
 */
export const getActiveSeminar = async () => {
  const response = await publicAxios.get('/seminars/active');
  return response.data.data;
};

/**
 * Submit student registration.
 * POST /registrations
 * @param {object} payload - student form data (must include seminarId)
 * @returns {Promise<object>} registration response data object
 */
export const registerStudent = async (payload) => {
  const response = await publicAxios.post('/registrations', payload);
  return response.data.data;
};

/**
 * Uploads frontend vector PDF to backend and triggers student email dispatch.
 * POST /certificates/upload-and-email
 * @param {string} certificateId
 * @param {string} email
 * @param {Blob} pdfBlob
 * @param {string} studentName
 * @returns {Promise<object>}
 */
export const uploadAndEmailCertificate = async (certificateId, email, pdfBlob, studentName) => {
  const formData = new FormData();
  formData.append('certificateId', certificateId);
  if (email) formData.append('email', email);
  const safeName = (studentName || 'Student').replace(/[^a-zA-Z0-9_-]/g, '_');
  formData.append('file', pdfBlob, `Certificate_${safeName}.pdf`);

  const response = await publicAxios.post('/certificates/upload-and-email', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
