import api from './api';

const productService = {
  async getProducts(params = {}) {
    const res = await api.get('/products', { params });
    return res.data;
  },

  async searchProducts(query, params = {}) {
    const res = await api.get('/products/search', {
      params: { q: query, ...params },
    });
    return res.data;
  },

  async getProductById(productId) {
    const res = await api.get(`/products/${productId}`);
    return res.data;
  },

  async getProductsByCategory(categoryId, params = {}) {
    const res = await api.get(`/products/category/${categoryId}`, { params });
    return res.data;
  },

  async getBrands() {
    const res = await api.get('/products/brands');
    return res.data;
  },

  async createProduct(payload) {
    const isFormData = payload instanceof FormData;
    const res = await api.post('/products', payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return res.data;
  },

  async updateProduct(productId, payload) {
    const isFormData = payload instanceof FormData;
    const res = await api.put(`/products/${productId}`, payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return res.data;
  },

  async deleteProduct(productId) {
    const res = await api.delete(`/products/${productId}`);
    return res.data;
  },

  async compareProducts(productIds = [], externalProducts = []) {
    const res = await api.post('/products/compare', { productIds, externalProducts });
    return res.data;
  },

  async importExternalLink(payload) {
    const res = await api.post('/products/import-link', payload);
    return res.data;
  },

  async getCategories() {
    const res = await api.get('/categories');
    return res.data;
  },

  async createCategory(payload) {
    const isFormData = payload instanceof FormData;
    const res = await api.post('/categories', payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return res.data;
  },

  async updateCategory(categoryId, payload) {
    const isFormData = payload instanceof FormData;
    const res = await api.put(`/categories/${categoryId}`, payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return res.data;
  },

  async deleteCategory(categoryId) {
    const res = await api.delete(`/categories/${categoryId}`);
    return res.data;
  },
};

export default productService;
