import { useState } from 'react';
import { Footprints } from 'lucide-react';
import type { Product } from '../data/products';
import { formatDZD } from '../utils/store';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group flex flex-col h-full">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="text-right flex flex-col h-full w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] rounded-xl cursor-pointer"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F4F5] mb-4 transition-shadow duration-200 group-hover:shadow-md">
          {!imgFailed ? (
            <img
              src={product.image}
              alt={product.imageAlt}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F4F4F5] to-[#E4E4E7] text-[#52525B] p-4">
              <Footprints className="w-8 h-8" />
              <span className="text-sm font-medium text-center">{product.name}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#52525B] mb-1.5">
          <span>{product.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            المقاسات {Math.min(...product.sizes)}–{Math.max(...product.sizes)}
          </span>
          {product.stockNote && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#1D4ED8] font-medium">{product.stockNote}</span>
            </>
          )}
        </div>

        <h3 className="font-display text-lg font-bold text-[#18181B] mb-1.5 group-hover:text-[#1D4ED8] transition-colors">
          {product.name}
        </h3>

        <div className="mt-auto flex items-baseline gap-2.5 pt-1">
          <span className="text-[15px] font-semibold text-[#18181B] tabular-nums">
            {formatDZD(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-sm text-[#71717A] line-through tabular-nums">
              {formatDZD(product.oldPrice)}
            </span>
          )}
        </div>
      </button>
    </article>
  );
}
