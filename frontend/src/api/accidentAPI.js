import api from './axios';

export const createAccidentAPI       = (data)       => api.post('/accidents', data);
export const getAccidentsAPI         = (params)     => api.get('/accidents', { params });
export const getAccidentByIdAPI      = (id)         => api.get(`/accidents/${id}`);
export const updateAccidentAPI       = (id, data)   => api.put(`/accidents/${id}`, data);
export const updateAccidentStatusAPI = (id, status) => api.patch(`/accidents/${id}/status`, { status });