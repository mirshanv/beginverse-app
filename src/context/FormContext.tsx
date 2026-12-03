import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { BRAND_LOGO_BASE64, BRAND_LOGO_MIME } from '../utils/brandLogo';
import type {
  Branding,
  ClientInfo,
  CompanyInfo,
  DeliveryEntry,
  DeliveryStatus,
  FormState,
  PaymentEntry,
  PaymentInfo,
  ProjectInfo,
} from '../types';

const uid = () => Math.random().toString(36).slice(2, 10);

const makeDelivery = (label: string, status: DeliveryStatus): DeliveryEntry => ({
  id: uid(),
  label,
  status,
  date: null,
  time: null,
  note: '',
});
const makePayment = (): PaymentEntry => ({ id: uid(), amount: '', date: null });

const initialState = (): FormState => ({
  company: {
    logoUri: null,
    logoBase64: BRAND_LOGO_BASE64,
    logoMime: BRAND_LOGO_MIME,
    name: 'BIGINVERSE',
    tagline: 'Media Production - Digital Marketing',
    phone: '',
    email: '',
    address: '',
    website: '',
    instagram: '',
  },
  client: { logoUri: null, logoBase64: null, logoMime: 'image/png', name: '', phone: '', email: '' },
  project: { name: '', projectId: '', description: '', startDate: null, totalVideos: '', deliveredVideos: '' },
  deliveries: [makeDelivery('First Delivery', 'delivered'), makeDelivery('Next Delivery', 'upcoming')],
  deliveryNotes: '',
  payment: { total: '', advance: '', advanceDate: null, additional: [makePayment()], method: '' },
  branding: {
    currency: 'INR',
    accent: 'gold',
    thankYou:
      'Thank you for trusting us with your story. It was a pleasure bringing your vision to life — we look forward to creating more together.',
    signatory: '',
    showSignature: true,
  },
});

interface Ctx {
  state: FormState;
  setCompany: (p: Partial<CompanyInfo>) => void;
  setClient: (p: Partial<ClientInfo>) => void;
  setProject: (p: Partial<ProjectInfo>) => void;
  setPayment: (p: Partial<PaymentInfo>) => void;
  setBranding: (p: Partial<Branding>) => void;
  setDeliveryNotes: (v: string) => void;
  updateDelivery: (id: string, p: Partial<DeliveryEntry>) => void;
  addDelivery: () => void;
  removeDelivery: (id: string) => void;
  updatePayment: (id: string, p: Partial<PaymentEntry>) => void;
  addPayment: () => void;
  removePayment: (id: string) => void;
  reset: () => void;
}

const FormContext = createContext<Ctx | null>(null);

/** In-memory only. Nothing is persisted; state disappears when the app closes. */
export function FormProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FormState>(initialState);

  const value = useMemo<Ctx>(
    () => ({
      state,
      setCompany: (p) => setState((s) => ({ ...s, company: { ...s.company, ...p } })),
      setClient: (p) => setState((s) => ({ ...s, client: { ...s.client, ...p } })),
      setProject: (p) => setState((s) => ({ ...s, project: { ...s.project, ...p } })),
      setPayment: (p) => setState((s) => ({ ...s, payment: { ...s.payment, ...p } })),
      setBranding: (p) => setState((s) => ({ ...s, branding: { ...s.branding, ...p } })),
      setDeliveryNotes: (v) => setState((s) => ({ ...s, deliveryNotes: v })),
      updateDelivery: (id, p) =>
        setState((s) => ({ ...s, deliveries: s.deliveries.map((d) => (d.id === id ? { ...d, ...p } : d)) })),
      addDelivery: () =>
        setState((s) => ({
          ...s,
          deliveries: [...s.deliveries, makeDelivery(`Delivery ${s.deliveries.length + 1}`, 'upcoming')],
        })),
      removeDelivery: (id) => setState((s) => ({ ...s, deliveries: s.deliveries.filter((d) => d.id !== id) })),
      updatePayment: (id, p) =>
        setState((s) => ({
          ...s,
          payment: { ...s.payment, additional: s.payment.additional.map((a) => (a.id === id ? { ...a, ...p } : a)) },
        })),
      addPayment: () =>
        setState((s) => ({ ...s, payment: { ...s.payment, additional: [...s.payment.additional, makePayment()] } })),
      removePayment: (id) =>
        setState((s) => ({
          ...s,
          payment: { ...s.payment, additional: s.payment.additional.filter((a) => a.id !== id) },
        })),
      reset: () => setState(initialState()),
    }),
    [state],
  );

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}

export function useForm(): Ctx {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error('useForm must be used inside FormProvider');
  return ctx;
}
