import api from './axios';

export const getNotificationsAPI = ()   => api.get('/notifications');
export const getUnreadCountAPI   = ()   => api.get('/notifications/unread-count');
export const markAsReadAPI       = (id) => api.patch(`/notifications/${id}/read`);
export const markAllAsReadAPI    = ()   => api.patch('/notifications/read-all');