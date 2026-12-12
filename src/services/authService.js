import api from './api';

const authService = {
  async register(payload) {
    const res = await api.post('/auth/register', payload);
    return res.data;
  },

  async login(payload) {
    const res = await api.post('/auth/login', payload);
    return res.data;
  },

  async getProfile() {
    const res = await api.get('/auth/profile');
    return res.data;
  },

  async updateProfile(payload) {
    const res = await api.put('/auth/profile', payload);
    return res.data;
  },

  async updatePreferences(payload) {
    const res = await api.put('/auth/preferences', payload);
    return res.data;
  },

  async forgotPassword(email) {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },
};

export default authService;
