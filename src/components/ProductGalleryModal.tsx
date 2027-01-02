import { ArrowRight, ChevronLeft, ChevronRight, Heart, ImageOff, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Product } from '../types';
import {
  formatINR,
  getDiscountPercent,
  getProductImages,
  sanitizeExternalUrl,
} from '../utils/formatters';

interface ProductGalleryModalProps {
  product: Product | null;
  initialIndex?: number;
  isSaved: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: number) => void;
}

export function ProductGalleryModal({
  product,
  initialIndex = 0,
  isSaved,
  onClose,
  onToggleWishlist,
}: ProductGalleryModalProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const touchStartXRef = useRef<number | null>(null);

  const images = product ? getProductImages(product) : [];

  useEffect(() => {
    setActiveIndex(initialIndex);
    setFailedUrls(new Set());
  }, [product?.id, initialIndex]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (images.length > 1) {
        if (e.key === 'ArrowRight') {
          setActiveIndex((prev) => (prev + 1) % images.length);
        } else if (e.key === 'ArrowLeft') {
          setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, images.length, onClose]);

  if (!product) return null;

  const currentUrl = images[activeIndex] || '';
  const hasFailed = failedUrls.has(currentUrl);
  const discount = getDiscountPercent(product.price, product.original_price);
  const safeHref = sanitizeExternalUrl(product.affiliate_link) || '#';

  const goPrev = () => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = () => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-modal-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Main Image & Thumbnails */}
        <div className="md:w-3/5 bg-[#F8FAFC] flex flex-col border-b md:border-b-0 md:border-r border-[#E2E8F0]">
          <div
            className="relative aspect-[4/3] md:aspect-square w-full overflow-hidden bg-[#F8FAFC] flex items-center justify-center select-none"
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null || images.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
              const delta = endX - touchStartXRef.current;
              if (Math.abs(delta) > 40) {
                if (delta < 0) goNext();
                else goPrev();
              }
              touchStartXRef.current = null;
            }}
          >
            {currentUrl && !hasFailed ? (
              <img
                src={currentUrl}
                alt={`${product.title} photo ${activeIndex + 1}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedUrls((prev) => {
                    const next = new Set(prev);
                    next.add(currentUrl);
                    return next;
                  })
                }
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                <ImageOff className="w-8 h-8" strokeWidth={1.5} />
                <span className="text-xs font-medium text-slate-500">Image unavailable</span>
              </div>
            )}

            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F172A] text-white font-mono text-[11px] font-semibold leading-none shadow-sm">
              {product.code}
            </span>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-[#E2E8F0] text-[#0F172A] flex items-center justify-center shadow-sm cursor-pointer transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-[#E2E8F0] text-[#0F172A] flex items-center justify-center shadow-sm cursor-pointer transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-[#0F172A]/80 text-white text-[11px] font-semibold tabular-nums">
                  {activeIndex + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="p-3 flex items-center gap-2 overflow-x-auto bg-white border-t border-slate-200">
              {images.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition ${
                    idx === activeIndex
                      ? 'border-[#2874F0] shadow-xs'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${product.title} thumbnail ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details */}
        <div className="md:w-2/5 p-6 flex flex-col overflow-y-auto">
          <div className="flex items-start justify-between gap-3 mb-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-slate-200 bg-[#F4F6F8] text-[11px] font-semibold text-slate-700">
              {product.platform}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2 id="quick-view-title" className="font-display font-extrabold text-lg text-[#111827] leading-snug mb-3">
            {product.title}
          </h2>

          <div className="flex items-baseline flex-wrap gap-2 mb-5">
            <span className="font-display text-2xl font-extrabold text-[#111827] tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.original_price > product.price && (
              <span className="text-sm text-slate-400 line-through tabular-nums">
                {formatINR(product.original_price)}
              </span>
            )}
            {discount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-[#CC0C39] text-white text-[11px] font-bold">
                {discount}% OFF
              </span>
            )}
          </div>

          {product.highlight && (
            <p className="text-xs text-slate-600 leading-relaxed mb-5 p-3 rounded-xl bg-[#F4F6F8] border border-slate-200">
              {product.highlight}
            </p>
          )}

          <div className="mt-auto space-y-2.5">
            <a
              href={safeHref}
              target="_blank"
              rel="nofollow sponsored noreferrer"
              className="w-full h-11 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 bg-[#FF3F6C] hover:bg-[#E6335D] text-white text-sm font-bold shadow-xs transition-colors"
            >
              <span>Grab Deal</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className={`w-full h-10 px-4 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#FF3F6C]/10 border-[#FF3F6C] text-[#FF3F6C]'
                  : 'bg-[#F4F6F8] border-slate-200 text-[#111827] hover:border-[#FF3F6C]/50'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#FF3F6C]' : ''}`} />
              <span>{isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
