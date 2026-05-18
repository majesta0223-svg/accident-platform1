import api from './axios';

export const createPoliceReviewAPI = (accidentId, data) =>
  api.post(`/police/review/${accidentId}`, data);

export const getPoliceAccidentsAPI = (params) =>
  api.get('/police/accidents', { params });

export const getPoliceReviewAPI = (accidentId) =>
  api.get(`/police/review/${accidentId}`);