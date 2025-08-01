// lib/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export const frozenFoodAPI = {
  // Get all frozen foods with optional filters
  async getAll(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.category) params.append('category', filters.category);
    if (filters.status) params.append('status', filters.status);
    if (filters.in_stock !== undefined) params.append('in_stock', filters.in_stock);
    if (filters.not_expired !== undefined) params.append('not_expired', filters.not_expired);
    
    const url = params.toString() ? `/frozen-foods?${params.toString()}` : '/frozen-foods';
    const response = await api.get(url);
    return response.data;
  },

  // Get single frozen food by ID
  async getById(id) {
    const response = await api.get(`/frozen-foods/${id}`);
    return response.data;
  },

  // Create new frozen food
  async create(data) {
    const response = await api.post('/frozen-foods', data);
    return response.data;
  },

  // Update frozen food
  async update(id, data) {
    const response = await api.put(`/frozen-foods/${id}`, data);
    return response.data;
  },

  // Delete frozen food
  async delete(id) {
    const response = await api.delete(`/frozen-foods/${id}`);
    return response.data;
  },

  // Update stock
  async updateStock(id, action, quantity) {
    const response = await api.post(`/frozen-foods/${id}/update-stock`, {
      action,
      quantity
    });
    return response.data;
  },

  // Get categories
  async getCategories() {
    const response = await api.get('/frozen-foods-categories');
    return response.data;
  },

  // Get products by category
  async getByCategory(category) {
    return this.getAll({ category });
  },

  // Get products in stock
  async getInStock() {
    return this.getAll({ in_stock: true });
  },

  // Get products not expired
  async getNotExpired() {
    return this.getAll({ not_expired: true });
  }
};

export default api;