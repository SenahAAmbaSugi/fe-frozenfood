// lib/stores.js
import { writable } from 'svelte/store';

// Frozen foods data
export const frozenFoods = writable([]);
export const loading = writable(false);
export const error = writable(null);

// Toast notifications
export const toast = writable({
  show: false,
  message: '',
  type: 'success' // success, error
});

// Helper functions
export const showToast = (message, type = 'success') => {
  toast.set({
    show: true,
    message,
    type
  });
};

export const setLoading = (isLoading) => {
  loading.set(isLoading);
};

export const setError = (errorMessage) => {
  error.set(errorMessage);
  if (errorMessage) {
    showToast(errorMessage, 'error');
  }
};