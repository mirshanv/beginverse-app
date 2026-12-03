export const colors = {
  bg: '#0B0B0B',
  card: '#141414',
  cardAlt: '#1C1C1C',
  border: '#2C2C2C',
  text: '#F4F4F6',
  muted: '#A39F92',
  primary: '#D4AF37',
  secondary: '#F3D98B',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export const radius = { sm: 10, md: 14, lg: 20 };

export const ACCENTS = {
  gold: { label: 'Black & Gold', primary: '#D4AF37', secondary: '#F3D98B' },
} as const;

export type AccentKey = keyof typeof ACCENTS;

export const CURRENCIES = ['INR'] as const;
export const PAYMENT_METHODS = ['UPI', 'Bank Transfer', 'Cash', 'Cheque', 'Card', 'Other'] as const;
