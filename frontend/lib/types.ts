export const CRM_STATUS_OPTIONS = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE",
] as const;

export const DATA_SOURCE_OPTIONS = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots",
] as const;

export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
  createdAt: string;
}

export interface Lead {
  _id: string;
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  company: string;
  city: string;
  state: string;
  country: string;
  status: (typeof CRM_STATUS_OPTIONS)[number] | "";
  source: (typeof DATA_SOURCE_OPTIONS)[number] | "";
  notes: string;
  aiConfidence: number;
  createdAt: string;
}

export interface SkippedRow {
  rowNumber: number;
  rawData: Record<string, unknown>;
  reason: string;
}

export interface ImportRecord {
  id?: string;
  _id?: string;
  fileName: string;
  totalRows: number;
  successCount: number;
  failedCount: number;
  averageConfidence: number;
  skippedRows: SkippedRow[];
  createdAt?: string;
}

export interface DashboardStats {
  totalLeads: number;
  goodLeads: number;
  badLeads: number;
  saleDone: number;
  aiAccuracy: number;
}
