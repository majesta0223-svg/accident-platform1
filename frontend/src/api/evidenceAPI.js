import api from './axios';

export const uploadEvidenceAPI = (accidentId, formData) =>
  api.post(`/evidence/upload/${accidentId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const uploadMultipleEvidenceAPI = (accidentId, formData) =>
  api.post(`/evidence/upload-multiple/${accidentId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getEvidenceAPI = (accidentId) =>
  api.get(`/evidence/${accidentId}`);