import { ArrowRight, CheckCircle2, Heart, ImageOff } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types';
import { formatINR, getDiscountPercent, sanitizeExternalUrl } from '../utils/formatters';

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  onToggleWishlist: (productId: number) => void;
}

const PLATFORM_STYLES: Record<string, string> = {
  Amazon: 'bg-amber-50 text-amber-800 border-amber-200',
  Myntra: 'bg-rose-50 text-rose-700 border-rose-200',
  Flipkart: 'bg-sky-50 text-sky-700 border-sky-200',
  Meesho: 'bg-pink-50 text-pink-700 border-pink-200',
};

export function ProductCard({ product, isSaved, onToggleWishlist }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);

  const discount = getDiscountPercent(product.price, product.original_price);
  const safeHref = sanitizeExternalUrl(product.affiliate_link) || '#';
  const safeImg = sanitizeExternalUrl(product.image_url) || '';
  const platformStyle =
    PLATFORM_STYLES[product.platform] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <article className="group flex flex-col bg-white border border-[#E2E8F0] hover:border-indigo-300 rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_28px_-12px_rgba(15,23,42,0.12)] hover:-translate-y-0.5 transition-all duration-200">
      {/* Product Image */}
      <div className="relative aspect-[4/3] w-full bg-[#F8FAFC] overflow-hidden">
        {!imageError && safeImg ? (
          <img
            src={safeImg}
            alt={product.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#F8FAFC] text-slate-400 px-4 text-center">
            <ImageOff className="w-6 h-6" strokeWidth={1.5} />
            <span className="text-xs font-medium text-slate-500">
              {product.item_slot || product.style_type || 'Style Pick'}
            </span>
          </div>
        )}

        {/* Top-left Reel Code Pill */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F172A] text-white font-mono text-[11px] font-semibold leading-none shadow-sm">
          {product.code}
        </span>

        {/* Top-right Discount + Wishlist Heart */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {discount > 0 && (
            <span className="px-2 py-1 rounded-full bg-[#F97316] text-white text-[11px] font-bold leading-none tabular-nums shadow-sm">
              {discount}% OFF
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isSaved ? 'Remove from saved looks' : 'Save to wishlist'}
            title={isSaved ? 'Remove from saved looks' : 'Save look'}
            className={`w-7 h-7 rounded-full flex items-center justify-center border shadow-sm transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                : 'bg-white/95 border-[#E2E8F0] text-slate-600 hover:text-[#4F46E5] hover:border-indigo-300'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2 min-w-0">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold leading-tight shrink-0 ${platformStyle}`}
          >
            {product.platform}
          </span>
          <span className="text-[11px] text-slate-500 truncate">
            {product.style_type || product.category || 'Style'}
            {product.item_slot ? ` · ${product.item_slot}` : ''}
          </span>
        </div>

        <h3 className="font-display font-semibold text-[14.5px] text-[#0F172A] leading-snug line-clamp-2 min-h-[2.7em] mb-2.5">
          {product.title}
        </h3>

        {product.highlight && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/70 text-[12px] text-emerald-800 leading-snug mb-3.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={2.2} />
            <span className="truncate">{product.highlight}</span>
          </div>
        )}

        <div className="mt-auto">
          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 mb-3">
            <span className="font-display text-xl font-bold text-[#0F172A] tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.original_price > product.price && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {formatINR(product.original_price)}
              </span>
            )}
          </div>

          <a
            href={safeHref}
            target="_blank"
            rel="nofollow sponsored noreferrer"
            className="w-full h-10 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#F97316] hover:bg-[#EA580C] active:bg-orange-700 text-white text-sm font-semibold transition-colors duration-150 shadow-sm whitespace-nowrap"
          >
            <span>Buy Now</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} />
          </a>
        </div>
      </div>
    </article>
  );
}
