import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  ImageOff,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { Product } from '../types';
import {
  formatINR,
  getDiscountPercent,
  getProductImages,
  sanitizeExternalUrl,
} from '../utils/formatters';

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  onToggleWishlist: (productId: number) => void;
  onOpenGallery: (product: Product, initialIndex: number) => void;
}

const PLATFORM_STYLES: Record<string, string> = {
  Amazon: 'bg-amber-50 text-amber-800 border-amber-200',
  Myntra: 'bg-rose-50 text-rose-700 border-rose-200',
  Flipkart: 'bg-sky-50 text-sky-700 border-sky-200',
  Meesho: 'bg-pink-50 text-pink-700 border-pink-200',
};

export function ProductCard({
  product,
  isSaved,
  onToggleWishlist,
  onOpenGallery,
}: ProductCardProps) {
  const images = getProductImages(product);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const touchStartXRef = useRef<number | null>(null);

  const safeIndex = images.length > 0 ? activeIndex % images.length : 0;
  const currentImg = images[safeIndex] || '';
  const imageError = !currentImg || failedUrls.has(currentImg);

  const discount = getDiscountPercent(product.price, product.original_price);
  const safeHref = sanitizeExternalUrl(product.affiliate_link) || '#';
  const platformStyle =
    PLATFORM_STYLES[product.platform] || 'bg-slate-100 text-slate-700 border-slate-200';

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <article className="group flex flex-col bg-white border border-slate-200 hover:border-slate-300 rounded-2xl overflow-hidden shadow-[0_1px_4px_rgba(17,24,39,0.04)] hover:shadow-[0_14px_28px_-12px_rgba(17,24,39,0.14)] hover:-translate-y-0.5 transition-all duration-200">
      {/* Product Multi-Photo Carousel */}
      <div
        className="relative aspect-[4/3] w-full bg-[#F4F6F8] overflow-hidden cursor-pointer select-none"
        onClick={() => onOpenGallery(product, safeIndex)}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null || images.length <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
          const delta = endX - touchStartXRef.current;
          if (Math.abs(delta) > 36) {
            e.stopPropagation();
            if (delta < 0) {
              setActiveIndex((prev) => (prev + 1) % images.length);
            } else {
              setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
            }
          }
          touchStartXRef.current = null;
        }}
      >
        {!imageError ? (
          <img
            src={currentImg}
            alt={product.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedUrls((prev) => {
                const next = new Set(prev);
                next.add(currentImg);
                return next;
              })
            }
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#F4F6F8] text-slate-400 px-4 text-center">
            <ImageOff className="w-6 h-6" strokeWidth={1.5} />
            <span className="text-xs font-medium text-slate-500">Image unavailable</span>
          </div>
        )}

        {/* Top-left Reel Code Pill */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#111827] text-white font-mono text-[11px] font-semibold leading-none shadow-sm">
          {product.code}
        </span>

        {/* Top-right Amazon Deal Red Discount + Wishlist Heart */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {discount > 0 && (
            <span className="px-2 py-1 rounded-md bg-[#CC0C39] text-white text-[11px] font-bold leading-none tabular-nums shadow-sm">
              {discount}% OFF
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={isSaved ? 'Remove from saved looks' : 'Save to wishlist'}
            title={isSaved ? 'Remove from saved looks' : 'Save look'}
            className={`w-7 h-7 rounded-full flex items-center justify-center border shadow-sm transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#FF3F6C] border-[#FF3F6C] text-white'
                : 'bg-white/95 border-slate-200 text-slate-600 hover:text-[#FF3F6C] hover:border-[#FF3F6C]/50'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} strokeWidth={2.2} />
          </button>
        </div>

        {/* Multi-Photo Left/Right Arrows & Dots */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-[#111827] flex items-center justify-center shadow-sm cursor-pointer transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-[#111827] flex items-center justify-center shadow-sm cursor-pointer transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#111827]/45 backdrop-blur-xs">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  aria-label={`Show photo ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Body (no Casual/Traditional tags) */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1.5 min-w-0">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold leading-tight shrink-0 ${platformStyle}`}
          >
            {product.platform}
          </span>
          {images.length > 1 && (
            <span className="text-[11px] text-slate-400 font-medium tabular-nums">
              {images.length} photos
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenGallery(product, safeIndex)}
          className="text-left font-display font-bold text-[14.5px] text-[#111827] hover:text-[#2874F0] leading-snug line-clamp-2 min-h-[2.7em] mb-2.5 cursor-pointer transition-colors"
        >
          {product.title}
        </button>

        {product.highlight && (
          <div className="flex items-center gap-1.5 text-[12px] text-emerald-700 leading-snug mb-3">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={2.2} />
            <span className="truncate">{product.highlight}</span>
          </div>
        )}

        <div className="mt-auto">
          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 mb-3">
            <span className="font-display text-xl font-extrabold text-[#111827] tabular-nums">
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
            className="w-full h-10 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#FF3F6C] hover:bg-[#E6335D] active:bg-[#CC274E] text-white text-sm font-bold transition-colors duration-150 shadow-xs whitespace-nowrap"
          >
            <span>Grab Deal</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.2} />
          </a>
        </div>
      </div>
    </article>
  );
}
