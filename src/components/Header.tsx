import { ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  ordersCount: number;
  showAnnouncement: boolean;
  onDismissAnnouncement: () => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
}

export function Header({
  cartCount,
  ordersCount,
  showAnnouncement,
  onDismissAnnouncement,
  onOpenCart,
  onOpenOrders,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF9]/95 backdrop-blur-sm border-b border-[#E4E4E7]">
      {showAnnouncement && (
        <div className="bg-[#18181B] text-[#FAFAF9] text-xs px-4 py-2">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <p className="truncate font-medium">
              التوصيل متوفر إلى جميع ولايات الجزائر الـ 69 — للمكتب أو للمنزل مع الدفع عند الاستلام
            </p>
            <button
              type="button"
              onClick={onDismissAnnouncement}
              aria-label="إغلاق شريط الإعلان"
              className="shrink-0 p-1 text-[#A1A1AA] hover:text-white transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-2xl font-extrabold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] rounded"
        >
          خطوة
        </a>

        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]">
          <a
            href="#top"
            className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#18181B]"
          >
            الرئيسية
          </a>
          <a
            href="#collection"
            className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#18181B]"
          >
            التشكيلة
          </a>
          <a
            href="#delivery"
            className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#18181B]"
          >
            التوصيل والولايات
          </a>
          <button
            type="button"
            onClick={onOpenOrders}
            className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#18181B] cursor-pointer"
          >
            طلباتي{ordersCount > 0 ? ` (${ordersCount})` : ''}
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenOrders}
            className="md:hidden text-sm font-medium text-[#52525B] hover:text-[#18181B] px-2 py-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            طلباتي{ordersCount > 0 ? ` (${ordersCount})` : ''}
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`فتح سلة التسوق، عدد المنتجات ${cartCount}`}
            className="inline-flex items-center gap-2 bg-[#18181B] text-white hover:bg-[#27272A] transition-colors px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>السلة</span>
            <span className="tabular-nums text-[#E4E4E7]">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
