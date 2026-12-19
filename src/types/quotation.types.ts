/* ==========================================
   BUSINESS TYPES
========================================== */

export type BusinessId =
  | "vibhushanam"
  | "jagsome-electricals"
  | "fast-response"
  | "quick-cargo"
  | "manpower-solutions";

/* ==========================================
   FORM FIELD TYPES
========================================== */

export type FieldType =
  | "text"
  | "number"
  | "email"
  | "tel"
  | "select"
  | "textarea"
  | "date"
  | "time";

/* ==========================================
   SELECT OPTIONS
========================================== */

export interface FieldOption {
  label: string;
  value: string;
}

/* ==========================================
   DYNAMIC FORM FIELD
========================================== */

export interface QuotationField {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required: boolean;
  options?: FieldOption[];
  min?: number;
  max?: number;
  fullWidth?: boolean;
}

/* ==========================================
   BUSINESS CONFIGURATION
========================================== */

export interface BusinessConfig {
  id: BusinessId;
  name: string;
  category: string;
  description: string;
  prefix: string;
  services: FieldOption[];
  fields: QuotationField[];
}

/* ==========================================
   CUSTOMER DETAILS
========================================== */

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  city: string;
}

/* ==========================================
   QUOTATION FORM DATA
========================================== */

export interface QuotationFormData {
  business: BusinessId;
  service: string;
  requirements: Record<string, string | number>;
  customer: CustomerDetails;
  additionalRequirements?: string;
  consent: boolean;
}

/* ==========================================
   QUOTATION STATUS
========================================== */

export type QuotationStatus =
  | "new"
  | "under_review"
  | "quoted"
  | "accepted"
  | "rejected"
  | "closed";

/* ==========================================
   QUOTATION RECORD
========================================== */

export interface QuotationRecord
  extends QuotationFormData {
  quotationId: string;
  createdAt: string;
  status: QuotationStatus;
}

/* ==========================================
   API RESPONSE
========================================== */

export interface QuotationResponse {
  success: boolean;
  message: string;
  quotationId?: string;
  errors?: Record<string, string>;
}