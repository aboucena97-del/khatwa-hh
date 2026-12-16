import { useState, type FormEvent } from 'react';
import { X, Building2, Home, CheckCircle2, Copy, Check, Loader2, AlertCircle } from 'lucide-react';
import { WILAYAS } from '../data/wilayas';
import { submitOrderToGoogleSheets } from '../services/googleSheetsOrder';
import {
  buildOrderSummaryText,
  calculateOrderTotal,
  formatDZD,
  generateOrderId,
  getWilayaByCode,
  isValidAlgerianPhone,
  type CartItem,
  type DeliveryMethod,
  type OrderRecord,
} from '../utils/store';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  existingOrdersCount: number;
  defaultWilayaCode?: string;
  onClose: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
}

export function CheckoutModal({
  open,
  items,
  existingOrdersCount,
  defaultWilayaCode = '16',
  onClose,
  onOrderConfirmed,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState(defaultWilayaCode);
  const [commune, setCommune] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('home');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const selectedWilaya = getWilayaByCode(wilayaCode) ?? WILAYAS[15];
  const { subtotal, shippingFee, total } = calculateOrderTotal(items, wilayaCode, deliveryMethod);

  function handleClose() {
    if (isSubmitting) return;
    setConfirmedOrder(null);
    setErrors({});
    setSubmitError(null);
    setCopied(false);
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: Record<string, string> = {};

    if (customerName.trim().length < 3) {
      nextErrors.customerName = 'يرجى إدخال الاسم واللقب بشكل صحيح.';
    }
    if (!isValidAlgerianPhone(phone)) {
      nextErrors.phone = 'يرجى إدخال رقم هاتف جزائري صحيح (يبدأ بـ 05 أو 06 أو 07).';
    }
    if (commune.trim().length < 2) {
      nextErrors.commune = 'يرجى كتابة اسم البلدية أو الدائرة.';
    }
    if (deliveryMethod === 'home' && address.trim().length < 5) {
      nextErrors.address = 'يرجى كتابة عنوان المنزل لتسهيل التوصيل.';
    }

    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    const order: OrderRecord = {
      id: generateOrderId(existingOrdersCount),
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      wilayaCode: selectedWilaya.code,
      wilayaName: selectedWilaya.nameAr,
      commune: commune.trim(),
      deliveryMethod,
      address: deliveryMethod === 'home' ? address.trim() : `استلام من مكتب التوصيل — ${selectedWilaya.nameAr}`,
      notes: notes.trim() || undefined,
      items: [...items],
      subtotal,
      shippingFee,
      total,
      status: 'قيد التجهيز',
    };

    setIsSubmitting(true);
    const result = await submitOrderToGoogleSheets(order);
    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(
        result.message || 'تعذّر إرسال الطلب إلى Google Sheets. بقيت جميع بياناتك ظاهرة، يرجى المحاولة مرة أخرى.'
      );
      return;
    }

    onOrderConfirmed(order);
    setConfirmedOrder(order);
    setCustomerName('');
    setPhone('');
    setCommune('');
    setAddress('');
    setNotes('');
    setErrors({});
    setSubmitError(null);
  }

  async function handleCopySummary() {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(buildOrderSummaryText(confirmedOrder));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="bg-white w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl border border-[#E4E4E7]">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-[#E4E4E7]">
          <h2 id="checkout-modal-title" className="font-display text-xl font-bold text-[#18181B]">
            {confirmedOrder ? 'تم تأكيد طلبك بنجاح' : 'إتمام الطلب — الدفع عند الاستلام'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق نافذة الطلب"
            className="p-2 -ml-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-8 max-w-2xl mx-auto text-center space-y-6">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-[#52525B] mb-1">شكراً لك، {confirmedOrder.customerName}</p>
              <h3 className="font-display text-2xl font-bold text-[#18181B] tabular-nums">
                رقم الطلب: {confirmedOrder.id}
              </h3>
              <p className="text-sm text-[#52525B] mt-2">
                سنتصل بك عبر الرقم <span className="font-semibold text-[#18181B] tabular-nums" dir="ltr">{confirmedOrder.phone}</span> لتأكيد الشحن إلى ولاية {confirmedOrder.wilayaCode} - {confirmedOrder.wilayaName}.
              </p>
            </div>

            <div className="bg-[#FAFAF9] border border-[#E4E4E7] rounded-xl p-5 text-right space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#52525B]">الحالة</span>
                <span className="font-semibold text-emerald-700">{confirmedOrder.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52525B]">طريقة التوصيل</span>
                <span className="font-medium text-[#18181B]">
                  {confirmedOrder.deliveryMethod === 'office' ? 'للمكتب (Stop-Desk)' : 'للمنزل (Home)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52525B]">الولاية / البلدية</span>
                <span className="font-medium text-[#18181B]">
                  {confirmedOrder.wilayaCode} - {confirmedOrder.wilayaName}، {confirmedOrder.commune}
                </span>
              </div>
              <div className="border-t border-[#E4E4E7] pt-3 flex justify-between text-base font-bold text-[#18181B]">
                <span>المبلغ المطلوب عند الاستلام</span>
                <span className="tabular-nums">{formatDZD(confirmedOrder.total)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#18181B] font-semibold rounded-lg text-sm transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'تم نسخ تفاصيل الطلب' : 'نسخ ملخص الطلب'}</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 bg-[#18181B] hover:bg-[#27272A] text-white font-semibold rounded-lg text-sm transition-colors cursor-pointer"
              >
                العودة للمتجر
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12">
            {/* Customer Form */}
            <div className="lg:col-span-7 p-6 space-y-5 border-b lg:border-b-0 lg:border-l border-[#E4E4E7]">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-sm leading-relaxed"
                >
                  <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <p>{submitError}</p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-name" className="block text-sm font-medium text-[#18181B] mb-1.5">
                    الاسم واللقب
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أمين بن علي"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] ${
                      errors.customerName ? 'border-red-500' : 'border-[#D4D4D8]'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-red-600">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-sm font-medium text-[#18181B] mb-1.5">
                    رقم الهاتف (الجزائر)
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0550 12 34 56"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] tabular-nums ${
                      errors.phone ? 'border-red-500' : 'border-[#D4D4D8]'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-wilaya" className="block text-sm font-medium text-[#18181B] mb-1.5">
                    الولاية (69 ولاية)
                  </label>
                  <select
                    id="checkout-wilaya"
                    value={wilayaCode}
                    onChange={(e) => setWilayaCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4D4D8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  >
                    {WILAYAS.map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.code} - {w.nameAr}{w.isNew ? ' (جديدة)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="checkout-commune" className="block text-sm font-medium text-[#18181B] mb-1.5">
                    البلدية
                  </label>
                  <input
                    id="checkout-commune"
                    type="text"
                    value={commune}
                    onChange={(e) => setCommune(e.target.value)}
                    placeholder="اكتب اسم البلدية"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] ${
                      errors.commune ? 'border-red-500' : 'border-[#D4D4D8]'
                    }`}
                  />
                  {errors.commune && (
                    <p className="mt-1 text-xs text-red-600">{errors.commune}</p>
                  )}
                </div>
              </div>

              {/* Delivery Method Toggle */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-medium text-[#18181B]">طريقة التوصيل</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('office')}
                    aria-pressed={deliveryMethod === 'office'}
                    className={`flex items-start gap-3 p-4 rounded-xl border text-right transition-colors cursor-pointer ${
                      deliveryMethod === 'office'
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                        : 'border-[#E4E4E7] bg-white hover:border-[#A1A1AA]'
                    }`}
                  >
                    <Building2 className={`w-5 h-5 shrink-0 mt-0.5 ${deliveryMethod === 'office' ? 'text-[#1D4ED8]' : 'text-[#52525B]'}`} />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#18181B]">
                        التوصيل للمكتب{' '}
                        <span dir="ltr" className="font-normal text-xs text-[#52525B] whitespace-nowrap">(Stop-Desk)</span>
                      </p>
                      <p className="text-xs text-[#52525B] mt-0.5 tabular-nums">
                        {formatDZD(selectedWilaya.officePrice)} · {selectedWilaya.deliveryDays}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('home')}
                    aria-pressed={deliveryMethod === 'home'}
                    className={`flex items-start gap-3 p-4 rounded-xl border text-right transition-colors cursor-pointer ${
                      deliveryMethod === 'home'
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                        : 'border-[#E4E4E7] bg-white hover:border-[#A1A1AA]'
                    }`}
                  >
                    <Home className={`w-5 h-5 shrink-0 mt-0.5 ${deliveryMethod === 'home' ? 'text-[#1D4ED8]' : 'text-[#52525B]'}`} />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#18181B]">التوصيل للمنزل</p>
                      <p className="text-xs text-[#52525B] mt-0.5 tabular-nums">
                        {formatDZD(selectedWilaya.homePrice)} · {selectedWilaya.deliveryDays}
                      </p>
                    </div>
                  </button>
                </div>
              </fieldset>

              {deliveryMethod === 'home' && (
                <div>
                  <label htmlFor="checkout-address" className="block text-sm font-medium text-[#18181B] mb-1.5">
                    العنوان الكامل
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="الحي، الشارع، رقم العمارة أو الطابق"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] ${
                      errors.address ? 'border-red-500' : 'border-[#D4D4D8]'
                    }`}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-600">{errors.address}</p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="checkout-notes" className="block text-sm font-medium text-[#18181B] mb-1.5">
                  ملاحظة إضافية (اختياري)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="الوقت المناسب للاتصال أو أي توجيهات للموزع"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D4D4D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                />
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-5 p-6 bg-[#FAFAF9] flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#18181B]">ملخص الطلب</h3>
                <ul className="space-y-3 max-h-56 overflow-y-auto pl-1">
                  {items.map((item) => (
                    <li key={item.key} className="flex items-center gap-3 text-sm">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-lg object-cover bg-[#F4F4F5] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[#18181B] truncate">{item.name}</p>
                        <p className="text-xs text-[#52525B] tabular-nums">
                          مقاس {item.size} · {item.colorName} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold text-[#18181B] tabular-nums shrink-0">
                        {formatDZD(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-[#E4E4E7] pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-[#52525B]">
                    <span>سعر المنتجات</span>
                    <span className="tabular-nums text-[#18181B] font-medium">{formatDZD(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#52525B]">
                    <span>
                      التوصيل ({deliveryMethod === 'office' ? 'مكتب' : 'منزل'}) — {selectedWilaya.nameAr}
                    </span>
                    <span className="tabular-nums text-[#18181B] font-medium">{formatDZD(shippingFee)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#71717A]">
                    <span>المدة المتوقعة</span>
                    <span>{selectedWilaya.deliveryDays}</span>
                  </div>
                  <div className="border-t border-[#E4E4E7] pt-3 flex justify-between text-base font-bold text-[#18181B]">
                    <span>الإجمالي للدفع عند الاستلام</span>
                    <span className="tabular-nums">{formatDZD(total)}</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-[#93C5FD] disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors text-sm cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري إرسال الطلب...</span>
                  </>
                ) : (
                  <span>تأكيد الطلب الآن ({formatDZD(total)})</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
