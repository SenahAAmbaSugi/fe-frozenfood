// lib/utils.js

/**
 * Format price to Indonesian Rupiah
 * @param {number} price 
 * @returns {string}
 */
export function formatPrice(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
}

/**
 * Format weight with appropriate unit
 * @param {number} weight - Weight in grams
 * @returns {string}
 */
export function formatWeight(weight) {
  if (weight >= 1000) {
    return `${(weight / 1000).toFixed(weight % 1000 === 0 ? 0 : 1)} kg`;
  }
  return `${weight} g`;
}

/**
 * Format date to local string
 * @param {string|Date} date 
 * @returns {string}
 */
export function formatDate(date) {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Check if a date is expired
 * @param {string|Date} expiryDate 
 * @returns {boolean}
 */
export function isExpired(expiryDate) {
  const today = new Date();
  const expiry = new Date(expiryDate);
  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);
  return expiry < today;
}

/**
 * Get days until expiry
 * @param {string|Date} expiryDate 
 * @returns {number}
 */
export function getDaysUntilExpiry(expiryDate) {
  const today = new Date();
  const expiry = new Date(expiryDate);
  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);
  
  const diffTime = expiry - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Get expiry status with color coding
 * @param {string|Date} expiryDate 
 * @returns {object}
 */
export function getExpiryStatus(expiryDate) {
  const daysLeft = getDaysUntilExpiry(expiryDate);
  
  if (daysLeft < 0) {
    return {
      status: 'expired',
      message: 'Expired',
      color: '#dc3545',
      bgColor: '#f8d7da'
    };
  } else if (daysLeft === 0) {
    return {
      status: 'expires-today',
      message: 'Expires Today',
      color: '#856404',
      bgColor: '#fff3cd'
    };
  } else if (daysLeft <= 7) {
    return {
      status: 'expires-soon',
      message: `Expires in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`,
      color: '#856404',
      bgColor: '#fff3cd'
    };
  } else {
    return {
      status: 'fresh',
      message: `Expires in ${daysLeft} days`,
      color: '#155724',
      bgColor: '#d4edda'
    };
  }
}

/**
 * Get category display name
 * @param {string} categoryKey 
 * @returns {string}
 */
export function getCategoryName(categoryKey) {
  const categories = {
    'meat': 'Meat & Poultry',
    'seafood': 'Seafood',
    'vegetables': 'Vegetables',
    'ready_meals': 'Ready Meals',
    'desserts': 'Desserts & Ice Cream',
    'snacks': 'Snacks & Appetizers'
  };
  
  return categories[categoryKey] || categoryKey;
}

/**
 * Debounce function
 * @param {Function} func 
 * @param {number} wait 
 * @returns {Function}
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Validate form data
 * @param {object} data 
 * @param {object} rules 
 * @returns {object}
 */
export function validateForm(data, rules) {
  const errors = {};

  for (const field in rules) {
    const rule = rules[field];
    const value = data[field];

    if (rule.required && (!value || (typeof value === 'string' && !value.trim()))) {
      errors[field] = `${rule.label || field} is required`;
      continue;
    }

    if (value && rule.type) {
      switch (rule.type) {
        case 'number':
          if (isNaN(value) || (rule.min !== undefined && Number(value) < rule.min)) {
            errors[field] = `${rule.label || field} must be a valid number${rule.min !== undefined ? ` (minimum ${rule.min})` : ''}`;
          }
          break;
        case 'date':
          if (rule.afterToday && new Date(value) <= new Date()) {
            errors[field] = `${rule.label || field} must be after today`;
          }
          break;
        case 'url':
          try {
            new URL(value);
          } catch {
            errors[field] = `${rule.label || field} must be a valid URL`;
          }
          break;
      }
    }

    if (value && rule.maxLength && value.length > rule.maxLength) {
      errors[field] = `${rule.label || field} must be less than ${rule.maxLength} characters`;
    }
  }

  return errors;
}

/**
 * Get tomorrow's date in YYYY-MM-DD format
 * @returns {string}
 */
export function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

/**
 * Capitalize first letter of each word
 * @param {string} str 
 * @returns {string}
 */
export function capitalize(str) {
  return str.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
}