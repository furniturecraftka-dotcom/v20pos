export interface Item {
  id: string;
  name: string;
  reg: number | null;
  large: number | null;
  mambo?: number | null;
  outOfStock?: boolean;
}

export interface CartItem {
  key: string;
  id: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
}

export interface Bill {
  billNo: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  taxEnabled: boolean;
  total: number;
  paymentMode: string;
  staff: string;
  date: string;
  time: string;
}

export interface QrCode {
  data: string;
  label: string;
  id: number;
}

export interface Organization {
  name: string;
  address: string;
  phone: string;
  gstNo: string;
  fssaiNo: string;
  upiId: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  taxRate: number;
  thankMsg: string;
  feedbackUrl: string;
  logo: string;
  qrCodes: QrCode[];
  receiptTemplate: string;
  itemLineTemplate: string;
}

export interface Menu {
  [category: string]: Item[];
}
