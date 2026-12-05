import { api } from './client.js';

export const authApi = {
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};
export const profileApi = {
  get: () => api.get('/profile').then((r) => r.data),
  history: () => api.get('/profile/history').then((r) => r.data),
  updatePreferences: (data) => api.patch('/profile/preferences', data).then((r) => r.data),
  uploadResume: (file) => { const form = new FormData(); form.append('resume', file); return api.post('/profile/upload-resume', form).then((r) => r.data); },
};
export const internshipApi = {
  list: () => api.get('/internships').then((r) => r.data),
  sync: () => api.post('/internships/sync').then((r) => r.data),
};
export const matchApi = { list: () => api.get('/matches').then((r) => r.data), generate: () => api.post('/matches/generate').then((r) => r.data) };
export const skillGapApi = { get: (id) => api.get(`/skill-gaps/${id}`).then((r) => r.data) };
export const materialApi = {
  list: () => api.get('/application-materials').then((r) => r.data),
  generate: (internshipId) => api.post('/application-materials/generate', { internshipId }).then((r) => r.data),
  approve: (resumeVersionId) => api.post('/application-materials/approve', { resumeVersionId }).then((r) => r.data),
  downloadPdf: async (id) => (await api.get(`/application-materials/${id}/pdf`, { responseType: 'blob' })).data,
};
export const applicationApi = {
  list: () => api.get('/applications').then((r) => r.data),
  create: (data) => api.post('/applications', data).then((r) => r.data),
  update: (id, data) => api.patch(`/applications/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/applications/${id}`).then((r) => r.data),
};
export const notificationApi = { list: () => api.get('/notifications').then((r) => r.data), markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data) };
export const analyticsApi = { get: () => api.get('/analytics').then((r) => r.data) };
