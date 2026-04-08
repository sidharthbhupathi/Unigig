import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('unigig_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('unigig_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ── Gigs ──────────────────────────────────────────
export const gigsAPI = {
  list: (params) => api.get('/gigs', { params }),
  get: (id) => api.get(`/gigs/${id}`),
  create: (data) => api.post('/gigs', data),
  update: (id, data) => api.patch(`/gigs/${id}`, data),
  delete: (id) => api.delete(`/gigs/${id}`),
  myGigs: () => api.get('/gigs/my'),
};

// ── Applications ──────────────────────────────────
export const appsAPI = {
  apply: (data) => api.post('/applications', data),
  myApplications: () => api.get('/applications/my'),
  gigApplications: (gigId) => api.get(`/applications/gig/${gigId}`),
  updateStatus: (id, status) => api.patch(`/applications/${id}/status`, { status }),
  review: (id, data) => api.post(`/applications/${id}/review`, data),
};

// ── Users ─────────────────────────────────────────
export const usersAPI = {
  get: (id) => api.get(`/users/${id}`),
  update: (data) => api.patch('/users/me', data),
  allSkills: () => api.get('/users/skills/all'),
};

export default api;
