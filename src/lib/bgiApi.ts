/**
 * Abstracted Business Growth Intelligence (BGI) API Repository.
 *
 * In Local Development Mode, all calls go to the local Node + SQLite server (/api/*).
 * When migrating to Supabase later, only the adapter implementation in this file
 * needs to be swapped — pages and business logic remain unchanged.
 */

import { BGI_FALLBACK_CATALOG } from './bgiFallbackCatalog';
import { handleFallbackRequest } from './bgiLocalFallback';

const TOKEN_KEY = 'aadvik_bgi_token';

export function getBgiToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function setBgiToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getBgiToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response | null = null;
  try {
    res = await fetch(path, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    const parsedBody = options.body ? JSON.parse(String(options.body)) : {};
    return (await handleFallbackRequest(path, options.method || 'GET', parsedBody)) as T;
  }

  // On static hosts (e.g., Vercel preview without /api backend), /api/* returns 404 or HTML.
  const contentType = res.headers.get('content-type') || '';
  if (res.status === 404 || (!res.ok && !contentType.includes('application/json'))) {
    const parsedBody = options.body ? JSON.parse(String(options.body)) : {};
    return (await handleFallbackRequest(path, options.method || 'GET', parsedBody)) as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const bgiApi = {
  // Public catalog (falls back to static catalog if /api is unavailable on static preview hosts)
  getCatalog: async () => {
    try {
      const data = await request('/api/public/catalog');
      if (data && Array.isArray(data.categories) && data.categories.length > 0) {
        return data;
      }
      return BGI_FALLBACK_CATALOG;
    } catch {
      return BGI_FALLBACK_CATALOG;
    }
  },
  submitSaasEnquiry: (payload: any) =>
    request('/api/public/saas-enquiry', { method: 'POST', body: JSON.stringify(payload) }),

  // Auth
  me: () => request('/api/auth/me'),
  login: (email: string, password: string) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (payload: any) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  // Profile
  getProfile: () => request('/api/profile'),
  saveProfile: (payload: any) =>
    request('/api/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Assessments
  getQuestionnaire: (categoryId: string) =>
    request(`/api/assessments/questionnaire?category_id=${encodeURIComponent(categoryId)}`),
  getSubmissions: () => request('/api/assessments/submissions'),
  createSubmission: (categoryId: string) =>
    request('/api/assessments/submissions', { method: 'POST', body: JSON.stringify({ category_id: categoryId }) }),
  getSubmission: (id: string) => request(`/api/assessments/submissions/${encodeURIComponent(id)}`),
  saveAnswers: (id: string, answers: Record<string, string>, currentSectionIndex: number) =>
    request(`/api/assessments/submissions/${encodeURIComponent(id)}/answers`, {
      method: 'PUT',
      body: JSON.stringify({ answers, current_section_index: currentSectionIndex }),
    }),
  submitAssessment: (id: string, answers: Record<string, string>) =>
    request(`/api/assessments/submissions/${encodeURIComponent(id)}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),

  // Reports & History
  getReports: (userId?: string) =>
    request(userId ? `/api/reports?user_id=${encodeURIComponent(userId)}` : '/api/reports'),
  getReport: (id: string) => request(`/api/reports/${encodeURIComponent(id)}`),

  // Roadmap & Tasks
  getRoadmap: (userId?: string) =>
    request(userId ? `/api/roadmap?user_id=${encodeURIComponent(userId)}` : '/api/roadmap'),
  addRoadmapTask: (payload: any) =>
    request('/api/roadmap/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTaskStatus: (id: string, status: 'todo' | 'in_progress' | 'completed') =>
    request(`/api/roadmap/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Payments (Mock Razorpay Dev Gateway)
  validateCoupon: (code: string) =>
    request('/api/payments/validate-coupon', { method: 'POST', body: JSON.stringify({ code }) }),
  createOrder: (planId: string, couponCode?: string) =>
    request('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ plan_id: planId, coupon_code: couponCode }),
    }),
  verifyPayment: (payload: { order_id: string; mock_signature?: string; simulate?: 'success' | 'failed'; reason?: string }) =>
    request('/api/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),
  getPaymentHistory: () => request('/api/payments/history'),

  // Bookings, Support, Notifications
  getBookings: () => request('/api/bookings'),
  createBooking: (payload: any) =>
    request('/api/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  getSupport: () => request('/api/support'),
  createSupport: (payload: any) =>
    request('/api/support', { method: 'POST', body: JSON.stringify(payload) }),
  getNotifications: () => request('/api/notifications'),
  markAllNotificationsRead: () => request('/api/notifications/read-all', { method: 'POST' }),

  // Dashboards
  getCustomerDashboard: () => request('/api/dashboard/customer'),
  getConsultantOverview: () => request('/api/consultant/overview'),
  getConsultantCustomer: (id: string) => request(`/api/consultant/customers/${encodeURIComponent(id)}`),
  addClientNote: (customerId: string, noteText: string, noteType = 'consultation') =>
    request(`/api/consultant/customers/${encodeURIComponent(customerId)}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note_text: noteText, note_type: noteType }),
    }),

  // Admin
  getAdminOverview: () => request('/api/admin/overview'),
  createCategory: (payload: any) =>
    request('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  createQuestion: (payload: any) =>
    request('/api/admin/questions', { method: 'POST', body: JSON.stringify(payload) }),
  updatePlan: (id: string, payload: any) =>
    request(`/api/admin/plans/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateSection: (id: string, payload: any) =>
    request(`/api/admin/sections/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  assignConsultant: (consultantId: string, customerId: string) =>
    request('/api/admin/assignments', { method: 'POST', body: JSON.stringify({ consultant_id: consultantId, customer_id: customerId }) }),
  createCoupon: (payload: any) =>
    request('/api/admin/coupons', { method: 'POST', body: JSON.stringify(payload) }),
  updatePaymentStatus: (id: string, status: string) =>
    request(`/api/admin/payments/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  createRule: (payload: any) =>
    request('/api/admin/rules', { method: 'POST', body: JSON.stringify(payload) }),
};
