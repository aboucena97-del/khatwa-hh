import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import type { CartItem } from '../utils/store';
import { calculateCartSubtotal, formatDZD } from '../utils/store';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = calculateCartSubtotal(items);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-r border-[#E4E4E7]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E4E7]">
          <h2 className="font-display text-xl font-bold text-[#18181B]">
            سلة التسوق ({items.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="p-2 -ml-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-[#52525B]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-display text-lg font-bold text-[#18181B]">سلتك فارغة حالياً</p>
              <p className="text-sm text-[#52525B] max-w-xs">
                اختر حذاءك المفضل والمقاس المناسب لتبدأ الطلب مع التوصيل لجميع ولايات الجزائر الـ 69.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 py-2.5 bg-[#18181B] text-white text-sm font-medium rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                تصفح التشكيلة
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="flex gap-4 pb-5 border-b border-[#E4E4E7] last:border-b-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover bg-[#F4F4F5] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#18181B] truncate">{item.name}</h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`حذف ${item.name} من السلة`}
                        className="p-1 text-[#71717A] hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#52525B] mt-0.5 tabular-nums">
                      المقاس {item.size} · {item.colorName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#E4E4E7] rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        aria-label={`تقليل كمية ${item.name}`}
                        className="w-8 h-8 flex items-center justify-center text-[#18181B] hover:bg-[#F4F4F5] rounded-r-lg transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, 1)}
                        aria-label={`زيادة كمية ${item.name}`}
                        className="w-8 h-8 flex items-center justify-center text-[#18181B] hover:bg-[#F4F4F5] rounded-l-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#18181B] tabular-nums">
                      {formatDZD(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#E4E4E7] bg-[#FAFAF9] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#52525B]">
                <span>المجموع الفرعي</span>
                <span className="font-semibold text-[#18181B] tabular-nums">{formatDZD(subtotal)}</span>
              </div>
              <p className="text-xs text-[#71717A]">
                يُحتسب سعر التوصيل حسب الولاية (1–69) وطريقة الاستلام في الخطوة التالية.
              </p>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 px-4 bg-[#18181B] hover:bg-[#27272A] text-white font-semibold rounded-lg transition-colors text-sm cursor-pointer"
            >
              إتمام الطلب (الدفع عند الاستلام)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
