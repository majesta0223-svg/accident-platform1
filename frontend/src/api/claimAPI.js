import api from './axios';

export const submitClaimAPI  = (accidentId, data) =>
  api.post(`/claims/${accidentId}`, data);

export const getClaimsAPI    = (params) =>
  api.get('/claims', { params });

export const makeDecisionAPI = (claimId, data) =>
  api.put(`/claims/${claimId}/decision`, data);