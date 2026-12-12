import api from './api';

const reviewService = {
  async getProductReviews(productId, params = {}) {
    const res = await api.get(`/reviews/${productId}`, { params });
    return res.data;
  },

  async getMyReviews() {
    const res = await api.get('/reviews/my-reviews');
    return res.data;
  },

  async createReview(payload) {
    const res = await api.post('/reviews', payload);
    return res.data;
  },

  async updateReview(reviewId, payload) {
    const res = await api.put(`/reviews/${reviewId}`, payload);
    return res.data;
  },

  async deleteReview(reviewId) {
    const res = await api.delete(`/reviews/${reviewId}`);
    return res.data;
  },

  async analyzeSentiment(reviewText) {
    const res = await api.post('/ai/analyze-sentiment', { reviewText });
    return res.data;
  },

  async predictSvm(reviewText) {
    const res = await api.post('/ai/predict-svm', { reviewText });
    return res.data;
  },

  async analyzeReview(reviewText) {
    const res = await api.post('/ai/analyze-review', { reviewText });
    return res.data;
  },

  async getProductSentiment(productId) {
    const res = await api.get(`/ai/product-sentiment/${productId}`);
    return res.data;
  },

  async getModelEvaluation() {
    const res = await api.get('/ai/model-metrics');
    return res.data;
  },

  async detectFakeReview(reviewText) {
    const res = await api.post('/ai/detect-fake-review', { reviewText });
    return res.data;
  },

  async getProductInsights(productId) {
    const res = await api.get(`/ai/product-insights/${productId}`);
    return res.data;
  },

  async smartAnalyze(payload) {
    const isFormData = payload instanceof FormData;
    const res = await api.post('/ai/smart-analyze', payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return res.data;
  },

  async createPriceAlert(payload) {
    const res = await api.post('/ai/price-alerts', payload);
    return res.data;
  },

  async getPriceAlerts(email = '') {
    const res = await api.get('/ai/price-alerts', {
      params: email ? { email } : undefined,
    });
    return res.data;
  },
};

export default reviewService;
