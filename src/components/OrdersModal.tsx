import { X, Package, Trash2 } from 'lucide-react';
import { formatDZD, type OrderRecord } from '../utils/store';

interface OrdersModalProps {
  open: boolean;
  orders: OrderRecord[];
  onClose: () => void;
  onClearOrders: () => void;
}

export function OrdersModal({ open, orders, onClose, onClearOrders }: OrdersModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl shadow-2xl border border-[#E4E4E7]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E4E7]">
          <h2 id="orders-modal-title" className="font-display text-xl font-bold text-[#18181B]">
            طلباتي المحفوظة ({orders.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق قائمة الطلبات"
            className="p-2 -ml-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {orders.length === 0 ? (
            <div className="py-12 flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-[#52525B]">
                <Package className="w-6 h-6" />
              </div>
              <p className="font-display text-lg font-bold text-[#18181B]">لا توجد طلبات بعد</p>
              <p className="text-sm text-[#52525B] max-w-xs">
                أي طلب تؤكده سيُحفظ هنا تلقائياً لمتابعة تفاصيله في أي وقت.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="p-4 rounded-xl border border-[#E4E4E7] bg-[#FAFAF9] space-y-2.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-bold text-[#18181B] tabular-nums">{order.id}</span>
                  <span className="text-xs font-medium text-emerald-700">{order.status}</span>
                </div>
                <div className="text-xs text-[#52525B] flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>{order.customerName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{order.wilayaCode} - {order.wilayaName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{order.deliveryMethod === 'office' ? 'توصيل للمكتب' : 'توصيل للمنزل'}</span>
                </div>
                <div className="text-xs text-[#52525B]">
                  {order.items.map((i) => `${i.name} (${i.size}) × ${i.quantity}`).join('، ')}
                </div>
                <div className="pt-2 border-t border-[#E4E4E7] flex items-center justify-between">
                  <span className="text-xs text-[#71717A]" dir="ltr">
                    {new Date(order.createdAt).toLocaleDateString('ar-DZ')}
                  </span>
                  <span className="font-bold text-[#18181B] tabular-nums">{formatDZD(order.total)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {orders.length > 0 && (
          <div className="px-6 py-3.5 border-t border-[#E4E4E7] flex justify-between items-center bg-[#FAFAF9] rounded-b-2xl">
            <button
              type="button"
              onClick={onClearOrders}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] hover:text-red-600 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح السجل المحلي</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium bg-[#18181B] text-white rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
