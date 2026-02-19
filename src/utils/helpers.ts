import { DEFAULT_ORG } from '../constants';
import { Bill, Organization } from '../types';

export function strBytes(s: string) {
  return new TextEncoder().encode(s);
}

export function concatBytes(arrays: Uint8Array[]) {
  let len = 0;
  arrays.forEach(a => len += a.length);
  const out = new Uint8Array(len);
  let off = 0;
  arrays.forEach(a => {
    out.set(a, off);
    off += a.length;
  });
  return out;
}

export function renderTemplate(template: string, data: any) {
  const ifRegex = /\{\{#if (.*?)\}\}([\s\S]*?)\{\{\/if\}\}/g;
  template = template.replace(ifRegex, (match, key, content) => {
    const value = data[key];
    return value && value !== 0 ? content : '';
  });
  return template.replace(/\{\{(.*?)\}\}/g, (match, key) => {
    const value = data[key.trim()];
    return value !== undefined ? value : match;
  });
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
export const fmtINR = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const fmtUSD = (n: number) => "$" + n.toFixed(2);

export function genBillNo() {
  return String(1000 + Math.floor(Math.random() * 9000));
}

export function buildReceiptText(bill: Partial<Bill>, org: Organization) {
  const safeBill = {
    subtotal: bill.subtotal || 0,
    discount: bill.discount || 0,
    tax: bill.tax || 0,
    total: bill.total || 0,
    items: bill.items || [],
    billNo: bill.billNo || '',
    staff: bill.staff || '',
    date: bill.date || '',
    paymentMode: bill.paymentMode || ''
  };

  const itemLines = safeBill.items.map(it => {
    const price = it.price || 0;
    const qty = it.qty || 1;
    const variant = it.variant && it.variant !== "Regular" ? it.variant : "";
    const data = {
      quantity: qty,
      name: it.name || '',
      variant: variant,
      price: fmtUSD(price),
      itemTotal: fmtUSD(qty * price)
    };
    return renderTemplate(org.itemLineTemplate || DEFAULT_ORG.itemLineTemplate, data);
  }).join('\n');

  const data = {
    name: org.name || '',
    address: org.address || '',
    phone: org.phone || '',
    orderNumber: safeBill.billNo,
    server: safeBill.staff,
    date: safeBill.date,
    items: itemLines,
    subtotal: fmtUSD(safeBill.subtotal),
    discount: safeBill.discount > 0 ? fmtUSD(safeBill.discount) : '',
    tax: fmtUSD(safeBill.tax),
    taxRate: (org.taxRate || 0).toFixed(2),
    paymentType: safeBill.paymentMode,
    total: fmtUSD(safeBill.total),
    thankMsg: org.thankMsg || '',
    feedbackUrl: org.feedbackUrl || ''
  };
  return renderTemplate(org.receiptTemplate || DEFAULT_ORG.receiptTemplate, data);
}
