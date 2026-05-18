import api from './axios';

export const getAllUsersAPI      = ()   => api.get('/admin/users');
export const toggleUserStatusAPI = (id) => api.patch(`/admin/users/${id}/toggle-status`);
export const getDashboardStatsAPI = ()  => api.get('/admin/stats');
export const getAllAccidentsAPI   = ()  => api.get('/admin/accidents');