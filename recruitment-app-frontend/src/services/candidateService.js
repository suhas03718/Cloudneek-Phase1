import axios from 'axios'; // Keep axios for login/register
import apiClient from './apiClient'; // Import the new client for protected requests

// --- Authentication Functions ---

/**
 * Registers a new user. This doesn't need a token.
 * @param {object} userData - Contains email, password, full_name, role.
 */
export const registerUser = async (userData) => {
  try {
    // We use the global axios here since you don't have a token yet.
    const response = await axios.post('http://127.0.0.1:8000/api/users/register', userData);
    return response.data;
  } catch (error) {
    console.error("Error registering user:", error);
    throw new Error(error.response?.data?.detail || "Registration failed.");
  }
};

/**
 * Logs in a user to get an access token. This also doesn't need a token.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 */
export const loginUser = async (email, password) => {
  const formData = new FormData();
  formData.append('username', email);
  formData.append('password', password);

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/token', formData);
    if (response.data.access_token) {
        localStorage.setItem('userToken', response.data.access_token);
    }
    return response.data;
  } catch (error) {
    console.error("Error logging in:", error);
    throw new Error(error.response?.data?.detail || "Login failed.");
  }
};


// --- Protected API Functions (Use apiClient) ---

/**
 * Fetches a paginated list of all candidates.
 */
export const getCandidates = async () => {
  const response = await apiClient.get('/api/candidates/');
  return response.data;
};

/**
 * Fetches a single candidate by their unique ID.
 */
export const getCandidateById = async (id) => {
  const response = await apiClient.get(`/api/candidates/${id}`);
  return response.data;
};

/**
 * Searches for candidates based on a query term.
 */
export const searchCandidates = async (query) => {
  if (!query) return [];
  const response = await apiClient.get(`/api/candidates/search/?q=${query}`);
  return response.data;
};

/**
 * Updates a candidate's profile information.
 */
export const updateCandidate = async (id, dataToUpdate) => {
  const response = await apiClient.put(`/api/candidates/${id}`, dataToUpdate);
  return response.data;
};

/**
 * Uploads one or more resume files.
 */
export const uploadResumes = async (files) => {
  const formData = new FormData();
  for (const file of files) {
    formData.append('resumes', file);
  }
  const response = await apiClient.post('/api/candidates/bulk-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};