import api from './axios';

export const createAssessmentAPI        = (accidentId, data) =>
  api.post(`/assessment/${accidentId}`, data);

export const getAssessmentsAPI          = () =>
  api.get('/assessment');

export const getAssessmentByAccidentAPI = (accidentId) =>
  api.get(`/assessment/${accidentId}`);