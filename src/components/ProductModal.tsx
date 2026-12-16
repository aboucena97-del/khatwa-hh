import { useState, useEffect } from 'react';
import { X, ShoppingBag, Truck, ShieldCheck } from 'lucide-react';
import type { Product } from '../data/products';
import { formatDZD } from '../utils/store';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: number, colorName: string) => void;
  onBuyNow: (product: Product, size: number, colorName: string) => void;
}

export function ProductModal({ product, onClose, onAddToCart, onBuyNow }: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<number>(41);
  const [selectedColor, setSelectedColor] = useState<string>('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes.includes(42) ? 42 : product.sizes[Math.floor(product.sizes.length / 2)]);
      setSelectedColor(product.colors[0]?.name ?? 'افتراضي');
    }
  }, [product]);

  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-[#E4E4E7]">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E7]">
          <div className="flex items-center gap-2 text-xs text-[#52525B]">
            <span>{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{product.material}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق تفاصيل الحذاء"
            className="p-2 -ml-2 text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          <div className="bg-[#F4F4F5] flex items-center justify-center p-4 md:p-6">
            <img
              src={product.image}
              alt={product.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full max-h-[360px] object-cover rounded-xl"
            />
          </div>

          <div className="p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <h2 id="product-modal-title" className="font-display text-2xl font-bold text-[#18181B] mb-2">
                  {product.name}
                </h2>
                <div className="flex items-baseline gap-3">
                  <span className="text-xl font-bold text-[#18181B] tabular-nums">
                    {formatDZD(product.price)}
                  </span>
                  {product.oldPrice && (
                    <span className="text-sm text-[#71717A] line-through tabular-nums">
                      {formatDZD(product.oldPrice)}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm text-[#52525B] leading-relaxed">
                {product.description}
              </p>

              {/* Color Selector */}
              <div>
                <p className="text-sm font-medium text-[#18181B] mb-2">
                  اللون: <span className="text-[#52525B] font-normal">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = color.name === selectedColor;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color.name)}
                        className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#18181B] bg-[#18181B] text-white'
                            : 'border-[#E4E4E7] bg-white text-[#18181B] hover:border-[#18181B]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: color.hex }}
                          aria-hidden="true"
                        />
                        <span>{color.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selector */}
              <div>
                <p className="text-sm font-medium text-[#18181B] mb-2">
                  المقاس (EU): <span className="text-[#1D4ED8] tabular-nums font-semibold">{selectedSize}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={active}
                        className={`w-11 h-11 rounded-lg text-sm font-semibold tabular-nums border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#18181B] text-white border-[#18181B]'
                            : 'bg-white text-[#18181B] border-[#E4E4E7] hover:border-[#18181B]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#E4E4E7]">
              <button
                type="button"
                onClick={() => onBuyNow(product, selectedSize, selectedColor)}
                className="w-full py-3 px-4 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold rounded-lg transition-colors text-sm cursor-pointer"
              >
                اطلب الآن — الدفع عند الاستلام
              </button>
              <button
                type="button"
                onClick={() => onAddToCart(product, selectedSize, selectedColor)}
                className="w-full py-3 px-4 bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#18181B] font-semibold rounded-lg transition-colors text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>أضف إلى السلة</span>
              </button>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52525B] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" />
                  توصيل لـ 69 ولاية (مكتب أو منزل)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  إمكانية التحقق قبل الدفع
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
