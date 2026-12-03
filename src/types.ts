import type { AccentKey } from './theme';

export type PaymentStatus = 'Fully Paid' | 'Partially Paid' | 'Unpaid';
export type DeliveryStatus = 'delivered' | 'upcoming';

export interface CompanyInfo {
  logoUri: string | null;
  logoBase64: string | null;
  logoMime: string;
  name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  instagram: string;
}

export interface ClientInfo {
  logoUri: string | null;
  logoBase64: string | null;
  logoMime: string;
  name: string;
  phone: string;
  email: string;
}

export interface ProjectInfo {
  name: string;
  projectId: string;
  description: string;
  startDate: Date | null;
  totalVideos: string;
  deliveredVideos: string;
}

export interface DeliveryEntry {
  id: string;
  label: string;
  status: DeliveryStatus;
  date: Date | null;
  time: Date | null;
  note: string;
}

export interface PaymentEntry {
  id: string;
  amount: string;
  date: Date | null;
}

export interface PaymentInfo {
  total: string;
  advance: string;
  advanceDate: Date | null;
  additional: PaymentEntry[];
  method: string;
}

export interface Branding {
  currency: string;
  accent: AccentKey;
  thankYou: string;
  signatory: string;
  showSignature: boolean;
}

export interface FormState {
  company: CompanyInfo;
  client: ClientInfo;
  project: ProjectInfo;
  deliveries: DeliveryEntry[];
  deliveryNotes: string;
  payment: PaymentInfo;
  branding: Branding;
}
