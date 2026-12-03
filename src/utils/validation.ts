import type { FormState } from '../types';
import { computePayment, toInt, toNum } from './calc';

export type Errors = Record<string, string>;

export const SECTION_ORDER = ['company', 'client', 'project', 'delivery', 'payment'] as const;
export const sectionOf = (key: string) => key.split('.')[0];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phoneOk = (s: string) => /^[0-9+()\-\s.]+$/.test(s) && s.replace(/\D/g, '').length >= 6;

export function validate(s: FormState): Errors {
  const e: Errors = {};
  const { company: c, client, project: p, deliveries, payment: pay } = s;

  if (!c.name.trim()) e['company.name'] = 'Company name is required';
  if (!c.phone.trim()) e['company.phone'] = 'Company phone is required';
  else if (!phoneOk(c.phone)) e['company.phone'] = 'Enter a valid phone number';
  if (c.email.trim() && !EMAIL.test(c.email.trim())) e['company.email'] = 'Enter a valid email';

  if (!client.name.trim()) e['client.name'] = 'Client name is required';
  if (!client.phone.trim()) e['client.phone'] = 'Client phone is required';
  else if (!phoneOk(client.phone)) e['client.phone'] = 'Enter a valid phone number';
  if (client.email.trim() && !EMAIL.test(client.email.trim())) e['client.email'] = 'Enter a valid email';

  if (!p.name.trim()) e['project.name'] = 'Project name is required';
  if (!p.description.trim()) e['project.description'] = 'Project description is required';
  if (!p.startDate) e['project.startDate'] = 'Select a start date';
  const total = toInt(p.totalVideos);
  const delivered = toInt(p.deliveredVideos);
  if (!p.totalVideos || total < 1) e['project.totalVideos'] = 'Enter at least 1 video';
  if (p.deliveredVideos === '') e['project.deliveredVideos'] = 'Enter 0 if none delivered';
  else if (delivered > total) e['project.deliveredVideos'] = 'Cannot exceed total videos';

  if (deliveries.length === 0) e['delivery.list'] = 'Add at least one delivery entry';
  deliveries.forEach((d) => {
    if (!d.date) e[`delivery.date:${d.id}`] = 'Select a date';
  });

  const amount = toNum(pay.total);
  if (!pay.total || amount <= 0) e['payment.total'] = 'Enter a total amount greater than 0';
  const advance = toNum(pay.advance);
  if (advance > amount && amount > 0) e['payment.advance'] = 'Advance cannot exceed the total';
  if (advance > 0 && !pay.advanceDate) e['payment.advanceDate'] = 'Select the advance date';
  pay.additional.forEach((a) => {
    if (a.amount !== '' && toNum(a.amount) <= 0) e[`payment.addAmount:${a.id}`] = 'Enter an amount above 0';
    if (toNum(a.amount) > 0 && !a.date) e[`payment.addDate:${a.id}`] = 'Select the date';
    if (a.amount === '' && a.date) e[`payment.addAmount:${a.id}`] = 'Enter the amount';
  });
  if (computePayment(pay).overpaid && !e['payment.advance'])
    e['payment.sum'] = 'Total paid exceeds the project amount (negative balance)';
  if (!pay.method) e['payment.method'] = 'Select a payment method';

  return e;
}
