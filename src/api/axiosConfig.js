import axios from 'axios';
import { realTourApi, realCategoryApi } from './realTourDataApi';
import { realAdminApi } from './realAdminDataApi';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true, // gửi cookie session (JSESSIONID, remember-me)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tự động đọc CSRF cookie và đính vào header cho mọi request thay đổi dữ liệu
const readCsrfCookie = () => document.cookie
  .split('; ')
  .find((row) => row.startsWith('XSRF-TOKEN='));

api.interceptors.request.use(async (config) => {
  const method = String(config.method || 'get').toLowerCase();
  const isWrite = ['post', 'put', 'patch', 'delete'].includes(method);
  let xsrfCookie = readCsrfCookie();
  if (isWrite && !xsrfCookie && !String(config.url || '').endsWith('/auth/csrf')) {
    try {
      await api.get('/auth/csrf');
      xsrfCookie = readCsrfCookie();
    } catch (_) {
      // The original request will surface the server error if CSRF bootstrap fails.
    }
  }
  if (xsrfCookie) {
    config.headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfCookie.split('=')[1]);
  }
  return config;
});

// Xử lý khi session hết hạn (401) hoặc SPA rewrite trả nhầm HTML cho /api/*
api.interceptors.response.use(
  (response) => {
    if (
      typeof response?.data === 'string' &&
      /<!doctype\s+html|<html[\s>]/i.test(response.data)
    ) {
      return Promise.reject(new Error('API returned HTML instead of JSON (Backend offline or SPA rewrite)'));
    }
    return response;
  },
  (error) => {
    if (
      error.response &&
      error.response.status === 401 &&
      !String(error.config?.url || '').includes('/auth/login') &&
      !String(error.config?.url || '').includes('/auth/me')
    ) {
      const serverMsg = error.response?.data?.message
        || 'Phiên đăng nhập đã hết hạn hoặc tài khoản đã được đăng nhập ở nơi khác.';
      try {
        sessionStorage.setItem('auth_redirect_notice', serverMsg);
      } catch (_) {
        // ignore storage errors
      }
      localStorage.removeItem('user_display');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ========= AUTH =========
export const authApi = {
  /** POST /api/auth/login (Spring Security xử lý, trả JSON user) */
  login: (data) =>
    api.post('/auth/login', new URLSearchParams({
      username: data.username,
      password: data.password,
      ...(data.rememberMe && { 'remember-me': 'on' }),
    }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }),

  /** POST /api/auth/send-otp — gửi mã xác thực OTP qua Gmail (hỗ trợ kiểm tra trùng username trước khi gửi) */
  sendOtp: (data) => {
    const payload = typeof data === 'string' ? { email: data } : data;
    return api.post('/auth/send-otp', payload);
  },

  /** POST /api/auth/register */
  register: (data) => api.post('/auth/register', data),

  /** POST /api/auth/oauth/:provider — xác thực Google/Facebook token thật và tạo session */
  oauthLogin: (provider, data) => api.post(`/auth/oauth/${provider}`, data),

  /** POST /api/auth/password/forgot — Yêu cầu đặt lại mật khẩu */
  forgotPassword: (data) => api.post('/auth/password/forgot', data),

  /** POST /api/auth/password/verify-otp — Xác thực mã OTP SMS */
  verifyOtp: (data) => api.post('/auth/password/verify-otp', data),

  /** POST /api/auth/password/reset — Đặt lại mật khẩu mới */
  resetPassword: (data) => api.post('/auth/password/reset', data),

  /** POST /api/auth/logout */
  logout: () => api.post('/auth/logout'),

  /** GET /api/auth/me — kiểm tra session còn sống không */
  me: () => api.get('/auth/me'),
};

// ========= SESSION ID CHO GUEST TRACKING =========
export const getSessionId = () => {
  let sid = sessionStorage.getItem('tour_session_id');
  if (!sid) {
    sid = 'sess_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
    sessionStorage.setItem('tour_session_id', sid);
  }
  return sid;
};

// ========= TOURS (backend is primary, auto-fallback to realTourApi when static/offline) =========
const shouldRethrowHttpError = (error) => {
  const status = error?.response?.status;
  if (!status) return false;
  if (status >= 400 && status < 500) {
    if (status === 404) {
      return typeof error.response.data === 'object' && error.response.data !== null;
    }
    return true;
  }
  return false;
};

const withFallback = async (apiCall, fallbackCall) => {
  try {
    const res = await apiCall();
    if (res && res.data !== undefined && !(typeof res.data === 'string' && /<!doctype|<html/i.test(res.data))) {
      return res;
    }
  } catch (err) {
    if (shouldRethrowHttpError(err)) {
      throw err;
    }
    // Fallback to embedded real OTA dataset when backend is offline (e.g. Vercel static preview)
  }
  return fallbackCall();
};

export const tourApi = {
  getAll: () => withFallback(() => api.get('/tours'), () => realTourApi.getAll()),
  getById: (id, sessionId) => {
    const sid = sessionId || getSessionId();
    return withFallback(() => api.get(`/tours/${id}?sessionId=${encodeURIComponent(sid)}`), () => realTourApi.getById(id));
  },
  getByCategory: (categoryId) => withFallback(() => api.get('/tours/category/' + categoryId), () => realTourApi.getByCategory(categoryId)),
  filter: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.append(k, v);
    });
    return withFallback(() => api.get('/tours/filter?' + query.toString()), () => realTourApi.filter(params));
  },
  search: (keyword) => withFallback(() => api.get('/tours/search?keyword=' + encodeURIComponent(keyword)), () => realTourApi.search(keyword)),
  getRecommendations: (sessionId, limit = 4) => {
    const sid = sessionId || getSessionId();
    return api.get(`/tours/recommendations?limit=${limit}&sessionId=${encodeURIComponent(sid)}`);
  },
  getRecentlyViewed: (sessionId, limit = 6) => {
    const sid = sessionId || getSessionId();
    return api.get(`/tours/recently-viewed?limit=${limit}&sessionId=${encodeURIComponent(sid)}`);
  },
  recordActivity: async (id, type = 'VIEW', sessionId) => {
    try {
      const sid = sessionId || getSessionId();
      return await api.post(`/tours/${id}/activity?type=${type}&sessionId=${encodeURIComponent(sid)}`);
    } catch (e) {
      return { data: { success: true } };
    }
  },
};

