import axios from 'axios';
import { unwrap, getApiError } from '../utils/apiMappers';

export { unwrap, getApiError };

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('choreplay_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry) {
      const refresh = localStorage.getItem('choreplay_refresh_token');
      if (refresh && !original.url?.includes('/auth/refresh')) {
        original._retry = true;
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
            headers: { Authorization: `Bearer ${refresh}` },
          });
          const newToken = unwrap({ data }).access_token;
          localStorage.setItem('choreplay_token', newToken);
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original);
        } catch {
          localStorage.removeItem('choreplay_token');
          localStorage.removeItem('choreplay_refresh_token');
          localStorage.removeItem('choreplay_user');
        }
      } else if (!refresh) {
        localStorage.removeItem('choreplay_token');
        localStorage.removeItem('choreplay_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  me: () => api.get('/auth/me'),
  refresh: () => api.post('/auth/refresh'),
  logout: () => api.post('/auth/logout'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const userAPI = {
  updateProfile: (data) => api.put('/users/profile', data),
  listStudents: () => api.get('/users/students'),
  listChildren: () => api.get('/users/children'),
  createChild: (data) => api.post('/users/children', data),
  linkChild: (email) => api.post('/users/children/link', { email }),
  getSettings: () => api.get('/users/settings'),
  updateSettings: (data) => api.put('/users/settings', data),
};

export const choreAPI = {
  getAll: (params) => api.get('/chores', { params }),
  getById: (id) => api.get(`/chores/${id}`),
  create: (data) => api.post('/chores', data),
  update: (id, data) => api.put(`/chores/${id}`, data),
  delete: (id) => api.delete(`/chores/${id}`),
  updateStatus: (id, status) => api.patch(`/chores/${id}/status`, { status }),
};

export const taskAPI = {
  uploadProof: (formData) => api.post('/tasks/upload-proof', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const rewardAPI = {
  getCatalog: () => api.get('/rewards'),
  create: (data) => api.post('/rewards', data),
  update: (id, data) => api.put(`/rewards/${id}`, data),
  delete: (id) => api.delete(`/rewards/${id}`),
  redeem: (rewardId) => api.post('/rewards/redeem', { reward_id: rewardId }),
  getRedemptions: () => api.get('/rewards/redemptions'),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
};

export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export const leaderboardAPI = {
  get: (period = 'all-time') => api.get('/leaderboard', { params: { period } }),
};

export const activityAPI = {
  getRecent: () => api.get('/activities'),
};

export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getActivityLogs: (params) => api.get('/admin/activity-logs', { params }),
  getSystemStats: () => api.get('/admin/system-stats'),
};

export const automationAPI = {
  generate: () => api.post('/auto-assignment/generate'),
  getHistory: (params) => api.get('/auto-assignment/history', { params }),
  getSettings: () => api.get('/auto-assignment/settings'),
  updateSettings: (data) => api.put('/auto-assignment/settings', data),
  toggle: (enabled) => api.post('/auto-assignment/toggle', enabled !== undefined ? { enabled } : {}),
  getTemplates: () => api.get('/auto-assignment/templates'),
  createTemplate: (data) => api.post('/auto-assignment/templates', data),
  updateTemplate: (id, data) => api.put(`/auto-assignment/templates/${id}`, data),
  deleteTemplate: (id) => api.delete(`/auto-assignment/templates/${id}`),
  getPreferences: () => api.get('/auto-assignment/preferences'),
  updatePreferences: (data) => api.put('/auto-assignment/preferences', data),
  getAnalytics: () => api.get('/auto-assignment/analytics'),
  getMyTasks: () => api.get('/auto-assignment/my-tasks'),
};

export default api;
