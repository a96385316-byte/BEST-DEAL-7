import { ArrowRight, Heart, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import type { Product } from '../types';
import { formatINR, getDiscountPercent, sanitizeExternalUrl } from '../utils/formatters';

interface WishlistModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: number) => void;
}

export function WishlistModal({ isOpen, products, onClose, onRemove }: WishlistModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-title"
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-modal-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] shrink-0">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-[#4F46E5] fill-[#4F46E5]" />
            <h2 id="wishlist-title" className="font-display text-base font-bold text-[#0F172A]">
              Saved Looks ({products.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          {products.length === 0 ? (
            <div className="py-14 text-center border border-dashed border-slate-200 rounded-xl bg-[#F8FAFC]">
              <Heart className="w-8 h-8 text-slate-300 mx-auto mb-2.5" />
              <p className="text-sm font-medium text-[#0F172A] mb-1">No saved items yet</p>
              <p className="text-xs text-slate-500">
                Tap the heart icon on any item to build your Saved Looks collection.
              </p>
            </div>
          ) : (
            products.map((item) => {
              const discount = getDiscountPercent(item.price, item.original_price);
              const safeImg = sanitizeExternalUrl(item.image_url);
              const safeHref = sanitizeExternalUrl(item.affiliate_link) || '#';
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                >
                  {safeImg ? (
                    <img
                      src={safeImg}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-lg object-cover bg-white border border-[#E2E8F0] shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-white border border-[#E2E8F0] shrink-0" />
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
                      <span className="font-mono font-semibold text-[#4F46E5]">{item.code}</span>
                      <span>·</span>
                      <span>{item.item_slot || item.platform}</span>
                      {discount > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-[#F97316] font-semibold tabular-nums">
                            {discount}% OFF
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#0F172A] truncate">{item.title}</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="font-display font-bold text-base text-[#0F172A] tabular-nums">
                        {formatINR(item.price)}
                      </span>
                      {item.original_price > item.price && (
                        <span className="text-xs text-slate-400 line-through tabular-nums">
                          {formatINR(item.original_price)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="nofollow sponsored noreferrer"
                      className="h-9 px-3.5 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>Buy Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.title} from wishlist`}
                      className="h-9 w-9 rounded-lg bg-white hover:bg-red-50 border border-[#E2E8F0] hover:border-red-200 text-slate-400 hover:text-red-600 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