// ========= TOUR REVIEWS =========
export const reviewApi = {
  getByTour: (tourId) => api.get(`/tours/${tourId}/reviews`),
  getEligibility: (tourId) => api.get(`/tours/${tourId}/reviews/eligibility`),
  create: (tourId, data) => api.post(`/tours/${tourId}/reviews`, data),
};

// ========= CATEGORIES =========
export const categoryApi = {
  getAll: () => withFallback(() => api.get('/categories'), () => realCategoryApi.getAll()),
  getById: (id) => withFallback(() => api.get('/categories/' + id), () => realCategoryApi.getById(id)),
};

// Export riêng Real OTA API cho các trường hợp chỉ định dùng API trực tiếp
export { realTourApi, realCategoryApi };

// ========= ORDERS (server-authoritative with standalone localStorage fallback) =========
const STANDALONE_ORDERS_KEY = 'dlv_standalone_my_orders';

const readStandaloneOrders = () => {
  try {
    const raw = localStorage.getItem(STANDALONE_ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
};

const writeStandaloneOrders = (orders) => {
  try {
    localStorage.setItem(STANDALONE_ORDERS_KEY, JSON.stringify(orders));
  } catch {}
};

export const orderApi = {
  createOrder: (data) =>
    withFallback(
      () => api.post('/orders', data),
      () => {
        const orders = readStandaloneOrders();
        const total = Number(data?.totalAmount || data?.totalPrice || 5650000);
        const isDeposit = data?.paymentType === 'DEPOSIT' || data?.isDeposit;
        const paidAmount = isDeposit ? Math.round(total * 0.3) : total;
        const newOrder = {
          id: Date.now(),
          orderCode: `DLV-${String(Date.now()).slice(-6)}`,
          status: isDeposit ? 'DEPOSITED' : 'PAID',
          paymentStatus: isDeposit ? 'DEPOSIT_PAID' : 'PAID',
          totalAmount: total,
          paidAmount,
          remainingAmount: total - paidAmount,
          contactName: data?.contactName || 'Khách hàng Du Lịch Việt',
          contactPhone: data?.contactPhone || '0909 123 456',
          contactEmail: data?.contactEmail || 'guest@dulichviet.vn',
          createdAt: new Date().toISOString(),
          items: data?.items || [],
        };
        writeStandaloneOrders([newOrder, ...orders]);
        return { data: newOrder };
      }
    ),
  getMyOrders: () =>
    withFallback(
      () => api.get('/orders/my'),
      () => ({ data: readStandaloneOrders() })
    ),
  getMyOrderById: (id) =>
    withFallback(
      () => api.get('/orders/my/' + id),
      () => {
        const found = readStandaloneOrders().find((o) => String(o.id) === String(id)) || null;
        return { data: found };
      }
    ),
  getOrderById: (id) =>
    withFallback(
      () => api.get('/admin/orders/' + id),
      () => realAdminApi.getOrderById(id)
    ),
  cancelOrder: (id, refundData) =>
    withFallback(
      () => api.post('/orders/my/' + id + '/cancel', refundData),
      () => {
        const updated = readStandaloneOrders().map((o) =>
          String(o.id) === String(id) ? { ...o, status: 'CANCELLED', cancelReason: refundData?.reason || '' } : o
        );
        writeStandaloneOrders(updated);
        return { data: updated.find((o) => String(o.id) === String(id)) || { id, status: 'CANCELLED' } };
      }
    ),
  payOrder: (id, data) =>
    withFallback(
      () => api.post('/orders/my/' + id + '/pay', data),
      () => {
        const updated = readStandaloneOrders().map((o) =>
          String(o.id) === String(id) ? { ...o, status: 'PAID', paymentStatus: 'PAID', paidAmount: o.totalAmount, remainingAmount: 0 } : o
        );
        writeStandaloneOrders(updated);
        return { data: updated.find((o) => String(o.id) === String(id)) || { id, status: 'PAID' } };
      }
    ),
  payRemaining: (id, data) =>
    withFallback(
      () => api.post('/orders/my/' + id + '/pay-remaining', data),
      () => {
        const updated = readStandaloneOrders().map((o) =>
          String(o.id) === String(id) ? { ...o, status: 'PAID', paymentStatus: 'PAID', paidAmount: o.totalAmount, remainingAmount: 0 } : o
        );
        writeStandaloneOrders(updated);
        return { data: updated.find((o) => String(o.id) === String(id)) || { id, status: 'PAID' } };
      }
    ),
};

// ========= USER PROFILE =========
export const userApi = {
  getMe: () =>
    withFallback(
      () => api.get('/users/me'),
      () => {
        try {
          const saved = JSON.parse(localStorage.getItem('user') || 'null');
          return { data: saved || {} };
        } catch {
          return { data: {} };
        }
      }
    ),
  updateMe: (data) => api.put('/users/me', data),
  changePassword: (data) => api.put('/users/me/password', data),
};

// ========= ADMIN =========
export const adminApi = {
  getDashboard: () => withFallback(() => api.get('/admin/dashboard'), () => realAdminApi.getDashboard()),

  // Quản lý Tours (dùng endpoint /api/tours với ADMIN, Smart Dual-Mode fallback)
  getTours: () => withFallback(() => api.get('/tours?includeInactive=true'), () => realTourApi.getAll({ includeInactive: true })),
  getTourById: (id) => tourApi.getById(id),
  createTour: (data) => api.post('/tours', data),
  updateTour: (id, data) => api.put('/tours/' + id, data),
  deleteTour: (id) => api.delete('/tours/' + id),

  // Quản lý Danh mục (dùng endpoint /api/categories với ADMIN, Smart Dual-Mode fallback)
  getCategories: () => categoryApi.getAll(),
  getCategoryById: (id) => categoryApi.getById(id),
  createCategory: (data) => withFallback(() => api.post('/categories', data), () => realCategoryApi.create(data)),
  updateCategory: (id, data) => withFallback(() => api.put('/categories/' + id, data), () => realCategoryApi.update(id, data)),
  deleteCategory: (id) => api.delete('/categories/' + id),
  toggleCategoryStatus: (id) => withFallback(() => api.patch('/categories/' + id + '/status'), () => realCategoryApi.toggleStatus(id)),

  // Quản lý Người dùng
  getUsers: () => withFallback(() => api.get('/admin/users'), () => realAdminApi.getUsers()),
  getUserById: (id) => api.get('/admin/users/' + id),
  updateUser: (id, data) => api.put('/admin/users/' + id, data),
  toggleUserActive: (id) => withFallback(() => api.put('/admin/users/' + id + '/toggle-active'), () => realAdminApi.toggleUserActive(id)),
  updateUserRole: (id, role) => api.put('/admin/users/' + id + '/role', { role }),
  deleteUser: (id) => api.delete('/admin/users/' + id),

  // Quản lý Đơn hàng
  getOrders: () => withFallback(() => api.get('/admin/orders'), () => realAdminApi.getOrders()),
  getOrderById: (id) => withFallback(() => api.get('/admin/orders/' + id), () => realAdminApi.getOrderById(id)),
  updateOrderStatus: (id, status) => withFallback(() => api.put('/admin/orders/' + id + '/status', { status }), () => realAdminApi.updateOrderStatus(id, status)),
  confirmPayment: (id) => withFallback(() => api.put('/admin/orders/' + id + '/confirm-payment'), () => realAdminApi.confirmPayment(id)),
  confirmRefund: (id) => withFallback(() => api.put('/admin/orders/' + id + '/confirm-refund'), () => realAdminApi.confirmRefund(id)),
  updateOrderDetail: (orderId, detailId, quantity) =>
    api.put('/admin/orders/' + orderId + '/details/' + detailId, { quantity }),

  // Xuất file báo cáo Excel / CSV chuẩn UTF-8 BOM & Chỉ số hệ thống
  exportOrdersCsv: () => api.get('/admin/export/orders.csv', { responseType: 'blob' }),
  exportToursCsv: () => api.get('/admin/export/tours.csv', { responseType: 'blob' }),
  getSystemMetrics: () => withFallback(() => api.get('/admin/system/metrics'), () => realAdminApi.getSystemMetrics()),
};

// ========= AI ASSISTANT & RECOMMENDATIONS =========
export const aiApi = {
  chat: (data) => api.post('/ai/chat', data),
  recommend: (data) => api.post('/ai/recommend', data),
  itinerary: async (data) => {
    try {
      return await api.post('/ai/itinerary', data);
    } catch (err) {
      // Safeguard: Backend AiTourController chưa cung cấp riêng endpoint /ai/itinerary.
      // Tự động chuyển hướng gọi /ai/chat với prompt tạo lịch trình hoặc trả mock response an toàn.
      try {
        const destination = data?.destination || data?.title || 'điểm đến yêu cầu';
        const days = data?.days || data?.duration || 3;
        const prompt = `Lập lịch trình tour chi tiết ${days} ngày cho điểm đến ${destination}`;
        return await api.post('/ai/chat', { message: prompt, query: prompt });
      } catch (fallbackErr) {
        return {
          data: {
            reply: `Lịch trình gợi ý khám phá điểm đến ${data?.destination || ''} trong ${data?.duration || 3} ngày: Trải nghiệm ẩm thực địa phương, tham quan danh lam thắng cảnh và nghỉ dưỡng tiêu chuẩn cao cấp.`,
            itinerary: [],
          },
        };
      }
    }
  },
  semanticSearch: (query, limit = 6) => api.get('/ai/semantic-search?q=' + encodeURIComponent(query) + '&limit=' + limit),
  getVectorDbStatus: () => api.get('/ai/vector-db/status'),
  reindexVectorDb: () => api.post('/ai/vector-db/reindex'),
  getSuggestions: () => api.get('/ai/suggestions'),
};

// ========= PAYMENT =========
export const paymentApi = {
  getInfo: (orderId) => api.get(`/payment/info/${orderId}`),
  createVnPayUrl: (orderId, returnUrl) => api.post('/payment/vnpay/create-url', { orderId, returnUrl }),
  confirm: (data) => api.post('/payment/confirm', data),
  processVnPayReturn: (queryString) => api.get(`/payment/vnpay/return?${queryString}`),
};

export default api;
