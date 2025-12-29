import apiClient from './client';
import type {
  User,
  UserSettings,
  Property,
  Unit,
  Tenant,
  Lease,
  RentPayment,
  PaymentRecord,
  Transaction,
  TransactionCategory,
  MaintenanceRequest,
  MaintenanceComment,
  Document,
  DashboardSummary,
  PaginatedResponse,
} from '../types';

// ============ AUTH API ============
export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login/', { email, password }),

  register: (data: { email: string; password: string; first_name: string; last_name: string; phone?: string }) =>
    apiClient.post('/auth/register/', data),

  logout: () => apiClient.post('/auth/logout/'),

  refreshToken: (refresh: string) =>
    apiClient.post('/auth/refresh/', { refresh }),

  verifyEmail: (token: string) =>
    apiClient.post('/auth/email/verify/', { token }),

  requestPasswordReset: (email: string) =>
    apiClient.post('/auth/password/reset/', { email }),

  confirmPasswordReset: (token: string, password: string) =>
    apiClient.post('/auth/password/confirm/', { token, password }),
};

// ============ USER API ============
export const userApi = {
  getMe: () => apiClient.get<User>('/users/me/'),

  updateMe: (data: Partial<User>) =>
    apiClient.patch<User>('/users/me/', data),

  getSettings: () => apiClient.get<UserSettings>('/users/me/settings/'),

  updateSettings: (data: Partial<UserSettings>) =>
    apiClient.patch<UserSettings>('/users/me/settings/', data),

  changePassword: (oldPassword: string, newPassword: string) =>
    apiClient.post('/users/me/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    }),
};

// ============ PROPERTIES API ============
export const propertiesApi = {
  list: (params?: { status?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<Property>>('/properties/', { params }),

  get: (id: number) => apiClient.get<Property>(`/properties/${id}/`),

  create: (data: Partial<Property>) =>
    apiClient.post<Property>('/properties/', data),

  update: (id: number, data: Partial<Property>) =>
    apiClient.patch<Property>(`/properties/${id}/`, data),

  delete: (id: number) => apiClient.delete(`/properties/${id}/`),

  // Units
  listUnits: (propertyId: number) =>
    apiClient.get<Unit[]>(`/properties/${propertyId}/units/`),

  createUnit: (propertyId: number, data: Partial<Unit>) =>
    apiClient.post<Unit>(`/properties/${propertyId}/units/`, data),

  updateUnit: (propertyId: number, unitId: number, data: Partial<Unit>) =>
    apiClient.patch<Unit>(`/properties/${propertyId}/units/${unitId}/`, data),

  deleteUnit: (propertyId: number, unitId: number) =>
    apiClient.delete(`/properties/${propertyId}/units/${unitId}/`),
};

// ============ TENANTS API ============
export const tenantsApi = {
  list: (params?: { status?: string; search?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<Tenant>>('/tenants/', { params }),

  get: (id: number) => apiClient.get<Tenant>(`/tenants/${id}/`),

  create: (data: Partial<Tenant>) =>
    apiClient.post<Tenant>('/tenants/', data),

  update: (id: number, data: Partial<Tenant>) =>
    apiClient.patch<Tenant>(`/tenants/${id}/`, data),

  delete: (id: number) => apiClient.delete(`/tenants/${id}/`),

  invite: (id: number) =>
    apiClient.post<{ portal_url: string }>(`/tenants/${id}/invite/`),
};

// ============ LEASES API ============
export const leasesApi = {
  list: (params?: { property?: number; tenant?: number; is_active?: boolean; page?: number }) =>
    apiClient.get<PaginatedResponse<Lease>>('/leases/', { params }),

  get: (id: number) => apiClient.get<Lease>(`/leases/${id}/`),

  create: (data: Partial<Lease>) =>
    apiClient.post<Lease>('/leases/', data),

  update: (id: number, data: Partial<Lease>) =>
    apiClient.patch<Lease>(`/leases/${id}/`, data),

  delete: (id: number) => apiClient.delete(`/leases/${id}/`),

  terminate: (id: number, endDate: string) =>
    apiClient.post(`/leases/${id}/terminate/`, { end_date: endDate }),

  renew: (id: number, data: { new_end_date?: string; new_rent_amount?: number }) =>
    apiClient.post(`/leases/${id}/renew/`, data),
};

// ============ PAYMENTS API ============
export const paymentsApi = {
  list: (params?: { lease?: number; status?: string; due_date_from?: string; due_date_to?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<RentPayment>>('/payments/', { params }),

  get: (id: number) => apiClient.get<RentPayment>(`/payments/${id}/`),

  recordPayment: (id: number, data: Partial<PaymentRecord>) =>
    apiClient.post<RentPayment>(`/payments/${id}/record/`, data),

  applyLateFee: (id: number) =>
    apiClient.post<RentPayment>(`/payments/${id}/apply-late-fee/`),

  waiveLateFee: (id: number) =>
    apiClient.post<RentPayment>(`/payments/${id}/waive-late-fee/`),

  getPaymentRecords: (paymentId: number) =>
    apiClient.get<PaymentRecord[]>(`/payments/${paymentId}/records/`),
};

// ============ TRANSACTIONS API ============
export const transactionsApi = {
  list: (params?: { property?: number; transaction_type?: string; category?: number; date_from?: string; date_to?: string; tax_year?: number; page?: number }) =>
    apiClient.get<PaginatedResponse<Transaction>>('/transactions/', { params }),

  get: (id: number) => apiClient.get<Transaction>(`/transactions/${id}/`),

  create: (data: Partial<Transaction>) =>
    apiClient.post<Transaction>('/transactions/', data),

  update: (id: number, data: Partial<Transaction>) =>
    apiClient.patch<Transaction>(`/transactions/${id}/`, data),

  delete: (id: number) => apiClient.delete(`/transactions/${id}/`),

  getCategories: (transactionType?: 'income' | 'expense') =>
    apiClient.get<TransactionCategory[]>('/transactions/categories/', {
      params: transactionType ? { transaction_type: transactionType } : undefined,
    }),
};

// ============ MAINTENANCE API ============
export const maintenanceApi = {
  list: (params?: { property?: number; status?: string; priority?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<MaintenanceRequest>>('/maintenance/', { params }),

  get: (id: number) => apiClient.get<MaintenanceRequest>(`/maintenance/${id}/`),

  create: (data: Partial<MaintenanceRequest>) =>
    apiClient.post<MaintenanceRequest>('/maintenance/', data),

  update: (id: number, data: Partial<MaintenanceRequest>) =>
    apiClient.patch<MaintenanceRequest>(`/maintenance/${id}/`, data),

  updateStatus: (id: number, status: MaintenanceRequest['status']) =>
    apiClient.post<MaintenanceRequest>(`/maintenance/${id}/update_status/`, { status }),

  complete: (id: number, data: { actual_cost?: number; notes?: string }) =>
    apiClient.post<MaintenanceRequest>(`/maintenance/${id}/complete/`, data),

  addComment: (id: number, content: string, isInternal: boolean = false) =>
    apiClient.post<MaintenanceComment>(`/maintenance/${id}/comments/`, {
      content,
      is_internal: isInternal,
    }),

  getComments: (id: number) =>
    apiClient.get<MaintenanceComment[]>(`/maintenance/${id}/comments/`),
};

// ============ DOCUMENTS API ============
export const documentsApi = {
  list: (params?: { property?: number; tenant?: number; document_type?: string; page?: number }) =>
    apiClient.get<PaginatedResponse<Document>>('/documents/', { params }),

  get: (id: number) => apiClient.get<Document>(`/documents/${id}/`),

  create: (data: { name: string; document_type: string; file_name: string; content_type: string; property?: number; tenant?: number; lease?: number }) =>
    apiClient.post<{ document: Document; upload_url: string }>('/documents/', data),

  confirmUpload: (id: number) =>
    apiClient.post<Document>(`/documents/${id}/confirm/`),

  getDownloadUrl: (id: number) =>
    apiClient.get<{ download_url: string }>(`/documents/${id}/download/`),

  delete: (id: number) => apiClient.delete(`/documents/${id}/`),
};

// ============ REPORTS API ============
export const reportsApi = {
  getDashboardSummary: () =>
    apiClient.get<DashboardSummary>('/reports/summary/'),

  getIncomeExpense: (params?: { start_date?: string; end_date?: string; property?: number }) =>
    apiClient.get('/reports/income-expense/', { params }),
};

// ============ HEALTH CHECK ============
export const healthApi = {
  check: () => apiClient.get('/health/'),
};
