import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? '/api'
  : 'http://localhost:5000/api';

export const createJob = async (jobData) => {
  console.log('Sending job data to backend:', jobData); 
  
  const response = await axios.post(`${API_BASE_URL}/jobs`, jobData, {
    headers: {
      'Content-Type': 'application/json',
    },
    
    timeout: 10000 
  });
  
  console.log('Job creation response:', response.data); 
  return response.data;
};

export const getJobs = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await axios.get(`${API_BASE_URL}/jobs?${params.toString()}`);
  return response.data;
};

export const getJobById = async (id) => {
  const response = await axios.get(`${API_BASE_URL}/jobs/${id}`);
  return response.data;
};

export const runJob = async (id) => {
  const response = await axios.post(`${API_BASE_URL}/run-job/${id}`);
  return response.data;
};