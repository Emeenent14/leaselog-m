// User & Authentication Types
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  is_email_verified: boolean;
  subscription_tier: 'free' | 'basic' | 'pro';
  created_at: string;
}

export interface UserSettings {
  default_late_fee_type: 'fixed' | 'percentage' | 'daily';
  default_late_fee_amount: number;
  default_grace_period_days: number;
  timezone: string;
  date_format: string;
  currency: string;
  notification_rent_reminder: boolean;
  notification_late_payment: boolean;
  notification_lease_expiry: boolean;
  notification_maintenance: boolean;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

// Property Types
export interface Property {
  id: number;
  name: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  property_type: 'single_family' | 'multi_family' | 'condo' | 'townhouse' | 'apartment' | 'commercial' | 'other';
  status: 'active' | 'vacant' | 'maintenance' | 'listed' | 'sold';
  purchase_price?: number;
  purchase_date?: string;
  current_value?: number;
  mortgage_payment?: number;
  insurance_payment?: number;
  hoa_payment?: number;
  property_tax?: number;
  notes?: string;
  units_count: number;
  occupancy_status: 'occupied' | 'vacant' | 'partial';
  created_at: string;
  updated_at: string;
}

export interface Unit {
  id: number;
  property: number;
  unit_number: string;
  bedrooms: number;
  bathrooms: number;
  square_feet?: number;
  rent_amount: number;
  is_occupied: boolean;
  notes?: string;
}

// Tenant Types
export interface Tenant {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth?: string;
  ssn_last_four?: string;
  status: 'applicant' | 'approved' | 'active' | 'past' | 'rejected';
  employer_name?: string;
  employer_phone?: string;
  monthly_income?: number;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relationship?: string;
  previous_address?: string;
  previous_landlord_name?: string;
  previous_landlord_phone?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Lease Types
export interface Lease {
  id: number;
  property: number;
  property_name?: string;
  unit?: number;
  unit_number?: string;
  tenant: number;
  tenant_name?: string;
  lease_type: 'fixed' | 'month_to_month';
  start_date: string;
  end_date?: string;
  rent_amount: number;
  security_deposit: number;
  rent_due_day: number;
  late_fee_type: 'fixed' | 'percentage' | 'daily';
  late_fee_amount: number;
  grace_period_days: number;
  is_active: boolean;
  auto_renew: boolean;
  notes?: string;
  additional_tenants?: LeaseAdditionalTenant[];
  created_at: string;
  updated_at: string;
}

export interface LeaseAdditionalTenant {
  id: number;
  lease: number;
  tenant: number;
  tenant_name?: string;
}

// Payment Types
export interface RentPayment {
  id: number;
  lease: number;
  property_name?: string;
  tenant_name?: string;
  due_date: string;
  amount_due: number;
  amount_paid: number;
  status: 'pending' | 'partial' | 'paid' | 'overdue' | 'waived';
  late_fee_applied: number;
  late_fee_waived: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentRecord {
  id: number;
  rent_payment: number;
  amount: number;
  payment_date: string;
  payment_method: 'cash' | 'check' | 'bank_transfer' | 'credit_card' | 'online' | 'other';
  reference_number?: string;
  notes?: string;
}

// Transaction Types
export interface Transaction {
  id: number;
  property?: number;
  property_name?: string;
  category: number;
  category_name?: string;
  transaction_type: 'income' | 'expense';
  amount: number;
  date: string;
  description: string;
  vendor?: string;
  payment_method?: string;
  reference_number?: string;
  tax_year: number;
  is_tax_deductible: boolean;
  notes?: string;
  receipt_url?: string;
  created_at: string;
}

export interface TransactionCategory {
  id: number;
  name: string;
  transaction_type: 'income' | 'expense';
  schedule_e_line?: string;
  is_default: boolean;
}

// Maintenance Types
export interface MaintenanceRequest {
  id: number;
  property: number;
  property_name?: string;
  unit?: number;
  unit_number?: string;
  tenant?: number;
  tenant_name?: string;
  title: string;
  description: string;
  category: 'plumbing' | 'electrical' | 'hvac' | 'appliance' | 'structural' | 'pest' | 'landscaping' | 'cleaning' | 'other';
  priority: 'low' | 'medium' | 'high' | 'emergency';
  status: 'open' | 'in_progress' | 'pending_parts' | 'scheduled' | 'completed' | 'canceled';
  estimated_cost?: number;
  actual_cost?: number;
  scheduled_date?: string;
  completed_date?: string;
  vendor_name?: string;
  vendor_phone?: string;
  notes?: string;
  comments?: MaintenanceComment[];
  created_at: string;
  updated_at: string;
}

export interface MaintenanceComment {
  id: number;
  maintenance_request: number;
  author_name: string;
  content: string;
  is_internal: boolean;
  created_at: string;
}

// Document Types
export interface Document {
  id: number;
  name: string;
  document_type: 'lease' | 'receipt' | 'invoice' | 'insurance' | 'inspection' | 'photo' | 'tax' | 'other';
  file_key: string;
  file_size: number;
  mime_type: string;
  property?: number;
  tenant?: number;
  lease?: number;
  transaction?: number;
  maintenance_request?: number;
  expiry_date?: string;
  notes?: string;
  created_at: string;
}

// Report Types
export interface DashboardSummary {
  total_properties: number;
  total_units: number;
  occupied_units: number;
  occupancy_rate: number;
  total_tenants: number;
  active_leases: number;
  monthly_expected_rent: number;
  monthly_collected_rent: number;
  collection_rate: number;
  monthly_expenses: number;
  net_income: number;
  overdue_payments: number;
  upcoming_lease_expirations: number;
  open_maintenance_requests: number;
}

export interface IncomeExpenseReport {
  period: string;
  total_income: number;
  total_expenses: number;
  net_income: number;
  income_by_category: { category: string; amount: number }[];
  expenses_by_category: { category: string; amount: number }[];
}

// API Response Types
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  detail?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Properties: undefined;
  Tenants: undefined;
  Payments: undefined;
  More: undefined;
};

export type PropertiesStackParamList = {
  PropertiesList: undefined;
  PropertyDetail: { id: number };
  PropertyForm: { id?: number };
};

export type TenantsStackParamList = {
  TenantsList: undefined;
  TenantDetail: { id: number };
  TenantForm: { id?: number };
};

export type PaymentsStackParamList = {
  PaymentsList: undefined;
  PaymentDetail: { id: number };
  RecordPayment: { id: number };
};

export type MoreStackParamList = {
  MoreMenu: undefined;
  Leases: undefined;
  LeaseDetail: { id: number };
  LeaseForm: { propertyId?: number; tenantId?: number };
  Transactions: undefined;
  TransactionDetail: { id: number };
  TransactionForm: { id?: number };
  Maintenance: undefined;
  MaintenanceDetail: { id: number };
  MaintenanceForm: { id?: number; propertyId?: number };
  Settings: undefined;
};
