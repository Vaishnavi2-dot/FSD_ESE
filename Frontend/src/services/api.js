import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ============ AUTH APIs ============
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// ============ COMPLAINT APIs ============
export const addComplaint = (data) => api.post('/complaints', data);
export const getAllComplaints = () => api.get('/complaints');
export const getMyComplaints = () => api.get('/complaints/my');
export const getComplaintById = (id) => api.get(`/complaints/${id}`);
export const updateComplaintStatus = (id, status) => api.put(`/complaints/${id}/status`, { status });
export const deleteComplaint = (id) => api.delete(`/complaints/${id}`);
export const searchByLocation = (location) => api.get(`/complaints/search?location=${location}`);

// ============ AI APIs ============
export const analyzeComplaint = (data) => api.post('/ai/analyze', data);
export const generateSummary = (data) => api.post('/ai/summary', data);

export default api;