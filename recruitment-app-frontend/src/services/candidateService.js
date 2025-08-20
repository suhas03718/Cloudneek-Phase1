import axios from 'axios';

// IMPORTANT: Make sure this is your computer's correct IPv4 address or localhost if running on the same machine.
const API_URL = 'http://127.0.0.1:8000';

/**
 * Fetches a paginated list of all candidates.
 */
export const getCandidates = async () => {
  try {
    const response = await axios.get(`${API_URL}/api/candidates/`);
    return response.data;
  } catch (error) {
    console.error("Error fetching candidates:", error);
    throw error; // Re-throw the error to be handled by the component
  }
};

/**
 * Fetches a single candidate by their unique ID.
 * @param {number} id - The ID of the candidate to fetch.
 */
export const getCandidateById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/api/candidates/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching candidate with id ${id}:`, error);
    throw error;
  }
};

/**
 * Searches for candidates based on a query term (name or skill).
 * @param {string} query - The search term.
 */
export const searchCandidates = async (query) => {
  if (!query) {
    // Return an empty array if the search query is empty to avoid an unnecessary API call
    return [];
  }
  try {
    const response = await axios.get(`${API_URL}/api/candidates/search/?q=${query}`);
    return response.data;
  } catch (error) {
    console.error("Error searching candidates:", error);
    throw error;
  }
};

/**
 * Updates a candidate's profile information.
 * @param {number} id - The ID of the candidate to update.
 * @param {object} dataToUpdate - An object containing the fields to update.
 */
export const updateCandidate = async (id, dataToUpdate) => {
  try {
    const response = await axios.put(`${API_URL}/api/candidates/${id}`, dataToUpdate);
    return response.data;
  } catch (error) {
    console.error(`Error updating candidate with id ${id}:`, error);
    throw error;
  }
};

/**
 * Uploads one or more resume files to the backend.
 * @param {FileList} files - The list of files from a file input.
 */
export const uploadResumes = async (files) => {
  const formData = new FormData();
  for (const file of files) {
    formData.append('resumes', file);
  }
  try {
    const response = await axios.post(`${API_URL}/api/candidates/bulk-upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error uploading resumes:", error);
    throw error;
  }
};