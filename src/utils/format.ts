const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');

export const formatDate = (d: Date | null): string =>
  d ? `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : '';

export const formatTime = (d: Date | null): string => {
  if (!d) return '';
  const h = d.getHours();
  return `${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`;
};

export const formatNumber = (n: number): string => {
  const [i, f] = Math.abs(n).toFixed(2).split('.');
  return `${n < 0 ? '-' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${f}`;
};

/** Indian lakh/crore grouping, e.g. 1,23,456.00 */
const formatIndian = (n: number): string => {
  const [i, f] = Math.abs(n).toFixed(2).split('.');
  const last3 = i.slice(-3);
  const rest = i.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}` : last3;
  return `${n < 0 ? '-' : ''}${grouped}.${f}`;
};

export const formatMoney = (n: number, currency: string): string =>
  `${currency === 'INR' ? '₹' : currency} ${currency === 'INR' ? formatIndian(n) : formatNumber(n)}`;

/** Digits and a single dot, max 2 decimals. */
export const sanitizeDecimal = (t: string): string => {
  const c = t.replace(/[^0-9.]/g, '');
  const [a, ...rest] = c.split('.');
  return rest.length ? `${a}.${rest.join('').slice(0, 2)}` : a;
};

export const sanitizeInt = (t: string): string => t.replace(/[^0-9]/g, '').slice(0, 5);

export const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const nl2br = (s: string): string => escapeHtml(s).replace(/\r?\n/g, '<br/>');

export const slugify = (s: string): string =>
  s.trim().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'Project';

export const initials = (s: string): string =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'V';

export const hexA = (hex: string, a: number): string => {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
