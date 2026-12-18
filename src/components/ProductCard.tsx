import { Check, Plus } from 'lucide-react';
import { CurrencyCode, Product } from '../types/marketplace';
import { formatPrice } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  currency: CurrencyCode;
  justAdded?: boolean;
  onInspect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  currency,
  justAdded = false,
  onInspect,
  onQuickAdd,
}: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;
  const isClassified = product.listingType === 'classified';

  return (
    <article className="group flex flex-col bg-white border border-[#E6E3DC] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Studio Image Area (68% visual weight) */}
      <button
        type="button"
        onClick={() => onInspect(product)}
        className="relative aspect-[4/3] w-full bg-[#F2EFE9] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C84B31]"
      >
        <ProductVisual
          visualKey={product.visualKey}
          alt={product.title}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      {/* Card Body */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          {/* Unboxed metadata line */}
          <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#666560] mb-1.5 truncate">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.city}</span>
            <span aria-hidden="true">·</span>
            <span>{isClassified ? 'Direct Seller' : product.brand}</span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(product)}
            className="text-left w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B31]"
          >
            <h3 className="font-display text-base font-semibold text-[#141413] leading-snug line-clamp-2 group-hover:text-[#C84B31] transition-colors">
              {product.title}
            </h3>
          </button>
        </div>

        <div className="pt-3 border-t border-[#F0EDE6] flex items-center justify-between gap-3">
          <div>
            <p className="font-mono tabular-nums text-[15px] font-semibold text-[#141413]">
              {formatPrice(product.priceNgn, currency)}
            </p>
            <p className="text-xs text-[#666560] mt-0.5">
              {isOutOfStock
                ? 'Out of Stock'
                : isClassified
                  ? product.condition
                  : `${product.stock} in stock`}
            </p>
          </div>

          {isClassified ? (
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="px-3.5 py-2 min-h-[40px] rounded-lg border border-[#D8D4CA] text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inspect Listing
            </button>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => onQuickAdd(product)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                justAdded
                  ? 'bg-[#15803D] text-white'
                  : 'bg-[#141413] text-[#FAF9F6] hover:bg-[#C84B31]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
