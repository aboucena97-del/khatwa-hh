import { WILAYAS, type Wilaya } from '../data/wilayas';

export type DeliveryMethod = 'office' | 'home';

export interface CartItem {
  key: string; // productId::size::colorName
  productId: string;
  name: string;
  image: string;
  price: number;
  size: number;
  colorName: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  wilayaCode: string;
  wilayaName: string;
  commune: string;
  deliveryMethod: DeliveryMethod;
  address: string;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: 'قيد التجهيز';
}

export function formatDZD(amount: number): string {
  return `${new Intl.NumberFormat('en-US').format(Math.round(amount))} د.ج`;
}

export function getWilayaByCode(code: string): Wilaya | undefined {
  return WILAYAS.find((w) => w.code === code);
}

export function calculateShippingFee(wilayaCode: string, method: DeliveryMethod): number {
  const wilaya = getWilayaByCode(wilayaCode);
  if (!wilaya) return 0;
  return method === 'office' ? wilaya.officePrice : wilaya.homePrice;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function calculateOrderTotal(items: CartItem[], wilayaCode: string, method: DeliveryMethod): {
  subtotal: number;
  shippingFee: number;
  total: number;
} {
  const subtotal = calculateCartSubtotal(items);
  const shippingFee = items.length > 0 ? calculateShippingFee(wilayaCode, method) : 0;
  return {
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  };
}

export function isValidAlgerianPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-().+]/g, '');
  // Accept 05/06/07 + 8 digits, or 2135/6/7 + 8 digits
  return /^(0[567]\d{8}|213[567]\d{8})$/.test(cleaned);
}

export function filterWilayas(query: string, zoneFilter: 'all' | 'new' | Wilaya['zone'] = 'all'): Wilaya[] {
  const q = query.trim().toLowerCase();
  return WILAYAS.filter((w) => {
    const matchesZone =
      zoneFilter === 'all'
        ? true
        : zoneFilter === 'new'
        ? Boolean(w.isNew)
        : w.zone === zoneFilter;
    if (!matchesZone) return false;
    if (!q) return true;
    return (
      w.code.includes(q) ||
      w.nameAr.includes(q) ||
      w.nameFr.toLowerCase().includes(q)
    );
  });
}

export function addOrUpdateCartItem(items: CartItem[], nextItem: Omit<CartItem, 'key' | 'quantity'>, qty = 1): CartItem[] {
  const key = `${nextItem.productId}::${nextItem.size}::${nextItem.colorName}`;
  const existing = items.find((i) => i.key === key);
  if (existing) {
    return items.map((i) => (i.key === key ? { ...i, quantity: i.quantity + qty } : i));
  }
  return [...items, { ...nextItem, key, quantity: qty }];
}

export function updateCartItemQuantity(items: CartItem[], key: string, delta: number): CartItem[] {
  return items
    .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
}

export function generateOrderId(existingCount: number): string {
  const year = new Date().getFullYear();
  const serial = String(1041 + existingCount).padStart(4, '0');
  return `KH-${year}-${serial}`;
}

export function buildOrderSummaryText(order: OrderRecord): string {
  const deliveryLabel = order.deliveryMethod === 'office' ? 'توصيل إلى المكتب (Stop-Desk)' : 'توصيل إلى المنزل';
  const lines = [
    `طلب جديد من متجر خطوة`,
    `رقم الطلب: ${order.id}`,
    `الاسم: ${order.customerName}`,
    `الهاتف: ${order.phone}`,
    `الولاية: ${order.wilayaCode} - ${order.wilayaName}`,
    `البلدية: ${order.commune}`,
    `نوع التوصيل: ${deliveryLabel}`,
    order.address ? `العنوان: ${order.address}` : '',
    `المنتجات:`,
    ...order.items.map((item) => `- ${item.name} (مقاس ${item.size} / ${item.colorName}) × ${item.quantity} = ${formatDZD(item.price * item.quantity)}`),
    `المجموع الفرعي: ${formatDZD(order.subtotal)}`,
    `سعر التوصيل: ${formatDZD(order.shippingFee)}`,
    `المبلغ الإجمالي للدفع عند الاستلام: ${formatDZD(order.total)}`,
  ].filter(Boolean);
  return lines.join('\n');
}
