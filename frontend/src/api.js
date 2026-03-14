/**
 * ============================================================
 * API.js - SINGLE FILE FOR ALL BACKEND API COMMUNICATION
 * ============================================================
 * 
 * All Axios calls to the Spring Boot backend live here.
 * Features:
 * - Axios instance with base URL
 * - JWT token injection via request interceptor
 * - 401 → auto redirect to login via response interceptor
 * - Organized by module (auth, items, users, stock, issues, etc.)
 * - Uses sessionStorage (per-tab) so each new tab requires login
 */

import axios from 'axios';

// ===========================
// AXIOS INSTANCE SETUP
// ===========================

/**
 * Create a centralized Axios instance.
 * All API requests go through this instance.
 */
const api = axios.create({
  baseURL: '/api', // Proxied to http://localhost:8080/api via Vite
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// ===========================
// REQUEST INTERCEPTOR
// ===========================
// Automatically attaches JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ===========================
// RESPONSE INTERCEPTOR
// ===========================
// Handle global errors like 401 (expired/invalid token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid → clear storage and redirect to login
      sessionStorage.removeItem('jwt_token');
      sessionStorage.removeItem('admin_info');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ===========================
// AUTH APIs
// ===========================

/**
 * Login admin and store JWT token.
 * @param {Object} credentials - { email, password }
 * @returns {Promise} Auth response with token
 */
export const loginApi = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  // Store token in sessionStorage (per-tab, not shared across tabs)
  sessionStorage.setItem('jwt_token', response.data.token);
  sessionStorage.setItem('admin_info', JSON.stringify({
    email: response.data.email,
    name: response.data.name,
    role: response.data.role,
  }));
  return response.data;
};

/**
 * Register a new admin account.
 * @param {Object} data - { name, email, password }
 */
export const registerAdminApi = async (data) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

/** Clear auth data from sessionStorage */
export const logoutApi = () => {
  sessionStorage.removeItem('jwt_token');
  sessionStorage.removeItem('admin_info');
};

/** Get current admin info from sessionStorage */
export const getCurrentAdmin = () => {
  const info = sessionStorage.getItem('admin_info');
  return info ? JSON.parse(info) : null;
};

/** Check if user is authenticated */
export const isAuthenticated = () => {
  return !!sessionStorage.getItem('jwt_token');
};

// ===========================
// ITEM (INVENTORY) APIs
// ===========================

/**
 * Get paginated list of inventory items.
 * @param {Object} params - { search, category, page, size, sortBy, sortDir }
 */
export const getItemsApi = async (params = {}) => {
  const response = await api.get('/items', { params });
  return response.data; // Paginated response
};

/** Get all items (for dropdowns in forms) */
export const getAllItemsApi = async () => {
  const response = await api.get('/items/all');
  return response.data;
};

/** Get single item by ID */
export const getItemApi = async (id) => {
  const response = await api.get(`/items/${id}`);
  return response.data;
};

/**
 * Create new inventory item.
 * @param {Object} data - { name, code, category, quantity, threshold }
 */
export const createItemApi = async (data) => {
  const response = await api.post('/items', data);
  return response.data;
};

/**
 * Update existing item.
 * @param {number} id - Item ID
 * @param {Object} data - Updated item data
 */
export const updateItemApi = async (id, data) => {
  const response = await api.put(`/items/${id}`, data);
  return response.data;
};

/** Delete item by ID */
export const deleteItemApi = async (id) => {
  const response = await api.delete(`/items/${id}`);
  return response.data;
};

/** Get low stock / out of stock items */
export const getLowStockItemsApi = async () => {
  const response = await api.get('/items/low-stock');
  return response.data;
};

// ===========================
// USER APIs
// ===========================

/**
 * Register a new lab user.
 * Branch validation (STUDENT/HOD required) handled by backend.
 * @param {Object} data - { name, idNumber, type, branch, mobile, gender }
 */
export const registerUserApi = async (data) => {
  const response = await api.post('/users', data);
  return response.data;
};

/**
 * Search user by institutional ID number.
 * Returns user if found, or 404 if not found.
 * @param {string} idNumber - User's institutional ID
 */
export const findUserByIdApi = async (idNumber) => {
  const response = await api.get('/users/lookup', { params: { idNumber } });
  return response.data;
};

// ===========================
// STOCK ENTRY APIs
// ===========================

/**
 * Create a stock entry with optional bill file.
 * Uses multipart/form-data to support file upload.
 * 
 * @param {Object} data - Stock entry data (see StockEntryRequest DTO)
 * @param {File|null} billFile - Optional bill image or PDF
 */
export const createStockEntryApi = async (data, billFile = null) => {
  const formData = new FormData();
  // JSON data as a string part
  formData.append('data', JSON.stringify(data));
  // Optional file attachment
  if (billFile) {
    formData.append('billFile', billFile);
  }

  const response = await api.post('/stock', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/** Get recent stock entries (last 10) for sidebar */
export const getRecentStockEntriesApi = async () => {
  const response = await api.get('/stock/recent');
  return response.data;
};

/** Get paginated stock entries */
export const getStockEntriesApi = async (params = {}) => {
  const response = await api.get('/stock', { params });
  return response.data;
};

// ===========================
// ISSUE RECORD APIs
// ===========================

/**
 * Issue an item to a user.
 * @param {Object} data - { itemId, userId, quantity, returnType, issueDate }
 */
export const issueItemApi = async (data) => {
  const response = await api.post('/issues', data);
  return response.data;
};

/**
 * Mark a RETURNABLE item as returned.
 * Backend will reject NON_RETURNABLE items.
 * @param {number} issueId - The issue record ID
 */
export const returnItemApi = async (issueId) => {
  const response = await api.put(`/issues/${issueId}/return`);
  return response.data;
};

/** Get all pending returns (RETURNABLE + ISSUED only) */
export const getPendingReturnsApi = async () => {
  const response = await api.get('/issues/pending-returns');
  return response.data;
};

// ===========================
// DASHBOARD APIs
// ===========================

/**
 * Get dashboard summary cards data.
 * Returns: totalStockUnits, lowStockItems, registeredUsers, pendingReturns, totalTransactions
 */
export const getDashboardSummaryApi = async () => {
  const response = await api.get('/dashboard/summary');
  return response.data;
};

/** Get items needing reorder (below threshold) */
export const getReorderItemsApi = async () => {
  const response = await api.get('/dashboard/reorder');
  return response.data;
};

/** Get pending returns for dashboard table */
export const getDashboardPendingReturnsApi = async () => {
  const response = await api.get('/dashboard/pending-returns');
  return response.data;
};

/** Get recent issue records for dashboard item history */
export const getRecentIssuesApi = async () => {
  const response = await api.get('/dashboard/recent-issues');
  return response.data;
};

// ===========================
// ANALYTICS APIs
// ===========================

/** Top 10 most issued items (bar chart data) */
export const getMostIssuedItemsApi = async () => {
  const response = await api.get('/analytics/most-issued');
  return response.data;
};

/** Issue counts by user type (pie chart data) */
export const getUsageByUserTypeApi = async () => {
  const response = await api.get('/analytics/user-type');
  return response.data;
};

/** Monthly stock received this year (line chart data) */
export const getMonthlyStockApi = async () => {
  const response = await api.get('/analytics/monthly-stock');
  return response.data;
};

/**
 * Trigger CSV export download.
 * Opens the export URL in a new tab to trigger download.
 */
export const exportCsvApi = () => {
  const token = sessionStorage.getItem('jwt_token');
  // Use direct URL with Authorization header via fetch
  return fetch('/api/analytics/export', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then((response) => {
    if (!response.ok) throw new Error('Export failed');
    return response.blob();
  }).then((blob) => {
    // Create a download link and click it
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'issue_records.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  });
};

// ===========================
// ADMIN MANAGEMENT APIs
// ===========================

/** Get all admin accounts */
export const getAdminsApi = async () => {
  const response = await api.get('/admins');
  return response.data;
};

/** Create a new admin account (or send approval request) */
export const createAdminApi = async (data) => {
  const response = await api.post('/admins', data);
  return response.data;
};

/** Delete an admin account (or send approval request) */
export const deleteAdminApi = async (id) => {
  const response = await api.delete(`/admins/${id}`);
  return response.data;
};

// ===========================
// APPROVAL APIs
// ===========================

/** Get pending approval requests (main admin only) */
export const getPendingApprovalsApi = async () => {
  const response = await api.get('/approvals/pending');
  return response.data;
};

/** Approve a pending request */
export const approveRequestApi = async (id) => {
  const response = await api.put(`/approvals/${id}/approve`);
  return response.data;
};

/** Reject a pending request */
export const rejectRequestApi = async (id) => {
  const response = await api.put(`/approvals/${id}/reject`);
  return response.data;
};

export default api;
