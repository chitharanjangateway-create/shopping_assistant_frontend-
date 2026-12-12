import api from './api';

const recommendationService = {
  async getPersonalized(params = {}) {
    const res = await api.get('/recommendations/personalized', { params });
    return res.data;
  },

  async getTopRated(params = {}) {
    const res = await api.get('/recommendations/top-rated', { params });
    return res.data;
  },

  async getTrending(params = {}) {
    const res = await api.get('/recommendations/trending', { params });
    return res.data;
  },

  async getSimilar(productId, params = {}) {
    const res = await api.get(`/recommendations/similar/${productId}`, { params });
    return res.data;
  },

  async getShoppingHistory() {
    const res = await api.get('/recommendations/history');
    return res.data;
  },

  // Admin analytics & management endpoints
  async getAdminDashboard() {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  async getAdminUsers(params = {}) {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  async updateUserStatus(userId, status) {
    const res = await api.put(`/admin/users/${userId}/status`, { status });
    return res.data;
  },

  async getAdminProducts(params = {}) {
    const res = await api.get('/admin/products', { params });
    return res.data;
  },

  async getAdminReviews(params = {}) {
    const res = await api.get('/admin/reviews', { params });
    return res.data;
  },

  async deleteAdminReview(reviewId) {
    const res = await api.delete(`/reviews/${reviewId}`);
    return res.data;
  },

  async getSentimentStatistics() {
    const res = await api.get('/admin/sentiment-statistics');
    return res.data;
  },

  async getRecommendationStatistics() {
    const res = await api.get('/admin/recommendation-statistics');
    return res.data;
  },
};

export default recommendationService;
