import type { PaymentInfo, PaymentStatus, ProjectInfo } from '../types';

const round2 = (n: number) => Math.round(n * 100) / 100;

export const toNum = (s: string): number => {
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
};

export const toInt = (s: string): number => {
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : 0;
};

export function computeProject(p: ProjectInfo) {
  const total = toInt(p.totalVideos);
  const delivered = toInt(p.deliveredVideos);
  const pending = Math.max(total - delivered, 0);
  const percent = total > 0 ? Math.min(100, Math.round((delivered / total) * 100)) : 0;
  return { total, delivered, pending, percent };
}

export function computePayment(p: PaymentInfo) {
  const total = round2(toNum(p.total));
  const advance = round2(toNum(p.advance));
  const additionalTotal = round2(p.additional.reduce((sum, a) => sum + toNum(a.amount), 0));
  const paid = round2(advance + additionalTotal);
  const remaining = round2(total - paid);
  const overpaid = remaining < 0;
  const percent = total > 0 ? Math.max(0, Math.min(100, Math.round((paid / total) * 100))) : 0;
  let status: PaymentStatus = 'Unpaid';
  if (total > 0 && remaining <= 0 && paid > 0) status = 'Fully Paid';
  else if (paid > 0) status = 'Partially Paid';
  return { total, advance, additionalTotal, paid, remaining, overpaid, percent, status };
}
