export const colors = {
  bg: '#101114',
  card: '#17181D',
  cardAlt: '#1E1F26',
  border: '#2A2B33',
  text: '#F4F4F6',
  muted: '#9A9BA6',
  primary: '#8B5CF6',
  secondary: '#06B6D4',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export const radius = { sm: 10, md: 14, lg: 20 };

export const ACCENTS = {
  violet: { label: 'Violet', primary: '#8B5CF6', secondary: '#06B6D4' },
  ocean: { label: 'Ocean', primary: '#3B82F6', secondary: '#22D3EE' },
  sunset: { label: 'Sunset', primary: '#F43F5E', secondary: '#F59E0B' },
  emerald: { label: 'Emerald', primary: '#10B981', secondary: '#8B5CF6' },
} as const;

export type AccentKey = keyof typeof ACCENTS;

export const CURRENCIES = ['USD', 'AED', 'INR', 'EUR', 'GBP', 'SAR'] as const;
export const PAYMENT_METHODS = ['Bank Transfer', 'Cash', 'Card', 'UPI', 'Cheque', 'Other'] as const;
