import axios from 'axios';
import config from '../config/environment';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: config.api.baseURL,
  timeout: config.api.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Don't force-redirect on 401 — let the React session context handle auth state
    // A hard window.location.href redirect here would wipe state and cause reload loops
    return Promise.reject(error);
  }
);

// Helper: retry once on network errors (Render cold start)
async function retryOnceOnNetworkError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    if (err.code === 'ERR_NETWORK') {
      await new Promise(r => setTimeout(r, 1500));
      return await fn();
    }
    throw err;
  }
}

// Admin API endpoints
export const adminAPI = {
  // Login
  login: (credentials: { email: string; password: string }) =>
    // Admin login is handled at /admin/login (not /auth/admin/login)
    retryOnceOnNetworkError(() => api.post('/admin/login', credentials)),

  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),

  // Earnings
  getEarnings: (params?: { period?: string }) => api.get('/admin/earnings', { params }),

  // Restaurants
  getRestaurants: (params?: { limit?: number; page?: number }) =>
    api.get('/admin/restaurants', { params }),
  updateRestaurant: (id: string, data: any) =>
    api.put(`/admin/restaurants/${id}`, data),
  deleteRestaurant: (id: string) =>
    api.delete(`/admin/restaurants/${id}`),

  // Customers
  getCustomers: () => api.get('/admin/customers'),
  toggleCustomerStatus: (id: string) => api.put(`/admin/customers/${id}/toggle-status`),

  // Orders
  getOrders: (params?: { status?: string; limit?: number; page?: number; restaurantId?: string }) =>
    api.get('/admin/orders', { params }),
  updateOrder: (id: string, data: any) =>
    api.put(`/admin/orders/${id}`, data),
  deleteOrder: (id: string) =>
    api.delete(`/admin/orders/${id}`),
  assignDelivery: (orderId: string, deliveryPersonId: string) =>
    api.post(`/admin/orders/${orderId}/assign-delivery`, { deliveryPersonId }),

  // Users
  getUsers: (params?: { role?: string; limit?: number; page?: number }) =>
    api.get('/admin/users', { params }),
  getUserStats: (id: string, role: string) =>
    api.get(`/admin/users/${id}/stats`, { params: { role } }),
  updateUser: (id: string, data: any) =>
    api.put(`/admin/users/${id}`, data),
  deleteUser: (id: string, role: string) =>
    api.delete(`/admin/users/${id}`, {
      data: { role },
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    }),

  // ─── NEW ADMIN APIS ───────────────────────────────────────────────────────

  // Create Vendor (admin only — creates vendor + restaurant together)
  createVendor: (data: {
    name: string; email: string; phone: string; password: string;
    restaurantName: string; restaurantAddress?: string; cuisine?: string;
    lat?: number | string; lng?: number | string;
  }) => api.post('/admin/create-vendor', data),

  // Create Delivery Boy (admin only)
  createDelivery: (data: {
    name: string; email: string; phone: string; password: string; vehicleNumber: string;
  }) => api.post('/admin/create-delivery', data),

  // Reset password for vendor or delivery
  resetUserPassword: (id: string, role: 'vendor' | 'delivery', newPassword: string) =>
    api.post('/admin/reset-password', { id, role, newPassword }),

  // Add restaurant (for existing vendor)
  addRestaurant: (data: {
    name: string; cuisine: string; vendorId: string; phone: string; email?: string; address?: string;
  }) => api.post('/admin/restaurants', data),

  // Onboarding
  getPendingOnboarding: () => api.get('/admin/onboarding/pending'),
  updateOnboardingStatus: (id: string, role: string, action: 'approve' | 'reject') => 
    api.put(`/admin/onboarding/${id}/${role}/${action}`),

  // Get restaurant menu
  getRestaurantMenu: (id: string) => api.get(`/admin/restaurants/${id}/menu`),

  // Add menu item (with optional image — uses FormData)
  addMenuItem: (restaurantId: string, formData: FormData) =>
    api.post(`/admin/restaurants/${restaurantId}/menu`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  // Update menu item (with optional image — uses FormData)
  updateMenuItem: (restaurantId: string, itemId: string, formData: FormData) =>
    api.put(`/admin/restaurants/${restaurantId}/menu/${itemId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  // Delete menu item
  deleteMenuItem: (restaurantId: string, itemId: string) =>
    api.delete(`/admin/restaurants/${restaurantId}/menu/${itemId}`),

  // Upload restaurant image
  uploadRestaurantImage: (restaurantId: string, formData: FormData) =>
    api.post(`/admin/restaurants/${restaurantId}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  // Get all vendors (for dropdowns)
  getVendors: () => api.get('/admin/users?role=vendor&limit=100'),

  // ─── OFFERS & BANNERS ───────────────────────────────────────────────────
  getOffers: () => api.get('/admin/offers'),
  getActiveOffers: () => api.get('/admin/offers/active'),
  createOffer: (data: any) => api.post('/admin/offers', data),
  updateOffer: (id: string, data: any) => api.put(`/admin/offers/${id}`, data),
  deleteOffer: (id: string) => api.delete(`/admin/offers/${id}`),

  getBanners: () => api.get('/banners/admin'),
  createBanner: (data: FormData | Record<string, unknown>) =>
    api.post('/banners/admin', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined),
  updateBanner: (id: string, data: FormData | Record<string, unknown>) =>
    api.put(`/banners/admin/${id}`, data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined),
  deleteBanner: (id: string) => api.delete(`/banners/admin/${id}`),

  // ─── GAON MART (GROCERY) ────────────────────────────────────────────
  getGroceryCategories: () => api.get('/grocery/admin/categories'),
  createGroceryCategory: (data: FormData) =>
    api.post('/grocery/admin/categories', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateGroceryCategory: (id: string, data: FormData) =>
    api.put(`/grocery/admin/categories/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteGroceryCategory: (id: string) => api.delete(`/grocery/admin/categories/${id}`),

  getGroceryItems: () => api.get('/grocery/admin/items'),
  createGroceryItem: (data: FormData) =>
    api.post('/grocery/admin/items', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateGroceryItem: (id: string, data: FormData) =>
    api.put(`/grocery/admin/items/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteGroceryItem: (id: string) => api.delete(`/grocery/admin/items/${id}`),

  // ─── LIVE TRACKING ──────────────────────────────────────────────────
  getDeliveryLocations: () => api.get('/admin/delivery-locations'),

  // ─── SUPPORT TICKETS (Backed by MongoDB SupportTicket model) ────────
  getSupportTickets: (status?: string) =>
    api.get('/admin/support', { params: status && status !== 'all' ? { status } : undefined }),
  updateSupportTicket: (id: string, data: { status?: 'open' | 'in_progress' | 'closed'; adminReply?: string }) =>
    api.patch(`/admin/support/${id}`, data),
  deleteSupportTicket: (id: string) => api.delete(`/admin/support/${id}`),

  // ─── HYPERLOCAL ZONES & CITY LAUNCH ─────────────────────────────────
  getZones: () => api.get('/admin/zones'),
  createZone: (data: any) => api.post('/admin/zones', data),
  updateZone: (id: string, data: any) => api.put(`/admin/zones/${id}`, data),
  updateZoneStatus: (id: string, status: 'draft' | 'coming_soon' | 'live' | 'paused', force = false) =>
    api.patch(`/admin/zones/${id}/status`, { status, force }),
  toggleZoneServices: (
    id: string,
    data: { foodEnabled?: boolean; martEnabled?: boolean; foodRadiusKm?: number | null; martRadiusKm?: number | null }
  ) => api.patch(`/admin/zones/${id}/services`, data),
  deleteZone: (id: string) => api.delete(`/admin/zones/${id}`),
  getZoneReadiness: (id: string) => api.get(`/admin/zones/${id}/readiness`),
  autoAssignZones: () => api.post('/admin/zones/auto-assign'),
  assignRestaurantZone: (restaurantId: string, zoneId: string | null) =>
    api.patch('/admin/zones/assign-restaurant', { restaurantId, zoneId }),
  assignRiderZone: (deliveryPersonId: string, zoneId: string | null) =>
    api.patch('/admin/zones/assign-rider', { deliveryPersonId, zoneId }),
  getRecommendedRiders: (zoneId: string, params?: { lat?: number; lng?: number }) =>
    api.get(`/admin/zones/${zoneId}/recommended-riders`, { params }),
  checkZoneServiceability: (lat: number, lng: number) =>
    api.get('/zones/check', { params: { lat, lng } }),

  // ─── DISPUTES & REFUNDS ─────────────────────────────────────────────
  getDisputes: () => api.get('/admin/disputes'),
  updateRefundStatus: (orderId: string, data: { refundStatus?: string, disputeNotes?: string }) => 
    api.post(`/admin/orders/${orderId}/refund`, data),

  // ─── BROADCAST NOTIFICATIONS ────────────────────────────────────────
  getBroadcastNotifications: () => api.get('/admin/notifications'),
  sendBroadcastNotification: (data: { title: string, message: string, targetAudience: string }) => 
    api.post('/admin/notifications', data),

  // ─── COUPONS ──────────────────────────────────────────────────
  getCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data: any) => api.post('/admin/coupons', data),
  updateCoupon: (id: string, data: any) => api.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id: string) => api.delete(`/admin/coupons/${id}`),

  // ─── VENDOR LIVE TOGGLE ────────────────────────────────────────
  toggleVendorLive: (vendorId: string) => api.post(`/admin/vendors/${vendorId}/toggle-live`),

  // ─── CUSTOMER OTP TOOLS (Support) ─────────────────────────────
  getCustomerOTP: (phone: string) => api.get('/admin/customers/otp', { params: { phone } }),
  generateCustomerOTP: (phone: string) => api.post('/admin/customers/generate-otp', { phone }),

  // ─── ANALYTICS ────────────────────────────────────────────────
  getAnalytics: () => api.get('/admin/dashboard'),
  getOrdersData: (params?: any) => api.get('/admin/orders', { params }),

  // ─── APP CONFIG & PAYOUTS ─────────────────────────────────────
  getConfig: () => api.get('/admin/config'),
  updateConfig: (data: any) => api.put('/admin/config', data),

  getPayouts: (status?: string, role?: string) => {
    let url = '/admin/payouts';
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (role) params.append('role', role);
    if (params.toString()) url += `?${params.toString()}`;
    return api.get(url);
  },
  markPayoutPaid: (payoutId: string, transactionRef: string, notes?: string) => 
    api.post('/admin/payouts/mark-paid', { payoutId, transactionRef, notes }),
    
  // New Order-level Settlement APIs
  getVendorSettlementOrders: (vendorId: string) => 
    api.get(`/admin/vendor-orders/${vendorId}`),
  settleVendorOrders: (orderIds: string[]) => 
    api.post('/admin/vendor-orders/settle', { orderIds }),

  // ─── SUB-ADMINS ────────────────────────────────────────────────
  getSubAdmins: () => api.get('/admin/admins'),
  createSubAdmin: (data: any) => api.post('/admin/admins', data),
  updateSubAdmin: (id: string, data: any) => api.put(`/admin/admins/${id}`, data),
  deleteSubAdmin: (id: string) => api.delete(`/admin/admins/${id}`),

  // ─── AUDIT LOGS ────────────────────────────────────────────────
  getAuditLogs: () => api.get('/admin/audit-logs'),

  // ─── AFFILIATES ────────────────────────────────────────────────
  getAffiliates: () => api.get('/admin/affiliates'),
  createAffiliate: (data: any) => api.post('/admin/affiliates', data),
  getAffiliate: (id: string) => api.get(`/admin/affiliates/${id}`),
  updateAffiliate: (id: string, data: any) => api.put(`/admin/affiliates/${id}`, data),
  deleteAffiliate: (id: string) => api.delete(`/admin/affiliates/${id}`),
  payoutAffiliate: (id: string, data: { amount?: number; transactionRef?: string; notes?: string }) =>
    api.post(`/admin/affiliates/${id}/payout`, data),
  getAffiliateOrders: (id: string) => api.get(`/admin/affiliates/${id}/orders`),
};


// Auth API endpoints (matched to real backend /api/auth/* routes)
export const authAPI = {
  registerCustomer: (data: any) => api.post('/auth/customer/register', data),
  loginCustomer: (data: any) => api.post('/auth/customer/login', data),
  registerVendor: (data: any) => api.post('/auth/vendor/register', data),
  loginVendor: (data: any) => api.post('/auth/vendor/login', data),
  registerDelivery: (data: any) => api.post('/auth/delivery/register', data),
  loginDelivery: (data: any) => api.post('/auth/delivery/login', data),
};

export default api;